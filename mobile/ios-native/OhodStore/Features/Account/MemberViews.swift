import SwiftUI

/// خانة الرقم وزر الحفظ: نفسها في نافذة «حسابي» وفي آخر بطاقة من التعريف
struct MemberSheet: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(OrderCenter.self) private var orders
    @Environment(\.dismiss) private var dismiss
    @State private var phone = ""
    @State private var error: String?
    @FocusState private var focused: Bool
    private var member: MemberCenter { MemberCenter.shared }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(tv: member.registered ? "رقم جوالك" : "سجّل رقمك وتوصلك مزايا خاصة").font(.kufi(20, .bold, relativeTo: .title3))
            Text(tv: MemberSheet.note).font(.ui(size: 14.5)).foregroundStyle(Theme.muted).lineSpacing(4)
            MemberField(phone: $phone, error: error).focused($focused)
            Button {
                Task {
                    error = await member.save(phone, orders: orders, api: catalog.apiBase)
                    if error == nil { Haptics.success(); dismiss() } else { Haptics.warning() }
                }
            } label: { if member.busy { ProgressView().tint(.white) } else { Text(tv: "احفظ رقمي") } }
                .buttonStyle(PrimaryButtonStyle())
                .disabled(member.busy)
            if member.registered {
                Button(role: .destructive) {
                    Task { if await member.remove(api: catalog.apiBase) { dismiss() } else { error = "ما انحذف، جرّب مرة ثانية" } }
                } label: { Text(tv: "احذف رقمي").font(.ui(size: 15, weight: .semibold)).frame(maxWidth: .infinity, minHeight: 44) }
            }
        }
        .padding(20)
        .frame(maxHeight: .infinity, alignment: .top)
        .onChange(of: phone) { _, _ in error = nil }
        .onAppear { phone = member.registered ? member.phone : orders.phone; focused = phone.isEmpty }
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
    }

    static let note = "نستخدم رقمك عشان نحفظه لطلباتك ونرسل لك عروض وهدايا خاصة داخل التطبيق. تقدر تحذفه متى ما تبغى."
}

struct MemberField: View {
    @Binding var phone: String
    var error: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            TextField("05XXXXXXXX", text: $phone)
                .keyboardType(.phonePad)
                .textContentType(.telephoneNumber)
                .font(.ui(size: 18, weight: .semibold))
                .multilineTextAlignment(.leading)
                .environment(\.layoutDirection, .leftToRight)
                .padding(.horizontal, 16).frame(minHeight: 54)
                .background(.white, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).strokeBorder(error == nil ? Theme.line : Theme.copperInk))
                .accessibilityLabel(Text(tv: "رقم الجوال"))
            if let error { Text(tv: error).font(.ui(size: 13, weight: .semibold)).foregroundStyle(Theme.copperInk) }
        }
    }
}

/// «خاص لك»: رسالة أو هدية أرسلها المحل لرقم الزبون
struct MemberMessageCard: View {
    let message: MemberCenter.Message
    let use: (String) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(tv: message.title).font(.kufi(16, .bold))
            Text(tv: message.body).font(.ui(size: 14.5)).foregroundStyle(Theme.muted).lineSpacing(3)
            if let code = message.code {
                HStack {
                    Text(tv: "خصم \(Money.sar(message.value))" + (message.min > 0 ? " على طلب \(Money.sar(message.min))" : ""))
                        .font(.ui(size: 14, weight: .semibold)).foregroundStyle(Theme.brandDeep)
                    Spacer(minLength: 8)
                    Button { use(code) } label: {
                        Text(tv: "استخدمه").font(.ui(size: 14.5, weight: .bold)).foregroundStyle(.white)
                            .padding(.horizontal, 18).frame(minHeight: 44)
                            .background(Theme.brand, in: Capsule())
                    }
                    .buttonStyle(PressableStyle(scale: 0.96))
                }
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.mintSoft, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}
