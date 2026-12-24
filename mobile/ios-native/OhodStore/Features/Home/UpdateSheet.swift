import SwiftUI

/// «فيه نسخة جديدة» (المالك ٢٥ ديسمبر ٢٠٢٦). store.app.update = {on, v, t, s, img, days, ban, items:[{id,t,s,img}]}
/// تطلع بس للنسخة الأقدم من v. تذكير وما تقفل التطبيق.
struct AppUpdate: Hashable, Sendable {
    struct Item: Hashable, Sendable { let title: String; let sub: String; let image: URL? }
    let version: String
    let title: String
    let sub: String
    let image: URL?
    let items: [Item]
    let days: Double
    /// إجباري: نافذة بالنص ما تتقفل لين يحدّث (المالك ٢٥ ديسمبر ٢٠٢٦)
    var force = false
    /// بنر المحل العادي (للي حدّث)
    let regularBanner: String?

    static let appStore = URL(string: "https://apps.apple.com/sa/app/id6833559955")!
    private static var current: String { Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "" }

    static func parse(_ d: [String: Any]?) -> AppUpdate? {
        guard let d, (CatalogParser.num(d["on"]) ?? 0) != 0, let v = CatalogParser.str(d["v"]), !v.isEmpty else { return nil }
        func s(_ k: String) -> String { CatalogParser.str(d[k]) ?? "" }
        let rows = ((d["items"] as? [Any]) ?? []).compactMap { $0 as? [String: Any] }
        var items: [Item] = []
        for r in rows.prefix(4) {
            let t = CatalogParser.str(r["t"]) ?? ""
            if !t.isEmpty { items.append(Item(title: t, sub: CatalogParser.str(r["s"]) ?? "", image: AppConfig.asset(CatalogParser.str(r["img"])))) }
        }
        let ban = s("ban")
        return AppUpdate(version: v, title: s("t").isEmpty ? "نزل تحديث جديد" : s("t"), sub: s("s"), image: AppConfig.asset(CatalogParser.str(d["img"])),
                         items: items, days: max(1, CatalogParser.num(d["days"]) ?? 3), force: (CatalogParser.num(d["force"]) ?? 0) != 0, regularBanner: ban.isEmpty ? nil : ban)
    }

    enum StoreCheck { case ready, notYet, unknown }
    /// هل النسخة نزلت فعلاً في App Store؟ حماية: لو انكتب رقم غلط بالإدارة ما يتقفل التطبيق على أحد
    func storeCheck() async -> StoreCheck {
        guard let u = URL(string: "https://itunes.apple.com/lookup?bundleId=sa.ohod.store&country=sa&t=\(Int(Date().timeIntervalSince1970 / 600))") else { return .unknown }
        var r = URLRequest(url: u, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 8)
        r.httpMethod = "GET"
        guard let (d, _) = try? await URLSession.shared.data(for: r),
              let j = try? JSONSerialization.jsonObject(with: d) as? [String: Any],
              let live = ((j["results"] as? [Any])?.first as? [String: Any])?["version"] as? String else { return .unknown }
        return live.compare(version, options: .numeric) == .orderedAscending ? .notYet : .ready
    }

