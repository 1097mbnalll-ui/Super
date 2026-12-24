import SwiftUI

struct RecipeImage: View {
    let recipe: Recipe
    var maxPixel = 600
    @Environment(CatalogStore.self) private var catalog
    var body: some View {
        if let u = recipe.image {
            RemoteImage(url: u, maxPixel: maxPixel, contentMode: .fit, blendWhite: false)
        } else {
            let first = recipe.items.first { !$0.home }?.options.lazy.compactMap { catalog.product($0.id)?.imageURL }.first
            RemoteImage(url: first, maxPixel: maxPixel).padding(16)
        }
    }
}

/// كروت الوصفات: ٢ بالصف
struct RecipeGrid: View {
    let recipes: [Recipe]
    @Binding var path: NavigationPath
    var body: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 12, alignment: .top), count: 2), spacing: 18) {
            ForEach(recipes) { r in
                Button { path.append(Route.recipe(r.id)) } label: {
                    VStack(alignment: .leading, spacing: 4) {
                        Color.white.aspectRatio(1.2, contentMode: .fit)
                            .overlay { RecipeImage(recipe: r) }
                            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                            .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).strokeBorder(Theme.line))
                        Text(tv: r.name).font(.ui(size: 15.5, weight: .bold)).foregroundStyle(Theme.ink)
                            .lineLimit(2).multilineTextAlignment(.leading).padding(.top, 3)
                        if r.minutes > 0 { Text(tv: "\(r.minutes) دقيقة").font(.ui(size: 13)).foregroundStyle(Theme.muted) }
                    }
                    .contentShape(Rectangle())
                }
                .buttonStyle(PressableStyle(scale: 0.97))
            }
        }
        .padding(.horizontal, 16)
    }
}

struct RecipesView: View {
    @Binding var path: NavigationPath
    @Environment(CatalogStore.self) private var catalog
    var body: some View {
        ScrollView {
            Text("اختر الوصفة، ومقاديرها كلها توصلك لبيتك.")
                .font(.ui(size: 15)).foregroundStyle(Theme.muted)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 16).padding(.vertical, 12)
            RecipeGrid(recipes: catalog.recipes, path: $path).padding(.bottom, 24)
        }
        .background(Theme.pageBG)
        .navigationTitle("وصفات أحد")
        .navigationBarTitleDisplayMode(.inline)
    }
}

/// وش أضافت كل وصفة للسلة: الضغط مرة ثانية يحدّث وما يكرر (CK.add في الموقع)
@MainActor
enum RecipeAdded { static var byRecipe: [String: [String: Int]] = [:] }

struct RecipeView: View {
    let recipeID: String
    @Environment(CatalogStore.self) private var catalog
    @Environment(Cart.self) private var cart
    @Environment(\.liveTab) private var tab
    @State private var part = 0
    @State private var toggled: Set<Int> = []
    @State private var picks: [Int: String] = [:]
    @State private var qtys: [Int: Double] = [:]
    @State private var editing: RecipeLine?

