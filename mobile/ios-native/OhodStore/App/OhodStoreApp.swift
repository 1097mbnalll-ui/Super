import SwiftUI
import UserNotifications

@main
struct OhodStoreApp: App {
    @UIApplicationDelegateAdaptor(PushDelegate.self) private var pushDelegate
    @State private var catalog = CatalogStore()
    @State private var cart = Cart()
    @State private var orders = OrderCenter()
    @State private var wallet = WalletCenter()
    @State private var favorites = Favorites()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(catalog)
                .environment(cart)
                .environment(orders)
                .environment(wallet)
                .environment(favorites)
                .environment(\.layoutDirection, AppLang.direction)
                .environment(\.locale, AppLang.locale)   // عربي بأرقام إنجليزية (قرار المالك)، أو إنجليزي من «حسابي»
                .tint(Theme.brand)
                .preferredColorScheme(.light)
        }
    }
}

enum AppTab: Hashable {
    case home, categories, offers, cart, account
}

/// تبويبات النظام (Liquid Glass تلقائي في iOS 26). كل تبويب له مسار تنقل خاص يتذكره
struct RootView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(Cart.self) private var cart
    @Environment(OrderCenter.self) private var orders
    @Environment(Favorites.self) private var favorites
    @Environment(\.scenePhase) private var scenePhase
    @State private var previewAddress = false
    @State private var previewPlaced: SavedOrder?
    @State private var previewDetails: SavedOrder?
    @State private var tab: AppTab = .home
    @State private var seenSubs: Set<Int> = []
    /// تعريف أول فتحة (IntroView): يطلع فوق كل شي، وسؤال الإشعارات ينتظره
    @State private var showIntro = false
    @State private var introChecked = false
    /// «سجّل رقمك» بعد التعريف: بدون زر تخطي، وتنسحب تحت
    @State private var askMember = false
    @State private var showUpdate = false
    /// تحديث إجباري تأكدنا إنه نزل في App Store
    @State private var mustUpdate = false
    @State private var previewForce = false
    @State private var previewUpdate = false
    private struct PendingSub: Identifiable { let offer: SubOffer; let order: SavedOrder; var id: Int { offer.id } }
    private var pendingSub: PendingSub? {
        for o in orders.orders where o.isActive { if let s = (orders.subs[o.no] ?? []).first(where: { !seenSubs.contains($0.id) }) { return PendingSub(offer: s, order: o) } }
        return nil
    }
    @State private var homePath = NavigationPath()
    @State private var categoriesPath = NavigationPath()
    @State private var offersPath = NavigationPath()
    @State private var cartPath = NavigationPath()
    @State private var accountPath = NavigationPath()
    @Namespace private var zoom

    var body: some View {
        TabView(selection: $tab) {
            TabStack(path: $homePath) { RemoteScreen(key: "home", path: $homePath) { HomeView(tab: $tab, path: $homePath) } }
                .tabItem { Label("الرئيسية", systemImage: icon("home", "house.fill")) }
                .tag(AppTab.home)
            TabStack(path: $categoriesPath) { RemoteScreen(key: "cats", path: $categoriesPath) { CategoriesView(path: $categoriesPath) } }
                .tabItem { Label("الأقسام", systemImage: icon("categories", "square.grid.2x2.fill")) }
                .tag(AppTab.categories)
            TabStack(path: $offersPath) { RemoteScreen(key: "offers", page: "offers", path: $offersPath) { OffersView() } }
                .tabItem { Label("العروض", systemImage: icon("offers", "tag.fill")) }
                .tag(AppTab.offers)
            TabStack(path: $cartPath) { RemoteScreen(key: "cart", path: $cartPath) { CartView(tab: $tab) } }
                .tabItem { Label("السلة", systemImage: icon("cart", "bag.fill")) }
                .badge(cart.count)
                .tag(AppTab.cart)
            TabStack(path: $accountPath) { RemoteScreen(key: "account", path: $accountPath) { AccountView(tab: $tab) } }
                .tabItem { Label("حسابي", systemImage: icon("account", "person.fill")) }
                .badge(orders.pendingSubs)
                .tag(AppTab.account)
        }
        // لما يتغير «شكل التطبيق» من الإدارة نعيد رسم الواجهة بالإعدادات الجديدة
        .id(catalog.lookVersion)
        .environment(\.zoomNamespace, zoom)
        .environment(\.liveTab, $tab)
        .overlay {
            if showIntro {
                IntroView {
                    if !catalog.store.isOff("member"), !MemberCenter.shared.registered { askMember = true }
                    withAnimation(.smooth(duration: 0.3)) { showIntro = false }
                }
                    .transition(.opacity)
                    .zIndex(10)
            }
        }
        .onAppear {
            guard !introChecked else { return }
            introChecked = true
            showIntro = !catalog.store.isOff("intro") && IntroView.shouldShow(hasOrders: !orders.orders.isEmpty)
        }
        .task {
            await catalog.load()
            applyLaunchArguments()
            Push.shared.resumePromo(api: catalog.apiBase)
            if let go = UserDefaults.standard.string(forKey: "push.go") { openGo(go) }
            await askToUpdate()
        }
        .sheet(isPresented: $askMember) { MemberSheet() }
        .sheet(isPresented: $showUpdate) {
            if let u = catalog.store.update ?? (previewUpdate ? AppUpdate.sample : nil) { UpdateSheet(update: u).presentationDetents([.fraction(u.items.isEmpty ? 0.62 : 0.82), .large]).presentationDragIndicator(.visible) }
        }
        // قرار المالك ١٤ نوفمبر ٢٠٢٦: أول فتحة يطلع سؤال آبل مباشرة، ولو وافق نرسل له كل الإشعارات (الطلب والعروض)
        .task {
            guard !UserDefaults.standard.bool(forKey: "push.asked"), !ProcessInfo.processInfo.arguments.contains("-no-push") else { return }
            try? await Task.sleep(for: .seconds(1.5))
            // التعريف مفتوح: سؤال آبل يطلع بعد ما يقفله (ما يطلع فوق البطاقات)
            if showIntro {
                while showIntro || askMember, !Task.isCancelled { try? await Task.sleep(for: .milliseconds(300)) }
                try? await Task.sleep(for: .seconds(0.6))
            }
            let ok = await Push.shared.enable()
            UserDefaults.standard.set(true, forKey: "push.asked")
            guard ok else { return }
            var n = 0
            while catalog.apiBase.isEmpty, n < 60 { try? await Task.sleep(for: .milliseconds(500)); n += 1 }
            await Push.shared.enablePromo(api: catalog.apiBase)
            for o in orders.orders where o.isActive { Push.shared.register(no: o.no, phone: o.phone, api: catalog.apiBase) }
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .background { Analytics.shared.flush() }
            if phase == .active {
                Analytics.shared.becameActive()
                Visits.shared.opened()
                Task {
                    await catalog.refreshIfStale()
                    await orders.refresh(catalog: catalog)
                    await checkForced()
                }
            }
        }
        .onChange(of: catalog.dataVersion) { _, _ in cart.normalize(catalog) }
        // تسعير الخادم يتجهز أول ما تتغير السلة (من أي شاشة)، مو لما تنفتح السلة بس
        .task(id: cart.revision) {
            try? await Task.sleep(for: .milliseconds(400))
            if !Task.isCancelled, !cart.isEmpty { await cart.refreshQuote(catalog) }
        }
        // ضغط على إشعار عروض: العروض أو قسم معيّن
        .onReceive(NotificationCenter.default.publisher(for: .ohodGo)) { n in
            guard let go = n.object as? String else { return }
            openGo(go)
        }
        .task(id: scenePhase == .active) {
            // المخزون الحي كل دقيقة والتطبيق مفتوح (مثل الموقع)
            while !Task.isCancelled, scenePhase == .active {
                try? await Task.sleep(for: .seconds(60))
                await catalog.refreshStock(force: true)
            }
        }
        .task(id: orders.current?.no) {
            // نتابع الطلب الشغّال: كل ١٠ ثواني وهو في الطريق، وإلا كل ٢٠
            while !Task.isCancelled, orders.current != nil {
                await orders.refresh(catalog: catalog)
                try? await Task.sleep(for: .seconds(orders.current?.status == "onway" ? 10 : 20))
            }
        }
        // بديل مقترح لمنتج ناقص: يطلع للزبون على طول وين ما كان (مو بس في «حسابي») عشان يوافق أو يرفض
        .sheet(item: Binding(get: { pendingSub }, set: { if $0 == nil, let p = pendingSub { seenSubs.insert(p.offer.id) } })) { p in
            NavigationStack {
                ScrollView { SubOfferCard(offer: p.offer, order: p.order).padding(16) }
                    .navigationTitle("بديل لمنتج في طلبك").navigationBarTitleDisplayMode(.inline)
                    .toolbar { ToolbarItem(placement: .cancellationAction) { Button("بعدين") { seenSubs.insert(p.offer.id) } } }
            }
            .presentationDetents([.medium, .large])
        }
        // عرض الرجعة (من الخادم مع /hit): يطلع مرة وحدة، والكود ينطبق في السلة. يطفى من الإدارة بـ store.app.off = ["nudge"]
        .sheet(isPresented: Binding(get: { OfferCenter.shared.showSheet && !showIntro && !mustUpdate && !catalog.store.launchLocked && !catalog.store.isOff("nudge") && OfferCenter.shared.live != nil },
                                    set: { OfferCenter.shared.showSheet = $0 })) {
            if let o = OfferCenter.shared.live {
                ReturnOfferSheet(offer: o) { tab = .cart }.presentationDetents([.medium, .large])
            }
        }
        .onChange(of: tab) { _, t in
            if t == .cart, cart.promoCode.isEmpty, !catalog.store.isOff("nudge"), let o = OfferCenter.shared.live { cart.promoCode = o.code; Task { await cart.refreshQuote(catalog, force: true) } }
        }
        .sheet(isPresented: $previewAddress) { AddressView() }
        .sheet(item: $previewDetails) { OrderDetailView(order: $0) }
        .fullScreenCover(item: $previewPlaced) { order in
            OrderPlacedView(order: order, onTrack: { previewPlaced = nil }, onShop: { previewPlaced = nil })
        }
        // التحديث الإجباري. اللي عنده طلب شغّال نخليه يتابع طلبه لين يوصل
        .overlay {
            if previewForce { ForceUpdateView(update: catalog.store.update ?? AppUpdate.sample) { previewForce = false } }
            else if mustUpdate, orders.current == nil, let u = catalog.store.update, u.force { ForceUpdateView(update: u) }
        }
        .onChange(of: catalog.dataVersion) { _, _ in Task { await checkForced() } }
        // قفل الإطلاق: شاشة وحدة فوق كل شي لين الموعد (store.app.launch)
        .overlay { if let at = catalog.store.launchAt { LaunchLockView(at: at, msg: catalog.store.launchMsg, sub: catalog.store.launchSub) } }
    }

    /// أيقونة التبويب من «شكل التطبيق» في الإدارة (أيقونات آبل)، وإلا الافتراضية
    private func icon(_ tab: String, _ fallback: String) -> String {
        guard let name = AppLook.current.tabIcons[tab], UIImage(systemName: name) != nil else { return fallback }
        return name
    }

    /// للتصوير الآلي على المحاكي (Codemagic): -screen home|categories|category:<id>|product:<id>|cart|offers|account|address|addresses|favorites|placed و -seed-cart و -seed-order و -seed-fav و -seed-addresses
    /// و -seed-delivered (الطلب وصل وينتظر تقييم) و -intro (تعريف أول فتحة)
    /// وجهة إشعار العروض: العروض أو قسم معيّن
    /// تنبيه النسخة الجديدة: مرة، وبعد «لاحقاً» يرجع بعد كم يوم. ما يزاحم التعريف ولا طلب شغّال ولا نافذة ثانية
    private func askToUpdate() async {
        await checkForced()
        if mustUpdate { return }
        guard let u = catalog.store.update, u.due, orders.current == nil, UserDefaults.standard.bool(forKey: "push.asked") else { return }
        if await u.storeCheck() == .notYet { return }
        try? await Task.sleep(for: .seconds(1.2))
        guard !showIntro, !askMember, !catalog.store.launchLocked, pendingSub == nil, !OfferCenter.shared.showSheet, tab == .home, homePath.isEmpty else { return }
        u.markShown()
        showUpdate = true
    }

    private func checkForced() async {
        guard let u = catalog.store.update, u.force else { mustUpdate = false; return }
        if mustUpdate { return }
        if await u.storeCheck() == .ready { mustUpdate = true }
    }

    private func openGo(_ go: String) {
        if go == "preview:update" { previewUpdate = true; showUpdate = true; return }
        if go == "preview:force" { previewForce = true; return }
        UserDefaults.standard.removeObject(forKey: "push.go")
        if go == "offers" { tab = .offers }
        else if go == "cart" { tab = .cart }   // تذكير السلة «🛒 سلتك تنتظرك»
        else if go.hasPrefix("o:") || go.hasPrefix("c:") { tab = .categories; categoriesPath = NavigationPath(); categoriesPath.append(Route.category(String(go.dropFirst(2)))) }
        // رسالة أو هدية خاصة (/admin/member-send)
        else if go == "me" { tab = .account; accountPath = NavigationPath(); Task { await MemberCenter.shared.refresh(api: catalog.apiBase) } }
        // إشعار عرض منتج (p:<المنتج>): يفتح صفحة المنتج مباشرة
        else if go.hasPrefix("p:"), go.count > 2 { tab = .home; homePath = NavigationPath(); homePath.append(Route.product(String(go.dropFirst(2)))) }
        // أي وجهة من «الوصفات والميزات»: recipes، recipe:<وصفة>، house، gift، page:<صفحة>
        else if let r = catalog.route(go: go) { tab = .home; homePath = NavigationPath(); homePath.append(r) }
    }

    private func applyLaunchArguments() {
        let args = ProcessInfo.processInfo.arguments
        if args.contains("-seed-promos") { catalog.previewPromos = true }
        if args.contains("-seed-promo-cart"), let f = catalog.index?.featured, f.count > 12 {
            cart.set("t:\(f[0].id)", 1)
            cart.set("d:\(f[6].id)", 1)
            cart.setBundle("pv-bundle", 1, catalog: catalog)
        }
        if args.contains("-seed-group"), let g = catalog.store.groups.first {
            let ids = g.ids.filter { id in catalog.product(id).map(catalog.isAvailable) == true }
            if let a = ids.first { cart.set(a, 2) }; if ids.count > 1 { cart.set(ids[1], 1) } else if let a = ids.first { cart.set(a, 3) }
        }
        if args.contains("-seed-fav"), favorites.ids.isEmpty, let index = catalog.index {
            for p in index.featured.prefix(5).reversed() { favorites.set(p.id, on: true) }
            if let out = index.catalog.products.first(where: { !catalog.isAvailable($0) && !$0.isPrint && !catalog.isSoon($0) }) { favorites.set(out.id, on: true) }
        }
        if args.contains("-seed-addresses"), orders.addresses.isEmpty {
            orders.saveAddress(DeliveryAddress(label: "البيت", lat: 24.845, lng: 46.815, details: "فيلا ١٢، الباب الأخضر"))
            orders.saveAddress(DeliveryAddress(label: "الدوام", lat: 24.840, lng: 46.805, details: "برج الأعمال، الدور ٣"))
        }
        if args.contains("-seed-cart"), cart.isEmpty, let index = catalog.index {
            for (i, p) in index.featured.prefix(4).enumerated() { cart.set(p.id, i == 0 ? 2 : 1) }
        }
        if args.contains("-seed-driver"), let first = orders.orders.first {
            orders.seedPreview(first, driver: DriverInfo(lat: 24.8418, lng: 46.8102, eta: 8, before: 1, near: false))
        }
        if args.contains("-seed-order"), orders.orders.isEmpty, let index = catalog.index {
            let picks = index.featured.prefix(5)
            var o = SavedOrder(no: "#1042", total: 46.85, phone: "0550000000", pay: "cash", at: Date(),
                               status: "onway", items: Dictionary(uniqueKeysWithValues: picks.map { ($0.id, 1) }),
                               keys: picks.map(\.id))
            o.lines = picks.map { SavedLine(key: $0.id, name: $0.name, unit: $0.unit, qty: 1, price: $0.price, old: $0.old) }
            o.subtotal = picks.reduce(0) { $0 + $1.price }; o.fee = 0; o.savings = 3.5
            o.details = "فيلا ١٢، الباب الأخضر"; o.sub = "swap"; o.lat = 24.8452; o.lng = 46.8148
            orders.seedPreview(o, driver: DriverInfo(lat: 24.8418, lng: 46.8102, eta: 8, before: 1, near: false))
        }
        if args.contains("-seed-delivered") { orders.seedDelivered() }
        if args.contains("-seed-sub"), let o = orders.orders.first, let index = catalog.index, index.featured.count > 6 {
            let a = index.featured[0], b = index.featured[6]
            orders.seedSubs(o.no, [SubOffer(id: 1, name: a.name, qty: 1, price: a.price, toID: b.id, toName: b.name, toUnit: b.unit,
                                            toPrice: b.price, toImage: b.image ?? "", diff: ((b.price - a.price) * 100).rounded() / 100)])
        }
        guard let i = args.firstIndex(of: "-screen"), i + 1 < args.count else { return }
        let value = args[i + 1]
        if value == "categories" { tab = .categories }
        else if value == "offers" { tab = .offers }
        else if value == "cart" { tab = .cart }
        else if value == "account" { tab = .account }
        else if value == "address" { tab = .cart; previewAddress = true }
        else if value == "placed" { tab = .cart; previewPlaced = orders.orders.first }
        else if value == "deals" { tab = .home; homePath.append(Route.deals) }
        else if value.hasPrefix("go:"), let r = catalog.route(go: String(value.dropFirst(3))) { tab = .home; homePath.append(r) }
        else if value == "daily" { tab = .home; homePath.append(Route.daily) }
        else if value == "bundle" { tab = .home; homePath.append(Route.banner("pv-bundle")) }
        else if value == "favorites" { tab = .account; accountPath.append(Route.favorites) }
        else if value == "addresses" { tab = .account; accountPath.append(Route.addresses) }
        else if value == "orderdetails" { tab = .account; previewDetails = orders.orders.first }
        else if value == "search" { tab = .home; homePath.append(Route.search) }
        else if value.hasPrefix("live:") { tab = .home; homePath.append(Route.live(String(value.dropFirst(5)))) }
        else if value.hasPrefix("category:") { tab = .categories; categoriesPath.append(Route.category(String(value.dropFirst(9)))) }
        else if value.hasPrefix("product:") {
            let id = String(value.dropFirst(8))
            tab = .home
            homePath.append(Route.product(id == "first" ? (catalog.index?.featured.first?.id ?? "") : id))
        }
    }
}