    /// نسخة TestFlight: تجربة شكل التنبيه من «حسابي» (زرين تحت رقم الإصدار)
    static var isTestBuild: Bool { Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt" }
    static let sample = AppUpdate(version: "0", title: "نزل تحديث جديد", sub: "فيه ميزات جديدة تنتظرك. حدّث التطبيق وجرّبها.",
                                  image: AppConfig.asset("ban/art-bag.webp"), items: [], days: 3, regularBanner: nil)

    var isCurrent: Bool { Self.current.compare(version, options: .numeric) != .orderedAscending }
    private var key: String { "update.shown." + version }
    var due: Bool { Date().timeIntervalSince1970 - UserDefaults.standard.double(forKey: key) > days * 86400 }
    func markShown() { UserDefaults.standard.set(Date().timeIntervalSince1970, forKey: key) }
}

struct UpdateSheet: View {
    let update: AppUpdate
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                if let u = update.image {
                    RemoteImage(url: u, maxPixel: 900, contentMode: .fit, blendWhite: false).frame(height: isShort ? 230 : 200).padding(.top, 22)
                }
                Text(tv: update.title).font(.kufi(24, .bold)).foregroundStyle(Theme.ink).multilineTextAlignment(.center).padding(.top, 10)
                if !update.sub.isEmpty {
                    Text(tv: update.sub).font(.ui(size: 15.5)).foregroundStyle(Theme.muted).multilineTextAlignment(.center).padding(.top, 4)
                }
                VStack(spacing: 0) {
                    ForEach(update.items, id: \.self) { row($0) }
                }
                .padding(.top, 14)
            }
            .padding(.horizontal, 22)
        }
        .scrollBounceBehavior(.basedOnSize)
        .background(.white)
        .safeAreaInset(edge: .bottom) {
            VStack(spacing: 4) {
                Button { openURL(AppUpdate.appStore); dismiss() } label: { Text("حدّث التطبيق").frame(maxWidth: .infinity) }
                    .buttonStyle(PrimaryButtonStyle())
                Button("لاحقاً") { dismiss() }
                    .font(.ui(size: 15.5, weight: .semibold)).foregroundStyle(Theme.muted).frame(minHeight: 44)
            }
            .padding(.horizontal, 22).padding(.top, 8).background(.white)
        }
    }

    private var isShort: Bool { update.items.isEmpty }

    private func row(_ i: AppUpdate.Item) -> some View {
        VStack(spacing: 0) {
            Divider()
            HStack(spacing: 12) {
                if let u = i.image { RemoteImage(url: u, maxPixel: 200, contentMode: .fit, blendWhite: false).frame(width: 50, height: 50) }
                VStack(alignment: .leading, spacing: 2) {
                    Text(tv: i.title).font(.ui(size: 15.5, weight: .semibold)).foregroundStyle(Theme.ink)
                    if !i.sub.isEmpty { Text(tv: i.sub).font(.ui(size: 13.5)).foregroundStyle(Theme.muted) }
                }
                Spacer(minLength: 0)
            }
            .padding(.vertical, 10)
        }
        .accessibilityElement(children: .combine)
    }
}

/// التحديث الإجباري: نافذة بالنص فوق كل التطبيق، بدون «لاحقاً» ولا إغلاق
struct ForceUpdateView: View {
    let update: AppUpdate
    /// للتجربة بس (TestFlight): الضغط على الزر يقفلها
    var onPreviewDone: (() -> Void)? = nil
    @Environment(\.openURL) private var openURL

    var body: some View {
        ZStack {
            Color.black.opacity(0.55).ignoresSafeArea()
            VStack(spacing: 0) {
                if let u = update.image {
                    RemoteImage(url: u, maxPixel: 800, contentMode: .fit, blendWhite: false).frame(height: 170).padding(.top, 24)
                }
                Text(tv: update.title).font(.kufi(23, .bold)).foregroundStyle(Theme.ink).multilineTextAlignment(.center).padding(.top, 12)
                Text("نسختك قديمة. حدّث التطبيق عشان تكمّل طلباتك.")
                    .font(.ui(size: 15.5)).foregroundStyle(Theme.muted).multilineTextAlignment(.center).lineSpacing(4).padding(.top, 6)
                Button {
                    if let onPreviewDone { onPreviewDone() } else { openURL(AppUpdate.appStore) }
                } label: { Text("حدّث الحين").frame(maxWidth: .infinity) }
                    .buttonStyle(PrimaryButtonStyle())
                    .padding(.top, 20).padding(.bottom, 22)
            }
            .padding(.horizontal, 22)
            .frame(maxWidth: 340)
            .background(.white, in: RoundedRectangle(cornerRadius: 28, style: .continuous))
            .padding(.horizontal, 26)
        }
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(.isModal)
    }
}
