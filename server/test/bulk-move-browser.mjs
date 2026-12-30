// نقل المنتجات بين الأقسام جملة وحدة: متصفح جوال حقيقي + كود الخادم الحقيقي (قاعدة وGitHub وهميين). node server/test/bulk-move-browser.mjs
// SHOTS=مجلد للصور · PAD=11000 يزيد منتجات عشان قياس السرعة بحجم الكتالوج الحقيقي
import { githubMock } from './support/github.mjs';
import { DatabaseSync } from 'node:sqlite';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import worker from '../worker.js';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || '/opt/node22/lib/node_modules/')('playwright');
const root = path.resolve(import.meta.dirname, '../..'), shots = process.env.SHOTS, W = 393, H = 800, T = 6000;
const sql = new DatabaseSync(':memory:');
const prepare = (q) => { let a = []; return { bind(...v) { a = v; return this; }, async first() { return sql.prepare(q).get(...a) ?? null; }, async all() { return { results: sql.prepare(q).all(...a) }; }, async run() { const r = sql.prepare(q).run(...a); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; } }; };
const DB = { prepare, async batch(L) { sql.exec('BEGIN'); try { const r = []; for (const s of L) r.push(await s.run()); sql.exec('COMMIT'); return r; } catch (e) { sql.exec('ROLLBACK'); throw e; } } };
const kv = new Map(), LOCKS = { async get(k, t) { const v = kv.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } };
const origin = 'https://1097mbnalll-ui.github.io', env = { DB, LOCKS, GITHUB_TOKEN: 'test-fixture', ADMIN_PIN: '2468', SECRET: 'test-fixture-only', REPO: 'test/fixture', BRANCH: 'main', ALLOWED_ORIGIN: origin };

// الكتالوج: اللقطة الثابتة + أقسام فرعية لثلاثة أقسام + منتجات تجربة بأسماء ما تتكرر
const catalog = JSON.parse(fs.readFileSync(new URL('./fixtures/catalog.json', import.meta.url))); catalog.store.closed = false;
const SUBS = { dairy: [{ id: 'milk', name: 'الحليب' }, { id: 'laban', name: 'اللبن' }], pantry: [{ id: 'rice', name: 'الأرز' }, { id: 'canned', name: 'المعلبات' }], sweets: [{ id: 'choco', name: 'الشوكولاتة' }, { id: 'chips', name: 'البطاطس' }] };
catalog.cats.forEach((c) => { if (SUBS[c.id]) c.subs = SUBS[c.id]; }); catalog.cats.push({ id: 'print', name: 'الطباعة', img: '' });
const seen = {}; catalog.products.forEach((p) => { const s = SUBS[p.cat]; if (s) p.sub = s[(seen[p.cat] = (seen[p.cat] || 0) + 1) % 2].id; });
const dairy = catalog.products.filter((p) => p.cat === 'dairy'); delete dairy[0].sub; delete dairy[1].sub; dairy[2].sub = 'ghost'; // اثنين بدون فرعي وواحد فرعيه مو موجود
const make = (word, n, at) => Array.from({ length: n }, (_, i) => { const [cat, sub] = at[i % at.length]; return { id: `t_${word}_${i}`.replace('زمرد', 'z').replace('ياقوت', 'y').replace('مرجان', 'm').replace('حشو', 'h'), name: `${word} ${i + 1}`, unit: 'حبة', price: 2 + i % 9, cat, img: '', stock: i % 5 !== 0, ...(sub ? { sub } : {}) }; });
const Z = make('زمرد', 18, [['sweets', 'choco'], ['clean'], ['pantry', 'rice'], ['misc']]), Y = make('ياقوت', 5, [['sweets', 'chips'], ['care']]), M = make('مرجان', 320, [['sweets', 'choco'], ['misc'], ['dairy', 'laban']]);
catalog.products.splice(200, 0, ...Z, ...M); catalog.products.push(...Y, { id: 'pr_1', name: 'خدمة تصوير', unit: 'حبة', price: 1, cat: 'print', img: '', stock: true }, ...make('حشو', Number(process.env.PAD) || 0, [['misc']]));
const ids = (L) => L.map((p) => p.id), live = (id) => catalog.products.find((x) => x.id === id), snap = () => structuredClone(catalog.products), inCat = (c, f = () => true) => catalog.products.filter((p) => p.cat === c && f(p));

