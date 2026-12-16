// اختبار: جدول إشعارات العروض اليومي (الكرون كل ١٥ دقيقة): الموعد، مرة وحدة بالخانة، تنوّع الرسالة، الحد اليومي، المتجر مقفل
// التشغيل:  node server/test/promo-sched.mjs   (node 22)
import { githubMock } from './support/github.mjs'; import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const w = (await import(path.join(here, '../worker.js'))).default;
const data = JSON.parse(fs.readFileSync(path.join(here, 'fixtures/catalog.json'), 'utf8'));
data.store.closed = false; delete data.store.minOrder; data.store.deal95 = { on: true, min: 0, price: 0.95, limit: 1, ids: ['drinks2', 'dairy3'] }; data.store.fee = 10; data.store.freeOver = 100; data.store.shop = [24.84, 46.83]; delete data.store.maxKm; delete data.store.zone;
const sq = new DatabaseSync(':memory:');
const mk1 = (sql) => { let a = []; const st = { bind(...x) { a = x; return st; }, async first() { return sq.prepare(sql).get(...a) ?? null; }, async all() { return { results: sq.prepare(sql).all(...a) }; }, async run() { const r = sq.prepare(sql).run(...a); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; } }; return st; };
const DB = { prepare: mk1, async batch(l) { sq.exec('BEGIN'); try { const o = []; for (const s of l) o.push(await s.run()); sq.exec('COMMIT'); return o; } catch (e) { sq.exec('ROLLBACK'); throw e; } } };
const kv = new Map(); const LOCKS = { get: async (k, t) => { const v = kv.get(k); return v == null ? null : (t === 'json' ? JSON.parse(v) : v); }, put: async (k, v) => kv.set(k, v), delete: async (k) => kv.delete(k) };
const O = 'https://1097mbnalll-ui.github.io';
const env = { LATE_CHECK_MS: 0, GITHUB_TOKEN: 'x', ADMIN_PIN: '2468', SECRET: 's', REPO: 'o/r', BRANCH: 'gh-pages', ALLOWED_ORIGIN: O, LOCKS, DB };
globalThis.fetch = githubMock(() => data, async () => new Response('{"ok":true}'), true);
let ipn = 0; const call = async (p, body, ip) => {
  if (p === '/save' && body && body.baseVersion === undefined) body = { ...body, baseVersion: (await call('/admin/catalog', { pin: body.pin, session: body.session })).version }; // الحفظ صار يحتاج نسخة المتجر اللي بدأت منها
  return rawCall(p, body, ip);
};
const rawCall = (p, body, ip) => w.fetch(new Request('https://x.dev' + p, { method: 'POST', headers: { Origin: O, 'CF-Connecting-IP': ip || '8.8.' + (ipn++ % 250) + '.1' }, body: JSON.stringify(body) }), env, { waitUntil() {} }).then((r) => r.json());
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const A = { pin: '2468' };
const P = (id) => data.products.find((p) => p.id === id);