    var body: some View {
        if let r = catalog.recipe(recipeID) {
            let lines = RecipeMath.lines(r, catalog: catalog, toggled: toggled, picks: picks, qtys: qtys)
            let chosen = lines.filter { $0.on && $0.product != nil }
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Color.white.aspectRatio(1.16, contentMode: .fit).overlay { RecipeImage(recipe: r, maxPixel: 1200) }.clipped()
                    VStack(alignment: .leading, spacing: 4) {
                        Text(tv: r.name).font(.kufi(23, .bold)).foregroundStyle(Theme.ink)
                        if r.minutes > 0 { Text(tv: "جاهزة خلال \(r.minutes) دقيقة").font(.ui(size: 14.5)).foregroundStyle(Theme.muted) }
                    }
                    .padding(.horizontal, 16)
                    if !r.steps.isEmpty {
                        HStack(spacing: 8) {
                            chip("مقادير الوصفة", 0)
                            chip("طريقة التحضير", 1)
                        }
                        .padding(.horizontal, 16)
                    }
                    if part == 0 || r.steps.isEmpty { ingredients(lines) } else { steps(r) }
                }
                .padding(.bottom, 20)
            }
            .background(Theme.pageBG)
            .navigationTitle(tr(r.name))
            .navigationBarTitleDisplayMode(.inline)
            .safeAreaInset(edge: .bottom) {
                Button { add(r, chosen) } label: {
                    HStack {
                        Text(tv: buttonTitle(r, chosen.count))
                        Spacer()
                        if !chosen.isEmpty { Text(tv: Money.sar(total(chosen))) }
                    }
                }
                .buttonStyle(PrimaryButtonStyle())
                .disabled(chosen.isEmpty).opacity(chosen.isEmpty ? 0.5 : 1)
                .padding(.horizontal, 16).padding(.vertical, 8)
                .background(.bar)
            }
            .sheet(item: $editing) { l in
                IngredientSheet(line: l, options: RecipeMath.available(l.item, catalog).map { $0.1 }, pick: { picks[l.index] = $0; qtys[l.index] = nil },
                                quantity: { qtys[l.index] = $0 })
                    .presentationDetents([.medium, .large])
            }
            .onAppear { Visits.shared.feature("cook", 1); Visits.shared.feature("k_" + recipeID, 1) }
        } else {
            ContentUnavailableView("الوصفة مو متوفرة الحين", systemImage: "fork.knife")
        }
    }

    private func chip(_ title: String, _ i: Int) -> some View {
        Button { withAnimation(.snappy(duration: 0.2)) { part = i } } label: { Chip(title: title, selected: part == i) }
            .buttonStyle(PressableStyle())
            .accessibilityAddTraits(part == i ? .isSelected : [])
    }

    @ViewBuilder private func ingredients(_ lines: [RecipeLine]) -> some View {
        note("عندك شي منها؟ اضغط عليه وينشال من الحساب.")
        grid(lines.filter { !$0.item.home })
        let home = lines.filter { $0.item.home && $0.product != nil }
        if !home.isEmpty {
            SectionHeader(title: "غالباً عندك بالبيت").padding(.top, 6)
            note("ما حسبناها. ناقصك شي؟ اضغط عليه وينضاف.")
            grid(home)
        }
    }

    private func note(_ t: String) -> some View {
        Text(tv: t).font(.ui(size: 14)).foregroundStyle(Theme.muted).padding(.horizontal, 16)
    }

    private func grid(_ lines: [RecipeLine]) -> some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10, alignment: .top), count: 3), spacing: 14) {
            ForEach(lines) { l in card(l) }
        }
        .padding(.horizontal, 16)
    }

    private func card(_ l: RecipeLine) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Button {
                guard l.product != nil else { return }
                Haptics.selected()
                Visits.shared.feature("cook", 2)
                if toggled.contains(l.index) { toggled.remove(l.index) } else { toggled.insert(l.index) }
            } label: {
                VStack(alignment: .leading, spacing: 2) {
                    Theme.surface.aspectRatio(1, contentMode: .fit)
                        .overlay { RemoteImage(url: l.product?.imageURL, maxPixel: 300).padding(10) }
                        .overlay(alignment: .bottomTrailing) {
                            if l.product != nil {
                                Image(systemName: l.on ? "checkmark" : "plus")
                                    .font(.ui(size: 12, weight: .bold)).foregroundStyle(l.on ? .white : Theme.ink)
                                    .frame(width: 26, height: 26)
                                    .background(l.on ? Theme.brand : .white, in: Circle())
                                    .padding(6)
                            }
                        }
                        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                        .opacity(l.on ? 1 : 0.55)
                    Text(tv: l.item.name).font(.ui(size: 14, weight: .bold)).foregroundStyle(Theme.ink).lineLimit(2).multilineTextAlignment(.leading).padding(.top, 4)
                    Text(tv: l.product == nil ? "خلص من عندنا الحين" : amount(l)).font(.ui(size: 12.5)).foregroundStyle(Theme.muted).lineLimit(2).multilineTextAlignment(.leading)
                    if l.product != nil { Text(tv: Money.sar(l.total)).font(.kufi(13, .bold)).foregroundStyle(l.on ? Theme.ink : Theme.muted) }
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(PressableStyle(scale: 0.97))
            .accessibilityAddTraits(l.on ? .isSelected : [])
            if l.on {
                Button { editing = l } label: {
                    Text("غيّر").font(.ui(size: 13.5, weight: .semibold)).foregroundStyle(Theme.brandDeep).underline()
                        .frame(minWidth: 44, minHeight: 36, alignment: .leading).contentShape(Rectangle())
                }
                .accessibilityLabel(Text(tv: "غيّر \(l.item.name)"))
            }
        }
    }

    private func amount(_ l: RecipeLine) -> String {
        guard let p = l.product else { return "" }
        if l.weighed { return Weight.label(Int((l.qty * 1000).rounded())) }
        return (l.qty > 1 ? "\(Int(l.qty)) × " : "") + (p.unit.isEmpty ? "حبة" : p.unit)
    }

    private func steps(_ r: Recipe) -> some View {
        VStack(alignment: .leading, spacing: 14) {
            ForEach(Array(r.steps.enumerated()), id: \.offset) { i, s in
                HStack(alignment: .top, spacing: 12) {
                    Text(tv: "\(i + 1)").font(.kufi(14, .bold)).foregroundStyle(Theme.copperInk)
                        .frame(width: 30, height: 30).background(Theme.copperSoft, in: Circle())
                    Text(verbatim: s).font(.ui(size: 15.5)).foregroundStyle(Theme.ink).lineSpacing(4).padding(.top, 3)
                }
            }
        }
        .padding(.horizontal, 16)
    }

    private func buttonTitle(_ r: Recipe, _ n: Int) -> String {
        if n == 0 { return "ما اخترت شي" }
        if addedBefore(r) { return "حدّث السلة" }
        return n > 10 ? "أضف \(n) غرض للسلة" : "أضف \(n) أغراض للسلة"
    }
    private func total(_ lines: [RecipeLine]) -> Double {
        var t = 0.0
        for l in lines { t += l.total }
        return t
    }

    private func addedBefore(_ r: Recipe) -> Bool {
        !cart.isEmpty && (RecipeAdded.byRecipe[r.id] ?? [:]).keys.contains { cart.line($0).qty > 0 }
    }

    private func add(_ r: Recipe, _ chosen: [RecipeLine]) {
        // السلة فضت (انرسل الطلب أو مسحها): نبدأ من جديد
        if cart.isEmpty { RecipeAdded.byRecipe = [:] }
        for (id, n) in RecipeAdded.byRecipe[r.id] ?? [:] { cart.takeBack(id, n) }
        var now: [String: Int] = [:]
        for l in chosen {
            guard let p = l.product else { continue }
            let n = cart.addAmount(p, units: l.qty, weighed: l.weighed, catalog: catalog)
            if n > 0 { now[p.id, default: 0] += n }
        }
        RecipeAdded.byRecipe[r.id] = now
        guard !now.isEmpty else { Haptics.warning(); return }
        Visits.shared.feature("cook", 3)
        Visits.shared.feature("k_" + r.id, 3)
        Haptics.success()
        tab?.wrappedValue = .cart
    }
}