private struct TabBarMinimize: ViewModifier {
    func body(content: Content) -> some View {
        if #available(iOS 26.0, *) {
            content.tabBarMinimizeBehavior(.onScrollDown)
        } else {
            content
        }
    }
}

/// NavigationStack لكل تبويب مع وجهات موحّدة
struct TabStack<Root: View>: View {
    @Binding var path: NavigationPath
    @ViewBuilder var root: () -> Root

    var body: some View {
        NavigationStack(path: $path) {
            root()
                .navigationDestination(for: Route.self) { route in
                    switch route {
                    // كل شاشة تقدر تنعرض من الموقع بدل الأصلية (store.app.web) بدون تحديث للتطبيق
                    case .category(let id): RemoteScreen(key: "cat", id: id, path: $path) { CategoryView(categoryID: id) }
                    case .product(let id): RemoteScreen(key: "product", id: id, path: $path) { ProductView(productID: id) }
                    case .search: RemoteScreen(key: "search", path: $path) { SearchView() }
                    case .offers: RemoteScreen(key: "offers", page: "offers", path: $path) { OffersView() }
                    case .deals: RemoteScreen(key: "deals", page: "deals", path: $path) { DealsView() }
                    case .daily: DailyDealView()
                    case .banner(let id): RemoteScreen(key: "banner", page: "b:" + id, path: $path) { BannerProductsView(bannerID: id) }
                    case .live(let page): LiveScreen(page: page, path: $path)
                    case .favorites: FavoritesView()
                    case .addresses: AddressBookView()
                    case .recipes: RecipesView(path: $path)
                    case .recipe(let id): RecipeView(recipeID: id)
                    case .lists: ShoppingListView()
                    case .gift: GiftView()
                    case .page(let id): ExtraPageView(pageID: id, path: $path)
                    }
                }
                .environment(\.livePath, $path)
        }
        .environment(\.livePath, $path)
    }
}
