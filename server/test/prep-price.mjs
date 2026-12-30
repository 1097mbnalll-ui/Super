import { githubMock } from './support/github.mjs';
// Local-only integration tests: real Worker, SQLite D1 adapter and in-memory KV.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import worker from '../worker.js';

const sql = new DatabaseSync(':memory:');
function prepare(query) {
  let args = [];
  return { bind(...values) { args = values; return this; },
    async first() { if (args.length > 100) throw new Error('too many SQL variables'); return sql.prepare(query).get(...args) ?? null; },
    async all() { if (args.length > 100) throw new Error('too many SQL variables'); return { results: sql.prepare(query).all(...args) }; },
    async run() { const r = sql.prepare(query).run(...args); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; } };
}
const DB = { prepare, async batch(statements) {
  sql.exec('BEGIN');
  try { const result = []; for (const statement of statements) result.push(await statement.run()); sql.exec('COMMIT'); return result; }
  catch (error) { sql.exec('ROLLBACK'); throw error; }
} };
const kv = new Map();
const LOCKS = { async get(k, type) { const value = kv.get(k); return value == null ? null : type === 'json' ? JSON.parse(value) : value; },
  async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } };
const origin = 'https://1097mbnalll-ui.github.io';
const env = { DB, LOCKS, GITHUB_TOKEN: 'test-fixture', ADMIN_PIN: '2468', SECRET: 'test-fixture-only', REPO: 'test/fixture', BRANCH: 'main', ALLOWED_ORIGIN: origin };
const catalog = JSON.parse(fs.readFileSync(new URL('./fixtures/catalog.json', import.meta.url)));
// المالك يقفل المتجر من الإدارة (closed) وهذا يتحفظ في data.json؛ الاختبار لازم ما يتأثر بحالة المحل اليوم
catalog.store = { ...catalog.store, closed: false }; delete catalog.store.minOrder; delete catalog.store.maxKm;
globalThis.fetch = githubMock(() => catalog, async (url, options = {}) => new Response(JSON.stringify(String(url).includes('api.github.com') && !options.method ? catalog : { ok: true })), true);
let ip = 0;
async function call(path, body = {}, address) {
  if(path==='/save'&&body.baseVersion===undefined)body={...body,baseVersion:(await call('/admin/catalog',{pin:body.pin,session:body.session})).version};
  const waits = [];
  const response = await worker.fetch(new Request('https://fixture.invalid' + path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': address || `10.0.0.${++ip}` }, body: JSON.stringify(body) }), env, { waitUntil(p) { waits.push(p); } });
  const result = await response.json(); await Promise.all(waits);
  return { status: response.status, ...result };
}
// المجهز يغيّر سعر المنتج في الموقع مباشرة مع تعديل الطلب (المالك ٣٠ ديسمبر ٢٠٢٦)
const owner = { pin: '2468' };
const live = (id) => catalog.products.find((x) => x.id === id);
const pick = (f) => catalog.products.find((x) => x.stock !== false && x.price > 3 && f(x));
// تتجهز قبل أول طلب (الخادم يحفظ الملف ٣٠ ثانية)
const PK = pick((x) => !x.packs && !x.old); PK.packs = [{ u: 'كرتون', n: 6, price: PK.price * 5 }];
const OF = pick((x) => !x.packs && !x.old && x.id !== PK.id); OF.old = OF.price + 2;
const order = async (key, qty = 1) => { const o = await call('/order', { items: { [key]: qty }, phone: '0551110099', lat: 24.84, lng: 46.83 }); assert.equal(o.ok, true, JSON.stringify(o)); return o.orderNo; };
test('prep-edit fix changes only that product price in the store', async () => {
  await call('/admin/orders', owner);
  const p = pick((x) => !x.packs && !x.old), from = p.price, before = JSON.stringify(catalog.products.filter((x) => x.id !== p.id)), store = JSON.stringify(catalog.store), no = await order(p.id, 3);
  let r = await call('/admin/prep-edit', { ...owner, no, key: 0, price: from + 1, reason: 'سعر الرف' });
  assert.equal(r.ok, true); assert.equal(r.fix, undefined); assert.equal(live(p.id).price, from, 'بدون fix المتجر ما يتغير');
  r = await call('/admin/prep-edit', { ...owner, no, key: 0, price: from + 2, reason: 'سعر الرف', fix: true });
  assert.equal(r.fix.ok, true, JSON.stringify(r)); assert.equal(r.fix.from, from); assert.equal(live(p.id).price, from + 2);
  assert.equal(JSON.stringify(catalog.products.filter((x) => x.id !== p.id)), before); assert.equal(JSON.stringify(catalog.store), store);
  assert.deepEqual(r.order.pedits.at(-1).store, { from, to: from + 2 });
  const q = await call('/quote', { items: { [p.id]: 1 } }); assert.equal(q.lines[0].price, from + 2);
  r = await call('/admin/prep-edit', { ...owner, no, key: 0, qty: 2, reason: 'كمية', fix: true });
  assert.equal(r.ok, true); assert.equal(r.fix, undefined); assert.equal(live(p.id).price, from + 2);
  live(p.id).price = from; r = await call('/admin/prep-edit', { ...owner, no, key: 0, reason: 'سعر الموقع', fix: true });
  assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(live(p.id).price, from + 2);
  assert.equal((await call('/admin/prep-edit', { ...owner, no, key: 0, reason: 'x', fix: true })).code, 'same');
  r = await call('/admin/prep-edit', { ...owner, no, key: 0, price: from * 20, reason: 'غلطة', fix: true });
  assert.equal(r.ok, true); assert.equal(r.fix.code, 'far'); assert.equal(live(p.id).price, from + 2);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM alog WHERE act='price_fix'").get().n, 2);
});
test('fix on a pack changes the pack only; ends an offer when price reaches the old one', async () => {
  const p = PK, base = p.price, no = await order(p.id + '~0');
  let r = await call('/admin/prep-edit', { ...owner, no, key: 0, price: base * 5 + 1, reason: 'الكرتون', fix: true });
  assert.equal(r.fix.ok, true, JSON.stringify(r)); assert.equal(live(p.id).packs[0].price, base * 5 + 1); assert.equal(live(p.id).price, base);
  const s = OF, was = s.old, no2 = await order(s.id);
  r = await call('/admin/prep-edit', { ...owner, no: no2, key: 0, price: was, reason: 'العرض خلص', fix: true });
  assert.equal(r.fix.ok, true); assert.equal(live(s.id).old, undefined);
});
test('github failure keeps the order edit and says so; preparer allowed, supervisor not', async () => {
  const p = pick((x) => !x.packs && !x.old), from = p.price, no = await order(p.id), f = globalThis.fetch;
  globalThis.fetch = async (u, o = {}) => o.method === 'PUT' ? new Response('{}', { status: 500 }) : f(u, o);
  const r = await call('/admin/prep-edit', { ...owner, no, key: 0, price: from + 1, reason: 'سعر الرف', fix: true }); globalThis.fetch = f;
  assert.equal(r.ok, true); assert.equal(r.fix.ok, false); assert.equal(live(p.id).price, from);
  for (const [role, pin, ok] of [['preparer', '71234', true], ['supervisor', '81234', false]]) {
    const a = await call('/admin/staff-save', { ...owner, name: role, role, loginPin: pin, active: true }); assert.equal(a.ok, true, JSON.stringify(a));
    const s = await call('/enter', { pin }); assert.ok(s.token, JSON.stringify(s));
    const e = await call('/admin/prep-edit', { session: s.token, no, key: 0, price: from + (ok ? 2 : 3), reason: 'سعر الرف', fix: true }); assert.equal(e.ok, ok, JSON.stringify(e));
  }
  assert.equal(live(p.id).price, from + 2);
});