globalThis.fetch = githubMock(() => catalog, async () => Response.json({ ok: true }), true);
const server = http.createServer((q, s) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; if (f === 'data.json') return s.end(JSON.stringify(catalog)); fs.readFile(path.join(root, f), (e, b) => { if (e) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); s.end(b); }); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html`, browser = await chromium.launch(), saves = []; let ip = 0;
async function open() {
  const c = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await c.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); await c.addInitScript(() => { localStorage.setItem('ohod-intro', '1'); });
  await c.route((u) => u.hostname !== '127.0.0.1', async (r) => { const q = r.request(), u = new URL(q.url()); if (!/workers\.dev$/.test(u.hostname)) return r.abort(); const h2 = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h2 });
    if (u.pathname.startsWith('/save')) saves.push({ path: u.pathname, body: JSON.parse(q.postData()) });
    const w2 = [], x = await worker.fetch(new Request(q.url(), { method: q.method(), headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.1.0.' + (++ip % 250) }, body: q.method() === 'POST' ? q.postData() : undefined }), env, { waitUntil: (y) => w2.push(y) }); const b = await x.text(); await Promise.allSettled(w2); return r.fulfill({ status: x.status, headers: h2, contentType: 'application/json', body: b }); });
  await p.goto(url); await p.waitForFunction(() => document.querySelector('.kq-logo')); await p.evaluate(() => document.querySelectorAll('.sheet').forEach((x) => x.remove()));
  await p.locator('[data-nav=more]').first().click(); await p.locator('#toAdmin').click(); await p.fill('#pinIn', '2468'); await p.locator('#pinForm [type=submit]').click(); await p.waitForSelector('.adm2'); p.setDefaultTimeout(T); return p; }
const tab = (p, id) => p.evaluate((i) => document.querySelector(`[data-atab="${i}"]`).click(), id), shot = async (p, n) => shots && p.screenshot({ path: path.join(shots, n + '.png') });
const until = async (f, m) => { for (let i = 0; i < 80; i++) { if (f()) return; await new Promise((r) => setTimeout(r, 100)); } throw new Error('ما صار: ' + m); };
const digits = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(\d)[,٬](?=\d)/g, '$1'), hasNum = (s, n) => (digits(s).match(/\d+/g) || []).map(Number).includes(n);
const poll = async (f, m) => { let v; for (let i = 0; i < 50; i++) { v = await f(); if (v === true) return; await new Promise((r) => setTimeout(r, 100)); } throw new Error(m + ' · الموجود: ' + v); };
const count = (p, n, m) => poll(async () => { const s = await p.locator('.a2-selbar [data-selcount]').innerText(); return hasNum(s, n) || (n === 0 && !/[1-9]/.test(digits(s))) || s; }, `العداد لازم ${n}: ${m}`);
const find = (p, q) => p.fill('#aQ', q), sel = (p, s) => p.locator('.a2-selbar ' + s), selRow = (p, id) => p.locator(`#aProds [data-selrow="${id}"]`);
const enter = async (p) => { await p.locator('[data-selmode]').first().click(); await p.locator('.a2-selbar').waitFor(); };
const leave = async (p) => { if (await p.locator('.a2-selbar').isVisible()) { await sel(p, '[data-selexit]').click(); if (await p.locator('.a2-selbar').isVisible()) await sel(p, '[data-selexit]').click(); } await p.locator('.a2-selbar').waitFor({ state: 'hidden' }); };
const all = (p) => p.locator('[data-selall]').first().click();
// ما فيه عرض زايد: الصفحة، وشريط التحديد والنافذة وأزرارهم داخل الشاشة
const fits = async (p, m) => { const r = await p.evaluate(() => ({ w: document.documentElement.scrollWidth, v: innerWidth, out: [...document.querySelectorAll('.a2-selbar,.a2-selbar button,.a2-savebar,.a2-savebar button,.mvs,.mvs [data-mvcat],.mvs [data-mvsub]')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.left < -1 || b.right > innerWidth + 1); }).map((e) => e.outerHTML.slice(0, 90)) })); assert.ok(r.w <= r.v, `عرض زايد (${m}): ${r.w} من ${r.v}`); assert.deepEqual(r.out, [], 'طالع برّا الشاشة: ' + m); };
// (أول حفظ بالإدارة يكمّل store.layout لحاله، فما نفحص غير المنتجات)
// المتوقع بعد النقل: القسم والفرعي بس يتغيرون، والباقي والترتيب مثل ما هو
const moved = (was, L, cat, sub) => { const g = new Set(L); return was.map((p) => { if (!g.has(p.id)) return p; const o = { ...p, cat }; if (sub) o.sub = sub; else delete o.sub; return o; }); };
async function check(p, was, k, L, cat, sub, m) {
  await until(() => L.every((id) => live(id).cat === cat && live(id).sub === sub), 'انحفظ النقل: ' + m);
  await poll(async () => { const s = await p.locator('.a2-savebar').innerText(); return ((await p.locator('.a2-savebar').getAttribute('data-st')) === 'ok' && hasNum(s, L.length)) || s; }, `الشريط يقول ${L.length} (${m})`);
  await p.waitForTimeout(400); assert.equal(saves.length, k + 1, 'حفظ واحد بس: ' + m); const s = saves.at(-1); assert.equal(s.path, '/save-patch'); const c = s.body.patch.products; assert.deepEqual(Object.keys(c.set).sort(), [...L].sort(), 'المنقولة بس تنرسل'); assert.ok(!c.order && !(c.add || []).length && !(c.del || []).length, 'بدون حذف ولا إضافة ولا ترتيب');
  assert.deepEqual(catalog.products, moved(was, L, cat, sub), 'ما تغيّر غير القسم والفرعي: ' + m); }
