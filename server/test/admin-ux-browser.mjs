// أخطاء الإدارة واختصار الأقسام (المالك ١ يناير ٢٠٢٧): كل الشاشات توصل لها من ١٢ صفحة، البحث، الإيقاف، الرجوع، المشرف. node server/test/admin-ux-browser.mjs
import { githubMock } from './support/github.mjs';
import { DatabaseSync } from 'node:sqlite';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import worker from '../worker.js';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || '/opt/node22/lib/node_modules/')('playwright');
const root = path.resolve(import.meta.dirname, '../..'), shots = process.env.SHOTS;
const sql = new DatabaseSync(':memory:');
const prepare = (q) => { let a = []; return { bind(...v) { a = v; return this; }, async first() { return sql.prepare(q).get(...a) ?? null; }, async all() { return { results: sql.prepare(q).all(...a) }; }, async run() { const r = sql.prepare(q).run(...a); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; } }; };
const DB = { prepare, async batch(L) { sql.exec('BEGIN'); try { const r = []; for (const s of L) r.push(await s.run()); sql.exec('COMMIT'); return r; } catch (e) { sql.exec('ROLLBACK'); throw e; } } };
const kv = new Map(), LOCKS = { async get(k, t) { const v = kv.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } };
const origin = 'https://1097mbnalll-ui.github.io', env = { DB, LOCKS, GITHUB_TOKEN: 'test-fixture', ADMIN_PIN: '2468', SECRET: 'test-fixture-only', REPO: 'test/fixture', BRANCH: 'main', ALLOWED_ORIGIN: origin };
const catalog = JSON.parse(fs.readFileSync(process.env.CATALOG || new URL('./fixtures/catalog.json', import.meta.url))); catalog.store.closed = false;
globalThis.fetch = githubMock(() => catalog, async () => Response.json({ ok: true }), true);
const server = http.createServer((q, s) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; if (f === 'data.json') return s.end(JSON.stringify(catalog)); fs.readFile(path.join(root, f), (e, b) => { if (e) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); s.end(b); }); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html`, browser = await chromium.launch(), saves = []; let net = true, ip = 0;
const live = (id) => catalog.products.find((x) => x.id === id);
async function open(w = 393, h = 800, pin = '2468') {
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await c.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); await c.addInitScript(() => { localStorage.setItem('ohod-intro', '1'); });
  await c.route((u) => u.hostname !== '127.0.0.1', async (r) => { const q = r.request(), u = new URL(q.url()); if (!/workers\.dev$/.test(u.hostname)) return r.abort(); const h2 = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h2 });
    if (u.pathname.startsWith('/save')) { if (!net) return r.abort(); saves.push({ path: u.pathname, size: (q.postData() || '').length, body: JSON.parse(q.postData()) }); }
    const w2 = [], x = await worker.fetch(new Request(q.url(), { method: q.method(), headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.1.0.' + (++ip % 250) }, body: q.method() === 'POST' ? q.postData() : undefined }), env, { waitUntil: (y) => w2.push(y) }); const b = await x.text(); await Promise.allSettled(w2); return r.fulfill({ status: x.status, headers: h2, contentType: 'application/json', body: b }); });
  await p.goto(url); await p.waitForFunction(() => document.querySelector('.kq-logo')); await p.evaluate(() => document.querySelectorAll('.sheet').forEach((x) => x.remove()));
  await p.locator('[data-nav=more]').first().click(); await p.locator('#toAdmin').click(); await p.fill('#pinIn', pin); await p.locator('#pinForm [type=submit]').click(); await p.waitForSelector('.adm2'); return p; }
const tab = (p, id) => p.evaluate((i) => document.querySelector(`[data-atab="${i}"]`).click(), id), bar = (p, st, t = 16000) => p.waitForSelector(`.a2-savebar[data-st=${st}]:not([hidden])`, { timeout: t }), text = (p) => p.locator('.a2-savebar span').innerText(), shot = async (p, n) => shots && p.screenshot({ path: path.join(shots, n + '.png') });
const until = async (f, m) => { for (let i = 0; i < 160; i++) { if (f()) return; await new Promise((r) => setTimeout(r, 100)); } throw new Error('ما صار: ' + m); };
const call = async (path, body) => (await worker.fetch(new Request('https://x.workers.dev' + path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.3.0.' + (++ip % 250) }, body: JSON.stringify({ pin: '2468', ...body }) }), env, { waitUntil() {} })).json();
await call('/login', {}); await call('/admin/team-save', { name: 'مندوب', role: 'driver', newPin: '5151' });
await call('/admin/staff-save', { username: 'sup1', name: 'المشرف', role: 'supervisor', loginPin: '818181' }); await call('/admin/staff-save', { username: 'prep1', name: 'المجهز', role: 'preparer', loginPin: '616161' });
const P0 = catalog.products.filter((x) => x.stock && x.price > 5 && !x.packs)[0]; const nos = [];
for (const [name, phone] of [['أم خالد', '0550000014'], ['سعد', '0550000022']]) { const o = await call('/order', { items: { [P0.id]: 3 }, name, phone, lat: 24.84, lng: 46.83 }); assert.ok(o.ok, JSON.stringify(o)); nos.push(o.orderNo); }
const panel = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('.adm-panel')].filter((e) => !e.hidden); return x.length === 1 ? x[0].dataset.panel : 'panels:' + x.length; }), clean = (p) => assert.deepEqual(p.errs, []);
async function nav() {
  const p = await open(), had = await p.evaluate(() => [...document.querySelectorAll('.adm-panel')].map((e) => e.dataset.panel).filter((x) => x !== 'pos').sort()), pages = await p.evaluate(() => [...document.querySelectorAll('.adm-nav [data-apage]')].map((b) => b.dataset.apage)), seen = [];
  assert.equal(pages.length, 12);
  for (const g of pages) { await tab2(p, g); const subs = await p.evaluate(() => [...document.querySelectorAll('#adminSubs:not([hidden]) button')].map((b) => b.dataset.atab)); for (const s of subs.length ? subs : [g]) { if (subs.length) await p.locator(`#adminSubs [data-atab="${s}"]`).click(); assert.equal(await panel(p), s); seen.push(s); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'عرض زايد ' + s); } }
  assert.deepEqual(seen.sort(), had, 'ولا شاشة ضاعت'); await tab(p, 'settlement'); await p.waitForFunction(() => document.querySelector('#aSettlement [data-cadd]') && document.querySelector('#aSettlement #apkCard')); await p.locator('[data-a2more]').click(); await p.fill('#adminSectionSearch', 'واتساب'); assert.ok(await p.locator('.adm-nav [data-atab=bulk]').isVisible()); assert.ok(!(await p.locator('.adm-nav [data-atab=prods]').isVisible())); await p.locator('.adm-nav [data-atab=bulk]').click(); assert.equal(await panel(p), 'bulk'); clean(p); console.log('✓ ١٢ صفحة وكل الشاشات', seen.length); }
