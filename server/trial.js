// «وضع التجربة» (طلب المالك ٢٩ ديسمبر ٢٠٢٦): خادم منفصل (ohod-trial) بقاعدة وKV خاصة فيه، ويشغّل نفس كود worker.js.
// المالك يطلب من جواله كأنه زبون، والطلب ما يدخل قاعدة المحل: لا مجهز ولا مندوب ولا مبيعات ولا إشعارات.
// ما عنده أي مفتاح من مفاتيح المحل، وأي اتصال خارجي مقطوع ما عدا قراءة data.json من الموقع. مسارات الإدارة والموظفين مقفولة.
import app from "./worker.js";
const net = globalThis.fetch.bind(globalThis);
globalThis.fetch = async (u, o = {}) => {
  if (String(u && u.url || u).startsWith("https://api.github.com/") && (!o.method || o.method === "GET")) return net("https://1097mbnalll-ui.github.io/Super/data.json");
  return new Response('{"ok":false,"code":"trial"}', { status: 503, headers: { "Content-Type": "application/json" } });
};
const OPEN = /^\/(ping|stock|quote|order|order-add|track|cancel|rate|suggest|sub-answer|promo\/check|mine|hit|ev|cart-ping|trial\/next)?$/;
const DAY = 864e5; let swept = 0;
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), path = url.pathname.replace(/\/+$/, ""), origin = env.ALLOWED_ORIGIN;
    const out = (s, b) => new Response(JSON.stringify(b), { status: s, headers: { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin", "Content-Type": "application/json; charset=utf-8" } });
    if (!env.TRIAL) return out(500, { ok: false, code: "config" });   // حماية: ما يشتغل أبداً على إعدادات خادم المحل
    if (req.method === "OPTIONS") return out(200, {});
    if (!OPEN.test(path)) return out(404, { ok: false, code: "not_found" });
    if (path !== "/trial/next") {
      if (path === "/order" && Date.now() - swept > 36e5) { swept = Date.now(); for (const t of ["orders", "oline"]) await env.DB.prepare(t === "orders" ? "DELETE FROM orders WHERE created < ?" : "DELETE FROM oline WHERE no NOT IN (SELECT no FROM orders WHERE created >= ?)").bind(Date.now() - DAY).run().catch(() => {}); }
      return app.fetch(req, env, ctx);
    }
    // الخطوة الجاية بدل العمال: جاهز ← في الطريق ← وصل (لصاحب الطلب بس: الرقم + نفس الجوال)
    if (req.headers.get("Origin") !== origin) return out(403, { ok: false, code: "origin" });
    const b = await req.json().catch(() => ({})), n = Number(String(b.no || "").replace(/\D/g, "")) - 1000, ph = String(b.phone || "").replace(/\D/g, "").replace(/^(966|0)/, "");
    const row = n > 0 && ph.length === 9 ? await env.DB.prepare("SELECT status, phone FROM orders WHERE no = ?").bind(n).first().catch(() => null) : null;
    if (!row || String(row.phone).replace(/\D/g, "").slice(-9) !== ph) return out(404, { ok: false, code: "not_found" });
    const call = async (p, body) => (await app.fetch(new Request(url.origin + p, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": "127.0.0.1" }, body: JSON.stringify({ pin: env.ADMIN_PIN, ...body }) }), env, ctx)).json();
    const no = "#" + (1000 + n); let r = { ok: false, code: "done" };
    if (row.status === "new") {
      const p = ((await call("/admin/prep", {})).orders || []).find((x) => x.no === no);
      if (p && p.stage !== "ready") { const checks = {}; for (const l of p.lines) checks[l.key] = "picked"; r = await call("/admin/prep-save", { no, version: p.version, orderUpdated: p.orderUpdated, stage: "ready", checks }); return out(r.ok ? 200 : 409, { ok: !!r.ok, step: "ready", code: r.code }); }
      await call("/driver/status", { no, status: "accepted" }); r = await call("/driver/status", { no, status: "onway" });
    } else if (row.status === "accepted") r = await call("/driver/status", { no, status: "onway" });
    else if (row.status === "onway") r = await call("/driver/status", { no, status: "delivered" });
    return out(r.ok ? 200 : 409, { ok: !!r.ok, step: r.status || "", code: r.code });
  },
};
