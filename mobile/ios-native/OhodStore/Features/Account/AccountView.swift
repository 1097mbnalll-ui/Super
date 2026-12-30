import SwiftUI

/// حسابي (design/09-account-new.webp قبل أول طلب، و11-account-with-order.webp بعده)
struct AccountView: View {
    @Binding var tab: AppTab
    @Environment(CatalogStore.self) private var catalog
    @Environment(OrderCenter.self) private var orders
    @Environment(Cart.self) private var cart
    @Environment(Favorites.self) private var favorites
    @State private var haptics = Haptics.enabled
    @State private var showWallet = false
    @State private var langNote = false
    @State private var showMember = false
    @State private var showInfo = false
    @Environment(\.openURL) private var openURL
    private var member: MemberCenter { MemberCenter.shared }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                header

                if let current = orders.current {
                    CurrentOrderCard(order: current)
                        .transition(.opacity.combined(with: .scale(scale: 0.97)))
                } else if let rate = orders.rateCard, !catalog.store.isOff("rate") {
                    // الطلب وصل: «كيف كانت تجربتك؟» (أو شكراً + تعديل خلال ٢٤ ساعة)
                    RateOrderCard(orderNo: rate.no) { orders.skipRating(rate) }
                        .transition(.opacity.combined(with: .scale(scale: 0.97)))
                }

                // «خاص لك»: رسائل وهدايا المحل لهالرقم
                if !catalog.store.isOff("member") {
                    ForEach(member.messages) { m in
                        MemberMessageCard(message: m) { code in
                            cart.promoCode = code
                            Task { await cart.refreshQuote(catalog, force: true) }
                            tab = cart.isEmpty ? .home : .cart
                        }
                    }
                }

                if !pastOrders.isEmpty {
                    Text("اطلب مرة ثانية").font(.kufi(16, .bold)).padding(.top, 6)
                    ScrollView(.horizontal) {
                        HStack(spacing: 10) {
                            ForEach(pastOrders) { order in ReorderCard(order: order) { reorder(order) } }
                        }
                        .scrollTargetLayout()
                    }
                    .scrollIndicators(.hidden)
                    .scrollTargetBehavior(.viewAligned)
                }

                // أغراضي: المفضلة وعناويني والمحفظة
                VStack(spacing: 0) {
                    if !catalog.store.isOff("favorites") {
                        NavigationLink(value: Route.favorites) {
                            row("المفضلة", systemImage: "heart", value: favoritesCount == 0 ? nil : "\(favoritesCount) منتج")
                        }
                        separator
                    }
                    if !catalog.store.isOff("addresses") {
                        NavigationLink(value: Route.addresses) {
                            row("عناويني", systemImage: "mappin.and.ellipse",
                                value: orders.addresses.isEmpty ? "أضف عنوان" : orders.addresses.prefix(2).map(\.title).joined(separator: "، ") + (orders.addresses.count > 2 ? "…" : ""))
                        }
                        if !catalog.store.isOff("wallet") { separator }
                    }
                    if !catalog.store.isOff("wallet") {
                        Button { showWallet = true } label: { row("محفظتي والكاش باك", systemImage: "wallet.pass") }
                    }
                }
                .modifier(AccountGroup())

                section("الإعدادات")
                VStack(spacing: 0) {
                    Button {
                        if Push.shared.denied { openURL(URL(string: UIApplication.openSettingsURLString)!); return }
                        Task {
                            if await Push.shared.enable() {
                                for o in orders.orders where o.isActive { Push.shared.register(no: o.no, phone: o.phone, api: catalog.apiBase) }
                            }
                        }
                    } label: {
                        row("الإشعارات", systemImage: "bell",
                            value: Push.shared.enabled ? "مفعّلة" : Push.shared.denied ? "افتح الإعدادات" : "فعّلها", arrow: !Push.shared.enabled)
                    }
                    .disabled(Push.shared.enabled)
                    separator
                    Button {
                        AppLang.set(english: !AppLang.english)
                        langNote = true
                    } label: {
                        row("اللغة · Language", systemImage: "globe", value: AppLang.english ? "English" : "العربية")
                    }
                    separator
                    HStack(spacing: 12) {
                        icon("iphone.radiowaves.left.and.right")
                        Toggle(isOn: $haptics) { Text(tv: "الاهتزاز").font(.ui(size: 16)) }.tint(Theme.brand)
                    }
                    .padding(.horizontal, 16).frame(minHeight: 56)
                    .onChange(of: haptics) { _, on in Haptics.enabled = on; if on { Haptics.selected() } }
                }
                .modifier(AccountGroup())

