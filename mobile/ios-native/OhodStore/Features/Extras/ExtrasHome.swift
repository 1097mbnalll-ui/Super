import SwiftUI

/// صف «خلّها على أحد» تحت البنر: نفس شكل مربعات الأقسام. الثابتة (وصفات، قائمة، لبيتك) وبعدها مربعات المالك من الإدارة
struct ServicesRow: View {
    @Binding var path: NavigationPath
    @Environment(CatalogStore.self) private var catalog

    private struct Tile: Identifiable { let id: String; let title: String; let image: URL?; let route: Route }

    private var tiles: [Tile] {
        guard !catalog.store.isOff("svc") else { return [] }
        let fixed: [(String, String, String, String)] = [
            ("cook", "وصفات أحد", "ban/sv-cook.webp", "recipes"),
            ("house", "قائمة مشترياتي", "ban/sv-house.webp", "house"),
            ("gift", "اطلب لبيتك", "ban/sv-gift.webp", "gift"),
        ]
        var out = fixed.compactMap { x in catalog.route(go: x.3).map { Tile(id: x.0, title: x.1, image: AppConfig.asset(x.2), route: $0) } }
        out += catalog.store.extras.tiles.compactMap { t in catalog.route(go: t.go).map { Tile(id: t.id, title: t.title, image: t.image, route: $0) } }
        return out
    }

    var body: some View {
        let list = tiles
        if !list.isEmpty {
            VStack(spacing: 8) {
                SectionHeader(title: catalog.store.extras.title)
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10, alignment: .top), count: 3), spacing: 12) {
                    ForEach(list) { t in
                        Button {
                            Visits.shared.feature(t.id, 1)
                            path.append(t.route)
                        } label: { tile(t) }
                        .buttonStyle(PressableStyle(scale: 0.96))
                    }
                }
                .padding(.horizontal, 16)
            }
            .padding(.top, 18)
            .onAppear { for t in list { Visits.shared.feature(t.id, 0) } }
        }
    }

    private func tile(_ t: Tile) -> some View {
        VStack(spacing: 7) {
            RoundedRectangle(cornerRadius: 20, style: .continuous).fill(Theme.surface)
                .aspectRatio(1, contentMode: .fit)
                .overlay {
                    if let u = t.image {
                        RemoteImage(url: u, maxPixel: 420, contentMode: .fill, blendWhite: false)
                    } else {
                        Image(systemName: "sparkles").font(.ui(size: 28)).foregroundStyle(Theme.brand)
                    }
                }
                .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))
            Text(tv: t.title)
                .font(.ui(size: 13, weight: .semibold))
                .foregroundStyle(Theme.ink)
                .multilineTextAlignment(.center)
                .lineLimit(2, reservesSpace: true)
        }
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
    }
}

/// صفحة أضافها المالك من الإدارة
struct ExtraPageView: View {
    let pageID: String
    @Binding var path: NavigationPath
    @Environment(CatalogStore.self) private var catalog

    var body: some View {
        ScrollView {
            if let page = catalog.page(pageID) {
                VStack(alignment: .leading, spacing: 14) {
                    ForEach(Array(page.blocks.enumerated()), id: \.offset) { _, b in block(b) }
                }
                .padding(.vertical, 14)
                .frame(maxWidth: .infinity, alignment: .leading)
            } else {
                ContentUnavailableView("الصفحة مو متوفرة الحين", systemImage: "doc")
                    .padding(.top, 60)
            }
        }
        .background(Theme.pageBG)
        .navigationTitle(tr(catalog.page(pageID)?.title ?? ""))
        .navigationBarTitleDisplayMode(.inline)
    }

    @ViewBuilder private func head(_ b: ExtraPage.Block) -> some View {
        if !b.head.isEmpty { SectionHeader(title: b.head) }
    }

    @ViewBuilder private func block(_ b: ExtraPage.Block) -> some View {
        switch b.kind {
        case "img":
            if let u = b.image {
                let picture = PageImage(url: u)
                if let r = catalog.route(go: b.go) {
                    Button { path.append(r) } label: { picture }.buttonStyle(PressableStyle(scale: 0.98))
                } else { picture }
            }
        case "text":
            head(b)
            if !b.text.isEmpty { Text(tv: b.text).font(.ui(size: 15.5)).foregroundStyle(Theme.ink).lineSpacing(4).padding(.horizontal, 16) }
        case "prods":
            let list = b.ids.compactMap { catalog.product($0) }.filter { catalog.isAvailable($0) }
            if !list.isEmpty { head(b); ProductGrid(products: list) }
        case "recipes":
            if !catalog.recipes.isEmpty { head(b); RecipeGrid(recipes: catalog.recipes, path: $path) }
        case "btn":
            if let r = catalog.route(go: b.go) {
                Button { path.append(r) } label: { Text(tv: b.text.isEmpty ? "افتح" : b.text) }
                    .buttonStyle(PrimaryButtonStyle()).padding(.horizontal, 16)
            }
        default:
            EmptyView()
        }
    }
}

/// صورة بعرض الصفحة وارتفاعها الطبيعي
private struct PageImage: View {
    let url: URL
    @State private var image: UIImage?
    var body: some View {
        Group {
            if let image {
                Image(uiImage: image).resizable().aspectRatio(contentMode: .fit)
            } else {
                Theme.surface.aspectRatio(2, contentMode: .fit)
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
        .padding(.horizontal, 16)
        .task(id: url) { image = await ImagePipeline.shared.image(url, maxPixel: 1200) }
    }
}
