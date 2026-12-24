import SwiftUI

/// «قائمة مشترياتي»: يكتب المنتج ويضيفه، وتبقى محفوظة لطلباته الجاية
struct ShoppingListView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(Cart.self) private var cart
    @Environment(\.liveTab) private var tab
    @AppStorage("lists.info") private var infoSeen = false
    @State private var query = ""
    @State private var results: [Product] = []
    @State private var naming = false
    @State private var renaming = false
    @State private var newName = ""
    @State private var confirmDelete = false
    @FocusState private var typing: Bool
    private var book: ListBook { ListBook.shared }

    var body: some View {
        screen
            .task(id: query) { await find() }
            .alert("قائمة جديدة", isPresented: $naming) {
                TextField("مثال: أغراض الجمعة", text: $newName)
                Button("إنشاء") { book.create(newName) }
                Button("إلغاء", role: .cancel) {}
            }
            .alert("اسم القائمة", isPresented: $renaming) {
                TextField("الاسم", text: $newName)
                Button("حفظ") { book.rename(newName) }
                Button("إلغاء", role: .cancel) {}
            }
            .confirmationDialog("تحذف القائمة وكل اللي فيها؟", isPresented: $confirmDelete, titleVisibility: .visible) {
                Button("احذف القائمة", role: .destructive) { book.deleteCurrent() }
                Button("إلغاء", role: .cancel) {}
            }
            .onAppear { Visits.shared.feature("house", 1) }
    }

    private var screen: some View {
        ScrollView { content.padding(16) }
            .scrollDismissesKeyboard(.interactively)
            .background(Theme.pageBG)
            .navigationTitle("قائمة مشترياتي")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .topBarTrailing) { options } }
            .safeAreaInset(edge: .bottom) { bottom }
    }

    private var content: some View {
        VStack(alignment: .leading, spacing: 14) {
            if !infoSeen { info }
            field
            if query.trimmingCharacters(in: .whitespaces).isEmpty {
                chips
                if book.list.items.isEmpty { empty } else { rows }
            } else {
                found
            }
        }
    }

    private var rows: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("ما تحتاج شي هالمرة؟ اضغط عليه وينشال من الطلب بس.").font(.ui(size: 14)).foregroundStyle(Theme.muted)
            VStack(spacing: 0) {
                ForEach(book.list.items) { it in
                    if let p = catalog.product(it.id) {
                        row(it, p)
                        Divider()
                    }
                }
            }
        }
    }

    private var options: some View {
        Menu {
            Button("غيّر اسم القائمة", systemImage: "pencil") { newName = book.list.name; renaming = true }
            Button("احذف القائمة", systemImage: "trash", role: .destructive) { confirmDelete = true }
        } label: { Image(systemName: "ellipsis.circle") }
        .accessibilityLabel("خيارات القائمة")
    }

    @ViewBuilder private var bottom: some View {
        let ready = book.list.items.filter { $0.on && usable($0) != nil }
        if !book.list.items.isEmpty && !typing {
            Button { addAll(ready) } label: {
                HStack {
                    Text(tv: ready.isEmpty ? "ما اخترت شي" : "أضف القائمة للسلة")
                    Spacer()
                    if !ready.isEmpty { Text(tv: Money.sar(total(ready))) }
                }
            }
            .buttonStyle(PrimaryButtonStyle())
            .disabled(ready.isEmpty).opacity(ready.isEmpty ? 0.5 : 1)
            .padding(.horizontal, 16).padding(.vertical, 8).background(.bar)
        }
    }

    private func total(_ items: [ShoppingItem]) -> Double {
        var t = 0.0
        for it in items { t += price(it) }
        return t
    }

    private func find() async {
        try? await Task.sleep(for: .milliseconds(200))
        guard !Task.isCancelled else { return }
        let q = query.trimmingCharacters(in: .whitespaces)
        guard q.count >= 2 else { results = []; return }
        let all = catalog.search(q, limit: 40).filter { catalog.isAvailable($0) && $0.price > 0 && !$0.isPrint }
        results = Array(all.prefix(12))
    }

    private var info: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("احفظ أغراضك مرة وحدة").font(.ui(size: 16, weight: .bold)).foregroundStyle(Theme.ink)
            Text("اكتب الأغراض اللي تاخذها دايماً، والمرة الجاية تطلبها كلها بضغطة.").font(.ui(size: 14.5)).foregroundStyle(Theme.muted)
            Button("فهمت") { withAnimation(.snappy) { infoSeen = true } }.font(.ui(size: 15, weight: .bold)).foregroundStyle(Theme.brandDeep).frame(minHeight: 40)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .background(Theme.surface, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }

    private var field: some View {
        HStack(spacing: 10) {
            Image(systemName: "plus").font(.ui(size: 16, weight: .bold)).foregroundStyle(Theme.brand)
            TextField("اكتب منتج وأضفه، مثل: حليب", text: $query).font(.ui(size: 16)).focused($typing).submitLabel(.done)
            if !query.isEmpty {
                Button { query = "" } label: { Image(systemName: "xmark.circle.fill").foregroundStyle(Theme.muted).frame(width: 40, height: 40) }
                    .accessibilityLabel("امسح")
            }
        }
        .padding(.horizontal, 14).frame(minHeight: 52)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).strokeBorder(typing ? Theme.brand : Theme.line, lineWidth: typing ? 1.5 : 1))
    }

    @ViewBuilder private var found: some View {
        if results.isEmpty {
            Text(tv: query.count < 2 ? "كمّل الكتابة…" : "ما لقينا هالمنتج. جرّب كلمة ثانية.").font(.ui(size: 14.5)).foregroundStyle(Theme.muted)
        } else {
            VStack(spacing: 0) {
                ForEach(results) { p in
                    Button {
                        book.add(p, weighed: catalog.isWeighed(p)); query = ""; Haptics.added(); Visits.shared.feature("house", 2)
                    } label: {
                        HStack(spacing: 12) {
                            RemoteImage(url: p.imageURL, maxPixel: 160).frame(width: 52, height: 52)
                            names(p)
                            Spacer(minLength: 4)
                            Image(systemName: "plus.circle.fill").font(.ui(size: 24)).foregroundStyle(Theme.brand)
                        }
                        .padding(.vertical, 8).contentShape(Rectangle())
                    }
                    .buttonStyle(PressableStyle(scale: 0.98))
                    if p.id != results.last?.id { Divider() }
                }
            }
        }
    }

    private var chips: some View {
        ScrollView(.horizontal) {
            HStack(spacing: 8) {
                ForEach(book.lists) { l in
                    Button { book.current = l.id } label: { Chip(title: l.name, selected: l.id == book.list.id) }.buttonStyle(PressableStyle())
                }
                if book.lists.count < 10 {
                    Button { newName = ""; naming = true } label: { Chip(title: "＋ قائمة جديدة") }.buttonStyle(PressableStyle())
                }
            }
            .padding(.vertical, 2)
        }
        .scrollIndicators(.hidden)
    }

    private var empty: some View {
        ContentUnavailableView {
            Label("قائمتك فاضية", systemImage: "checklist")
        } description: {
            Text("اكتب أول منتج فوق، ويبقى محفوظ لطلباتك الجاية.")
        }
        .padding(.top, 30)
    }

    private func names(_ p: Product) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(tv: p.name).font(.ui(size: 15, weight: .semibold)).foregroundStyle(Theme.ink).lineLimit(2).multilineTextAlignment(.leading)
            Text(tv: "\(p.unit) · \(Money.sar(p.price))").font(.ui(size: 13)).foregroundStyle(Theme.muted)
        }
    }

    private func row(_ it: ShoppingItem, _ p: Product) -> some View {
        let ok = catalog.isAvailable(p), on = it.on && ok
        return HStack(spacing: 12) {
            Button { if ok { book.toggle(it.id); Haptics.selected() } } label: {
                HStack(spacing: 12) {
                    Image(systemName: on ? "checkmark.circle.fill" : "circle").font(.ui(size: 24)).foregroundStyle(on ? Theme.brand : Theme.muted)
                    RemoteImage(url: p.imageURL, maxPixel: 160).frame(width: 52, height: 52)
                    if ok { names(p) } else {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(tv: p.name).font(.ui(size: 15, weight: .semibold)).foregroundStyle(Theme.muted).lineLimit(2).multilineTextAlignment(.leading)
                            Text("نفد الحين").font(.ui(size: 13)).foregroundStyle(Theme.copperInk)
                        }
                    }
                    Spacer(minLength: 0)
                }
                .opacity(on ? 1 : 0.55).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityAddTraits(on ? .isSelected : [])
            Menu {
                Button("زيادة", systemImage: "plus") { book.step(it.id, up: true) }
                Button("نقص", systemImage: "minus") { book.step(it.id, up: false) }
                Button("احذفه من القائمة", systemImage: "trash", role: .destructive) { withAnimation(.snappy) { book.remove(it.id) } }
            } label: {
                HStack(spacing: 4) {
                    Text(tv: it.grams ? Weight.label(it.qty) : "\(it.qty)").font(.kufi(14, .bold))
                    Image(systemName: "chevron.up.chevron.down").font(.ui(size: 10, weight: .bold))
                }
                .foregroundStyle(Theme.ink).padding(.horizontal, 12).frame(minHeight: 44)
                .background(Theme.surface, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            }
            .menuActionDismissBehavior(.disabled)
            .accessibilityLabel(Text(tv: "كمية \(p.name)"))
        }
        .padding(.vertical, 8)
    }

    private func usable(_ it: ShoppingItem) -> Product? { catalog.product(it.id).flatMap { catalog.isAvailable($0) && $0.price > 0 ? $0 : nil } }
    private func price(_ it: ShoppingItem) -> Double { (catalog.product(it.id)?.price ?? 0) * (it.grams ? Double(it.qty) / 1000 : Double(it.qty)) }

    /// اللي بالسلة من قبل ينحسب: نكمّل لين كمية القائمة وما نكررها
    private func addAll(_ items: [ShoppingItem]) {
        for it in items {
            guard let p = usable(it) else { continue }
            let w = it.grams && catalog.isWeighed(p)
            let want = it.grams && !w ? Int((Double(it.qty) / 1000).rounded(.up)) : it.qty
            let missing = want - cart.line(p.id).qty
            if missing > 0 { _ = cart.addAmount(p, units: w ? Double(missing) / 1000 : Double(missing), weighed: w, catalog: catalog) }
        }
        Visits.shared.feature("house", 3)
        Haptics.success()
        tab?.wrappedValue = .cart
    }
}