                section("المحل")
                VStack(spacing: 0) {
                    if let wa = whatsappURL {
                        Link(destination: wa) { row("راسلنا واتساب", systemImage: "message") }
                        separator
                    }
                    if let call = phoneURL {
                        Link(destination: call) { row("اتصل بالمحل", systemImage: "phone", value: catalog.store.phone) }
                        separator
                    }
                    // معلومات المحل مطوية: كانت جدول طويل آخر الصفحة
                    Button { withAnimation(.snappy) { showInfo.toggle() } } label: {
                        row("التوصيل وأوقات العمل", systemImage: "clock", arrow: true, open: showInfo)
                    }
                    if showInfo {
                        let st = catalog.store
                        VStack(spacing: 0) {
                            if !st.hours.isEmpty { info("أوقات العمل", st.hours) }
                            info("منطقة التوصيل", st.area)
                            info("مدة التوصيل", st.eta)
                            info("رسوم التوصيل", st.fee > 0 ? Money.sar(st.fee) : "مجاني")
                            if st.freeOver > 0 { info("توصيل مجاني", "فوق \(Money.sar(st.freeOver))") }
                            if st.minOrder > 0 { info("أقل طلب", Money.sar(st.minOrder)) }
                            info("الدفع", "كاش أو شبكة عند الاستلام", last: true)
                        }
                        .background(Theme.surface)
                    }
                    separator
                    Link(destination: URL(string: "returns.html", relativeTo: AppConfig.site)!.absoluteURL) { row("الاستبدال والاسترجاع", systemImage: "arrow.uturn.backward") }
                    separator
                    Link(destination: URL(string: "privacy.html", relativeTo: AppConfig.site)!.absoluteURL) { row("سياسة الخصوصية", systemImage: "hand.raised") }
                }
                .modifier(AccountGroup())

                Text("صور بعض الخضار والفواكه من مجموعة Fruits-360 لـ Mihai Oltean (رخصة MIT).")
                    .font(.ui(size: 10.5)).foregroundStyle(Theme.muted.opacity(0.8))
                    .frame(maxWidth: .infinity)
                    .multilineTextAlignment(.center)
                    .padding(.top, 8)
                Text("الإصدار \(Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "") (\(Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""))")
                    .font(.ui(size: 11)).foregroundStyle(Theme.muted.opacity(0.7))
                    .frame(maxWidth: .infinity)
                    .padding(.top, 12)
                // في TestFlight بس: يشوف المالك شكل تنبيه التحديث
                if AppUpdate.isTestBuild {
                    HStack(spacing: 10) {
                        Button("جرّب تنبيه التحديث") { NotificationCenter.default.post(name: .ohodGo, object: "preview:update") }
                        Button("جرّب الإجباري") { NotificationCenter.default.post(name: .ohodGo, object: "preview:force") }
                    }
                    .buttonStyle(.bordered).font(.ui(size: 13.5)).frame(maxWidth: .infinity).padding(.top, 6)
                }
            }
            .padding(16)
        }
        .scrollIndicators(.hidden)
        .background(Theme.pageBG)
        .navigationTitle("حسابي")
        .navigationBarTitleDisplayMode(.inline)
        .animation(.smooth, value: orders.current?.status)
        .animation(.smooth, value: orders.rateCard?.no)
        .sheet(isPresented: $showWallet) { WalletSheet() }
        .sheet(isPresented: $showMember) { MemberSheet() }
        .task { await member.refresh(api: catalog.apiBase) }
        .alert(AppLang.english ? "تتغير اللغة للعربي لما تقفل التطبيق وتفتحه" : "The app switches to English when you close and reopen it",
               isPresented: $langNote) {
            Button("تمام") {}
        }
        .refreshable { await orders.refresh(catalog: catalog); await member.refresh(api: catalog.apiBase) }
    }

    private var favoritesCount: Int {
        favorites.ids.filter { id in catalog.product(id).map { !$0.isPrint } ?? false }.count
    }

    private var pastOrders: [SavedOrder] {
        Array(orders.orders.filter { !$0.isActive && $0.status != "canceled" }.prefix(6))
    }

    private func reorder(_ order: SavedOrder) {
        cart.add(order.items, order: order.keys, catalog: catalog)
        tab = .cart
    }

    /// بطاقة الزبون: اسمه ورقمه، أو «سجّل رقمك» لو ما سجّل
    @ViewBuilder private var header: some View {
        let hasName = !orders.name.isEmpty, canJoin = !catalog.store.isOff("member")
        let phone = member.registered ? member.phone : orders.phone
        VStack(alignment: .leading, spacing: 14) {
            if hasName || !phone.isEmpty || !canJoin {
            HStack(spacing: 14) {
                Group {
                    if hasName { Text(tv: String(orders.name.prefix(1))).font(.kufi(24, .bold)) }
                    else { Image(systemName: "person.fill").font(.ui(size: 24)) }
                }
                .foregroundStyle(Theme.brandDeep)
                .frame(width: 58, height: 58)
                .background(.white, in: Circle())
                VStack(alignment: .leading, spacing: 3) {
                    Text(tv: hasName ? orders.name : catalog.store.name).font(.kufi(18, .bold, relativeTo: .title3))
                    Text(tv: phone.isEmpty ? "تطلب بدون تسجيل ولا كلمة سر" : phone).font(.ui(size: 14.5)).foregroundStyle(Theme.muted)
                }
                Spacer(minLength: 0)
                if canJoin, member.registered {
                    Button { showMember = true } label: {
                        Text(tv: "تعديل").font(.ui(size: 14, weight: .semibold)).foregroundStyle(Theme.brandDeep)
                            .padding(.horizontal, 14).frame(minHeight: 44)
                    }
                }
            }
            }
            if canJoin, !member.registered {
                Button { showMember = true } label: {
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(tv: "سجّل رقمك").font(.ui(size: 16, weight: .bold)).foregroundStyle(Theme.ink)
                            Text(tv: "عشان توصلك أقوى عروضنا").font(.ui(size: 13.5)).foregroundStyle(Theme.muted)
                        }
                        Spacer(minLength: 8)
                        Text(tv: "سجّل").font(.ui(size: 14.5, weight: .bold)).foregroundStyle(.white)
                            .padding(.horizontal, 18).frame(minHeight: 40).background(Theme.brand, in: Capsule())
                    }
                    .padding(12)
                    .background(.white, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                }
                .buttonStyle(PressableStyle(scale: 0.98))
            }
        }
        .padding(16)
        .background(Theme.mint, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
    }

    private func section(_ t: String) -> some View {
        Text(tv: t).font(.kufi(16, .bold)).padding(.top, 8).accessibilityAddTraits(.isHeader)
    }
    private var separator: some View { Divider().padding(.leading, 60) }
    private func icon(_ name: String) -> some View {
        Image(systemName: name).font(.ui(size: 16, weight: .medium)).foregroundStyle(Theme.brandDeep).frame(width: 32, height: 32)
    }

    private var digits: (phone: String, wa: String) {
        let clean: (String) -> String = { CatalogParser.latinDigits($0).filter { $0.isNumber || $0 == "+" } }
        return (clean(catalog.store.phone), clean(catalog.store.whatsapp).replacingOccurrences(of: "+", with: ""))
    }
    private var phoneURL: URL? { digits.phone.isEmpty ? nil : URL(string: "tel:\(digits.phone)") }
    private var whatsappURL: URL? { digits.wa.isEmpty ? nil : URL(string: "https://wa.me/\(digits.wa)") }

    private func info(_ title: String, _ value: String, last: Bool = false) -> some View {
        VStack(spacing: 0) {
            HStack {
                Text(tv: title).font(.ui(size: 13.5)).foregroundStyle(Theme.muted)
                Spacer(minLength: 8)
                Text(tv: value).font(.ui(size: 13.5, weight: .semibold)).foregroundStyle(Theme.ink)
                    .multilineTextAlignment(.trailing).textSelection(.enabled)
            }
            .padding(.horizontal, 16).padding(.vertical, 11)
            if !last { Divider().padding(.horizontal, 16) }
        }
    }

    private func row(_ title: String, systemImage: String, value: String? = nil, arrow: Bool = true, open: Bool = false) -> some View {
        HStack(spacing: 12) {
            icon(systemImage)
            Text(tv: title).font(.ui(size: 16)).foregroundStyle(Theme.ink)
            Spacer(minLength: 8)
            if let value { Text(tv: value).font(.ui(size: 14)).foregroundStyle(Theme.muted).lineLimit(1) }
            if arrow { Image(systemName: open ? "chevron.up" : "chevron.forward").font(.ui(size: 12, weight: .semibold)).foregroundStyle(Theme.muted) }
        }
        .padding(.horizontal, 16).frame(minHeight: 56)
        .contentShape(Rectangle())
    }
}