async function undo(p, was, m) {
  const k = saves.length, b = p.locator('.a2-savebar button').first(); assert.equal((await b.innerText()).trim(), 'تراجع'); await b.click();
  await until(() => JSON.stringify(catalog.products.map((x) => [x.cat, x.sub])) === JSON.stringify(was.map((x) => [x.cat, x.sub])), 'تراجع: ' + m); assert.deepEqual(catalog.products, was, 'رجع كل شي مثل ما كان: ' + m);
  await p.waitForSelector('.a2-savebar[data-st=ok]:not([hidden])'); assert.equal(saves.length, k + 1, 'التراجع حفظ واحد'); }

async function select() {
  const p = await open(); await tab(p, 'prods'); assert.equal(await p.locator('.a2-selbar').isVisible(), false, 'الشريط مخفي قبل التحديد');
  await enter(p); await count(p, 0, 'البداية'); assert.equal(await sel(p, '[data-selmove]').isDisabled(), true, 'زر النقل مقفل بدون تحديد');
  const box = await p.locator('.a2-selbar').evaluate((e) => ({ pos: getComputedStyle(e).position, b: e.getBoundingClientRect().bottom, t: e.getBoundingClientRect().top })); assert.equal(box.pos, 'fixed'); assert.ok(box.b <= H + 1 && box.t > H / 2, 'الشريط تحت وداخل الشاشة: ' + JSON.stringify(box));
  // الضغط على صف يحدده ثم يشيله
  await find(p, 'زمرد'); const r = selRow(p, Z[0].id); await r.waitFor(); assert.equal(await r.getAttribute('role'), 'checkbox'); assert.equal(await r.getAttribute('aria-checked'), 'false');
  await r.click(); await count(p, 1, 'ضغطة'); assert.equal(await r.getAttribute('aria-checked'), 'true'); assert.equal(await sel(p, '[data-selmove]').isDisabled(), false); await r.click(); await count(p, 0, 'ضغطة ثانية'); assert.equal(await r.getAttribute('aria-checked'), 'false');
  // تحديد الكل ببحثين، وتغيير القسم ما يضيّع التحديد
  await all(p); await count(p, 18, 'بحث أول'); await find(p, 'ياقوت'); await selRow(p, Y[0].id).waitFor(); await count(p, 18, 'بعد تغيير البحث'); await all(p); await count(p, 23, 'بحثين'); await all(p); await count(p, 18, 'الضغطة الثانية تشيل نتايج هالبحث بس');
  await selRow(p, Y[1].id).click(); await count(p, 19, 'بحثين مع بعض'); await find(p, ''); await p.selectOption('#aCat', 'care'); await count(p, 19, 'بعد تغيير القسم'); await p.selectOption('#aCat', 'all'); await find(p, 'زمرد'); await selRow(p, Z[3].id).waitFor(); assert.equal(await selRow(p, Z[3].id).getAttribute('aria-checked'), 'true'); await fits(p, 'وضع التحديد'); await shot(p, 'bm-select');
  // قسم فيه فرعي: ما ينقل لين يختار الفرعي
  const L = [...ids(Z), Y[1].id]; let was = snap(), k = saves.length; await sel(p, '[data-selmove]').click(); await p.locator('.mvs').waitFor(); assert.deepEqual((await p.locator('.mvs [data-mvcat]').evaluateAll((e) => e.map((x) => x.dataset.mvcat))).sort(), catalog.cats.map((c) => c.id).filter((x) => x !== 'print').sort(), 'كل الأقسام ما عدا الطباعة'); await fits(p, 'نافذة الأقسام'); await shot(p, 'bm-sheet');
  await p.locator('.mvs [data-mvcat=dairy]').click(); for (const s of SUBS.dairy) await p.locator(`.mvs [data-mvsub=${s.id}]`).waitFor(); await fits(p, 'نافذة الفرعي'); await shot(p, 'bm-sub'); assert.equal(saves.length, k, 'ما ينقل قبل اختيار الفرعي');
  await p.locator('.mvs [data-mvsub=milk]').click(); await check(p, was, k, L, 'dairy', 'milk', 'قسم بفرعي'); assert.equal(await p.locator('.mvs').isVisible(), false, 'النافذة قفلت'); await fits(p, 'بعد النقل'); await shot(p, 'bm-done'); await undo(p, was, 'قسم بفرعي');
  // قسم بدون فرعي: ينقل على طول والفرعي القديم ينشال. و«خروج» يفضّي التحديد
  await tab(p, 'prods'); await leave(p); await enter(p); await count(p, 0, 'بعد الخروج والدخول'); await find(p, 'زمرد'); await all(p); await count(p, 18, 'من جديد'); was = snap(); k = saves.length; await sel(p, '[data-selmove]').click(); await p.locator('.mvs [data-mvcat=drinks]').click(); await check(p, was, k, ids(Z), 'drinks', undefined, 'قسم بدون فرعي'); assert.ok(Z.every((z) => !('sub' in live(z.id))), 'الفرعي القديم انشال');
  await undo(p, was, 'قسم بدون فرعي'); assert.deepEqual(p.errs, []); await p.context().close(); console.log('✓ التحديد ببحثين، النقل بفرعي وبدونه، التراجع'); }

