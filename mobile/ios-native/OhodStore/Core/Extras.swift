import Foundation
import Observation

// «خلّها على أحد» (٢٤ ديسمبر ٢٠٢٦): وصفات أحد، قائمة مشترياتي، اطلب لبيتك، وأي مربع أو صفحة يضيفها المالك من
// الإدارة ← «الوصفات والميزات». كل المحتوى من data.json، فالإضافة والحذف والترتيب والصور بدون تحديث للتطبيق.
// الإطفاء: store.app.off = ["svc"] (الصف كله) أو "cook" / "house" / "gift"

/// مكوّن الوصفة: الكمية = perPerson × ٤ ÷ حجم العبوة (نفس ckQty في الموقع)
struct RecipeItem: Hashable, Sendable {
    let name: String
    let amount: Double
    let options: [Option]
    /// غالباً عنده بالبيت: ما ينحسب إلا لو ضغط عليه
    let home: Bool
    /// من البدائل ياخذ الأرخص
    let best: Bool
    struct Option: Hashable, Sendable { let id: String; let pack: Double }
}

struct Recipe: Hashable, Sendable, Identifiable {
    let id: String
    let name: String
    let minutes: Int
    let image: URL?
    let items: [RecipeItem]
    let steps: [String]
}

/// مربع من الإدارة: go = cat:<قسم> prod:<منتج> offers deals recipes house gift page:<صفحة>
struct ServiceTile: Hashable, Sendable, Identifiable {
    let id: String
    let title: String
    let sub: String
    let image: URL?
    let go: String
}

/// صفحة من الإدارة. نوع جزء ما يعرفه التطبيق ينتجاهل وباقي الصفحة يطلع
struct ExtraPage: Hashable, Sendable, Identifiable {
    let id: String
    let title: String
    let blocks: [Block]
    struct Block: Hashable, Sendable {
        let kind: String     // img / text / prods / recipes / btn
        var head = ""
        var text = ""
        var image: URL? = nil
        var ids: [String] = []
        var go = ""
    }
}

struct Extras: Sendable {
    var title = "خلّها على أحد"
    var recipes: [Recipe] = []
    var tiles: [ServiceTile] = []
    var pages: [ExtraPage] = []
    /// بنرات التطبيق من الإدارة (store.app.bans = [{id,t,img,go,off?}]): صورة كاملة ووجهة. النسخ قبل 1.3 تتجاهلها
    var banners: [ServiceTile] = []

    static func parse(_ s: [String: Any], english en: Bool) -> Extras {
        func str(_ v: Any?) -> String { CatalogParser.str(v) ?? "" }
        func on(_ v: Any?) -> Bool { (CatalogParser.num(v) ?? 0) != 0 }
        func objects(_ v: Any?) -> [[String: Any]] { (v as? [Any])?.compactMap { $0 as? [String: Any] } ?? [] }
        var out = Extras()
        out.recipes = objects(s["cook"]).compactMap { d in
            let id = str(d["id"]), name = str(en && !str(d["en"]).isEmpty ? d["en"] : d["name"])
            guard !id.isEmpty, !name.isEmpty, !on(d["off"]) else { return nil }
            let items: [RecipeItem] = objects(d["items"]).compactMap { it in
                let options: [RecipeItem.Option] = ((it["ids"] as? [Any]) ?? []).compactMap { x in
                    guard let a = x as? [Any], a.count >= 2, let pid = CatalogParser.str(a[0]), let pack = CatalogParser.num(a[1]), pack > 0 else { return nil }
                    return RecipeItem.Option(id: pid, pack: pack)
                }
                guard !options.isEmpty else { return nil }
                return RecipeItem(name: str(en && !str(it["en"]).isEmpty ? it["en"] : it["n"]), amount: CatalogParser.num(it["a"]) ?? 1,
                                  options: options, home: on(it["home"]), best: on(it["best"]))
            }
            guard items.contains(where: { !$0.home }) else { return nil }
            // الصورة المرفوعة من الإدارة، أو الجاهزة ban/dish-<id>.webp. الوصفة الجديدة بدون صورة تاخذ صورة أول منتج
            let image = AppConfig.asset(CatalogParser.str(d["img"])) ?? (id.hasPrefix("r_") ? nil : AppConfig.asset("ban/dish-\(id).webp"))
            return Recipe(id: id, name: name, minutes: Int(CatalogParser.num(d["min"]) ?? 0), image: image, items: items,
                          steps: ((d["steps"] as? [Any]) ?? []).compactMap { CatalogParser.str($0) })
        }
        if let svc = s["svc"] as? [String: Any] {
            if let t = CatalogParser.str(svc["t"]) { out.title = t }
            out.tiles = objects(svc["items"]).compactMap { x in
                let id = str(x["id"]), title = str(x["t"]), go = str(x["go"])
                guard !id.isEmpty, !title.isEmpty, !go.isEmpty, on(x["app"]) else { return nil }
                return ServiceTile(id: id, title: title, sub: str(x["s"]), image: AppConfig.asset(CatalogParser.str(x["img"])), go: go)
            }
        }
        out.banners = objects((s["app"] as? [String: Any])?["bans"]).compactMap { b in
            let id = str(b["id"])
            guard !id.isEmpty, !on(b["off"]), let image = AppConfig.asset(CatalogParser.str(b["img"])) else { return nil }
            return ServiceTile(id: id, title: str(b["t"]), sub: "", image: image, go: str(b["go"]))
        }
        out.pages = objects(s["pages"]).compactMap { p in
            let id = str(p["id"])
            guard !id.isEmpty else { return nil }
            return ExtraPage(id: id, title: str(p["t"]), blocks: objects(p["blocks"]).map { b in
                ExtraPage.Block(kind: str(b["k"]), head: str(b["h"]), text: str(b["t"]), image: AppConfig.asset(CatalogParser.str(b["img"])),
                                ids: ((b["ids"] as? [Any]) ?? []).compactMap { CatalogParser.str($0) }, go: str(b["go"]))
            })
        }
        return out
    }
}