/// «غيّر»: الكمية، والبدائل المتوفرة
private struct IngredientSheet: View {
    let line: RecipeLine
    let options: [Product]
    let pick: (String) -> Void
    let quantity: (Double) -> Void
    @State private var qty: Double = 1
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    HStack {
                        Text("الكمية").font(.ui(size: 16, weight: .bold))
                        Spacer()
                        stepButton("minus", -1)
                        Text(tv: line.weighed ? Weight.label(Int((qty * 1000).rounded())) : "\(Int(qty))").font(.kufi(17, .bold)).frame(minWidth: 76)
                        stepButton("plus", 1)
                    }
                    if options.count > 1 {
                        Text("أو بدّله").font(.ui(size: 16, weight: .bold))
                        ForEach(options) { p in
                            Button { pick(p.id); dismiss() } label: {
                                HStack(spacing: 12) {
                                    RemoteImage(url: p.imageURL, maxPixel: 160).frame(width: 54, height: 54)
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(tv: p.name).font(.ui(size: 14.5, weight: .semibold)).foregroundStyle(Theme.ink).multilineTextAlignment(.leading)
                                        Text(tv: p.unit).font(.ui(size: 12.5)).foregroundStyle(Theme.muted)
                                    }
                                    Spacer(minLength: 4)
                                    Text(tv: Money.sar(p.price)).font(.kufi(13.5, .bold)).foregroundStyle(Theme.ink)
                                }
                                .padding(10)
                                .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous)
                                    .strokeBorder(p.id == line.product?.id ? Theme.brand : Theme.line, lineWidth: p.id == line.product?.id ? 2 : 1))
                                .contentShape(Rectangle())
                            }
                            .buttonStyle(PressableStyle(scale: 0.98))
                        }
                    }
                }
                .padding(16)
            }
            .navigationTitle(tr(line.item.name)).navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("تم") { dismiss() } } }
        }
        .onAppear { qty = line.qty }
    }

    private func stepButton(_ icon: String, _ d: Double) -> some View {
        Button {
            let s = line.weighed ? 0.25 : 1.0
            qty = min(50, max(s, qty + d * s)); quantity(qty); Haptics.selected()
        } label: {
            Image(systemName: icon).font(.ui(size: 15, weight: .bold)).foregroundStyle(Theme.brandDeep)
                .frame(width: 44, height: 44).background(Theme.surface, in: Circle())
        }
        .accessibilityLabel(Text(tv: d > 0 ? "زيادة" : "نقص"))
    }
}
