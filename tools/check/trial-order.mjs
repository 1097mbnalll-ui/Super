// «طلب تجريبي مثل الزبون» (طلب المالك ٢٩ ديسمبر ٢٠٢٦): يفتح الموقع الحي نفسه، يبحث ويضيف ويطلب، ثم يمشّي الطلب لين يوصل ويتقيّم.
// ما يوصل المحل أبداً: أي نداء للخادم من المتصفح ينمسك هنا ويروح لنسخة من server/worker.js على قاعدة وهمية في الذاكرة.
// من الخادم الحي نقرأ السعر (/quote) والمخزون (/stock) بس. لا طلب ولا إشعار ولا تحليل ولا مخزون.
// التشغيل: NODE_PATH=$(npm root -g) node tools/check/trial-order.mjs [مجلد الصور]
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { githubMock } from '../../server/test/support/github.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), OUT = process.argv[2] || fs.mkdtempSync('/tmp/trial-'); fs.mkdirSync(OUT, { recursive: true });
const SITE = 'https://1097mbnalll-ui.github.io/Super/', O = 'https://1097mbnalll-ui.github.io', LIVE = 'https://ohod-admin.1097mbnalll.workers.dev';
const net = globalThis.fetch, w = (await import(path.join(here, '../../server/worker.js'))).default;
let bad = 0; const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) bad++; return c; };
const t0 = Date.now(), live = await (await net(SITE + 'data.json?z=' + t0)).json(), data = structuredClone(live), S = data.store;
ok(data.products.length > 1000, 'الموقع الحي يرد: ' + data.products.length + ' منتج، بيانات المتجر خلال ' + (Date.now() - t0) + ' ملي ثانية');
if (S.closed) console.log('⚠️ المتجر مقفل الحين من الإدارة (نكمل التجربة كأنه مفتوح)'); S.closed = false; delete S.hoursOn; delete S.openAt; delete S.closeAt;
const sq = new DatabaseSync(':memory:');
const mk1 = (sql) => { let a = []; const st = { bind(...x) { a = x; return st; }, async first() { return sq.prepare(sql).get(...a) ?? null; }, async all() { return { results: sq.prepare(sql).all(...a) }; }, async run() { const r = sq.prepare(sql).run(...a); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; } }; return st; };
const DB = { prepare: mk1, async batch(l) { sq.exec('BEGIN'); try { const o = []; for (const s of l) o.push(await s.run()); sq.exec('COMMIT'); return o; } catch (e) { sq.exec('ROLLBACK'); throw e; } } };
const kv = new Map(), LOCKS = { get: async (k, t) => { const v = kv.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => { kv.set(k, v); }, delete: async (k) => { kv.delete(k); } };
const env = { GITHUB_TOKEN: 'x', ADMIN_PIN: '2468', SECRET: 's', REPO: 'o/r', BRANCH: 'gh-pages', ALLOWED_ORIGIN: O, LOCKS, DB };
globalThis.fetch = githubMock(() => data, async () => new Response('{"ok":true}'), true);   // الخادم الوهمي ما يقدر يوصل للنت أبداً
const srv = async (p, body, ip = '9.9.9.9') => (await w.fetch(new Request('https://x.dev' + p, { method: 'POST', headers: { Origin: O, 'CF-Connecting-IP': ip, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), env, { waitUntil() {} })).json();
const A = { pin: '2468' };
await srv('/admin/staff-save', { ...A, name: 'مجهز تجربة', role: 'preparer', loginPin: '5555' }); await srv('/admin/team-save', { ...A, name: 'مندوب تجربة', role: 'driver', newPin: '1111' });

const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 393, height: 852 }, locale: 'ar-SA', isMobile: true, hasTouch: true, serviceWorkers: 'block' }), errs = []; let sent = null;
await c.addInitScript(() => { try { sessionStorage.setItem('ohod-sp', '1'); localStorage.setItem('ohod-intro', '1'); if (!localStorage.getItem('ohod-form2')) localStorage.setItem('ohod-form2', JSON.stringify({ lat: 24.8414, lng: 46.8299, pay: 'cash', details: 'بيت تجريبي' })); } catch (e) {} });
await c.route('**/*', async (r) => { const q = r.request(), u = new URL(q.url());
  if (u.origin === O && u.pathname.endsWith('/data.json')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(data) });
  if (u.origin === O && q.method() === 'GET') return r.continue();
  if (u.host.includes('workers.dev')) { const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: H });
    const x = await w.fetch(new Request('https://x.dev' + u.pathname, { method: q.method(), headers: { Origin: O, 'CF-Connecting-IP': '5.5.5.5', 'User-Agent': 'Mozilla/5.0 (iPhone)', 'Content-Type': 'application/json' }, body: q.postData() || undefined }), env, { waitUntil() {} }), tx = await x.text();
    if (u.pathname === '/order') sent = JSON.parse(tx); return r.fulfill({ status: x.status, headers: H, contentType: 'application/json', body: tx }); }
  return r.abort(); });
