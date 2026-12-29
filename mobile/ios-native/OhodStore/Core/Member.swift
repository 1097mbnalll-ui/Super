import Foundation
import Observation

/// «سجّل رقمك» (المالك ٢٩ ديسمبر ٢٠٢٦): اختياري، من تعريف أول فتحة أو من «حسابي». الرقم ينحفظ في الجهاز وفي الخادم (/me/save) مع Device.id،
/// والرسائل والهدايا الخاصة تجي من /me. يطفى بـ store.app.off = ["member"]. الرقم مو متحقق منه، فالخادم ما يرجع أي طلب أو رصيد بناء عليه.
@MainActor @Observable
final class MemberCenter {
    static let shared = MemberCenter()

    struct Message: Identifiable, Equatable {
        let title: String, body: String, at: Double, code: String?, value: Double, min: Double
        var id: Double { at }
    }

    private(set) var phone = UserDefaults.standard.string(forKey: "member.phone") ?? "" {
        didSet { UserDefaults.standard.set(phone, forKey: "member.phone") }
    }
    private(set) var messages: [Message] = []
    private(set) var busy = false
    var registered: Bool { !phone.isEmpty }

    /// يرجع نص الخطأ، أو nil لو انحفظ
    func save(_ raw: String, orders: OrderCenter, api: String) async -> String? {
        guard let p = OrderCenter.normalizedPhone(raw) else { return "اكتب رقم جوال سعودي صحيح، مثل 05XXXXXXXX" }
        guard !api.isEmpty, !busy else { return api.isEmpty ? "ما فيه اتصال، جرّب بعد شوي" : nil }
        busy = true; defer { busy = false }
        let (_, j) = await API.post(api, "/me/save", ["dev": Device.id, "phone": p, "name": orders.name])
        guard j["ok"] as? Bool == true else { return "ما انحفظ، تأكد من النت وجرّب مرة ثانية" }
        phone = p
        if orders.phone.isEmpty { orders.phone = p }
        return nil
    }

    func remove(api: String) async -> Bool {
        let (_, j) = await API.post(api, "/me/save", ["dev": Device.id, "off": true])
        guard j["ok"] as? Bool == true else { return false }
        phone = ""; messages = []
        return true
    }

    func refresh(api: String) async {
        guard registered, !api.isEmpty else { return }
        let (_, j) = await API.post(api, "/me", ["dev": Device.id])
        guard j["ok"] as? Bool == true, let list = j["msgs"] as? [[String: Any]] else { return }
        messages = list.compactMap { m in
            guard let t = m["t"] as? String, let b = m["b"] as? String, let at = CatalogParser.num(m["at"]) else { return nil }
            return Message(title: t, body: b, at: at, code: m["code"] as? String, value: CatalogParser.num(m["value"]) ?? 0, min: CatalogParser.num(m["min"]) ?? 0)
        }
    }
}
