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
globalThis.fetch = githubMock(() => catalog, async (url, options = {}) => new Response(JSON.stringify(String(url).includes('api.github.com') && !options.method ? catalog : { ok: true })), false);
let ip = 0;
async function call(path, body = {}, address) {
  if(path==='/save'&&body.baseVersion===undefined)body={...body,baseVersion:(await call('/admin/catalog',{pin:body.pin,session:body.session})).version};
  const waits = [];
  const response = await worker.fetch(new Request('https://fixture.invalid' + path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': address || `10.0.0.${++ip}` }, body: JSON.stringify(body) }), env, { waitUntil(p) { waits.push(p); } });
  const result = await response.json(); await Promise.all(waits);
  return { status: response.status, ...result };
}
// D1 يقبل ١٠٠ قيمة بالكثير: صفحة الطلبات لازم تشتغل مع أكثر من ١٠٠ طلب (المالك ٢٩ نوفمبر ٢٠٢٦)
test('admin orders works with more than 100 orders (D1 bind limit)', async () => {
  const owner = { pin: '2468' };
  await call('/admin/orders', owner);
  for (let i = 1; i <= 150; i++) sql.prepare("INSERT INTO orders (created, updated, status, phone, data, day, hour, total, fee, items, pay, ch, tail, cost, src) VALUES (?, ?, 'delivered', '0551112222', ?, '2026-11-29', 12, 10, 0, 1, 'cash', '', '', 0, 'web')").run(Date.now() - i * 1000, Date.now(), JSON.stringify({ lines: [], total: 10, phone: '0551112222' }));
  const r = await call('/admin/orders', { ...owner, limit: 500 });
  assert.equal(r.ok, true, JSON.stringify(r).slice(0, 200));
  assert.equal(r.orders.length, 150);
});
// المجهز يعدّل سعر منتج: الإجمالي يتغير، والتعديل ينحفظ دايم في الطلب ويحتاج سبب (المالك ٢ ديسمبر ٢٠٢٦)
test('prep-edit changes price, keeps a permanent record, needs a reason', async () => {
  const owner = { pin: '2468' };
  const p = catalog.products.find((x) => x.stock !== false && x.price > 3 && !x.packs);
  const o = await call('/order', { items: { [p.id]: 2 }, phone: '0551110099', lat: 24.84, lng: 46.83 });
  assert.equal(o.ok, true, JSON.stringify(o));
  assert.equal((await call('/admin/prep-edit', { ...owner, no: o.orderNo, key: 0, price: p.price + 1 })).code, 'reason');
  const r = await call('/admin/prep-edit', { ...owner, no: o.orderNo, key: 0, price: p.price + 1, reason: 'سعر الرف' });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.order.pedits.length, 1); assert.equal(r.order.pedits[0].to.price, p.price + 1);
  const list = await call('/admin/orders', { ...owner, limit: 500 }); const got = list.orders.find((x) => x.no === o.orderNo);
  assert.equal(got.pedits.length, 1); assert.ok(Math.abs(got.total - (o.total + 2)) < 0.01, got.total + ' vs ' + o.total);
});