const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
const wt = (n) => p.waitForTimeout(n), shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });
const nav = (s) => p.evaluate((s) => { const x = document.createElement('button'); x.dataset.nav = s; document.querySelector('#app,body').appendChild(x); x.click(); x.remove(); }, s);
try {
  const t1 = Date.now(); await p.goto(SITE + 'index.html?z=' + t1); await p.waitForSelector('[data-open]', { timeout: 20000 }); ok(true, 'الرئيسية فتحت وطلعت المنتجات خلال ' + ((Date.now() - t1) / 1000).toFixed(1) + ' ثانية'); await wt(800); await shot('1-home');
  // ٣ منتجات من الأكثر طلباً، تتغير كل مرة
  const pool = live.products.filter((x) => x.stock && !x.soon && x.price > 0 && !x.packs && !x.w && !x.max && x.cat !== 'veg' && (x.rk || 0) > 20), pick = []; while (pick.length < 3) { const x = pool[Math.floor(Math.random() * pool.length)]; if (!pick.includes(x)) pick.push(x); }
  let found = 0; for (const x of pick) { await nav('search'); await p.fill('#q', x.name); await wt(700); const add = p.locator(`.ctl[data-for="${x.id}"] [data-act=inc]`).first(); if (await add.count()) { await add.click(); found++; } else ok(false, 'البحث ما طلّع «' + x.name + '»'); await wt(250); }
  ok(found === 3, 'بحثت عن ٣ منتجات وأضفتها: ' + pick.map((x) => x.name + ' (' + x.price + ')').join('، ')); await shot('2-search');
  await nav('cart'); await wt(500); await p.locator('[data-freenew]').click(); await p.fill('#cfText', 'معجون طمام\nغرض تجريبي غريب'); await wt(1300); const ask = p.locator('[data-askbox=cfText] [data-askadd]'); ok(await ask.count() > 0, '«ما لقيت غرضك؟» عرف «معجون طمام»'); if (await ask.count()) { await ask.first().click(); await wt(400); } await shot('3-cart');
  const cart = await p.evaluate(() => JSON.parse(localStorage.getItem('ohod-cart') || '{}'));
  if (Object.entries(cart).reduce((a, [k, n]) => a + n * live.products.find((x) => x.id === k).price, 0) < (S.minOrder || 0)) { await p.evaluate(() => 0); for (let i = 0; i < 12; i++) await p.locator(`[data-act=inc][data-id="${pick[0].id}"]`).first().click(); }
  await nav('checkout'); await wt(700); await p.fill('#cPhone', '500000001'); if (await p.locator('#cName').count()) await p.fill('#cName', 'زبون تجريبي'); await shot('4-checkout'); await p.click('#sendOrder'); for (let i = 0; i < 20 && !sent; i++) await wt(250); await wt(900); await shot('5-sent');
  if (ok(sent && sent.ok, 'الطلب انرسل (على القاعدة الوهمية): ' + (sent ? sent.orderNo || sent.code : 'ما انرسل'))) {
    const no = sent.orderNo, items = Object.fromEntries(JSON.parse(sq.prepare('SELECT data FROM orders ORDER BY no DESC LIMIT 1').get().data).lines.map((l) => [l.id, l.qty]));
    const q = await (await net(LIVE + '/quote', { method: 'POST', headers: { Origin: O, 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) })).json(); ok(q.ok && Math.abs(q.total - sent.total) < 0.01, 'السعر مطابق للخادم الحي: ' + sent.total + ' = ' + (q.total ?? q.code));
    const status = async (want, label, n) => { const t = Date.now(); for (let i = 0; i < 70; i++) { if (await p.evaluate(() => (JSON.parse(localStorage.getItem('ohod-last') || '{}')).status) === want) { await wt(700); ok(true, label + ' بعد ' + Math.round((Date.now() - t) / 1000) + ' ثانية'); return shot(n); } await wt(500); } ok(false, label); await shot(n); };
    const pr = (await srv('/admin/prep', A)).orders?.find((x) => x.no === no); ok(!!pr, 'المجهز يشوف الطلب ومعه المكتوب: ' + JSON.stringify(pr?.free || ''));
    if (pr) { const ck = {}; pr.lines.forEach((l) => { ck[l.key] = 'picked'; }); const tok = (await srv('/enter', { pin: '5555' }, '9.9.9.8')).token, r = await srv('/admin/prep-save', { session: tok, no, version: pr.version, orderUpdated: pr.orderUpdated, stage: 'ready', checks: ck }); ok(r.ok, 'المجهز: جاهز ' + (r.code || '')); }
    for (const s of ['accepted', 'onway', 'delivered']) { const r = await srv('/driver/status', { pin: '1111', no, status: s }); ok(r.ok, 'المندوب: ' + s + ' ' + (r.code || '')); if (s === 'onway') await status('onway', 'صفحة الزبون تحدّثت لحالها إلى «في الطريق»', '6-onway'); }
    await status('delivered', 'صفحة الزبون تحدّثت لحالها إلى «وصل»', '7-delivered');
    ok(await p.locator('#rateBox').count() > 0, 'طلع له صندوق التقييم'); const rt = await srv('/rate', { no, phone: '0500000001', stars: 5, tags: ['fast'] }); ok(rt.ok, 'التقييم انحفظ ' + (rt.code || ''));
    const o2 = await srv('/order', { items, phone: '0500000002', lat: 24.8414, lng: 46.8299 }, '4.4.4.4'), cn = o2.ok && await srv('/cancel', { no: o2.orderNo, phone: '0500000002', reason: 'طلبته بالغلط' }, '4.4.4.4'); ok(cn && cn.ok, 'إلغاء الطلب من الزبون يشتغل ' + (cn?.code || o2.code || ''));
    const v = await srv('/admin/verify', A); ok(v.ok && v.clean, 'حسابات الإدارة مطابقة');
  }
} catch (e) { ok(false, 'وقفت التجربة: ' + e.message.split('\n')[0]); await shot('error').catch(() => {}); }
try { const t = Date.now(), r = await (await net(LIVE + '/stock', { headers: { Origin: O } })).json(); ok(r.ok, 'الخادم الحي يرد خلال ' + (Date.now() - t) + ' ملي ثانية'); } catch (e) { ok(false, 'الخادم الحي ما يرد: ' + e.message); }
ok(!errs.length, 'ما فيه أخطاء بالصفحة' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 3).join(' | ') : ''));
console.log((bad ? '❌ فشل ' + bad : '✅ التجربة كاملة نجحت') + ' · الصور في ' + OUT); await b.close(); process.exit(bad ? 1 : 0);
