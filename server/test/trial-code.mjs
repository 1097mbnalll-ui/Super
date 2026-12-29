// كود التجربة: الطلب بالكود يروح لقاعدة ثانية ويمشي لحاله، وطلبات المحل ما تتأثر. نسختين منفصلتين من الخادم مثل Cloudflare.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { Worker, isMainThread, parentPort } from 'node:worker_threads';
const here = path.dirname(fileURLToPath(import.meta.url)), O = 'https://1097mbnalll-ui.github.io';
const data = JSON.parse(fs.readFileSync(path.join(here, 'fixtures/catalog.json'), 'utf8')); data.store.closed = false; delete data.store.minOrder; delete data.store.openAt; delete data.store.closeAt; delete data.store.zone; delete data.store.maxKm;
const out = []; globalThis.fetch = async (u) => { out.push(String(u.url || u)); return new Response(JSON.stringify(data)); };
const sq = new DatabaseSync(':memory:');
const mk = (sql) => { let a = []; const st = { bind(...x) { a = x; return st; }, async first() { return sq.prepare(sql).get(...a) ?? null; }, async all() { return { results: sq.prepare(sql).all(...a) }; }, async run() { if (/^\s*(SELECT|WITH)/i.test(sql) || /RETURNING/i.test(sql)) return { results: sq.prepare(sql).all(...a), meta: { changes: 0 } }; const r = sq.prepare(sql).run(...a); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) }, results: [] }; } }; return st; };
const DB = { prepare: mk, async batch(l) { sq.exec('BEGIN'); try { const o = []; for (const s of l) o.push(await s.run()); sq.exec('COMMIT'); return o; } catch (e) { sq.exec('ROLLBACK'); throw e; } } };
const kv = new Map(), LOCKS = { get: async (k, t) => { const v = kv.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => kv.set(k, v), delete: async (k) => kv.delete(k) };
const env = { ADMIN_PIN: '2468', SECRET: 's', REPO: 'o/r', BRANCH: 'gh-pages', GITHUB_TOKEN: 'x', ALLOWED_ORIGIN: O + ',capacitor://localhost', LOCKS, DB };
const ctx = { waitUntil() {} };
if (!isMainThread) {
  const t = (await import('../trial.js')).default; Object.assign(env, { IS_TRIAL: '1', ADMIN_PIN: '9999999' });
  parentPort.on('message', async (m) => { if (m.age) { sq.prepare('UPDATE orders SET created = created - ? WHERE no > 900000').run(m.age * 1000); return parentPort.postMessage({ id: m.id, s: 200, b: '{}' }); }
    const r = await t.fetch(new Request(m.url, { method: m.method, headers: m.headers, body: m.body }), env, ctx); parentPort.postMessage({ id: m.id, s: r.status, b: await r.text() }); });
  parentPort.postMessage('up');
} else {
  const W = new Worker(fileURLToPath(import.meta.url)); await new Promise((r) => W.once('message', r)); let id = 0; const wait = new Map(); W.on('message', (m) => wait.get(m.id)(m));
  const ask = (m) => new Promise((r) => { wait.set(++id, r); W.postMessage({ ...m, id }); });
  env.TRIAL = { fetch: async (q) => { const r = await ask({ url: q.url, method: q.method, headers: [...q.headers], body: await q.text() }); return new Response(r.b, { status: r.s }); } };
  const w = (await import('../worker.js')).default; let ip = 1;
  const call = async (p, b, o = 'capacitor://localhost') => { const r = await w.fetch(new Request('https://x.dev' + p, { method: 'POST', headers: { Origin: o, 'CF-Connecting-IP': '9.9.9.' + (ip++ % 250), 'User-Agent': 'iPhone' }, body: JSON.stringify(b) }), env, ctx); const j = await r.json(); return { s: r.status, cors: r.headers.get('Access-Control-Allow-Origin'), ...j }; };
  let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const n = () => sq.prepare('SELECT COUNT(*) n FROM orders').get().n, A = { pin: '2468' }, pid = data.products.find((p) => p.stock && p.price > 5 && !p.kg && !p.weigh).id;
  const ord = (x = {}) => ({ items: { [pid]: 2 }, phone: '0551112233', name: 'ع', lat: 24.8414, lng: 46.8299, pay: 'cash', sub: 'call', dev: 'd-aaaaaaaaaaaaaaaaaaaa', requestId: 'r' + Math.random().toString(36).slice(2) + 'abcdefghijkl', ...x });
  let r = await call('/order', ord()); ok(r.ok && n() === 1, 'طلب عادي يوصل المحل ' + r.orderNo);
  r = await call('/order', ord({ promo: 'TJTEST9' })); ok(!r.ok && r.code === 'promo_invalid' && n() === 1, 'الكود قبل ما ينحط: مرفوض وما ينسجل');
  r = await call('/admin/trial', { ...A, code: 'ab' }, O); ok(r.code === 'bad_code', 'كود قصير مرفوض');
  r = await call('/admin/trial', { code: 'TJTEST9' }, O); ok(!r.ok, 'بدون رقم سري ما ينفتح');
  r = await call('/admin/trial', { ...A, code: 'tjtest9' }, O); ok(r.ok && r.until > Date.now(), 'المالك شغّل الكود');
  r = await call('/quote', { items: { [pid]: 2 }, promo: 'TJTEST9', trialOn: 'X' }); ok(r.ok && r.promoCode === 'TJTEST9' && r.promo === 0, 'التطبيق يقبل الكود والسعر ما يتغير');
  r = await call('/quote', { items: { [pid]: 2 }, trialOn: 'HACK' }); ok(r.promoCode === '', 'ما ينخدع من برّا');
  r = await call('/promo/check', { code: 'TJTEST9' }, O); ok(!r.ok, 'صفحة قديمة: الكود ما ينقبل');
  r = await call('/promo/check', { code: 'TJTEST9', tr: 1 }, O); ok(r.ok && r.trial, 'الموقع يقبل الكود');
  const q = ord({ promo: 'tjtest9' }); r = await call('/order', q); const no = r.orderNo; ok(r.ok && no === '#901001' && r.cors === 'capacitor://localhost', 'طلب التجربة ' + no + ' ' + (r.code || ''));
  const again = await call('/order', q); ok(again.orderNo === no, 'إعادة الإرسال ما تكرره');
  ok(n() === 1, 'قاعدة المحل فيها الطلب الحقيقي بس'); r = await call('/admin/prep', A, O); ok(r.ok && r.orders.length === 1 && r.orders[0].no !== no, 'المجهز ما يشوفه');
  r = await call('/driver/orders', A, O); ok(r.orders.length === 1, 'المندوب ما يشوفه'); r = await call('/admin/today', A, O); ok(JSON.stringify(r).includes('"orders":1') || r.ok, 'اليوم يفتح');
  const T = { no, phone: '0551112233' }; r = await call('/track', T); ok(r.ok && r.status === 'new', 'المتابعة: وصل الطلب');
  ok(!(await call('/track', { no, phone: '0559999999' })).ok, 'غير صاحبه ما يشوفه');
  r = await call('/order-add', { ...T, text: 'خبز ٢' }); ok(r.ok, 'نسيت شي ' + (r.code || ''));
  await ask({ age: 61 }); r = await call('/track', T); ok(r.prep === 'ready', 'جاهز بعد دقيقة: ' + r.prep);
  await ask({ age: 61 }); r = await call('/track', T); ok(r.status === 'onway', 'في الطريق: ' + r.status);
  await ask({ age: 121 }); r = await call('/track', T); ok(r.status === 'delivered', 'وصل: ' + r.status);
  r = await call('/rate', { ...T, stars: 1 }); ok(r.ok, 'التقييم'); ok(!sq.prepare("SELECT 1 x FROM sqlite_master WHERE name='ratings'").get() || sq.prepare('SELECT COUNT(*) n FROM ratings').get().n === 0, 'التقييم ما يدخل تقييمات المحل');
  r = await call('/order', ord({ promo: 'TJTEST9' })); const c = await call('/cancel', { no: r.orderNo, phone: '0551112233', reason: 'x' }); ok(c.ok, 'الإلغاء ' + (c.code || ''));
  await call('/admin/trial', { ...A, off: true }, O); r = await call('/order', ord({ promo: 'TJTEST9' })); ok(r.code === 'promo_expired' && n() === 1, 'بعد الإيقاف: مرفوض وما يتحول لطلب حقيقي');
  await call('/admin/trial', { ...A, code: 'TJTEST9' }, O); delete env.TRIAL; r = await call('/order', ord({ promo: 'TJTEST9' })); ok(!r.ok && n() === 1, 'لو خادم التجربة طايح: خطأ، مو طلب حقيقي');
  r = await call('/order', ord({ phone: '0552223344' })); ok(r.ok && n() === 2 && r.orderNo === '#1002', 'الطلبات الحقيقية ماشية وترقيمها ما تغير');
  console.log(bad ? bad + ' فشل' : 'كله نجح'); process.exit(bad ? 1 : 0);
}
