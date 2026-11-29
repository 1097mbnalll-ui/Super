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