async function big() {
  const p = await open(); await tab(p, 'prods'); await enter(p); await find(p, 'مرجان'); await selRow(p, M[0].id).waitFor(); await all(p); await count(p, 320, 'الكل مو أول ٤٠ بس'); const was = snap(), k = saves.length; await sel(p, '[data-selmove]').click(); await p.locator('.mvs [data-mvcat=drinks]').waitFor();
  // الوقت للعلم بس: كم علّقت الصفحة مع الضغطة، ومتى وصل الحفظ
  const t0 = Date.now(), ms = await p.evaluate(() => new Promise((ok) => { const e = document.querySelector('.mvs [data-mvcat=drinks]'), t = performance.now(); e.click(); const c = performance.now() - t; requestAnimationFrame(() => setTimeout(() => ok({ click: Math.round(c), paint: Math.round(performance.now() - t) }), 0)); }));
  await until(() => M.every((m) => live(m.id).cat === 'drinks'), 'نقل ٣٢٠'); console.log(`  نقل ${M.length} من ${was.length} منتج: الضغطة ${ms.click} ملي ثانية، لين ترسم الشاشة ${ms.paint}، لين انحفظ ${Date.now() - t0}`);
  await check(p, was, k, ids(M), 'drinks', undefined, '٣٢٠ منتج'); await undo(p, was, '٣٢٠ منتج'); assert.deepEqual(p.errs, []); await p.context().close(); console.log('✓ نقل ٣٢٠ منتج والتراجع'); }