/// الصور اللي يرفعها المالك من الإدارة (imgs في data.json، مفتاحها u…): تنكتب ملف بالجهاز مرة وحدة وتنعرض مثل أي صورة
enum UploadedImages {
    nonisolated(unsafe) private(set) static var keys: Set<String> = []
    private static let folder: URL = {
        let u = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("uploads", isDirectory: true)
        try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
        return u
    }()
    private static func file(_ key: String) -> URL { folder.appendingPathComponent(key + ".img") }

    static func url(_ key: String) -> URL? { keys.contains(key) ? file(key) : nil }

    /// ينادى قبل تحليل باقي الملف (في الخلفية)
    static func store(_ imgs: Any?) {
        var ready: Set<String> = []
        for (k, v) in (imgs as? [String: Any]) ?? [:] {
            guard k.hasPrefix("u"), k.range(of: "^[A-Za-z0-9_-]{2,60}$", options: .regularExpression) != nil else { continue }
            let f = file(k)
            if FileManager.default.fileExists(atPath: f.path) { ready.insert(k); continue }
            guard let s = v as? String, let comma = s.firstIndex(of: ","), let d = Data(base64Encoded: String(s[s.index(after: comma)...])) else { continue }
            if (try? d.write(to: f, options: .atomic)) != nil { ready.insert(k) }
        }
        keys = ready
    }
}

// MARK: - حساب الوصفة

struct RecipeLine: Identifiable {
    let index: Int
    let item: RecipeItem
    let product: Product?
    /// بالحبات، أو بالكيلو للمنتج اللي بالوزن
    let qty: Double
    let weighed: Bool
    var on: Bool
    var id: Int { index }
    var total: Double { (product?.price ?? 0) * qty }
}

@MainActor
enum RecipeMath {
    static func quantity(_ item: RecipeItem, _ o: RecipeItem.Option, weighed: Bool) -> Double {
        let v = item.amount * 4 / o.pack
        return weighed ? max(0.25, (v * 4 - 0.2).rounded(.up) / 4) : max(1, (v - 0.12).rounded(.up))
    }

    /// toggled = اللي ضغط عليها الزبون (تنعكس عن الأصل)، picks = البديل المختار، qtys = الكمية اللي عدّلها
    static func lines(_ r: Recipe, catalog: CatalogStore, toggled: Set<Int> = [], picks: [Int: String] = [:], qtys: [Int: Double] = [:]) -> [RecipeLine] {
        r.items.enumerated().map { i, it in
            let options = available(it, catalog)
            var chosen = options.first { $0.0.id == picks[i] }
            if chosen == nil, it.best {
                var low = Double.infinity
                for (o, p) in options {
                    let cost = quantity(it, o, weighed: catalog.isWeighed(p)) * p.price
                    if cost < low - 0.001 { low = cost; chosen = (o, p) }
                }
            }
            guard let (o, p) = chosen ?? options.first else { return RecipeLine(index: i, item: it, product: nil, qty: 0, weighed: false, on: false) }
            let w = catalog.isWeighed(p)
            return RecipeLine(index: i, item: it, product: p, qty: qtys[i] ?? quantity(it, o, weighed: w), weighed: w, on: toggled.contains(i) ? it.home : !it.home)
        }
    }

    static func available(_ it: RecipeItem, _ catalog: CatalogStore) -> [(RecipeItem.Option, Product)] {
        it.options.compactMap { o in
            guard let p = catalog.product(o.id), catalog.isAvailable(p), p.price > 0 else { return nil }
            return (o, p)
        }
    }
}

// MARK: - تشغيل وإطفاء

extension CatalogStore {
    /// الوصفات اللي أغراضها متوفرة
    var recipes: [Recipe] {
        guard !store.isOff("cook") else { return [] }
        return store.extras.recipes.filter { r in r.items.contains { !$0.home && !RecipeMath.available($0, self).isEmpty } }
    }
    func recipe(_ id: String) -> Recipe? { store.extras.recipes.first { $0.id == id } }
    func page(_ id: String) -> ExtraPage? { store.extras.pages.first { $0.id == id } }