import crypto from 'node:crypto';
const ec = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
env.APNS_KEY = ec.privateKey.export({ type: 'pkcs8', format: 'pem' }); env.APNS_KEY_ID = 'KEY1234567'; env.APNS_TEAM_ID = 'TEAM123456'; env.APNS_TOPIC = 'sa.ohod.store';
const calls = [];
globalThis.fetch = githubMock(() => data, async (url, o = {}) => { url = String(url); if (/push\.apple\.com/.test(url)) { calls.push(JSON.parse(o.body)); return new Response('{}', { status: 200 }); } return new Response('{"ok":true}'); }, true);
const tok = (n) => (String(n).padStart(2, '0')).repeat(32);
for (const n of [11, 22, 33]) await call('/push/promo', { sub: { native: 'ios', token: tok(n) } });
const put = () => call('/save', { ...A, data });
await put();
const CRON = '*/15 * * * *';
// وقت الرياض → ميلي ثانية (الرياض = UTC+3)
const at = (day, hm) => Date.parse(day + 'T' + hm + ':00+03:00');
const tick = async (ms, cron = CRON) => { const ps = []; await w.scheduled({ cron, scheduledTime: ms }, env, { waitUntil: (p) => ps.push(p) }); await Promise.all(ps); await new Promise((r) => setTimeout(r, 30)); };
const sent = () => calls.length;
let r;
await tick(at('2026-12-14', '11:35'));
ok(sent() === 0, 'الجدول مطفي افتراضياً: ما يرسل شي');
r = await call('/admin/promo-sched', A); ok(r.ok && r.sched.on === false && r.sched.slots.length === 3, 'الإعداد الافتراضي ٣ خانات ومطفي: ' + r.sched.slots.map((s) => s.at).join(' ، '));
ok(r.sched.slots.every((s) => s.msgs.length >= 7), 'كل خانة فيها ٧ رسائل جاهزة على الأقل');
r = await call('/admin/promo-sched', { pin: '9999', save: { on: true, slots: r.sched.slots } }); ok(!r.ok, 'بدون رقم الإدارة مرفوض');
const base = (await call('/admin/promo-sched', A)).sched;
r = await call('/admin/promo-sched', { ...A, save: { on: true, slots: [{ id: 'a', at: '25:99', seg: 'all', msgs: [{ t: 'x', b: 'y' }] }] } }); ok(!r.ok && r.code === 'bad_request', 'وقت غلط مرفوض');
r = await call('/admin/promo-sched', { ...A, save: { on: true, slots: [{ id: 'a', at: '12:00', seg: 'all', msgs: [] }] } }); ok(!r.ok && r.code === 'no_messages', 'تشغيل بدون رسائل مرفوض');
r = await call('/admin/promo-sched', { ...A, save: { ...base, on: true } }); ok(r.ok && r.sched.on, 'تشغيل الجدول');
await tick(at('2026-12-14', '11:15'));
ok(sent() === 0, 'قبل موعد الخانة (١١:١٥) ما يرسل');
await tick(at('2026-12-14', '11:35'));
ok(sent() === 3, 'الخانة الأولى (١١:٣٠): انرسلت لـ٣ أجهزة: ' + sent());
const first = calls[0].aps.alert.title;
await tick(at('2026-12-14', '11:50'));
ok(sent() === 3, 'الكرون الثاني بنفس الخانة ما يكرر الإرسال');
await tick(at('2026-12-14', '15:05'));
ok(sent() === 6, 'الخانة الثانية (١٥:٠٠) انرسلت');
await tick(at('2026-12-14', '18:50'));
ok(sent() === 9, 'الخانة الثالثة (١٨:٤٥) انرسلت');
ok(sq.prepare("SELECT COUNT(*) n FROM alog WHERE act='promo_push'").get().n === 3, 'كل إرسال انسجّل في سجل العمليات (يدخل في الحد اليومي)');
// بكرة: الرسالة تتغير
calls.length = 0;
await tick(at('2026-12-15', '11:32'));
ok(sent() === 3 && calls[0].aps.alert.title !== first, 'بكرة نفس الخانة برسالة ثانية: «' + first + '» ← «' + calls[0].aps.alert.title + '»');
// ٧ أيام: ما تتكرر الرسالة بنفس الخانة
const seen = new Set();
for (let d = 16; d <= 22; d++) { calls.length = 0; sq.exec("DELETE FROM alog WHERE act='promo_push'"); /* السجل بوقت الجهاز الحقيقي: بدون مسحه يشتغل الحد اليومي على الأيام المحاكاة */ await tick(at('2026-12-' + d, '11:31')); if (calls[0]) seen.add(calls[0].aps.alert.title); }
ok(seen.size === 7, '٧ أيام = ٧ رسائل مختلفة في الخانة الأولى: ' + seen.size);
// تأخر الكرون أكثر من ساعة: نتخطى (ما نرسل إشعار متأخر)
calls.length = 0; await tick(at('2026-12-23', '12:40'));
ok(sent() === 0, 'الكرون تأخر أكثر من ساعة عن الموعد: يتخطى');
// الحد اليومي ٤ (مع الإرسال اليدوي): لو وصل الحد ما يرسل الجدول
const nowR = Date.now(), hmNow = new Date(nowR + 3 * 3600e3).toISOString().slice(11, 16);
await call('/admin/promo-sched', { ...A, save: { on: true, slots: [{ id: 'z', at: hmNow, seg: 'all', msgs: [{ t: 'ت', b: 'ب' }] }] } });
calls.length = 0; sq.exec("DELETE FROM alog WHERE act='promo_push'"); sq.exec("DELETE FROM promo_sched_log");
for (let i = 0; i < 4; i++) await call('/admin/promo-push', { ...A, title: 'ي' + i, body: 'ب' });
calls.length = 0; await tick(nowR);
ok(sent() === 0, 'وصل الحد اليومي (٤ إرسالات): الجدول ما يرسل');
sq.exec("DELETE FROM alog WHERE act='promo_push'"); await tick(nowR);
ok(sent() === 3, 'بعد ما نزل العدد تحت ٤، الجدول يرسل');
// المتجر مقفل: ما نرسل
data.store.closed = true; await put();
sq.exec("DELETE FROM promo_sched_log"); sq.exec("DELETE FROM alog WHERE act='promo_push'"); calls.length = 0;
await call('/admin/promo-sched', { ...A, save: { ...base, on: true } });
await tick(at('2026-12-24', '11:35'));
ok(sent() === 0, 'المتجر مقفل: ما يرسل عروض');
data.store.closed = false; await put();
// تجربة على جوال الإدارة
r = await call('/admin/promo-sched', { ...A, test: 's1' }); ok(r.ok && r.test && r.msg && r.msg.t, 'زر «جرّب» يرجع رسالة اليوم: ' + (r.msg && r.msg.t));
r = await call('/admin/promo-sched', { ...A, test: 'nope' }); ok(!r.ok, 'خانة غلط مرفوضة');
// المندوب ما يغيّر الجدول
await call('/admin/team-save', { ...A, name: 'مندوب', role: 'driver', newPin: '5151' });
r = await call('/admin/promo-sched', { pin: '5151' }); ok(!r.ok, 'المندوب ما يشوف ولا يغيّر الجدول');
// كرون ثاني (تقرير آخر اليوم) ما يرسل عروض
calls.length = 0; await tick(at('2026-12-25', '11:35'), '0 17 * * *');
ok(sent() === 0, 'كرون التقرير ما يرسل عروض');
console.log(fails ? fails + ' فشل' : 'كل الفحوص نجحت'); process.exit(fails ? 1 : 0);
