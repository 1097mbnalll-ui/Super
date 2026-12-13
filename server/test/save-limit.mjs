// اختبار: حفظ الكتالوج بأكثر من ١٢ ألف منتج (كان يرفض bad_data/too many لما تعدّى المخزون ١٢٠٠٠ منتج، ١٣ ديسمبر ٢٠٢٦)
// التشغيل:  node server/test/save-limit.mjs   (node 22)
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

let r;
const big = JSON.parse(JSON.stringify(data));
const base = big.products.length, tpl = big.products[0];
for (let i = 0; big.products.length < 12500; i++) big.products.push({ ...tpl, id: 'big' + i, name: 'منتج ' + i, bc: undefined });
ok(big.products.length === 12500, 'كتالوج تجريبي ١٢٥٠٠ منتج (كان ' + base + ')');
r = await call('/save', { ...A, data: big }); ok(r.ok, 'حفظ ١٢٥٠٠ منتج ينقبل: ' + (r.code || 'ok') + (r.detail ? ' ' + r.detail : ''));
const huge = { ...big, products: big.products.concat(Array.from({ length: 18000 }, (_, i) => ({ ...tpl, id: 'h' + i, name: 'ه' + i }))) };
r = await call('/save', { ...A, data: huge }); ok(!r.ok && r.code === 'bad_data' && r.detail === 'too many', 'فوق ٣٠٠٠٠ منتج مرفوض (حماية): ' + r.code);
// مخزون أكثر من ١٢٠٠٠ صنف ما ينقص بصمت
const stock = {}; for (let i = 0; i < 12100; i++) stock['sk' + i] = 5;
r = await call('/save', { ...A, data: big, stock }); ok(r.ok, 'حفظ مخزون ١٢١٠٠ صنف: ' + (r.code || 'ok'));
ok(sq.prepare("SELECT COUNT(*) n FROM stock WHERE id LIKE 'sk%'").get().n === 12100, 'كل الأصناف انحفظت في D1 (مو أول ١٢٠٠٠ بس)');
console.log(fails ? fails + ' فشل' : 'كل الفحوص نجحت'); process.exit(fails ? 1 : 0);