/// «اطلب لبيتك»: هو برّا والطلب يوصل بيته، واللي في البيت يستلم
struct GiftView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(OrderCenter.self) private var orders
    @Environment(\.liveTab) private var tab
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var phone = ""
    @State private var msg = ""
    @State private var error: String?
    @State private var showAddress = false
    @State private var showBook = false
    @State private var before: String?
    private static let who = ["الوالدة", "الوالد", "الزوجة", "الزوج", "الأخ", "الأخت"]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text("أنت برّا؟ اطلب، وحنا نوصل لبيتك.").font(.ui(size: 15.5)).foregroundStyle(Theme.muted)
                Text("مين يستلم؟").font(.ui(size: 16, weight: .bold))
                ScrollView(.horizontal) {
                    HStack(spacing: 8) {
                        ForEach(Self.who, id: \.self) { w in
                            Button { name = w; Haptics.selected() } label: { Chip(title: w, selected: name == w) }.buttonStyle(PressableStyle())
                        }
                    }
                    .padding(.vertical, 2)
                }
                .scrollIndicators(.hidden)
                box { TextField("أو اكتب الاسم", text: $name).textContentType(.name) }
                Text("جوال اللي يستلم").font(.ui(size: 16, weight: .bold))
                box { TextField("05XXXXXXXX", text: $phone).keyboardType(.phonePad) }
                Text("عنوان البيت").font(.ui(size: 16, weight: .bold))
                Button { if orders.addresses.isEmpty { showAddress = true } else { showBook = true } } label: {
                    HStack(spacing: 12) {
                        Image(systemName: "mappin.and.ellipse").font(.ui(size: 18, weight: .semibold)).foregroundStyle(Theme.brandDeep)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(tv: orders.address?.title ?? "حدد البيت على الخريطة").font(.ui(size: 15, weight: .semibold)).foregroundStyle(Theme.ink)
                            if let d = orders.address?.details, !d.isEmpty { Text(verbatim: d).font(.ui(size: 13)).foregroundStyle(Theme.muted).lineLimit(1) }
                        }
                        Spacer()
                        Text(tv: orders.address == nil ? "حدّد" : "غيّر").font(.ui(size: 14, weight: .bold)).foregroundStyle(Theme.brandDeep)
                    }
                    .padding(.horizontal, 14).frame(minHeight: 60)
                    .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).strokeBorder(Theme.line)).contentShape(Rectangle())
                }
                .buttonStyle(PressableStyle(scale: 0.98))
                box { TextField("اكتب ملاحظة (اختياري)", text: $msg, axis: .vertical).lineLimit(1...3) }
                if let error { Text(tv: error).font(.ui(size: 14, weight: .semibold)).foregroundStyle(Theme.copperInk) }
                if orders.gift != nil {
                    Button("ألغِ وخلّ الطلب لي") { orders.endGift(); dismiss() }.font(.ui(size: 15, weight: .semibold)).foregroundStyle(Theme.copperInk).frame(minHeight: 44)
                }
            }
            .padding(16)
        }
        .scrollDismissesKeyboard(.interactively)
        .background(Theme.pageBG)
        .navigationTitle("اطلب لبيتك")
        .navigationBarTitleDisplayMode(.inline)
        .safeAreaInset(edge: .bottom) {
            Button(action: start) { Text(tv: orders.gift == nil ? "ابدأ التسوق" : "احفظ").frame(maxWidth: .infinity) }
                .buttonStyle(PrimaryButtonStyle()).padding(.horizontal, 16).padding(.vertical, 8).background(.bar)
        }
        .sheet(isPresented: $showAddress) { AddressView() }
        .sheet(isPresented: $showBook) { NavigationStack { AddressBookView(picking: true) }.presentationDetents([.medium, .large]) }
        .onAppear {
            Visits.shared.feature("gift", 1)
            if before == nil { before = orders.gift?.backAddress ?? orders.address?.id }
            if name.isEmpty, phone.isEmpty, let g = orders.gift ?? orders.lastGift { name = g.name; phone = g.phone; msg = orders.gift?.msg ?? "" }
        }
    }

    private func box<C: View>(@ViewBuilder _ content: () -> C) -> some View {
        content().font(.ui(size: 16)).padding(.horizontal, 14).padding(.vertical, 12).frame(minHeight: 50)
            .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).strokeBorder(Theme.line))
    }

    private func start() {
        let n = String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(40))
        guard !n.isEmpty else { error = "اكتب اسم اللي يستلم."; Haptics.warning(); return }
        guard let p = OrderCenter.normalizedPhone(phone) else { error = "اكتب رقم جوال سعودي صحيح، مثل 05XXXXXXXX"; Haptics.warning(); return }
        guard orders.address != nil else { error = "حدد البيت على الخريطة."; Haptics.warning(); return }
        orders.startGift(GiftTo(name: n, phone: p, msg: String(msg.trimmingCharacters(in: .whitespacesAndNewlines).prefix(120)), backAddress: before))
        Visits.shared.feature("gift", 2)
        dismiss()
        tab?.wrappedValue = .home
    }
}

/// تنبيه في السلة إن الطلب رايح للبيت، عشان ما يرسله بالغلط
struct GiftCartNote: View {
    @Environment(OrderCenter.self) private var orders
    var body: some View {
        if let g = orders.gift {
            NavigationLink(value: Route.gift) {
                HStack(spacing: 12) {
                    Image(systemName: "house.fill").font(.ui(size: 17)).foregroundStyle(Theme.brandDeep)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(tv: "تطلب لبيتك · يستلم: \(g.name)").font(.ui(size: 15, weight: .semibold)).foregroundStyle(Theme.ink)
                        Text("نوصله للعنوان اللي تحت · اضغط للتغيير").font(.ui(size: 13)).foregroundStyle(Theme.muted)
                    }
                    Spacer(minLength: 0)
                }
                .padding(12)
                .background(.white, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous).strokeBorder(Theme.brand, lineWidth: 1.5))
            }
            .buttonStyle(PressableStyle(scale: 0.98))
        }
    }
}