    /// وجهة المربع أو الزر. nil = الوجهة مطفية أو انحذفت أو نوع جديد ما يعرفه التطبيق، فما ينعرض
    func route(go: String) -> Route? {
        switch go {
        case "offers": return .offers
        case "deals": return dealProducts.isEmpty ? nil : .deals
        case "recipes": return recipes.isEmpty ? nil : .recipes
        case "house": return store.isOff("house") ? nil : .lists
        case "gift": return store.isOff("gift") ? nil : .gift
        default: break
        }
        let parts = go.split(separator: ":", maxSplits: 1).map(String.init)
        guard parts.count == 2 else { return nil }
        switch parts[0] {
        case "cat": return category(parts[1]) == nil ? nil : .category(parts[1])
        case "prod": return product(parts[1]) == nil ? nil : .product(parts[1])
        case "page": return page(parts[1]) == nil ? nil : .page(parts[1])
        case "recipe": return recipe(parts[1]) == nil ? nil : .recipe(parts[1])
        default: return nil
        }
    }
}

// MARK: - قائمة مشترياتي

struct ShoppingItem: Codable, Equatable, Identifiable {
    var id: String          // رقم المنتج
    var qty: Int            // حبات، أو جرامات لو grams
    var grams: Bool
    var on = true           // مطفي = ما يبيه هالمرة
}

struct ShoppingList: Codable, Equatable, Identifiable {
    var id = UUID().uuidString
    var name: String
    var items: [ShoppingItem] = []
}

/// القوائم على جهاز الزبون بس (مثل ohod-house في الموقع)
@MainActor
@Observable
final class ListBook {
    static let shared = ListBook()
    var lists: [ShoppingList] { didSet { save() } }
    var current: String

    private init() {
        var saved: [ShoppingList] = []
        if let d = UserDefaults.standard.data(forKey: "lists.v1"), let l = try? JSONDecoder().decode([ShoppingList].self, from: d) { saved = l }
        if saved.isEmpty { saved = [ShoppingList(name: "قائمتي")] }
        lists = saved
        current = saved[0].id
    }
    private func save() { if let d = try? JSONEncoder().encode(lists) { UserDefaults.standard.set(d, forKey: "lists.v1") } }

    var index: Int { lists.firstIndex { $0.id == current } ?? 0 }
    var list: ShoppingList { lists[index] }

    func create(_ name: String) {
        guard lists.count < 10 else { return }
        let n = String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(30))
        let l = ShoppingList(name: n.isEmpty ? "قائمة جديدة" : n)
        lists.append(l); current = l.id
    }
    func rename(_ name: String) {
        let n = String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(30))
        if !n.isEmpty { lists[index].name = n }
    }
    func deleteCurrent() {
        lists.remove(at: index)
        if lists.isEmpty { lists = [ShoppingList(name: "قائمتي")] }
        current = lists[0].id
    }
    func add(_ p: Product, weighed: Bool) {
        let i = index
        if let j = lists[i].items.firstIndex(where: { $0.id == p.id }) { lists[i].items[j].on = true; return }
        lists[i].items.insert(ShoppingItem(id: p.id, qty: weighed ? 1000 : 1, grams: weighed), at: 0)
    }
    func toggle(_ id: String) { edit(id) { $0.on.toggle() } }
    func step(_ id: String, up: Bool) { edit(id) { $0.qty = min($0.grams ? 50_000 : 99, max($0.grams ? 500 : 1, $0.qty + ($0.grams ? 500 : 1) * (up ? 1 : -1))) } }
    func remove(_ id: String) { let i = index; lists[i].items.removeAll { $0.id == id } }
    private func edit(_ id: String, _ change: (inout ShoppingItem) -> Void) {
        let i = index
        guard let j = lists[i].items.firstIndex(where: { $0.id == id }) else { return }
        change(&lists[i].items[j])
    }
}

// MARK: - اطلب لبيتك

/// المستلم في البيت: ينرسل مع الطلب (to) وينمسح بعد ما ينرسل. العنوان اللي كان مختار قبل يرجع
struct GiftTo: Codable, Equatable {
    var name: String
    var phone: String
    var msg = ""
    var backAddress: String? = nil
}

extension Cart {
    /// يضيف كمية فوق الموجود بالسلة، على قد المتوفر. يرجع اللي انضاف (حبات أو جرامات)
    func addAmount(_ p: Product, units: Double, weighed: Bool, catalog: CatalogStore) -> Int {
        let have = line(p.id).qty
        if weighed {
            let g = Int((units * 1000).rounded())
            // سطر قديم بالعدد (قبل دعم الوزن): حبة = كيلو
            let base = have > 0 && !isWeighed(p.id) ? have * 1000 : have
            setWeight(p.id, grams: min(50_000, base + g))
            return line(p.id).qty - base
        }
        let want = have + Int(units.rounded(.up))
        set(p.id, min(want, limit(for: p.id, in: catalog) ?? want))
        return max(0, line(p.id).qty - have)
    }
    func takeBack(_ id: String, _ amount: Int) { if amount > 0 { set(id, max(0, line(id).qty - amount)) } }
}