private struct AccountGroup: ViewModifier {
    func body(content: Content) -> some View {
        content.foregroundStyle(Theme.ink).background(.white)
            .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous).strokeBorder(Theme.line))
    }
}

/// «اطلب مرة ثانية»: صور أول ٣ منتجات + التاريخ والمبلغ + زر يضيف كل الطلب للسلة
private struct ReorderCard: View {
    let order: SavedOrder
    let action: () -> Void
    @Environment(CatalogStore.self) private var catalog

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 6) {
                ForEach(order.keys.prefix(3), id: \.self) { key in
                    if let p = catalog.resolve(key)?.product {
                        RemoteImage(url: p.imageURL, maxPixel: 120)
                            .padding(4)
                            .frame(width: 42, height: 42)
                            .background(Theme.surface, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                    }
                }
            }
            Text(tv: "\(order.at.formatted(.dateTime.weekday(.wide).locale(AppLang.locale))) · \(Money.sar(order.total))")
                .font(.kufi(13, .bold))
                .foregroundStyle(Theme.ink)
                .lineLimit(1)
            Button(action: action) {
                Label("أضفه للسلة", systemImage: "arrow.counterclockwise")
                    .font(.ui(size: 14, weight: .semibold))
                    .foregroundStyle(Theme.brandDeep)
                    .frame(maxWidth: .infinity, minHeight: 40)
                    .background(Theme.mint, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            }
            .buttonStyle(PressableStyle(scale: 0.97))
        }
        .padding(12)
        .frame(width: 200)
        .background(.white, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 18, style: .continuous).strokeBorder(Theme.line))
    }
}