async function filters() {
  const p = await open(), chips = () => p.locator('#aSubs [data-asub]').evaluateAll((e) => e.filter((x) => x.offsetParent).map((x) => x.dataset.asub)), chip = (s) => p.locator(`#aSubs [data-asub="${s}"]`).click(); await tab(p, 'prods'); await enter(p);
  await p.selectOption('#aCat', 'dairy'); await p.locator('#aSubs [data-asub=milk]').waitFor(); assert.deepEqual((await chips()).sort(), ['', '__none', 'laban', 'milk'], 'فلاتر الفرعي'); await fits(p, 'فلاتر الفرعي'); await shot(p, 'bm-chips');
  const each = [['milk', inCat('dairy', (x) => x.sub === 'milk')], ['__none', inCat('dairy', (x) => !['milk', 'laban'].includes(x.sub))], ['', inCat('dairy')]]; assert.equal(each[1][1].length, 3);
  for (const [s, L] of each) { await chip(s); await all(p); await count(p, L.length, 'فلتر ' + (s || 'الكل')); const g = new Set(ids(L)), rows = await p.locator('#aProds [data-selrow]').evaluateAll((e) => e.map((x) => x.dataset.selrow)); assert.ok(rows.length && rows.every((x) => g.has(x)), 'الصفوف من الفلتر ' + s); await all(p); await count(p, 0, 'شيل الكل'); }
  // تغيير القسم ما يخلي فرعي القسم القديم مفلتر
  await chip('milk'); await p.selectOption('#aCat', 'pantry'); await p.locator('#aSubs [data-asub=rice]').waitFor(); assert.ok(!(await chips()).includes('__none'), '«بدون فرعي» ما يطلع لو كلها مصنفة'); await all(p); await count(p, inCat('pantry').length, 'القسم الجديد كامل'); await p.selectOption('#aCat', 'drinks'); await poll(async () => (await chips()).length === 0, 'قسم بدون فرعي ما له فلاتر'); await leave(p);
  // نموذج المنتج الواحد: الفرعي القديم ما يبقى مع قسم ثاني
  const z = Z[0], q = '#aProds .a2-full [data-f=', flush = () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.selectOption('#aCat', 'all'); await find(p, z.name); await p.locator(`#aProds .a2-pn[data-a2open="${z.id}"]`).click(); await p.locator(q + 'cat]').waitFor(); assert.equal(await p.locator(q + 'sub]').inputValue(), 'choco');
  await p.selectOption(q + 'cat]', 'dairy'); await p.locator(q + 'sub] option[value=laban]').waitFor({ state: 'attached' }); assert.notEqual(await p.locator(q + 'sub]').inputValue(), 'choco'); assert.equal(await p.locator(q + 'sub] option[value=choco]').count(), 0, 'فرعي القسم القديم مو بالقائمة'); await flush(); await poll(async () => { const t = await p.locator('.a2-savebar').innerText(); return t.includes('القسم الفرعي') || t; }, 'يطلب الفرعي'); assert.equal(live(z.id).cat, 'sweets', 'ما ينتقل لين يختار الفرعي');
  await p.selectOption(q + 'sub]', 'laban'); await flush(); await until(() => live(z.id).sub === 'laban', 'الفرعي الجديد انحفظ'); assert.equal(live(z.id).cat, 'dairy'); await poll(async () => { const t = await p.locator('.a2-savebar').innerText(); return t.includes('«اللبن»') || t; }, 'اسم الفرعي من قسمه'); await fits(p, 'نموذج المنتج'); await shot(p, 'bm-form');
  await p.selectOption(q + 'cat]', 'drinks'); await poll(async () => (await p.locator(q + 'sub]').count()) === 0 || !(await p.locator(q + 'sub]').isVisible()), 'قسم بدون فرعي ما له خانة'); await flush(); await until(() => live(z.id).cat === 'drinks', 'قسم بدون فرعي'); assert.ok(!('sub' in live(z.id)), 'الفرعي انشال'); assert.equal(live(z.id).price, z.price); assert.deepEqual(p.errs, []); await p.context().close(); console.log('✓ فلاتر الفرعي ونموذج المنتج الواحد'); }

