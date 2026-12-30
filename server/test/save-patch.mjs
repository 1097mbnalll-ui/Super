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
// الحفظ التلقائي من الإدارة: /save-patch يطبّق التعديل بس على آخر نسخة (المالك ٣٠ ديسمبر ٢٠٢٦)
const owner = { pin: '2468' }, J = JSON.stringify, P = catalog.products;
const save = (patch, more = {}) => call('/save-patch', { ...owner, patch, ...more });
const live = (id) => catalog.products.find((x) => x.id === id);
test('patch changes only its fields and keeps edits from another device', async () => {
  const a = P[0].id, b = P[1].id, v = (await call('/admin/catalog', owner)).version, rest = J(catalog.products.slice(2)), store = J(catalog.store);
  let r = await save({ products: { set: { [a]: { set: { price: 11.5 } } } } }, { baseVersion: v });
  assert.equal(r.ok, true, J(r)); assert.ok(r.version, 'نفس النسخة: يرجع إصدار جديد'); assert.equal(live(a).price, 11.5);
  // جهاز ثاني نسخته قديمة: يعدّل اسم نفس المنتج ومنتج ثاني، والسعر الجديد ما يرجع
  r = await save({ products: { set: { [a]: { set: { name: 'اسم جديد' } }, [b]: { set: { stock: false } } } } }, { baseVersion: v });
  assert.equal(r.ok, true); assert.equal(r.version, undefined, 'نسخته قديمة: ما ياخذ إصدار');
  assert.equal(live(a).price, 11.5); assert.equal(live(a).name, 'اسم جديد'); assert.equal(live(b).stock, false);
  assert.equal(J(catalog.products.slice(2)), rest); assert.equal(J(catalog.store), store);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM alog WHERE act='price'").get().n, 1);
});
test('add, delete, order, store keys, stock and cost', async () => {
  const ids = catalog.products.map((x) => x.id), np = { id: 'pnew1', name: 'خبز', unit: 'حبة', price: 2, cat: catalog.cats[0].id, img: '', stock: true };
  let r = await save({ products: { add: [{ o: np, after: ids[2] }], del: [ids[4]] }, store: { set: { fee: 7 }, del: ['tagline_en'] } }, { stock: { pnew1: 9 }, costs: { pnew1: 1.2 } });
  assert.equal(r.ok, true, J(r)); assert.equal(r.stock.pnew1, 9);
  assert.deepEqual(catalog.products.map((x) => x.id), [...ids.slice(0, 3), 'pnew1', ids[3], ...ids.slice(5)]);
  assert.equal(catalog.store.fee, 7); assert.equal(catalog.store.tagline_en, undefined);
  assert.equal((await save({ products: { add: [{ o: np, after: ids[2] }] } })).ok, true); assert.equal(catalog.products.filter((x) => x.id === 'pnew1').length, 1, 'الإعادة ما تكرر المنتج');
  // ترتيب من جهاز ما يعرف المنتج الجديد: يبقى جنب اللي قبله
  const old = catalog.products.map((x) => x.id).filter((x) => x !== 'pnew1'), mv = [old[1], old[0], ...old.slice(2)];
  assert.equal((await save({ products: { order: mv } })).ok, true);
  assert.deepEqual(catalog.products.map((x) => x.id), [old[1], old[0], old[2], 'pnew1', ...old.slice(3)]);
});
test('bad data, wrong pin, secrets and roles', async () => {
  const before = J(catalog), id = catalog.products[0].id;
  assert.equal((await save({ products: { set: { [id]: { set: { price: -1 } } } } })).code, 'bad_data');
  assert.equal((await save({ products: { set: { [id]: { set: { price: 'x' } } } } })).code, 'bad_data');
  assert.equal((await save({ top: { set: { products: [] } } })).ok, true);
  assert.equal((await save({ store: { set: { pinHash: 'x' } } })).ok, true);
  assert.equal((await call('/save-patch', { pin: '9999', patch: { store: { set: { fee: 1 } } } })).ok, false);
  assert.equal(J(catalog), before);
  for (const [i, role, ok] of [[1, 'manager', true], [2, 'supervisor', false], [3, 'orders', false], [4, 'preparer', false], [5, 'cashier', false], [6, 'reader', false]]) {
    const pin = '77000000000' + i, s = await call('/admin/staff-save', { ...owner, name: role, role, loginPin: pin }); assert.equal(s.ok, true, J(s));
    const e = await call('/enter', { pin }); assert.ok(e.token, J(e));
    const r = await call('/save-patch', { session: e.token, patch: { store: { set: { fee: 20 + i } } } });
    assert.equal(r.ok, ok, role + J(r)); assert.equal(catalog.store.fee, 21);
  }
});
