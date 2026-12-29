// خادم طلبات التجربة (ohod-trial، المالك ٢٩ ديسمبر ٢٠٢٦: «مكان كود الخصم يحط رمز معين ويصير ما يطلع لهم»).
// طلب معه كود التجربة يحوّله worker.js هنا (ربط داخلي TRIAL، ما له رابط عام). نفس كود الخادم لكن بقاعدة وKV خاصة:
// لا مجهز ولا مندوب ولا مبيعات ولا مخزون ولا إشعارات. ما عنده أي مفتاح من مفاتيح المحل، وأي اتصال خارجي مقطوع ما عدا قراءة data.json من الموقع.
// أرقام الطلبات من #901001، والطلب يمشي لحاله: جاهز بعد دقيقة، في الطريق بعد دقيقتين، وصل بعد ٤.
import app from "./worker.js";
const net = globalThis.fetch.bind(globalThis);
globalThis.fetch = async (u, o = {}) => {
  if (String((u && u.url) || u).startsWith("https://api.github.com/") && (!o.method || o.method === "GET")) return net("https://1097mbnalll-ui.github.io/Super/data.json");
  return new Response('{"ok":false,"code":"trial"}', { status: 503, headers: { "Content-Type": "application/json" } });
};
export const TRIAL_BASE = 900000;
const OPEN = /^\/(order|order-add|track|cancel|rate|suggest|sub-answer|push\/order)$/, KEEP = 7 * 864e5;
let ready = false;
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), path = url.pathname.replace(/\/+$/, ""), no404 = () => new Response('{"ok":false,"code":"not_found"}', { status: 404, headers: { "Content-Type": "application/json" } });
    if (!env.IS_TRIAL || !OPEN.test(path) || req.method !== "POST") return no404();   // ما يشتغل أبداً على إعدادات خادم المحل
    const body = await req.json().catch(() => ({})), origin = String(env.ALLOWED_ORIGIN).split(",")[0].trim();
    const call = async (p, b) => (await app.fetch(new Request(url.origin + p, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": "127.0.0.1" }, body: JSON.stringify({ pin: env.ADMIN_PIN, ...b }) }), env, ctx)).json();
    if (path === "/order") {
      if (!ready) {   // أول مرة: الجداول، والترقيم يبدأ من فوق أرقام المحل
        await call("/admin/prep", {});
        await env.DB.batch([env.DB.prepare("INSERT OR IGNORE INTO orders (no, created, updated, status, phone, data, day, hour, total, fee, items) VALUES (?, 0, 0, 'canceled', '', '{}', '', 0, 0, 0, 0)").bind(TRIAL_BASE),
          env.DB.prepare("DELETE FROM orders WHERE created < ?").bind(Date.now() - KEEP), env.DB.prepare("DELETE FROM oline WHERE no NOT IN (SELECT no FROM orders)")]);
        ready = true;
      }
      delete body.promo;
    }
    const n = Number(String(body.no || "").replace(/\D/g, "")) - 1000;
    if (path === "/track" && n > TRIAL_BASE) await step(env, call, n).catch(() => {});
    return app.fetch(new Request(req.url, { method: "POST", headers: req.headers, body: JSON.stringify(body) }), env, ctx);
  },
};
// بدل العمال: خطوة وحدة مع كل متابعة، حسب عمر الطلب
async function step(env, call, n) {
  const row = await env.DB.prepare("SELECT status, created FROM orders WHERE no = ?").bind(n).first(), no = "#" + (1000 + n);
  const age = row ? (Date.now() - row.created) / 1000 * (Number(env.TRIAL_SPEED) || 1) : 0;
  if (!row || age < 60) return;
  if (row.status === "new") {
    const p = ((await call("/admin/prep", {})).orders || []).find((x) => x.no === no);
    if (p && p.stage !== "ready") { const checks = {}; for (const l of p.lines) checks[l.key] = "picked"; await call("/admin/prep-save", { no, version: p.version, orderUpdated: p.orderUpdated, stage: "ready", checks }); return; }
    if (age >= 120) { await call("/driver/status", { no, status: "accepted" }); await call("/driver/status", { no, status: "onway" }); }
  } else if (row.status === "accepted") await call("/driver/status", { no, status: "onway" });
  else if (row.status === "onway" && age >= 240) await call("/driver/status", { no, status: "delivered" });
}
