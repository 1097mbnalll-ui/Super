// الحفظ التلقائي في الإدارة: متصفح جوال حقيقي + كود الخادم الحقيقي (قاعدة وGitHub وهميين). node server/test/autosave-browser.mjs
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
async function open(w = 393, h = 800) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await c.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); await c.addInitScript(() => { localStorage.setItem('ohod-intro', '1'); });
  await c.route((u) => u.hostname !== '127.0.0.1', async (r) => { const q = r.request(), u = new URL(q.url()); if (!/workers\.dev$/.test(u.hostname)) return r.abort(); const h2 = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h2 });
    if (u.pathname.startsWith('/save')) { if (!net) return r.abort(); saves.push({ path: u.pathname, size: (q.postData() || '').length, body: JSON.parse(q.postData()) }); }
    const w2 = [], x = await worker.fetch(new Request(q.url(), { method: q.method(), headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.1.0.' + (++ip % 250) }, body: q.method() === 'POST' ? q.postData() : undefined }), env, { waitUntil: (y) => w2.push(y) }); const b = await x.text(); await Promise.allSettled(w2); return r.fulfill({ status: x.status, headers: h2, contentType: 'application/json', body: b }); });
  await p.goto(url); await p.waitForFunction(() => document.querySelector('.kq-logo')); await p.evaluate(() => document.querySelectorAll('.sheet').forEach((x) => x.remove()));
  await p.locator('[data-nav=more]').first().click(); await p.locator('#toAdmin').click(); await p.fill('#pinIn', '2468'); await p.locator('#pinForm [type=submit]').click(); await p.waitForSelector('.adm2'); return p; }
const tab = (p, id) => p.evaluate((i) => document.querySelector(`[data-atab="${i}"]`).click(), id), bar = (p, st, t = 16000) => p.waitForSelector(`.a2-savebar[data-st=${st}]:not([hidden])`, { timeout: t }), text = (p) => p.locator('.a2-savebar span').innerText(), shot = async (p, n) => shots && p.screenshot({ path: path.join(shots, n + '.png') });
const until = async (f, m) => { for (let i = 0; i < 160; i++) { if (f()) return; await new Promise((r) => setTimeout(r, 100)); } throw new Error('ما صار: ' + m); };
async function basics() {
  const p = await open(); await tab(p, 'prods'); const price = p.locator('#aProds [data-f=price]').first(), id = await price.evaluate((e) => e.closest('[data-row]').dataset.row), from = live(id).price;
  await price.fill('1'); const y0 = await p.evaluate(() => scrollY); if (process.env.SLOW) { const cd = await p.context().newCDPSession(p); await cd.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.evaluate(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); }); } await p.waitForTimeout(1500); assert.equal(live(id).price, from, 'ما ينحفظ وهو يكتب'); await bar(p, 'type'); await shot(p, 'as-type');
  await price.fill(String(from + 1)); await price.press('Enter'); await until(() => live(id).price === from + 1, 'السعر انحفظ'); await bar(p, 'ok'); await p.waitForTimeout(300); const say = `السعر كان ${from} وأصبح ${from + 1}`; assert.ok((await text(p)).includes(say), await text(p)); assert.ok((await p.locator('#aProds .a2-chg').first().innerText()).includes(say)); await shot(p, 'as-ok');
  assert.ok(saves.at(-1).size < 1500, 'حجم الإرسال ' + saves.at(-1).size); assert.equal(await price.inputValue(), String(from + 1)); assert.equal(await p.evaluate(() => scrollY), y0);
  if (process.env.SLOW) console.log('تعليق الصفحة وقت الحفظ (ملي ثانية، جوال أبطأ ٤ مرات):', await p.evaluate(() => window.__lt)); await p.locator('.a2-savebar button').first().click(); await until(() => live(id).price === from, 'تراجع'); await bar(p, 'ok'); assert.match(await text(p), /استُعيدت/); await p.waitForFunction((v) => document.querySelector('#aProds [data-f=price]').value === v && !document.querySelector('.a2-chg'), String(from));
  // سعر نط كثير + النت مقطوع ثم رجع
  net = false; await price.fill(String(from * 10)); await price.press('Enter'); await bar(p, 'err', 20000); await shot(p, 'as-err'); assert.equal(live(id).price, from); net = true; await p.locator('.a2-savebar button').first().click(); await until(() => live(id).price === from * 10, 'إعادة المحاولة'); await bar(p, 'ok'); assert.match(await text(p), /تنبيه/); await shot(p, 'as-big');
  // عرض المتجر يحفظ أول بدون سؤال
  await tab(p, 'prods'); await price.fill(String(from + 2)); await p.evaluate(() => document.querySelector('#toStore').click()); await until(() => live(id).price === from + 2, 'عرض المتجر'); await p.waitForFunction(() => !document.querySelector('.adm')); assert.deepEqual(p.errs, []); assert.ok(saves.every((s) => s.path === '/save-patch')); console.log('✓ السعر والتراجع والنت المقطوع وعرض المتجر'); }