const tab2 = (p, id) => p.evaluate((i) => document.querySelector(`.adm-nav [data-apage="${i}"]`).click(), id);
async function orders() {
  const p = await open(); await tab(p, 'olist'); await p.waitForSelector('[data-oopen]'); const n = async (t) => { await p.fill('#oQ', t); await p.waitForTimeout(80); return p.locator('[data-oopen]').count(); };
  assert.equal(await n('ام خالد'), 1); assert.equal(await n('٠٥٥٠٠٠٠٠١٤'), 1); assert.equal(await n('+966 55 000 0014'), 1); assert.equal(await n(nos[1]), 1); assert.equal(await n('لايوجد'), 0); await n('');
  const row = (no) => p.locator(`[data-oopen="${no}"]`), go = () => p.locator('#oSheet [data-ost]:not([data-ost=canceled])').click();
  // المحل ما يستخدم شاشة التجهيز: بدون سؤال زايد
  await row(nos[1]).click(); await go(); await p.waitForFunction(() => /استلمه|مقبول|accepted/.test(document.querySelector('#oSheet .spill').className + document.querySelector('#oSheet .spill').innerText)); await p.locator('[data-oclose]').click();
  // صار فيه تجهيز: الطلب اللي ما تجهّز ينبه قبل ما ينتقل
  sql.prepare("INSERT OR REPLACE INTO prep_orders (no, checks, stage, updated, who, version) VALUES (?, '{}', 'preparing', ?, '', 1)").run(Number(nos[1].slice(1)) - 1000, Date.now()); await p.click('#oRefresh'); await p.waitForTimeout(500);
  await row(nos[0]).click(); await go(); assert.match(await p.locator('#oMsg').innerText(), /المجهّز لم يبدأ/); assert.equal(sql.prepare('SELECT status FROM orders WHERE no = ?').get(Number(nos[0].slice(1)) - 1000).status, 'new'); await go(); await p.waitForFunction(() => document.querySelector('#oSheet .spill').classList.contains('accepted'));
  // الرجوع: يقفل النافذة، ثم الشاشة اللي قبلها، ثم المتجر
  const back = async () => { await p.evaluate(() => history.back()); await p.waitForTimeout(250); }; await back(); assert.equal(await p.locator('#oSheet').count(), 0); assert.equal(await panel(p), 'olist'); await back(); assert.equal(await panel(p), 'over'); await back(); await p.waitForFunction(() => !document.querySelector('.adm')); clean(p); console.log('✓ البحث في الطلبات، وتنبيه التجهيز، وزر الرجوع'); }
async function stop() {
  const p = await open(); catalog.store.closedMsg = catalog.store.closedMsg || ''; await p.locator('#aToggleOpen').click(); await p.locator('#stopSheet [data-m="1"]').click(); await p.locator('#stopSheet [data-go]').click(); await until(() => catalog.store.closed === true, 'الإيقاف'); assert.match(catalog.store.closedMsg, /ضغط طلبات/); await bar(p, 'ok'); await p.waitForTimeout(300); await p.locator('#aToggleOpen').click(); await until(() => !catalog.store.closed && !catalog.store.closedMsg, 'الفتح يمسح الرسالة');
  await tab(p, 'prods'); const f = p.locator('#aProds [data-f=price]').first(), id = await f.evaluate((e) => e.closest('[data-row]').dataset.row), v = live(id).price; await f.fill('-5'); await f.press('Enter'); await bar(p, 'wait'); assert.match(await text(p), /بالسالب/); assert.equal(live(id).price, v); clean(p); console.log('✓ إيقاف الطلبات برسالته، والسعر السالب'); }
async function sup() {
  const p = await open(393, 800, '818181'); const T = await p.evaluate(() => [...document.querySelectorAll('.a2-tabs [data-apage]')].map((b) => b.dataset.apage)); assert.equal(T.length, 4); for (const t of T) { await p.locator(`.a2-tabs [data-apage="${t}"]`).click(); assert.equal(await panel(p), t); } await p.locator('.a2-tabs [data-apage=over]').click(); assert.equal(await p.locator('.adm [data-atab=prods]:visible, .adm [data-atab=stats]:visible').count(), 0); clean(p); console.log('✓ المشرف: كل زر يفتح شاشته'); }
await Promise.all([nav(), sup()]); await orders(); await stop(); await browser.close(); server.close(); console.log('✓ الإدارة: الأخطاء والأقسام');
