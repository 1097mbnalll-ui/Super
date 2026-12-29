// «سجّل رقمك»: الحفظ والحذف، رسالة وهدية خاصة لرقم واحد، والحماية
import { githubMock } from './support/github.mjs'; import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const w = (await import(path.join(here, '../worker.js'))).default;
const data = JSON.parse(fs.readFileSync(path.join(here, 'fixtures/catalog.json'), 'utf8')); data.store.closed = false; delete data.store.minOrder; data.store.fee = 0; data.store.freeOver = 0;




const sq = new DatabaseSync(':memory:');
const mk1 = (sql) => { let a = []; const st = { bind(...x) { a = x; return st; }, async first() { return sq.prepare(sql).get(...a) ?? null; }, async all() { return { results: sq.prepare(sql).all(...a) }; }, async run() { const r = sq.prepare(sql).run(...a); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; } }; return st; };
const DB = { prepare: mk1, async batch(l) { sq.exec('BEGIN'); try { const o = []; for (const s of l) o.push(await s.run()); sq.exec('COMMIT'); return o; } catch (e) { sq.exec('ROLLBACK'); throw e; } } };
const kv = new Map(); const LOCKS = { get: async (k, t) => { const v = kv.get(k); return v == null ? null : (t === 'json' ? JSON.parse(v) : v); }, put: async (k, v) => kv.set(k, v), delete: async (k) => kv.delete(k) };
const O = 'https://1097mbnalll-ui.github.io';
const env = { GITHUB_TOKEN: 'x', ADMIN_PIN: '2468', SECRET: 's', REPO: 'o/r', BRANCH: 'gh-pages', ALLOWED_ORIGIN: O, LOCKS, DB };
globalThis.fetch = githubMock(() => data, async () => new Response('{"ok":true}'), true);
let ipn = 0;
const call = async (p, body) => { if (p === '/save' && body.baseVersion === undefined) body = { ...body, baseVersion: (await call('/admin/catalog', { pin: body.pin })).version }; return w.fetch(new Request('https://x.dev' + p, { method: 'POST', headers: { Origin: O, 'CF-Connecting-IP': '7.1.' + (ipn++ % 250) + '.1' }, body: JSON.stringify(body) }), env, { waitUntil() {} }).then((r) => r.json()); };
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const A = { pin: '2468' };

const D1 = 'd-aaaaaaaaaaaaaaaaaaaa', D2 = 'd-bbbbbbbbbbbbbbbbbbbb', P1 = '0551112233', pid = data.products.find((p) => p.stock && p.price > 5 && p.price < 40 && !p.kg && !p.weigh).id;
let r = await call('/me/save', { dev: D1, phone: '123' }); ok(r.code === 'bad_phone', 'رقم غلط مرفوض');
r = await call('/me/save', { dev: 'x', phone: P1 }); ok(!r.ok, 'جهاز غلط مرفوض');
r = await call('/me/save', { dev: D1, phone: '+966 55 111 2233', name: '<b>سعد' }); ok(r.ok && r.phone === P1, 'انحفظ الرقم');
r = await call('/me', { dev: D2 }); ok(r.ok && !r.member && !r.msgs.length, 'جهاز ثاني ما يشوف شي');
ok(!(await call('/admin/members', {})).ok && !(await call('/admin/member-send', { phone: P1, title: 'x', body: 'y' })).ok, 'بدون رقم الإدارة مقفول');
r = await call('/admin/members', A); ok(r.ok && r.list.length === 1 && r.list[0].name === 'bسعد' && r.list[0].orders === 0 && r.list[0].reach === 0, 'القائمة في الإدارة ' + JSON.stringify(r.list));
await call('/push/promo', { sub: { native: 'ios', token: '11'.repeat(32) }, dev: D1 }); await call('/push/promo', { sub: { native: 'ios', token: '22'.repeat(32) }, dev: D2 });
r = await call('/admin/members', A); ok(r.list[0].reach === 1, 'يوصله إشعار');
r = await call('/admin/promo-segs', A); ok(r.segs.members === 1 && r.segs.all === 2, 'شريحة المسجلين');
r = await call('/admin/member-send', { ...A, phone: '0559999999', title: 'x', body: 'y' }); ok(r.code === 'not_member', 'رقم ما سجّل: ما ينرسل له');
r = await call('/admin/member-send', { ...A, phone: P1, title: 'x', body: 'y', gift: { value: 500 } }); ok(r.code === 'bad_gift', 'هدية كبيرة مرفوضة');
r = await call('/admin/member-send', { ...A, phone: P1, title: 'شكراً', body: 'هدية', gift: { value: 3, min: 0, days: 7 } }); ok(r.ok && /^VIP[0-9A-F]{6}$/.test(r.code) && r.reach === 1, 'هدية خاصة ' + r.code); const code = r.code;
r = await call('/me', { dev: D1 }); ok(r.msgs.length === 1 && r.msgs[0].code === code && r.msgs[0].value === 3, 'تطلع عنده في حسابي');
const ord = (x) => ({ items: { [pid]: 1 }, phone: P1, name: 'ع', lat: 24.8414, lng: 46.8299, pay: 'cash', sub: 'call', dev: D1, promo: code, ...x });
r = await call('/order', ord({ phone: '0552223344', dev: D2 })); ok(r.code === 'promo_invalid', 'رقم ثاني ما يستخدمها');
r = await call('/quote', { items: { [pid]: 1 }, promo: code, dev: D1 }); ok(r.promo === 3, 'التطبيق يشوف الخصم');
r = await call('/order', ord()); ok(r.ok && r.promoAmt === 3, 'صاحبها يستخدمها ' + (r.code || ''));
r = await call('/me', { dev: D1 }); ok(!r.msgs.length, 'بعد الاستخدام تختفي'); r = await call('/order', ord()); ok(!r.ok, 'ما تنستخدم مرتين ' + r.code);
r = await call('/admin/members', { ...A, phone: P1 }); ok(r.ok && r.items.length === 1 && r.last.length === 1 && r.msgs[0].used === 1, 'تفاصيل الزبون ' + JSON.stringify(r));
r = await call('/admin/members', A); ok(r.list[0].orders === 1, 'عدد طلباته');
await call('/admin/member-send', { ...A, phone: P1, title: 'x', body: 'y' }); r = await call('/admin/member-send', { ...A, phone: P1, title: 'x', body: 'y' }); ok(r.code === 'daily_limit', 'حد رسالتين باليوم');
r = await call('/me/save', { dev: D1, off: true }); ok(r.ok && !(await call('/me', { dev: D1 })).member && (await call('/admin/members', A)).list.length === 0, 'الحذف يشيله');
console.log(fails ? fails + ' فشل' : 'كله نجح'); process.exit(fails ? 1 : 0);