// «تراجع» على كل منتج لحاله، والتغيير يبان قبل رد الخادم (المالك: «كيف إنه مباشرة يتعدل والتراجع»)
async function prices() {
  const p = await open(); await tab(p, 'prods'); const at = async (n) => p.locator('#aProds [data-row]').nth(n).getAttribute('data-row'), A = await at(3), B = await at(5), a0 = live(A).price, b0 = live(B).price, row = (id) => p.locator(`#aProds [data-row="${id}"]`), put = async (id, v) => { const f = row(id).locator('[data-f=price]'); await f.click(); await p.waitForTimeout(50); await p.keyboard.type(String(v)); await f.press('Enter'); };
  await put(A, a0 + 3); assert.match(await row(A).locator('.a2-chg').innerText(), new RegExp(`وأصبح ${a0 + 3}`), 'يبان على طول'); await put(B, b0 + 4); await until(() => live(A).price === a0 + 3 && live(B).price === b0 + 4, 'السعرين');
  await put(A, a0 + 5); await until(() => live(A).price === a0 + 5, 'تعديل ثاني'); await row(A).locator('[data-asrev]').waitFor(); await shot(p, 'as-prices'); const other = JSON.stringify(catalog.products.filter((x) => x.id !== A));
  await row(A).locator('[data-asrev]').click(); await until(() => live(A).price === a0, 'رجع للسعر الأول'); assert.equal(JSON.stringify(catalog.products.filter((x) => x.id !== A)), other, 'الباقي ما تغيّر'); await p.waitForFunction((i) => !document.querySelector(`[data-row="${i}"] .a2-chg`), A); assert.equal(await row(A).locator('[data-f=price]').inputValue(), String(a0)); assert.ok(await row(B).locator('[data-asrev]').isVisible());
  assert.deepEqual(p.errs, []); console.log('✓ تراجع لكل منتج'); }
async function fresh() {
  const p = await open(); await tab(p, 'prods'); const n = catalog.products.length; await p.evaluate(() => document.querySelector('#addProd').click()); await bar(p, 'type').catch(() => bar(p, 'wait')); await p.locator('#aTitle').click(); await bar(p, 'wait'); assert.equal(catalog.products.length, n, 'المنتج الناقص ما نزل'); await shot(p, 'as-wait');
  const row = p.locator('#aProds .a2-full').first(); await row.locator('[data-f=name]').fill('خبز تجربة'); await row.locator('[data-f=price]').first().fill('3'); await row.locator('[data-f=price]').first().press('Enter'); await until(() => catalog.products.some((x) => x.name === 'خبز تجربة' && x.price === 3), 'المنتج الجديد'); assert.equal(catalog.products[0].name, 'خبز تجربة');
  // المفتاح «متوفر»
  const sw = p.locator('#aProds .a2-sw input').first(), id = await sw.evaluate((e) => e.closest('[data-row]').dataset.row), was = live(id).stock; await sw.evaluate((e) => e.click()); await until(() => live(id).stock !== was, 'متوفر'); await p.waitForFunction((i) => /متوفر/.test((document.querySelector(`[data-row="${i}"] .a2-chg`) || {}).textContent), id); await p.locator('#aProds [data-row]').nth(1).scrollIntoViewIfNeeded(); await shot(p, 'as-stock');
  // الرقم السري يبقى بزر، و«إلغاء» يشيله
  await tab(p, 'store'); const k = saves.length; await p.evaluate(() => { const e = document.querySelector('#sPin'); e.value = '97531'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await bar(p, 'hold'); await p.waitForTimeout(1500); assert.equal(saves.length, k); await shot(p, 'as-pin'); await p.locator('.a2-savebar .no').click(); await p.waitForFunction(() => document.querySelector('.a2-savebar').hidden && !document.querySelector('#sPin').value);
  assert.deepEqual(p.errs, []); console.log('✓ منتج جديد، متوفر، الرقم السري'); }
async function two() {
  const [a, b] = await Promise.all([open(1280, 850), open(1280, 850)]); await tab(a, 'prods'); await tab(b, 'prods'); const ra = a.locator('#aProds [data-f=price]').nth(6), id = await ra.evaluate((e) => e.closest('[data-row]').dataset.row), rb = b.locator('#aProds [data-f=price]').nth(7), id2 = await rb.evaluate((e) => e.closest('[data-row]').dataset.row), x = live(id).price + 0.5, y = live(id2).price + 0.5;
  await ra.fill(String(x)); await ra.press('Enter'); await until(() => live(id).price === x, 'جهاز ١'); await rb.fill(String(y)); await rb.press('Enter'); await until(() => live(id2).price === y, 'جهاز ٢'); assert.equal(live(id).price, x, 'جهاز ٢ ما مسح تعديل جهاز ١'); await bar(b, 'ok'); await shot(b, 'as-desk');
  // إيقاف الطلبات بضغطة وحدة
  b.on('dialog', (d) => d.accept()); await tab(b, 'over'); await b.evaluate(() => document.querySelector('#aToggleOpen').click()); await b.locator('#stopSheet [data-go]').click(); await until(() => catalog.store.closed === true, 'إيقاف الطلبات'); await b.waitForFunction(() => /أُوقف استقبال الطلبات/.test(document.querySelector('.a2-savebar span').textContent)); assert.deepEqual([...a.errs, ...b.errs], []); console.log('✓ جهازين وإيقاف الطلبات'); }
try { await basics(); await prices(); await Promise.all([fresh(), two()]); console.log('اختبار الحفظ التلقائي بالمتصفح: كله تمام'); } catch (e) { console.error('✗', e.stack); process.exitCode = 1; } finally { await browser.close(); server.close(); }