async function sections() {
  const p = await open(), add = async (c) => { await tab(p, 'cats'); await p.locator(`[data-catadd="${c}"]`).click(); await p.locator('.a2-selbar').waitFor(); assert.equal(await p.locator('#aCat').inputValue(), 'all', 'على كل الأقسام'); await count(p, 0, 'يبدأ فاضي'); }; await tab(p, 'cats'); await p.locator('[data-catopen=dairy]').waitFor(); await fits(p, 'الأقسام'); await shot(p, 'bm-cats');
  await p.locator('[data-catopen=dairy]').click(); await p.locator('#aProds [data-row]').first().waitFor(); assert.equal(await p.locator('#aCat').inputValue(), 'dairy'); const rows = await p.locator('#aProds [data-row]').evaluateAll((e) => e.map((x) => x.dataset.row)); assert.ok(rows.length && rows.every((id) => live(id).cat === 'dairy'), 'منتجات القسم بس');
  // «أضف منتجات» لقسم فيه فرعي: يسأل عن الفرعي بس
  await add('pantry'); await find(p, 'ياقوت'); await selRow(p, Y[0].id).waitFor(); await all(p); await count(p, 5, 'للقسم المحدد'); await fits(p, 'أضف للقسم'); await shot(p, 'bm-add'); let was = snap(), k = saves.length; await sel(p, '[data-selmove]').click(); await p.locator('.mvs [data-mvsub=canned]').waitFor(); assert.equal(await p.locator('.mvs [data-mvcat]:visible').count(), 0, 'ما يسأل عن القسم'); await p.locator('.mvs [data-mvsub=canned]').click(); await check(p, was, k, ids(Y), 'pantry', 'canned', 'أضف لقسم بفرعي');
  // قسم بدون فرعي: ينقل على طول
  await leave(p); await add('clean'); await find(p, 'ياقوت'); await selRow(p, Y[0].id).waitFor(); await all(p); await count(p, 5, 'للمنظفات'); was = snap(); k = saves.length; await sel(p, '[data-selmove]').click(); await check(p, was, k, ids(Y), 'clean', undefined, 'أضف لقسم بدون فرعي'); assert.equal(await p.locator('.mvs').isVisible(), false, 'بدون نافذة');
  // بعد الخروج القسم المحدد ما يعلق مع التحديد العادي
  await leave(p); await enter(p); await find(p, 'ياقوت'); await selRow(p, Y[2].id).click(); await sel(p, '[data-selmove]').click(); await p.locator('.mvs [data-mvcat=misc]').waitFor(); assert.deepEqual(p.errs, []); await p.context().close(); console.log('✓ من تبويب الأقسام: افتح، وأضف منتجات'); }

async function fixes() {
  const p = await open(); await tab(p, 'prods'); await p.selectOption('#aCat', 'sweets'); await enter(p); await find(p, 'زمرد'); await selRow(p, Z[0].id).click(); const was = snap(), k = saves.length;
  await sel(p, '[data-selmove]').click(); await p.locator('.mvs [data-mvcat=clean]').click(); await check(p, was, k, [Z[0].id], 'clean', undefined, 'منتج واحد');
  // بعد «تراجع» البحث يبقى مكتوب مثل ما القائمة مفلترة
  await p.locator('.a2-savebar button').first().click(); await until(() => live(Z[0].id).cat === 'sweets', 'رجع'); await p.waitForTimeout(500); assert.equal(await p.locator('#aQ').inputValue(), 'زمرد', 'البحث باقي بعد التراجع');
  // خدمات الطباعة ما تنتقل من مكانها
  await p.selectOption('#aCat', 'all'); await find(p, 'خدمة تصوير'); await p.locator('#aProds .empty').waitFor(); assert.equal(await p.locator('[data-selrow]').count(), 0, 'الطباعة ما تنتحدد');
  // الخروج ومعه تحديد: يتأكد أول
  await find(p, 'زمرد'); await selRow(p, Z[1].id).click(); await sel(p, '[data-selexit]').click(); assert.ok(await p.locator('.a2-selbar').isVisible(), 'يتأكد قبل يمسح التحديد'); await sel(p, '[data-selexit]').click(); await p.locator('.a2-selbar').waitFor({ state: 'hidden' });
  assert.deepEqual(p.errs, []); await p.context().close(); console.log('✓ التراجع والبحث، الطباعة، والخروج'); }

// كل جزء يشتغل حتى لو اللي قبله طاح، عشان تطلع كل المشاكل مرة وحدة
const first = structuredClone(catalog); // كل جزء يبدأ من نفس البيانات
try { for (const f of [select, big, filters, sections, fixes]) try { Object.assign(catalog, structuredClone(first)); await f(); } catch (e) { console.error('✗', f.name, e.stack); process.exitCode = 1; } if (!process.exitCode) console.log('اختبار نقل المنتجات بين الأقسام: كله تمام'); } finally { await browser.close(); server.close(); }
