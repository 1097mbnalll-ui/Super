/* لوحة الإدارة (تنحمّل بس لما أحد يدخل الإدارة، طلب المالك ١٣ نوفمبر ٢٠٢٦ «الموقع ثقيل»).
   تشتغل داخل نطاق صفحة index.html (eval مباشر من loadAdm)، فتقرأ وتعدّل متغيراتها. لا تفتح هالملف لحاله. */
  /* ---------- admin console ---------- */
  function costOf(id){ if (!Object.prototype.hasOwnProperty.call(costEdit, id)) needStk(id); return Object.prototype.hasOwnProperty.call(costEdit, id) ? costEdit[id] : (COST[id] == null ? null : COST[id]); }
  // الإدارة تقرأ مخزون وسعر شراء المنتجات اللي تنعرض بس (دفعات)، بدل ١١ ألف صف كل مرة
  function needStk(id){ if (!STK_OK || STK_KNOWN[id] || !apiUrl()) return; STK_WANT[id] = 1; if (!STK_T) STK_T = setTimeout(fetchStk, 60); }
  function fetchStk(){ STK_T = null; var ids = Object.keys(STK_WANT).slice(0, 500); ids.forEach(function(i){ delete STK_WANT[i]; STK_KNOWN[i] = 1; }); if (!ids.length) return;
    api("/admin/stock", { pin: adminPin, ids: ids }).then(function(j){ if (!j.ok) return; Object.assign(STK, j.stock || {}); Object.assign(COST, j.costs || {});
      if (mode === "admin") { if (aTab === "prods") renderAProds(); else if (aTab === "over") renderOver(); }
      if (Object.keys(STK_WANT).length) STK_T = setTimeout(fetchStk, 60); }); }
  function qtyOf(id){ if (!Object.prototype.hasOwnProperty.call(stockEdit, id)) needStk(id); return Object.prototype.hasOwnProperty.call(stockEdit, id) ? stockEdit[id] : (STK[id] == null ? null : STK[id]); }
  function loadAdminStock(){
    if (!apiUrl() || ordersOnly()) return;
    api("/admin/stock", { pin: adminPin, summary: true }).then(function(j){ if (!j.ok) return;
      if (j.low) { STK = Object.assign({}, j.low); COST = {}; STK_LOW = j.low; COST_N = j.costCount || 0; STK_KNOWN = {}; Object.keys(j.low).forEach(function(i){ STK_KNOWN["~" + i] = 1; }); }
      else { STK = j.stock || {}; COST = j.costs || {}; draft.products.forEach(function(p){ STK_KNOWN[p.id] = 1; }); } // خادم قديم: كل شي
      STK_OK = !!j.hasDB; if (mode === "admin") { renderAProds(); renderOver(); } });
  }
  function uid(p){ return p + Date.now().toString(36) + Math.random().toString(36).slice(2,5); }
  function markDirty(){ dirty = true; if($("aSave"))$("aSave").disabled=!!adminProtectionCheck; var s = $("aState"); if (s) { s.textContent = "توجد تعديلات غير محفوظة"; s.className = "adm-state dirty"; }
    var ev = window.event; if (ev && ev.type === "input" && asField(ev.target)) as.typed = ev.target; asPlan(); }

  /* ---------- الحفظ التلقائي (المالك ٣٠ ديسمبر ٢٠٢٦: «إذا بتعدل شي يقول احفظ التغيرات، نظامها معقد وغير سلس») ----------
     كل تعديل ينحفظ لحاله (/save-patch: التعديل بس مو الملف كامل) ومعه «تراجع». وهو يكتب ننتظر لين يطلع من الخانة.
     منتج جديد بدون اسم أو سعر يستنى لين يكمل. الرقم السري والاستيراد والنسخة الاحتياطية تحتاج ضغطة (asHold). */
  var as = { t: 0, busy: null, typed: null, last: 0, tries: 0, hold: "", old: false, undo: null, back: false, re: false, st: "", msg: "", wait: [], hide: 0, now: false }, AS_GAP = 6000;
  function asField(el){ return !!(el && el.matches && el.matches("textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file])")); }
  function asTyping(){ return as.typed && document.activeElement === as.typed ? as.typed : null; }
  function asMay(){ return !supervisorOnly() && !ordersOnly() && !(staffAuth && staffAuth.user.role !== "manager"); }
  function asHold(){ return newPin || newDPin ? "pin" : as.hold || (as.old ? "old" : ""); }
  function asAuto(){ return !!apiUrl() && mode === "admin" && !!draft && asMay() && catalogSaveAvailable() && !asHold(); }
  function asOwn(o, k){ return Object.prototype.hasOwnProperty.call(o || {}, k); }
  function asClone(v){ return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function asObj(b, m, skip){ var J = JSON.stringify, r = { set: {}, del: [] }, n = 0; b = b || {}; m = m || {};
    Object.keys(m).forEach(function(k){ if (skip && skip.indexOf(k) > -1) return; if (m[k] === undefined) { if (asOwn(b, k)) { r.del.push(k); n++; } return; } if (!asOwn(b, k) || J(b[k]) !== J(m[k])) { r.set[k] = m[k]; n++; } });
    Object.keys(b).forEach(function(k){ if (skip && skip.indexOf(k) > -1) return; if (!asOwn(m, k)) { r.del.push(k); n++; } });
    return n ? r : null; }
  // اللي لسا ما كمل ما ينزل للزبون (نسخة مفلترة للمقارنة بس، المسودة ما تتغير)
  function asStore(st, b){ var o = Object.assign({}, st), fresh = function(L, old, ok){ return (L || []).filter(function(x){ return (old || []).some(function(y){ return y.id === x.id; }) || ok(x); }); }; b = b || {};
    if (o.daily && Array.isArray(o.daily.list)) o.daily = Object.assign({}, o.daily, { list: o.daily.list.filter(function(x){ return !x.nw && dById(x.id) && x.price > 0; }) });
    if (o.deal95 && Array.isArray(o.deal95.ids)) o.deal95 = Object.assign({}, o.deal95, { ids: o.deal95.ids.filter(function(id){ return dById(id); }) });
    if (Array.isArray(o.bans)) { o.bans = fresh(o.bans, b.bans, function(x){ return x.ids && x.ids.length; }); if (!o.bans.length && !b.bans) delete o.bans; }
    if (o.app && Array.isArray(o.app.bans)) o.app = Object.assign({}, o.app, { bans: fresh(o.app.bans, (b.app || {}).bans, function(x){ return x.img; }) });
    if (o.svc && Array.isArray(o.svc.items)) o.svc = Object.assign({}, o.svc, { items: fresh(o.svc.items, (b.svc || {}).items, function(x){ return x.t && x.go; }) });
    return o; }
  function asList(key, base, mine, wait){
    var J = JSON.stringify, c = { add: [], set: {}, del: [] }, n = 0, bm = {}, mm = {}, seen = [];
    if (as.bRef !== base) { as.bRef = base; as.bStr = {}; }
    var S0 = as.bStr[key] = as.bStr[key] || {};
    base[key].forEach(function(x){ bm[x.id] = x; }); mine[key].forEach(function(x){ mm[x.id] = 1; });
    mine[key].forEach(function(x){ var b = bm[x.id], o = x;
      if (key === "products" && Array.isArray(x.packs)) { var pk = x.packs.filter(function(y){ return Number(y.n) >= 1 && Number(y.price) > 0; }); if (pk.length !== x.packs.length) { o = Object.assign({}, x, { packs: pk }); if (!pk.length) delete o.packs; } }
      var noName = !String(o.name || "").trim(), noPrice = key === "products" && !(o.price > 0) && !o.soon;
      if (!b) { if (noName || noPrice || o.name === (key === "cats" ? "قسم جديد" : "منتج جديد")) { wait.push(key === "cats" ? "أدخل اسم القسم الجديد لنشره" : "أكمل اسم وسعر «" + (o.name || "المنتج") + "» لنشره"); return; }
        c.add.push({ o: o, after: seen.length ? seen[seen.length - 1] : null }); n++; seen.push(o.id); return; }
      seen.push(o.id);
      var s = J(o), bs = S0[o.id] || (S0[o.id] = J(b)); if (s === bs) return;
      var f = asObj(b, o, ["id"]); if (!f) return;
      if (noName && asOwn(f.set, "name")) { delete f.set.name; wait.push("يوجد اسم فارغ، أدخله ليتم الحفظ"); }
      if (noPrice && asOwn(f.set, "price")) { delete f.set.price; wait.push(o.price < 0 ? "سعر «" + o.name + "» بالسالب، ولم يُحفظ. أدخل سعرًا صحيحًا" : "سعر «" + o.name + "» فارغ أو صفر، ولم يُحفظ. أدخل السعر"); }
      if (key === "products" && !as.back && (asOwn(f.set, "cat") || f.del.indexOf("sub") > -1) && catSubs(o.cat).length && !subOk(o)) { delete f.set.cat; delete f.set.sub; f.del = f.del.filter(function(k){ return k !== "sub"; }); wait.push("اختر القسم الفرعي لـ «" + o.name + "» ليُحفظ النقل"); }
      if (Object.keys(f.set).length || f.del.length) { c.set[o.id] = f; n++; } });
    base[key].forEach(function(x){ if (!mm[x.id]) { c.del.push(x.id); n++; } });
    var a = base[key].filter(function(x){ return mm[x.id]; }).map(function(x){ return x.id; }), b2 = seen.filter(function(id){ return bm[id]; });
    if (J(a) !== J(b2)) { c.order = seen; n++; }
    return n ? c : null; }
  function asDiff(){ var base = adminCatalogBase, P = {}, wait = [], x, used = { logo: 1 }, st = asStore(draft.store, base.store);
    if ((x = asObj(base.store, st, ["pinHash"]))) P.store = x;
    if ((x = asList("products", base, draft, wait))) P.products = x;
    if ((x = asList("cats", base, draft, wait))) P.cats = x;
    if ((x = asObj(base, draft, ["store", "products", "cats", "imgs", "pinHash", "status"]))) P.top = x;
    // الصور: الجديدة المستخدمة تنضاف، واللي ما عاد أحد يستخدمها تنشال
    draft.products.forEach(function(p){ used[p.img] = 1; }); draft.cats.forEach(function(c){ used[c.img] = 1; }); (draft.store.bans || []).forEach(function(b){ used[b.img] = 1; }); Object.keys(draft.store.banEdit || {}).forEach(function(k){ used[draft.store.banEdit[k].img] = 1; }); kitImgs(draft.store).forEach(function(k){ used[k] = 1; });
    var im = { set: {}, del: [] }, n = 0; Object.keys(draft.imgs).forEach(function(k){ if ((k === "logo" || (isPhoto(k) && used[k])) && base.imgs[k] !== draft.imgs[k]) { im.set[k] = draft.imgs[k]; n++; } });
    Object.keys(base.imgs).forEach(function(k){ if (k !== "logo" && !used[k]) { im.del.push(k); n++; } }); if (n) P.imgs = im;
    return { p: P, n: Object.keys(P).length, wait: wait }; }
  // نفس applyCatalogPatch في الخادم
  function asApply(d, P){ var obj = function(o, c){ if (!c) return; Object.keys(c.set || {}).forEach(function(k){ o[k] = c.set[k]; }); (c.del || []).forEach(function(k){ delete o[k]; }); };
    P = asClone(P); obj(d.store, P.store); obj(d, P.top); obj(d.imgs, P.imgs);
    ["products", "cats"].forEach(function(key){ var c = P[key]; if (!c) return; var L = d[key], at = {}; L.forEach(function(x){ at[x.id] = x; });
      Object.keys(c.set || {}).forEach(function(id){ if (at[id]) obj(at[id], c.set[id]); });
      if (c.del && c.del.length) { var g = {}; c.del.forEach(function(id){ g[id] = 1; }); L = L.filter(function(x){ return !g[x.id]; }); }
      var ix = function(id){ for (var i = 0; i < L.length; i++) if (L[i].id === id) return i; return -1; };
      (c.add || []).forEach(function(a){ var i = ix(a.o.id); if (i > -1) { L[i] = a.o; return; } var j = a.after == null ? -1 : ix(a.after); if (L === d[key]) L = L.slice(); L.splice(a.after != null && j < 0 ? L.length : j + 1, 0, a.o); });
      if (c.order) { var n = {}, last = -1; c.order.forEach(function(id, i){ n[id] = i; }); L = L.map(function(x, i){ if (asOwn(n, x.id)) last = n[x.id]; return [x, last, asOwn(n, x.id) ? 0 : 1, i]; }).sort(function(a, b){ return a[1] - b[1] || a[2] - b[2] || a[3] - b[3]; }).map(function(x){ return x[0]; }); }
      d[key] = L; });
    return d; }
  // عكس التعديل (زر «تراجع»)
  function asInvert(P, base){ var inv = {}, obj = function(b, c){ var r = { set: {}, del: [] }; Object.keys(c.set || {}).forEach(function(k){ if (asOwn(b, k)) r.set[k] = b[k]; else r.del.push(k); }); (c.del || []).forEach(function(k){ if (asOwn(b, k)) r.set[k] = b[k]; }); return r; };
    if (P.store) inv.store = obj(base.store, P.store); if (P.top) inv.top = obj(base, P.top); if (P.imgs) inv.imgs = obj(base.imgs, P.imgs);
    ["products", "cats"].forEach(function(key){ var c = P[key]; if (!c) return; var r = inv[key] = { add: [], set: {}, del: (c.add || []).map(function(a){ return a.o.id; }) }, gone = {}; (c.del || []).forEach(function(id){ gone[id] = 1; });
      base[key].forEach(function(x, i){ if (c.set && c.set[x.id]) r.set[x.id] = obj(x, c.set[x.id]); if (gone[x.id]) r.add.push({ o: x, after: i ? base[key][i - 1].id : null }); });
      if (c.order) r.order = base[key].map(function(x){ return x.id; }); });
    return asClone(inv); }
  function asSay(st, msg){ as.st = st; as.msg = msg || ""; clearTimeout(as.hide); if (st === "ok") as.hide = setTimeout(function(){ if (as.st === "ok") { as.st = ""; as.undo = null; asUi(); } }, 20000); asUi(); }
  function asUi(){ var bar = document.querySelector(".adm2 .a2-savebar"); if (!bar) return; var h = asHold(), manual = dirty && (h || !catalogSaveAvailable()), st = manual ? "hold" : as.st, sp = bar.querySelector("span"), b = bar.querySelectorAll("button"),
      T = { hold: h === "pin" ? "رمز سري جديد غير محفوظ" : h === "import" ? "الأصناف المستوردة لم تُنشر في الموقع" : h === "restore" ? "النسخة الاحتياطية لم تُنشر في الموقع" : "لديك تغييرات غير محفوظة", type: "يُحفظ تلقائيًا فور انتهائك", save: "جارٍ الحفظ…", ok: as.msg || "تم الحفظ", wait: as.msg, err: as.msg },
      A = { hold: h === "pin" ? "احفظ الرمز" : h === "import" || h === "restore" ? "انشرها في الموقع" : "احفظ", ok: as.undo ? "تراجع" : "", err: "حاول الآن" };
    if (!dirty && !as.busy && (st === "type" || st === "save" || st === "wait")) st = "";
    bar.hidden = !st || !T[st]; bar.dataset.st = st || ""; if (sp.textContent !== (T[st] || "")) sp.textContent = T[st] || "";
    b[0].hidden = !A[st]; b[0].textContent = A[st] || ""; b[0].disabled = st === "hold" && !!adminProtectionCheck; b[1].hidden = st !== "hold"; }
  function asBtn(){ var st = document.querySelector(".adm2 .a2-savebar").dataset.st; if (st === "ok") return asUndo(); if (st === "err") { as.tries = 0; asFlush(true); return; } publish(); }
  function asCancel(){ as.hold = ""; newPin = ""; newDPin = ""; dirty = false; if (adminCatalogBase) applyData(asClone(adminCatalogBase)); asAgain(); asSay("", ""); }
  function asAgain(){ var y = window.scrollY; adminShell(); window.scrollTo(0, y); }
  function asPlan(){ clearTimeout(as.t); if (!dirty) { asUi(); return; } if (!asAuto()) { asUi(); return; }
    var el = asTyping(), num1 = el && (el.type === "number" || /numeric|decimal/.test(el.inputMode || "")), wait = el ? (num1 ? 0 : 6000) : 900;
    if (!as.busy && as.st !== "err") asSay(el ? "type" : "save");
    if (!wait) return;
    as.t = setTimeout(function(){ asFlush(false); }, Math.max(wait, as.last + AS_GAP - Date.now())); }
  function asErr(j){ var c = j.code; return c === "network" || c === "timeout" ? "الاتصال بالإنترنت ضعيف ولم يتم الحفظ. سنعيد المحاولة تلقائيًا" : c === "too_large" ? "الصور كبيرة الحجم. احذف بعض الصور المرفوعة" : c === "bad_data" ? "يوجد حقل غير صحيح (" + (j.detail || "?") + ")، راجع آخر تعديل" : c === "github_auth" ? "انتهت صلاحية مفتاح GitHub في الخادم، ويجب تجديده" : c === "bad_pin" || c === "session_expired" ? "انتهت جلسة الدخول. سجّل الدخول مجددًا" : c === "stock" ? "تم حفظ المنتجات، أما المخزون أو سعر الشراء فلم يُحفظ" : "لم يتم الحفظ. سنعيد المحاولة تلقائيًا"; }
  // now = بدون انتظار (عرض المتجر، إيقاف الطلبات، قفل الشاشة). يرجع true لو كل شي انحفظ
  function asFlush(now){
    clearTimeout(as.t); if (!asAuto()) return Promise.resolve(!dirty);
    if (as.busy) return now ? as.busy.then(function(){ return asFlush(true); }) : as.busy;
    if (!now && asTyping()) { asPlan(); return Promise.resolve(false); }
    var d = asDiff(), stock = Object.assign({}, stockEdit), costs = Object.assign({}, costEdit), nS = Object.keys(stock).length, nC = Object.keys(costs).length, base = adminCatalogBase, mine = draft; as.wait = d.wait;
    if (!d.n && !nS && !nC) { if (d.wait.length) { asSay("wait", d.wait[0]); return Promise.resolve(false); } asClean(); as.st = ""; asUi(); return Promise.resolve(true); }
    var P = asClone(d.p), inv = asInvert(P, base), was = {}, wasC = {}, big = asBig(P, base); Object.keys(stock).forEach(function(k){ was[k] = STK[k] == null ? null : STK[k]; }); Object.keys(costs).forEach(function(k){ wasC[k] = COST[k] == null ? null : COST[k]; });
    asSay("save"); if ($("aStatus")) { $("aStatus").textContent = ""; $("aStatus").className = "status"; }
    as.busy = api("/save-patch", { pin: adminPin, patch: P, stock: nS ? stock : undefined, costs: nC ? costs : undefined, baseVersion: adminCatalogVersion }, 60000).then(function(j){
      as.busy = null; as.last = Date.now(); if (draft !== mine || adminCatalogBase !== base) return false;
      if (!j.ok) {
        if (j.code === "not_found") { as.old = true; asUi(); return false; }   // خادم قديم: الحفظ بالزر مثل قبل
        asSay("err", asErr(j)); if (["bad_data", "too_large", "github_auth", "bad_pin", "session_expired"].indexOf(j.code) < 0) { as.tries++; as.t = setTimeout(function(){ asFlush(false); }, Math.min(60000, 4000 * Math.pow(2, as.tries - 1))); }
        return false; }
      as.tries = 0; var tell = asTell(P, base, stock, was, costs, wasC); asApply(base, P); as.bRef = null; var nd = asApply(D, P); applyData(nd);
      if (j.version) adminCatalogVersion = j.version; if (j.stock) { STK = j.stock; LIVE = j.stock; }
      Object.keys(stock).forEach(function(k){ if (stockEdit[k] === stock[k]) delete stockEdit[k]; }); Object.keys(costs).forEach(function(k){ if (costs[k] == null) delete COST[k]; else COST[k] = costs[k]; if (costEdit[k] === costs[k]) delete costEdit[k]; });
      as.undo = as.back ? null : { p: inv, stock: was, costs: wasC }; var back = as.back; as.back = false; as.big = big || /^نُقل /.test(tell);
      var left = asDiff(), more = left.n || Object.keys(stockEdit).length || Object.keys(costEdit).length;
      if (!more && !left.wait.length) asClean();
      if (as.re && !more) { as.re = false; if (mode === "admin") asAgain(); }
      asSay("ok", back ? "استُعيدت البيانات كما كانت" + (tell ? ". " + tell : "") : big || (tell ? "تم الحفظ. " + tell.replace(/^حُفظت /, "") : "تم الحفظ، وسيصل التحديث إلى الزبائن خلال دقيقة") + (left.wait.length && !more ? ". " + left.wait[0] : ""));
      if (more) { if (now) return asFlush(true); asPlan(); }
      return !more && !left.wait.length;
    });
    return as.busy; }
  function asClean(){ dirty = false; var s = $("aState"); if (s) { s.textContent = "جميع التغييرات محفوظة"; s.className = "adm-state"; } if ($("aSave")) $("aSave").disabled = true; }
  // سعر نط كثير (صفر زايد مثلاً): ننبهه مع «تراجع»
  function asBig(P, base){ var c = P.products && P.products.set, r = ""; if (!c) return ""; base.products.forEach(function(b){ var n = c[b.id] && c[b.id].set.price; if (!r && n > 0 && b.price > 0 && (n >= b.price * 3 || n <= b.price / 3)) r = "تنبيه: سعر «" + b.name + "» أصبح " + mny(n) + " بدلًا من " + mny(b.price); }); return r; }
  // وش تغيّر: «كان كذا وصار كذا» بعد كل حفظ، وعلامة على المنتج نفسه لين تنقفل الإدارة (المالك ٣٠ ديسمبر ٢٠٢٦)
  var AS_F = { price: "السعر", old: "السعر قبل الخصم", name: "الاسم", unit: "الوحدة", cat: "القسم", sub: "القسم الفرعي", bc: "الباركود", max: "الحد الأقصى لكل طلب", loc: "موقعه", badge: "الشارة", qty: "المخزون", cost: "سعر الشراء" },
    AS_S = { fee: "رسوم التوصيل", freeOver: "التوصيل المجاني فوق", minOrder: "الحد الأدنى للطلب", maxKm: "أقصى مسافة", name: "اسم المتجر", phone: "الجوال", wa: "واتساب", openAt: "وقت الفتح", closeAt: "وقت الإغلاق", hours: "ساعات العمل", eta: "مدة التوصيل" };
  as.first = {}; as.raw = {};   // raw = القيمة قبل أول تعديل في هالجلسة، لزر «تراجع» اللي على المنتج نفسه
  function asVal(f, v){ if (v == null || v === "") return "فارغ"; if (f === "cat") { var c = (draft.cats || []).filter(function(x){ return x.id === v; })[0]; return "«" + (c ? c.name : v) + "»"; } if (typeof v === "number") return f === "qty" ? num(v) : mny(v); v = String(v); return "«" + (v.length > 40 ? v.slice(0, 40) + "…" : v) + "»"; }
  function asLine(f, a, b){ return f === "stock" ? (b ? "أصبح متوفرًا" : "أصبح غير متوفر") : f === "img" ? "تغيّرت الصورة" : f === "packs" ? "تغيّرت خيارات البيع" : !AS_F[f] ? "تعدّلت بياناته" : f === "old" && b == null ? "أُزيل الخصم (كان " + mny(a) + ")" : AS_F[f] + " كان " + asVal(f, a) + " وأصبح " + asVal(f, b); }
  function asTell(P, base, stock, wasQ, costs, wasC){
    var by = {}, L = [], c = P.products || {}, put = function(id, f, a, b){ (by[id] = by[id] || []).push([f, a, b]); }, nm = {};
    if (c.set) base.products.forEach(function(p){ var x = c.set[p.id]; if (!x) return; var xs = x.set || {}, on = function(k, v, c){ return k === "sub" ? subName(c, v) || null : v; };   // نفس رقم الفرعي يتكرر بأكثر من قسم: ناخذ الاسم من قسمه
      var rw = as.raw[p.id] = as.raw[p.id] || {}; Object.keys(xs).concat(x.del || []).forEach(function(k){ if (!asOwn(rw, k)) rw[k] = p[k] == null ? null : asClone(p[k]); });
      Object.keys(xs).forEach(function(k){ put(p.id, k, on(k, p[k], p.cat), on(k, xs[k], xs.cat || p.cat)); }); (x.del || []).forEach(function(k){ put(p.id, k, on(k, p[k], p.cat), null); }); });
    [[stock, wasQ, "qty"], [costs, wasC, "cost"]].forEach(function(z){ Object.keys(z[0]).forEach(function(id){ var rw = as.raw[id] = as.raw[id] || {}; if (!asOwn(rw, z[2])) rw[z[2]] = z[1][id] == null ? null : z[1][id]; put(id, z[2], z[1][id], z[0][id]); }); });
    draft.products.forEach(function(p){ if (by[p.id]) nm[p.id] = p.name; });
    Object.keys(by).forEach(function(id){ var F = as.first[id] = as.first[id] || {}, T = []; by[id].forEach(function(x){ if (!asOwn(F, x[0])) F[x[0]] = [x[1]]; F[x[0]][1] = x[2]; });
      Object.keys(F).forEach(function(k){ if (JSON.stringify(F[k][0] == null ? null : F[k][0]) === JSON.stringify(F[k][1] == null ? null : F[k][1])) { delete F[k]; if (as.raw[id]) delete as.raw[id][k]; } }); if (!Object.keys(F).length) delete as.first[id];
      by[id].forEach(function(x){ var t = asLine(x[0], x[1], x[2]); if (T.indexOf(t) < 0) T.push(t); }); L.push("«" + (nm[id] || "منتج") + "»: " + T.slice(0, 2).join("، ") + (T.length > 2 ? "، و" + num(T.length - 2) + " غيرها" : "")); asMark(id); });
    (c.add || []).forEach(function(a){ L.push("أُضيف منتج جديد «" + a.o.name + "» بسعر " + mny(a.o.price)); });
    (c.del || []).forEach(function(id){ var p = base.products.filter(function(x){ return x.id === id; })[0]; L.push("حُذف «" + (p ? p.name : id) + "»"); });
    var pc = P.cats || {}, bc = function(id){ var x = base.cats.filter(function(y){ return y.id === id; })[0]; return x ? x.name : id; };
    (pc.add || []).forEach(function(a){ L.push("أُضيف قسم «" + a.o.name + "»"); }); (pc.del || []).forEach(function(id){ L.push("حُذف قسم «" + bc(id) + "»"); });
    Object.keys(pc.set || {}).forEach(function(id){ var x = pc.set[id].set || {}; L.push(x.name ? "اسم القسم كان «" + bc(id) + "» وأصبح «" + x.name + "»" : "تعدّل قسم «" + bc(id) + "»"); }); if (pc.order) L.push("تغيّر ترتيب الأقسام");
    var s = P.store && P.store.set || {}, sd = P.store && P.store.del || [], b = base.store; if ("closed" in s || sd.indexOf("closed") > -1) L.push(s.closed ? "أُوقف استقبال الطلبات الجديدة" : "استُؤنف استقبال الطلبات");
    Object.keys(AS_S).forEach(function(k){ if (asOwn(s, k) || sd.indexOf(k) > -1) L.push(AS_S[k] + " كان " + asVal(k, b[k]) + " وأصبح " + asVal(k, s[k])); });
    var mk = Object.keys(by), mc = {}, nt = sel.note || ""; sel.note = ""; if (mk.length > 1 && L.length === mk.length && mk.every(function(id){ return by[id].every(function(x){ if (x[0] === "cat") mc[x[2]] = 1; return x[0] === "cat" || x[0] === "sub"; }); })) { var kc = Object.keys(mc); return "نُقل " + prodsN(mk.length) + (kc.length === 1 ? " إلى «" + catName(kc[0]) + "»" : " بين الأقسام") + nt; }
    return !L.length ? "" : L.length === 1 ? L[0] : "حُفظت " + num(L.length) + " تعديلات. " + L[0]; }
  function asMarkHTML(id){ var F = as.first[id], T = F ? Object.keys(F).map(function(k){ return asLine(k, F[k][0], F[k][1]); }).filter(function(x, i, a){ return a.indexOf(x) === i; }) : []; return T.length ? '<p class="a2-chg">' + ic("check") + '<span>' + esc(T.join("، ")) + '</span>' + (as.raw[id] && Object.keys(as.raw[id]).length ? '<button type="button" data-asrev="' + esc(id) + '">تراجع</button>' : '') + '</p>' : ""; }
  // يبان التغيير على المنتج لحظة ما يطلع من الخانة، قبل ما يرد الخادم
  function asPend(id){ var p = dById(id), b = adminCatalogBase && adminCatalogBase.products.filter(function(x){ return x.id === id; })[0], r = document.querySelector('#aProds [data-row="' + id + '"]'); if (!p || !b || !r || !asAuto()) return;
    var T = []; if (p.price > 0 && Number(p.price) !== Number(b.price)) T.push(asLine("price", b.price, p.price)); if (!!p.stock !== !!b.stock) T.push(asLine("stock", b.stock, p.stock));
    var o = r.querySelector(".a2-chg"); if (!T.length) { if (o && o.classList.contains("wait")) { o.remove(); asMark(id); } return; } if (o) o.remove();
    var h = '<p class="a2-chg wait"><span>' + esc(T.join("، ")) + ' · جارٍ الحفظ…</span></p>', hd = r.querySelector(".a2-fullhead"); if (hd) hd.insertAdjacentHTML("afterend", h); else r.insertAdjacentHTML("beforeend", h); }
  function asRevert(id){ var p = dById(id), w = as.raw[id]; if (!p || !w) return; Object.keys(w).forEach(function(k){ var v = w[k]; if (k === "qty") stockEdit[id] = v; else if (k === "cost") costEdit[id] = v; else if (v == null) delete p[k]; else p[k] = asClone(v); });
    as.back = true; markDirty(); renderAProds(); renderACats(); asFlush(true); }
  document.addEventListener("click", function(e){ var t = e.target.closest && e.target.closest("[data-asrev]"); if (t && mode === "admin" && draft) { t.disabled = true; asRevert(t.dataset.asrev); } });
  document.addEventListener("change", function(e){ var t = e.target, r = mode === "admin" && draft && t.dataset && (t.dataset.f === "price" || t.dataset.f === "stock") && t.closest("#aProds [data-row]"); if (r) asPend(r.dataset.row); });
  // أول لمسة على السعر تحدده كله: يكتب الجديد على طول بدون مسح
  document.addEventListener("focusin", function(e){ var t = e.target; if (mode === "admin" && t.dataset && t.dataset.f === "price" && t.closest("#aProds")) setTimeout(function(){ try { if (document.activeElement === t) t.select(); } catch(x){} }, 0); });
  function asMark(id){ var r = document.querySelector('#aProds [data-row="' + id + '"]'); if (!r) return; var o = r.querySelector(".a2-chg"); if (o) o.remove(); var h = asMarkHTML(id); if (!h) return; var hd = r.querySelector(".a2-fullhead"); if (hd) hd.insertAdjacentHTML("afterend", h); else r.insertAdjacentHTML("beforeend", h); }
  function asUndo(){ var u = as.undo; if (!u || !draft) return; as.undo = null; asApply(draft, u.p); Object.assign(stockEdit, u.stock); Object.assign(costEdit, u.costs); as.back = true; as.re = true; dirty = true; asFlush(true); }
  document.addEventListener("focusout", function(e){ if (as.typed && e.target === as.typed) { as.typed = null; if (dirty) asPlan(); } });
  document.addEventListener("keydown", function(e){ if (e.key === "Enter" && as.typed && e.target === as.typed && e.target.tagName === "INPUT") e.target.blur(); });
  document.addEventListener("visibilitychange", function(){ if (dirty && mode === "admin") asFlush(true); });
  window.addEventListener("online", function(){ if (dirty && as.st === "err") { as.tries = 0; asFlush(true); } });
  function adminShell(){
    if (typeof markStaffDev === "function") markStaffDev();
    if(staffAuth && staffAuth.user.role === "cashier"){cashierShell();return;}
    if (staffAuth && staffAuth.user.role === "preparer") { preparerShell(); return; }
    if (ordersOnly()) { ordersShell(); return; }
    draft = JSON.parse(JSON.stringify(D)); dirty = false;
    var TABS = [["over","نظرة عامة","home"],["olist","الطلبات","cart"],["prep","تجهيز الطلبات","box"],["cust","استعادة الزبائن","user"],["rates","التقييمات والاقتراحات","spark"],["asked","ما كتبه الزبائن","box"],["members","المسجّلون بأرقامهم","user"],["sign","ورقة عرض للمتجر","tag"],["visits","الزوار والتحويل","user"],["feats","أداء الميزات","spark"],["otimes","أوقات الطلبات","chart"],["bulk","رسالة جماعية","user"],["stats","التحليل","chart"],["prods","المنتجات","box"],["cats","الأقسام","grid"],["kit","الوصفات والميزات","spark"],["offers","العروض","tag"],["codes","رموز الخصم","tag"],["costs","التكاليف ومستشار العروض","chart"],["layout","ترتيب الواجهة","layers"],["bans","اللافتات ومنتجات «لك»","spark"],["look","المظهر واللغة","palette"],["store","بيانات المتجر","store"],["orders","المندوب والإشعارات","truck"],["log","سجل العمليات","layers"]];
    app.innerHTML = '<div class="adm">' +
      '<aside class="adm-side"><div class="adm-brand"><img class="logo" src="' + D.imgs.logo + '" alt=""><div><b>' + esc(D.store.name) + '</b><span>لوحة الإدارة</span></div></div>' +
      '<nav class="adm-nav" aria-label="أقسام الإدارة">' + TABS.map(function(x){ return '<button type="button" data-atab="' + x[0] + '"' + (x[0] === aTab ? ' aria-current="page"' : '') + '>' + ic(x[2]) + '<span>' + x[1] + '</span>' + (x[0] === "prods" ? '<em class="n">' + draft.products.length + '</em>' : x[0] === "cats" ? '<em class="n">' + draft.cats.length + '</em>' : '') + '</button>'; }).join("") + '</nav>' +
      '<button class="adm-exit" type="button" id="toStore">' + ic("back") + '<span>عرض المتجر</span></button></aside>' +
      '<div class="adm-main"><div class="adm-top"><div class="adm-title"><h1 id="aTitle"></h1><span class="adm-state" id="aState">جميع التغييرات محفوظة</span></div><span class="status" id="aStatus" aria-live="polite"></span>' +
      '<button class="btn btn-brand" type="button" id="aSave">حفظ تغييرات المتجر</button></div><div class="adm-body">' +
      '<section class="adm-panel" data-panel="over" id="aOver"></section>' +
      '<section class="adm-panel" data-panel="stats" id="aStats"></section>' +
      '<section class="adm-panel" data-panel="visits" id="aVisits"></section>' +
      '<section class="adm-panel" data-panel="feats" id="aFeats"></section>' +
      '<section class="adm-panel" data-panel="kit" id="aKit"></section>' +
      '<section class="adm-panel" data-panel="otimes" id="aOTimes"></section>' +
      '<section class="adm-panel" data-panel="bulk" id="aBulk"></section>' +
      '<section class="adm-panel" data-panel="olist" id="aOList"></section>' +
      '<section class="adm-panel" data-panel="log" id="aLog"></section>' +
      '<section class="adm-panel" data-panel="prep" id="aPreparation"></section>' +
      '<section class="adm-panel" data-panel="cust" id="aCust"></section>' +
      '<section class="adm-panel" data-panel="rates" id="aRates"></section>' +
      '<section class="adm-panel" data-panel="asked" id="aAsked"></section>' +
      '<section class="adm-panel" data-panel="members" id="aMembers"></section>' +
      '<section class="adm-panel" data-panel="sign" id="aSign"></section>' +
      '<section class="adm-panel" data-panel="bans" id="aBans"></section>' +
      '<section class="adm-panel" data-panel="prods"><div class="card" id="openItems" hidden></div><div class="card"><div class="adm-tools"><input class="search" id="aQ" type="search" placeholder="ابحث بالاسم أو الباركود…" aria-label="البحث في المنتجات"><select id="aCat" aria-label="تصفية القسم"></select><button class="btn btn-soft" type="button" id="offProds">🔥 منتجات العروض</button><button class="btn btn-soft" type="button" data-selmode aria-pressed="false">نقل بين الأقسام</button><button class="btn btn-brand" type="button" id="addProd">+ منتج جديد</button></div><div id="aSubs" class="a2-subs" hidden></div>' +
        '<p class="hint">اضغط على اسم المنتج لفتح كل تفاصيله، أو عدّل السعر مباشرة من القائمة.</p></div><div class="card" id="aDrafts" hidden></div><div class="card" id="aImport"></div><div class="alist prods" id="aProds"></div></section>' +
      '<section class="adm-panel" data-panel="cats"><div class="card"><div class="sec-head" style="margin:0"><h2>الأقسام</h2><button class="btn btn-brand" type="button" id="addCat">+ قسم جديد</button></div><p class="hint">تُرتِّب الأسهم الأقسام في المتجر كاملًا: الدوائر، والشبكة، وصفحة الأقسام.</p><div class="alist" id="aCats"></div></div></section>' +
      '<section class="adm-panel" data-panel="offers"><div class="card" id="aOffProds"></div><div class="card" id="aPromos"></div></section>' +
      '<section class="adm-panel" data-panel="costs" id="aCosts"></section>' +
      '<section class="adm-panel" data-panel="codes" id="aCodes"></section>' +
      '<section class="adm-panel" data-panel="layout"><div class="card" id="aLayout"></div></section>' +
      '<section class="adm-panel" data-panel="look"><div class="card" id="aLook"></div></section>' +
      '<section class="adm-panel" data-panel="store"><div class="card"><h2>بيانات المتجر</h2><div class="fields">' +
          field("sName","اسم المتجر",draft.store.name) + field("sNameEn","اسم المتجر بالإنجليزية",draft.store.name_en || "") +
          field("sTag","الوصف أسفل الاسم",draft.store.tagline) + field("sTagEn","الوصف بالإنجليزية",draft.store.tagline_en || "") +
          field("sArea","منطقة التوصيل",draft.store.area) + field("sAreaEn","منطقة التوصيل بالإنجليزية",draft.store.area_en || "") +
          '<label for="sShop">موقع المتجر (إحداثيات)<input id="sShop" dir="ltr" value="' + esc(draft.store.shop ? draft.store.shop.join(", ") : "") + '" placeholder="24.8414, 46.8299"></label>' +
          field("sMaxKm","أقصى مسافة للتوصيل (كم، ٠ = بدون حد)",draft.store.maxKm || 0,"number") +
          '<p class="hint wide">وأنت داخل المتجر اضغط <button type="button" class="linkbtn" id="sShopHere">استخدم موقعي الحالي</button>. لا يُقبل الطلب من مسافة أبعد من المحددة، ويظهر للزبون أنه خارج منطقة التوصيل مع دعوته للاتصال بكم. <span id="sShopMsg"></span></p>' +
          '<div class="wide zone-ed"><b>منطقة التوصيل على الخريطة</b><p class="hint">اضغط على الخريطة لوضع نقاط تحيط بالمنطقة التي توصّلون إليها (٣ نقاط أو أكثر). اسحب النقطة لتعديلها، واضغط عليها مرتين لحذفها. عند رسم منطقة، لا يُقبل الطلب من خارجها، ولا تُحتسب المسافة بالكيلومتر.</p><div id="zoneMap" class="zone-map"></div><div class="actions"><button type="button" class="btn btn-soft sm" id="zoneUndo">إزالة آخر نقطة</button><button type="button" class="btn btn-ghost sm" id="zoneClear">مسح المنطقة</button><span class="hint" id="zoneInfo"></span></div></div>' +
          '<label class="wide">إلغاء الطلب من قِبل الزبون<select id="sCustCancel"><option value="new"' + ((draft.store.custCancel || "new") === "new" ? ' selected' : '') + '>يمكنه الإلغاء قبل أن يبدأ المندوب التجهيز</option><option value="accepted"' + (draft.store.custCancel === "accepted" ? ' selected' : '') + '>يمكنه الإلغاء حتى خروج المندوب</option><option value="off"' + (draft.store.custCancel === "off" ? ' selected' : '') + '>لا يمكنه الإلغاء من الموقع (يتصل بالمتجر)</option></select></label>' +
          field("sHours","أوقات العمل",draft.store.hours) + field("sHoursEn","أوقات العمل بالإنجليزية",draft.store.hours_en || "") +
          field("sEta","مدة التوصيل",draft.store.eta) + field("sEtaEn","مدة التوصيل بالإنجليزية",draft.store.eta_en || "") +
          field("sPhone","رقم الاتصال",draft.store.phone,"tel") + field("sWa","رقم واتساب (بالصيغة الدولية 9665…)",draft.store.wa,"tel") +
          field("sVat","الرقم الضريبي (اختياري، يظهر في إيصال المتجر)",draft.store.vat || "") +
          field("sFee","رسوم التوصيل (ريال)",draft.store.fee,"number") + field("sFree","توصيل مجاني فوق (ريال، ٠ = بدون)",draft.store.freeOver,"number") + field("sFeeWas","سعر التوصيل الذي يظهر مشطوبًا عند التوصيل المجاني (ريال، ٠ = عدم العرض)",draft.store.feeWas||0,"number") +
        '</div></div><div class="card"><h2>استقبال الطلبات</h2><div class="fields">' +
          '<label class="chk wide"><input type="checkbox" id="sClosed"' + (draft.store.closed ? ' checked' : '') + '>إيقاف طلبات التوصيل مؤقتًا (يبقى تصفح المتجر متاحًا)</label>' +
          '<label for="sOpenAt">يبدأ استقبال الطلبات الساعة<input id="sOpenAt" type="time" value="' + esc(draft.store.openAt || "") + '"></label>' +
          '<label for="sCloseAt">يتوقف استقبال الطلبات الساعة<input id="sCloseAt" type="time" value="' + esc(draft.store.closeAt || "") + '"></label>' +
          '<p class="hint wide">يُغلق الموقع والتطبيق والخادم وتُفتح تلقائيًا وفق هذه المواعيد يوميًا (بتوقيت الرياض). تركها فارغة يعني أنه مفتوح دائمًا. وإذا كان وقت الإغلاق قبل وقت الفتح (مثل ١٢ ظهرًا حتى ١ ليلًا) فذلك يعني أنه يُغلق بعد منتصف الليل.</p>' +
          field("sClosedMsg", "رسالة للزبائن عند الإغلاق", draft.store.closedMsg || "") + field("sMin", "الحد الأدنى لمبلغ الطلب (ريال، ٠ = بدون)", draft.store.minOrder || 0, "number") +
          '<label for="sKeep">مدة حفظ تفاصيل الطلبات المنتهية<select id="sKeep">' + [[30,"شهر"],[90,"٣ أشهر"],[180,"٦ أشهر"],[365,"سنة"],[730,"سنتان"]].map(function(x){ return '<option value="' + x[0] + '"' + ((draft.store.keepDays || 90) === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join("") + '</select></label>' +
        '</div><p class="hint">تُحفظ أرقام التحليل (المبيعات والمنتجات والزبائن) دائمًا، بينما يُحذف بعد هذه المدة تفصيل الطلب نفسه (الجوال والعنوان) حفاظًا على خصوصية الزبائن.</p></div>' +
        (apiUrl() && !staffAuth ? '<div class="card"><h2>إشعارات تطبيق آيفون</h2><p class="hint">ارفع ملف مفتاح آبل (ينتهي بـ .p8) وأدخل Key ID. يُحفظ في الخادم بسرية ولا يظهر لأحد، وبعد ذلك تصل إشعارات حالة الطلب لزبائن التطبيق.</p><div class="fields">' +
          '<label class="wide">ملف المفتاح (.p8)<input id="apnsFile" type="file" accept=".p8,text/plain,application/octet-stream,application/pkcs8"></label>' +
          '<label class="wide" for="apnsKid">Key ID<input id="apnsKid" type="text" maxlength="10" autocomplete="off" autocapitalize="characters" dir="ltr" placeholder="مثل RG7L4HY9H8"></label>' +
          '</div><div class="actions"><button class="btn btn-teal" type="button" id="apnsSave">احفظ المفتاح</button><button class="btn btn-soft" type="button" id="apnsTest">جرّب إشعارًا</button></div><p class="status" id="apnsMsg" aria-live="polite"></p></div>' : '') +
        '<div class="card"><h2>نسخة احتياطية</h2><p class="hint">نزّل نسخة من بياناتك على جهازك، ويُفضّل ذلك مرة كل شهر.</p><div class="actions">' +
          '<button class="btn btn-soft" type="button" id="bkData">المنتجات والأسعار والصور</button>' + (apiUrl() ? '<button class="btn btn-soft" type="button" id="bkOrders">الطلبات (Excel)</button><button class="btn btn-soft" type="button" id="bkStats">التحليل لسنة (Excel)</button>' : '') +
          '<label class="btn btn-ghost" for="bkRestore">استعادة نسخة</label><input id="bkRestore" type="file" accept="application/json,.json" hidden></div><p class="status" id="bkMsg" aria-live="polite"></p></div>' +
        '<div class="card"><h2>الأرقام السرية</h2><div class="fields">' +
          '<label for="sPin">رمز سري جديد للإدارة (اتركه فارغًا إذا لم ترغب في تغييره)<input id="sPin" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password"></label>' +
          (apiUrl() ? '<p class="hint">أصبحت أرقام المندوبين وأمناء الصندوق في «المندوب والإشعارات» ← «الموظفون»: لكل منهم رقمه الخاص.</p>' : '') +
        '</div></div></section>' +
      '<section class="adm-panel" data-panel="orders">' + '' + '<div class="card" id="apkCard"><h2>تطبيق المندوب (أندرويد)</h2><p class="hint">يصل المندوب إشعار صوتي لكل طلب جديد حتى والشاشة مغلقة، ويرسل موقعه للزبون أثناء التوصيل. نزّله على جوال المندوب، وبعد فتحه يسجّل الدخول برقمه السري مرة واحدة.</p><div class="actions"><a class="btn btn-brand" href="driver-app.apk" download>نزّل التطبيق (APK)</a><button class="btn btn-soft" type="button" id="apkCopy">انسخ الرابط</button></div><p class="hint">في المرة الأولى سيطلب الجوال السماح بالتثبيت من هذا المصدر؛ اضغط «سماح»، ثم وافق على أذونات الموقع والإشعارات والعمل في الخلفية عند طلب التطبيق ذلك.</p><p class="status" id="apkMsg" aria-live="polite"></p></div>' + (apiUrl() ? '<div class="card" id="cashCard"></div><div class="card" id="pushCard"></div><div class="card" id="tgCard"></div>' : '') + (GH && !apiUrl() ? '<div class="card" id="ghCard"></div>' : '') + (!apiUrl() && !GH ? '<div class="card"><p class="hint">تعمل الطلبات من نسخة الموقع على GitHub.</p></div>' : '') + '</section>' +
      '</div></div></div>' +
      '<div class="sheet" id="pickSheet" hidden><div class="panel" role="dialog" aria-modal="true" aria-labelledby="pickTitle">' +
        '<div class="panel-head"><h2 id="pickTitle">اختر صورة</h2><button class="btn btn-ghost" id="pickClose" type="button">إغلاق</button></div>' +
        '<div class="upload"><label class="btn btn-brand" for="pickFile" style="display:inline-flex">ارفع صورة من جهازك</label><input id="pickFile" type="file" accept="image/*" hidden><span class="hint">تُصغّر تلقائيًا ليبقى الموقع سريعًا</span></div>' +
        '<div class="picker" id="pickGrid"></div></div></div>' +
      '<div class="sheet" id="ppSheet" hidden><div class="panel" role="dialog" aria-modal="true" aria-labelledby="ppTitle">' +
        '<div class="panel-head"><h2 id="ppTitle">اختر المنتجات</h2><button class="btn btn-brand" id="ppDone" type="button">تم</button></div>' +
        '<p class="hint" id="ppHint"></p><div class="pp-sel" id="ppSel"></div>' +
        '<input class="search" id="ppQ" type="search" placeholder="ابحث عن منتج…" aria-label="بحث"><div class="pick pp-grid" id="ppGrid"></div></div></div>';
    var bind = { sName:"name", sTag:"tagline", sPhone:"phone", sWa:"wa", sArea:"area", sHours:"hours", sEta:"eta", sFee:"fee", sFree:"freeOver", sFeeWas:"feeWas", sNameEn:"name_en", sTagEn:"tagline_en", sAreaEn:"area_en", sHoursEn:"hours_en", sEtaEn:"eta_en", sVat:"vat" };
    $("sClosed").addEventListener("change", function(){ if (this.checked) draft.store.closed = true; else delete draft.store.closed; markDirty(); });
    ["sOpenAt", "sCloseAt"].forEach(function(id){ $(id).addEventListener("change", function(){ var k = id === "sOpenAt" ? "openAt" : "closeAt"; if (this.value) draft.store[k] = this.value; else delete draft.store[k]; markDirty(); }); });
    $("sClosedMsg").addEventListener("input", function(){ if (this.value.trim()) draft.store.closedMsg = this.value; else delete draft.store.closedMsg; markDirty(); });
    $("sShop").addEventListener("input", function(){ var m = /(-?\d{1,2}\.\d+)\s*[,،]\s*(-?\d{1,3}\.\d+)/.exec(this.value); if (m) draft.store.shop = [Number(m[1]), Number(m[2])]; else delete draft.store.shop; markDirty(); });
    $("sCustCancel").addEventListener("change", function(){ if (this.value === "new") delete draft.store.custCancel; else draft.store.custCancel = this.value; markDirty(); });
    $("sMaxKm").addEventListener("input", function(){ var v = Number(this.value || 0); if (v > 0) draft.store.maxKm = v; else delete draft.store.maxKm; markDirty(); });
    $("sShopHere").addEventListener("click", function(){ var m = $("sShopMsg"); if (!navigator.geolocation) { m.textContent = "الجهاز لا يدعم تحديد الموقع."; return; } m.textContent = "جارٍ تحديد الموقع…";
      navigator.geolocation.getCurrentPosition(function(p){ var la = Math.round(p.coords.latitude * 1e5) / 1e5, lo = Math.round(p.coords.longitude * 1e5) / 1e5; draft.store.shop = [la, lo]; $("sShop").value = la + ", " + lo; m.textContent = "تم."; markDirty(); }, function(){ m.textContent = "تعذر تحديد موقعك. اسمح للمتصفح بالوصول إلى الموقع."; }, { enableHighAccuracy: true, timeout: 15000 }); });
    $("sMin").addEventListener("input", function(){ var v = Number(this.value || 0); if (v > 0) draft.store.minOrder = v; else delete draft.store.minOrder; markDirty(); });
    $("sKeep").addEventListener("change", function(){ draft.store.keepDays = Number(this.value); markDirty(); });
    $("bkData").addEventListener("click", function(){ var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(draft || D)], { type: "application/json" })); a.download = "متاجر-أحد-نسخة-" + new Date().toISOString().slice(0, 10) + ".json"; document.body.appendChild(a); a.click(); setTimeout(function(){ a.remove(); }, 500); });
    if ($("bkOrders")) $("bkOrders").addEventListener("click", function(){ var m = $("bkMsg"), all = []; m.className = "status"; m.textContent = "جارٍ التجهيز…";
      var page = function(before){ api("/admin/orders", { pin: adminPin, limit: 500, before: before }).then(function(j){
        if (!j.ok) { m.className = "status err"; m.textContent = "تعذر جلب الطلبات (" + (j.code || "?") + ")."; return; }
        all = all.concat(j.orders); m.textContent = "جارٍ التجهيز… " + all.length + " طلب";
        if (j.more && all.length < 100000) page(j.orders[j.orders.length - 1].no); else { exportOrders(all); m.textContent = "تم: " + all.length + " طلب."; } }); };
      page(); });
    if ($("bkStats")) $("bkStats").addEventListener("click", function(){ var m = $("bkMsg"); m.className = "status"; m.textContent = "جارٍ التجهيز…"; api("/admin/stats", { pin: adminPin, days: 365 }).then(function(j){ if (!j.ok) { m.className = "status err"; m.textContent = "تعذر جلب التحليل (" + (j.code || "?") + ")."; return; } exportStats(j); m.textContent = "تم."; }); });
    $("bkRestore").addEventListener("change", function(){ var file = this.files && this.files[0], m = $("bkMsg"); this.value = ""; if (!file) return;
      var r = new FileReader(); r.onload = function(){ var o; try { o = JSON.parse(r.result); } catch(e){}
        if (!o || !o.store || !Array.isArray(o.products) || !Array.isArray(o.cats) || !o.imgs) { m.className = "status err"; m.textContent = "هذا الملف ليس نسخة احتياطية من المتجر."; return; }
        applyData(o); adminShell(); as.hold = "restore"; markDirty(); showTab("store"); var m2 = $("bkMsg"); m2.className = "status"; m2.textContent = "فُتحت النسخة (" + o.products.length + " منتج). اضغط «انشرها في الموقع» لتطبيقها على المتجر."; }; r.readAsText(file); });
    apnsStatus();
    Object.keys(bind).forEach(function(id){ $(id).addEventListener("input", function(){ var k = bind[id]; draft.store[k] = (k === "fee" || k === "freeOver" || k === "feeWas") ? Number(this.value || 0) : this.value; markDirty(); }); });
    showTab(aTab);
    $("toStore").addEventListener("click", function(){ var b = this; if (b.disabled) return; b.disabled = true; asFlush(true).then(function(){ b.disabled = false; if (dirty && !window.confirm("لديك تغييرات غير محفوظة. هل تريد عرض المتجر وتركها؟")) return; go("store"); }); });
    $("aSave").addEventListener("click", publish);
    $("addCat").addEventListener("click", function(){ draft.cats.push({ id: uid("c"), name: "قسم جديد", img: "" }); markDirty(); renderACats(); renderAFilter(); });
    $("addProd").addEventListener("click", function(){
      var cat = aFilter.cat !== "all" ? aFilter.cat : (draft.cats[0] && draft.cats[0].id);
      draft.products.unshift({ id: uid("p"), name: "منتج جديد", unit: "حبة", price: 0, cat: cat, img: "", stock: true });
      aFilter.q = ""; $("aQ").value = ""; aFilter.open = draft.products[0].id; markDirty(); showTab("prods"); renderAProds();
      var first = document.querySelector("#aProds input"); if (first) { first.focus(); first.select(); }
    });
    $("aQ").value = aFilter.q || "";
    $("aQ").addEventListener("input", function(){ aFilter.q = this.value.trim(); aFilter.show = 0; renderAProds(); });
    $("aCat").addEventListener("change", function(){ aFilter.cat = this.value; aFilter.sub = ""; aFilter.show = 0; renderAProds(); });
    $("offProds").addEventListener("click", function(){ aFilter.cat = aFilter.cat === "__offers" ? "all" : "__offers"; aFilter.q = ""; $("aQ").value = ""; aFilter.show = 0; renderAFilter(); renderAProds(); });
    renderImport();
    $("pickClose").addEventListener("click", function(){ $("pickSheet").hidden = true; });
    $("pickSheet").addEventListener("click", function(e){ if (e.target === this) this.hidden = true; });
    $("pickFile").addEventListener("change", onUpload);
    $("ppDone").addEventListener("click", ppClose);
    $("ppSheet").addEventListener("click", function(e){ if (e.target === this) ppClose(); });
    $("ppQ").addEventListener("input", ppRender);
    stockEdit = {}; costEdit = {}; loadAdminStock();
    newPin = ""; newDPin = ""; $("sPin").addEventListener("input", function(){ newPin = this.value.trim(); if (newPin) markDirty(); else asPlan(); });
    if ($("sDPin")) $("sDPin").addEventListener("input", function(){ newDPin = this.value.trim(); if (newDPin) markDirty(); else asPlan(); });
    if (GH && !apiUrl()) renderGh();
    if (apiUrl()) renderTg();
    if (apiUrl()) renderPush();
    renderPromos(); renderOffProds(); renderLayout(); renderBans(); renderLook(); renderACats(); renderAFilter(); renderAProds(); renderOver();
    adminExtras();
  }
  var admStack = [], admBack = false;
  function admPush(){ try { history.pushState({ ohodAdm: 1 }, ""); } catch(e){} }
  window.addEventListener("popstate", function(){
    if (mode !== "admin" || !fullAdminRoot()) return;
    var sh = Array.prototype.slice.call(document.querySelectorAll(".sheet")).filter(function(x){ return !x.hidden && x.getClientRects().length; }).pop();
    if (sh) { var c = sh.querySelector("[data-oclose],[data-x],.panel-head button"); if (c) c.click(); else sh.remove(); admPush(); return; }
    if (fullAdminRoot().classList.contains("admin-menu-open")) { toggleAdminMenu(false); admPush(); return; }
    if (admStack.length > 1) { admStack.pop(); admPush(); admBack = true; showTab(admStack[admStack.length - 1]); admBack = false; return; }
    if ($("toStore")) $("toStore").click();
  });
  function showTab(id){
    if (id === "offers") setTimeout(renderOffProds, 0);
    if(staffAuth && staffAuth.user.role==='cashier' && ['pos','settlement'].indexOf(id)<0)return;
    if (staffAuth && staffAuth.user.role === "preparer" && id !== "prep") return;
    if (supervisorOnly() && SUP_TABS.indexOf(id) < 0) id = "olist";
    if (ordersOnly() && ["olist", "alerts"].indexOf(id) < 0) return;
    if ((id === "staff" || id === "costs") && staffAuth) return;
    if (id === "pos" && !(staffAuth && staffAuth.user.role === "cashier")) return;
    if (id === "prep" && !canPrep()) return;
    aTab = id;
    if (fullAdminRoot() && !admBack && admStack[admStack.length - 1] !== id) { if (!admStack.length) admPush(); admStack.push(id); if (admStack.length > 30) admStack.splice(1, 1); }
    if(fullAdminRoot()){if($("adminSectionSearch")?.value){$("adminSectionSearch").value="";$("adminSectionSearch").oninput();}if(adminNavMedia?.matches&&fullAdminRoot().classList.contains("admin-menu-open"))toggleAdminMenu(false);}
    Array.prototype.forEach.call(document.querySelectorAll(".adm-panel"), function(p){ p.hidden = p.dataset.panel !== id; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-atab]"), function(b){ if (b.dataset.atab === id) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if ($("aTitle")) $("aTitle").textContent = TAB_TITLE[id] || "";
    syncAdminChrome(); a2Sync();
    if(fullAdminRoot()&&!dirty&&$('aStatus')&&!$('aStatus').classList.contains('err'))$('aStatus').textContent='';
    if(id === "store"){renderAdminPOSSettings();initZoneEditor();}
    if(id === "costs")renderCosts();
    if(id === "codes")renderCodes();
    if(id === "pos")renderPOS();
    if (id === "prep") { renderPreparation(true); clearInterval(prepTimer); prepTimer = setInterval(function(){ if (mode === "admin" && aTab === "prep" && !document.hidden) renderPreparation(); }, 10000); }
    if (id === "settlement") renderSettlement();
    if (id === "wallets") renderWalletAdmin();
    if (id === "staff") renderStaffAccounts();
    if (id === "alerts") loadOrderAlerts();
    if (id === "over") renderOver();
    if (id === "stats") renderStats();
    if (id === "visits") renderVisits();
    if (id === "feats") renderFeats();
    if (id === "kit") renderKit();
    if (id === "otimes") renderOTimes();
    if (id === "bulk") renderBulk();
    if (id === "olist") { if (!staffCache && apiUrl()) loadStaff(function(){ if (aTab === "olist") renderOList(); }); renderOList(); }
    if (id === "log") renderLog();
    if (id === "cust") renderWinback();
    if (id === "rates") renderRatings(true);
    if (id === "members") { mb.data = null; mb.open = ""; renderMembers(); }
    if (id === "asked") { ak.data = null; renderAsked(); }
    if (id === "sign") renderSign();
    if (id === "orders") renderStaff();
    if (id === "bans") renderBans();
    if (id === "prods") loadOpenItems();
    window.scrollTo(0, 0);
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t = e.target.closest("[data-atab],[data-apage]"); if (t) { showTab(t.dataset.atab || t.dataset.apage); return; }
    t = e.target.closest("[data-theme-pick]"); if (t) { draft.store.theme = t.dataset.themePick; applyTheme(draft.store.theme); markDirty(); renderLook(); return; }
    t = e.target.closest("[data-lang-def]"); if (t) { draft.store.lang = t.dataset.langDef; markDirty(); renderLook(); return; }
  });
  function renderLook(){
    var box = $("aLook"); if (!box) return;
    var cur = draft.store.theme || "kiu", lang = draft.store.lang || "ar";
    box.innerHTML = '<h2>ألوان المتجر</h2><p class="hint">اختر لوحة الألوان، وستراها على هذه الصفحة فورًا، وتنطبق على الزبائن خلال دقيقة.</p>' +
      '<div class="themes">' + Object.keys(THEMES).map(function(id){ var th = THEMES[id];
        return '<button type="button" class="theme' + (id === cur ? ' on' : '') + '" data-theme-pick="' + id + '" aria-pressed="' + (id === cur) + '"><span class="sw" style="background:' + th.v["--sky"] + '"><i style="background:' + th.v["--teal"] + '"></i><i style="background:' + th.v["--orange"] + '"></i><i style="background:' + th.v["--ink"] + '"></i></span><b>' + th.ar + '</b>' + (id === cur ? '<em>المختار</em>' : '') + '</button>'; }).join("") + '</div>' +
      '<h2 style="margin-top:8px">لغة المتجر الافتراضية</h2><p class="hint">اللغة التي يُفتح بها المتجر في المرة الأولى. ويمكن للزبون تغييرها من زر EN / ع أعلاه.</p>' +
      '<div class="pays" style="max-width:420px"><button type="button" data-lang-def="ar" aria-pressed="' + (lang === "ar") + '">العربية</button><button type="button" data-lang-def="en" aria-pressed="' + (lang === "en") + '">English</button></div>' +
      '<p class="hint">تُدخل الأسماء الإنجليزية للمنتجات والأقسام في «المنتجات» و«الأقسام». ويظهر المنتج الذي ليس له اسم إنجليزي بالعربية.</p>' + appLookHTML();
    box.oninput = box.onchange = appLookInput;
    box.onclick = function(e){ var t = e.target.closest("[data-appset]"); if (!t) return; var A = appLook(); var k = t.dataset.appset, v = t.dataset.v;
      if (v === "") delete A[k]; else A[k] = /^\d+$/.test(v) ? Number(v) : v; markDirty(); renderLook(); };
  }
  // «شكل تطبيق الآيفون»: يتحفظ في store.app، والتطبيق يقراه أول ما ينفتح (بدون تحديث للتطبيق)
  var APP_TABS = [["home","الرئيسية",["house.fill","house","storefront.fill","basket.fill"]],["categories","الأقسام",["square.grid.2x2.fill","list.bullet","circle.grid.3x3.fill","rectangle.grid.2x2.fill"]],
    ["offers","العروض",["tag.fill","percent","flame.fill","gift.fill","star.fill"]],["cart","السلة",["bag.fill","cart.fill","basket.fill","handbag.fill"]],["account","حسابي",["person.fill","person.crop.circle.fill","person.circle","house.circle.fill"]]];
  var APP_TAB_ICONS = { "house.fill":"🏠", "house":"⌂", "storefront.fill":"🏪", "basket.fill":"🧺", "square.grid.2x2.fill":"▦", "list.bullet":"☰", "circle.grid.3x3.fill":"⠿", "rectangle.grid.2x2.fill":"▤",
    "tag.fill":"🏷️", "percent":"٪", "flame.fill":"🔥", "gift.fill":"🎁", "star.fill":"⭐", "bag.fill":"👜", "cart.fill":"🛒", "handbag.fill":"👛", "person.fill":"👤", "person.crop.circle.fill":"🧑", "person.circle":"◯", "house.circle.fill":"🏡" };
  function appLook(){ draft.store.app = draft.store.app || {}; return draft.store.app; }
  function appLookHTML(){
    var A = draft.store.app || {}, pct = function(k){ return Math.round((Number(A[k]) || 1) * 100); };
    var slider = function(k, label, lo, hi){ return '<label class="fld" style="display:grid;gap:4px;margin:10px 0"><span><b>' + label + '</b> <em data-applbl="' + k + '">' + pct(k) + '٪</em></span><input type="range" min="' + lo + '" max="' + hi + '" step="5" value="' + pct(k) + '" data-appk="' + k + '"></label>'; };
    var color = function(k, label, def){ return '<label class="fld" style="display:flex;align-items:center;gap:10px;margin:8px 0"><input type="color" value="' + esc(A[k] || def) + '" data-appk="' + k + '" style="width:48px;height:36px;border:0;background:none"><b>' + label + '</b>' + (A[k] ? '<button type="button" class="btn btn-ghost" data-appset="' + k + '" data-v="">استعادة الافتراضي</button>' : '<span class="hint" style="margin:0">الافتراضي</span>') + '</label>'; };
    var seg = function(k, opts, cur){ return '<div class="pays" style="max-width:420px;margin:6px 0 12px">' + opts.map(function(o){ return '<button type="button" data-appset="' + k + '" data-v="' + o[0] + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + o[1] + '</button>'; }).join("") + '</div>'; };
    var check = function(k, label){ return '<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-appk="' + k + '"' + (A[k] === false ? '' : ' checked') + '>' + label + '</label>'; };
    var icons = A.catIcons || {}, tabs = A.tabIcons || {};
    return '<h2 style="margin-top:18px">مظهر تطبيق آيفون</h2><p class="hint">تعدّل هنا ويُحفظ تلقائيًا، ويتغيّر التطبيق لدى الزبائن فور فتحه، دون الحاجة إلى تحديث التطبيق.</p>' +
      '<h3>أحجام الخط</h3>' + slider("textScale", "جميع النصوص", 80, 130) + slider("priceScale", "الأسعار", 80, 140) + slider("bannerScale", "خط اللافتات", 75, 140) +
      '<h3>الألوان</h3>' + color("brand", "اللون الأساسي (الأزرار والترويسة)", "#0E8A6A") + color("accent", "لون العروض والخصومات", "#EE7417") +
      '<h3>ترويسة الصفحة الرئيسية</h3>' + seg("header", [["dark","أخضر داكن"],["light","فاتح"]], A.header || "dark") +
      '<h3>المنتجات في الصف</h3>' + seg("columns", [[3,"٣ منتجات"],[2,"منتجان (أكبر)"]], A.columns || 3) +
      '<h3>زر الإضافة إلى السلة</h3><p class="hint">يكبر حجمه ويصغر تبعًا لحجم «جميع النصوص» أعلاه، ليبقى متناسقًا مع المنتج والسعر.</p>' + seg("addStyle", [["filled","أخضر ممتلئ"],["outline","أبيض بإطار"]], A.addStyle || "filled") +
      '<h3>حواف البطاقات</h3>' + seg("radius", [["round","دائرية"],["soft","خفيفة"],["square","شبه مربعة"]], A.radius || "round") +
      '<h3>خلفية الصفحات</h3>' + seg("background", [["white","أبيض"],["gray","رمادي فاتح"]], A.background || "white") +
      check("showCatChip", "اسم القسم على بطاقة المنتج") +
      '<h3>الرئيسية</h3>' + check("showChips", "أزرار الأقسام أسفل اللافتات") + check("showFeatured", "«مختارات لك» (عند إغلاقها تظهر العروض بدلًا منها)") +
      weighHTML() +
      '<h3>أيقونة كل قسم</h3><p class="hint">أدخل رمزًا تعبيريًا (مثل 🥛 أو 🍫). تركه فارغًا يعرض الأيقونة الافتراضية.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">' +
        draft.cats.map(function(c){ return '<label style="display:flex;gap:6px;align-items:center"><input data-appcat="' + esc(c.id) + '" value="' + esc(icons[c.id] || "") + '" maxlength="4" style="width:52px;text-align:center;font-size:20px">' + esc(c.name) + '</label>'; }).join("") + '</div>' +
      '<h3>أيقونات الشريط السفلي</h3>' + APP_TABS.map(function(t){ var cur = tabs[t[0]] || t[2][0];
        return '<div style="margin:6px 0"><b>' + t[1] + '</b><div class="pays" style="max-width:520px;margin-top:4px">' + t[2].map(function(n){ return '<button type="button" data-apptab="' + t[0] + '" data-v="' + n + '" aria-pressed="' + (cur === n) + '" style="font-size:20px">' + (APP_TAB_ICONS[n] || n) + '</button>'; }).join("") + '</div></div>'; }).join("");
  }
  // شاشة الوزن (الخضار والفواكه) في التطبيق: store.app.weigh = {style, sizes, money, step, input}
  var WEIGH_STYLES = [["ruler","مسطرة قابلة للسحب (المعتمدة)"],["chips","شرائح + عدّاد"],["money","بالوزن أو بالمبلغ"],["wheel","عجلة اختيار"]];
  function weighCfg(){ var A = appLook(); A.weigh = A.weigh || {}; return A.weigh; }
  function weighHTML(){
    var W = (draft.store.app || {}).weigh || {}, st = W.style || "ruler", step = W.step || 250;
    var b = function(k, v, cur, l){ return '<button type="button" data-wset="' + k + '" data-v="' + v + '" aria-pressed="' + (String(cur) === String(v)) + '">' + l + '</button>'; };
    return '<h3>شاشة الوزن (الخضار والفواكه)</h3><p class="hint">نمط اختيار الوزن في تطبيق آيفون (من الإصدار 1.3)، ويتغيّر لدى الزبائن دون تحديث. يستخدم الموقع المسطرة، وتنطبق الخطوة أدناه على الموقع والتطبيق.</p>' +
      '<div class="pays" style="max-width:560px;margin:6px 0 12px;flex-wrap:wrap">' + WEIGH_STYLES.map(function(o){ return b("style", o[0], st, o[1]); }).join("") + '</div>' +
      '<label class="fld" style="display:grid;gap:4px;margin:8px 0;max-width:420px"><b>الأحجام الجاهزة (بالغرام، مفصولة بفاصلة)</b><input data-wk="sizes" dir="ltr" value="' + esc((W.sizes || [250,500,1000,1500,2000]).join(", ")) + '"></label>' +
      '<label class="fld" style="display:grid;gap:4px;margin:8px 0;max-width:420px"><b>المبالغ الجاهزة (بالريال، لنمط «بالوزن أو بالمبلغ»)</b><input data-wk="money" dir="ltr" value="' + esc((W.money || [5,10,15,20]).join(", ")) + '"></label>' +
      '<div style="margin:8px 0"><b>كل ضغطة + أو − تزيد بمقدار</b><div class="pays" style="max-width:420px;margin-top:4px">' + [[100,"١٠٠ غرام"],[250,"ربع كيلو"],[500,"نصف كيلو"]].map(function(o){ return b("step", o[0], step, o[1]); }).join("") + '</div></div>' +
      '<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-wk="input"' + (W.input === false ? '' : ' checked') + '>رابط «وزن أو مبلغ آخر» (يدخل الزبون الوزن أو المبلغ بنفسه)</label>';
  }
  document.addEventListener("click", function(e){ var t = e.target.closest("[data-wset]"); if (!t || !draft) return; var W = weighCfg(), k = t.dataset.wset, v = t.dataset.v;
    W[k] = /^\d+$/.test(v) ? Number(v) : v; markDirty(); renderLook(); });
  document.addEventListener("change", function(e){ var t = e.target; if (!t.dataset || !t.dataset.wk || !draft) return; var W = weighCfg(), k = t.dataset.wk;
    if (k === "input") { if (t.checked) delete W.input; else W.input = false; markDirty(); return; }
    var lo = k === "sizes" ? 100 : 0.5, hi = k === "sizes" ? 50000 : 1000;
    var l = String(t.value).replace(/[٠-٩]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/٫/g, ".").split(/[^\d.]+/).map(Number).filter(function(n){ return n >= lo && n <= hi; }).slice(0, 8);
    if (l.length) W[k] = l; else delete W[k];
    t.value = (W[k] || (k === "sizes" ? [250,500,1000,1500,2000] : [5,10,15,20])).join(", "); markDirty(); });
  function appLookInput(e){
    var t = e.target, A = appLook();
    if (t.dataset.appk) {
      var k = t.dataset.appk;
      if (t.type === "range") { A[k] = Number(t.value) / 100; var l = document.querySelector('[data-applbl="' + k + '"]'); if (l) l.textContent = t.value + "٪"; }
      else if (t.type === "color") A[k] = t.value;
      else if (t.type === "checkbox") A[k] = t.checked;
      markDirty(); if (e.type === "change" && t.type === "color") renderLook(); return;
    }
    if (t.dataset.appcat != null) { A.catIcons = A.catIcons || {}; var v = t.value.trim(); if (v) A.catIcons[t.dataset.appcat] = v; else delete A.catIcons[t.dataset.appcat]; markDirty(); }
  }
  document.addEventListener("click", function(e){ var t = e.target.closest("[data-apptab]"); if (!t || !draft) return; var A = appLook(); A.tabIcons = A.tabIcons || {}; A.tabIcons[t.dataset.apptab] = t.dataset.v; markDirty(); renderLook(); });
  var overCache = null;
  function renderOver(){
    var box = $("aOver"); if (!box || !draft || ordersOnly()) return;
    var ps = draft.products, out = ps.filter(function(p){ return !p.stock; }).length, sale = ps.filter(function(p){ return p.old && p.old > p.price; }).length;
    var noEn = ps.filter(function(p){ return !p.name_en; }).length;
    var stat = function(n, l, tab){ return '<button type="button" class="stat" data-atab="' + tab + '"><b>' + n + '</b><span>' + l + '</span></button>'; };
    box.innerHTML = staffBox() + (apiUrl() ? '<div class="card today" id="aToday"><p class="hint">جارٍ تحميل أرقام اليوم…</p></div><div class="card tips" id="aTips"></div>' : '') + '<div class="stats">' + stat(ps.length, "منتج", "prods") + stat(draft.cats.length, "قسم", "cats") + stat(sale, "منتج عليه خصم", "prods") + stat(out, "منتج نفد مخزونه", "prods") + '</div>' +
      (apiUrl() ? '<div class="card" id="aDrvLoc"><div class="sec-head" style="margin:0"><h2>مواقع المندوبين الآن</h2><button class="btn btn-soft" type="button" id="aDrvRe">تحديث</button></div><p class="hint" id="aDrvTxt">جارٍ التحميل…</p><div class="adm-dmap" id="aDrvMap" hidden></div></div>' : '') +
      (apiUrl() ? '<div class="card"><div class="sec-head" style="margin:0"><h2>آخر الطلبات</h2></div><div id="aOrders" class="hint">جارٍ التحميل…</div></div>' : '') +
      '<div class="card openbox' + (draft.store.closed ? ' closed' : '') + '"><span class="ic">' + ic(draft.store.closed ? "lock" : "unlock") + '</span><span class="t"><b>' + (draft.store.closed ? 'استقبال طلبات التوصيل متوقف' : 'طلبات التوصيل مفتوحة') + '</b><span>' + (draft.store.minOrder ? 'الحد الأدنى للطلب ' + num(draft.store.minOrder) + ' ر.س' : 'بدون حد أدنى للطلب') + '</span></span><button class="btn ' + (draft.store.closed ? 'btn-brand' : 'btn-ghost') + '" type="button" id="aToggleOpen">' + (draft.store.closed ? 'افتح استقبال الطلبات' : 'أوقف الطلبات مؤقتًا') + '</button></div>' +
      '<div class="card"><h2>اختصارات</h2><div class="quick">' +
        '<button type="button" class="btn btn-brand" data-onew>+ طلب عبر الهاتف أو واتساب</button>' + '<button type="button" class="btn btn-ghost" data-atab="prods">تعديل الأسعار</button><button type="button" class="btn btn-ghost" data-atab="offers">عرض اليوم والعروض</button>' +
        '<button type="button" class="btn btn-ghost" data-atab="layout">ترتيب الصفحة الرئيسية</button><button type="button" class="btn btn-ghost" data-atab="look">الألوان واللغة</button></div>' +
        lowHTML() + (noEn ? '<p class="hint">يوجد ' + noEn + ' منتج بدون اسم إنجليزي، وستظهر بالعربية في النسخة الإنجليزية.</p>' : '') + '</div>';
    simplifyOverview(); a2Over();
    if (apiUrl()) { loadToday(); loadDrvLoc(); $("aDrvRe").addEventListener("click", function(){ loadDrvLoc(true); }); }
    $("aToggleOpen").disabled=!catalogSaveAvailable();
    if (supervisorOnly()) { var tgl = $("aToggleOpen"); if (tgl) tgl.style.display = "none"; }
    $("aToggleOpen").addEventListener("click", function(){ if(!catalogSaveAvailable()){sToast("يتطلب تغيير استقبال الطلبات تحديث الخدمة أولًا");return;}if(asHold()){sToast("أكمل الحفظ بالأسفل أولًا");return;}if (!draft.store.closed) { stopSheet(); return; } delete draft.store.closed; delete draft.store.closedMsg; if ($("sClosedMsg")) $("sClosedMsg").value = ""; if ($("sClosed")) $("sClosed").checked = !!draft.store.closed; markDirty(); renderOver(); publish(); });
    if (apiUrl()) overApi("/driver/orders", { pin: adminPin }).then(function(j){
      var el = $("aOrders"); if (!el) return;
      if (!j.ok) { el.textContent = j.code === "config" ? "قاعدة بيانات الطلبات غير مربوطة بعد (الدليل، القسم ٧)." : "تعذر جلب الطلبات."; return; }
      var day = new Date(); day.setHours(0,0,0,0);
      var today = j.orders.filter(function(o){ return o.created >= day.getTime(); }), sum = today.reduce(function(s, o){ return o.status === "canceled" ? s : s + o.total; }, 0);
      var lbl = { "new": "جديد", accepted: "استلمه المندوب", onway: "في الطريق", delivered: "تم التوصيل", canceled: "ملغي" };
      el.className = "";
      el.innerHTML = '<div class="admin-order-summary"><span><b>' + today.length + '</b> طلب اليوم</span><span><b' + (num(sum).length > 6 ? ' class="lg"' : '') + '>' + num(sum) + '</b> ر.س مبيعات</span><span><b>' + j.orders.filter(function(o){ return o.status === "new"; }).length + '</b> طلب جديد</span></div>' +
        (j.orders.length ? '<div class="olist">' + j.orders.slice(0, 6).map(function(o){ return '<button type="button" class="orow" data-over-order="'+esc(o.no)+'"><b dir="ltr">' + esc(o.no) + '</b><span>' + esc(o.phone) + '</span><span>' + num(o.total) + ' ر.س</span><span class="spill ' + o.status + '">' + lbl[o.status] + '</span></button>'; }).join("") + '</div>' : '<p class="hint">لا توجد طلبات حتى الآن.</p>');
      el.querySelectorAll('[data-over-order]').forEach(function(b){b.onclick=function(){oState.q=b.dataset.overOrder;oState.f='all';oState.range=0;showTab('olist');};});
    });
  }
  var overMemo = {};
  function overApi(path, body, ttl){ var m = overMemo[path], now = Date.now(); if (m && m.pin === adminPin && now - m.at < (ttl || 4000)) return m.p; var p = api(path, body); overMemo[path] = { at: now, p: p, pin: adminPin }; return p; }
  // إيقاف الطلبات: الموظف يشوف ويختار الرسالة اللي بتطلع للزبون (كانت تطلع آخر رسالة قديمة محفوظة)، وتنمسح لما يفتح الاستقبال
  var STOP_MSG = ["المحل مقفل الحين، ونرجع نستقبل طلباتكم قريب.", "عندنا ضغط طلبات، نرجع نستقبل بعد شوي.", "اليوم مقفلين، ونرجع نستقبل طلباتكم بكرة."];
  function stopSheet(){
    var old = $("stopSheet"); if (old) old.remove(); var w = document.createElement("div");
    w.innerHTML = '<div class="sheet" id="stopSheet"><div class="panel" role="dialog" aria-modal="true" aria-labelledby="stopT"><div class="panel-head"><h2 id="stopT">إيقاف استقبال الطلبات</h2><button class="btn btn-ghost" type="button" data-x>إغلاق</button></div>' +
      '<p class="hint">لن يستطيع الزبائن إرسال طلبات جديدة حتى تفتح الاستقبال. وتستمر الطلبات الحالية.</p><label style="display:grid;gap:6px;font-weight:700">الرسالة التي ستظهر للزبون<textarea id="stopMsg" rows="3" maxlength="200" style="font:inherit;font-weight:500;padding:10px;border:1px solid var(--line);width:100%;box-sizing:border-box">' + esc(STOP_MSG[0]) + '</textarea></label>' +
      '<div class="chips" style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0">' + STOP_MSG.map(function(m, i){ return '<button type="button" class="chip" data-m="' + i + '" aria-pressed="' + !i + '">' + ["مقفل الآن", "ضغط طلبات", "إلى الغد"][i] + '</button>'; }).join("") + '</div>' +
      '<div class="actions"><button class="btn btn-brand" type="button" data-go>أوقف الطلبات الآن</button></div></div></div>';
    var sh = w.firstChild; document.body.appendChild(sh);
    sh.onclick = function(e){ var m = e.target.closest("[data-m]");
      if (e.target === sh || e.target.closest("[data-x]")) { sh.remove(); return; }
      if (m) { $("stopMsg").value = STOP_MSG[m.dataset.m]; sh.querySelectorAll("[data-m]").forEach(function(b){ b.setAttribute("aria-pressed", b === m); }); return; }
      if (e.target.closest("[data-go]")) { var v = $("stopMsg").value.trim() || STOP_MSG[0]; sh.remove(); draft.store.closed = true; draft.store.closedMsg = v; if ($("sClosed")) $("sClosed").checked = true; if ($("sClosedMsg")) $("sClosedMsg").value = v; markDirty(); renderOver(); publish(); } };
  }
  // بطاقتين كانت في «الإشعارات» ومكانها الطبيعي مع حساب المندوبين
  var drvEls = null;
  function drvCards(box){
    var c = $("cashCard"), k = $("apkCard"); if (c && k) drvEls = [c, k]; if (!drvEls) return;
    var first = box.querySelector(".card"); if (first) first.after(drvEls[0]); box.appendChild(drvEls[1]); renderCash();
    if ($("apkCopy")) $("apkCopy").onclick = apkCopy;
  }
  function apkCopy(){ var u = new URL("driver-app.apk", location.href).href, m = $("apkMsg"); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function(){ m.className = "status"; m.textContent = "نُسخ الرابط. أرسله إلى المندوب عبر واتساب."; }, function(){ m.className = "status"; m.textContent = u; }); }
  function loadDrvLoc(force){
    clearTimeout(admTimer); if (force === true) delete overMemo["/admin/driver-loc"];
    var fold=$("aDrvLoc")?.closest("details");if(fold&&!fold.open)return;
    overApi("/admin/driver-loc", { pin: adminPin }).then(function(j){
      var t = $("aDrvTxt"), m = $("aDrvMap"); if (!t || !m) return;
      if (!j.ok) { t.textContent = j.code === "not_found" ? "حدّث الخادم في Cloudflare ليعمل التتبع." : "تعذر جلب موقع المندوب."; return; }
      var locs = (j.locs || (j.loc ? [Object.assign({ name: "المندوب" }, j.loc)] : [])).filter(function(l){ return j.now - l.at < 10 * 60e3; });
      var agoT = function(at){ var a = Math.round((j.now - at) / 1000); return a < 20 ? "الآن" : a < 60 ? "قبل " + a + " ثانية" : "قبل " + Math.round(a / 60) + " دقيقة"; };
      if (!locs.length) { t.textContent = j.onway.length ? "يوجد " + j.onway.length + " طلب في الطريق، لكن لا يوجد مندوب يشارك موقعه (ربما أغلق الصفحة أو لم يسمح بالوصول إلى الموقع)." : "لا يوجد مندوب يشارك موقعه الآن. سيظهر هنا فور فتح المندوب لتطبيقه (أو صفحة المندوب) وتسجيل دخوله برقمه والسماح بالوصول إلى الموقع."; m.hidden = true; }
      else {
        t.textContent = locs.map(function(l){ var n = j.onway.filter(function(o){ return (o.drv || "admin") === l.drv; }).length; return l.name + ": " + agoT(l.at) + (n ? " · معه " + n + " طلب" : ""); }).join("  ·  ");
        m.hidden = false;
        loadLeaflet(function(){
          if (!$("aDrvMap")) return;
          if (!admMap || admMap.getContainer() !== $("aDrvMap")) { admMap = L.map("aDrvMap", { zoomControl: true }); L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(admMap); admLayer = L.layerGroup().addTo(admMap); }
          admLayer.clearLayers();
          var pts = [];
          locs.forEach(function(l){ pts.push([l.lat, l.lng]); L.marker([l.lat, l.lng], { icon: L.divIcon({ className: "trk-pin car", html: ic("truck"), iconSize: [40, 40], iconAnchor: [20, 20] }), zIndexOffset: 500 }).addTo(admLayer).bindTooltip(esc(l.name), { permanent: locs.length > 1, direction: "top", offset: [0, -18] }); });
          j.onway.forEach(function(o){ if (o.lat == null) return; pts.push([o.lat, o.lng]); L.marker([o.lat, o.lng], { icon: L.divIcon({ className: "trk-pin home", html: ic("home"), iconSize: [40, 40], iconAnchor: [20, 20] }) }).addTo(admLayer).bindTooltip(o.no + (o.name ? " · " + esc(o.name) : "") + (o.drvName ? " · مع " + esc(o.drvName) : "")); });
          admMap.fitBounds(L.latLngBounds(pts).pad(0.3), { maxZoom: 16 });
        });
      }
      clearTimeout(admTimer); if (aTab === "over" && mode === "admin") admTimer = setTimeout(loadDrvLoc, 10000);   // مؤقت واحد بس، حتى لو انرسمت الصفحة كذا مرة
    });
  }
  function lowHTML(){
    var la = draft.store.lowAt == null ? 3 : Number(draft.store.lowAt);
    var low = Object.keys(STK_LOW).length ? STK_LOW : STK, l = draft.products.filter(function(p){ var q = Object.prototype.hasOwnProperty.call(stockEdit, p.id) ? stockEdit[p.id] : low[p.id]; return q != null && q <= la; }).sort(function(a, b){ return (low[a.id] || 0) - (low[b.id] || 0); });
    if (!l.length) return '';
    return '<div class="lowlist"><b>منتجات قاربت على النفاد أو نفدت</b>' + l.slice(0, 12).map(function(p){ var q = qtyOf(p.id);
      return '<button type="button" class="lowrow" data-gostock="' + p.id + '">' + imgTag(p.img, "") + '<span>' + esc(p.name) + '</span><em class="' + (q ? 'low' : 'zero') + '">' + (q ? 'متبقٍّ ' + q : 'نفد') + '</em></button>'; }).join("") + '</div>';
  }
  function field(id, label, val, type){ return '<label for="' + id + '">' + label + '<input id="' + id + '" type="' + (type || "text") + '" value="' + esc(val) + '"' + (type === "number" ? ' min="0" step="0.5" inputmode="decimal"' : '') + '></label>'; }
  function catOptions(sel, mv){ return draft.cats.filter(function(c){ return !mv || c.id === sel || mvOk(c.id); }).map(function(c){ return '<option value="' + c.id + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join(""); }
  // مكان خاص لمنتجات العروض (طلب المالك ١٤ نوفمبر ٢٠٢٦): فلتر «العروض» فوق الأقسام، بأنواعها
  function offKind(p){
    if (p.old && Number(p.old) > Number(p.price)) return "sale";
    if ((draft.store.groups || []).some(function(g){ return g && g.on !== false && (g.ids || []).indexOf(p.id) > -1; })) return "grp";
    if ((p.packs || []).some(function(k){ return Number(k.n) > 1 && Number(k.price) > 0 && Number(k.price) < Number(k.n) * Number(p.price) - 0.001; })) return "qty";
    return "";
  }
  var OFF_F = { __offers: "🔥 جميع منتجات العروض", __sale: "🔥 خصم (لها سعر «قبل الخصم»)", __qty: "🔥 عروض الكمية (مثل ٣ بـ ١٠)", __grp: "🔥 اختر من أي نوع (مثل ديمة)" };
  function renderAFilter(){
    var n = { __offers: 0, __sale: 0, __qty: 0, __grp: 0 };
    draft.products.forEach(function(p){ var k = offKind(p); if (k) { n.__offers++; n["__" + k]++; } });
    $("aCat").innerHTML = '<option value="all">جميع الأقسام</option><optgroup label="العروض">' + Object.keys(OFF_F).map(function(k){ return '<option value="' + k + '"' + (aFilter.cat === k ? ' selected' : '') + '>' + OFF_F[k] + ' (' + num(n[k]) + ')</option>'; }).join("") + '</optgroup><optgroup label="الأقسام">' + catOptions(aFilter.cat) + '</optgroup>';
  }
  var LAY_LABEL = { cook: "وصفات أحد", house: "قائمة مشترياتي", gift: "اطلب لبيتك", howto: "اطلب بـ ٣ خطوات", featured: "اللافتة الثابتة أعلاه (عرض المجموعة)", again: "طلباتك المعتادة (وللجديد: الأكثر طلبًا)", due: "يمكن خلص عندك؟ (حسب عادة الزبون)", moment: "حسب وقت اليوم (فطور، غداء، عصرية، سهرة، ورمضان)", season: "التقويم (مشتريات الشهر، تجهيزات رمضان، ضيافة العيد)", myoffers: "عروض على مشتريات الزبون", promos: "لافتات العروض", catoffers: "عروض الأقسام (مربعات)", free: "بطاقة التوصيل المجاني", catgrid: "الأقسام (مربعات الصور)", offers: "أفضل العروض (شريط متحرك)", deals: "منتجات السعر الرمزي (شريط متحرك)", grid: "عوامل التصفية والمنتجات" };
  var PROMO_LABEL = { top: "أقوى خصم (تلقائي)", multi: "عرض الكمية (تلقائي)", daily: "عرض اليوم", offers: "عروض الأسبوع", deals: "منتجات السعر الرمزي", bakery: "بطاقة المخبز", free: "التوصيل المجاني", catdeal: "عروض القسم (تلقائي)", night: "مستلزمات السهرة (المساء فقط)", veg: "الخضار والفواكه (قريبًا)", welcome: "رمز الترحيب (store.welcome)" };
  function mvBtns(kind, id, ends){ return '<span class="mv">' + (ends ? '<button type="button" class="mv-end" data-mv="' + kind + ':' + id + ':-99" aria-label="إلى أعلى الصفحة">الأول</button>' : '') + '<button type="button" data-mv="' + kind + ':' + id + ':-1" aria-label="أعلى">' + ic("up") + '</button><button type="button" data-mv="' + kind + ':' + id + ':1" aria-label="أسفل">' + ic("down") + '</button>' + (ends ? '<button type="button" class="mv-end" data-mv="' + kind + ':' + id + ':99" aria-label="إلى أسفل الصفحة">الأخير</button>' : '') + '</span>'; }
  function renderLayout(){
    var st = draft.store;
    st.layout = orderOf(st.layout, LAYOUT_DEF); st.promos = orderOf(st.promos, PROMO_DEF.concat((st.bans || []).map(function(b){ return b.id; })));
    var plab = {}; Object.keys(PROMO_LABEL).forEach(function(k){ plab[k] = PROMO_LABEL[k]; }); (st.bans || []).forEach(function(b){ plab[b.id] = "لافتة خاصة: " + esc(b.title || ""); });
    var rows = function(list, kind, labels){ return list.map(function(x, i){
      return '<div class="lay-row' + (x.on ? '' : ' off') + '"><span class="pos">' + (i + 1) + '</span><b>' + labels[x.id] + '</b>' +
        '<label class="chk"><input type="checkbox" data-layon="' + kind + ':' + x.id + '"' + (x.on ? ' checked' : '') + '>يظهر</label>' + mvBtns(kind, x.id, kind === "lay") + '</div>'; }).join(""); };
    var bh = Number(st.banH) || 200;
    $("aLayout").innerHTML = '<h2>ترتيب الواجهة</h2><p class="hint">رتّب أقسام الصفحة الرئيسية بالأسهم ↑ ↓ (يمكنك نقل أي قسم إلى أسفل الصفحة أو رفعه إلى أعلاها)، وأزل علامة «يظهر» لإخفائه.</p>' +
      '<div class="lay-size"><label for="aBanH">حجم اللافتات <b id="aBanHv">' + bh + ' بكسل</b></label><input id="aBanH" type="range" min="140" max="360" step="10" value="' + bh + '"><div class="lay-size-n"><span>أصغر</span><span>أكبر</span></div>' +
      '<div class="lay-prev" id="aBanPrev" style="height:' + Math.round(bh * 0.5) + 'px"><span>معاينة اللافتة</span></div></div>' +
      '<b style="font-size:.9rem">أقسام الصفحة الرئيسية</b><div class="alist">' + rows(st.layout, "lay", LAY_LABEL) + '</div>' +
      '<b style="font-size:.9rem">بطاقات العروض الكبيرة</b><div class="alist">' + rows(st.promos, "promo", plab) + '</div>';
  }
  document.addEventListener("input", function(e){
    if (mode !== "admin" || !e.target || e.target.id !== "aBanH") return;
    var v = Number(e.target.value); draft.store.banH = v; $("aBanHv").textContent = v + " بكسل"; $("aBanPrev").style.height = Math.round(v * 0.5) + "px"; markDirty();
  });
  function moveIn(arr, i, d){ if (i < 0) return false; if (Math.abs(d) > 1) { var j2 = d < 0 ? 0 : arr.length - 1; if (j2 === i) return false; var y = arr.splice(i, 1)[0]; arr.splice(j2, 0, y); return true; } var j = i + d; if (j < 0 || j >= arr.length) return false; var x = arr[i]; arr[i] = arr[j]; arr[j] = x; return true; }
  document.addEventListener("change", function(e){
    if (mode !== "admin" || !e.target.dataset || !e.target.dataset.layon) return;
    var k = e.target.dataset.layon.split(":"), arr = k[0] === "lay" ? draft.store.layout : draft.store.promos;
    arr.forEach(function(x){ if (x.id === k[1]) x.on = e.target.checked; }); markDirty(); renderLayout();
  });
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t = e.target.closest("[data-mv]"); if (!t) return;
    var k = t.dataset.mv.split(":"), kind = k[0], id = k[1], d = Number(k[2]), moved = false;
    if (kind === "lay" || kind === "promo") { var arr = kind === "lay" ? draft.store.layout : draft.store.promos;
      moved = moveIn(arr, arr.map(function(x){ return x.id; }).indexOf(id), d); if (moved) renderLayout(); }
    else if (kind === "fy") { moved = moveIn(draft.store.forYou, draft.store.forYou.indexOf(id), d); if (moved) renderBans(); }
    else if (kind === "cat") { moved = moveIn(draft.cats, draft.cats.map(function(c){ return c.id; }).indexOf(id), d); if (moved) { renderACats(); renderAFilter(); } }
    else if (kind === "prod") {
      var q = aFilter.q, vis = draft.products.filter(function(p){ return (aFilter.cat === "all" || p.cat === aFilter.cat) && (!q || p.name.indexOf(q) > -1); });
      var vi = vis.map(function(p){ return p.id; }).indexOf(id), other = vis[vi + d];
      if (vi > -1 && other) { var a = draft.products.indexOf(vis[vi]), b = draft.products.indexOf(other); draft.products[a] = other; draft.products[b] = vis[vi]; moved = true; renderAProds(); }
    }
    if (moved) { markDirty(); var el = document.querySelector('[data-mv="' + t.dataset.mv + '"]'); if (el) el.focus(); }
  });
  var catOpen = {};
  document.addEventListener("toggle", function(e){ var d = e.target; if (d && d.dataset && d.dataset.catd) catOpen[d.dataset.catd] = d.open; }, true);
  function renderACats(){
    $("aCats").innerHTML = draft.cats.map(function(c){
      var n = draft.products.filter(function(p){ return p.cat === c.id; }).length;
      var ok = mvOk(c.id), sn = catSubs(c.id).length;
      return '<div class="catrow a2-cat"><button class="imgbtn" type="button" data-pick="cat:' + c.id + '" aria-label="صورة القسم">' + imgTag(c.img, "") + '</button>' +
        '<div class="a2-ct"><b>' + esc(c.name) + '</b><small>' + (c.id === "cartons" ? 'يظهر فيه كل منتج له خيار كرتون' : prodsN(n)) + (sn ? ' · ' + (sn === 2 ? 'قسمان فرعيان' : num(sn) + ' أقسام فرعية') : '') + (c.soon ? ' · قريبًا' : '') + '</small></div>' + mvBtns('cat', c.id) +
        (ok ? '<div class="cat-go"><button type="button" class="btn btn-soft sm" data-catopen="' + c.id + '"' + (n ? '' : ' disabled') + '>عرض المنتجات</button><button type="button" class="btn btn-soft sm" data-catadd="' + c.id + '">إضافة منتجات</button></div>' : '') +
        '<details class="a2-cd" data-catd="' + c.id + '"' + (catOpen[c.id] ? ' open' : '') + '><summary>تعديل القسم</summary><label>اسم القسم<input data-cat-name="' + c.id + '" value="' + esc(c.name) + '"></label><label>بالإنجليزية<input data-cat-name-en="' + c.id + '" value="' + esc(c.name_en || "") + '" dir="ltr"></label><label>موقعه في المتجر<input data-cat-loc="' + c.id + '" value="' + esc(c.loc || "") + '" placeholder="مثال: المخبز · بجانب الصندوق"></label>' + (c.id === "print" ? '' : '<label class="chk"><input type="checkbox" data-cat-soon="' + c.id + '"' + (c.soon ? ' checked' : '') + '> «قريبًا» (يظهر للزبون «ستتم إضافته قريبًا» حتى تُضاف المنتجات)</label>') +
        (n ? '<p class="hint">لحذف القسم، انقل منتجاته إلى قسم آخر أولًا.</p>' : '<button class="del" type="button" data-del-cat="' + c.id + '">حذف القسم</button>') + '</details></div>';
    }).join("");
  }
  var zoneEd = null;
  function initZoneEditor(){
    var el = $("zoneMap"); if (!el) return;
    if (zoneEd && zoneEd.el === el) { setTimeout(function(){ zoneEd.map.invalidateSize(); }, 50); return; }
    loadLeaflet(function(){
      if (!$("zoneMap") || $("zoneMap")._leaflet_id) return;
      var st = draft.store, c = st.shop || (st.zone && st.zone[0]) || S.mapCenter || DEFAULT_CENTER;
      var m = L.map("zoneMap", { attributionControl: true }).setView(c, 14);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(m);
      if (st.shop) L.marker(st.shop, { title: "المتجر" }).addTo(m);
      zoneEd = { el: $("zoneMap"), map: m, pts: (st.zone || []).map(function(p){ return [Number(p[0]), Number(p[1])]; }), marks: [], poly: null, circle: null };
      var icon = L.divIcon({ className: "", html: '<div class="zone-pt"></div>', iconSize: [14, 14], iconAnchor: [7, 7] });
      var save = function(){ if (zoneEd.pts.length >= 3) st.zone = zoneEd.pts.map(function(p){ return [Math.round(p[0] * 1e5) / 1e5, Math.round(p[1] * 1e5) / 1e5]; }); else delete st.zone; markDirty(); };
      var draw = function(){
        zoneEd.marks.forEach(function(x){ m.removeLayer(x); }); zoneEd.marks = [];
        if (zoneEd.poly) { m.removeLayer(zoneEd.poly); zoneEd.poly = null; }
        if (zoneEd.circle) { m.removeLayer(zoneEd.circle); zoneEd.circle = null; }
        if (zoneEd.pts.length >= 2) zoneEd.poly = L.polygon(zoneEd.pts, { color: "#0E9F7B", weight: 2, fillOpacity: zoneEd.pts.length >= 3 ? 0.12 : 0 }).addTo(m);
        else if (st.shop && Number(st.maxKm) > 0) zoneEd.circle = L.circle(st.shop, { radius: Number(st.maxKm) * 1000, color: "#FF8A1F", weight: 1, fillOpacity: 0.05, interactive: false }).addTo(m);
        zoneEd.pts.forEach(function(p, i){ var mk = L.marker(p, { icon: icon, draggable: true }).addTo(m);
          mk.on("dragend", function(){ var ll = mk.getLatLng(); zoneEd.pts[i] = [ll.lat, ll.lng]; save(); draw(); });
          mk.on("dblclick", function(e){ L.DomEvent.stop(e); zoneEd.pts.splice(i, 1); save(); draw(); }); zoneEd.marks.push(mk); });
        $("zoneInfo").textContent = zoneEd.pts.length >= 3 ? "تحتوي المنطقة على " + num(zoneEd.pts.length) + " نقاط." : zoneEd.pts.length ? "أضف " + num(3 - zoneEd.pts.length) + " نقطة إضافية على الأقل." : (Number(st.maxKm) > 0 ? "لا توجد منطقة مرسومة: الدائرة البرتقالية تمثل أقصى مسافة (" + num(st.maxKm) + " كم)." : "لا توجد منطقة مرسومة.");
      };
      m.on("click", function(e){ if (zoneEd.pts.length >= 40) return; zoneEd.pts.push([e.latlng.lat, e.latlng.lng]); save(); draw(); });
      m.doubleClickZoom.disable();
      $("zoneUndo").onclick = function(){ zoneEd.pts.pop(); save(); draw(); };
      $("zoneClear").onclick = function(){ if (!zoneEd.pts.length) return; if (!confirm("هل تريد مسح منطقة التوصيل المرسومة؟")) return; zoneEd.pts = []; save(); draw(); };
      draw();
      if (zoneEd.pts.length >= 3) m.fitBounds(L.latLngBounds(zoneEd.pts), { padding: [20, 20] });
    });
  }
  /* ----- التكاليف التشغيلية ومستشار العروض (للمالك بس؛ الأرقام سرية في القاعدة) ----- */
  var costsState = { opex: null, fields: null, adv: null, busy: false, msg: "" };
  var OPEX_GROUPS = [["fixed", "المصروفات الثابتة شهريًا (ر.س)"], ["order", "تكلفة كل طلب (ر.س)"], ["pct", "نسب من المبيعات (%)"], ["plan", "توقعاتك (تُستخدم حتى يتجمع سجل طلبات كافٍ)"]];
  // أكواد الخصم (المالك والمدير): الكود سري في الخادم، والزبون يكتبه في صفحة الدفع
  function codesList(j){
    var L = j.codes || [];
    if (!L.length) return '<p class="hint">لا توجد رموز حتى الآن.</p>';
    return '<div class="codes-wrap"><table class="codes-tbl"><thead><tr><th>الرمز</th><th>الخصم</th><th>الحد الأدنى للطلب</th><th>ينتهي في</th><th>الاستخدام</th><th>المبلغ المخصوم</th><th></th></tr></thead><tbody>' + L.map(function(c){
      var exp = c.until && Date.now() > c.until;
      return '<tr' + (c.active && !exp ? '' : ' style="opacity:.55"') + '><td dir="ltr"><b>' + esc(c.code) + '</b>' + (c.note ? '<br><small>' + esc(c.note) + '</small>' : '') + '</td><td>' + (c.kind === "percent" ? num(c.value) + '٪' + (c.cap > 0 ? ' (حتى ' + num(c.cap) + ')' : '') : num(c.value) + ' ر.س') + '</td><td>' + (c.min ? num(c.min) : '—') + '</td><td>' + (c.until ? new Date(c.until).toLocaleDateString("ar-SA-u-nu-latn") + (exp ? ' (منتهي الصلاحية)' : '') : 'بدون') + '</td><td>' + num(c.used) + (c.maxUses ? ' / ' + num(c.maxUses) : '') + (c.perPhone ? '<br><small>' + num(c.perPhone) + ' لكل جوال</small>' : '') + '</td><td>' + num(c.given) + ' ر.س</td><td><button type="button" class="btn btn-ghost" data-cedit="' + esc(c.code) + '">تعديل</button> <button type="button" class="btn btn-soft" data-ctog="' + esc(c.code) + '">' + (c.active ? 'إيقاف' : 'تفعيل') + '</button> <button type="button" class="btn btn-ghost" data-cdel="' + esc(c.code) + '">حذف</button></td></tr>';
    }).join("") + '</tbody></table></div>';
  }
  var codesCache = [];
  // كود التجربة: المالك يطلب من التطبيق أو الموقع والطلب ما يوصل العمال (server/trial.js)
  function trialCard(body){
    var c = $("trialCard"); if (!c) return; if (!body) c.innerHTML = '<h2>رمز التجربة</h2><p class="hint">جارٍ التحميل…</p>';
    api("/admin/trial", Object.assign({ pin: adminPin }, body || {})).then(function(j){ c = $("trialCard"); if (!c) return;
      if (!j.ok && body) { $("trMsg").textContent = { bad_code: "يجب أن يتكوّن الرمز من ٥ إلى ٢٤ حرفًا أو رقمًا بدون مسافات", code_taken: "هذا الرمز مستخدم كرمز خصم، اختر رمزًا آخر" }[j.code] || "لم يتم الحفظ، حاول مرة أخرى"; return; }
      if (!j.ok || !j.ready) { c.hidden = true; return; }
      var on = j.until > Date.now(), code = j.code || "TJ" + Math.random().toString(36).slice(2, 7).toUpperCase();
      c.innerHTML = '<h2>رمز التجربة</h2><p class="hint">أدخله في خانة رمز الخصم في التطبيق أو الموقع وأكمل الطلب كالمعتاد. لا يصل الطلب إلى الموظفين ولا يُحتسب في المبيعات، ويمر بمراحله تلقائيًا: جاهز، في الطريق، تم التوصيل (خلال ٤ دقائق تقريبًا). ويبدأ رقم طلب التجربة بـ 90.</p>' +
        '<label class="fld">الرمز<input id="trCode" maxlength="24" dir="ltr" style="text-transform:uppercase" value="' + esc(code) + '"></label>' +
        '<p class="status ' + (on ? "ok" : "") + '" id="trMsg">' + (on ? "يعمل حتى الساعة " + esc(oTime(j.until)) : "متوقف. شغّله قبل التجربة، وسيتوقف تلقائيًا بعد ٣ ساعات") + '</p>' +
        '<div class="actions"><button type="button" class="btn btn-brand" id="trOn">' + (on ? "تمديد ٣ ساعات" : "تشغيل الرمز") + '</button>' + (on ? '<button type="button" class="btn btn-soft" id="trOff">إيقافه</button>' : '') + '</div>';
      $("trOn").onclick = function(){ this.disabled = true; var b = this; trialCard({ code: $("trCode").value }); setTimeout(function(){ b.disabled = false; }, 1500); };
      if ($("trOff")) $("trOff").onclick = function(){ this.disabled = true; trialCard({ off: true }); };
    });
  }
  function renderCodes(){
    var box = $("aCodes"); if (!box) return;
    if (!apiUrl()) { box.innerHTML = '<div class="card"><p class="hint">يتطلب ربط الخادم.</p></div>'; return; }
    box.innerHTML = '<div class="card" id="trialCard"></div><div class="card"><h2>رمز جديد</h2><p class="hint">يدخل الزبون الرمز في صفحة الدفع. لا يجتمع الرمز مع «هدية الاعتذار»، ويُحتسب على المنتجات فقط (دون التوصيل). ولا يُحتسب الطلب الملغي ضمن عدد الاستخدامات.</p>' +
      '<form id="codeForm" class="codes-form"><label class="fld">الرمز<input id="cdCode" required minlength="3" maxlength="24" dir="ltr" placeholder="مثلًا OHOD10" style="text-transform:uppercase"></label>' +
      '<label class="fld">نوع الخصم<select id="cdKind"><option value="amount">مبلغ ثابت (ريال)</option><option value="percent">نسبة ٪</option></select></label>' +
      '<label class="fld">قيمة الخصم<input id="cdValue" type="number" step="0.5" min="0.5" required inputmode="decimal"></label>' +
      '<label class="fld">الحد الأقصى للخصم بالريال <small>(للنسبة، اختياري)</small><input id="cdCap" type="number" step="0.5" min="0" inputmode="decimal"></label>' +
      '<label class="fld">الحد الأدنى لمبلغ المنتجات <small>(اختياري)</small><input id="cdMin" type="number" step="1" min="0" inputmode="decimal"></label>' +
      '<label class="fld">آخر يوم <small>(اختياري)</small><input id="cdUntil" type="date"></label>' +
      '<label class="fld">عدد المرات لكل جوال <small>(٠ = بدون حد)</small><input id="cdPer" type="number" min="0" step="1" value="1"></label>' +
      '<label class="fld">عدد الاستخدامات الإجمالي <small>(٠ = بدون حد)</small><input id="cdMax" type="number" min="0" step="1" value="0"></label>' +
      '<label class="fld" style="grid-column:1/-1">ملاحظة لك <small>(اختياري، لا يراها الزبون)</small><input id="cdNote" maxlength="100"></label>' +
      '<div style="grid-column:1/-1"><button class="btn btn-brand" type="submit">احفظ الرمز</button> <span class="status" id="cdStatus"></span></div></form></div>' +
      '<div class="card"><h2>الرموز</h2><div id="codesBox"><p class="hint">جارٍ التحميل…</p></div></div>';
    var show = function(j){ var b = $("codesBox"); if (!b) return; if (!j.ok) { b.innerHTML = '<p class="status err">' + (j.code === "not_found" ? "حدّث خادم Cloudflare لتعمل الرموز." : "تعذر تحميل الرموز (" + esc(j.code || "?") + ").") + '</p>'; return; } codesCache = j.codes || []; b.innerHTML = codesList(j); };
    var save = function(body, st){ return api("/admin/promo-save", Object.assign({ pin: adminPin }, body)).then(function(j){ if (st) { st.textContent = j.ok ? "تم الحفظ ✓" : ({ bad_code: "يجب أن يتكوّن الرمز من ٣ إلى ٢٤ حرفًا أو رقمًا بدون مسافات", bad_value: "قيمة الخصم غير صحيحة (الحد الأقصى للنسبة ٩٠٪، وللمبلغ ٥٠٠)", forbidden: "لا تملك صلاحية" }[j.code] || "لم يتم الحفظ (" + esc(j.code || "?") + ")"); st.className = "status" + (j.ok ? "" : " err"); } if (j.ok) show(j); return j; }); };
    api("/admin/promos", { pin: adminPin }).then(show); trialCard();
    $("codeForm").onsubmit = function(e){ e.preventDefault(); var u = $("cdUntil").value;
      save({ code: $("cdCode").value, kind: $("cdKind").value, value: Number($("cdValue").value), cap: Number($("cdCap").value) || 0, min: Number($("cdMin").value) || 0, until: u ? Date.parse(u + "T23:59:59+03:00") : 0, perPhone: Number($("cdPer").value) || 0, maxUses: Number($("cdMax").value) || 0, note: $("cdNote").value, active: this.dataset.active !== "0" }, $("cdStatus")).then(function(j){ if (j.ok) { this.reset(); $("cdCode").readOnly = false; delete this.dataset.active; } }.bind(this)); };
    $("codesBox").onclick = function(e){ var t = e.target.closest("[data-ctog],[data-cdel],[data-cedit]"); if (!t) return;
      var c = codesCache.filter(function(x){ return x.code === (t.dataset.ctog || t.dataset.cdel || t.dataset.cedit); })[0]; if (!c) return;
      if (t.dataset.cedit) { // تعديل: نعبّي النموذج بقيم الكود، والحفظ يحدّث نفس الكود
        $("cdCode").value = c.code; $("cdCode").readOnly = true; $("cdKind").value = c.kind; $("cdValue").value = c.value; $("cdCap").value = c.cap || ""; $("cdMin").value = c.min || "";
        $("cdUntil").value = c.until ? new Date(c.until + 3 * 3600e3).toISOString().slice(0, 10) : ""; $("cdPer").value = c.perPhone; $("cdMax").value = c.maxUses; $("cdNote").value = c.note || "";
        $("codeForm").dataset.active = c.active ? "1" : "0"; $("cdStatus").textContent = "تعديل الرمز " + c.code + " · عدّل ما تريد ثم اضغط حفظ"; $("cdStatus").className = "status"; $("codeForm").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      if (t.dataset.cdel) { if (confirm("هل تريد حذف الرمز " + c.code + "؟ ستبقى الطلبات التي استخدمته محفوظة.")) save({ code: c.code, remove: true }); return; }
      save({ code: c.code, kind: c.kind, value: c.value, cap: c.cap, min: c.min, until: c.until, perPhone: c.perPhone, maxUses: c.maxUses, note: c.note, active: !c.active }); };
  }
  function renderCosts(){
    var box = $("aCosts"); if (!box) return;
    if (staffAuth) { box.innerHTML = '<div class="card"><p class="hint">صفحة التكاليف ومستشار العروض مخصصة لصاحب المتجر فقط.</p></div>'; return; }
    if (!apiUrl()) { box.innerHTML = '<div class="card"><p class="hint">يتطلب ربط الخادم.</p></div>'; return; }
    if (!costsState.opex) { box.innerHTML = '<div class="card"><p class="hint">جارٍ التحميل…</p></div>'; api("/admin/opex", { pin: adminPin }).then(function(j){ if (!j.ok) { box.innerHTML = '<div class="card"><p class="status err">' + (j.code === "not_found" ? "حدّث خادم Cloudflare لتعمل هذه الصفحة." : "تعذر تحميل التكاليف (" + esc(j.code || "?") + ").") + '</p></div>'; return; } costsState.opex = j.opex || {}; costsState.fields = j.fields; loadAdvice(); }); return; }
    var o = costsState.opex, F = costsState.fields || [], miss = F.filter(function(f){ return typeof o[f.k] !== "number"; });
    var h = '<form class="card" id="opexForm"><h2>التكاليف التشغيلية والمصروفات</h2><p class="hint">أكمل جميع البنود (ضع ٠ إذا لم يكن البند ينطبق عليك). الأرقام سرية ولا تظهر لأحد غيرك. ويعمل مستشار العروض فقط بعد اعتماد التكاليف كاملة.</p>' +
      OPEX_GROUPS.map(function(g){ var fs = F.filter(function(f){ return f.g === g[0]; }); return '<fieldset class="opex-g"><legend>' + g[1] + '</legend><div class="fields">' + fs.map(function(f){ return '<label>' + esc(f.n) + '<input type="number" min="0" step="0.01" inputmode="decimal" data-opex="' + f.k + '" value="' + (typeof o[f.k] === "number" ? o[f.k] : "") + '"' + (typeof o[f.k] === "number" ? '' : ' placeholder="مطلوب"') + '></label>'; }).join("") + '</div></fieldset>'; }).join("") +
      '<label>كم مرة يعود الزبون الجديد للطلب (تقريبًا، اختياري)<input type="number" min="1" max="50" step="0.5" data-opex="repeatOrders" value="' + (o.repeatOrders || "") + '" placeholder="٣"></label>' +
      '<div class="actions"><button type="submit" class="btn btn-brand" value="confirm">احفظ واعتمد التكاليف</button><button type="submit" class="btn btn-soft" value="draft">احفظ بدون اعتماد</button><span class="status" id="opexMsg">' + (o.confirmed ? 'التكاليف معتمدة.' : miss.length ? 'ينقص ' + num(miss.length) + ' بند.' : 'محفوظة، وتحتاج إلى «اعتماد».') + '</span></div></form>';
    h += '<div id="advBox">' + adviceHTML() + '</div>';
    box.innerHTML = h;
    $("opexForm").onsubmit = function(e){ e.preventDefault(); var conf = e.submitter && e.submitter.value === "confirm", out = {};
      Array.prototype.forEach.call(this.querySelectorAll("[data-opex]"), function(i){ if (i.value !== "") out[i.dataset.opex] = Number(i.value); });
      var b = e.submitter; if (b) b.disabled = true; $("opexMsg").className = "status"; $("opexMsg").textContent = "جارٍ الحفظ…";
      api("/admin/opex-save", { pin: adminPin, opex: out, confirm: conf }).then(function(j){ if (b) b.disabled = false;
        if (!j.ok) { $("opexMsg").className = "status err"; $("opexMsg").textContent = j.code === "bad_opex" ? "يوجد رقم غير صحيح: يجب أن يكون موجبًا، والنسب من ٠ إلى ١٠٠." : "لم يتم الحفظ (" + esc(j.code || "?") + ")."; return; }
        costsState.opex = j.opex; costsState.adv = null; $("opexMsg").className = "status"; $("opexMsg").textContent = j.opex.confirmed ? "حُفظت واعتُمدت." : "حُفظت (بدون اعتماد)."; if (conf && j.missing.length) { renderCosts(); $("opexMsg").className = "status err"; $("opexMsg").textContent = "لم تُعتمد: ينقص " + num(j.missing.length) + " بند. أكملها (ولو بصفر)."; return; } loadAdvice(); });
    };
  }
  function loadAdvice(){ costsState.adv = null; renderCostsLater(); api("/admin/offers-advice", { pin: adminPin }).then(function(j){ costsState.adv = j; renderCostsLater(); }); }
  function renderCostsLater(){ if (aTab === "costs") { var b = $("advBox"); if (b && costsState.opex) b.innerHTML = adviceHTML(); else renderCosts(); } }
  function adviceHTML(){
    var a = costsState.adv; if (!a) return '<div class="card"><p class="hint">جارٍ تحليل العروض…</p></div>';
    if (!a.ok) return '<div class="card"><p class="status err">تعذر التحليل (' + esc(a.code || "?") + ').</p></div>';
    if (!a.ready) return '<div class="card"><h2>مستشار العروض</h2><p class="hint">' + (a.error === "no_costs" ? "أدخل «سعر الشراء» للمنتجات أولًا (من المنتجات أو ملف نقطة البيع)، لنتمكن من حساب هوامشك." : a.missing && a.missing.length ? "أكمل التكاليف أعلاه بالكامل واضغط «احفظ واعتمد» ليعمل المستشار." : "اضغط «احفظ واعتمد التكاليف» ليعمل المستشار.") + '</p></div>';
    var e = a.eco, r = function(v){ return num(Math.round(v * 100) / 100) + ' ر.س'; };
    var V = { safe: ['آمن', 'ok'], bait: ['مكلف لكنه يجلب زبائن', 'warn'], loss: ['خسارة', 'bad'] };
    var K = { deal: 'كل منتج بسعر موحّد', daily: 'عرض اليوم', sale: 'خصم على المنتج' };
    var h = '<div class="card"><h2>الوضع المالي للمتجر قبل العروض</h2><div class="kpis">' +
      kpi('صافي كل طلب بعد جميع المصروفات', r(e.net), e.net >= 0 ? 'ok' : 'bad') + kpi('صافي الشهر المتوقع', r(e.netMonthly), e.netMonthly >= 0 ? 'ok' : 'bad') +
      kpi('ربح الطلب قبل المصروفات الثابتة', r(e.contribution)) + kpi('نصيب الطلب من المصروفات الثابتة', r(e.fixedPerOrder)) +
      kpi('الطلبات الشهرية اللازمة لتغطية المصروفات', e.breakEvenOrders == null ? '—' : num(e.breakEvenOrders) + ' طلب') + kpi('ميزانية العروض الشهرية المقترحة', r(e.offersBudgetMonthly)) + '</div>' +
      '<details><summary>طريقة الحساب</summary><ul class="hint">' + a.assumptions.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '<li>المصروفات الثابتة ' + r(e.fixedMonthly) + ' شهريًا، والمتغيرة ' + r(e.varOrder) + ' لكل طلب.</li><li>أقصى خسارة نتحملها لجذب زبون جديد: ' + r(e.acquisitionBudget) + ' (ربح الطلب × ' + num(e.repeatOrders) + ' طلبات يعود فيها).</li></ul></details>' +
      (a.warnings.length ? '<div class="adv-warn">' + a.warnings.map(function(w){ return '<p>' + esc(w) + '</p>'; }).join("") + '</div>' : '') + '</div>';
    var f = a.freeDelivery;
    if (f && f.minBasket) h += '<div class="card"><h2>التوصيل المجاني</h2><p>أقل سلة تغطي تكلفة التوصيل بدون رسوم: <b>' + r(f.minBasket) + '</b>. ' + (f.freeOver ? 'لديك حاليًا توصيل مجاني فوق <b>' + r(f.freeOver) + '</b>: ' + (f.safe ? '<span class="vd ok">آمن</span>' : '<span class="vd bad">يحقق خسارة</span>') : 'لا يوجد لديك توصيل مجاني.') + (f.suggested ? ' المقترح: توصيل مجاني فوق <b>' + r(f.suggested) + '</b>.' : '') + '</p></div>';
    h += '<div class="card"><h2>عروضك الحالية</h2>' + (a.current.length ? '<div class="adv-t">' + a.current.map(function(x){ return '<div class="adv-r"><b>' + esc(x.name) + '</b><span>' + K[x.kind] + ' · ' + r(x.price) + (x.regular && x.regular !== x.price ? ' <s>' + r(x.regular) + '</s>' : '') + '</span>' + (x.noCost ? '<span class="vd">بدون سعر شراء</span>' : '<span>صافي الحبة ' + r(x.unitNet) + '</span><span class="vd ' + V[x.verdict][1] + '">' + V[x.verdict][0] + '</span>') + '</div>'; }).join("") + '</div>' : '<p class="hint">لا توجد عروض نشطة.</p>') +
      (a.dealSummary ? '<p class="hint">عرض «كل منتج بـ ' + num(a.dealSummary.price) + '»: أسوأ طلب يخسر ' + r(a.dealSummary.worstLoss) + '، وربح سلة الحد الأدنى (' + r(a.dealSummary.minBasket) + ') ' + r(a.dealSummary.marginAtMin) + ' ' + (a.dealSummary.covered ? '<span class="vd ok">يغطي تكلفته</span>' : '<span class="vd bad">لا يغطي تكلفته</span>') + '</p>' : '') + '</div>';
    h += '<div class="card"><h2>عروض آمنة مقترحة</h2><p class="hint">منتجات سريعة الحركة وهامشها يسمح بخصم مع بقائك رابحًا.</p>' + (a.safe.length ? '<div class="adv-t">' + a.safe.map(function(x){ return '<div class="adv-r"><b>' + esc(x.name) + '</b><span>' + r(x.price) + ' ← <b>' + r(x.offer) + '</b></span><span>صافي الحبة بعد العرض ' + r(x.unitNet) + '</span><button type="button" class="btn btn-soft sm" data-advapply="' + esc(x.id) + '" data-advprice="' + x.offer + '">طبّقه كخصم</button></div>'; }).join("") + '</div>' : '<p class="hint">لم نعثر على منتجات بهامش يسمح بذلك.</p>') + '</div>';
    h += '<div class="card"><h2>عرض قوي مكلف (يجذب زبائن جددًا)</h2><p class="hint">سعر دون نقطة التعادل: تتحمل فيه خسارة بسيطة لجذب الزبون، وتقع الخسارة ضمن ميزانية جذب العملاء. ضع له حدًا للكمية في كل طلب.</p>' + (e.net < 0 ? '<p class="status err">لا ننصح بعروض مكلفة حاليًا؛ لأن المتجر لم يغطِّ مصروفاته بعد.</p>' : '') + (a.strong.length ? '<div class="adv-t">' + a.strong.map(function(x){ return '<div class="adv-r"><b>' + esc(x.name) + '</b><span>' + r(x.price) + ' ← <b>' + r(x.offer) + '</b> (نقطة التعادل ' + r(x.breakEven) + ')</span><span>خسارة الحبة ' + r(-x.unitNet) + '</span><button type="button" class="btn btn-soft sm" data-advapply="' + esc(x.id) + '" data-advprice="' + x.offer + '">طبّقه كخصم</button></div>'; }).join("") + '</div>' : '<p class="hint">لا توجد اقتراحات.</p>') + '</div>';
    return h;
  }
  function kpi(t, v, c){ return '<div class="kpi' + (c ? ' ' + c : '') + '"><span>' + t + '</span><b>' + v + '</b></div>'; }
  document.addEventListener("click", function(e){ var t = e.target.closest && e.target.closest("[data-advapply]"); if (!t || mode !== "admin") return;
    var p = dById(t.dataset.advapply), np = Number(t.dataset.advprice); if (!p || !(np > 0)) return;
    if (!confirm("هل تريد عرض «" + p.name + "» بسعر " + num(np) + " ر.س بدلًا من " + num(p.price) + "؟ سيظهر للزبون كخصم بعد الحفظ.")) return;
    if (!(Number(p.old) > Number(p.price))) p.old = p.price; p.price = np; markDirty(); t.disabled = true; t.textContent = "تم التطبيق"; });
  // طريقة البيع: حبة / كرتون / شدّة… تنكتب في «الوحدة» نفسها، فتطلع للزبون وفي السلة والطلب وعند المندوب بدون أي تغيير ثاني
  var UNIT_KINDS = ["حبة", "كرتون", "شدّة", "كيس", "علبة", "كيلو"];
  function unitParse(u){
    var m = /^(حبة|حبه|كرتون|شدّة|شدة|كيس|علبة|علبه|كيلو)(?:\s+(\d+)\s*(?:حبة|حبات|حبه|حبتين|حبتان))?$/.exec(String(u || "").trim());
    if (!m) return { kind: String(u || "").trim() ? "other" : "حبة", n: 0 };
    var k = m[1].replace(/^حبه$/, "حبة").replace(/^شدة$/, "شدّة").replace(/^علبه$/, "علبة");
    return { kind: k, n: Number(m[2] || 0) };
  }
  function unitText(kind, n){
    if (kind === "حبة" || kind === "كيلو" || !(n > 1)) return kind;
    return kind + " " + (n === 2 ? "حبتان" : n + (n <= 10 ? " حبات" : " حبة"));
  }
  function unitFields(p){
    var u = unitParse(p.unit), packs = u.kind !== "حبة" && u.kind !== "كيلو" && u.kind !== "other";
    return '<label>طريقة البيع<select data-f="ukind">' + UNIT_KINDS.concat(["other"]).map(function(k){ return '<option value="' + k + '"' + (u.kind === k ? ' selected' : '') + '>' + (k === "other" ? "غيرها (اكتبها)" : k) + '</option>'; }).join("") + '</select></label>' +
      '<label data-upack' + (packs ? '' : ' hidden') + '>كم حبة تحتوي<input data-f="upack" type="number" min="0" max="999" step="1" inputmode="numeric" value="' + (u.n || "") + '" placeholder="مثلًا ٢٤"></label>' +
      '<label data-uother' + (u.kind === "other" ? '' : ' hidden') + '>الوحدة<input data-f="unit" value="' + esc(p.unit) + '" placeholder="مثلًا: كيس ٦ حبات"></label>';
  }
  // خيارات بيع إضافية للزبون (شدّة، كرتون…) بسعرها: الزبون يختار من صفحة المنتج، والمخزون ينخصم بعدد الحبات
  var PACK_KINDS = ["شدّة", "كرتون", "كيس", "علبة"];
  function packsFields(p){
    var L = Array.isArray(p.packs) ? p.packs : [];
    return '<div class="wide pk-ed"><b>خيارات بيع إضافية للزبون</b> <small class="hint">مثلًا: شدّة ٦ حبات أو كرتون ٢٤ حبة، ولكل خيار سعره. ويُخصم المخزون بالحبات.</small>' +
      L.map(function(x, i){ var u = unitParse(x.u), k = u.kind === "other" ? "كرتون" : u.kind;
        return '<div class="pk-row" data-pk="' + i + '"><select data-pf="kind" aria-label="الوحدة">' + PACK_KINDS.map(function(o){ return '<option' + (o === k ? ' selected' : '') + '>' + o + '</option>'; }).join("") + '</select>' +
          '<label>عدد الحبات<input data-pf="n" type="number" min="1" max="999" step="1" inputmode="numeric" value="' + esc(x.n || "") + '"></label>' +
          '<label>السعر<input data-pf="price" type="number" min="0" step="0.25" inputmode="decimal" value="' + esc(x.price || "") + '"></label>' +
          '<button type="button" class="del" data-pkdel="' + i + '">إزالة</button></div>'; }).join("") +
      (L.length < 5 ? '<button type="button" class="btn btn-soft sm" data-pkadd="' + p.id + '">+ أضف خيارًا (شدّة / كرتون)</button>' : '') + '</div>';
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t = e.target.closest && e.target.closest("[data-pkadd],[data-pkdel]"); if (!t) return;
    var row = t.closest("[data-row]"), p = row && dById(row.dataset.row); if (!p) return;
    if (t.dataset.pkadd != null) { p.packs = (p.packs || []).concat([{ u: "كرتون", n: 0, price: 0 }]); }
    else { p.packs.splice(Number(t.dataset.pkdel), 1); if (!p.packs.length) delete p.packs; }
    markDirty(); renderAProds();
  });
  // صف المنتج الخفيف: الصورة والاسم والسعر والتوفر، و«تعديل» يفتح كل التفاصيل
  function a2Mini(p){
    var q = qtyOf(p.id), sale = p.old && p.old > p.price;
    return '<div class="arow a2-mini' + (p.stock ? '' : ' off') + '" data-row="' + p.id + '">' +
      '<button class="imgbtn" type="button" data-pick="prod:' + p.id + '" aria-label="تغيير الصورة ' + esc(p.name) + '">' + imgTag(p.img, "") + '</button>' +
      '<button type="button" class="a2-pn" data-a2open="' + p.id + '"><b>' + esc(p.name) + '</b><small>' + esc(p.unit || "") + (sale ? ' · عرض، كان ' + num(p.old) : '') + (q != null ? ' · المخزون ' + num(q) : '') + (p.stock ? '' : ' · غير متوفر') + '</small></button>' +
      '<label class="a2-price"><span>السعر</span><input data-f="price" type="number" min="0" step="0.25" inputmode="decimal" value="' + esc(p.price) + '" aria-label="سعر ' + esc(p.name) + '"></label>' +
      '<label class="a2-sw" title="متوفر"><input type="checkbox" data-f="stock"' + (p.stock ? ' checked' : '') + ' aria-label="' + esc(p.name) + ' متوفر"><span></span></label>' +
      '<button type="button" class="a2-edit" data-a2open="' + p.id + '">تعديل</button>' + asMarkHTML(p.id) + '</div>';
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t = e.target.closest && e.target.closest("[data-a2open]"); if (!t) return;
    var id = t.dataset.a2open || null; aFilter.open = id; renderAProds();
    var r = id && document.querySelector('#aProds [data-row="' + id + '"]'); if (r) r.scrollIntoView({ block: "start", behavior: "smooth" });
  });
  /* ---------- نقل المنتجات بين الأقسام (المالك ٣٠ ديسمبر ٢٠٢٦: «تغير عدد من المنتجات على الأقسام وجعلها أكثر سلاسة») ----------
     تحديد عدة منتجات (يبقى مع تغيير البحث والقسم)، ثم «نقل إلى» ← القسم ← القسم الفرعي. ينحفظ فورًا بحفظة وحدة ومعه «تراجع». */
  var sel = { on: false, ids: {}, to: "", only: false, last: "" }, aNorm = {};
  function catSubs(id){ var c = draft.cats.filter(function(x){ return x.id === id; })[0]; return c && Array.isArray(c.subs) ? c.subs : []; }
  function subOk(p){ return catSubs(p.cat).some(function(x){ return x.id === p.sub; }); }
  function subName(cat, id){ var x = catSubs(cat).filter(function(y){ return y.id === id; })[0]; return x ? x.name : ""; }
  function catName(id){ var c = draft.cats.filter(function(x){ return x.id === id; })[0]; return c ? c.name : ""; }
  function prodsN(n, obj){ var r = n % 100; return n === 1 ? (obj ? "منتجًا واحدًا" : "منتج واحد") : n === 2 ? (obj ? "منتجين" : "منتجان") : num(n) + (r >= 3 && r <= 10 ? " منتجات" : r >= 11 ? " منتجًا" : " منتج"); }
  function mvOk(id){ return id !== "print" && id !== "cartons"; }   // «الكراتين» يعبّي نفسه من خيارات البيع، و«الطباعة» حاسبة: منتج ينتقل لهم ما يطلع للزبون
  function selIds(){ return Object.keys(sel.ids); }
  function aText(p){ var k = [p.name, p.unit, p.bc, p.kw, p.name_en].concat((p.packs || []).map(function(x){ return x.u; }), isCarton(p) ? "كرتون كراتين شدة" : "").join(" "), c = aNorm[p.id]; if (!c || c[0] !== k) c = aNorm[p.id] = [k, normAr(asciiDigits(k))]; return c[1]; }
  function aList(noSub){
    var words = normAr(asciiDigits(aFilter.q)).split(/\s+/).filter(Boolean), offF = OFF_F[aFilter.cat] ? aFilter.cat : "", ss = {}, sb = "";
    if (!offF && aFilter.cat !== "all") { catSubs(aFilter.cat).forEach(function(x){ ss[x.id] = 1; }); if (Object.keys(ss).length && (aFilter.sub === "__none" || ss[aFilter.sub])) sb = aFilter.sub; }
    return draft.products.filter(function(p){
      if (sel.on && !mvOk(p.cat)) return false;
      if (sel.on && sel.only) return !!sel.ids[p.id];
      if (sel.on && sel.to && p.cat === sel.to) return false;
      if (offF) { var ok = offKind(p); if (!ok || (offF !== "__offers" && "__" + ok !== offF)) return false; } else if (aFilter.cat !== "all" && p.cat !== aFilter.cat) return false;
      if (sb && !noSub && (sb === "__none" ? ss[p.sub] : p.sub !== sb)) return false;
      if (!words.length) return true; var h = aText(p); return words.every(function(w){ return h.indexOf(w) > -1; }); });
  }
  function renderASubs(){
    var box = $("aSubs"); if (!box) return; var L = OFF_F[aFilter.cat] || aFilter.cat === "all" || (sel.on && sel.only) ? [] : catSubs(aFilter.cat); box.hidden = !L.length; if (!L.length) { box.innerHTML = ""; return; }
    var n = { "": 0, __none: 0 }, ok = {}; L.forEach(function(x){ ok[x.id] = 1; n[x.id] = 0; }); aList(true).forEach(function(p){ n[""]++; n[ok[p.sub] ? p.sub : "__none"]++; });
    var cur = aFilter.sub === "__none" ? (n.__none ? "__none" : "") : ok[aFilter.sub] ? aFilter.sub : ""; if (cur !== (aFilter.sub || "")) aFilter.sub = cur;
    var x0 = box.scrollLeft, chip = function(id, t){ return '<button type="button" data-asub="' + esc(id) + '" aria-pressed="' + (cur === id) + '">' + esc(t) + ' <small>' + num(n[id]) + '</small></button>'; };
    box.innerHTML = chip("", "الكل") + L.map(function(x){ return chip(x.id, x.name); }).join("") + (n.__none ? chip("__none", "بدون قسم فرعي") : ""); box.scrollLeft = x0;
  }
  function selWhere(p){ var b = subName(p.cat, p.sub); return catName(p.cat) + (b ? " › " + b : ""); }
  function renderSel(all, shown){
    var on = all.length && all.every(function(p){ return sel.ids[p.id]; });
    $("aProds").innerHTML = (sel.to ? '<p class="a2-selto">حدّد المنتجات التي تريد إضافتها إلى «<b>' + esc(catName(sel.to)) + '</b>»</p>' : '') +
      (all.length && (sel.only || aFilter.cat !== "all" || aFilter.q.trim()) ? '<button type="button" class="a2-selall" data-selall aria-pressed="' + !!on + '"><i></i><span>' + (on ? 'إلغاء تحديد الكل' : 'تحديد الكل') + '</span><small>' + prodsN(all.length) + '</small></button>' : '') +
      (all.length ? all.slice(0, shown).map(function(p){ return '<button type="button" class="a2-selrow" role="checkbox" data-selrow="' + esc(p.id) + '" aria-checked="' + !!sel.ids[p.id] + '"><i></i><span class="im">' + imgTag(p.img, "") + '</span><span class="tx"><b>' + esc(p.name) + '</b><small>' + (p.unit ? esc(p.unit) + ' · ' : '') + esc(selWhere(p)) + '</small></span></button>'; }).join("") : '<p class="empty">' + (sel.only ? 'لم تحدد أي منتج بعد.' : (sel.to && aFilter.cat === sel.to ? 'منتجات هذا القسم موجودة فيه من قبل. اختر قسمًا آخر أو «جميع الأقسام».' : 'لا توجد منتجات مطابقة لهذا البحث.')) + '</p>') +
      (all.length > shown ? '<button type="button" class="btn btn-soft" id="aMore" style="justify-self:center">عرض ٤٠ منتجًا إضافيًا (المتبقي ' + num(all.length - shown) + ')</button>' : '');
    var mb = $("aMore"); if (mb) mb.onclick = function(){ aFilter.show = shown + 40; renderAProds(); };
  }
  function selBar(){
    var root = document.querySelector('[data-panel="prods"]'), bar = root && root.querySelector(".a2-selbar"), m = root && root.querySelector("[data-selmode]"); if (!root) return;
    if (m) { m.setAttribute("aria-pressed", String(sel.on)); m.textContent = sel.on ? "إنهاء النقل" : "نقل بين الأقسام"; } root.classList.toggle("selecting", sel.on);
    if (!sel.on) { if (bar) bar.remove(); return; }
    var top = document.querySelector(".adm-top"); if (top) root.style.setProperty("--a2-top", top.offsetHeight + "px");
    if (!bar) { bar = document.createElement("div"); bar.className = "a2-selbar"; bar.innerHTML = '<button type="button" class="x" data-selexit aria-label="إنهاء التحديد">إنهاء</button><button type="button" class="n" data-selshow><b data-selcount>0</b> <span></span></button><button type="button" class="go" data-selmove></button>'; root.appendChild(bar); }
    var n = selIds().length, go = bar.querySelector("[data-selmove]"), sh = bar.querySelector("[data-selshow]");
    bar.querySelector("[data-selcount]").textContent = num(n); sh.querySelector("span").textContent = sel.only ? "رجوع للقائمة" : "محدد"; sh.disabled = !n && !sel.only; sh.setAttribute("aria-pressed", String(sel.only));
    go.disabled = !n; go.textContent = sel.to ? "إضافة إلى «" + catName(sel.to) + "»" : "نقل إلى…";
  }
  function selTop(){ var b = $("aQ") && $("aQ").closest(".card"); if (b) window.scrollTo(0, Math.max(0, b.parentNode.getBoundingClientRect().top + window.scrollY - ((document.querySelector(".adm-top") || {}).offsetHeight || 57) - 12)); }
  function selMode(on, to){ sel.on = on; sel.ids = {}; sel.only = false; sel.to = to || ""; aFilter.open = null; aFilter.show = 0; renderAProds(); }
  function mvClose(){ var x = document.querySelector(".mvs"); if (x) x.remove(); }
  function mvOpen(cat){
    mvClose(); var ids = sel.ids, P = draft.products.filter(function(p){ return ids[p.id]; }); if (!P.length) return;
    var L = cat ? catSubs(cat) : [], cnt = {}, w = document.createElement("div"); draft.products.forEach(function(p){ cnt[p.cat] = (cnt[p.cat] || 0) + 1; });
    if (cat && !L.length) return selMove(cat, "");
    var one = P.every(function(p){ return p.cat === P[0].cat; }) ? P[0].cat : "", C = draft.cats.filter(function(c){ return mvOk(c.id); });
    if (sel.last) C = C.filter(function(c){ return c.id === sel.last; }).concat(C.filter(function(c){ return c.id !== sel.last; }));
    w.className = "sheet mvs"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "نقل المنتجات");
    w.innerHTML = '<div class="mvs-in"><div class="mvs-h">' + (cat && !sel.to ? '<button type="button" class="mvs-b" data-mvback>رجوع</button>' : '') + '<div><b>نقل ' + prodsN(P.length, 1) + '</b><small>' + (cat ? 'اختر القسم الفرعي في «' + esc(catName(cat)) + '»' : 'اختر القسم الجديد') + '</small></div><button type="button" class="mvs-b" data-mvclose>إلغاء</button></div>' +
      '<div class="mvs-th">' + P.slice(0, 7).map(function(p){ return imgTag(p.img, ""); }).join("") + (P.length > 7 ? '<em>+' + num(P.length - 7) + '</em>' : '') + '</div>' +
      (cat ? '<div class="mvs-l">' + L.map(function(x){ return '<button type="button" data-mvsub="' + esc(x.id) + '" data-c="' + esc(cat) + '"><b>' + esc(x.name) + '</b></button>'; }).join("") + '</div>'
        : '<div class="mvs-g">' + C.map(function(c){ return '<button type="button" data-mvcat="' + esc(c.id) + '">' + imgTag(c.img, "") + '<b>' + esc(c.name) + '</b><small>' + (one === c.id ? 'القسم الحالي' : c.id === sel.last ? 'آخر قسم نقلت إليه' : prodsN(cnt[c.id] || 0)) + '</small></button>'; }).join("") + '</div>') + '</div>';
    document.querySelector(".adm").appendChild(w); var f = w.querySelector("[data-mvclose]"); if (f) f.focus();
  }
  function selMove(cat, sub){
    var n = 0; draft.products.forEach(function(p){ if (!sel.ids[p.id] || (p.cat === cat && (p.sub || "") === (sub || ""))) return; p.cat = cat; if (sub) p.sub = sub; else delete p.sub; n++; });
    var had = selIds().length - n; mvClose(); sel.ids = {}; sel.only = false; sel.last = cat; sel.note = n && had ? "، و" + (had === 1 ? "الباقي موجود" : num(had) + " موجودة") + " فيه من قبل" : "";
    if (!n) { renderAProds(); asSay("ok", "المنتجات المحددة موجودة في هذا القسم من قبل."); return; }
    markDirty(); renderAProds(); renderACats(); asFlush(true);
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft || !e.target.closest) return; var t, q = function(s){ return (t = e.target.closest(s)); };
    if (q("[data-selrow]")) { var id = t.dataset.selrow, on = !sel.ids[id]; if (on) sel.ids[id] = 1; else delete sel.ids[id]; t.setAttribute("aria-checked", String(on)); selBar();
      var a = document.querySelector("[data-selall]"); if (a) { var all = aList().every(function(p){ return sel.ids[p.id]; }); a.setAttribute("aria-pressed", String(all)); a.querySelector("span").textContent = all ? "إلغاء تحديد الكل" : "تحديد الكل"; } return; }
    if (q("[data-selall]")) { var L = aList(), full = L.every(function(p){ return sel.ids[p.id]; }); L.forEach(function(p){ if (full) delete sel.ids[p.id]; else sel.ids[p.id] = 1; }); renderAProds(); return; }
    if (q("[data-selmode]")) { selMode(!sel.on); if (sel.on) selTop(); return; }
    if (q("[data-selexit]")) { if (selIds().length && t.dataset.confirm !== "1") { t.dataset.confirm = "1"; t.textContent = "إلغاء التحديد؟"; setTimeout(function(){ if (t.isConnected) { delete t.dataset.confirm; t.textContent = "إنهاء"; } }, 4000); return; } return selMode(false); }
    if (q("[data-selshow]")) { sel.only = !sel.only; aFilter.show = 0; renderAProds(); return; }
    if (q("[data-selmove]")) return mvOpen(sel.to);
    if (q("[data-mvback]")) return mvOpen("");
    if (q("[data-mvclose]") || e.target.classList.contains("mvs")) return mvClose();
    if (q("[data-mvcat]")) return mvOpen(t.dataset.mvcat);
    if (q("[data-mvsub]")) return selMove(t.dataset.c, t.dataset.mvsub);
    if (q("[data-asub]")) { aFilter.sub = t.dataset.asub; aFilter.show = 0; renderAProds(); return; }
    if (q("[data-catopen],[data-catadd]")) { var to = t.dataset.catadd || ""; aFilter.q = ""; $("aQ").value = ""; aFilter.sub = ""; aFilter.cat = to ? "all" : t.dataset.catopen; showTab("prods"); renderAFilter(); selMode(!!to, to); selTop(); if (to) $("aQ").focus({ preventScroll: true }); }
  });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") mvClose(); });
  function subField(p){ var L = catSubs(p.cat); return L.length ? '<label class="wide">القسم الفرعي<select data-f="sub">' + (subOk(p) ? '' : '<option value="" selected disabled>اختر القسم الفرعي</option>') + L.map(function(x){ return '<option value="' + esc(x.id) + '"' + (x.id === p.sub ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join("") + '</select></label>' : ''; }
  function renderAProds(){
    try { renderDrafts(); } catch(e){}
    var shown = aFilter.show || 40, offF = OFF_F[aFilter.cat] ? aFilter.cat : "", all = aList();
    renderASubs(); selBar();
    if (sel.on) { renderSel(all, shown); return; }
    var list = all.slice(0, shown);
    var offHint = offF ? '<p class="hint" style="background:#FFF4EA;border-radius:12px;padding:10px 12px">🔥 <b>' + num(all.length) + ' منتج عليه عرض</b>. الخصم: غيّر «السعر» و«قبل الخصم» (امسح «قبل الخصم» لإزالة العرض). وعروض الكمية من «خيارات بيع إضافية»، وعروض «اختر من أي نوع» من تبويب العروض.</p>' : '';
    $("aProds").innerHTML = offHint + (all.length > 40 ? '<p class="hint">' + num(all.length) + ' منتج' + (all.length > shown ? '، معروض أولًا ' + num(shown) + '. استخدم البحث أو القسم للوصول إلى المنتج بسرعة.' : '') + '</p>' : '') + (list.length ? list.map(function(p){
      if (aFilter.open !== p.id) return a2Mini(p);
      return '<div class="a2-full arow' + (p.stock ? '' : ' off') + '" data-row="' + p.id + '">' +
        '<div class="a2-fullhead"><b>تعديل المنتج</b><button type="button" class="btn btn-soft sm" data-a2open="">تم، إغلاق</button></div>' + asMarkHTML(p.id) +
        '<button class="imgbtn" type="button" data-pick="prod:' + p.id + '" aria-label="تغيير الصورة ' + esc(p.name) + '">' + imgTag(p.img, "") + '</button>' +
        '<label>الاسم<input data-f="name" value="' + esc(p.name) + '"></label>' +
        '<label>الاسم بالإنجليزية<input data-f="name_en" value="' + esc(p.name_en || "") + '" dir="ltr"></label>' +
        unitFields(p) + packsFields(p) +
        '<label>الوحدة بالإنجليزية<input data-f="unit_en" value="' + esc(p.unit_en || "") + '" dir="ltr"></label>' +
        '<label>الباركود <small>(لأمين الصندوق، امسحه هنا)</small><input data-f="bc" value="' + esc(p.bc || "") + '" dir="ltr" inputmode="numeric" autocomplete="off" placeholder="اختياري"></label>' +
        '<label>السعر<input data-f="price" type="number" min="0" step="0.25" inputmode="decimal" value="' + esc(p.price) + '"></label>' +
        '<label>قبل الخصم<input data-f="old" type="number" min="0" step="0.25" inputmode="decimal" value="' + esc(p.old || "") + '" placeholder="—"></label>' +
        '<label class="wide">القسم<select data-f="cat">' + catOptions(p.cat, 1) + '</select></label><span class="wide" data-subwrap style="display:contents">' + subField(p) + '</span>' +
        '<label>الكمية في المخزون<input data-f="qty" type="number" min="0" step="1" inputmode="numeric" value="' + (qtyOf(p.id) == null ? '' : qtyOf(p.id)) + '" placeholder="' + (STK_OK ? 'بدون عدّ' : 'يتطلب قاعدة بيانات الطلبات') + '"' + (STK_OK ? '' : ' disabled') + (qtyOf(p.id) != null && qtyOf(p.id) <= (draft.store.lowAt == null ? 3 : draft.store.lowAt) ? ' class="lowq"' : '') + '></label>' +
        '<label>سعر الشراء' + marginTag(p) + '<input data-f="cost" type="number" min="0" step="0.05" inputmode="decimal" value="' + (costOf(p.id) == null ? '' : costOf(p.id)) + '" placeholder="' + (STK_OK ? 'سري، لا يراه الزبون' : 'يتطلب قاعدة بيانات الطلبات') + '"' + (STK_OK ? '' : ' disabled') + '></label>' +
        '<label class="wide">موقعه في المتجر <small>(يظهر للمندوب)</small><input data-f="loc" value="' + esc(p.loc || "") + '" placeholder="' + esc((catOf(p.cat) || {}).loc || "مثال: ثلاجة الألبان · الممر ٢ · الرف الثالث") + '"></label>' +
        '<label class="wide">تحقق قبل أخذه <small>(افصل بفاصلة)</small><input data-f="checks" value="' + esc(p.checks || "") + '" placeholder="مثال: العلبة صفراء، ٢٠٠ غرام وليست الكبيرة، تحقق من تاريخ الانتهاء"></label>' +
        '<label>الحد الأقصى لكل طلب<input data-f="max" type="number" min="0" step="1" inputmode="numeric" value="' + esc(p.max || "") + '" placeholder="بدون حد"></label>' +
        '<div class="tools wide"><label class="chk"><input type="checkbox" data-f="stock"' + (p.stock ? ' checked' : '') + '>متوفر</label>' +
        '<label class="chk" title="يختار الزبون عدد الكيلوغرامات أو المبلغ بالريال، والسعر هنا لكل كيلو"><input type="checkbox" data-f="wt"' + (p.w ? ' checked' : '') + '>يُباع بالوزن (كيلو)</label>' +
        '<input data-f="badge" value="' + esc(p.badge || "") + '" placeholder="شارة: يُخبز يوميًا" aria-label="شارة المنتج" style="width:150px">' +
        '<button class="btn btn-soft sm" type="button" data-sugg="' + p.id + '">المقترحات' + (p.sugg && p.sugg.length ? ' (' + p.sugg.length + ')' : '') + '</button>' +
        mvBtns('prod', p.id) + '<button class="del" type="button" data-del-prod="' + p.id + '">حذف</button></div></div>';
    }).join("") : '<p class="empty">لا توجد منتجات مطابقة لهذا البحث.</p>') + (all.length > shown ? '<button type="button" class="btn btn-soft" id="aMore" style="justify-self:center">عرض ٤٠ منتجًا إضافيًا (المتبقي ' + num(all.length - shown) + ')</button>' : '');
    var mb = $("aMore"); if (mb) mb.onclick = function(){ aFilter.show = shown + 40; renderAProds(); };
  }
  /* ----- استيراد ملف أصناف الكاشير (Excel): يختار الأهم، يوزعهم على الأقسام، والتكلفة والمخزون تنحفظ سرية ----- */
  var imp = { plan: null, file: "", busy: false, msg: "" };
  function loadScript(src){ return new Promise(function(ok, no){ var x = document.createElement("script"); x.src = src; x.onload = ok; x.onerror = no; document.head.appendChild(x); }); }
  function importLibs(){
    var a = window.XLSX ? Promise.resolve() : loadScript("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js").catch(function(){ return loadScript("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"); });
    var b = window.catalogPlan ? Promise.resolve() : loadScript("tools/catalog.js?v=6");
    return Promise.all([a, b]);
  }
  function impCatName(id){ var c = draft.cats.filter(function(x){ return x.id === id; })[0]; if (c) return c.name; var r = (window.CATALOG_RULES || []).filter(function(x){ return x[0] === id; })[0]; return r ? r[1] : "المنزل والمنوعات"; }
  function impOpts(){ var st = draft.store || S; return { limit: Number(S.importLimit) || 3000, cats: draft.cats, must: Array.isArray(st.importMust) ? st.importMust : [], zero: !!st.importZero }; }
  function renderImport(){
    var box = $("aImport"); if (!box) return;
    var P = imp.plan, lim = Number(S.importLimit) || 3000;
    var h = '<h2>استيراد الأصناف من ملف نقطة البيع</h2><p class="hint">ارفع ملف Excel الخاص ببرنامج نقطة البيع (رقم الصنف، والاسم، والوحدة، والكمية، والتكلفة، وسعر البيع). نختار الأهم بحسب الكمية وقيمة المخزون، ونوزعها على الأقسام استنادًا إلى أسمائها. تُحفظ التكلفة والكمية بسرية ولا يراها الزبون. وعند رفع الملف مجددًا يُحدَّث المخزون والتكلفة والأسعار للأصناف الموجودة.</p>' +
      '<div class="adm-tools"><label class="btn btn-ink" style="cursor:pointer;color:#fff;flex:0 0 auto">' + (imp.busy ? 'جارٍ القراءة…' : 'اختر ملف Excel') + '<input type="file" id="impFile" accept=".xlsx,.xls,.csv" hidden></label><label>عدد المنتجات في الموقع<input id="impLimit" type="number" min="50" max="12000" step="50" value="' + lim + '" style="width:110px"></label>' +
      '<label>كلمات يجب إضافتها (افصل بفاصلة)<input id="impMust" type="text" value="' + esc(impOpts().must.join("، ")) + '" placeholder="ليز، بطاطس، تسالي" style="min-width:230px"></label>' +
      '<label style="display:flex;gap:8px;align-items:center"><input id="impZero" type="checkbox"' + (impOpts().zero ? ' checked' : '') + '> أضف حتى الأصناف التي مخزونها صفر (تظهر «نفد» للزبون)</label></div>' +
      (imp.msg ? '<p class="status' + (imp.err ? ' err' : '') + '">' + imp.msg + '</p>' : '');
    if (P) {
      var sk = Object.keys(P.skipped).map(function(k){ return '<li>' + esc(k) + ': <b>' + num(P.skipped[k]) + '</b></li>'; }).join("");
      var withPrice = P.pick.length - P.noPrice;
      h += '<div class="imp-sum"><p>يحتوي الملف على <b>' + num(P.rows) + '</b> صنف. يصلح للموقع <b>' + num(P.eligible) + '</b>' + (sk ? '، وأُزيل:</p><ul>' + sk + '</ul>' : '.</p>') +
        '<p>يضم الموقع حاليًا ' + num(draft.products.length) + ' منتج، والحد الأقصى ' + num(P.limit) + '، فاخترنا <b>' + num(P.pick.length) + '</b> صنفًا جديدًا (الأهم فالأهم):</p>' +
        '<div class="imp-cats">' + Object.keys(P.perCat).sort(function(a, b){ return P.perCat[b] - P.perCat[a]; }).map(function(id){ return '<span>' + esc(impCatName(id)) + ' <b>' + num(P.perCat[id]) + '</b></span>'; }).join("") + '</div>' +
        (P.needCats.length ? '<p class="hint">سيُضاف قسم جديد: ' + P.needCats.map(function(c){ return esc(c.name); }).join("، ") + '.</p>' : '') +
        (P.must && Object.keys(P.must).length ? '<p>الكلمات المطلوبة: ' + Object.keys(P.must).map(function(w){ return esc(w) + ' <b>' + num(P.must[w]) + '</b>' + (P.must[w] ? '' : ' (لم نجد شيئًا)'); }).join('، ') + '. أُدرجت أولًا بغض النظر عن ترتيبها.</p>' : '') +
        (P.update.length ? '<p>و<b>' + num(P.update.length) + '</b> منتج موجود مسبقًا سيُحدَّث مخزونه وتكلفته' + ' (وسعره إذا تغيّر).</p>' : '') +
        (P.noPrice ? '<p class="status err">' + num(P.noPrice) + ' صنف من المختارة لا يملك سعر بيع في الملف، ولذلك لن يُضاف. نزّل القائمة أدناه، وأكمل عمود «سعر البيع» (ويمكنك تغيير «القسم»)، ثم ارفعها هنا.</p>' : '') +
        '<div class="actions"><button type="button" class="btn btn-brand" id="impApply"' + (withPrice || P.update.length ? '' : ' disabled') + '>اعتماد: أضف ' + num(withPrice) + (P.update.length ? ' وحدّث ' + num(P.update.length) : '') + '</button><button type="button" class="btn btn-soft" id="impSheet">نزّل قائمة الأصناف المختارة (Excel)</button><button type="button" class="btn btn-ghost" id="impCancel">إلغاء</button></div></div>';
    }
    box.innerHTML = h;
    $("impFile").onchange = function(){ var f = this.files && this.files[0]; if (f) importRead(f); };
    var impReplan = function(){ if (imp.rows) { imp.plan = catalogPlan(imp.rows, draft.products, impOpts()); renderImport(); } };
    $("impMust").onchange = function(){ var w = this.value.split(/[,،\n]+/).map(function(x){ return x.trim(); }).filter(Boolean).slice(0, 30); S.importMust = w; if (draft.store) draft.store.importMust = w; impReplan(); };
    $("impZero").onchange = function(){ S.importZero = this.checked; if (draft.store) draft.store.importZero = this.checked; impReplan(); };
    $("impLimit").onchange = function(){ var v = Math.max(50, Math.min(12000, Math.round(Number(this.value) || 3000))); S.importLimit = v; if (draft.store) draft.store.importLimit = v; impReplan(); };
    if (!P) return;
    $("impCancel").onclick = function(){ imp.plan = null; imp.rows = null; imp.msg = ""; renderImport(); };
    $("impSheet").onclick = function(){
      var head = ["رقم الصنف", "اسم الصنف", "الوحدة", "الكمية المتوفرة", "التكلفة", "القسم", "سعر البيع"];
      var rows = P.pick.map(function(x){ return [x.code, x.name, x.unit, x.qty, x.cost, impCatName(x.catId), x.price > 0 ? x.price : null]; });
      var ws = XLSX.utils.aoa_to_sheet([head].concat(rows)); ws["!cols"] = [{ wch: 16 }, { wch: 46 }, { wch: 8 }, { wch: 10 }, { wch: 9 }, { wch: 18 }, { wch: 10 }];
      var wb = XLSX.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] }; XLSX.utils.book_append_sheet(wb, ws, "الأصناف"); XLSX.writeFile(wb, "أصناف-الموقع-أكمل-سعر-البيع.xlsx");
    };
    $("impApply").onclick = function(){
      var ap = catalogApply(P, draft.products);
      P.needCats.forEach(function(c){ if (!draft.cats.some(function(x){ return x.id === c.id; })) draft.cats.push(Object.assign({ img: "" }, c)); });
      var mcat = draft.cats.filter(function(x){ return x.id === "misc"; })[0]; if (mcat && !Array.isArray(mcat.subs) && window.CATALOG_SUBS && ap.added.some(function(p){ return p.sub; })) mcat.subs = CATALOG_SUBS.slice();
      draft.products = draft.products.concat(ap.added);
      Object.keys(ap.stock).forEach(function(id){ stockEdit[id] = ap.stock[id]; });
      Object.keys(ap.costs).forEach(function(id){ costEdit[id] = ap.costs[id]; });
      imp.plan = null; imp.rows = null; imp.err = false;
      imp.msg = 'أُضيف ' + num(ap.added.length) + ' منتج' + (P.update.length ? ' وحُدّث ' + num(P.update.length) : '') + (ap.priced ? ' (تغيّر سعر ' + num(ap.priced) + ')' : '') + '. راجعها، ثم اضغط «انشرها في الموقع».';
      as.hold = "import"; markDirty(); renderImport(); aFilter.show = 0; renderAProds();
    };
  }
  function importRead(f){
    imp.busy = true; imp.msg = ""; imp.err = false; imp.plan = null; renderImport();
    importLibs().then(function(){ return f.arrayBuffer(); }).then(function(buf){
      var wb = XLSX.read(buf, { type: "array", cellDates: true }), aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true });
      var r = catalogRows(aoa); imp.busy = false;
      if (r.error) { imp.err = true; imp.msg = "لم نجد سطر العناوين في الملف. يجب أن يحتوي على عمود «اسم الصنف» وعمود «رقم الصنف» أو «الكمية»."; renderImport(); return; }
      imp.rows = r.rows; imp.file = f.name;
      imp.plan = catalogPlan(r.rows, draft.products, impOpts());
      if (r.cols.indexOf("price") < 0) imp.msg = "لا يحتوي الملف على عمود «سعر البيع»: يمكنك معاينة ما سيُضاف، لكن الإضافة تتطلب السعر.";
      renderImport();
    }).catch(function(){ imp.busy = false; imp.err = true; imp.msg = "تعذرت قراءة الملف (تأكد أنه ملف Excel وأن الاتصال بالإنترنت يعمل)."; renderImport(); });
  }
  function pOpts(sel){ return draft.cats.map(function(c){ var ps = draft.products.filter(function(p){ return p.cat === c.id; }); if (!ps.length) return ""; return '<optgroup label="' + esc(c.name) + '">' + ps.map(function(p){ return '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(p.name) + ' · ' + num(p.price) + ' ر.س</option>'; }).join("") + '</optgroup>'; }).join(""); }
  // قائمة منتجات بالآلاف داخل كل اختيار تثقّل الصفحة: نحط المنتج المختار بس، والقائمة الكاملة تنبني أول ما تفتحها
  function pOptsLazy(sel){ var p = dById(sel); return '<option value="' + esc(sel || "") + '" selected>' + (p ? esc(p.name) + ' · ' + num(p.price) + ' ر.س' : '—') + '</option>'; }
  ["mousedown", "focusin", "touchstart", "keydown"].forEach(function(ev){ document.addEventListener(ev, function(e){ var t = e.target && e.target.closest && e.target.closest("select[data-lazyp]"); if (!t) return; t.removeAttribute("data-lazyp"); t.innerHTML = pOpts(t.value); }, true); });
  var dealQ = "";
  function dealResults(){ var box = $("dealRes"); if (!box) return; var st = draft.store, words = normAr(dealQ).split(/\s+/).filter(Boolean);
    if (!words.length) { box.innerHTML = ""; return; }
    var ids = (st.deal95 && st.deal95.ids) || [], out = [];
    for (var i = 0; i < draft.products.length && out.length < 24; i++) { var p = draft.products[i], h = normAr(p.name + " " + (p.bc || "")); if (ids.indexOf(p.id) < 0 && words.every(function(w){ return h.indexOf(w) > -1; })) out.push(p); }
    box.innerHTML = out.length ? out.map(function(p){ return '<button type="button" class="chip" data-dealtoggle="' + p.id + '" aria-pressed="false">' + imgTag(p.img, "") + esc(p.name) + '</button>'; }).join("") : '<span class="hint">لا يوجد منتج بهذا الاسم.</span>';
  }
  document.addEventListener("input", function(e){ if (e.target.id === "dealQ") { dealQ = e.target.value; dealResults(); } if (e.target.id === "prPages") { PR.pages = asciiDigits(e.target.value).replace(/\D/g, "").slice(0, 5); var sm = $("prSum"); if (sm) sm.innerHTML = printSumHTML(); } });
  // تبويب «العروض»: كل المنتجات اللي عليها عرض في مكان واحد (طلب المالك ١٤ نوفمبر ٢٠٢٦)
  var offQ = "", offN = 40, offTab = "";
  function renderOffProds(){
    var box = $("aOffProds"); if (!box) return;
    if (!$("offCss")) { var cs = document.createElement("style"); cs.id = "offCss"; cs.textContent = ".offlist{display:grid;gap:8px}.offrow{display:grid;grid-template-columns:48px 1fr auto;grid-template-areas:'im t pr' 'im bt bt';gap:4px 10px;align-items:center;padding:8px;border:1px solid var(--line);border-radius:14px;background:#fff}.offrow.off{opacity:.55}.offrow .im{grid-area:im;width:48px;height:48px;border-radius:10px;overflow:hidden;background:var(--tile)}.offrow .im img{width:100%;height:100%;object-fit:contain}.offrow .t{grid-area:t;display:grid;min-width:0}.offrow .nm{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.offrow .t small{color:var(--muted)}.offrow .pr{grid-area:pr;text-align:end;font-size:13.5px}.offrow .pr b{color:var(--sale,#F2335B)}.offrow .pr s{color:var(--muted);font-size:12px}.offrow .bt{grid-area:bt;display:flex;gap:6px;justify-content:flex-end}"; document.head.appendChild(cs); }
    var all = draft.products.filter(function(p){ return offKind(p); }), lab = { sale: "خصم", qty: "عرض كمية", grp: "اختر من أي نوع" };
    var cnt = { "": all.length, sale: 0, qty: 0, grp: 0 }; all.forEach(function(p){ cnt[offKind(p)]++; });
    var ow = normAr(asciiDigits(offQ)).split(/\s+/).filter(Boolean), list = all.filter(function(p){ return (!offTab || offKind(p) === offTab) && ow.every(function(w){ return aText(p).indexOf(w) > -1; }); });
    var line = function(p){ var k = offKind(p), pk = k === "qty" ? (p.packs || []).filter(function(x){ return Number(x.n) > 1 && Number(x.price) > 0; })[0] : null, g = k === "grp" ? (draft.store.groups || []).filter(function(x){ return (x.ids || []).indexOf(p.id) > -1; })[0] : null;
      var price = k === "sale" ? '<b>' + num(p.price) + '</b> <s>' + num(p.old) + '</s>' : pk ? '<b>' + num(pk.n) + ' بـ ' + num(pk.price) + '</b> <s>' + num(pk.n * p.price) + '</s>' : g ? '<b>' + num(g.n) + ' بـ ' + num(g.price) + '</b> <small>(' + esc(g.name || "") + ')</small>' : '';
      return '<div class="offrow' + (p.stock === false ? ' off' : '') + '"><span class="im">' + imgTag(p.img, "") + '</span><span class="t"><b class="nm">' + esc(p.name) + '</b><small>' + lab[k] + (p.stock === false ? ' · نفد' : '') + '</small></span><span class="pr">' + price + '</span>' +
        '<span class="bt"><button type="button" class="btn btn-soft sm" data-offedit="' + esc(p.id) + '">تعديل</button>' + (k === "sale" ? '<button type="button" class="btn btn-soft sm" data-offrm="' + esc(p.id) + '">إزالة الخصم</button>' : '') + '</span></div>'; };
    var tab = function(id, t){ return '<button type="button" class="chip" data-offtab="' + id + '" aria-pressed="' + (offTab === id) + '">' + t + ' (' + num(cnt[id]) + ')</button>'; };
    box.innerHTML = '<h2>🔥 منتجات العروض <small style="font-weight:600;color:var(--muted)">' + num(all.length) + ' منتج</small></h2><p class="hint">جميع المنتجات التي عليها عروض. زر «تعديل» يفتحها في صفحة المنتجات، و«إزالة الخصم» يعيدها إلى سعرها العادي.</p>' +
      '<div class="chips" style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">' + tab("", "الكل") + tab("sale", "خصم") + tab("qty", "عرض كمية") + tab("grp", "اختر من أي نوع") + '</div>' +
      (all.length > 12 ? '<input class="search" id="offQ" type="search" placeholder="ابحث في العروض…" aria-label="البحث في العروض" value="' + esc(offQ) + '" style="margin-bottom:10px">' : '') +
      (list.length ? '<div class="offlist">' + list.slice(0, offN).map(line).join("") + '</div>' + (list.length > offN ? '<button type="button" class="btn btn-soft" data-offmore style="margin-top:10px;width:100%">عرض المزيد (' + num(list.length - offN) + ')</button>' : '') : '<p class="empty">' + (ow.length ? 'لا يوجد عرض بهذا الاسم.' : 'لا توجد منتجات من هذا النوع.') + '</p>');
    if ($("offQ")) $("offQ").oninput = function(){ offQ = this.value; offN = 40; var c = this.selectionStart; renderOffProds(); var n = $("offQ"); n.focus({ preventScroll: true }); try { n.setSelectionRange(c, c); } catch(e){} };
  }
  document.addEventListener("click", function(e){
    var t;
    if ((t = e.target.closest("[data-offtab]"))) { offTab = t.dataset.offtab; offN = 40; renderOffProds(); return; }
    if (e.target.closest("[data-offmore]")) { offN += 80; renderOffProds(); return; }
    if ((t = e.target.closest("[data-offrm]"))) { var p = dById(t.dataset.offrm); if (p) { p.price = Number(p.old) || p.price; delete p.old; markDirty(); renderOffProds(); renderAFilter(); renderAProds(); } return; }
    if ((t = e.target.closest("[data-offedit]"))) { var q = dById(t.dataset.offedit); if (q) { aFilter.q = q.name; aFilter.cat = "all"; aFilter.show = 0; showTab("prods"); $("aQ").value = q.name; renderAFilter(); renderAProds(); } return; }
  });
  function renderPromos(){
    var st = draft.store;
    st.deal95 = st.deal95 || { on: false, min: 250, price: 0.95, limit: 1, ids: [] };
    st.daily = st.daily || { on: false, limit: 2, list: [] };
    var dl = st.deal95, dy = st.daily;
    var todayIdx = (function(){ var l = dy.list.filter(function(x){ var p = dById(x.id); return p && p.stock && x.price > 0; }); if (!l.length) return null; var d = new Date(); return l[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % l.length]; })();
    var todayP = todayIdx && dById(todayIdx.id);
    $("aPromos").innerHTML = '<h2>العروض</h2>' +
      '<div class="pbox"><div class="sec-head" style="margin:0"><b>عروض السعر الرمزي (مثل ٩٥ هللة)</b><label class="chk"><input type="checkbox" data-promo="dl.on"' + (dl.on ? ' checked' : '') + '>مفعّل</label></div>' +
      '<p class="hint">منتجات تُباع بسعر رمزي، وتُتاح للزبون فقط عند تجاوز سلته المبلغ الذي تحدده.</p>' +
      '<div class="fields"><label>تُتاح فوق (ريال)<input type="number" min="0" step="1" inputmode="decimal" data-promo="dl.min" value="' + esc(dl.min) + '"></label>' +
      '<label>سعر المنتج في العرض (ريال)<input type="number" min="0" step="0.05" inputmode="decimal" data-promo="dl.price" value="' + esc(dl.price) + '"></label>' +
      '<label>الحد الأقصى لكل منتج (٠ = بدون حد)<input type="number" min="0" step="1" inputmode="numeric" data-promo="dl.limit" value="' + esc(dl.limit) + '"></label></div>' +
      '<b style="font-size:.85rem">منتجات العرض (' + num(dl.ids.length) + ')</b><div class="pick">' + (dl.ids.length ? dl.ids.map(dById).filter(Boolean).map(function(p){ return '<button type="button" class="chip" data-dealtoggle="' + p.id + '" aria-pressed="true">' + imgTag(p.img, "") + esc(p.name) + '</button>'; }).join("") : '<span class="hint">لم تختر منتجات حتى الآن.</span>') + '</div>' +
      '<input class="search" id="dealQ" type="search" placeholder="ابحث عن منتج لإضافته إلى العرض…" value="' + esc(dealQ) + '" aria-label="البحث عن منتج للعرض" style="margin-top:8px"><div class="pick" id="dealRes"></div></div>' +
      '<div class="pbox"><div class="sec-head" style="margin:0"><b>عرض اليوم</b><label class="chk"><input type="checkbox" data-promo="dy.on"' + (dy.on ? ' checked' : '') + '>مفعّل</label></div>' +
      '<p class="hint">ضع قائمة منتجات بأسعار العرض. يظهر واحد منها يوميًا بالترتيب، ويتغيّر تلقائيًا عند الساعة ١٢ منتصف الليل.' + (todayP ? ' عرض اليوم حاليًا: <b>' + esc(todayP.name) + '</b> بـ ' + num(todayIdx.price) + ' ر.س.' : '') + '</p>' +
      '<div class="fields"><label>الحد الأقصى لكل طلب (٠ = بدون حد)<input type="number" min="0" step="1" inputmode="numeric" data-promo="dy.limit" value="' + esc(dy.limit) + '"></label></div>' +
      '<div class="alist">' + dy.list.map(function(x, i){ var p = dById(x.id); return '<div class="drow"><span class="dn">' + (i + 1) + '</span><label>المنتج<select data-daily="' + i + '" data-k="id" data-lazyp="1">' + pOptsLazy(x.id) + '</select></label><label>سعر العرض' + (p ? ' (الأصلي ' + num(p.price) + ')' : '') + '<input type="number" min="0" step="0.25" inputmode="decimal" data-daily="' + i + '" data-k="price" value="' + esc(x.price) + '"></label><button class="del" type="button" data-dailydel="' + i + '">حذف</button></div>'; }).join("") + '</div>' +
      '<button class="btn btn-soft" type="button" id="addDaily" style="justify-self:start">+ أضف يومًا</button></div>';
  }
  document.addEventListener("input", onPromoInput);
  document.addEventListener("change", onPromoInput);
  function onPromoInput(e){
    if (mode !== "admin" || !draft) return;
    var t = e.target, st = draft.store;
    if (t.dataset.promo) { var k = t.dataset.promo.split("."), o = k[0] === "dl" ? st.deal95 : st.daily;
      o[k[1]] = t.type === "checkbox" ? t.checked : Number(t.value || 0); markDirty(); return; }
    if (t.dataset.daily) { var x = st.daily.list[Number(t.dataset.daily)]; if (!x) return;
      x[t.dataset.k] = t.dataset.k === "price" ? Number(t.value || 0) : t.value; delete x.nw; markDirty(); if (e.type === "change") renderPromos(); }
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t, st = draft.store;
    if ((t = e.target.closest("[data-dealtoggle]"))) { var id = t.dataset.dealtoggle, ids = st.deal95.ids, i = ids.indexOf(id);
      if (i > -1) ids.splice(i, 1); else ids.push(id); markDirty(); renderPromos(); dealResults(); return; }
    if ((t = e.target.closest("[data-dailydel]"))) { st.daily.list.splice(Number(t.dataset.dailydel), 1); markDirty(); renderPromos(); return; }
    if (e.target.closest("#addDaily")) { var p = draft.products[0]; st.daily.list.push({ id: p.id, price: Math.round(p.price * 0.8 * 4) / 4, nw: 1 }); markDirty(); renderPromos(); }
  });
  function dById(id){ for (var i=0;i<draft.products.length;i++) if (draft.products[i].id === id) return draft.products[i]; return null; }
  function onAdminInput(e){
    if (mode !== "admin" || !draft) return;
    var t = e.target;
    if (t.dataset.catName) { draft.cats.forEach(function(c){ if (c.id === t.dataset.catName) c.name = t.value; }); markDirty(); return; }
    if (t.dataset.catSoon) { draft.cats.forEach(function(c){ if (c.id === t.dataset.catSoon) { if (t.checked) c.soon = true; else delete c.soon; } }); markDirty(); return; }
    if (t.dataset.catLoc) { draft.cats.forEach(function(c){ if (c.id === t.dataset.catLoc) { if (t.value.trim()) c.loc = t.value; else delete c.loc; } }); markDirty(); return; }
    if (t.dataset.catNameEn) { draft.cats.forEach(function(c){ if (c.id === t.dataset.catNameEn) { if (t.value.trim()) c.name_en = t.value; else delete c.name_en; } }); markDirty(); return; }
    var row = t.closest("[data-row]"); if (!row || !(t.dataset.f || t.dataset.pf)) return;
    var p = dById(row.dataset.row), f = t.dataset.f;
    if (f === "stock") { p.stock = t.checked; row.classList.toggle("off", !t.checked); }
    else if (f === "wt") { if (t.checked) { p.w = 1; if (!p.unit) p.unit = "كيلو"; } else delete p.w; }
    else if (f === "price") p.price = Number(t.value || 0);
    else if (f === "old") { var v = Number(t.value || 0); if (v) p.old = v; else delete p.old; }
    else if (f === "cost") { costEdit[p.id] = t.value === "" ? null : Math.max(0, Number(t.value) || 0); var mt = row.querySelector(".mtag"); if (mt) mt.outerHTML = marginTag(p); else { var lb = t.closest("label"); if (lb) lb.insertAdjacentHTML("afterbegin", ""); } }
    else if (f === "qty") { stockEdit[p.id] = t.value === "" ? null : Math.max(0, Math.floor(Number(t.value) || 0)); }
    else if (f === "loc" || f === "checks") { if (t.value.trim()) p[f] = t.value; else delete p[f]; }
    else if (f === "max") { var mx = Math.floor(Number(t.value || 0)); if (mx > 0) p.max = mx; else delete p.max; }
    else if (f === "badge") { if (t.value.trim()) p.badge = t.value.trim(); else delete p.badge; }
    else if (f === "name_en" || f === "unit_en") { if (t.value.trim()) p[f] = t.value; else delete p[f]; }
    else if (f === "bc") { var bv = t.value.replace(/[^\w,، -]/g, "").trim(); if (bv) p.bc = bv; else delete p.bc; }
    else if (t.dataset.pf) {
      var pr = t.closest("[data-pk]"), i = Number(pr.dataset.pk), x = p.packs && p.packs[i]; if (!x) return;
      var kd = pr.querySelector('[data-pf="kind"]').value, nn = Math.floor(Number(pr.querySelector('[data-pf="n"]').value) || 0);
      x.n = nn; x.price = Math.max(0, Number(pr.querySelector('[data-pf="price"]').value) || 0); x.u = unitText(kd, nn);
    }
    else if (f === "ukind" || f === "upack") {
      var kind = row.querySelector('[data-f="ukind"]').value, n = Math.floor(Number(row.querySelector('[data-f="upack"]').value) || 0);
      var packs = kind !== "حبة" && kind !== "كيلو" && kind !== "other";
      row.querySelector("[data-upack]").hidden = !packs; row.querySelector("[data-uother]").hidden = kind !== "other";
      if (kind !== "other") { p.unit = unitText(kind, packs ? n : 0); row.querySelector('[data-f="unit"]').value = p.unit; }
    }
    else if (f === "cat") { if (p.cat === t.value) return; p.cat = t.value; delete p.sub; var sw = row.querySelector("[data-subwrap]"); if (sw) sw.innerHTML = subField(p); }
    else if (f === "sub") { if (t.value) p.sub = t.value; else delete p.sub; }
    else p[f] = t.value;
    markDirty();
    if (f === "cat") renderACats();
  }
  document.addEventListener("input", onAdminInput);
  document.addEventListener("change", function(e){ if (e.target.dataset && (e.target.dataset.f === "cat" || e.target.dataset.f === "sub" || e.target.dataset.f === "stock" || e.target.dataset.f === "wt" || e.target.dataset.f === "ukind")) onAdminInput(e); });
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t;
    if ((t = e.target.closest("[data-pick]"))) { pickTarget = t.dataset.pick; openPicker(); return; }
    if ((t = e.target.closest("[data-sugg]"))) { var sp = dById(t.dataset.sugg); ppOpen("مقترحات: " + sp.name, "المنتجات التي تظهر للزبون أسفل «يحلى معه» في صفحة هذا المنتج، بالترتيب الذي تختاره.", sp.sugg || [], function(ids){ if (ids.length) sp.sugg = ids; else delete sp.sugg; renderAProds(); }, sp.id); return; }
    if ((t = e.target.closest("[data-gostock]"))) { var gp = dById(t.dataset.gostock); aFilter.q = gp.name; aFilter.cat = "all"; showTab("prods"); $("aQ").value = gp.name; renderAFilter(); renderAProds(); return; }
    if ((t = e.target.closest("[data-del-prod]"))) {
      if (t.dataset.confirm !== "1") { t.dataset.confirm = "1"; t.textContent = "هل أنت متأكد؟ اضغط مرة أخرى"; return; }
      draft.products = draft.products.filter(function(p){ return p.id !== t.dataset.delProd; }); markDirty(); renderAProds(); renderACats(); return;
    }
    if ((t = e.target.closest("[data-del-cat]")) && !t.disabled) {
      if (t.dataset.confirm !== "1") { t.dataset.confirm = "1"; t.textContent = "هل أنت متأكد؟ اضغط مرة أخرى"; return; }
      draft.cats = draft.cats.filter(function(c){ return c.id !== t.dataset.delCat; }); markDirty(); renderACats(); renderAFilter(); return;
    }
    if ((t = e.target.closest("[data-img]"))) { setPicked(t.dataset.img); }
  });
  function openPicker(){
    var used = {}; draft.products.forEach(function(p){ used[p.img] = 1; });
    var keys = Object.keys(draft.imgs).filter(function(k){ return k !== "logo" && isPhoto(k); });
    keys.sort(function(a,b){ return (isPhoto(b) ? 1 : 0) - (isPhoto(a) ? 1 : 0); });
    $("pickGrid").innerHTML = keys.map(function(k){ return '<button type="button" data-img="' + k + '">' + '<img src="' + draft.imgs[k] + '" alt=""' + (isPhoto(k) ? ' class="photo"' : '') + '></button>'; }).join("");
    $("pickSheet").hidden = false;
  }
  function setPicked(k){
    var parts = pickTarget.split(":");
    if (parts[0] === "ban") { beObj(parts[1]).img = k; banOpen[parts[1]] = true; markDirty(); renderBans(); return; }
    if (parts[0] === "cat") draft.cats.forEach(function(c){ if (c.id === parts[1]) c.img = k; });
    else { var p = dById(parts[1]); if (p) p.img = k; }
    markDirty(); $("pickSheet").hidden = true; renderACats(); renderAProds();
  }
  function onUpload(){
    var f = this.files && this.files[0]; this.value = "";
    if (!f) return;
    var r = new FileReader();
    r.onload = function(){
      var im = new Image();
      im.onload = function(){
        var max = String(pickTarget).indexOf("ban:") === 0 ? 1200 : 360, sc = Math.min(1, max / Math.max(im.width, im.height));
        var c = document.createElement("canvas"); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
        var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im, 0, 0, c.width, c.height);
        var url = c.toDataURL("image/webp", 0.78); if (url.indexOf("image/webp") < 0) url = c.toDataURL("image/jpeg", 0.8);
        var k = uid("u"); draft.imgs[k] = url; setPicked(k);
      };
      im.onerror = function(){ $("aStatus").className = "status err"; $("aStatus").textContent = "تعذرت قراءة الصورة. جرّب صورة بصيغة JPG أو PNG."; };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  }
  var newPin = "", newDPin = "";
  function renderTg(){
    var box = $("tgCard"); if (!box) return;
    box.innerHTML = '<h2>استقبال الطلبات (تيليجرام)</h2><p class="hint" id="tgState">جارٍ الفحص…</p>';
    api("/tg-status", { pin: adminPin }).then(function(j){
      if (!$("tgCard")) return;
      if (!j.ok) { $("tgState").textContent = "تعذر فحص الربط (" + (j.code || "?") + ")."; return; }
      var steps = '<ol class="hint" style="margin:0;padding-inline-start:18px;display:grid;gap:4px">' +
        (j.hasToken ? '' : '<li>افتح تيليجرام وتواصل مع <b>@BotFather</b>، واكتب <b>/newbot</b> وسمّه، ثم انسخ المفتاح الذي يمنحك إياه.</li><li>ضع المفتاح في Cloudflare باسم <b>TELEGRAM_BOT_TOKEN</b> (Secret) واضغط Deploy.</li>') +
        '<li>افتح البوت في تيليجرام واضغط <b>Start</b> وأرسل له أي رسالة. (إذا أردت أن تصل الطلبات إلى مجموعة: أضف البوت إلى المجموعة وأرسل فيها رسالة.)</li><li>عد إلى هنا واضغط <b>اربط تيليجرام</b>.</li></ol>';
      var drvLink = location.origin + location.pathname + "#driver";
      box.innerHTML = '<h2>الطلبات والمندوب</h2>' +
        (j.hasDB ? (j.driverSet ? '<p class="status">صفحة المندوب تعمل. رابطها: <b dir="ltr" style="user-select:all">' + esc(drvLink) + '</b></p>' : '<p class="status err">صفحة المندوب جاهزة، لكن يجب إضافة مندوب من قسم «الموظفون» أعلاه.</p>')
                 : '<p class="status err">تتطلب صفحة المندوب قاعدة بيانات الطلبات (DB) في Cloudflare. الخطوات موضحة في الدليل، القسم ٧.</p>') +
        '<h2 style="font-size:1rem;margin-top:6px">تيليجرام (اختياري)</h2>' +
        (j.linked ? '<p class="status">تصل الطلبات حاليًا إلى: <b>' + esc(j.title) + '</b></p>' : '<p class="status err">لم تُربط الطلبات بعد. اتبع الخطوات التالية:</p>' + steps) +
        '<div class="actions">' + (j.hasToken ? '<button class="btn btn-ink" type="button" id="tgLink">' + (j.linked ? 'تغيير المحادثة' : 'اربط تيليجرام') + '</button>' : '') +
        (j.linked ? '<button class="btn btn-soft" type="button" id="tgTest">أرسل رسالة تجريبية</button>' : '') + '<span class="status" id="tgMsg" aria-live="polite"></span></div>' +
        (j.linked ? '<p class="hint">لتغيير الوجهة: أرسل رسالة إلى البوت من المحادثة الجديدة أو المجموعة، ثم اضغط «تغيير المحادثة».</p>' : '');
      if ($("tgLink")) $("tgLink").addEventListener("click", function(){ var b = this; b.disabled = true; $("tgMsg").className = "status"; $("tgMsg").textContent = "جارٍ الربط…";
        api("/tg-link", { pin: adminPin }).then(function(r){ b.disabled = false;
          if (r.ok) { renderTg(); return; }
          $("tgMsg").className = "status err";
          $("tgMsg").textContent = r.code === "no_message" ? "لم نجد أي رسالة. أرسل أي رسالة إلى البوت في تيليجرام وحاول مرة أخرى." : r.code === "bad_token" ? "مفتاح البوت غير صحيح. تحقق من TELEGRAM_BOT_TOKEN في Cloudflare." : "لم يتم الربط (" + (r.code || "?") + ").";
        }); });
      if ($("tgTest")) $("tgTest").addEventListener("click", function(){ $("tgMsg").className = "status"; $("tgMsg").textContent = "جارٍ الإرسال…";
        api("/tg-test", { pin: adminPin }).then(function(r){ $("tgMsg").className = r.ok ? "status" : "status err"; $("tgMsg").textContent = r.ok ? "تم الإرسال، تحقق من تيليجرام." : "لم يتم الإرسال."; }); });
    });
  }
  function ghToken(){ try { return localStorage.getItem("ohod-gh-token") || ""; } catch(e){ return ""; } }
  function renderGh(){
    var has = !!ghToken();
    $("ghCard").innerHTML = '<h2>ربط الحفظ</h2>' + (has
      ? '<p class="hint">هذا الجهاز مربوط، وأي تعديل تحفظه يصل إلى الزبائن خلال دقيقة تقريبًا.</p><div class="actions"><button class="btn btn-ghost" type="button" id="ghRemove">فك الربط من هذا الجهاز</button></div>'
      : '<p class="hint">لكي تُحفظ تعديلاتك وتصل إلى الزبائن، يحتاج هذا الجهاز إلى رمز GitHub مرة واحدة فقط. يُنشئه صاحب الحساب من <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">إعدادات GitHub</a>: يختار المستودع <b>' + esc(GHREPO.repo) + '</b> فقط، ويمنحه صلاحية <b>Contents: Read and write</b>.</p>' +
        '<label for="ghTok">رمز GitHub<input id="ghTok" type="password" autocomplete="off" placeholder="github_pat_…" style="direction:ltr"></label><div class="actions"><button class="btn btn-brand" type="button" id="ghSaveTok">اربط هذا الجهاز</button></div>');
    if ($("ghRemove")) $("ghRemove").addEventListener("click", function(){ try { localStorage.removeItem("ohod-gh-token"); } catch(e){} renderGh(); });
    if ($("ghSaveTok")) $("ghSaveTok").addEventListener("click", function(){ var v = $("ghTok").value.trim(); if (!v) return; try { localStorage.setItem("ohod-gh-token", v); } catch(e){} renderGh(); });
  }
  function b64(str){ var bytes = new TextEncoder().encode(str), bin = ""; for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); }
  function ghSave(data){
    var tok = ghToken(); if (!tok) return Promise.reject({ code: "no_token" });
    var url = "https://api.github.com/repos/" + GHREPO.owner + "/" + GHREPO.repo + "/contents/data.json";
    var h = { "Authorization": "Bearer " + tok, "Accept": "application/vnd.github+json" };
    return fetch(url + "?ref=gh-pages&t=" + Date.now(), { headers: h, cache: "no-store" }).then(function(r){
      if (r.status === 401) throw { code: "bad_token" }; return r.ok ? r.json() : {};
    }).then(function(cur){
      var body = { message: "تحديث المتجر من صفحة الإدارة", content: b64(JSON.stringify(data)), branch: "gh-pages" };
      if (cur && cur.sha) body.sha = cur.sha;
      return fetch(url, { method: "PUT", headers: h, body: JSON.stringify(body) });
    }).then(function(r){
      if (r.status === 401 || r.status === 403 || r.status === 404) throw { code: "bad_token" };
      if (r.status === 409) throw { code: "conflict_gh" };
      if (!r.ok) throw { code: "gh_" + r.status };
      return r.json();
    });
  }
  function gcData(data){
    var used = { logo: 1 };
    data.products.forEach(function(p){ used[p.img] = 1; }); data.cats.forEach(function(c){ used[c.img] = 1; });
    (data.store.bans || []).forEach(function(b){ used[b.img] = 1; }); Object.keys(data.store.banEdit || {}).forEach(function(k){ used[data.store.banEdit[k].img] = 1; }); kitImgs(data.store).forEach(function(k){ used[k] = 1; });
    Object.keys(data.imgs).forEach(function(k){ if (k !== "logo" && (!isPhoto(k) || !used[k])) delete data.imgs[k]; });
    return data;
  }
  function buildHtml(data){
    var used = { logo: 1 };
    data.products.forEach(function(p){ used[p.img] = 1; }); data.cats.forEach(function(c){ used[c.img] = 1; });
    (data.store.bans || []).forEach(function(b){ used[b.img] = 1; }); Object.keys(data.store.banEdit || {}).forEach(function(k){ used[data.store.banEdit[k].img] = 1; }); kitImgs(data.store).forEach(function(k){ used[k] = 1; });
    Object.keys(data.imgs).forEach(function(k){ if (k !== "logo" && (!isPhoto(k) || !used[k])) delete data.imgs[k]; });
    var json = JSON.stringify(data).replace(/</g, "\\u003c");
    var parts = KEEP.map(function(h){ return h === null ? '<script type="application/json" id="store-data" data-keep>' + json + '<\/script>' : h; });
    return HEAD + "\n" + parts.join("\n") + "\n</body></html>";
  }
  // دمج ثلاثي: تعديلاتك (مقارنة بالنسخة اللي فتحت عليها) تنحط فوق آخر نسخة محفوظة، فما يضيع حفظ أحد
  function mergeCatalog(base, mine, theirs){
    var J = JSON.stringify, out = JSON.parse(J(theirs)); base = base || { store: {}, products: [], cats: [], imgs: {} };
    if (J(mine.drafts || []) !== J(base.drafts || [])) out.drafts = mine.drafts || [];
    out.store = out.store || {}; var ks = {}; [base.store || {}, mine.store || {}].forEach(function(o){ Object.keys(o).forEach(function(k){ ks[k] = 1; }); });
    Object.keys(ks).forEach(function(k){ if (J(mine.store[k]) !== J((base.store || {})[k])) { if (mine.store[k] === undefined) delete out.store[k]; else out.store[k] = mine.store[k]; } });
    ["products", "cats"].forEach(function(key){
      var b = {}, m = {}, t = {}; (base[key] || []).forEach(function(x){ b[x.id] = x; }); (mine[key] || []).forEach(function(x){ m[x.id] = x; }); (out[key] || []).forEach(function(x){ t[x.id] = x; });
      var order = (out[key] || []).map(function(x){ return x.id; });
      Object.keys(m).forEach(function(id){ if (!b[id]) { if (!t[id]) order.push(id); t[id] = m[id]; } else if (J(m[id]) !== J(b[id])) t[id] = m[id]; });
      Object.keys(b).forEach(function(id){ if (!m[id]) delete t[id]; });
      var mo = (mine[key] || []).map(function(x){ return x.id; }), bo = (base[key] || []).map(function(x){ return x.id; });
      if (J(mo) !== J(bo)) order = mo.concat(order.filter(function(id){ return !m[id]; }));
      out[key] = order.filter(function(id, i, a){ return t[id] && a.indexOf(id) === i; }).map(function(id){ return t[id]; });
    });
    out.imgs = out.imgs || {}; Object.keys(mine.imgs || {}).forEach(function(k){ if (!base.imgs || mine.imgs[k] !== base.imgs[k]) out.imgs[k] = mine.imgs[k]; });
    Object.keys(mine).forEach(function(k){ if (["store", "products", "cats", "imgs"].indexOf(k) < 0 && J(mine[k]) !== J(base[k])) out[k] = mine[k]; });
    return out;
  }
  function publish(){
    var st = $("aStatus"), btn = $("aSave");
    if(!catalogSaveAvailable()){recoverAdminSave(true);return;}
    if (asAuto()) { asFlush(true); return; }
    // منتجات «قريباً» (الخضار والفواكه): بدون سعر عمداً، ما نعتبرها خطأ
    var bad = draft.products.filter(function(p){ return !p.name.trim() || (!(p.price > 0) && !p.soon); });
    if (bad.length) { st.className = "status err"; st.textContent = "يوجد " + num(bad.length) + " منتج بدون اسم أو سعره صفر. صحّحها ثم احفظ."; return; }
    var dyl = (draft.store.daily && draft.store.daily.list) || [];
    if (dyl.some(function(x){ return !dById(x.id) || !(x.price > 0); })) { st.className = "status err"; st.textContent = "يوجد يوم في «عرض اليوم» بدون منتج أو سعره صفر."; return; }
    if (draft.store.deal95) draft.store.deal95.ids = draft.store.deal95.ids.filter(function(id){ return dById(id); });
    btn.disabled = true; st.className = "status"; st.textContent = "جارٍ الحفظ…";
    if (newDPin && !/^\d{4,12}$/.test(newDPin)) { btn.disabled = false; st.className = "status err"; st.textContent = "رقم المندوب يجب أن يتكوّن من أرقام فقط، من ٤ إلى ١٢ رقمًا."; return; }
    if (newPin && !/^\d{4,12}$/.test(newPin)) { btn.disabled = false; st.className = "status err"; st.textContent = "الرمز السري الجديد يجب أن يتكوّن من أرقام فقط، من ٤ إلى ١٢ رقمًا."; return; }
    if (apiUrl()) {
      var payload = gcData(JSON.parse(JSON.stringify(draft))); delete payload.store.pinHash;
      // خيار بيع ناقص (بدون عدد حبات أو سعر) ما ينحفظ
      payload.products.forEach(function(p){ if (!Array.isArray(p.packs)) return; p.packs = p.packs.filter(function(x){ return Number(x.n) >= 1 && Number(x.price) > 0; }); if (!p.packs.length) delete p.packs; });
      var stockSend = Object.keys(stockEdit).length ? stockEdit : undefined, costSend = Object.keys(costEdit).length ? costEdit : undefined;
      var tries = 0, merged = false;
      var saveOnce = function(data, version){ return api("/save", { pin: adminPin, data: data, newPin: newPin || undefined, newDriverPin: newDPin || undefined, stock: stockSend, costs: costSend, baseVersion: version }, 90000).then(function(j){
        if (j.ok || (j.code !== "data_conflict" && j.code !== "timeout") || tries >= 3) return j;
        // فيه حفظ أحدث، أو الاتصال طوّل: نجيب آخر نسخة، ندمج تعديلاتك عليها، ونحفظ لحالنا
        tries++; merged = true; st.className = "status"; st.textContent = "يوجد حفظ أحدث، ندمج تعديلاتك عليه ونحفظ…";
        return api("/admin/catalog", { pin: adminPin }, 90000).then(function(c){
          if (!c.ok || !c.data || !c.version) return j;
          var latest = c.data; delete latest.status;
          if (j.code === "timeout" && JSON.stringify(gcData(JSON.parse(JSON.stringify(latest)))) === JSON.stringify(data)) return { ok: true, version: c.version };
          payload = gcData(mergeCatalog(adminCatalogBase, data, latest)); delete payload.store.pinHash;
          return saveOnce(payload, c.version);
        });
      }); };
      saveOnce(payload, adminCatalogVersion).then(function(j){
        btn.disabled = false;
        if (j.ok) {
          if (j.stock) { STK = j.stock; LIVE = j.stock; } stockEdit = {}; Object.keys(costEdit).forEach(function(k){ if (costEdit[k] == null) delete COST[k]; else COST[k] = costEdit[k]; }); costEdit = {};
          if(j.version)adminCatalogVersion=j.version;adminCatalogBase=JSON.parse(JSON.stringify(payload));applyData(payload); dirty = false; as.hold = ""; as.undo = null; as.big = ""; setTimeout(function(){ asSay("ok", "تم الحفظ، وسيصل التحديث إلى الزبائن خلال دقيقة"); }, 0); if (merged) { draft = JSON.parse(JSON.stringify(D)); setTimeout(function(){ if (!dirty) adminShell(); }, 900); } if (newPin) adminPin = newPin; newPin = ""; $("sPin").value = ""; newDPin = ""; if ($("sDPin")) $("sDPin").value = ""; if ($("tgCard")) renderTg();
          st.className = "status"; st.textContent = "تم الحفظ، وسيصل التحديث إلى الزبائن خلال دقيقة تقريبًا."; $("aState").textContent = "جميع التغييرات محفوظة"; return;
        }
        st.className = "status err";
        st.textContent = j.code === "bad_pin" ? "تغيّر الرمز السري من جهاز آخر. سجّل الخروج من الإدارة وادخل بالرمز الجديد." :
          j.code === "driver_pin_same" ? "يجب أن يختلف رقم المندوب عن رقم الإدارة." :
          j.code === "locked" ? "أُغلق الدخول مؤقتًا بسبب محاولات خاطئة. حاول بعد قليل." :
          j.code === "too_large" ? "الصور كثيرة أو كبيرة الحجم. احذف بعض الصور المرفوعة وحاول مجددًا." :
          j.code === "github_auth" ? "مفتاح GitHub الموجود في الخادم منتهي الصلاحية أو لا يملك الصلاحية. يجب على صاحب الحساب تجديده." :
          j.code === "data_conflict" ? "يوجد تعديل أحدث من جهاز آخر. لم تُحذف مسودتك؛ افتح الإدارة في علامة تبويب جديدة وقارن التعديلات قبل الحفظ." :
          j.code === "timeout" ? "انتهت مهلة التأكيد. راجع النسخة المحفوظة قبل إعادة الحفظ؛ مسودتك ما زالت محفوظة." :
          j.code === "network" ? "تعذر الوصول إلى خادم الإدارة. تحقق من الاتصال بالإنترنت." :
          "لم يتم الحفظ (" + (j.code || "?") + "). حاول مرة أخرى.";
      });
      return;
    }
    var pinStep = newPin ? sha(newPin).then(function(h){ draft.store.pinHash = h; }) : Promise.resolve();
    if (GH) {
      pinStep.then(function(){ var data = gcData(JSON.parse(JSON.stringify(draft))); return ghSave(data).then(function(){ return data; }); }).then(function(data){
        applyData(data); dirty = false; newPin = ""; $("sPin").value = ""; btn.disabled = false;
        st.textContent = "تم الحفظ، وسيصل التحديث إلى الزبائن خلال دقيقة تقريبًا."; $("aState").textContent = "جميع التغييرات محفوظة";
      }).catch(function(err){
        btn.disabled = false; st.className = "status err"; var c = err && err.code;
        st.textContent = c === "no_token" ? "اربط هذا الجهاز أولًا من خانة «ربط الحفظ» أعلاه." :
          c === "bad_token" ? "رمز GitHub غير صحيح أو منتهي الصلاحية أو لا يملك صلاحية على المستودع." :
          c === "conflict_gh" ? "حدث تعديل آخر في الوقت نفسه. اضغط «احفظ» مرة أخرى." :
          "لم يتم الحفظ. تحقق من الاتصال بالإنترنت وحاول مرة أخرى.";
        if (c === "no_token" && $("ghCard")) $("ghCard").scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    var html;
    pinStep.then(function(){ html = buildHtml(JSON.parse(JSON.stringify(draft))); return claude.use("artifact"); }).then(function(a){
      if (!a) throw { code: "not_granted" };
      try { sessionStorage.setItem("ohod-mode", "admin"); } catch(e){}
      return a.publish(html);
    }).then(function(){
      dirty = false; btn.disabled = false; st.textContent = "تم الحفظ والنشر"; $("aState").textContent = "جميع التغييرات محفوظة";
    }).catch(function(err){
      btn.disabled = false; st.className = "status err";
      var c = err && err.code;
      st.textContent = c === "conflict" ? "حفظ شخص آخر تعديلًا قبلك، وستُحدَّث الصفحة الآن." :
        (c === "not_writer" || c === "not_granted") ? "لا تملك صلاحية تعديل هذا المتجر." :
        c === "too_large" ? "الصور كثيرة أو كبيرة الحجم. احذف بعض الصور المرفوعة وحاول مجددًا." :
        "لم يتم الحفظ، حاول مرة أخرى بعد قليل.";
    });
  }

  
  /* ---------- product picker (suggestions, banners, for-you) ---------- */
  function ppOpen(title, hint, ids, cb, exclude){
    pp = { ids: ids.filter(function(id){ return dById(id); }), cb: cb, ex: exclude || "" };
    $("ppTitle").textContent = title; $("ppHint").textContent = hint || ""; $("ppQ").value = ""; ppRender(); $("ppSheet").hidden = false;
  }
  function ppRender(){
    if (!pp) return;
    var q = $("ppQ").value.trim();
    $("ppSel").innerHTML = pp.ids.length ? pp.ids.map(function(id, i){ var p = dById(id); return '<button type="button" class="chip on" data-pptog="' + id + '" aria-label="إزالة ' + esc(p.name) + '"><i>' + (i + 1) + '</i>' + imgTag(p.img, "") + esc(p.name) + '<span aria-hidden="true">×</span></button>'; }).join("") : '<span class="hint">لم تختر شيئًا حتى الآن. اضغط على المنتجات أدناه.</span>';
    // مع آلاف المنتجات: أول ٦٠ نتيجة بس، والبحث يوصلك للباقي (يتجاهل الهمزات والتاء المربوطة، ويقبل الباركود)
    var words = normAr(q).split(/\s+/).filter(Boolean), hits = draft.products.filter(function(p){ if (p.id === pp.ex) return false; if (!words.length) return true; var h = normAr(p.name + " " + (p.name_en || "") + " " + (p.bc || "")); return words.every(function(w){ return h.indexOf(w) > -1; }); });
    // اللي الكلمة أولها («رز») قبل اللي فيها («سنكرز»)، وبعدها الأكثر طلباً
    if (words.length) hits = hits.map(function(p){ var h = " " + normAr(p.name); return [words.every(function(w){ return h.indexOf(" " + w) > -1; }) ? 1 : 0, Number(p.rk) || 0, p]; }).sort(function(a, b){ return b[0] - a[0] || b[1] - a[1]; }).map(function(x){ return x[2]; });
    $("ppGrid").innerHTML = hits.slice(0, 60).map(function(p){
      var on = pp.ids.indexOf(p.id) > -1; return '<button type="button" class="chip" data-pptog="' + p.id + '" aria-pressed="' + on + '">' + imgTag(p.img, "") + esc(p.name) + '</button>'; }).join("") + (hits.length > 60 ? '<span class="hint" style="flex-basis:100%">و' + num(hits.length - 60) + ' منتج آخر. اكتب في البحث للعثور عليه.</span>' : '');
  }
  function ppClose(){ if (!pp) return; var cb = pp.cb, ids = pp.ids.slice(); pp = null; $("ppSheet").hidden = true; cb(ids); markDirty(); }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !pp) return;
    var t = e.target.closest("[data-pptog]"); if (!t) return;
    var id = t.dataset.pptog, i = pp.ids.indexOf(id); if (i > -1) pp.ids.splice(i, 1); else pp.ids.push(id); ppRender();
  });

  /* ---------- banners & for-you ---------- */
  var BAN_COLORS = ["#2E7D5B","#E8394F","#FF7A2F","#1D5FA8","#7A3FC4","#C98A5B","#0F8A8A","#1E1E2A"];
  function thumbs(ids, auto){ var l = (ids || []).map(dById).filter(Boolean); return l.length ? '<span class="thumbs">' + l.slice(0, 6).map(function(p){ return imgTag(p.img, ""); }).join("") + (l.length > 6 ? '<em>+' + (l.length - 6) + '</em>' : '') + '</span>' : '<span class="hint">' + (auto || "لا توجد منتجات") + '</span>'; }
  var banOpen = {};
  function beObj(id){ var st = draft.store, c = (st.bans || []).filter(function(b){ return b.id === id; })[0]; if (c) return c; st.banEdit = st.banEdit || {}; return st.banEdit[id] || (st.banEdit[id] = {}); }
  function banEditor(id, o, custom){
    var f = function(k, label, ph, dir){ return '<label>' + label + '<input data-be="' + id + ':' + k + '" value="' + esc(o[k] || "") + '" placeholder="' + esc(ph || "") + '"' + (dir ? ' dir="' + dir + '"' : '') + '></label>'; };
    var chk = function(k, label){ return '<label class="chk"><input type="checkbox" data-be="' + id + ':' + k + '"' + (o[k] ? ' checked' : '') + '>' + label + '</label>'; };
    var hasImg = o.img && draft.imgs[o.img], col = o.color || "";
    var STY = [["night","ليلي (عرض اليوم)"],["shelf","رف (مشتريات)"],["calm","هادئ (منتج واحد)"],["split","نصف ونصف (سعر بارز)"],["glass","ناعم (زجاجي)"]].concat(custom ? [["bundle","باقة بسعر واحد"]] : []);
    var cur = o.style || (custom ? ((o.ids || []).length === 1 ? "calm" : "shelf") : { daily: "night", deals: "split", bakery: "shelf", offers: "glass" }[id]);
    var bsum = 0, bcost = 0, bok = true; if (custom && cur === "bundle") (o.ids || []).slice(0, 4).forEach(function(pid){ var p = dById(pid); if (!p) { bok = false; return; } bsum += Number(p.price); var c = costOf(pid); if (c == null) bok = false; else bcost += c; });
    var bp = Number(o.bprice) || 0;
    return '<details class="bed" data-bed="' + id + '"' + (banOpen[id] ? ' open' : '') + '><summary data-bedsum="' + id + '">' + ic("palette") + 'صمّم اللافتة كما تشاء</summary><div class="bed-in">' +
      '<div class="bed-sec"><b>النمط</b><div class="pays seg mini">' + STY.map(function(x){ return '<button type="button" data-bestyle="' + id + ':' + x[0] + '" aria-pressed="' + (cur === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>' +
        (custom && cur === "bundle" ? '<div class="fields"><label>سعر الباقة (ريال)<input type="number" min="0" step="0.5" inputmode="decimal" data-be="' + id + ':bprice" value="' + esc(o.bprice || "") + '" placeholder="أقل من ' + num(Math.round(bsum * 100) / 100) + '"></label></div>' +
          '<p class="hint">اختر من ٢ إلى ٤ منتجات للباقة. تبلغ قيمة المنتجات منفصلة ' + num(Math.round(bsum * 100) / 100) + ' ريال. يُطبّق السعر فعليًا في السلة عندما يضغط الزبون على «أضف الباقة».</p>' +
          (bp && bp >= bsum ? '<p class="sg-marg bad">يجب أن يكون سعر الباقة أقل من مجموع أسعار المنتجات (' + num(Math.round(bsum * 100) / 100) + ' ريال)، وإلا فلن تظهر كباقة.</p>' : '') +
          ((o.ids || []).length < 2 ? '<p class="sg-marg mid">اختر منتجين على الأقل من «منتجات اللافتة».</p>' : '') +
          (bp && bp < bsum && bok && bcost ? '<p class="sg-marg ' + (bp < bcost ? 'bad' : (bp - bcost) / bp < 0.1 ? 'mid' : 'good') + '">' + (bp < bcost ? 'تنبيه: سعر الباقة أقل من التكلفة (' + num(Math.round(bcost * 100) / 100) + ' ريال)، وستخسر في كل باقة.' : 'ربحك في كل باقة ' + num(Math.round((bp - bcost) * 100) / 100) + ' ريال (' + Math.round((bp - bcost) / bp * 100) + '٪).') + '</p>' : (bp ? '<p class="hint">أدخل «سعر الشراء» لمنتجات الباقة ليظهر ربحك.</p>' : '')) : '') + '</div>' +
      '<div class="bed-sec"><b>النص</b><div class="fields">' + f("title", "العنوان", custom ? "" : "الافتراضي") + f("sub", "الوصف السفلي", custom ? "مثال: خصومات على الألبان" : "الافتراضي") + f("k", "سطر علوي صغير", custom ? "مثال: لفترة محدودة" : "الافتراضي") + f("go", "نص الزر", custom ? "تسوّق الآن" : "الافتراضي") + '</div>' +
        '<details class="bed-en"><summary>بالإنجليزي (اختياري)</summary><div class="fields">' + f("title_en", "Title", "", "ltr") + f("sub_en", "Subtitle", "", "ltr") + f("k_en", "Small line", "", "ltr") + f("go_en", "Button", "", "ltr") + '</div></details>' +
        '<div class="chks">' + chk("noGo", "بدون زر") + chk("dark", "نص داكن (للألوان الفاتحة)") + '</div></div>' +
      '<div class="bed-sec"><b>اللون</b><div class="swatches" role="group" aria-label="لون اللافتة">' + (custom ? '' : '<button type="button" class="sw1 def" data-becolor="' + id + ':" aria-pressed="' + !col + '" title="الافتراضي">تلقائي</button>') +
        BAN_COLORS.concat(["#FFD84D","#F5EFE6","#FFFFFF"]).map(function(c){ return '<button type="button" class="sw1" style="background:' + c + '" data-becolor="' + id + ':' + c + '" aria-pressed="' + (col === c) + '" aria-label="' + c + '"></button>'; }).join("") +
        '<label class="sw1 custom" title="لون من اختيارك"><input type="color" data-be="' + id + ':color" value="' + esc(col || "#2E7D5B") + '"></label></div>' +
        '<div class="chks"><label class="chk"><input type="checkbox" data-begrad="' + id + '"' + (o.color2 ? ' checked' : '') + '>تدرّج بلونين</label>' + (o.color2 ? '<label class="sw1 custom one" style="background:' + esc(o.color2) + '" title="اللون الثاني"><input type="color" data-be="' + id + ':color2" value="' + esc(o.color2) + '"></label>' : '') + '</div></div>' +
      '<div class="bed-sec"><b>صور المنتجات</b><div class="chks"><label>عدد الصور<select data-be="' + id + ':picsN">' + [3,2,1,0].map(function(n){ return '<option value="' + n + '"' + ((o.picsN == null ? 3 : Number(o.picsN)) === n ? ' selected' : '') + '>' + (n ? n + (n === 1 ? ' صورة كبيرة' : ' صور') : 'بدون صور') + '</option>'; }).join("") + '</select></label>' +
        '<button class="btn btn-soft sm" type="button" ' + (custom ? 'data-banprods="' + id + '">منتجات اللافتة (' + ((o.ids || []).length) + ')' : 'data-banpick="' + id + '">اختر المنتجات') + '</button></div></div>' +
      '<div class="bed-sec"><b>أو صورة لافتة جاهزة</b><p class="hint">ارفع تصميمك الخاص (يُفضّل أفقيًا، مثل ١٢٠٠×٦٠٠). يغطي اللافتة بالكامل بدلًا من اللون والصور.</p><div class="chks">' +
        '<button class="btn btn-soft sm" type="button" data-banimg="' + id + '">' + (hasImg ? 'تغيير الصورة' : 'رفع صورة') + '</button>' + (hasImg ? '<button class="btn btn-ghost sm" type="button" data-banimgdel="' + id + '">إزالة الصورة</button>' + chk("showText", "اعرض النص فوق الصورة") : '') + '</div></div>' +
      (custom ? '<div class="bed-sec"><b>عندما يضغط الزبون عليها</b><label><select data-be="' + id + ':target"><option value="">تظهر له منتجات اللافتة</option><option value="offers"' + (o.target === "offers" ? ' selected' : '') + '>ينتقل إلى العروض</option>' +
        draft.cats.map(function(c){ return '<option value="cat:' + c.id + '"' + (o.target === "cat:" + c.id ? ' selected' : '') + '>يفتح قسم: ' + esc(c.name) + '</option>'; }).join("") + '</select></label></div>' :
        '<div class="bed-sec"><button class="btn btn-ghost sm" type="button" data-bereset="' + id + '">استعادة اللافتة إلى شكلها الافتراضي</button></div>') +
      '</div></details>';
  }
  /* ---------- محرر البنرات الحي (١٧ نوفمبر ٢٠٢٦، طلب المالك: «البنر نفسه أعدّل عليه») ----------
     كل بنر يطلع مثل ما يشوفه الزبون بالضبط، وتحته كل نص فيه بخانة (اضغط أي كلمة بالبنر وتفتح خانتها)، وتبديل المنتجات والتصميم والإظهار.
     النصوص في store.banText[بنر]["<التصميم>:<رقم النص>"]، المنتجات store.banPicks، التصميم store.banArt (رقم يثبّته، بدونه يتبدّل كل يوم). */
  var BE_LBL = { featured: "العرض المميز (أعلى الصفحة)", top: "أقوى خصم", multi: "عرض الكمية", daily: "عرض اليوم", offers: "عروض الأسبوع", deals: "منتجات السعر الرمزي", bakery: "المخبز", free: "التوصيل المجاني", catdeal: "عروض القسم", night: "مستلزمات السهرة (من ٧ مساءً)", veg: "الخضار والفواكه", welcome: "رمز الترحيب" };
  var BE_PICK = { featured: ["صور المنتجات", 0], top: ["المنتج (يجب أن يكون عليه خصم)", 1], multi: ["المنتج (يجب أن يكون عليه عرض كمية)", 1], offers: ["صور المنتجات", 0], deals: ["صور المنتجات", 0], bakery: ["صور المنتجات", 0], catdeal: ["صور المنتجات", 0], night: ["المنتجات", 0], veg: ["صور المنتجات", 0] };
  var beOpenId = null, beT = null;
  function beCtx(fn){ var saved = S, imgs = D.imgs; S = draft.store; D.imgs = draft.imgs; try { return fn(); } catch(e){ return null; } finally { S = saved; D.imgs = imgs; } }
  // كل البنرات المتاحة (حتى المخفية) بشكلها الحالي في المسودة
  function beAll(noTextFor){
    var st = draft.store, keepP = st.promos, keepT = noTextFor && st.banText ? st.banText[noTextFor] : null;
    st.promos = orderOf(keepP, promoDefs()).map(function(x){ return { id: x.id, on: true }; }); if (keepT) delete st.banText[noTextFor];
    var out = beCtx(function(){ var o = {}, t = document.createElement("div"); t.innerHTML = banners(); Array.prototype.forEach.call(t.querySelectorAll(".kq-ban[data-bid]"), function(b){ o[b.dataset.bid] = b.outerHTML; });
      var fg = featuredGroup(); if (fg) { var f = featuredArt(fg); if (f) o.featured = f; } return o; }) || {};
    if (keepP === undefined) delete st.promos; else st.promos = keepP; if (keepT) st.banText[noTextFor] = keepT; return out;
  }
  function beDesign(id){ var L = ART[id]; if (!L) return { i: 0, n: 0, auto: true }; return beCtx(function(){ var f = S.banArt && S.banArt[id]; return { i: artPick(id, L.length), n: L.length, auto: !(f != null && f !== "" && !isNaN(f)) }; }); }
  function beShown(id){ if (id === "featured") return true; var x = orderOf(draft.store.promos, promoDefs()).filter(function(y){ return y.id === id; })[0]; return !x || x.on; }
  function beTexts(html){ var d = document.createElement("div"); d.innerHTML = html || ""; return banTextNodes(d).map(function(n){ return n.nodeValue.trim(); }); }
  function beLive(){
    var box = $("beLive"); if (!box || !draft) return;
    var all = beAll(), ids = ["featured"].concat(PROMO_DEF).filter(function(id){ return all[id]; }), missing = PROMO_DEF.filter(function(id){ return !all[id]; });
    box.innerHTML = '<h2>اللافتات التي يراها الزبون</h2><p class="hint">تظهر كل لافتة بشكلها الحقيقي. اضغط «تعديل» وغيّر أي كلمة فيها، أو بدّل منتجاتها أو تصميمها. تتحدث الأسعار والنسب تلقائيًا من المنتجات، وتظهر التغييرات هنا فورًا وتصل إلى الزبائن خلال دقيقة.</p><div class="be-list">' +
      ids.map(function(id){ var on = beShown(id), op = beOpenId === id;
        return '<div class="be-item' + (op ? ' open' : '') + (on ? '' : ' off') + '" data-beid="' + id + '"><div class="be-head"><b>' + (BE_LBL[id] || PROMO_LABEL[id] || id) + '</b><span class="be-st">' + (on ? 'يظهر للزبون' : 'مخفي') + '</span>' +
          '<button type="button" class="btn ' + (op ? 'btn-soft' : 'btn-brand') + ' sm" data-betog="' + id + '">' + (op ? 'تم' : 'تعديل') + '</button></div>' +
          '<div class="be-prev ban-prev" data-beprev="' + id + '">' + all[id] + '</div>' + (op ? beForm(id, all[id]) : '') + '</div>'; }).join("") + '</div>' +
      (missing.length ? '<p class="hint">لا تظهر حاليًا (لا توجد بيانات لها): ' + missing.map(function(id){ return BE_LBL[id] || id; }).join("، ") + '.</p>' : '');
    setTimeout(function(){ var sv = D.imgs; D.imgs = draft.imgs; applyCuts(box); D.imgs = sv; }, 0);
  }
  function beForm(id, html){
    var st = draft.store, d = beDesign(id), orig = beTexts(beAll(id)[id]), cur = beTexts(html), o = (st.banText && st.banText[id]) || {};
    var pick = BE_PICK[id], picks = (st.banPicks && st.banPicks[id]) || [];
    return '<div class="be-form">' +
      (d.n > 1 ? '<div class="be-row"><span>التصميم</span><div class="be-des"><button type="button" class="btn btn-ghost sm" data-bedes="' + id + ':-1" aria-label="التصميم السابق">›</button><b>' + num(d.i + 1) + ' من ' + num(d.n) + '</b><button type="button" class="btn btn-ghost sm" data-bedes="' + id + ':1" aria-label="التصميم التالي">‹</button></div>' +
        '<label class="chk"><input type="checkbox" data-beauto="' + id + '"' + (d.auto ? ' checked' : '') + '>يتبدّل يوميًا</label></div>' : '') +
      '<div class="be-txts"><b>النصوص</b>' + (orig.length ? orig.map(function(t, i){ var k = d.i + ":" + i, v = o[k] != null ? o[k] : t;
          return '<label class="be-tx" data-betx="' + i + '"><span>' + num(i + 1) + '</span><input type="text" data-bet="' + id + ':' + i + '" value="' + esc(v) + '" placeholder="' + esc(t) + '"' + (o[k] != null ? ' class="ed"' : '') + '>' + (o[k] != null ? '<button type="button" class="linkbtn" data-betr="' + id + ':' + i + '" title="استعادة النص الأصلي">↺</button>' : '') + '</label>'; }).join("") : '<p class="hint">لا توجد نصوص قابلة للتعديل في هذا التصميم.</p>') + '</div>' +
      (pick ? '<div class="be-row"><span>' + pick[0] + '</span>' + (picks.length ? '<span class="be-pk">' + picks.slice(0, 4).map(function(x){ var p = dById(x); return p ? '<span class="fy-img" title="' + esc(p.name) + '">' + imgTag(p.img, "") + '</span>' : ''; }).join("") + '</span>' : '<span class="hint">تلقائي</span>') +
        '<button type="button" class="btn btn-soft sm" data-bepick="' + id + '">' + (pick[1] ? 'اختر المنتج' : 'اختر المنتجات') + '</button>' + (picks.length ? '<button type="button" class="linkbtn" data-beauto2="' + id + '">إعادة الاختيار التلقائي</button>' : '') + '</div>' : '') +
      (id !== "featured" ? '<label class="chk be-row"><input type="checkbox" data-beshow="' + id + '"' + (beShown(id) ? ' checked' : '') + '>يظهر للزبون</label>' : '<p class="hint">يتحكم في العرض المميز «عروض المجموعة» (أول عرض مفعّل).</p>') +
      '<button type="button" class="btn btn-ghost sm" data-bereset2="' + id + '">استعادة اللافتة كما كانت</button></div>';
  }
  function bePrev(id){ var el = document.querySelector('[data-beprev="' + id + '"]'); if (!el) return; var h = beAll()[id]; if (h) { el.innerHTML = h; var sv = D.imgs; D.imgs = draft.imgs; applyCuts(el); D.imgs = sv; } }
  document.addEventListener("input", function(e){
    var t = e.target; if (mode !== "admin" || !draft || !t.dataset || !t.dataset.bet) return;
    var k = t.dataset.bet.split(":"), id = k[0], i = Number(k[1]), st = draft.store, d = beDesign(id).i, key = d + ":" + i, orig = t.placeholder;
    st.banText = st.banText || {}; var o = st.banText[id] = st.banText[id] || {};
    if (!t.value.trim() || t.value.trim() === orig) delete o[key]; else o[key] = t.value.trim();
    if (!Object.keys(o).length) delete st.banText[id]; if (!Object.keys(st.banText).length) delete st.banText;
    t.classList.toggle("ed", !!(st.banText && st.banText[id] && st.banText[id][key])); markDirty();
    clearTimeout(beT); beT = setTimeout(function(){ bePrev(id); }, 150);
  });
  // الضغط على كلمة داخل البنر يفتح خانتها
  document.addEventListener("click", function(e){
    var pv = mode === "admin" && e.target.closest && e.target.closest("[data-beprev]"); if (!pv) return;
    e.preventDefault(); e.stopPropagation(); var id = pv.dataset.beprev;
    if (beOpenId !== id) { beOpenId = id; beLive(); pv = document.querySelector('[data-beprev="' + id + '"]'); }
    var r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : (document.caretPositionFromPoint ? (function(p){ return p && { startContainer: p.offsetNode }; })(document.caretPositionFromPoint(e.clientX, e.clientY)) : null);
    var n = r && r.startContainer, idx = n && n.nodeType === 3 ? banTextNodes(pv).indexOf(n) : -1;
    if (idx < 0) { var lst = banTextNodes(pv), best = -1, bd = 1e9; lst.forEach(function(x, j){ var rr = document.createRange(); rr.selectNodeContents(x); var b = rr.getBoundingClientRect(), dx = Math.max(b.left - e.clientX, 0, e.clientX - b.right), dy = Math.max(b.top - e.clientY, 0, e.clientY - b.bottom), dd = dx + dy; if (dd < bd) { bd = dd; best = j; } }); if (bd < 30) idx = best; }
    var inp = idx >= 0 && document.querySelector('[data-bet="' + id + ':' + idx + '"]'); if (inp) { inp.focus(); inp.select(); inp.closest(".be-tx").classList.add("hl"); setTimeout(function(){ inp.closest(".be-tx") && inp.closest(".be-tx").classList.remove("hl"); }, 1200); }
  }, true);
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return; var t, st = draft.store, y = window.scrollY, re = function(){ markDirty(); beLive(); window.scrollTo(0, y); };
    if ((t = e.target.closest("[data-betog]"))) { beOpenId = beOpenId === t.dataset.betog ? null : t.dataset.betog; beLive(); window.scrollTo(0, y); return; }
    if ((t = e.target.closest("[data-bedes]"))) { var k = t.dataset.bedes.split(":"), d = beDesign(k[0]); st.banArt = st.banArt || {}; st.banArt[k[0]] = ((d.i + Number(k[1]) + d.n) % d.n) + 1; re(); return; }
    if ((t = e.target.closest("[data-beauto]"))) { var id = t.dataset.beauto; st.banArt = st.banArt || {}; if (t.checked) delete st.banArt[id]; else st.banArt[id] = beDesign(id).i + 1; re(); return; }
    if ((t = e.target.closest("[data-betr]"))) { var k2 = t.dataset.betr.split(":"), dI = beDesign(k2[0]).i; if (st.banText && st.banText[k2[0]]) { delete st.banText[k2[0]][dI + ":" + k2[1]]; if (!Object.keys(st.banText[k2[0]]).length) delete st.banText[k2[0]]; } re(); return; }
    if ((t = e.target.closest("[data-beshow]"))) { var sid = t.dataset.beshow, on = t.checked; st.promos = orderOf(st.promos, promoDefs()).map(function(x){ return x.id === sid ? { id: x.id, on: on } : x; }); re(); if (typeof renderLayout === "function") renderLayout(); return; }
    if ((t = e.target.closest("[data-beauto2]"))) { if (st.banPicks) delete st.banPicks[t.dataset.beauto2]; re(); return; }
    if ((t = e.target.closest("[data-bereset2]"))) { var rid = t.dataset.bereset2; ["banText", "banPicks", "banArt", "banEdit"].forEach(function(k){ if (st[k]) delete st[k][rid]; }); re(); return; }
    if ((t = e.target.closest("[data-bepick]"))) { var pid = t.dataset.bepick, one = BE_PICK[pid][1];
      ppOpen((BE_LBL[pid] || pid) + ": " + BE_PICK[pid][0], one ? "اختر منتجًا واحدًا." + (pid === "top" ? " يجب أن يكون عليه خصم (سعر قبل الخصم)." : " يجب أن يكون عليه عرض كمية.") : "تظهر أول المنتجات (التي لها صور) داخل اللافتة.", (st.banPicks && st.banPicks[pid]) || [], function(ids){
        ids = ids || []; if (one) { ids = ids.filter(function(x){ var p = dById(x); return p && (pid === "top" ? p.old > p.price : (p.packs && p.packs.length) || (typeof mustOf === "function" && mustOf(p))); }).slice(0, 1); if (!ids.length) { sToast(pid === "top" ? "اختر منتجًا عليه خصم" : "اختر منتجًا عليه عرض كمية"); return; } }
        st.banPicks = st.banPicks || {}; if (ids.length) st.banPicks[pid] = ids; else delete st.banPicks[pid]; markDirty(); beLive(); }); return; }
  });
  function renderBans(){
    var box = $("aBans"); if (!box || !draft) return;
    var st = draft.store; st.banPicks = st.banPicks || {}; st.bans = st.bans || []; st.banEdit = st.banEdit || {}; st.forYou = (st.forYou || []).filter(function(id){ return dById(id); });
    var saved = S, savedImgs = D.imgs; S = st; D.imgs = draft.imgs; var prev = {};
    try { var tmp = document.createElement("div"); tmp.innerHTML = banners(); Array.prototype.forEach.call(tmp.querySelectorAll(".kq-ban"), function(b){ prev[b.dataset.bid] = b.outerHTML; }); } catch(e){}
    S = saved; D.imgs = savedImgs; setTimeout(beLive, 0); setTimeout(function(){ var bx = $("aBans"); if (bx) { var sv2 = D.imgs; D.imgs = draft.imgs; applyCuts(bx); D.imgs = sv2; } }, 0);
    box.innerHTML = '<div class="card" id="beLive"></div>' +
      '<div class="card"><div class="sec-head" style="margin:0"><h2>لافتات خاصة</h2><button class="btn btn-brand" type="button" id="addBan">+ لافتة جديدة</button></div><p class="hint">أنشئ لافتة بعنوانك ولونك وصورك، واختر ما يحدث عندما يضغط الزبون عليها.</p><div class="alist">' +
        (st.bans.length ? st.bans.map(function(b){
          return '<div class="banrow custom"><div class="ban-prev">' + (prev[b.id] || '') + '</div><div class="ban-side"><div class="sec-head" style="margin:0"><b>' + esc(b.title || "لافتة بدون عنوان") + '</b><button class="del" type="button" data-bandel="' + b.id + '">حذف اللافتة</button></div>' + thumbs(b.ids) + banEditor(b.id, b, true) + '</div></div>'; }).join("") : '<p class="empty">لا توجد لافتات خاصة. اضغط «+ لافتة جديدة».</p>') + '</div></div>' +
      '<div class="card"><div class="sec-head" style="margin:0"><h2>منتجات «لك»</h2><button class="btn btn-brand" type="button" id="fyPick">اختر المنتجات</button></div><p class="hint">المنتجات التي تظهر أولًا في تصفية «لك» بالصفحة الرئيسية، بالترتيب الذي تحدده بالأسهم، ثم تظهر بقية المنتجات، إلا إذا حدّدت «المختارة فقط».</p>' +
        '<label class="chk"><input type="checkbox" id="fyOnly"' + (st.forOnly ? ' checked' : '') + '>اعرض المنتجات المختارة فقط</label><div class="alist">' +
        (st.forYou.length ? st.forYou.map(function(id, i){ var p = dById(id); return '<div class="lay-row"><span class="pos">' + (i + 1) + '</span><span class="fy-img">' + imgTag(p.img, "") + '</span><b>' + esc(p.name) + '</b>' + mvBtns("fy", id, true) + '<button class="del" type="button" data-fydel="' + id + '">إزالة</button></div>'; }).join("") : '<p class="empty">لم تختر منتجات. حاليًا يعرض قسم «لك» جميع المنتجات، وتظهر العروض أولًا.</p>') + '</div></div>';
  }
  function onBanInput(e){
    if (mode !== "admin" || !e.target.dataset || !e.target.dataset.be) return;
    var k = e.target.dataset.be.split(":"), o = beObj(k[0]), f = k[1], t = e.target;
    if (t.type === "checkbox") { if (t.checked) o[f] = true; else delete o[f]; }
    else if (f === "picsN") { if (Number(t.value) === 3) delete o.picsN; else o.picsN = Number(t.value); }
    else if (f === "bprice") { var bv = Number(t.value); if (bv > 0) o.bprice = Math.round(bv * 100) / 100; else delete o.bprice; }
    else if (t.value.trim()) o[f] = t.value; else if (f !== "title" || !o.ids) delete o[f]; else o[f] = "";
    markDirty();
    if (e.type === "change" || t.type === "color") { var y = window.scrollY; renderBans(); window.scrollTo(0, y); }
  }
  document.addEventListener("input", onBanInput); document.addEventListener("change", onBanInput);
  document.addEventListener("change", function(e){ if (mode === "admin" && e.target.id === "fyOnly") { if (e.target.checked) draft.store.forOnly = true; else delete draft.store.forOnly; markDirty(); } });
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t, st = draft.store;
    if ((t = e.target.closest("[data-banpick]"))) { var id = t.dataset.banpick; ppOpen("صور اللافتة: " + PROMO_LABEL[id], "تظهر صور أول ٣ منتجات داخل اللافتة (المنتجات التي لها صور فعلية فقط).", st.banPicks[id] || [], function(ids){ if (ids.length) st.banPicks[id] = ids; else delete st.banPicks[id]; renderBans(); }); return; }
    if ((t = e.target.closest("[data-bestyle]"))) { var ks = t.dataset.bestyle.split(":"), os = beObj(ks[0]); os.style = ks[1]; markDirty(); var ys = window.scrollY; renderBans(); window.scrollTo(0, ys); return; }
    if ((t = e.target.closest("[data-bedsum]"))) { var bd = t.parentNode; banOpen[t.dataset.bedsum] = !bd.open; return; }
    if ((t = e.target.closest("[data-becolor]"))) { var kc2 = t.dataset.becolor.split(":"), ob = beObj(kc2[0]); if (kc2[1]) ob.color = kc2[1]; else { delete ob.color; delete ob.color2; } markDirty(); var y1 = window.scrollY; renderBans(); window.scrollTo(0, y1); return; }
    if ((t = e.target.closest("[data-begrad]"))) { var og = beObj(t.dataset.begrad); if (og.color2) delete og.color2; else { og.color2 = "#FFD84D"; if (!og.color) og.color = "#E8394F"; } markDirty(); var y2 = window.scrollY; renderBans(); window.scrollTo(0, y2); return; }
    if ((t = e.target.closest("[data-banimg]"))) { pickTarget = "ban:" + t.dataset.banimg; $("pickFile").click(); return; }
    if ((t = e.target.closest("[data-banimgdel]"))) { delete beObj(t.dataset.banimgdel).img; delete beObj(t.dataset.banimgdel).showText; markDirty(); renderBans(); return; }
    if ((t = e.target.closest("[data-bereset]"))) { delete st.banEdit[t.dataset.bereset]; delete st.banPicks[t.dataset.bereset]; markDirty(); renderBans(); return; }
    if ((t = e.target.closest("[data-banauto]"))) { delete st.banPicks[t.dataset.banauto]; markDirty(); renderBans(); return; }
    if (e.target.closest("#addBan")) { st.bans.push({ id: uid("b"), title: "عرض خاص", color: BAN_COLORS[st.bans.length % BAN_COLORS.length], ids: [] }); markDirty(); renderBans(); renderLayout(); return; }
    if ((t = e.target.closest("[data-bancolor]"))) { var kc = t.dataset.bancolor.split(":"); st.bans.forEach(function(b){ if (b.id === kc[0]) b.color = kc[1]; }); markDirty(); renderBans(); return; }
    if ((t = e.target.closest("[data-banprods]"))) { var bb = st.bans.filter(function(b){ return b.id === t.dataset.banprods; })[0]; ppOpen("منتجات اللافتة: " + (bb.title || ""), "تظهر للزبون عند الضغط على اللافتة، وتظهر أول ٣ صور داخل اللافتة.", bb.ids || [], function(ids){ bb.ids = ids; renderBans(); }); return; }
    if ((t = e.target.closest("[data-bandel]"))) { if (t.dataset.c !== "1") { t.dataset.c = "1"; t.textContent = "هل أنت متأكد؟ اضغط مرة أخرى"; return; }
      st.bans = st.bans.filter(function(b){ return b.id !== t.dataset.bandel; }); if (st.promos) st.promos = st.promos.filter(function(x){ return x.id !== t.dataset.bandel; }); markDirty(); renderBans(); renderLayout(); return; }
    if (e.target.closest("#fyPick")) { ppOpen("منتجات «لك»", "رتّبها لاحقًا بالأسهم.", st.forYou || [], function(ids){ st.forYou = ids; renderBans(); }); return; }
    if ((t = e.target.closest("[data-fydel]"))) { st.forYou = st.forYou.filter(function(id){ return id !== t.dataset.fydel; }); markDirty(); renderBans(); return; }
  });

  /* ---------- analytics ---------- */
  var statMetric = "revenue";
  function renderStats(){
    var box = $("aStats"); if (!box) return;
    if (!apiUrl()) { box.innerHTML = '<div class="card"><p class="hint">يتطلب التحليل خادم الطلبات.</p></div>'; return; }
    box.innerHTML = '<div class="card"><div class="sec-head" style="margin:0"><h2>التحليل</h2><div class="pays seg" role="group" aria-label="المدة">' + [[1,"اليوم"],[7,"٧ أيام"],[30,"٣٠ يومًا"],[90,"٣ أشهر"],[365,"سنة"]].map(function(x){ return '<button type="button" data-sdays="' + x[0] + '" aria-pressed="' + (statDays === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div></div><div id="aStatBody" class="hint">جارٍ التحميل…</div></div>';
    api("/admin/stats", { pin: adminPin, days: statDays }).then(function(j){
      var el = $("aStatBody"); if (!el) return;
      if (!j.ok) { el.textContent = j.code === "config" ? "يتطلب التحليل قاعدة بيانات الطلبات (DB) في Cloudflare، وتحديث شيفرة الخادم." : j.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare ليعمل التحليل (الدليل، القسم ٨)." : "تعذر جلب التحليل (" + (j.code || "?") + ")."; return; }
      statCache = j; statNames = j.names || {}; el.className = "stat-body"; el.innerHTML = statsHTML(j);
    });
  }
  function mny(v){ v = Number(v || 0); return Math.abs(v) >= 10000 ? num(Math.round(v)) : num(v); }   // المبالغ بالهللة لين ١٠ آلاف (المالك يبي الأرقام مضبوطة)، وفوقها ريال صحيح
  var statNames = {};   // أسماء «منتج من عندي» (c:…) يرجعها الخادم مع التحليل
  function pname(id){ var p = dById(id); return p ? p.name : statNames[id] ? statNames[id] + " (من عندنا)" : String(id).indexOf("c:") === 0 ? "منتج مضاف يدويًا (بالكتابة)" : "منتج محذوف"; }
  function pct(a, b){ return b ? Math.round(a / b * 100) : 0; }
  var PREV_OK = true;
  function prevOk(j){ var old = j.daily.filter(function(d){ return d.day < j.from && d.orders > 0; }).length; return old >= Math.max(1, Math.floor(j.days * 0.7)); }
  function delta(cur, prev, invert){ if (!PREV_OK) return ''; if (!prev) return cur ? '<em class="dl up">جديد</em>' : ''; var d = Math.round((cur - prev) / Math.abs(prev) * 100); if (!d) return '<em class="dl">الفترة السابقة نفسها</em>'; var good = invert ? d < 0 : d > 0; return '<em class="dl ' + (good ? 'up' : 'down') + '">' + (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) + '٪ مقارنة بالفترة السابقة</em>'; }
  function sumDays(list){ var o = { cost: 0, orders: 0, revenue: 0, items: 0, card: 0, fees: 0, canceled: 0, newc: 0, deliv_ms: 0, deliv_n: 0, deliv_rev: 0, visits: 0, carts: 0, checkouts: 0 }; list.forEach(function(d){ Object.keys(o).forEach(function(k){ o[k] += Number(d[k] || 0); }); }); return o; }
  function sec(title, body, hint){ return '<section class="an-sec"><h3>' + title + '</h3>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + body + '</section>'; }
  var DOW = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  function statsHTML(j){
    var cur = j.daily.filter(function(d){ return d.day >= j.from; }), old = j.daily.filter(function(d){ return d.day < j.from; });
    var A = sumDays(cur), B = sumDays(old), avg = A.orders ? A.revenue / A.orders : 0, avgB = B.orders ? B.revenue / B.orders : 0;
    PREV_OK = prevOk(j);
    var tile = function(v, l, d){ return '<div class="stat"><b>' + v + '</b><span>' + l + '</span>' + (d || '') + '</div>'; };
    var dmin = A.deliv_n ? Math.round(A.deliv_ms / A.deliv_n / 60000) : null;
    var withCost = j.items.filter(function(x){ return x.qty > 0 && x.cost > 0; }), revC = withCost.reduce(function(a, x){ return a + x.revenue; }, 0), costC = withCost.reduce(function(a, x){ return a + x.cost; }, 0);
    var tipsH = tipsHTML(insights(j), true);
    var h = tipsH + '<div class="stats mini an-tiles">' +
      (costC > 0 ? tile(num(Math.round(revC - costC)), "ريال ربح" + (withCost.length < j.items.filter(function(x){ return x.qty > 0; }).length ? " (للمنتجات التي لها سعر شراء)" : ""), delta(A.revenue - A.cost, B.revenue - B.cost)) + tile(pct(revC - costC, revC) + '٪', "هامش الربح", '') : '') +
      tile(num(A.orders), "طلب", delta(A.orders, B.orders)) + tile(mny(A.revenue), "ريال مبيعات", delta(A.revenue, B.revenue)) +
      tile(A.orders ? num(Math.round(avg * 10) / 10) : '—', "ريال متوسط الطلب", delta(avg, avgB)) + tile(num(A.items), "قطعة بيعت", delta(A.items, B.items)) +
      tile(num((j.customers || {}).fresh || 0), "زبون جديد", delta((j.customers || {}).fresh || 0, (j.customers || {}).freshPrev || 0)) + tile(A.orders + A.canceled ? pct(A.canceled, A.orders + A.canceled) + '٪' : '—', "نسبة الإلغاء (" + num(A.canceled) + ")", delta(A.canceled, B.canceled, true)) +
      tile(dmin == null ? '—' : num(dmin) + ' د', "متوسط وقت التوصيل", dmin == null ? '' : delta(A.deliv_ms / A.deliv_n, B.deliv_n ? B.deliv_ms / B.deliv_n : 0, true)) + tile(A.visits ? pct(A.orders, A.visits) + '٪' : '—', "من الزيارات تحوّلت إلى طلبات", '') + '</div>';
    h += '<div class="st-split"><div><span>طُلب</span><b>' + num(A.orders) + ' طلب</b><em>' + mny(A.revenue) + ' ر.س</em></div><div class="ok"><span>تم توصيله</span><b>' + num(A.deliv_n) + ' طلب</b><em>' + mny(A.deliv_rev) + ' ر.س</em></div><div class="wait"><span>لم يُوصَّل بعد</span><b>' + num(Math.max(0, A.orders - A.deliv_n)) + ' طلب</b><em>' + mny(Math.max(0, Math.round((A.revenue - A.deliv_rev) * 100) / 100)) + ' ر.س</em></div><div class="no"><span>أُلغي</span><b>' + num(A.canceled) + ' طلب</b><em>لا يُحتسب في المبيعات</em></div></div>' +
      '<div class="verify" id="aVerify"><span class="ic">' + ic("check") + '</span><span class="t"><b>دقة الأرقام</b><span id="aVerifyMsg">يمكنك التحقق من مطابقة أرقام هذه المدة لسجل الطلبات طلبًا بطلب.</span></span><button class="btn btn-soft" type="button" id="aVerifyBtn">راجع الآن</button></div>';
    if (!A.orders && !A.visits) return h + '<p class="hint">لا توجد بيانات لهذه المدة حتى الآن. يبدأ جمع التحليل بعد تحديث شيفرة الخادم.</p>';
    // chart
    var days = [], map = {}; cur.forEach(function(d){ map[d.day] = d; });
    var start = new Date(j.from + "T00:00:00Z"), n = Math.min(j.days, 366);
    for (var i = 0; i < n; i++) { var ds = new Date(start.getTime() + i * 864e5).toISOString().slice(0, 10); days.push(map[ds] || { day: ds }); }
    if (n > 92) { var wk = []; for (var w = 0; w < days.length; w += 7) { var g = days.slice(w, w + 7), sm = sumDays(g); sm.day = g[0].day; wk.push(sm); } days = wk; }
    var MET = { revenue: ["المبيعات", " ر.س"], orders: ["الطلبات", " طلب"], visits: ["الزيارات", " زيارة"] };
    var val = function(d){ return Number(d[statMetric] || 0); }, mx = Math.max.apply(null, days.map(val)) || 1, W = 640, H = 160, bw = W / days.length;
    var bars = days.map(function(d, i){ var v = val(d), hh = v / mx * (H - 22); return '<g class="bar"><rect class="hit" x="' + (i * bw) + '" y="0" width="' + bw + '" height="' + H + '"></rect>' + (v ? '<rect class="m" x="' + (i * bw + Math.max(0.5, bw * 0.14)) + '" y="' + (H - 18 - hh) + '" width="' + Math.max(1.5, bw * 0.72) + '" height="' + hh + '" rx="' + Math.min(4, bw * 0.3) + '"></rect>' : '') + '<title>' + d.day + (n > 92 ? ' (أسبوع)' : '') + ': ' + num(Math.round(v)) + MET[statMetric][1] + '</title></g>'; }).join("");
    h += sec(MET[statMetric][0] + (n > 92 ? ' كل أسبوع' : ' كل يوم'), '<div class="pays seg mini" role="group">' + Object.keys(MET).map(function(k){ return '<button type="button" data-smetric="' + k + '" aria-pressed="' + (statMetric === k) + '">' + MET[k][0] + '</button>'; }).join("") + '</div>' +
      '<div class="chartbox"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + MET[statMetric][0] + '، أعلى قيمة ' + Math.round(mx) + '" preserveAspectRatio="none"><line class="base" x1="0" x2="' + W + '" y1="' + (H - 18) + '" y2="' + (H - 18) + '"></line>' + bars + '</svg><div class="axis"><span>' + days[0].day.slice(5) + '</span><span>الأعلى: ' + num(Math.round(mx)) + MET[statMetric][1] + '</span><span>' + days[days.length - 1].day.slice(5) + '</span></div></div>');
    // funnel
    if (A.visits) { var fun = [["زاروا المتجر", A.visits], ["أضافوا إلى السلة", A.carts], ["فتحوا صفحة الطلب", A.checkouts], ["أرسلوا الطلب", A.orders]];
      h += sec("رحلة الزبون (تقريبية)", '<p class="hint">الأرقام الدقيقة (الزوار الفريدون، والمصادر، ودقة العدّاد) متوفرة في <button type="button" class="linkbtn" data-atab="visits">الزوار والتحويل</button>.</p><div class="funnel">' + fun.map(function(x){ return '<div class="frow"><span>' + x[0] + '</span><i class="meter"><i style="width:' + Math.max(2, pct(x[1], A.visits)) + '%"></i></i><b>' + num(x[1]) + '</b><em>' + pct(x[1], A.visits) + '٪</em></div>'; }).join("") + '</div>' +
        (A.carts > A.orders ? '<p class="hint">' + num(A.carts - A.orders) + ' زيارة أضافت إلى السلة ولم تُكمل الطلب. جرّب خفض حد التوصيل المجاني أو تقديم عرض مشجّع.</p>' : ''), "تُحتسب كل زيارة مرة واحدة، ولا نحفظ أي بيانات شخصية للزوار."); }
    // heatmap weekday x hour
    if (j.hours.length) { var hm = {}, hmx = 0, byDow = [0,0,0,0,0,0,0], byH = {};
      j.hours.forEach(function(x){ var dw = new Date(x.day + "T12:00:00Z").getUTCDay(), k = dw + ":" + x.hour; hm[k] = (hm[k] || 0) + x.orders; hmx = Math.max(hmx, hm[k]); byDow[dw] += x.orders; byH[x.hour] = (byH[x.hour] || 0) + x.orders; });
      var bestD = byDow.indexOf(Math.max.apply(null, byDow)), bestH = Object.keys(byH).sort(function(a, b){ return byH[b] - byH[a]; })[0];
      var hl = function(hr){ hr = Number(hr); return (hr % 12 || 12) + (hr < 12 ? ' الصباح' : hr < 17 ? ' الظهر' : ' المساء'); };
      h += sec("أوقات الطلب", '<p class="an-lead">أكثر يوم: <b>' + DOW[bestD] + '</b> · أكثر ساعة: <b>' + hl(bestH) + '</b></p><div class="heat" role="table" aria-label="الطلبات حسب اليوم والساعة"><div class="hrow head"><span></span>' + [0,3,6,9,12,15,18,21].map(function(x){ return '<em style="grid-column:span 3">' + (x % 12 || 12) + (x < 12 ? 'ص' : 'م') + '</em>'; }).join("") + '</div>' +
        [6,0,1,2,3,4,5].map(function(dw){ var row = ''; for (var hr = 0; hr < 24; hr++) { var v = hm[dw + ":" + hr] || 0, lv = v ? Math.ceil(v / hmx * 4) : 0; row += '<i class="l' + lv + '" title="' + DOW[dw] + ' ' + hl(hr) + ': ' + v + ' طلب"></i>'; } return '<div class="hrow"><span>' + DOW[dw] + '</span>' + row + '</div>'; }).join("") + '</div>', "يمثل كل مربع ساعة؛ فكلما كان لونه أغمق، زادت الطلبات. استفد من ذلك في تنظيم أوقات المندوب والخبز الطازج."); }
    // categories
    var catRev = {}, catQty = {}; j.items.forEach(function(x){ var p = dById(x.id), c = p ? p.cat : "?"; catRev[c] = (catRev[c] || 0) + x.revenue; catQty[c] = (catQty[c] || 0) + x.qty; });
    var cats = Object.keys(catRev).filter(function(c){ return catRev[c] > 0; }).sort(function(a, b){ return catRev[b] - catRev[a]; }), tot = cats.reduce(function(s2, c){ return s2 + catRev[c]; }, 0);
    if (cats.length) h += sec("المبيعات حسب القسم", '<div class="tbl">' + cats.map(function(c){ var cc = draft.cats.filter(function(x){ return x.id === c; })[0]; return '<div class="trow cat"><span class="nm">' + esc(cc ? cc.name : "أخرى") + '<i class="meter"><i style="width:' + pct(catRev[c], catRev[cats[0]]) + '%"></i></i></span><span class="v">' + num(Math.round(catRev[c])) + ' ر.س</span><span class="v muted">' + pct(catRev[c], tot) + '٪ · ' + num(catQty[c]) + ' قطعة</span></div>'; }).join("") + '</div>');
    // top products with trend
    var sold = j.items.filter(function(x){ return x.qty > 0; }), tmax = sold.length ? sold[0].qty : 1;
    if (sold.length) h += sec("الأكثر مبيعًا", '<div class="tbl">' + sold.slice(0, 15).map(function(x, i){ var p = dById(x.id);
      return '<div class="trow"><span class="pos">' + (i + 1) + '</span>' + (p ? imgTag(p.img, "") : '<span></span>') + '<span class="nm">' + esc(pname(x.id)) + '<i class="meter"><i style="width:' + pct(x.qty, tmax) + '%"></i></i></span><span class="v">' + num(x.qty) + ' قطعة' + (x.prev ? (x.qty > x.prev ? ' <em class="dl up">▲</em>' : x.qty < x.prev ? ' <em class="dl down">▼</em>' : '') : '') + '</span><span class="v">' + num(Math.round(x.revenue)) + ' ر.س</span><span class="v muted">' + (x.cost > 0 ? '<b class="' + (x.revenue - x.cost < x.revenue * 0.1 ? 'down' : 'up') + '">ربح ' + num(Math.round(x.revenue - x.cost)) + '</b> · ' : '') + 'في ' + pct(x.orders, A.orders) + '٪ من الطلبات</span></div>'; }).join("") + '</div>');
    // movers
    var movers = j.items.filter(function(x){ return x.prev > 0 || x.qty > 0; }).map(function(x){ return { id: x.id, d: x.qty - x.prev, qty: x.qty, prev: x.prev }; });
    var up = movers.filter(function(m){ return m.d > 0 && m.prev; }).sort(function(a, b){ return b.d - a.d; }).slice(0, 5), down = movers.filter(function(m){ return m.d < 0; }).sort(function(a, b){ return a.d - b.d; }).slice(0, 5);
    if (up.length || down.length) h += sec("ما ارتفع وما انخفض", '<div class="two">' + '<div class="tbl"><b class="up">زادت مبيعاته</b>' + (up.map(moverRow).join("") || '<p class="hint">—</p>') + '</div><div class="tbl"><b class="down">انخفضت مبيعاته</b>' + (down.map(moverRow).join("") || '<p class="hint">—</p>') + '</div></div>', "مقارنة بالمدة السابقة نفسها.");
    // viewed but not bought
    var vmap = {}; j.views.forEach(function(v){ vmap[v.id] = v; }); var smap = {}; j.items.forEach(function(x){ smap[x.id] = x.qty; });
    var cold = j.views.filter(function(v){ return v.views >= 3 && dById(v.id); }).map(function(v){ return { id: v.id, views: v.views, carts: v.carts, sold: smap[v.id] || 0 }; }).filter(function(v){ return v.sold <= v.views * 0.15; }).sort(function(a, b){ return b.views - a.views; }).slice(0, 10);
    if (cold.length) h += sec("يشاهدونه ولا يشترونه", '<div class="tbl">' + cold.map(function(v){ var p = dById(v.id); return '<div class="trow cold">' + imgTag(p.img, "") + '<span class="nm">' + esc(p.name) + '</span><span class="v">' + num(v.views) + ' مشاهدة</span><span class="v">' + num(v.sold) + ' بيع</span><span class="v muted">' + num(p.price) + ' ر.س</span></div>'; }).join("") + '</div>', "منتجات تُفتح صفحاتها كثيرًا ويقلّ شراؤها. ربما يكون السعر مرتفعًا أو الصورة غير واضحة.");
    // searches
    if (j.searches.length) { var miss = j.searches.filter(function(x){ return x.miss > 0; }).sort(function(a, b){ return b.miss - a.miss; });
      h += sec("عمّ يبحثون", '<div class="two"><div class="tbl"><b>الأكثر بحثًا</b><div class="tags">' + j.searches.slice(0, 20).map(function(x){ return '<span class="atag">' + esc(x.q) + ' <em>' + x.n + '</em></span>'; }).join("") + '</div></div>' +
        '<div class="tbl"><b class="down">بحثوا عنه ولم يجدوه</b>' + (miss.length ? '<div class="tags">' + miss.slice(0, 20).map(function(x){ return '<span class="atag miss">' + esc(x.q) + ' <em>' + x.miss + '</em></span>'; }).join("") + '</div><p class="hint">هذه فرص متاحة: منتجات يطلبها الزبائن وليست متوفرة لديك، أو موجودة باسم آخر.</p>' : '<p class="hint">كل ما بحثوا عنه وجدوه.</p>') + '</div></div>'); }
    // stock forecast + dead stock
    var per = {}; j.items.forEach(function(x){ per[x.id] = x.qty / j.days; });
    var fc = draft.products.filter(function(p){ return per[p.id] > 0 && qtyOf(p.id) != null && qtyOf(p.id) > 0; }).map(function(p){ return { p: p, q: qtyOf(p.id), d: qtyOf(p.id) / per[p.id] }; }).filter(function(x){ return x.d <= 14; }).sort(function(a, b){ return a.d - b.d; });
    var dead = draft.products.filter(function(p){ return p.stock && !(smap[p.id] > 0); });
    h += sec("المخزون", (fc.length ? '<div class="tbl"><b>يوشك على النفاد (حسب سرعة البيع)</b>' + fc.slice(0, 12).map(function(x){ return '<div class="trow fc">' + imgTag(x.p.img, "") + '<span class="nm">' + esc(x.p.name) + '</span><span class="v">متبقٍّ ' + num(x.q) + '</span><span class="v ' + (x.d < 3 ? 'down' : '') + '"><b>ينفد بعد ' + (x.d < 1 ? 'أقل من يوم' : num(Math.round(x.d)) + ' يوم') + '</b></span></div>'; }).join("") + '</div>' : '<p class="hint">لا يوجد منتج سينفد خلال أسبوعين (من المنتجات المحدد لها كمية).</p>') +
      (dead.length && A.orders >= 5 ? '<div class="tbl"><b>لم تُبع منه أي قطعة خلال هذه المدة (' + num(dead.length) + ')</b><div class="tags">' + dead.slice(0, 30).map(function(p){ return '<span class="atag">' + esc(p.name) + '</span>'; }).join("") + '</div></div>' : ''));
    // customers
    var C = j.customers || {};
    if (C.total) h += sec("الزبائن", '<div class="stats mini">' + tile(num(C.total || 0), "زبون منذ البداية") + tile(num(C.active || 0), "طلبوا خلال هذه المدة") + tile(num(C.fresh || 0), "أول طلب لهم") + tile(num(C.loyal || 0), "عادوا وطلبوا مرة أخرى") + tile(num(C.gone || 0), "زبائن متكررون لم يطلبوا منذ شهر") + '</div>' +
      (j.topCustomers.length ? '<div class="tbl"><b>أفضل الزبائن</b>' + j.topCustomers.map(function(c, i){ return '<div class="trow cust"><span class="pos">' + (i + 1) + '</span><span class="nm">' + esc(c.name || "زبون") + '<br><span dir="ltr">' + esc(c.phone || ("05•••" + c.tail)) + '</span>' + contactButtons(c.phone) + '</span><span class="v">' + num(c.orders) + ' طلب</span><span class="v">' + num(Math.round(c.revenue)) + ' ر.س</span><span class="v muted">آخر طلب ' + esc(c.last) + '</span></div>'; }).join("") + '</div>' : ''),
      "يُعرَّف الزبون برقم جواله، ونحفظ آخر ٤ أرقام فقط. «لم يطلبوا منذ شهر» فرصة: تواصل معهم بعرض.");
    // payment + fees
    h += sec("خيارات الدفع الأصلية والتوصيل", '<div class="stats mini">' + tile(pct(A.orders - A.card, A.orders) + '٪', "اختار الدفع النقدي") + tile(pct(A.card, A.orders) + '٪', "اختار الدفع بالبطاقة") + tile(num(Math.round(A.fees)), "ريال رسوم توصيل") + tile(num(A.orders ? Math.round(A.items / A.orders * 10) / 10 : 0), "قطعة في الطلب الواحد") + '</div>');
    // bought together
    var rules = [];
    j.pairs.forEach(function(pr){ [[pr.a, pr.b], [pr.b, pr.a]].forEach(function(ab){ var base = j.ordersWith[ab[0]] || 0; if (base >= 2 && pr.n > 0 && dById(ab[0]) && dById(ab[1])) rules.push({ x: ab[0], y: ab[1], n: pr.n, base: base, c: pr.n / base }); }); });
    rules.sort(function(a, b){ return b.c - a.c || b.n - a.n; });
    h += sec("يشترونها معًا", rules.length ? '<div class="tbl">' + rules.slice(0, 20).map(function(r){ var px = dById(r.x), already = (px.sugg || []).indexOf(r.y) > -1;
        return '<div class="trow rule">' + imgTag(px.img, "") + '<span class="nm">الذين يأخذون <b>' + esc(px.name) + '</b> يأخذون معه <b>' + esc(pname(r.y)) + '</b></span><span class="v"><b>' + Math.round(r.c * 100) + '٪</b> <small class="muted">(' + r.n + ' من ' + r.base + ' طلب)</small></span>' +
          (already ? '<span class="v muted">مقترح ✓</span>' : '<button class="btn btn-soft sm" type="button" data-mksugg="' + r.x + ':' + r.y + '">أضفه كمقترح</button>') + '</div>'; }).join("") + '</div>' : '<p class="empty">لا توجد حتى الآن منتجات تتكرر معًا في أكثر من طلب.</p>', "من جميع الطلبات منذ البداية. زر «أضفه كمقترح» يضيفه في قسم «يحلى معه» بصفحة المنتج.");
    h += '<div class="actions an-exp"><button class="btn btn-soft" type="button" id="expStats">' + ic("box") + 'نزّل التحليل (Excel)</button></div>';
    return h;
  }
  function moverRow(m){ var p = dById(m.id); return '<div class="trow mv">' + (p ? imgTag(p.img, "") : '<span></span>') + '<span class="nm">' + esc(pname(m.id)) + '</span><span class="v">' + num(m.prev) + ' ← ' + num(m.qty) + '</span></div>'; }
  function csvDownload(name, rows){
    var csv = "﻿" + rows.map(function(r){ return r.map(function(c){ c = c == null ? "" : String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function exportStats(j){
    var rows = [["اليوم","الطلبات","المبيعات","القطع","البطاقة البنكية","رسوم التوصيل","ملغي","زبائن جدد","زيارات"]];
    j.daily.filter(function(d){ return d.day >= j.from; }).forEach(function(d){ rows.push([d.day, d.orders, d.revenue, d.items || 0, d.card || 0, d.fees || 0, d.canceled || 0, d.newc || 0, d.visits || 0]); });
    rows.push([]); rows.push(["المنتج","القطع","المبيعات","عدد الطلبات"]);
    j.items.filter(function(x){ return x.qty > 0; }).forEach(function(x){ rows.push([pname(x.id), x.qty, x.revenue, x.orders]); });
    csvDownload("تحليل-متاجر-أحد-" + j.from + ".csv", rows);
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t;
    if ((t = e.target.closest("[data-sdays]"))) { statDays = Number(t.dataset.sdays); renderStats(); return; }
    if ((t = e.target.closest("[data-smetric]"))) { statMetric = t.dataset.smetric; if (statCache) $("aStatBody").innerHTML = statsHTML(statCache); return; }
    if (e.target.closest("#expStats") && statCache) { exportStats(statCache); return; }
    if ((t = e.target.closest("#aVerifyBtn, #aFixBtn")) && statCache) { var fix = t.id === "aFixBtn", m = $("aVerifyMsg"), vb = $("aVerify"); t.disabled = true; m.textContent = fix ? "جارٍ التصحيح…" : "جارٍ المراجعة طلبًا بطلب…";
      api("/admin/verify", { pin: adminPin, from: statCache.from, fix: fix }).then(function(v){ t.disabled = false;
        if (!v.ok) { m.textContent = v.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare أولًا." : "تعذرت المراجعة (" + (v.code || "?") + ")."; return; }
        if (v.clean || v.fixed) { vb.className = "verify good"; m.innerHTML = (v.fixed ? 'تم التصحيح، وهي الآن ' : '') + '<b>مطابقة ١٠٠٪</b> لسجل الطلبات: ' + num(v.totals.orders) + ' طلب، ' + mny(v.totals.revenue) + ' ر.س، ' + num(v.totals.canceled) + ' ملغي.' + (v.legacy ? ' (يوجد ' + v.legacy + ' طلب قديم لم يُضف بعد، اضغط «راجع» مرة أخرى)' : ''); var fb = $("aFixBtn"); if (fb) fb.remove(); if (v.fixed) renderStats(); return; }
        vb.className = "verify bad"; m.innerHTML = 'وُجد فرق: ' + v.dayDiffCount + ' رقم يومي، ' + v.itemDiffs + ' منتج، ' + v.hourDiffs + ' ساعة، ' + v.pairDiffs + ' زوج منتجات. سجل الطلبات هو المرجع الصحيح؛ اضغط «صحّح» لتتطابق بيانات التحليل معه.';
        if (!$("aFixBtn")) t.insertAdjacentHTML("afterend", '<button class="btn btn-brand" type="button" id="aFixBtn">صحّح</button>'); }); return; }
    if ((t = e.target.closest("[data-mksugg]"))) { var k = t.dataset.mksugg.split(":"), p = dById(k[0]); if (!p) return; p.sugg = (p.sugg || []).filter(function(id){ return id !== k[1]; }); p.sugg.push(k[1]); markDirty();
      if (statCache && $("aStatBody")) $("aStatBody").innerHTML = statsHTML(statCache); return; }
  });

  /* ---------- notifications (admin) ---------- */
  function renderPush(){
    var box = $("pushCard"); if (!box) return;
    var la = draft.store.lowAt == null ? 3 : draft.store.lowAt;
    box.innerHTML = '<h2>الإشعارات</h2><p class="hint">تنبيهات على الجوال: يصل إلى الإدارة كل طلب جديد، وتنبيه عند اقتراب نفاد منتج أو نفاده. ويفعّلها المندوب من صفحته، والزبون من صفحة طلبه.</p>' +
      '<div class="push-stat" id="pushStat">جارٍ الفحص…</div>' +
      '<div class="actions"><button class="btn btn-brand" type="button" id="pushAdm">' + ic("bell") + 'فعّل الإشعارات على هذا الجهاز</button><button class="btn btn-soft" type="button" id="pushTest">أرسل إشعارًا تجريبيًا</button></div><p class="status" id="pushMsgA" aria-live="polite"></p>' +
      (isIOS() && !isApp() ? '<p class="hint">على أجهزة آيفون: تعمل الإشعارات فقط عند إضافة المتجر إلى الشاشة الرئيسية (زر المشاركة ← «إضافة إلى الشاشة الرئيسية») وفتحه من الأيقونة.</p>' : '') +
      '<h2 style="margin-top:14px">تقرير نهاية اليوم</h2><p class="hint">يصل إلى أجهزة الإدارة المفعّلة للإشعارات (وإلى تيليجرام إن كان مربوطًا) كل ليلة، ويتضمن: الطلبات، والمبيعات، والربح، والمبالغ النقدية لدى المندوب، والمنتجات التي أوشكت على النفاد. ويتطلب التفعيل مرة واحدة في Cloudflare (الدليل، القسم ٩).</p>' +
      '<div class="actions"><button class="btn btn-soft" type="button" id="repTest">أرسل تقرير اليوم الآن</button></div><p class="status" id="repMsg" style="white-space:pre-line"></p>' +
      '<div class="fields" style="max-width:420px"><label for="sLow">نبّهني عندما يتبقى من المنتج (قطعة أو أقل)، ويظهر للزبون «متبقٍّ X فقط»<input id="sLow" type="number" min="0" step="1" inputmode="numeric" value="' + esc(la) + '"></label></div>';
    $("repTest").addEventListener("click", function(){ var m = $("repMsg"); m.className = "status"; m.textContent = "جارٍ الإرسال…";
      api("/admin/report-test", { pin: adminPin }).then(function(j){ if (!j.ok) { m.className = "status err"; m.textContent = j.code === "not_found" ? "حدّث شيفرة الخادم أولًا." : "لم يُرسل."; return; } m.textContent = "أُرسل:\n" + j.report.title + "\n" + j.report.body; }); });
    $("sLow").addEventListener("input", function(){ var v = Math.max(0, Math.floor(Number(this.value || 0))); draft.store.lowAt = v; markDirty(); });
    $("pushAdm").addEventListener("click", function(){ var b = this, m = $("pushMsgA"); b.disabled = true; m.className = "status"; m.textContent = "جارٍ التفعيل…";
      pushSub().then(function(sub){ return api("/push/sub", { pin: adminPin, sub: sub }); }).then(function(j){ b.disabled = false; if (!j.ok) throw j; m.textContent = "تم التفعيل، وسيصلك إشعار تأكيد الآن."; pushStat(); })
        .catch(function(e){ b.disabled = false; m.className = "status err"; m.textContent = e && e.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare أولًا (الدليل، القسم ٨)." : pushErrText(e); }); });
    $("pushTest").addEventListener("click", function(){ var m = $("pushMsgA"); m.className = "status"; m.textContent = "جارٍ الإرسال…";
      api("/push/test", { pin: adminPin }).then(function(j){ m.className = j.ok && j.sent ? "status" : "status err"; m.textContent = j.ok ? (j.sent ? "أُرسل إلى " + j.sent + " جهاز." : "لا يوجد جهاز إدارة مفعّل للإشعارات. اضغط «فعّل» أولًا.") : "لم يُرسل (" + (j.code || "?") + ")."; }); });
    pushStat(); promoPushUI(box); promoSchedUI(box);
  }
  /* ---------- إشعار للزبائن (العروض وغيرها) بعبارات جاهزة (طلب المالك ١٣ نوفمبر ٢٠٢٦) ---------- */
  // عبارات جاهزة تجذب (طلب المالك ١٤ نوفمبر ٢٠٢٦): قصيرة، بلهجتنا، وفيها أرقام حقيقية من المتجر (أقوى خصم، اسم المنتج وسعره، عرض المجموعة)
  function promoPhrases(){
    var S = D.store, nm = S.name || "متاجر أحد", fo = S.freeOver ? num(S.freeOver) : "30";
    var offs = D.products.filter(function(p){ return p.stock && p.old && Number(p.old) > Number(p.price); })
      .map(function(p){ return { p: p, pct: Math.round((1 - p.price / p.old) * 100) }; }).sort(function(a, b){ return b.pct - a.pct; });
    var mx = offs.length ? offs[0].pct : 30, top = offs[0] && offs[0].p, sh = function(p){ var n = String(p.name); return n.length <= 32 ? n : n.split(" ").slice(0, 5).join(" "); };
    var g = (S.groups || []).filter(function(x){ return x && x.on !== false; })[0];
    var cc = {}; offs.forEach(function(o){ cc[o.p.cat] = (cc[o.p.cat] || 0) + 1; });
    var bestCat = Object.keys(cc).sort(function(a, b){ return cc[b] - cc[a]; })[0], bc = bestCat && D.cats.filter(function(c){ return c.id === bestCat; })[0];
    return [
      ["🔥 أقوى خصم", "🔥 خصم " + num(mx) + "٪ ينتظرك!", top ? sh(top) + " صار بـ " + num(top.price) + " ر.س بدل " + num(top.old) + ". الكمية محدودة، الحق عليه 👀" : "عروض نار على منتجات مختارة. الحق قبل لا تخلص 👀", "offers"],
      ["⏰ قبل لا تخلص", "⏰ باقي كم حبة بس!", "العروض اللي عجبتك قاربت تخلص. افتح واطلب قبل غيرك.", "offers"],
      g ? ["🍪 " + (g.name || "عرض المجموعة"), "🍪 " + (g.name || "العرض") + ": أي " + num(g.n) + " بـ " + num(g.price) + " ر.س", "اخلط النكهات على كيفك 😋 العرض لفترة محدودة.", ""] : null,
      bc ? ["🛒 عروض " + bc.name, "🛒 عروض " + bc.name + " نزلت", num(cc[bestCat]) + " منتج عليها خصم في " + bc.name + ". شوفها الحين 👇", "o:" + bc.id] : null,
      ["🛵 توصيل مجاني", "🛵 التوصيل علينا اليوم!", "أي طلب فوق " + fo + " ر.س يوصلك مجاناً لين باب بيتك 🏠", ""],
      ["🎁 كود هدية", "🎁 عندك هدية منا", "اكتب الكود (اكتبه هنا) في السلة وخذ خصمك على طلبك الجاي 💚", ""],
      ["☕ صباح الخير", "☕ صباح الخير يا جار!", "حليب طازج وخبز حار وقهوتك… اطلبها وتوصلك قبل لا تبرد.", ""],
      ["🍽️ الغدا", "🍽️ وش ناقص غداك؟", "طماطم؟ رز؟ زيت؟ اطلب اللي ناقصك بدقيقة ونوصله لك بسرعة 🛵", ""],
      ["🌙 السهرة", "🌙 السهرة ما تحلى بدونها", "شيبس ومشروبات وحلا 🍫 جهّز سهرتك ونوصلك لين آخر الليل.", ""],
      // ——— العشاء والليل (طلب المالك ١٦ نوفمبر ٢٠٢٦)
      ["🍽️ العشاء", "🍽️ وش عشاكم الليلة؟", "خبز حار وجبن ولبنة وبيض… عشاكم كامل يوصلكم خلال دقايق 🛵", ""],
      ["🥙 عشا خفيف", "🥙 عشا خفيف وسريع؟", "فطاير طازجة من مخبزنا وعصير… جاهز بدون طبخ 😋", "o:bakery"],
      ["🍳 بيض وجبن للعشا", "🍳 عشا البيت الأصيل", "بيض وجبن وزيتون وخبز… اطلبها الحين وتوصلك قبل لا يجوعون العيال 🏠", "o:dairy"],
      ["🍗 عزيمة الليلة", "🍗 عندكم عزيمة الليلة؟", "دجاج ولحم ورز وكل لوازم الطبخة… نوصلها لين باب المطبخ 🔥", "o:meat"],
      ["🥐 الفطاير", "🥐 الفطاير طالعة من الفرن", "زعتر وجبن ولبنة وعسل وبيتزا… كلها بـ ٣٫٤٥ وتوصلك دافية 🔥", "o:bakery"],
      ["🌙 ليلتك حلوة", "🌙 ليلتك تحلى بشي حلو", "شوكولاتة وبسكويت وكيك مع كوب حليب… دلّع نفسك قبل النوم 🍫", "o:sweets"],
      ["🌃 جوعان بالليل؟", "🌃 جوعان بالليل؟", "البقالة مسكرة؟ حنا لا 😉 اطلب سناكك ونوصله لين بابك.", ""],
      ["🥛 حليب الصبح", "🥛 لا يطلع الصبح والحليب خالص", "اطلب حليب وخبز الفطور من الليل وارتاح بكرة ☀️", "o:dairy"],
      ["🍵 شاي الليل", "🍵 شاي بعد العشا؟", "شاي وقهوة وتمر وكعك… قعدة الليل تكمل فيها 🫖", ""],
      ["🎬 سهرة العيال", "🎬 سهرة العيال الليلة؟", "فشار وشيبس وعصيرات وآيسكريم 🍿 نوصلها قبل لا يبدأ الفيلم.", "o:sweets"],
      ["🏠 جمعة العائلة", "🏠 جمعتكم اليوم؟", "خلّ المقاضي علينا: كل اللي تحتاجه للعزيمة يوصلك لين الباب.", "offers"],
      ["🆕 وصلنا جديد", "🆕 وصلتنا أصناف جديدة", "تشكيلة جديدة في " + nm + " 😍 أول من يشوفها أنت.", ""],
      ["💚 اشتقنا لك", "💚 اشتقنا لك!", "صار لك فترة ما طلبت. رجّعنا لك عروض حلوة، تعال شوفها 👀", "offers"],
      ["⚡ عرض اليوم بس", "⚡ عرض اليوم بس!", "ينتهي الليلة 🕛 لا يفوتك.", "offers"],
      ["🟢 فتحنا", "🟢 فتحنا وحيّاك الله!", "نستقبل طلباتك من الحين. اطلب ونوصلك خلال ١٥–٣٠ دقيقة.", ""],
      ["📱 التطبيق", "📱 " + nm + " صار بجوالك", "حمّل التطبيق واطلب بضغطة، وتابع مندوبك لين بابك 🛵", ""],
      ["💸 الراتب نزل", "💸 الراتب نزل!", "دلّع بيتك: عروض المقاضي الشهرية جاهزة، وتوصيلك علينا 🛵", "offers"],
      ["🎉 الويكند", "🎉 جاك الويكند", "جمعتكم الليلة؟ كل اللي تحتاجه للعزيمة يوصلك لين الباب 🏠", ""],
      ["🌧️ جو مطر", "🌧️ جو مطر ☔", "لا تطلع من بيتك… مقاضيك توصلك وأنت مرتاح بالبيت.", ""],
      ["🥵 حر اليوم", "🥵 الحر ما يرحم!", "موية باردة وعصيرات وآيسكريم 🍦 نوصلها لك قبل لا تذوب.", "o:drinks"],
      ["⚽ مباراة الليلة", "⚽ المباراة الليلة!", "جهّز القعدة: شيبس ومشروبات ومكسرات 🥜 تصلك قبل صافرة البداية.", ""],
      ["🧺 مقاضي الأسبوع", "🧺 مقاضي الأسبوع بضغطة", "رز، زيت، حليب، بيض… اطلبها كلها مرة وحدة ونوصلها لين بابك.", ""],
      // ——— المزيد (طلب المالك «كثّرها»)
      ["🥚 البيض والحليب", "🥚 خلص البيض؟", "لا تنزل للبقالة… بيض وحليب طازج يوصلك خلال دقايق 🛵", "o:dairy"],
      ["🍞 خبز حار", "🍞 الخبز حار الحين!", "طالع من الفرن 🔥 اطلبه ويوصلك وهو دافي.", ""],
      ["🍫 حلا", "🍫 نفسك بحلا؟", "شوكولاتة وبسكويت وكيك… دلّع نفسك اليوم 😋", "o:sweets"],
      ["🥤 مشروبات باردة", "🥤 شي بارد؟", "مشروبات غازية وعصيرات وموية باردة، توصلك على طول ❄️", "o:drinks"],
      ["🧼 المنظفات", "🧼 وقت التنظيف!", "منظفات ومعطرات بأسعار حلوة… بيتك يلمع وأنت مرتاح ✨", "o:clean"],
      ["🍗 الدجاج واللحم", "🍗 وش طبختك اليوم؟", "دجاج ولحوم طازجة ومجمدة، اطلب وتوصلك بسرعة 🛵", "o:meat"],
      ["👶 الأطفال", "👶 أغراض الصغار", "حفايض ومناديل وحليب أطفال… كل اللي يحتاجه صغيرك يوصلك لين الباب 💚", "o:care"],
      ["🍳 الفطور", "🍳 فطور اليوم علينا", "بيض، جبن، لبنة، خبز… كل الفطور بطلب واحد ☀️", ""],
      ["🫖 الشاي والقهوة", "🫖 قهوة العصر؟", "قهوة وشاي وتمر ☕ اطلبها الحين وتلحق على العصرية.", ""],
      ["🍿 فيلم الليلة", "🍿 فيلم الليلة؟", "فشار وشيبس ومشروبات… جهّز السهرة بضغطة 🎬", "o:sweets"],
      ["📦 كرتون أوفر", "📦 الكرتون أوفر!", "اشترِ بالكرتون ووفّر أكثر على مشروباتك ومقاضيك 💰", "o:cartons"],
      ["🔁 اطلب مرة ثانية", "🔁 طلبك المعتاد؟", "رجّع نفس طلبك اللي فات بضغطة وحدة من «حسابي» ⚡", ""],
      ["🛒 سلتك تنتظرك", "🛒 نسيت شي؟", "سلتك لسا فيها أغراض 👀 كمّل طلبك قبل لا تخلص الكمية.", ""],
      ["⭐ قيّمنا", "⭐ رأيك يهمنا", "كيف كان طلبك الأخير؟ قيّمه بثانيتين وساعدنا نصير أحسن 💚", ""],
      ["🕛 نوصل لين متأخر", "🕛 ساهر؟ حنا موجودين", "نوصلك لين آخر الليل 🌙 أي شي ناقصك اطلبه الحين.", ""],
      ["🧊 آيسكريم", "🧊 آيسكريم؟ ليش لا!", "أنواع الآيسكريم توصلك وهي باردة 🍦", "o:sweets"],
      ["🥗 صحي", "🥗 تبي تاكل صحي؟", "زبادي وحليب قليل الدسم ومكسرات… خيارات صحية توصلك اليوم 💪", ""],
      ["🏫 المدرسة", "🏫 لفّة المدرسة جاهزة؟", "عصيرات وبسكويت وسناكس للفسحة 🎒 اطلبها من الليل.", ""],
      ["🕌 الجمعة", "🕌 جمعة مباركة", "غداء الجمعة على كيفك… كل المقاضي توصلك قبل الصلاة 🍽️", ""],
      ["🎁 هدية الطلب", "🎁 طلبك اليوم فيه مفاجأة", "اطلب اليوم وخذ هدية مع طلبك 🎁 (غيّر النص حسب الهدية)", ""],
      ["🏷️ أسعار نزلت", "🏷️ أسعار نزلت اليوم", "خصومات جديدة على منتجات تحبها 👇 شوفها قبل لا تخلص.", "offers"],
      ["🤝 جارنا العزيز", "🤝 يا جارنا العزيز", "حنا جنبك في حي الرمال 💚 أي شي تحتاجه يوصلك خلال ١٥–٣٠ دقيقة.", ""],
      ["🙏 اعتذار", "🙏 نعتذر منك", "صار ضغط بالطلبات اليوم. شكراً لصبرك، وطلبك الجاي علينا نهتم فيه أكثر 💚", ""]
    ].filter(Boolean).map(function(x){ x[4] = PP_SUGG[x[0]] || "all"; return x; });
  }
  // الشريحة المقترحة لكل عبارة (تنختار لحالها لما يضغط المالك العبارة، ويقدر يغيّرها)
  var PP_SUGG = { "🛒 سلتك تنتظرك": "cart", "💚 اشتقنا لك": "lapsed", "🔁 اطلب مرة ثانية": "ordered", "⭐ قيّمنا": "ordered", "🙏 اعتذار": "ordered", "🤝 جارنا العزيز": "never", "🎁 كود هدية": "never", "🆕 وصلنا جديد": "all" };
  // لمين؟ شرائح المشتركين (الخادم يحسبها من جهاز الزبون المجهول: سلته وطلباته، بدون اسم ولا جوال)
  var PP_SEGS = [["all", "الكل"], ["cart", "سلتهم تحتوي على منتجات ولم يكملوا الطلب (منذ ساعتين فأكثر)"], ["never", "لم يطلبوا أبدًا"], ["ordered", "طلبوا سابقًا"], ["lapsed", "طلبوا ثم انقطعوا"], ["loyal", "الزبائن الدائمون (٣ طلبات فأكثر)"], ["members", "سجّلوا أرقامهم"]];
  /* إشعار العروض (طلب المالك ١٧ نوفمبر ٢٠٢٦): قائمة أفضل العروض الحين، مرتبة من الأقوى. اختيار عرض يكتب الإشعار ويخليه يفتح المنتج */
  function dealList(){
    var out = [], st = draft.store || {}, short = function(n){ n = String(n || ""); return n.length > 34 ? n.slice(0, 33) + "…" : n; };
    draft.products.forEach(function(p){
      if (!p.stock || p.hidden || p.print || !(Number(p.price) > 0)) return;
      if (Number(p.old) > Number(p.price)) { var pct = Math.round((p.old - p.price) / p.old * 100);
        out.push({ p: p, pct: pct, kind: "sale", badge: pct + "٪-", line: num(p.price) + " ر.س بدل " + num(p.old), go: "p:" + p.id,
          title: "🔥 " + short(p.name) + " بـ " + num(p.price) + " بس!", body: "بدل " + num(p.old) + " ر.س، وفّر " + pct + "٪. اطلبه الحين من " + (st.name || "متاجر أحد") + (st.eta ? " ويوصلك خلال " + st.eta : "") + "." }); }
      (p.packs || []).forEach(function(x){ var n = Number(x.n), pr = Number(x.price); if (n > 1 && pr > 0 && pr < n * p.price) { var pct2 = Math.round((n * p.price - pr) / (n * p.price) * 100);
        out.push({ p: p, pct: pct2, kind: "qty", badge: num(n) + " بـ " + num(pr), line: num(pr) + " ر.س بدل " + num(Math.round(n * p.price * 100) / 100), go: "p:" + p.id,
          title: "🔥 " + num(n) + " " + short(p.name) + " بـ " + num(pr), body: "بدل " + num(Math.round(n * p.price * 100) / 100) + " ر.س، وفّر " + num(Math.round((n * p.price - pr) * 100) / 100) + " ر.س. العرض لين تخلص الكمية." }); } });
    });
    (st.groups || []).forEach(function(g){ if (!g || g.on === false || !(g.ids || []).length) return; var p0 = dById(g.ids[0]); if (!p0) return;
      var reg = Number(p0.price) * Number(g.n), pct3 = reg > 0 ? Math.round((reg - g.price) / reg * 100) : 0;
      out.push({ p: p0, pct: pct3, kind: "grp", badge: num(g.n) + " بـ " + num(g.price), line: "أي " + num(g.n) + " من " + (g.name || ""), go: "offers",
        title: "🔥 " + short(g.name || "عرض") + ": أي " + num(g.n) + " بـ " + num(g.price), body: "اخلطها مثل ما تبي، أي " + num(g.n) + " بـ " + num(g.price) + " ر.س بس. شوف العرض الحين." }); });
    out.sort(function(a, b){ return b.pct - a.pct; });
    return out.slice(0, 40);
  }
  // جدول إشعارات العروض اليومي (المالك ١٣ ديسمبر ٢٠٢٦): أوقات ثابتة، والرسالة تتغير كل يوم من القائمة
  function promoSchedUI(box){
    var wrap = document.createElement("div"); wrap.id = "promoSched"; wrap.style.marginTop = "22px";
    wrap.innerHTML = '<h2>جدول الإشعارات اليومي</h2><p class="hint">يرسل الخادم لزبائنك إشعارًا تلقائيًا في الأوقات التي تحددها، برسالة مختلفة يوميًا من القائمة (لا تتكرر الرسالة يومين متتاليين). ولا يُرسل والمتجر مغلق، ويدخل ضمن الحد اليومي (٤ إرسالات). كل سطر بالصيغة: <b>العنوان | النص | الوجهة</b> (الوجهة: فارغة = الرئيسية، أو offers = العروض).</p><p class="status" id="psLoad">جارٍ التحميل…</p><div id="psBody" hidden></div>';
    box.appendChild(wrap);
    var st = null;
    var segSel = function(v){ return PP_SEGS.map(function(g){ return '<option value="' + g[0] + '"' + (g[0] === v ? ' selected' : '') + '>' + esc(g[1]) + '</option>'; }).join(""); };
    var line = function(m){ return [m.t, m.b, m.go || ""].join(" | "); };
    var paint = function(j){
      st = j.sched; var today = {}; (j.today || []).forEach(function(x){ today[x.id] = x; });
      $("psLoad").hidden = true; var bd = $("psBody"); bd.hidden = false;
      bd.innerHTML = '<div class="fields" style="max-width:460px"><label class="chk wide"><input type="checkbox" id="psOn"' + (st.on ? ' checked' : '') + '>شغّل الجدول التلقائي</label></div>' +
        st.slots.map(function(s){ var t = today[s.id] || {};
          return '<div class="card" data-ps="' + esc(s.id) + '" style="margin-top:12px;padding:14px"><div class="fields" style="max-width:460px"><label>وقت الإرسال (بتوقيت الرياض)<input type="time" data-f="at" value="' + esc(s.at) + '"></label><label>لمن؟<select data-f="seg">' + segSel(s.seg) + '</select></label>' +
          '<label>الرسائل (' + num(s.msgs.length) + ')، كل سطر يمثل رسالة<textarea data-f="msgs" rows="8" style="font-size:13px">' + esc(s.msgs.map(line).join("\n")) + '</textarea></label></div>' +
          '<p class="hint" style="margin:8px 0">رسالة اليوم: <b>' + esc(t.msg ? t.msg.t : "—") + '</b>' + (t.sentAt ? ' · <span style="color:var(--ok,#1b7f3b)">أُرسلت ' + new Date(t.sentAt).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }) + (t.sent != null ? " (وصلت إلى " + num(t.sent) + ")" : "") + '</span>' : '') + '</p>' +
          '<div class="actions"><button type="button" class="btn btn-soft" data-pst="' + esc(s.id) + '">جرّب رسالة اليوم على جوالي</button></div></div>'; }).join("") +
        '<div class="actions" style="margin-top:12px"><button type="button" class="btn btn-brand" id="psSave">احفظ الجدول</button></div><p class="status" id="psMsg" style="white-space:pre-line"></p>';
    };
    var read = function(){
      var slots = Array.prototype.map.call(document.querySelectorAll("#psBody [data-ps]"), function(c){
        var msgs = c.querySelector('[data-f="msgs"]').value.split("\n").map(function(l){ var q = l.split("|").map(function(x){ return x.trim(); }); return q[0] && q[1] ? { t: q[0], b: q[1], go: q[2] || "" } : null; }).filter(Boolean);
        return { id: c.getAttribute("data-ps"), at: c.querySelector('[data-f="at"]').value, seg: c.querySelector('[data-f="seg"]').value, msgs: msgs }; });
      return { on: $("psOn").checked, slots: slots };
    };
    var load = function(extra){ return api("/admin/promo-sched", Object.assign({ pin: adminPin }, extra || {})).then(function(j){
      if (!j.ok) { $("psLoad").hidden = false; $("psLoad").className = "status err"; $("psLoad").textContent = j.code === "not_found" ? "يتطلب الجدول تحديث شيفرة الخادم في Cloudflare." : j.code === "no_messages" ? "يجب أن تحتوي كل خانة على رسالة واحدة على الأقل." : "تعذر تحميل الجدول."; return j; }
      return j; }); };
    load().then(function(j){ if (j.ok) paint(j); });
    wrap.addEventListener("click", function(e){
      var t = e.target.closest("[data-pst]"), M = $("psMsg");
      if (t) { var id = t.getAttribute("data-pst"); if (M) { M.className = "status"; M.textContent = "جارٍ الإرسال…"; }
        return load({ test: id }).then(function(j){ if (!M) return; if (!j.ok) { M.className = "status err"; M.textContent = "تعذر الإرسال."; return; }
          M.className = "status"; M.textContent = j.sent ? "وصلتك «" + j.msg.t + "» على " + num(j.sent) + " جهاز." : "لا يوجد جهاز إدارة مفعّل للإشعارات. فعّلها من الأعلى ثم جرّب."; }); }
      if (e.target.id === "psSave") { var M2 = $("psMsg"); M2.className = "status"; M2.textContent = "جارٍ الحفظ…";
        load({ save: read() }).then(function(j){ if (!j.ok) { M2.className = "status err"; M2.textContent = $("psLoad").textContent; $("psLoad").hidden = true; return; }
          paint(j); $("psMsg").className = "status"; $("psMsg").textContent = j.sched.on ? "تم الحفظ، والجدول قيد التشغيل." : "تم الحفظ، والجدول متوقف."; }); }
    });
  }
  function promoPushUI(box){
    var wrap = document.createElement("div"); wrap.id = "promoPush"; wrap.style.marginTop = "18px";
    var ph = promoPhrases();
    wrap.innerHTML = '<h2>إشعار للزبائن (التطبيق والموقع)</h2><p class="hint">يصل إلى الزبائن الذين فعّلوا إشعارات العروض من التطبيق أو الموقع. اختر عبارة جاهزة وعدّلها إن شئت، وجرّبها على جوالك أولًا. الحد الأقصى ٤ إرسالات يوميًا لعدم إزعاج الزبون.</p>' +
      '<div class="dl-wrap"><span class="dl-lab">إشعار عرض: اختر من أفضل العروض حاليًا</span><button type="button" class="dl-sel" id="dlSel" aria-expanded="false"><span id="dlCur">🔥 اختر عرضًا…</span><span aria-hidden="true">▾</span></button><div class="dl-menu" id="dlMenu" hidden></div></div>' +
      '<div class="pp-chips" style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">' + ph.map(function(x, i){ return '<button type="button" class="btn btn-soft" data-ppph="' + i + '" style="padding:6px 12px;font-size:12.5px">' + esc(x[0]) + '</button>'; }).join("") + '</div>' +
      '<div class="fields" style="max-width:460px"><label>العنوان (٦٠ حرفًا)<input id="ppT" maxlength="60" placeholder="مثال: عروض الأسبوع بدأت"></label><label>النص (١٨٠ حرفًا)<textarea id="ppB" maxlength="180" rows="3" placeholder="نص قصير يشجع الزبون على فتح التطبيق"></textarea></label>' +
      '<label>لمن؟<select id="ppS">' + PP_SEGS.map(function(g){ return '<option value="' + g[0] + '">' + esc(g[1]) + '</option>'; }).join("") + '</select></label>' +
      '<label id="ppDw" hidden>لم يطلبوا منذ كم يوم؟ (٣–٩٠)<input id="ppD" type="number" min="3" max="90" step="1" inputmode="numeric" value="14"></label>' +
      '<label>عند الضغط عليه<select id="ppG"><option value="">يفتح الرئيسية</option><option value="offers">يفتح العروض</option>' + D.cats.filter(function(c){ return !c.soon; }).map(function(c){ return '<option value="o:' + esc(c.id) + '">يفتح قسمًا ' + esc(c.name) + '</option>'; }).join("") + '</select></label></div>' +
      '<div class="push-stat" id="ppStat">جارٍ الفحص…</div><div class="actions"><button class="btn btn-soft" type="button" id="ppTest">جرّبها على جوالي</button><button class="btn btn-brand" type="button" id="ppSend">' + ic("bell") + 'أرسل إلى الزبائن</button></div><p class="status" id="ppMsg" style="white-space:pre-line"></p>' +
      '<h3 style="margin-top:14px">تذكير السلة التلقائي</h3><p class="hint">إذا أضاف الزبون منتجات إلى سلته ولم يكمل الطلب، يصله إشعار واحد بعنوان «🛒 سلتك تنتظرك» بعد المدة التي تحددها. يُرسل مرة واحدة لكل سلة، ولا يُرسل بين ١١ ليلًا و٩ صباحًا ولا أثناء إغلاق المتجر.</p>' +
      '<div class="fields" style="max-width:460px"><label class="chk wide"><input type="checkbox" id="ppR">شغّل التذكير التلقائي</label><label>بعد كم ساعة من آخر تعديل للسلة؟ (١–٤٨)<input id="ppRh" type="number" min="1" max="48" step="1" inputmode="numeric" value="3"></label></div>' +
      '<div class="actions"><button class="btn btn-soft" type="button" id="ppRs">احفظ التذكير</button></div><p class="status" id="ppRm"></p>';
    box.appendChild(wrap);
    var T = $("ppT"), B = $("ppB"), G = $("ppG"), M = $("ppMsg"), SG = $("ppS"), DY = $("ppD"), segN = null, segT = 0;
    if (!$("dlCss")) { var dc = document.createElement("style"); dc.id = "dlCss"; dc.textContent = ".dl-wrap{max-width:460px;margin:10px 0 14px;position:relative}.dl-lab{display:block;font-size:12.5px;font-weight:700;color:var(--muted);margin-bottom:6px}.dl-sel{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:48px;border:1.5px solid var(--line);border-radius:14px;background:#fff;padding:0 14px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;text-align:start}.dl-sel[aria-expanded=true]{border-color:#0E8A6A;box-shadow:0 0 0 3px rgba(14,138,106,.12)}.dl-menu{margin-top:6px;border:1.5px solid var(--line);border-radius:16px;background:#fff;max-height:420px;overflow:auto;box-shadow:0 12px 28px rgba(13,20,32,.12)}.dl-grp{font-size:11.5px;font-weight:800;color:var(--muted);background:#F2F5F4;padding:6px 14px;position:sticky;top:0}.dl-opt{display:flex;align-items:center;gap:10px;width:100%;padding:8px 12px;border:0;border-top:1px solid #F0F3F2;background:#fff;font:inherit;text-align:start;cursor:pointer}.dl-opt:hover{background:#F3FBF8}.dl-opt .im{width:42px;height:42px;flex:none;border-radius:10px;background:#F4F6F7;overflow:hidden;display:grid;place-items:center}.dl-opt .im img{width:100%;height:100%;object-fit:contain}.dl-opt .t{flex:1;min-width:0;font-size:13px;font-weight:700;line-height:1.4}.dl-opt .t small{display:block;color:var(--muted);font-size:11.5px}.dl-b{flex:none;background:#E8394F;color:#fff;font-weight:800;font-size:12px;padding:4px 9px;border-radius:999px;white-space:nowrap}.dl-b.q{background:#E8590C}"; document.head.appendChild(dc); }
    var DL = dealList(), dlMenu = $("dlMenu"), dlSel = $("dlSel");
    var dlRow = function(x, i){ return '<button type="button" class="dl-opt" data-dl="' + i + '"><span class="im">' + imgTag(x.p.img, "") + '</span><span class="t">' + esc(x.kind === "grp" ? x.line : x.p.name) + '<small>' + (x.kind === "grp" ? esc(x.badge) + " ر.س" : esc(x.line)) + '</small></span><span class="dl-b' + (x.kind === "sale" ? '' : ' q') + '">' + esc(x.badge) + '</span></button>'; };
    var nOff = draft.products.filter(function(p){ return p.stock && Number(p.old) > Number(p.price); }).length;
    dlMenu.innerHTML = (DL.length ? '<div class="dl-grp">🔥 أقوى العروض (من الأقوى)</div>' + DL.map(dlRow).join("") : '<p class="hint" style="padding:10px 14px">لا توجد عروض حاليًا. أدخل سعر «قبل الخصم» أو عرض كمية من صفحة المنتجات.</p>') +
      '<div class="dl-grp">📰 عام</div><button type="button" class="dl-opt" data-dl="all"><span class="im">📰</span><span class="t">نشرة العروض (جميع العروض)<small>' + num(nOff) + ' منتج عليه خصم</small></span></button>';
    dlSel.addEventListener("click", function(){ var o = dlMenu.hidden; dlMenu.hidden = !o; dlSel.setAttribute("aria-expanded", o); });
    dlMenu.addEventListener("click", function(e){ var b = e.target.closest("[data-dl]"); if (!b) return;
      var x = b.dataset.dl === "all" ? { title: "📰 عروض الأسبوع بدأت", body: "أكثر من " + num(nOff) + " منتج عليه خصم. تصفحها الآن قبل نفادها.", go: "offers", name: "نشرة العروض" } : DL[Number(b.dataset.dl)];
      T.value = x.title.slice(0, 60); B.value = x.body.slice(0, 180);
      var old = G.querySelector("option[data-dlp]"); if (old) old.remove();
      if (/^p:/.test(x.go)) { var op = document.createElement("option"); op.value = x.go; op.dataset.dlp = "1"; op.textContent = "يفتح صفحة المنتج: " + x.p.name; G.appendChild(op); }
      G.value = x.go; $("dlCur").textContent = "🔥 " + (x.name || (x.kind === "grp" ? x.line : x.p.name)); dlMenu.hidden = true; dlSel.setAttribute("aria-expanded", "false"); T.focus(); });
    var segName = function(){ var g = PP_SEGS.filter(function(x){ return x[0] === SG.value; })[0]; return g ? g[1] : "الكل"; };
    var paintSegs = function(){ var e = $("ppStat"); if (!e) return;
      $("ppDw").hidden = SG.value !== "lapsed";
      if (!segN) return;
      Array.prototype.forEach.call(SG.options, function(o, i){ o.textContent = PP_SEGS[i][1] + " (" + num(segN[o.value] || 0) + ")"; });
      e.innerHTML = '<span class="pchip">' + ic("bell") + 'المشتركون في إشعارات العروض: <b>' + num(segN.all || 0) + '</b></span><span class="pchip">سيصل إلى: <b>' + num(segN[SG.value] || 0) + '</b></span>'; };
    var loadSegs = function(){ api("/admin/promo-segs", { pin: adminPin, days: Number(DY.value) || 14 }).then(function(j){
      if (!j.ok) { // خادم قديم: نرجع للعدد الكلي بس، والإرسال للكل
        SG.value = "all"; SG.disabled = true; $("ppR").disabled = $("ppRs").disabled = true; $("ppRm").textContent = j.code === "not_found" ? "تتطلب الشرائح والتذكير تحديث شيفرة الخادم في Cloudflare." : "";
        return api("/push/status", { pin: adminPin }).then(function(k){ var e = $("ppStat"); if (e) e.innerHTML = '<span class="pchip">' + ic("bell") + 'المشتركون في إشعارات العروض: <b>' + num(k.promo || 0) + '</b></span>'; }); }
      segN = j.segs; if (j.remind && !segT) { $("ppR").checked = !!j.remind.on; $("ppRh").value = j.remind.hours || 3; } segT = 1; paintSegs(); }); };
    loadSegs();
    SG.addEventListener("change", paintSegs);
    var dT = 0; DY.addEventListener("input", function(){ clearTimeout(dT); dT = setTimeout(loadSegs, 600); });
    $("ppRs").addEventListener("click", function(){ var m = $("ppRm"), h = Math.floor(Number($("ppRh").value)); m.className = "status";
      if (!(h >= 1 && h <= 48)) { m.className = "status err"; m.textContent = "تتراوح المدة من ساعة إلى ٤٨ ساعة."; return; }
      m.textContent = "جارٍ الحفظ…";
      api("/admin/promo-segs", { pin: adminPin, days: Number(DY.value) || 14, remind: { on: $("ppR").checked, hours: h } }).then(function(j){
        if (!j.ok) { m.className = "status err"; m.textContent = j.code === "forbidden" ? "لا تملك صلاحية." : "لم يتم الحفظ (" + (j.code || "?") + ")."; return; }
        segN = j.segs; paintSegs(); m.textContent = j.remind.on ? "تم التشغيل: سيصل التذكير بعد " + num(j.remind.hours) + " ساعة من آخر تعديل للسلة." : "التذكير التلقائي متوقف."; }); });
    wrap.addEventListener("click", function(e){ var b = e.target.closest("[data-ppph]"); if (!b) return; var x = ph[Number(b.dataset.ppph)]; T.value = x[1]; B.value = x[2]; G.value = x[3] || ""; if (!SG.disabled) SG.value = x[4] || "all"; paintSegs(); M.textContent = ""; });
    var send = function(test){
      if (!T.value.trim() || !B.value.trim()) { M.className = "status err"; M.textContent = "أدخل العنوان والنص، أو اختر عبارة جاهزة."; return; }
      var body = { pin: adminPin, title: T.value, body: B.value, go: G.value, test: !!test, seg: SG.disabled ? "all" : SG.value, days: Number(DY.value) || 14 };
      var go = function(offset, sent){ body.offset = offset || 0; return api("/admin/promo-push", body).then(function(j){
        if (!j.ok) { M.className = "status err"; M.textContent = j.code === "daily_limit" ? "بلغت الحد اليومي (٤ إرسالات). حاول غدًا." : j.code === "bad_message" ? "العنوان والنص مطلوبان." : j.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare أولًا." : "لم يُرسل (" + (j.code || "?") + ")."; return; }
        if (test) { M.className = "status"; M.textContent = j.sent ? "وصلتك التجربة على " + num(j.sent) + " جهاز." : "لا يوجد جهاز إدارة مفعّل للإشعارات. فعّلها من الأعلى (فعّل الإشعارات على هذا الجهاز) ثم جرّب."; return; }
        sent += j.sent || 0; if (j.next) return go(j.next, sent);
        M.className = "status"; M.textContent = j.total ? "أُرسل إلى " + num(sent) + " جهاز من " + num(j.total) + " مشترك (" + segName() + ")." : "لا يوجد مشتركون في هذه الشريحة (" + segName() + ")، ولم تُحتسب من الحد اليومي."; }); };
      return go(0, 0).catch(function(){ M.className = "status err"; M.textContent = "تعذر الاتصال، حاول مرة أخرى."; });
    };
    $("ppTest").addEventListener("click", function(){ M.className = "status"; M.textContent = "جارٍ الإرسال…"; send(true); });
    $("ppSend").addEventListener("click", function(){ if (!T.value.trim() || !B.value.trim()) return send(false); var cnt = segN && !SG.disabled ? segN[SG.value] : null; if (cnt === 0) { M.className = "status err"; M.textContent = "لا يوجد مشتركون في هذه الشريحة (" + segName() + ")."; return; } if (!confirm("هل تريد إرسال «" + T.value + "» إلى" + (SG.disabled || SG.value === "all" ? "جميع مشتركي العروض" : "«" + segName() + "»") + (cnt != null ? " (" + num(cnt) + " جهاز)" : "") + "؟ لا يمكنك التراجع بعد الإرسال.")) return; M.className = "status"; M.textContent = "جارٍ الإرسال…"; send(false); });
  }
  function pushStat(){
    api("/push/status", { pin: adminPin }).then(function(j){ var el = $("pushStat"); if (!el) return;
      if (!j.ok) { el.innerHTML = '<span class="status err">' + (j.code === "not_found" ? "تتطلب الإشعارات تحديث شيفرة الخادم في Cloudflare (الدليل، القسم ٨)." : "تعذر الفحص.") + '</span>'; return; }
      el.innerHTML = '<span class="pchip">' + ic("bell") + 'أجهزة الإدارة: <b>' + j.admin + '</b></span><span class="pchip">' + ic("truck") + 'أجهزة المندوبين: <b>' + j.driver + '</b></span><span class="pchip">' + ic("user") + 'زبائن ينتظرون طلباتهم: <b>' + j.customer + '</b></span>'; });
  }

  /* ---------- orders list ---------- */
  var SRC = { phone: "اتصال", whatsapp: "واتساب", store: "من المتجر" };
  var VIA = { ios_app: "📱 تطبيق آيفون", android_app: "📱 تطبيق أندرويد", site_iphone: "🌐 الموقع (آيفون)", site_android: "🌐 الموقع (أندرويد)", site_pc: "🌐 الموقع (حاسوب)" };
  // وين الطلب الحين (المالك ٦ ديسمبر ٢٠٢٦): عند المجهز / بانتظار المندوب / مع المندوب
  function whereOf(o){
    if (o.src === "pos" || ["delivered","canceled","sold"].indexOf(o.status) > -1) return null;
    var mins = function(t){ var m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? "الآن" : "من " + num(m) + " د"; };
    if (o.status === "onway") return { k: "drv", t: "🛵 مع المندوب · في الطريق" + (o.drvName ? " · " + o.drvName : "") };
    if (o.status === "accepted") return { k: "drv", t: "🛵 مع المندوب" + (o.drvName ? " · " + o.drvName : "") };
    if (o.prepStage === "ready") return { k: "wait", t: "⏳ بانتظار المندوب" + (o.prepAt ? " · " + mins(o.prepAt) : "") };
    return { k: "prep", t: "🧺 لدى المجهّز" + (o.prepStage === "preparing" ? " · قيد التجهيز (" + num(o.prepPicked || 0) + ")" : " · لم يبدأ") };
  }
  function whereChip(o){ var w = whereOf(o); return w ? '<em class="where ' + w.k + '">' + esc(w.t) + '</em>' : ''; }
  var VIA_S = { ios_app: "📱 آيفون", android_app: "📱 أندرويد", site_iphone: "🌐 موقع", site_android: "🌐 موقع", site_pc: "🌐 موقع" };
  function viaChip(o){ return o.via && VIA[o.via] ? '<em class="src via' + (/_app$/.test(o.via) ? ' app' : '') + '" title="' + VIA[o.via] + '">' + VIA_S[o.via] + '</em>' : ''; }
  function renderOList(force){
    var box = $("aOList"); if (!box) return;
    if (!apiUrl()) { box.innerHTML = '<div class="card"><p class="hint">تتطلب قائمة الطلبات خادم الطلبات.</p></div>'; return; }
    // القائمة تتحدث لحالها: لو صار لها أكثر من ٢٠ ثانية تنجاب من جديد (كانت تبقى قديمة وطلبات ما تطلع، المالك ٢٤ نوفمبر)
    if ((!oState.list || force || Date.now() - (oState.at || 0) > 20000) && !oState.loading) { oState.loading = true; api("/admin/orders", { pin: adminPin, limit: 500, src: oState.src || "online" }).then(function(j){ oState.loading = false; if (j.ok || !oState.list) { oState.list = j.ok ? j.orders : []; oState.more = !!j.more; } oState.err = j.ok ? "" : j.code; oState.at = Date.now(); if (aTab === "olist" && !$("oSheet")) renderOList(); }).catch(function(){ oState.loading = false; }); }
    var seg = function(arr, key){ return '<div class="pays seg mini" role="group">' + arr.map(function(x){ return '<button type="button" data-of="' + key + ':' + x[0] + '" aria-pressed="' + (String(oState[key]) === String(x[0])) + '">' + x[1] + '</button>'; }).join("") + '</div>'; };
    var head = '<div class="card"><div class="o-tools"><input class="search" id="oQ" type="search" placeholder="ابحث برقم الطلب أو الجوال أو الاسم…" value="' + esc(oState.q) + '" aria-label="البحث في الطلبات">' +
      (ordersOnly() ? '' : '<button class="btn btn-brand" type="button" data-onew>+ طلب جديد</button>') + '<button class="btn btn-soft" type="button" id="oRefresh">تحديث</button><button class="btn btn-soft" type="button" id="oExport">نزّل Excel</button></div>' +
      seg([["active","الجارية"],["new","جديدة"],["delivered","تم التوصيل"],["canceled","ملغية"],["all","الكل"]], "f") + seg([[1,"اليوم"],[7,"٧ أيام"],[30,"٣٠ يومًا"],[0,"الكل"]], "range") + '</div>';
    if (!oState.list) { box.innerHTML = head + '<div class="card"><p class="hint">جارٍ التحميل…</p></div>'; bindOTools(); return; }
    if (oState.err) { box.innerHTML = head + '<div class="card"><p class="status err">' + (oState.err === "not_found" ? "حدّث شيفرة الخادم في Cloudflare (الدليل، القسم ٨)." : "تعذر جلب الطلبات (" + esc(oState.err) + ").") + '</p></div>'; bindOTools(); return; }
    var l = oFiltered(), sum = l.reduce(function(a, o){ return o.status === "canceled" ? a : a + o.total; }, 0);
    box.innerHTML = head + '<div class="card"><div class="sec-head" style="margin:0"><b>' + num(l.length) + ' طلب</b><span class="hint">' + mny(sum) + ' ر.س (دون الملغي)</span></div>' +
      (l.length ? '<div class="olist2">' + l.slice(0, oState.show || 200).map(function(o){ return '<button type="button" class="orow2" data-oopen="' + esc(o.no) + '"><b dir="ltr">' + esc(o.no) + '</b><span class="t">' + oTime(o.created) + '</span><span class="w">' + whereChip(o) + (o.src === "pos" ? '<em class="src store">' + esc(o.cashier || "المتجر") + '</em>' : o.source ? '<em class="src ' + o.source + '">' + SRC[o.source] + '</em>' : viaChip(o)) + (o.pedits && o.pedits.length ? '<em class="src pe">✏️ عُدِّل</em>' : '') + (o.drvName ? '<em class="drvchip">' + ic("truck") + esc(o.drvName) + '</em>' : '') + (o.src === "pos" ? num(o.count) + ' قطعة' : esc(o.name || "زبون")) + (o.phone ? ' · <span dir="ltr">' + esc(o.phone) + '</span>' : '') + (o.free ? ' · 🥬 بالكتابة' : '') + '</span><span class="m">' + num(o.total) + ' ر.س · ' + collectionLabel(o) + '</span><span class="spill ' + o.status + '">' + OST[o.status] + '</span>' + (lateOrderIds[o.no] ? '<span class="status err">متأخر · ' + num(lateOrderIds[o.no].waitingMinutes) + ' دقيقة</span>' : '') + '</button>'; }).join("") + '</div>' : '<p class="empty">لا توجد طلبات مطابقة لهذه التصفية.</p>') +
      (l.length > (oState.show || 200) || oState.more ? '<button class="btn btn-ghost" type="button" id="oMore" style="justify-self:center;margin-top:10px">اعرض طلبات أقدم</button>' : '') + '</div>';
    bindOTools();
  }
  function oFiltered(){
    var q = normAr(asciiDigits(oState.q)).trim(), qd = q.replace(/[^\d]/g, "").replace(/^(00)?966/, ""), isN = /^[#+\d\s-]+$/.test(q), since = oState.range ? (function(){ var d = new Date(); d.setHours(0,0,0,0); return d.getTime() - (oState.range - 1) * 864e5; })() : 0;
    return (oState.list || []).filter(function(o){
      if (o.created < since) return false;
      if (oState.f === "active" && ["new","accepted","onway"].indexOf(o.status) < 0) return false;
      if (oState.f === "sold" && o.status !== "sold") return false;
      if (oState.f !== "active" && oState.f !== "all" && oState.f !== "sold" && o.status !== oState.f) return false;
      return !q || (isN ? qd && (o.no.indexOf(qd) > -1 || String(o.phone).indexOf(qd) > -1) : normAr(o.name || "").indexOf(q) > -1);
    });
  }
  function bindOTools(){
    var qi = $("oQ"); if (qi) qi.addEventListener("input", function(){ oState.q = this.value; var p = this.selectionStart; renderOList(); var n = $("oQ"); n.focus(); try { n.setSelectionRange(p, p); } catch(e){} });
    if ($("oRefresh")) $("oRefresh").addEventListener("click", function(){ renderOList(true); });
    if ($("oExport")) $("oExport").addEventListener("click", function(){ exportOrders(oFiltered()); });
    if ($("oMore")) $("oMore").addEventListener("click", function(){ var b = this; oState.show = (oState.show || 200) + 200; if (!oState.more) { renderOList(); return; }
      b.disabled = true; var last = oState.list[oState.list.length - 1];
      api("/admin/orders", { pin: adminPin, limit: 500, before: last && last.no, src: oState.src || "online" }).then(function(j){ if (j.ok) { oState.list = oState.list.concat(j.orders); oState.more = !!j.more; } renderOList(); }); });
  }
  function exportOrders(list){
    var rows = [["رقم الطلب","التاريخ","الحالة","الجوال","الاسم","المنتجات","عدد القطع","المنتجات (ر.س)","التوصيل","الإجمالي","الدفع","تفاصيل المنزل","ملاحظات","الموقع"]];
    list.forEach(function(o){ rows.push([o.no, new Date(o.created).toLocaleString("en-GB"), OST[o.status], o.phone, o.name || "", (o.lines || []).map(function(l){ return l.name + " ×" + l.qty; }).concat(o.free ? ["طلب بالكتابة: " + String(o.free).replace(/\n/g, "، ")] : []).join(" / "), o.count, o.subtotal, o.fee, o.total, o.pay === "online" ? "إلكتروني" : o.pay === "card" ? "بطاقة بنكية" : "نقدي", o.details || "", o.note || "", o.map || ""]); });
    csvDownload("طلبات-متاجر-أحد-" + new Date().toISOString().slice(0, 10) + ".csv", rows);
  }
  function oFind(no){ return (oState.list || []).filter(function(o){ return o.no === no; })[0]; }
  // رمز الاستلام وفحص مكان المندوب عند التسليم (١٦ نوفمبر ٢٠٢٦)
  function dkm(m){ return m >= 1000 ? num(Math.round(m / 100) / 10) + " كم" : num(m) + " م"; }
  function dchkHTML(o){
    var d = o.dchk;
    if (!d) return o.dc && ["new", "accepted", "onway"].indexOf(o.status) > -1 ? '<p class="hint">رمز الاستلام لدى الزبون: <b dir="ltr">' + esc(o.dc) + '</b> (إذا أضاعه الزبون)</p>' : '';
    var far = d.dist != null && d.dist > 300;
    return '<p class="o-dchk ' + (d.warn ? 'bad' : 'good') + '">' + (d.code ? '✓ سُلِّم بالرمز' : d.skip ? '⚠️ سُلِّم بدون رمز: ' + esc(d.skip) : '✓ تم التسليم') +
      (d.dist != null ? ' · ' + (far ? '<b>على بُعد ' + dkm(d.dist) + ' من منزل الزبون</b>' : 'عند المنزل (' + dkm(d.dist) + ')') : ' · لم يصلنا موقع المندوب وقت التسليم') + '</p>';
  }
  function openOrder(no){
    var o = oFind(no); if (!o) return;
    var old = $("oSheet"); if (old) old.remove();
    var nx = { "new": [["accepted","اقبل الطلب","btn-brand"]], accepted: [["onway","أُخرج للتوصيل","btn-ink"]], onway: [["delivered","تم التوصيل","btn-teal"]] }[o.status] || [];
    var w = document.createElement("div");
    w.innerHTML = '<div class="sheet" id="oSheet"><div class="panel" role="dialog" aria-modal="true" aria-labelledby="oTitle"><div class="panel-head"><h2 id="oTitle" dir="ltr">' + esc(o.no) + '</h2><span class="spill ' + o.status + '">' + OST[o.status] + '</span><button class="btn btn-ghost" type="button" data-oclose>إغلاق</button></div>' +
      (o.src === "pos" ? '<p class="hint">' + oTime(o.created) + ' · عملية بيع في المتجر · أمين الصندوق: ' + esc(o.cashier || "") + ' · ' + (o.pay === "card" ? "بطاقة بنكية" : "نقدي" + (o.paid ? ' (دفع ' + num(o.paid) + '، المتبقي ' + num(o.change || 0) + ')' : '')) + (o.discount ? ' · خصم ' + num(o.discount) : '') + '</p>' :
      (whereOf(o) ? '<p class="where-big ' + whereOf(o).k + '">' + esc(whereOf(o).t) + '</p>' : '') +
      (o.src !== "pos" && ["new", "accepted"].indexOf(o.status) > -1 && (o.lines || []).length && canPrep() ? '<div class="actions"><button class="btn btn-brand" type="button" data-oprep="' + esc(o.no) + '">🧺 ' + (o.prepStage === "ready" ? "عرض التجهيز" : o.prepStage === "preparing" ? "أكمل التجهيز" : "جهّز الطلب") + '</button></div>' : '') +
      peditsHTML(o.pedits) +
      '<p class="hint">' + oTime(o.created) + (o.via && VIA[o.via] ? ' · طلب من ' + VIA[o.via] : '') + ' · ' + collectionLabel(o) + (o.pay === "online" ? (o.paid && Math.round(o.total * 100) !== Number(o.paid.amount || 0) ? ' · <b style="color:#B3261E">تغيّر الإجمالي عن المبلغ المدفوع، راجع الفرق</b>' : '') + '</p>' : ' عند الاستلام</p>')) +
      (o.src !== "pos" && ["new", "accepted", "onway"].indexOf(o.status) > -1 && staffCache ? '<label class="o-assign">المندوب<select data-oassign="' + esc(o.no) + '"><option value="">' + (o.status === "new" ? 'لأول مندوب يستلمه' : 'بدون (يعود للجميع)') + '</option>' + staffCache.filter(function(x){ return x.role === "driver" && (x.active || x.id === o.drv); }).map(function(x){ return '<option value="' + esc(x.id) + '"' + (o.drv === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join("") + '</select></label>' : (o.drvName ? '<p class="hint">المندوب: <b>' + esc(o.drvName) + '</b></p>' : '')) +
      '<div class="o-who"><b>' + esc(o.name || "زبون") + '</b><span dir="ltr">' + esc(o.phone) + '</span>' + (o.to ? '<span class="note">يُوصَّل إلى: ' + esc(o.to.name) + ' · <a href="tel:' + esc(o.to.phone) + '" dir="ltr">' + esc(o.to.phone) + '</a>' + (o.to.msg ? '<br>رسالة مع الطلب: «' + esc(o.to.msg) + '»' : '') + '</span>' : '') + (o.details ? '<span>' + esc(o.details) + '</span>' : '') + (o.note ? '<span class="note">ملاحظة: ' + esc(o.note) + '</span>' : '') + '</div>' +
      '<div class="actions">' + (o.phone ? '<a class="btn btn-soft sm" href="tel:' + esc(o.phone) + '">' + ic("phone") + 'اتصل</a><a class="btn btn-soft sm" target="_blank" rel="noopener" href="https://wa.me/966' + esc(String(o.phone).replace(/^0/, "")) + '">واتساب</a>' : '') + (o.map ? '<a class="btn btn-soft sm" target="_blank" rel="noopener" href="' + esc(o.map) + '">' + ic("pin") + 'الموقع</a>' : '') + '<button class="btn btn-soft sm" type="button" data-oprint="' + esc(o.no) + '">طباعة الفاتورة</button>' + (o.status === 'delivered' && !ordersOnly() ? '<button class="btn btn-soft sm" type="button" data-payment="'+esc(o.no)+'">تفصيل وتصحيح التحصيل</button>' : '') + (o.status !== "canceled" && !ordersOnly() ? '<button class="btn btn-soft sm" type="button" data-oedit="' + esc(o.no) + '">تعديل الطلب</button>' : '') + '</div>' +
      (o.edits && o.edits.length ? '<p class="hint">عُدِّل ' + o.edits.length + ' مرة. آخر تعديل: من ' + num(o.edits[o.edits.length - 1].before) + ' إلى ' + num(o.edits[o.edits.length - 1].after) + ' ر.س</p>' : '') + (o.anon ? '<p class="hint">حُذفت بيانات الزبون بعد انقضاء مدة الحفظ، بينما بقيت بيانات الطلب وأرقامه.</p>' : '') +
      dchkHTML(o) + freeBlock(o) + '<div class="o-lines">' + (o.lines || []).map(function(l){ return '<div><span>' + esc(l.name) + ' <small class="hint">' + esc(l.unit || "") + '</small>' + (l.tag ? ' <span class="ltag deal">' + esc(l.tag) + '</span>' : '') + (String(l.id || "").indexOf("c:") === 0 ? ' <span class="ltag day">مضاف يدويًا</span>' : '') + '</span><b>× ' + l.qty + '</b><span>' + num(Math.round(l.qty * l.price * 100) / 100) + '</span></div>'; }).join("") +
        '<div class="sum"><span>المنتجات</span><b></b><span>' + num(o.subtotal) + '</span></div><div class="sum"><span>التوصيل</span><b></b><span>' + (o.fee ? num(o.fee) : 'مجاني') + '</span></div>' + (o.gift ? '<div class="sum"><span>هدية اعتذار</span><b></b><span>−' + num(o.gift) + '</span></div>' : '') + (o.promoAmt ? '<div class="sum"><span>رمز ' + esc(o.promo) + '</span><b></b><span>−' + num(o.promoAmt) + '</span></div>' : '') + '<div class="sum grand"><span>الإجمالي</span><b></b><span>' + num(o.total) + ' ر.س</span></div></div>' +
      '<div class="actions">' + nx.map(function(x){ return '<button class="btn ' + x[2] + '" type="button" data-ost="' + x[0] + '" data-no="' + esc(o.no) + '">' + x[1] + '</button>'; }).join("") +
        (o.status !== "canceled" && o.status !== "delivered" ? '<button class="btn btn-ghost" type="button" data-ost="canceled" data-no="' + esc(o.no) + '" style="color:var(--sale)">إلغاء الطلب</button>' : '') +
        (o.status === "canceled" && o.src !== "pos" ? '<button class="btn btn-ghost" type="button" data-ost="new" data-no="' + esc(o.no) + '">استعادة الطلب</button>' : '') + '<span class="status" id="oMsg"></span></div></div></div>';
    document.body.appendChild(w.firstChild);
  }
  // «طلب بالكتابة» (الخضار بالوزن...): الزبون كتبه وسعره يتحدد عند التجهيز. التسعير: «عدّل الطلب» ← «منتج من عندي»
  (function(){ if (document.getElementById("freeCss")) return; var cs = document.createElement("style"); cs.id = "freeCss"; cs.textContent = ".o-free{display:grid;gap:4px;margin:10px 0;padding:10px 12px;border-radius:12px;background:#EAF6EF;color:#14532D}.o-free>span{white-space:pre-line;font-weight:600;line-height:1.6}.o-free textarea{width:100%;box-sizing:border-box;font:inherit;border:1px solid #CFE6D8;border-radius:10px;padding:8px}.nf-custom{margin:8px 0;padding:8px 10px;border:1px dashed var(--line,#ddd);border-radius:12px}.nf-custom summary{cursor:pointer;font-weight:700;color:var(--teal,#0E8A6A)}.nf-custom .fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:8px}.nf-custom .fields .wide{grid-column:1/-1}.nf-custom input{width:100%;box-sizing:border-box}"; document.head.appendChild(cs); })();
  function freeBlock(o){ return o && o.free ? '<div class="o-free"><b>🥬 طلب بالكتابة:</b><span>' + esc(o.free) + '</span>' + (["new", "accepted", "onway", "delivered"].indexOf(o.status) > -1 && !(o.lines || []).length ? '<small class="hint">سعّره من «تعديل الطلب» ← «منتج مضاف يدويًا»، أو أبلغ الزبون بالسعر.</small>' : '') + '</div>' : ''; }
  function printOrder(o){
    var win = window.open("", "_blank", "width=420,height=640"); if (!win) return;
    var rows = (o.lines || []).map(function(l){ return '<tr><td>' + esc(l.name) + (l.unit ? ' <small>' + esc(l.unit) + '</small>' : '') + '</td><td>' + l.qty + '</td><td>' + num(Math.round(l.qty * l.price * 100) / 100) + '</td></tr>'; }).join("");
    win.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(o.no) + '</title><style>body{font-family:Tahoma,Arial,sans-serif;margin:16px;font-size:13px;color:#000}h1{font-size:18px;margin:0}table{width:100%;border-collapse:collapse;margin:10px 0}td,th{padding:5px 2px;border-bottom:1px dashed #999;text-align:start}td:nth-child(2),td:nth-child(3),th:nth-child(2),th:nth-child(3){text-align:center;width:16%}.c{text-align:center}.g{font-size:16px;font-weight:bold}small{color:#555}@media print{button{display:none}}</style></head><body>' +
      '<div class="c"><img src="' + D.imgs.logo + '" style="width:64px;height:64px;object-fit:contain"><h1>' + esc(D.store.name) + '</h1><div>' + esc(D.store.phone || "") + '</div></div><hr>' +
      '<div>رقم الطلب: <b dir="ltr">' + esc(o.no) + '</b></div><div>التاريخ: ' + new Date(o.created).toLocaleString("ar-SA-u-nu-latn") + '</div><div>الزبون: ' + esc(o.name || "") + ' <span dir="ltr">' + esc(o.phone) + '</span></div>' + (o.details ? '<div>العنوان: ' + esc(o.details) + '</div>' : '') +
      '<table><tr><th>المنتج</th><th>الكمية</th><th>ر.س</th></tr>' + rows + '</table>' + (o.free ? '<div style="white-space:pre-line;margin:6px 0">🥬 طلب بالكتابة:\n' + esc(o.free) + '</div>' : '') +
      '<div>المنتجات: ' + num(o.subtotal) + ' ر.س</div><div>التوصيل: ' + (o.fee ? num(o.fee) + ' ر.س' : 'مجاني') + '</div>' + (o.gift ? '<div>هدية اعتذار: −' + num(o.gift) + ' ر.س</div>' : '') + (o.promoAmt ? '<div>كود ' + esc(o.promo) + ': −' + num(o.promoAmt) + ' ر.س</div>' : '') + '<div class="g">الإجمالي: ' + num(o.total) + ' ر.س</div><div>الدفع: ' + collectionLabel(o) + ' عند الاستلام</div>' + (o.note ? '<div>ملاحظات: ' + esc(o.note) + '</div>' : '') +
      '<hr><div class="c">شكرًا لطلبك من ' + esc(D.store.name) + '</div><p class="c"><button onclick="print()">طباعة</button></p><script>setTimeout(function(){print()},300)<\/script></body></html>');
    win.document.close();
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t;
    if ((t = e.target.closest("[data-of]"))) { var k = t.dataset.of.split(":"); if (k[0] === "src" && (oState.src || "online") !== k[1]) { oState.list = null; oState.more = false; oState.f = k[1] === "pos" ? "all" : "active"; } oState[k[0]] = k[0] === "range" ? Number(k[1]) : k[1]; renderOList(); return; }
    if ((t = e.target.closest("[data-oopen]"))) { openOrder(t.dataset.oopen); return; }
    if ((t = e.target.closest("[data-oprep]"))) { var s0 = $("oSheet"); if (s0) s0.remove(); if (!t.dataset.oprep) prepOpen = ""; prepFromAdmin(t.dataset.oprep); return; }
    if (e.target.closest("[data-oclose]") || e.target.id === "oSheet") { var sh = $("oSheet"); if (sh) sh.remove(); if (aTab === "olist") renderOList(); return; }
    if ((t = e.target.closest("[data-oprint]"))) { printOrder(oFind(t.dataset.oprint)); return; }
    if ((t = e.target.closest("[data-ost]"))) {
      if (t.dataset.ost === "canceled" && t.dataset.c !== "1") { t.dataset.c = "1"; t.textContent = "هل أنت متأكد؟ اضغط مرة أخرى"; return; }
      // المجهز ما خلّص: ننبه قبل ما ينتقل الطلب للمندوب (بس لو المحل يستخدم شاشة التجهيز)
      var ob = oFind(t.dataset.no); if (["accepted", "onway"].indexOf(t.dataset.ost) > -1 && t.dataset.c !== "1" && ob && ob.prepStage !== "ready" && (ob.lines || []).length && (oState.list || []).some(function(x){ return ["preparing", "ready"].indexOf(x.prepStage) > -1 && Date.now() - x.created < 3 * 864e5; })) { t.dataset.c = "1"; t.textContent = "متابعة بدون تجهيز"; var pm = $("oMsg"); if (pm) { pm.className = "status err"; pm.textContent = ob.prepStage === "preparing" ? "المجهّز لم يُكمل هذا الطلب." : "المجهّز لم يبدأ هذا الطلب."; } return; }
      t.disabled = true; var no = t.dataset.no, stt = t.dataset.ost;
      api("/driver/status", { pin: adminPin, no: no, status: stt }).then(function(j){
        if (!j.ok) { t.disabled = false; var m = $("oMsg"); if (m) { m.className = "status err"; m.textContent = ({ not_ready: "لم يجهز الطلب في شاشة التجهيز (توجد منتجات ناقصة أو لم يكتمل التجهيز).", pos_required: "يجب أن يعتمد أمين الصندوق إيصال الطلب أولًا.", taken: "عدّل شخص آخر الطلب قبلك، حدّث الصفحة.", conflict: "عدّل شخص آخر الطلب قبلك، حدّث الصفحة.", not_found: "لم يُعثر على الطلب." }[j.code]) || (j.code === "timeout" || j.code === "network" ? "لا يوجد اتصال، حاول مرة أخرى." : "لم يتم الحفظ (" + (j.code || "?") + ")، حاول مرة أخرى."); } return; }
        var o = oFind(no); if (o) { o.status = stt; o.updated = Date.now(); } openOrder(no); renderOList(); loadOrderAlerts(); if (stt === "canceled" || stt === "new") loadAdminStock();
      });
    }
  });

  /* ---------- «منتج من عندي»: سطر باسم ووحدة وسعر يكتبها الموظف (خضار بالوزن، منتج مو بالمتجر) ---------- */
  // الخادم يعطيه رقم c:… وما يمس المخزون ولا سعر الشراء. يحتاج نشر الخادم (قبله يرجع bad_line)
  function customFormHTML(px, open){
    return '<details class="nf-custom"' + (open ? ' open' : '') + '><summary>+ منتج مضاف يدويًا</summary><div class="fields">' +
      '<label class="wide">اسم المنتج<input id="' + px + 'CN" maxlength="60" placeholder="مثال: طماطم بلدي"></label>' +
      '<label>الوحدة أو الوزن<input id="' + px + 'CU" maxlength="20" placeholder="كيلو، 2 كيلو، حبة" list="cuList' + px + '"><datalist id="cuList' + px + '"><option value="كيلو"><option value="نص كيلو"><option value="2 كيلو"><option value="حبة"><option value="ربطة"><option value="درزن"><option value="كرتون"></datalist></label>' +
      '<label>الكمية<input id="' + px + 'CQ" type="number" min="1" max="500" step="1" value="1" inputmode="numeric"></label>' +
      '<label>السعر (للوحدة)<input id="' + px + 'CP" type="number" min="0" step="0.25" inputmode="decimal" placeholder="0"></label></div>' +
      '<div class="actions"><button type="button" class="btn btn-soft" data-cadd="' + px + '">أضف السطر</button><span class="status" id="' + px + 'CMsg" role="status"></span></div></details>';
  }
  function readCustom(px){
    var v = function(k){ var el = $(px + k); return el ? String(el.value || "").trim() : ""; }, m = $(px + "CMsg");
    var name = v("CN").replace(/\s+/g, " ").slice(0, 60), unit = v("CU").replace(/\s+/g, " ").slice(0, 20), qty = Math.floor(Number(asciiDigits(v("CQ")) || 1)), price = Number(asciiDigits(v("CP")).replace("٫", "."));
    var bad = !name ? "أدخل اسم المنتج." : !(qty >= 1 && qty <= 500) ? "الكمية من ١ إلى ٥٠٠." : v("CP") === "" || !(price >= 0 && price < 100000) ? "أدخل السعر." : "";
    if (bad) { if (m) { m.className = "status err"; m.textContent = bad; } return null; }
    return { custom: true, name: name, unit: unit, qty: qty, price: Math.round(price * 100) / 100 };
  }
  function isCustom(l){ return !!(l && (l.custom || String(l.id || "").indexOf("c:") === 0)); }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t = e.target.closest && e.target.closest("[data-cadd]"); if (!t) return;
    var px = t.dataset.cadd, c = readCustom(px); if (!c) return;
    var list = px === "nf" ? nf && nf.lines : oEdit && oEdit.lines; if (!list) return;
    var ex = list.filter(function(l){ return l.custom && !l.id && l.name === c.name && l.unit === c.unit && l.price === c.price; })[0];
    if (ex) ex.qty = Math.min(500, ex.qty + c.qty); else list.push(c);
    if (px === "nf") { ["CN", "CU", "CP"].forEach(function(k){ $("nf" + k).value = ""; }); $("nfCQ").value = "1"; $("nfCN").focus(); nfLinesRender(); } else { oEdit.cOpen = true; renderEdit(); }
    sToast("أُضيف «" + c.name + "»");
  });

  /* ---------- edit an order (after a call with the customer) ---------- */
  var oEdit = null;
  function openEdit(no){
    if (ordersOnly()) return;
    var o = oFind(no); if (!o) return;
    oEdit = { no: no, fee: o.fee, hasFree: !!o.free, free: o.free || "", lines: (o.lines || []).map(function(l){ return { id: l.id, name: l.name, unit: l.unit, qty: l.qty, price: l.price }; }) };
    renderEdit();
  }
  function renderEdit(){
    var old = $("oSheet"); if (old) old.remove(); if (!oEdit) return;
    if (!$("oeCss")) { var cs = document.createElement("style"); cs.id = "oeCss"; cs.textContent = ".oe-name{width:100%;font:inherit;font-weight:600;border:1px solid var(--line);border-radius:8px;padding:5px 7px;background:#fff}"; document.head.appendChild(cs); }
    var sub = oEdit.lines.reduce(function(a, l){ return a + l.qty * l.price; }, 0);
    var w = document.createElement("div");
    w.innerHTML = '<div class="sheet" id="oSheet"><div class="panel" role="dialog" aria-modal="true" aria-labelledby="oeTitle"><div class="panel-head"><h2 id="oeTitle">تعديل الطلب <span dir="ltr">' + esc(oEdit.no) + '</span></h2><button class="btn btn-ghost" type="button" data-oeback>رجوع</button></div>' +
      '<p class="hint">عدّل الاسم أو الكمية أو السعر أو أضف منتجًا، حتى بعد التوصيل (مثل فرق سعر أو اسم غير صحيح). ويُحدَّث المخزون والتحليل والتحصيل تلقائيًا تبعًا لذلك.</p>' +
      '<section class="nf-sec oe-add"><b>أضف منتجًا إلى الطلب</b><input class="search" id="oeQ" type="search" placeholder="أدخل اسم المنتج أو الباركود…" autocomplete="off" value="' + esc(oEdit.q || "") + '"><div class="nf-res" id="oeRes"></div></section><div class="oe-lines">' +
      oEdit.lines.map(function(l, i){ return '<div class="oe-row"><span class="nm"><input class="oe-name" data-oen="' + i + '" value="' + esc(l.name) + '" aria-label="اسم المنتج" maxlength="120"> <small class="hint">' + esc(l.unit || "") + (isCustom(l) ? ' · مضاف يدويًا' : '') + '</small></span><span class="stp"><button type="button" data-oeq="' + i + ':-1" aria-label="إنقاص">−</button><b>' + l.qty + '</b><button type="button" data-oeq="' + i + ':1" aria-label="زيادة">+</button></span><label class="pr">السعر<input type="number" min="0" step="0.25" inputmode="decimal" data-oep="' + i + '" value="' + l.price + '"></label><button class="del" type="button" data-oedel="' + i + '">إزالة</button></div>'; }).join("") + '</div>' +
      '<div class="actions"><label class="pr">التوصيل<input type="number" min="0" step="0.5" id="oeFee" value="' + oEdit.fee + '"></label></div>' + customFormHTML("oe", oEdit.cOpen) +
      (oEdit.hasFree ? '<label class="o-free" style="display:grid;gap:6px"><b>🥬 طلب بالكتابة (من الزبون)</b><textarea id="oeFree" rows="4" maxlength="600">' + esc(oEdit.free) + '</textarea><small class="hint">سعّر الأصناف عبر «منتج مضاف يدويًا» أعلاه، ثم امسح النص (أو اتركه للمندوب).</small></label>' : '') +
      '<div class="o-lines"><div class="sum grand"><span>الإجمالي الجديد</span><b></b><span id="oeTot">' + num(Math.round((sub + Number(oEdit.fee || 0)) * 100) / 100) + ' ر.س</span></div></div>' +
      '<label class="oe-fix" style="display:flex;gap:8px;align-items:center;margin:8px 0;font-size:.9rem"><input type="checkbox" id="oeFix"' + (oEdit.fix ? ' checked' : '') + '> صحّح المنتج في المتجر أيضًا (يظهر الاسم والسعر الجديد للزبائن القادمين)</label>' +
      '<div class="actions"><button class="btn btn-brand" type="button" id="oeSave">احفظ التعديل</button><span class="status" id="oeMsg"></span></div></div></div>';
    document.body.appendChild(w.firstChild);
    // إضافة منتج بالبحث (مراجعة ١٦ نوفمبر: القائمة المنسدلة كان فيها ١١ ألف منتج ومستحيل تختار منها بالجوال)
    $("oeQ").addEventListener("input", function(){ oEdit.q = this.value; oeResRender(); });
    $("oeQ").addEventListener("keydown", function(e){ if (e.key === "Enter") { var f = document.querySelector("#oeRes [data-oeadd]"); if (f) { e.preventDefault(); f.click(); } } });
    oeResRender();
    $("oeFee").addEventListener("input", function(){ oEdit.fee = Number(this.value || 0); upTot(); });
    if ($("oeFree")) $("oeFree").addEventListener("input", function(){ oEdit.free = this.value; });
    $("oeFix").addEventListener("change", function(){ oEdit.fix = this.checked; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-oen]"), function(inp){ inp.addEventListener("input", function(){ oEdit.lines[Number(this.dataset.oen)].name = this.value; }); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-oep]"), function(inp){ inp.addEventListener("input", function(){ oEdit.lines[Number(this.dataset.oep)].price = Number(this.value || 0); upTot(); }); });
  }
  function oeResRender(){
    var el = $("oeRes"); if (!el || !oEdit) return; var q = String(oEdit.q || "").trim();
    if (!q) { el.innerHTML = ''; return; }
    var res = admFind(q, draft.products).slice(0, 12);
    el.innerHTML = res.length ? res.map(function(p){ var inO = oEdit.lines.filter(function(l){ return l.id === p.id; })[0];
      return '<button type="button" class="nf-pr" data-oeadd="' + p.id + '">' + imgTag(p.img, "") + '<span class="nm">' + esc(p.name) + ' <small class="hint">' + esc(p.unit || "") + '</small></span>' + (inO ? '<em>في الطلب ' + num(inO.qty) + '</em>' : !p.stock ? '<em class="out">غير متوفر</em>' : '') + '<b>' + num(p.price) + ' ر.س</b><span class="plus">+</span></button>'; }).join("") : '<p class="hint">لم نعثر على منتج بهذا الاسم. يمكنك إضافته من «+ منتج مضاف يدويًا» أدناه.</p>';
  }
  function upTot(){ var sub = oEdit.lines.reduce(function(a, l){ return a + l.qty * l.price; }, 0); $("oeTot").textContent = num(Math.round((sub + Number(oEdit.fee || 0)) * 100) / 100) + " ر.س"; }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t;
    if ((t = e.target.closest("[data-oedit]"))) { openEdit(t.dataset.oedit); return; }
    if (!oEdit) return;
    if (e.target.closest("[data-oeback]")) { var no0 = oEdit.no; oEdit = null; openOrder(no0); return; }
    if ((t = e.target.closest("[data-oeadd]"))) { var pa = dById(t.dataset.oeadd); if (!pa) return; var exa = oEdit.lines.filter(function(l){ return l.id === pa.id && l.price === pa.price; })[0];
      if (exa) exa.qty++; else oEdit.lines.push({ id: pa.id, name: pa.name, unit: pa.unit, qty: 1, price: pa.price });
      oEdit.q = ""; renderEdit(); sToast("أُضيف «" + pa.name + "» إلى الطلب"); var qi = $("oeQ"); if (qi) qi.focus(); return; }
    if ((t = e.target.closest("[data-oeq]"))) { var k = t.dataset.oeq.split(":"), l = oEdit.lines[Number(k[0])]; l.qty = Math.max(1, l.qty + Number(k[1])); renderEdit(); return; }
    if ((t = e.target.closest("[data-oedel]"))) { oEdit.lines.splice(Number(t.dataset.oedel), 1); renderEdit(); return; }
    if (e.target.closest("#oeSave")) { var m = $("oeMsg"), b = $("oeSave"); if (!oEdit.lines.length && !(oEdit.hasFree && String(oEdit.free).trim())) { m.className = "status err"; m.textContent = "يجب أن يحتوي الطلب على منتج واحد على الأقل. وإذا أردت إلغاءه فاستخدم «إلغاء الطلب»."; return; }
      b.disabled = true; m.className = "status"; m.textContent = "جارٍ الحفظ…";
      var oeBody = { pin: adminPin, no: oEdit.no, fee: oEdit.fee, lines: oEdit.lines.map(function(l){ return l.custom && !l.id ? { custom: true, name: l.name, unit: l.unit || "", qty: l.qty, price: l.price } : { id: l.id, qty: l.qty, price: l.price, name: String(l.name || "").trim() }; }) };
      if (oEdit.hasFree) oeBody.free = String(oEdit.free || "");
      api("/admin/order-edit", oeBody).then(function(j){
        if (!j.ok) { b.disabled = false; m.className = "status err"; m.textContent = j.code === "not_found" ? "حدّث شيفرة الخادم أولًا." : j.code === "payment_locked" ? "الطلب مدفوع نقدًا وبالبطاقة معًا: صحّح التحصيل أولًا من «تفصيل وتصحيح التحصيل»، ثم عدّل الطلب." : j.code === "day_closed" ? "يوم هذا الطلب مغلق (إقفال اليوم)، ولا يمكن تعديله بعد الإقفال." : "لم يتم الحفظ (" + (j.code || "?") + ")." + (j.code === "bad_line" || j.code === "empty" ? " إذا أضفت «منتجًا مضافًا يدويًا» أو أزلت جميع المنتجات: حدّث شيفرة الخادم في Cloudflare أولًا." : ""); return; }
        // تصحيح المنتج في المتجر نفسه (الاسم والسعر)، والمالك يحفظ تغييرات المتجر بعدها
        if (oEdit.fix) { var fx = 0; oEdit.lines.forEach(function(l){ var p = dById(l.id); if (!p || String(l.id).indexOf("~") > -1) return; var nm = String(l.name || "").trim(); if (nm && nm !== p.name) { p.name = nm; fx++; } if (l.price > 0 && l.price !== p.price) { if (p.old && l.price >= p.old) delete p.old; p.price = l.price; fx++; } }); if (fx) { markDirty(); renderAProds(); renderAFilter(); } }
        var o = oFind(oEdit.no); if (o) { Object.keys(j.order).forEach(function(k){ o[k] = j.order[k]; }); }
        var no1 = oEdit.no; oEdit = null; openOrder(no1); renderOList(); loadAdminStock(); }); }
  });

  /* ---------- new order typed by staff (phone / WhatsApp / in store) ---------- */
  var nf = null;
  function nfReset(){ nf = { src: "phone", phone: "", name: "", details: "", loc: "", note: "", pay: "cash", fee: "", lines: [], q: "", force: false, done: null }; }
  function nfSub(){ return Math.round(nf.lines.reduce(function(a, l){ return a + l.qty * l.price; }, 0) * 100) / 100; }
  function nfAutoFee(){ var st = draft.store, sub = nfSub(); return st.freeOver && sub >= st.freeOver ? 0 : Number(st.fee || 0); }
  function nfFee(){ return nf.fee === "" ? nfAutoFee() : Number(nf.fee) || 0; }
  function openNewOrder(){
    if (ordersOnly()) return;
    if (!nf || nf.done) nfReset();
    if (!oState.list && !oState.loading) { oState.loading = true; api("/admin/orders", { pin: adminPin, limit: 500 }).then(function(j){ oState.loading = false; oState.list = j.ok ? j.orders : []; oState.more = !!j.more; if (nf && $("nfKnown")) nfKnownRender(); }); }
    var old = $("nfSheet"); if (old) old.remove();
    var w = document.createElement("div");
    w.innerHTML = '<div class="sheet" id="nfSheet"><div class="panel nf" role="dialog" aria-modal="true" aria-labelledby="nfTitle"><div class="panel-head"><h2 id="nfTitle">طلب جديد</h2><button class="btn btn-ghost" type="button" data-nfclose>إغلاق</button></div><div id="nfBody"></div></div></div>';
    document.body.appendChild(w.firstChild); nfRender();
  }
  function nfRender(){
    var b = $("nfBody"); if (!b) return;
    if (nf.done) { var o = nf.done, tlink = location.origin + location.pathname + "?t=" + String(o.no).replace(/\D/g, "") + (o.phone && /^05\d{8}$/.test(o.phone) ? "&k=" + Number(o.phone).toString(36) : "") + "&s=" + Number(o.total || 0) + "&p=" + (o.pay === "card" ? "card" : "cash"), msg = "هلا" + (o.name ? " " + o.name : "") + "، وصلنا طلبك رقم " + o.no + " 🌿\nتابعه من موقعنا الإلكتروني الجديد، يطلع لك طلبك على طول: " + tlink;
      b.innerHTML = '<div class="nf-done"><span class="ic">' + ic("check") + '</span><h3>تم تسجيل الطلب <span dir="ltr">' + esc(o.no) + '</span></h3><p class="hint">' + num(o.count) + ' قطعة · ' + num(o.total) + ' ر.س · وصل إلى شاشة التجهيز والمندوب، وتم تحديث المخزون والتحليل.</p>' +
        '<div class="actions">' + (o.phone ? '<a class="btn btn-teal" target="_blank" rel="noopener" href="https://wa.me/966' + esc(o.phone.replace(/^0/, "")) + '?text=' + encodeURIComponent(msg) + '">أرسل تأكيدًا للزبون عبر واتساب</a><button class="btn btn-soft" type="button" data-nfcopy="' + esc(tlink) + '">انسخ رابط المتابعة</button>' : '<p class="hint">لا يوجد رقم جوال، لذلك لا يتوفر رابط متابعة للزبون.</p>') +
        '<button class="btn btn-soft" type="button" data-oprint="' + esc(o.no) + '">اطبع الفاتورة</button><button class="btn btn-brand" type="button" data-nfagain>تسجيل طلب جديد آخر</button></div></div>'; return; }
    b.innerHTML = '<div class="pays seg mini nf-src" role="group" aria-label="ورد الطلب عبر">' + [["phone","اتصال"],["whatsapp","واتساب"],["store","في المتجر"]].map(function(x){ return '<button type="button" data-nfsrc="' + x[0] + '" aria-pressed="' + (nf.src === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>' +
      '<section class="nf-sec"><b>الزبون</b><div class="fields">' +
        '<label>رقم الجوال<input id="nfPhone" type="tel" inputmode="numeric" dir="ltr" placeholder="05XXXXXXXX" value="' + esc(nf.phone) + '"></label>' +
        '<label>الاسم<input id="nfName" value="' + esc(nf.name) + '" placeholder="اختياري"></label>' +
        '<label class="wide">العنوان أو وصف المنزل<input id="nfDetails" value="' + esc(nf.details) + '" placeholder="مثال: فيلا ٨، باب بني، بجانب المسجد"></label>' +
        '<label class="wide">موقع المنزل<input id="nfLoc" dir="ltr" value="' + esc(nf.loc) + '" placeholder="ألصق رابط الموقع من واتساب (اختياري)"><span class="hint" id="nfLocHint" aria-live="polite"></span></label>' +
        '<label class="wide">ملاحظة<input id="nfNote" value="' + esc(nf.note) + '" placeholder="مثال: أن يكون الخبز ساخنًا"></label></div><div id="nfKnown"></div></section>' +
      '<section class="nf-sec"><b>المنتجات</b><input class="search" id="nfQ" type="search" placeholder="أدخل اسم المنتج…" value="' + esc(nf.q) + '" autocomplete="off"><div class="nf-res" id="nfRes"></div>' + customFormHTML("nf") + '<div class="nf-lines" id="nfLines"></div></section>' +
      '<section class="nf-sec"><div class="nf-tot" id="nfTot"></div><div class="pays" style="max-width:320px"><button type="button" data-nfpay="cash" aria-pressed="' + (nf.pay === "cash") + '">نقدي</button><button type="button" data-nfpay="card" aria-pressed="' + (nf.pay === "card") + '">بطاقة بنكية</button></div></section>' +
      '<div id="nfErr"></div><div class="actions"><button class="btn btn-brand nf-save" type="button" id="nfSave">سجّل الطلب</button></div>';
    var bind = { nfPhone: "phone", nfName: "name", nfDetails: "details", nfLoc: "loc", nfNote: "note" };
    Object.keys(bind).forEach(function(id){ $(id).addEventListener("input", function(){ nf[bind[id]] = this.value; if (id === "nfPhone") nfKnownRender(); if (id === "nfLoc") nfLocHint(); }); });
    $("nfQ").addEventListener("input", function(){ nf.q = this.value; nfResRender(); });
    $("nfQ").addEventListener("keydown", function(e){ if (e.key === "Enter") { var f = document.querySelector("#nfRes [data-nfadd]"); if (f) { e.preventDefault(); f.click(); } } });
    nfKnownRender(); nfResRender(); nfLinesRender(); nfLocHint();
  }
  // رابط الموقع المنسوخ من الواتساب يجي فيه الفاصلة مشفّرة (%2C): نفكها عشان الخادم يقرأ الإحداثيات ويحسب للزبون وقت الوصول
  function nfLocNorm(v){ v = String(v || "").trim(); try { v = decodeURIComponent(v); } catch(e){ v = v.replace(/%2C/gi, ","); } return v; }
  function nfLocHint(){ var el = $("nfLocHint"); if (!el) return; var v = nfLocNorm(nf.loc);
    if (!v) { el.textContent = ""; return; }
    var m = /(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/.exec(v), ok = m && +m[1] >= 16 && +m[1] <= 33 && +m[2] >= 34 && +m[2] <= 56;
    el.className = "hint"; el.style.display = "block"; el.style.marginTop = "4px"; el.style.color = ok ? "#0E8A6A" : "#B4540A";
    el.textContent = ok ? "✓ تم التعرف على الموقع: سيتمكن الزبون من رؤية المندوب على الخريطة والوقت المتبقي لوصوله." : /goo\.gl|google\./i.test(v) ? "رابط مختصر: يمكن للمندوب فتحه، لكن الزبون لن يرى عدد الدقائق المتبقية. إذا أمكن، ألصق رابطًا يحتوي على إحداثيات الموقع (مثل 24.71,46.67)." : "تعذر التعرف على الموقع. ألصق رابط خرائط جوجل أو الإحداثيات (مثل 24.71,46.67)، أو اكتب العنوان أعلاه."; }
  function nfKnownRender(){
    var el = $("nfKnown"); if (!el) return;
    var ph = normPhone(nf.phone);
    if (!ph) { el.innerHTML = nf.phone.replace(/\D/g, "").length >= 10 ? '<p class="status err">رقم الجوال غير صحيح. يجب أن يبدأ بـ 05 ويتكوّن من ١٠ أرقام.</p>' : ''; return; }
    var mine = (oState.list || []).filter(function(o){ return o.phone === ph && !o.anon; });
    if (!mine.length) { el.innerHTML = '<p class="hint">زبون جديد' + (oState.list ? '' : ' (جارٍ البحث في الطلبات السابقة…)') + '</p>'; return; }
    var last = mine[0], done = mine.filter(function(o){ return o.status !== "canceled"; });
    el.innerHTML = '<div class="nf-known"><span class="ic">' + ic("user") + '</span><span class="t"><b>زبون سابق' + (last.name ? ': ' + esc(last.name) : '') + '</b><span>' + num(done.length) + ' طلب · ' + num(Math.round(done.reduce(function(a, o){ return a + o.total; }, 0))) + ' ر.س · آخر طلب ' + oTime(last.created) + '</span>' + (last.details ? '<span>' + esc(last.details) + '</span>' : '') + '</span>' +
      '<span class="acts"><button class="btn btn-soft sm" type="button" data-nffill>تعبئة بياناته</button><button class="btn btn-soft sm" type="button" data-nfrepeat>تكرار آخر طلب</button></span></div>';
  }
  // بحث المنتجات بالإدارة كلها = بحث الموقع الذكي (ترتيب الكلمات، ة/ه، الهمزات، المرادفات، الإنجليزي، الباركود، حرف غلط)، طلب المالك ١٥ نوفمبر
  // + المنتجات الجديدة بالإدارة اللي ما انحفظت للموقع بعد. list: المنتجات المسموحة (مثلاً قسم واحد)
  function admFind(q, list){
    var res = [], ok = {}; list.forEach(function(p){ ok[p.id] = p; });
    try { searchProducts(q).forEach(function(x){ var p = ok[x.id]; if (p && res.indexOf(p) < 0) res.push(p); }); } catch(e){}
    var ws = normAr(asciiDigits(q)).split(/\s+/).filter(Boolean);
    list.forEach(function(p){ if (res.indexOf(p) < 0) { var h = normAr(asciiDigits(p.name + " " + (p.name_en || "") + " " + (p.bc || ""))); if (ws.every(function(w){ return h.indexOf(w) > -1; })) res.push(p); } });
    return res;
  }
  function nfResRender(){
    var el = $("nfRes"); if (!el) return;
    var q = nf.q.trim().toLowerCase();
    if (!q) { el.innerHTML = ''; return; }
    var res = admFind(nf.q, draft.products).slice(0, 12);
    el.innerHTML = res.length ? res.map(function(p){ var left = qtyOf(p.id);
      return '<button type="button" class="nf-pr" data-nfadd="' + p.id + '">' + imgTag(p.img, "") + '<span class="nm">' + esc(p.name) + ' <small class="hint">' + esc(p.unit || "") + '</small></span>' + (!p.stock ? '<em class="out">غير متوفر</em>' : left != null ? '<em class="' + (left <= 3 ? 'out' : '') + '">متبقٍّ ' + num(left) + '</em>' : '') + '<b>' + num(p.price) + ' ر.س</b><span class="plus">+</span></button>'; }).join("") : '<p class="hint">لم نعثر على منتج بهذا الاسم.</p>';
  }
  function nfLinesRender(){
    var ne = $("nfErr"); if (ne && nf.lines.length && /منتجًا واحدًا/.test(ne.textContent)) ne.innerHTML = "";   // رسالة «أضف منتج» تختفي أول ما ينضاف منتج
    var el = $("nfLines"); if (!el) return;
    el.innerHTML = nf.lines.length ? nf.lines.map(function(l, i){ var p = l.custom ? null : dById(l.id);
      return '<div class="oe-row">' + '<span class="nm">' + esc(l.custom ? l.name : p ? p.name : l.id) + ' <small class="hint">' + esc(l.custom ? (l.unit || "") + ' · مضاف يدويًا' : p ? p.unit || "" : "") + '</small></span><span class="stp"><button type="button" data-nfq="' + i + ':-1" aria-label="إنقاص">−</button><b>' + l.qty + '</b><button type="button" data-nfq="' + i + ':1" aria-label="زيادة">+</button></span><label class="pr">السعر<input type="number" min="0" step="0.25" inputmode="decimal" data-nfp="' + i + '" value="' + l.price + '"></label><button class="del" type="button" data-nfdel="' + i + '">إزالة</button></div>'; }).join("") : '<p class="hint">ابحث أعلاه واضغط على المنتج لإضافته.</p>';
    Array.prototype.forEach.call(el.querySelectorAll("[data-nfp]"), function(inp){ inp.addEventListener("input", function(){ nf.lines[Number(this.dataset.nfp)].price = Number(this.value || 0); nfTotRender(); }); });
    nfTotRender();
  }
  function nfTotRender(){
    var el = $("nfTot"); if (!el) return;
    var sub = nfSub(), fee = nfFee(), cnt = nf.lines.reduce(function(a, l){ return a + l.qty; }, 0);
    el.innerHTML = '<div><span>المنتجات (' + num(cnt) + ')</span><b>' + num(sub) + ' ر.س</b></div><div><span>التوصيل</span><label class="pr inline"><input type="number" min="0" step="0.5" id="nfFee" value="' + esc(nf.fee) + '" placeholder="' + nfAutoFee() + '" aria-label="رسوم التوصيل"></label></div><div class="grand"><span>الإجمالي</span><b>' + num(Math.round((sub + fee) * 100) / 100) + ' ر.س</b></div>';
    $("nfFee").addEventListener("input", function(){ nf.fee = this.value; var g = el.querySelector(".grand b"); g.textContent = num(Math.round((nfSub() + nfFee()) * 100) / 100) + " ر.س"; });
  }
  function nfAdd(id, qty){ var p = dById(id); if (!p) return; var ex = nf.lines.filter(function(l){ return l.id === id && l.price === p.price; })[0]; if (ex) ex.qty += qty || 1; else nf.lines.push({ id: id, qty: qty || 1, price: p.price }); }
  function nfSave(){
    var err = $("nfErr"), btn = $("nfSave"), ph = nf.phone.trim();
    err.innerHTML = "";
    if (!nf.lines.length) { err.innerHTML = '<p class="status err">أضف منتجًا واحدًا على الأقل.</p>'; $("nfQ").focus(); return; }
    if (ph && !normPhone(ph)) { err.innerHTML = '<p class="status err">رقم الجوال غير صحيح. أدخله بصيغة 05XXXXXXXX أو اتركه فارغًا.</p>'; $("nfPhone").focus(); return; }
    if (nf.src !== "store" && !ph && !nf.details.trim() && !nf.loc.trim()) { err.innerHTML = '<p class="status err">يحتاج المندوب إلى جوال الزبون أو عنوانه. إذا كان الطلب في المتجر فاختر «في المتجر».</p>'; return; }
    btn.disabled = true; btn.textContent = "جارٍ التسجيل…";
    api("/admin/order-new", { pin: adminPin, source: nf.src, phone: ph, name: nf.name, details: nf.details, loc: nfLocNorm(nf.loc), note: nf.note, pay: nf.pay, fee: nf.fee === "" ? null : Number(nf.fee), force: nf.force, lines: nf.lines }).then(function(j){
      btn.disabled = false; btn.textContent = "سجّل الطلب";
      if (j.ok) { nf.done = j.order; if (oState.list) oState.list.unshift(j.order); if (aTab === "olist") renderOList(); loadAdminStock(); nfRender(); return; }
      if (j.code === "unavailable") { var p = dById(j.id); err.innerHTML = '<div class="alert soft">يُظهر المخزون في النظام أنه لم يتبقَّ سوى ' + num(j.left) + ' فقط من «' + esc(p ? p.name : j.id) + '». عدّل الكمية، أو إذا كان المنتج متوفرًا لديك فعليًا: <label class="chk"><input type="checkbox" data-nfforce>سجّله على أي حال (سينخفض المخزون إلى صفر)</label></div>'; return; }
      err.innerHTML = '<p class="status err">' + (j.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare أولًا." : j.code === "bad_line" && nf.lines.some(function(l){ return l.custom; }) ? "يتطلب «منتج مضاف يدويًا» تحديث شيفرة الخادم في Cloudflare أولًا." : j.code === "bad_phone" ? "رقم الجوال غير صحيح." : j.code === "network" ? "لا يوجد اتصال. تحقق من الإنترنت." : "لم يتم التسجيل (" + esc(j.code || "?") + ").") + '</p>';
    });
  }
  document.addEventListener("change", function(e){ if (mode === "admin" && nf && e.target.dataset && e.target.dataset.nfforce !== undefined) nf.force = e.target.checked; });
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t;
    if (e.target.closest("[data-onew]")) { openNewOrder(); return; }
    if ((t = e.target.closest("[data-nfcopy]"))) { var u = t.dataset.nfcopy; if (navigator.clipboard) navigator.clipboard.writeText(u).then(function(){ sToast("نُسخ رابط المتابعة، ألصقه للزبون عبر واتساب"); }, function(){ prompt("انسخ الرابط:", u); }); else prompt("انسخ الرابط:", u); return; }
    if (!nf || !$("nfSheet")) return;
    if (e.target.closest("[data-nfclose]") || e.target.id === "nfSheet") { $("nfSheet").remove(); if (nf.done) nf = null; return; }
    if (e.target.closest("[data-nfagain]")) { nfReset(); nfRender(); $("nfPhone").focus(); return; }
    if ((t = e.target.closest("[data-nfsrc]"))) { nf.src = t.dataset.nfsrc; Array.prototype.forEach.call(document.querySelectorAll("[data-nfsrc]"), function(b){ b.setAttribute("aria-pressed", b.dataset.nfsrc === nf.src); }); return; }
    if ((t = e.target.closest("[data-nfpay]"))) { nf.pay = t.dataset.nfpay; Array.prototype.forEach.call(document.querySelectorAll("[data-nfpay]"), function(b){ b.setAttribute("aria-pressed", b.dataset.nfpay === nf.pay); }); return; }
    if ((t = e.target.closest("[data-nfadd]"))) { nfAdd(t.dataset.nfadd, 1); nf.q = ""; $("nfQ").value = ""; nfResRender(); nfLinesRender(); $("nfQ").focus(); return; }
    if ((t = e.target.closest("[data-nfq]"))) { var k = t.dataset.nfq.split(":"), l = nf.lines[Number(k[0])]; l.qty = Math.max(1, l.qty + Number(k[1])); nfLinesRender(); return; }
    if ((t = e.target.closest("[data-nfdel]"))) { nf.lines.splice(Number(t.dataset.nfdel), 1); nfLinesRender(); return; }
    if (e.target.closest("[data-nffill]") || e.target.closest("[data-nfrepeat]")) {
      var ph = normPhone(nf.phone), last = (oState.list || []).filter(function(o){ return o.phone === ph && !o.anon; })[0]; if (!last) return;
      if (e.target.closest("[data-nffill]")) { nf.name = last.name || nf.name; nf.details = last.details || nf.details; if (last.map) nf.loc = last.map; nfRender(); return; }
      nf.name = nf.name || last.name || ""; nf.details = nf.details || last.details || ""; if (!nf.loc && last.map) nf.loc = last.map;
      nf.lines = []; (last.lines || []).forEach(function(l){ if (isCustom(l)) nf.lines.push({ custom: true, name: l.name, unit: l.unit || "", qty: l.qty, price: l.price }); else if (l.id && dById(l.id)) nfAdd(l.id, l.qty); }); nfRender(); return; }
    if (e.target.closest("#nfSave")) { nfSave(); return; }
  });

  /* ---------- staff name (for the activity log) ---------- */
  function staffBox(){
    if (staffAuth) return '<div class="staffline">' + ic("user") + '<span>أنت مسجّل الدخول باسم <b>' + esc(staffAuth.user.name) + '</b> · ' + ({ supervisor: 'مشرف', manager: 'مدير', orders: 'موظف طلبات' }[staffAuth.user.role] || 'مدير') + '</span></div>';
    if (STAFF) return '<div class="staffline">' + ic("user") + '<span>أنت مسجّل الدخول باسم <b>' + esc(STAFF) + '</b></span><button type="button" class="linkbtn" data-staffchg>تغيير</button></div>';
    return '<div class="card staffask"><b>ما اسمك؟</b><p class="hint">ليظهر اسمك في «سجل العمليات» عند تعديل سعر أو إلغاء طلب. ويُحفظ على هذا الجهاز فقط.</p><div class="o-tools"><input id="staffIn" maxlength="30" placeholder="مثال: فهد"><button class="btn btn-brand" type="button" id="staffSave">احفظ</button></div></div>';
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    if (staffAuth) return;
    if (e.target.closest("[data-staffchg]")) { STAFF = ""; try { localStorage.removeItem("ohod-staff"); } catch(x){} renderOver(); var i = $("staffIn"); if (i) i.focus(); return; }
    if (e.target.closest("#staffSave")) { var v = ($("staffIn").value || "").trim().slice(0, 30); if (!v) return; STAFF = v; try { localStorage.setItem("ohod-staff", v); } catch(x){} renderOver(); }
  });
  function marginTag(p){ var c = costOf(p.id); if (c == null || !(p.price > 0)) return ''; var m = Math.round((p.price - c) / p.price * 100); return ' <em class="mtag ' + (m < 10 ? 'bad' : m < 20 ? 'mid' : 'good') + '">ربح ' + m + '٪</em>'; }

  /* ---------- today so far + tips ---------- */
  function loadToday(){
    overApi("/admin/today", { pin: adminPin }).then(function(j){ var el = $("aToday"); if (!el) return;
      if (!j.ok) { el.innerHTML = '<p class="hint">' + (j.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare لتظهر أرقام اليوم." : "تعذر جلب أرقام اليوم.") + '</p>'; return; }
      todayCache = j; el.innerHTML = todayHTML(j); });
    if (!stat30) overApi("/admin/stats", { pin: adminPin, days: 30 }, 30000).then(function(j){ if (!j.ok) return; stat30 = j; if (j.names) statNames = j.names; var el = $("aTips"); if (el) el.innerHTML = tipsHTML(insights(j).slice(0, 4), false); });
    else { var el = $("aTips"); if (el) el.innerHTML = tipsHTML(insights(stat30).slice(0, 4), false); }
  }
  function todayHTML(j){
    var d = j.today, w = j.lastWeek, hl = (j.hour % 12 || 12) + (j.hour < 12 ? ' الصباح' : j.hour < 17 ? ' الظهر' : ' المساء');
    var cmp = function(a, b){ if (!b) return a ? '<em class="dl up">أول مرة</em>' : '<em class="dl">—</em>'; var x = Math.round((a - b) / b * 100); return '<em class="dl ' + (x >= 0 ? 'up' : 'down') + '">' + (x >= 0 ? '▲ ' : '▼ ') + Math.abs(x) + '٪</em>'; };
    var open = 0; (j.open || []).forEach(function(o){ open += o.n; });
    var profit = d.cost > 0 ? Math.round(d.revenue - d.cost) : null, profitW = w.cost > 0 ? Math.round(w.revenue - w.cost) : null;
    return '<div class="sec-head" style="margin:0"><h2>اليوم حتى الآن</h2><span class="hint">مقارنة باليوم نفسه من الأسبوع الماضي حتى الساعة ' + hl + '</span></div>' +
      '<div class="stats mini today-tiles"><div class="stat"><b>' + num(d.orders - (d.pos_n || 0)) + '</b><span>طلب توصيل</span>' + cmp(d.orders - (d.pos_n || 0), w.orders - (w.pos_n || 0)) + '<small>الأسبوع الماضي: ' + num(w.orders - (w.pos_n || 0)) + '</small></div>' +
      (d.pos_n || w.pos_n ? '<button type="button" class="stat" data-atab="olist" data-posview><b>' + num(d.pos_n || 0) + '</b><span>عملية بيع في المتجر</span>' + cmp(d.pos_n || 0, w.pos_n || 0) + '<small>' + mny(d.pos_rev || 0) + ' ر.س</small></button>' : '') +
      '<div class="stat"><b>' + mny(d.revenue) + '</b><span>ريال مبيعات</span>' + cmp(d.revenue, w.revenue) + '<small>الأسبوع الماضي: ' + mny(w.revenue) + '</small></div>' +
      (profit != null ? '<div class="stat"><b>' + num(profit) + '</b><span>ريال ربح</span>' + (profitW != null ? cmp(profit, profitW) : '') + '</div>' : '<button type="button" class="stat ghost" data-atab="prods"><b>؟</b><span>الربح</span><small>أدخل «سعر الشراء» للمنتجات ليظهر ربحك</small></button>') +
      '<button type="button" class="stat" data-atab="olist"><b>' + num(open) + '</b><span>طلب جارٍ الآن</span><small>' + (open ? 'اضغط لعرضها' : 'اكتملت جميع الطلبات') + '</small></button>' +
      '<button type="button" class="stat" data-atab="settlement"><b>' + mny(j.cashBalance || 0) + '</b><span>ريال نقدًا لدى المندوبين</span><small>' + ((j.drivers || []).filter(function(x){ return x.balance > 0.009; }).map(function(x){ return esc(x.name) + ' ' + mny(x.balance); }).join(" · ") || 'اضغط لتسجيل الاستلام') + '</small></button></div>';
  }
  document.addEventListener('click', function(e){ if (mode === 'admin' && e.target.closest('[data-tip-canceled]')) { oState.f='canceled'; oState.range=30; showTab('olist'); } });
  function tipsHTML(list, inStats){
    if (!list.length) return inStats ? '' : '<h2>نصائح من أجلك</h2><p class="hint">تبدأ التوصيات بعد توفر بيانات كافية. راجع صور المنتجات وأرقام التواصل والأسعار الآن.</p>';
    return (inStats ? '<div class="tips-box">' : '') + '<h2>' + ic("spark") + 'نصائح من أجلك</h2><p class="hint">مرتّبة حسب الأولوية. تساعدك التقديرات في اتخاذ القرار ولا تضمن النتيجة.</p><div class="tips-list">' + list.map(function(t){ return '<div class="tip ' + (t.k || '') + '"><span class="ic">' + ic(t.ic) + '</span><span class="t"><small class="tip-priority">' + (t.k === 'warn' ? 'أولوية عالية' : t.k === 'good' ? 'فرصة تحسين' : 'خطوة مقترحة') + '</small>' + t.html + '</span>' + (t.act ? '<button type="button" class="btn btn-soft sm" ' + t.act[0] + '>' + t.act[1] + '</button>' : '') + '</div>'; }).join("") + '</div>' + (inStats ? '</div>' : '');
  }
  function insights(j){
    var out = [], cur = j.daily.filter(function(d){ return d.day >= j.from; }), old = j.daily.filter(function(d){ return d.day < j.from; });
    var A = sumDays(cur), B = sumDays(old);
    // 1) stock running out soon
    var per = {}; j.items.forEach(function(x){ per[x.id] = x.qty / j.days; });
    var soon = draft.products.filter(function(p){ if (!(p.stock && per[p.id] > 0)) return false; var q = qtyOf(p.id); return q != null && q / per[p.id] <= 3; }).map(function(p){ return { p: p, d: qtyOf(p.id) / per[p.id] }; }).sort(function(a, b){ return a.d - b.d; });
    soon.slice(0, 2).forEach(function(x){ out.push({ ic: "box", k: "warn", html: '<b>' + esc(x.p.name) + '</b> ' + (x.d <= 0 ? 'نفد مخزونه' : x.d < 1 ? 'قد ينفد خلال يوم' : 'قد ينفد خلال ' + Math.ceil(x.d) + ' يوم') + ' حسب سرعة البيع (متبقٍّ ' + num(qtyOf(x.p.id)) + '). متوسط البيع خلال ' + num(j.days) + ' يوم؛ راجع التوريد قبل تعديل الكمية.', act: ['data-gostock="' + x.p.id + '"', 'عدّل الكمية'] }); });
    // 2) trend
    if (prevOk(j) && B.orders >= 20 && A.orders >= 20 && B.revenue > 0 && A.revenue > 0) { var ch = Math.round((A.revenue - B.revenue) / B.revenue * 100); if (Math.abs(ch) >= 10) out.push({ ic: "chart", k: ch > 0 ? "good" : "warn", html: 'المبيعات ' + (ch > 0 ? 'ارتفعت' : 'انخفضت') + ' <b>' + Math.abs(ch) + '٪</b> عن الفترة السابقة (' + mny(A.revenue) + ' مقابل ' + num(Math.round(B.revenue)) + ' ريال). راجع تغيّر عدد الطلبات ومتوسط السلة قبل تعديل الأسعار.', act: ['data-atab="stats"', 'راجع التحليل'] }); }
    // 3) busiest time
    if (j.hours.length >= 5) { var byDow = [0,0,0,0,0,0,0], byH = {}; j.hours.forEach(function(x){ byDow[new Date(x.day + "T12:00:00Z").getUTCDay()] += x.orders; byH[x.hour] = (byH[x.hour] || 0) + x.orders; });
      var bd = byDow.indexOf(Math.max.apply(null, byDow)), bh = Number(Object.keys(byH).sort(function(a, b){ return byH[b] - byH[a]; })[0]);
      out.push({ ic: "truck", html: 'أكثر يوم طلبات: <b>' + DOW[bd] + '</b>، وأكثر ساعة عبر جميع الأيام <b>' + (bh % 12 || 12) + (bh < 12 ? ' الصباح' : bh < 17 ? ' الظهر' : ' المساء') + '</b> بتوقيت الرياض. جهّز الموظفين والمندوب قبل الذروة؛ فاليوم والساعة محسوبان بشكل مستقل.' }); }
    // 4) lost customers
    var C = j.customers || {};
    if (C.gone >= 3) out.push({ ic: "user", k: "warn", html: '<b>' + num(C.gone) + ' زبون</b> كانوا يطلبون منك أكثر من مرة ولم يطلبوا منذ شهر. قد تعيدهم رسالة عرض بسيطة.', act: ['data-atab="cust"', 'راسلهم'] });
    // 5) searched but not found
    var miss = (j.searches || []).filter(function(x){ return x.miss >= 3; }).sort(function(a, b){ return b.miss - a.miss; })[0];
    if (miss) out.push({ ic: "search", html: 'بحث الزبائن عن <b>«' + esc(miss.q) + '»</b> ' + num(miss.miss) + ' مرة دون نتائج. راجع توفر المنتج وتهجئة اسمه قبل طلب بضاعة جديدة.', act: ['data-atab="prods"', 'راجع المنتجات'] });
    // 6) low margin best seller
    var lm = j.items.filter(function(x){ return x.qty > 0 && x.revenue > 0 && x.cost > 0 && dById(x.id); }).slice(0, 10).filter(function(x){ return (x.revenue - x.cost) / x.revenue < 0.1; })[0];
    if (lm) out.push({ ic: "tag", k: "warn", html: '<b>' + esc(pname(lm.id)) + '</b> من الأكثر مبيعًا لكن ربحه <b>' + Math.round((lm.revenue - lm.cost) / lm.revenue * 100) + '٪</b> فقط. راجع سعره أو سعر شرائه.', act: ['data-gostock="' + lm.id + '"', 'افتح المنتج'] });
    // 7) viewed but not bought
    var sm = {}; j.items.forEach(function(x){ sm[x.id] = x.qty; });
    var cold = (j.views || []).filter(function(v){ return v.views >= 10 && dById(v.id) && (sm[v.id] || 0) <= v.views * 0.1; }).sort(function(a, b){ return b.views - a.views; })[0];
    if (cold) out.push({ ic: "spark", html: '<b>' + esc(pname(cold.id)) + '</b> فُتح ' + num(cold.views) + ' مرة وبيع ' + num(sm[cold.id] || 0) + ' قطعة. لا تمثل المشاهدات زبائن فريدين؛ افحص التوفر والصورة والسعر أولًا.', act: ['data-gostock="' + cold.id + '"', 'راجع المنتج'] });
    // 8) frequent pair not yet suggested
    var bestPair = null;
    (j.pairs || []).forEach(function(pr){ [[pr.a, pr.b], [pr.b, pr.a]].forEach(function(ab){ var base = j.ordersWith[ab[0]] || 0, px = dById(ab[0]); if (base >= 5 && px && dById(ab[1]) && (px.sugg || []).indexOf(ab[1]) < 0) { var c = pr.n / base; if (c >= 0.35 && (!bestPair || c > bestPair.c)) bestPair = { x: ab[0], y: ab[1], c: c }; } }); });
    if (bestPair) out.push({ ic: "plus", k: "good", html: '<b>' + Math.round(bestPair.c * 100) + '٪</b> من الذين يشترون ' + esc(pname(bestPair.x)) + ' يشترون معه <b>' + esc(pname(bestPair.y)) + '</b>. أضفه كمقترح في صفحة المنتج.', act: ['data-mksugg="' + bestPair.x + ':' + bestPair.y + '"', 'أضفه كمقترح'] });
    // 9) cancel rate
    if (A.orders + A.canceled >= 20 && A.canceled / (A.orders + A.canceled) > 0.08) out.push({ ic: "lock", k: "warn", html: 'نسبة الإلغاء <b>' + pct(A.canceled, A.orders + A.canceled) + '٪</b> من ' + num(A.orders + A.canceled) + ' طلبًا. راجع أسباب الإلغاء قبل تقديم خصومات.', act: ['data-tip-canceled', 'راجع الملغية'] });
    // 10) missing purchase prices
    var noCost = Math.max(0, draft.products.filter(function(p){ return p.stock; }).length - COST_N);
    if (noCost && STK_OK) out.push({ ic: "tag", html: '<b>' + num(noCost) + ' منتج</b> بدون «سعر الشراء»، لذلك لا يُحتسب الربح لها.', act: ['data-atab="prods"', 'أدخل الأسعار'] });
    var noPhoto = draft.products.filter(function(p){ return p.stock && !(p.img && (draft.imgs[p.img] || /^(p\/|https?:|data:)/.test(p.img))); }).length;
    if (noPhoto) out.push({ ic: 'box', html: '<b>' + num(noPhoto) + ' منتج متاح</b> بدون صورة فعلية. ابدأ بالأكثر مبيعًا وصوّر الحجم والعلامة التجارية بوضوح.', act: ['data-atab="prods"', 'أكمل الصور'] });
    return out.map(function(t,i){ return { t:t, i:i }; }).sort(function(a,b){ return (a.t.k === 'warn' ? 0 : a.t.k === 'good' ? 2 : 1) - (b.t.k === 'warn' ? 0 : b.t.k === 'good' ? 2 : 1) || a.i-b.i; }).slice(0,7).map(function(x){ return x.t; });
  }

  /* ---------- driver cash ---------- */
  function renderCash(){
    var box = $("cashCard"); if (!box) return;
    box.innerHTML = '<h2>سجّل استلام مبلغ</h2><p class="hint">جارٍ التحميل…</p>';
    api("/admin/cash", { pin: adminPin }).then(cashRender);
  }
  function cashRender(j){
    var box = $("cashCard"); if (!box) return;
    if (!j.ok) { box.innerHTML = '<h2>سجّل استلام مبلغ</h2><p class="status err">' + (j.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare أولًا." : "تعذر جلب الحساب.") + '</p>'; return; }
    var ds = (j.drivers || []).slice(); if (!ds.length) ds = [{ id: "d0", name: "المندوب", balance: j.balance }];
    box.innerHTML = '<div class="sec-head" style="margin:0"><h2>سجّل استلام مبلغ</h2>' + (j.since ? '<span class="hint">من ' + new Date(j.since).toLocaleDateString("ar-SA-u-nu-latn") + '</span>' : '') + '</div>' +
      '<p class="hint">كل طلب نقدي يوصّله المندوب يزيد الرصيد الذي لديه، وكل استلام تسجّله له ينقصه. ولكل مندوب حساب مستقل.</p>' +
      '<div class="cash-drv">' + ds.map(function(d){ return '<div class="cdrow' + (d.balance > 0.009 ? ' due' : '') + '"><div class="n"><b>' + esc(d.name) + '</b><span>' + (d.balance > 0.009 ? 'لديه <b>' + num(d.balance) + '</b> ر.س' : d.balance < -0.009 ? 'استلمت منه زيادة بمقدار ' + num(-d.balance) : 'سلّم المبلغ كاملًا') + '</span></div>' +
        (d.id !== "" ? '<input type="number" min="0" step="0.5" inputmode="decimal" placeholder="المبلغ" data-camt="' + esc(d.id) + '" aria-label="المبلغ المستلم من ' + esc(d.name) + '"><button class="btn btn-brand sm" type="button" data-cadd="' + esc(d.id) + '">سجّل الاستلام</button>' + (d.balance > 0.009 ? '<button class="btn btn-soft sm" type="button" data-cadd="' + esc(d.id) + '" data-v="' + d.balance + '">استلمت المبلغ كاملًا</button>' : '') : '<span class="hint">طلبات سُجِّلت «تم التوصيل» من الإدارة بدون مندوب</span>') + '</div>'; }).join("") + '</div>' +
      '<input id="cashNote" class="cash-note" maxlength="100" placeholder="ملاحظة على الاستلام (اختياري)"><p class="status" id="cashMsg" aria-live="polite"></p>' +
      (j.days.length ? '<div class="tbl"><b>الأيام الأخيرة (جميع المندوبين)</b>' + j.days.map(function(d){ return '<div class="trow cashd"><span class="nm">' + esc(d.day) + '</span><span class="v">' + num(d.n) + ' طلب نقدي</span><span class="v">' + num(d.cash) + ' ر.س</span><span class="v muted">استلمت ' + num(d.got) + '</span></div>'; }).join("") + '</div>' : '') +
      (j.history.length ? '<div class="tbl"><b>الاستلامات</b>' + j.history.slice(0, 12).map(function(h){ return '<div class="trow cashd"><span class="nm">' + oTime(h.at) + '</span><span class="v">' + esc(h.drvName || "") + '</span><span class="v">' + num(h.amount) + ' ر.س</span><span class="v muted">' + esc(h.who) + (h.note ? ' · ' + esc(h.note) : '') + '</span></div>'; }).join("") + '</div>' : '');
    Array.prototype.forEach.call(box.querySelectorAll("[data-cadd]"), function(b){ b.addEventListener("click", function(){
      var id = this.dataset.cadd, inp = box.querySelector('[data-camt="' + id + '"]'), v = this.dataset.v ? Number(this.dataset.v) : Number(inp && inp.value), m = $("cashMsg");
      if (!(v > 0)) { m.className = "status err"; m.textContent = "أدخل المبلغ."; return; }
      m.className = "status"; m.textContent = "جارٍ الحفظ…";
      api("/admin/cash", { pin: adminPin, add: v, drv: id, note: $("cashNote").value }).then(function(r){ if (!r.ok) { m.className = "status err"; m.textContent = "لم يتم الحفظ."; return; } cashRender(r); if (todayCache) { todayCache.cashBalance = r.balance; todayCache.drivers = r.drivers; } }); }); });
  }

  /* ---------- الموظفين: المناديب والكاشيرية ---------- */
  var staffCache = null, staffLast = null, staffEdit = "";
  function loadStaff(cb){ api("/admin/team", { pin: adminPin }).then(function(j){ if (j.ok) staffCache = j.staff; if (cb) cb(j); }); }
  function renderStaff(){
    var box = $("staffCard"); if (!box) return;
    box.innerHTML = '<h2>الموظفون</h2><p class="hint">جارٍ التحميل…</p>';
    loadStaff(staffHTML);
  }
  function staffHTML(j){
    var box = $("staffCard"); if (!box) return; staffLast = j;
    if (!j.ok) { box.innerHTML = '<h2>الموظفون</h2><p class="status err">' + (j.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare لتتمكن من إضافة مندوبين." : "تعذر جلب القائمة.") + '</p>'; return; }
    var base = location.origin + location.pathname;
    var rows = j.staff.map(function(s){ var t = s.today || {}, ed = staffEdit === s.id;
      return '<div class="srow' + (s.active ? '' : ' off') + '"><span class="rl ' + s.role + '">' + (s.role === "cashier" ? "أمين صندوق (متوقف)" : "مندوب") + '</span><b>' + esc(s.name) + '</b><span class="hint">' +
        (!s.active ? 'متوقف، لا يمكنه الدخول' : s.role === "cashier" ? 'أُزيل البيع في المتجر من الموقع' : 'وصّل اليوم ' + num(t.done) + (t.open ? ' · معه ' + num(t.open) + ' طلب حاليًا' : '')) + '</span>' +
        '<button type="button" class="btn btn-soft sm" data-sedit="' + esc(s.id) + '">' + (ed ? 'إغلاق' : 'تعديل') + '</button></div>' +
        (ed ? '<div class="sedit" data-sid="' + esc(s.id) + '"><label>الاسم<input data-se="name" value="' + esc(s.name) + '" maxlength="30"></label><label>رمز سري جديد<input data-se="pin" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" placeholder="اتركه فارغًا إذا لم ترغب في تغييره"></label><label class="chk"><input type="checkbox" data-se="active"' + (s.active ? ' checked' : '') + '>نشط (يمكنه الدخول)</label><button class="btn btn-brand sm" type="button" data-ssave="' + esc(s.id) + '">احفظ</button></div>' : '');
    }).join("");
    box.innerHTML = '<h2>المندوبون</h2><p class="hint">لكل مندوب رمز سري خاص، ويظهر اسمه في الطلبات والمبالغ النقدية وسجل العمليات. يسجّل الدخول برقمه من زر الدخول أو من تطبيق المندوب. وإذا ترك أحدهم العمل، اضغط «تعديل» وأزل علامة «نشط».</p>' +
      (rows ? '<div class="slist">' + rows + '</div>' : '<p class="hint">لا يوجد موظفون حتى الآن.</p>') +
      '<div class="sadd"><b>أضف مندوبًا</b><label>الاسم<input id="sNew" maxlength="30" placeholder="مثال: سعيد"></label><label>الرمز السري<input id="sNewPin" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" placeholder="٤ إلى ١٢ رقمًا"></label><button class="btn btn-brand" type="button" id="sAdd">أضف</button></div>' +
      '<p class="status" id="sMsg" aria-live="polite"></p>' +
      '<div class="actions"><button class="btn btn-soft" type="button" data-scopy="' + esc(base + "#driver") + '">انسخ رابط المندوب</button></div>';
    $("sAdd").addEventListener("click", function(){ staffSave({ name: $("sNew").value, role: "driver", newPin: $("sNewPin").value.trim() }); });
  }
  function staffErr(c){ return c === "pin_taken" ? "هذا الرقم مستخدم لموظف آخر أو للإدارة. اختر رقمًا آخر." : c === "bad_pin_format" ? "يجب أن يتكوّن الرمز السري من أرقام فقط، من ٤ إلى ١٢ رقمًا." : c === "pin_required" ? "أدخل رمزًا سريًا للموظف الجديد." : c === "bad_name" ? "أدخل الاسم." : c === "not_found" ? "حدّث شيفرة الخادم في Cloudflare أولًا." : "لم يتم الحفظ (" + (c || "?") + ")."; }
  function staffSave(body){
    var m = $("sMsg"); m.className = "status"; m.textContent = "جارٍ الحفظ…";
    api("/admin/team-save", Object.assign({ pin: adminPin }, body)).then(function(j){
      if (!j.ok) { var m1 = $("sMsg"); m1.className = "status err"; m1.textContent = staffErr(j.code); return; }
      staffCache = j.staff; staffEdit = ""; staffHTML(j); var m2 = $("sMsg"); m2.className = "status"; m2.textContent = body.id ? "تم الحفظ." : "تمت الإضافة. زوّده بالرمز السري ورابط الدخول.";
    });
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t;
    if ((t = e.target.closest("[data-sedit]"))) { staffEdit = staffEdit === t.dataset.sedit ? "" : t.dataset.sedit; if (staffLast) staffHTML(staffLast); return; }
    if ((t = e.target.closest("[data-ssave]"))) { var w = t.closest(".sedit"); staffSave({ id: t.dataset.ssave, name: w.querySelector('[data-se="name"]').value, newPin: w.querySelector('[data-se="pin"]').value.trim(), active: w.querySelector('[data-se="active"]').checked }); return; }
    if ((t = e.target.closest("[data-scopy]"))) { var u = t.dataset.scopy, m = $("sMsg"); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function(){ m.className = "status"; m.textContent = "تم النسخ: " + u; }, function(){ m.className = "status"; m.textContent = u; }); return; }
  });
  document.addEventListener("change", function(e){
    if (mode !== "admin" || !e.target.dataset || !e.target.dataset.oassign) return;
    var sel = e.target, no = sel.dataset.oassign, m = $("oMsg"); sel.disabled = true;
    api("/admin/assign", { pin: adminPin, no: no, drv: sel.value }).then(function(j){
      sel.disabled = false;
      if (!j.ok) { if (m) { m.className = "status err"; m.textContent = j.code === "closed" ? "اكتمل الطلب، ولا يمكن تحويله." : "لم يتم الحفظ."; } return; }
      var o = oFind(no); if (o) { o.drv = j.drv || ""; o.status = j.state || o.status; var x = (staffCache || []).filter(function(s){ return s.id === j.drv; })[0]; o.drvName = x ? x.name : ""; }
      openOrder(no); renderOList(); var m2 = $("oMsg"); if (m2) { m2.className = "status"; m2.textContent = j.drv ? "تم التحويل، ووصله إشعار." : "أُعيد إلى جميع المندوبين."; }
    });
  });

  /* ---------- أصناف انباعت في المحل وهي مو مسجلة ---------- */
  function loadOpenItems(){
    var box = $("openItems"); if (!box || !apiUrl()) return;
    api("/admin/openitems", { pin: adminPin }).then(function(j){
      if (!j.ok || !j.items.length) { box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = '<h2>أصناف بيعت في المتجر وليست مضافة في الموقع</h2><p class="hint">باعها أمين الصندوق بباركود جديد أو كصنف يدوي. أضفها إلى المتجر لتُباع بسعرها ومخزونها، أو تجاهلها.</p>' +
        '<div class="oi-list">' + j.items.map(function(x, i){ return '<div class="oi-row"><b>' + esc(x.name) + '</b><span dir="ltr">' + esc(x.bc || "—") + '</span><span>' + num(x.price) + ' ر.س</span><span class="hint">بيع ' + num(x.n) + '</span><button class="btn btn-brand sm" type="button" data-oiadd="' + i + '">أضف إلى المتجر</button><button class="btn btn-ghost sm" type="button" data-oidel="' + i + '">تجاهل</button></div>'; }).join("") + '</div>';
      box.onclick = function(e){
        var t = e.target.closest("[data-oiadd],[data-oidel]"); if (!t) return;
        var x = j.items[Number(t.dataset.oiadd != null ? t.dataset.oiadd : t.dataset.oidel)];
        if (t.dataset.oiadd != null) {
          var cat = aFilter.cat !== "all" ? aFilter.cat : (draft.cats[0] && draft.cats[0].id), np = { id: uid("p"), name: x.name, unit: "حبة", price: x.price, cat: cat, img: "", stock: true };
          if (x.bc) np.bc = x.bc; draft.products.unshift(np); aFilter.q = ""; if ($("aQ")) $("aQ").value = ""; markDirty(); renderAProds();
        }
        api("/admin/openitems", { pin: adminPin, del: { bc: x.bc, name: x.name } }).then(loadOpenItems);
        if (t.dataset.oiadd != null) { var st = $("aStatus"); if (st) { st.className = "status"; st.textContent = "أُضيف «" + x.name + "» أعلاه. اختر قسمه وصورته، وسيُحفظ تلقائيًا."; } }
      };
    });
  }

  /* ---------- activity log ---------- */
  var LOGROLE = { supervisor: "مشرف", manager: "مدير", orders: "موظف طلبات", preparer: "مجهّز", cashier: "أمين صندوق التوصيل", driver: "مندوب" };
  var LOGACT = { price_fix: function(i){ return 'غيّر سعر <b>' + esc(i.name || "") + '</b> في الموقع من ' + num(i.from) + ' إلى ' + num(i.to) + ' ر.س' + (i.reason ? ' · ' + esc(i.reason) : ''); }, prep_edit: function(i, r){ return 'عدّل <b>' + esc(i.name || "") + '</b> في الطلب ' + esc(r) + ' من شاشة التجهيز' + (i.reason ? ' · ' + esc(i.reason) : ''); }, trial_on: "شغّل رمز التجربة", trial_off: "أوقف رمز التجربة", member_send: "أرسل رسالة خاصة إلى زبون",
    staff_account: function(i, r){ return 'حفظ حساب الموظف <b>' + esc(i.name || r) + '</b> · ' + (i.active ? 'مفعّل' : 'متوقف') + ' · ' + (LOGROLE[i.role] || 'موظف') + (i.pin ? ' · رمز سري جديد' : ''); },
    staff_add: function(i){ return 'أضاف ' + (LOGROLE[i.role] || 'موظف') + ' <b>' + esc(i.name || "") + '</b>'; },
    staff_edit: function(i){ return 'عدّل ' + (LOGROLE[i.role] || 'موظف') + ' <b>' + esc(i.name || "") + '</b> · ' + (i.active ? 'مفعّل' : 'متوقف') + (i.pin ? ' · رمز سري جديد' : ''); },
    order_add: function(i, r){ return 'أضاف إلى طلبه <b dir="ltr">' + esc(r) + '</b>: «' + esc(i.add || "") + '»'; },
    suggestion: function(i, r){ return 'كتب رأيه' + (r ? ' بعد الطلب <b dir="ltr">' + esc(r) + '</b>' : '') + (i.stars ? ' (' + num(i.stars) + '★)' : '') + (i.text ? ': «' + esc(i.text) + '»' : ''); },
    cancel_order: function(i, r){ return '<b class="down">ألغى</b> طلبه <b dir="ltr">' + esc(r) + '</b>' + (i.reason ? ' · السبب: ' + esc(i.reason) : ''); },
    rate_order: function(i, r){ return 'قيّم الطلب <b dir="ltr">' + esc(r) + '</b> بـ <b>' + num(i.stars) + '★</b>' + (i.from ? ' (كان ' + num(i.from) + '★)' : ''); },
    sub_propose: function(i, r){ return 'اقترح بديلًا في الطلب <b dir="ltr">' + esc(r) + '</b>: «' + esc(i.to || "") + '» بدلًا من «' + esc(i.from || "") + '»'; },
    prep: function(i, r){ return (i.stage === "ready" ? 'جهّز الطلب <b dir="ltr">' + esc(r) + '</b> وأصبح جاهزًا للمندوب' : 'بدأ بتجهيز الطلب <b dir="ltr">' + esc(r) + '</b>') + (i.missing ? ' · ' + num(i.missing) + ' ناقص' : ''); },
    claim: function(i, r){ return 'استلم الطلب <b dir="ltr">' + esc(r) + '</b>'; },
    assign: function(i, r){ return 'حوّل الطلب <b dir="ltr">' + esc(r) + '</b>' + (i.from ? ' من ' + esc(i.from) : '') + (i.to ? ' إلى <b>' + esc(i.to) + '</b>' : ' (بدون مندوب)'); },
    driver_settlement: function(i, r){ return 'أكّد استلام <b>' + num((i.actual || 0) / 100) + ' ر.س</b> نقدًا من المندوب ليوم <span dir="ltr">' + esc(r) + '</span>' + (i.difference ? ' · <b class="down">فرق ' + num(i.difference / 100) + ' ر.س</b>' : ''); },
    promo_sched: function(i){ return (i.on ? 'شغّل' : 'أوقف') + ' جدول الإشعارات اليومي (' + (i.slots || []).join('، ') + ')'; },
    promo_push: function(i, r){ return 'أرسل إشعارًا إلى الزبائن «' + esc(r) + '» إلى ' + num(i.total || 0) + ' جهاز'; },
    cart_remind_set: function(i){ return (i.on ? 'شغّل' : 'أوقف') + ' تذكير السلة التلقائي' + (i.on && i.hours ? ' (بعد ' + num(i.hours) + ' ساعة)' : ''); },
    cart_remind: function(i){ return 'تذكير السلة: أُرسل إلى ' + num(i.sent || 0) + ' جهاز'; },
    apns_fail: function(){ return 'لم تُرسل إشعارات آيفون (راجع مفتاح APNs)'; },
    apns_key: function(){ return 'حفظ مفتاح إشعارات آيفون'; },
    opex: function(i){ return 'حدّث التكاليف' + (i.confirmed ? ' واعتمدها' : ''); },
    prep_mode: function(i){ return 'غيّر وضع التجهيز إلى «' + ({ on: "نشط", off: "متوقف", auto: "تلقائي" }[i.mode] || esc(i.mode || "تلقائي")) + '»' + (i.lateMin ? ' · مهلة التأخير ' + num(i.lateMin) + ' د' : ''); },
    cashback_policy: function(i){ return (i.enabled ? 'شغّل' : 'أوقف') + ' الاسترداد النقدي' + (i.enabled && i.rate ? ' (' + num(i.rate) + '٪)' : ''); },
    wallet_account: function(i, r){ return 'فتح محفظة لزبون (…' + esc(r) + ')'; },
    pos_policy: function(i){ return (i.requireReceipt ? 'شغّل' : 'أوقف') + ' اشتراط اعتماد أمين الصندوق قبل خروج المندوب'; },
    pos_issue: function(i, r){ return 'اعتمد إيصال الطلب <b dir="ltr">' + esc(r) + '</b> (نسخة ' + num(i.revision || 1) + ') بـ ' + num((i.total || 0) / 100) + ' ر.س'; },
    pos_close: function(){ return 'أغلق وردية أمين الصندوق'; },
    price: function(i){ return 'غيّر سعر <b>' + esc(i.name) + '</b> من ' + num(i.from) + ' إلى ' + num(i.to) + ' ر.س'; },
    sale: function(i){ return i.to ? 'وضع خصمًا على <b>' + esc(i.name) + '</b> (قبل الخصم ' + num(i.to) + ')' : 'أزال الخصم عن <b>' + esc(i.name) + '</b>'; },
    avail_on: function(i){ return 'أعاد <b>' + esc(i.name) + '</b> متوفرًا'; }, avail_off: function(i){ return 'جعل <b>' + esc(i.name) + '</b> غير متوفر'; },
    prod_add: function(i){ return 'أضاف منتجًا <b>' + esc(i.name) + '</b> بـ ' + num(i.price) + ' ر.س'; }, prod_del: function(i){ return 'حذف منتجًا <b>' + esc(i.name) + '</b>'; },
    prod_move: function(i){ return 'نقل <b>' + (i.n > 1 ? prodsN(Number(i.n), 1) : esc(i.name || "")) + '</b> إلى «' + esc(i.to || "") + '»' + (i.n > 1 && i.name ? ' <small>(' + esc(i.name) + (i.n > 3 ? '…' : '') + ')</small>' : ''); },
    bulk_import: function(i){ return 'استيراد أصناف من ملف: أُضيف <b>' + num(i.added || 0) + '</b> منتج، وتغيّر سعر ' + num(i.prices || 0) + '، ومخزون ' + num(i.stock || 0) + '، وتكلفة ' + num(i.costs || 0) + (i.removed ? '، وحُذف ' + num(i.removed) : ''); },
    stock: function(i){ return 'عدّل مخزون <b>' + esc(i.name) + '</b> من ' + (i.from == null ? 'بدون عدّ' : num(i.from)) + ' إلى ' + (i.to == null ? 'بدون عدّ' : num(i.to)); },
    cost: function(i){ return 'عدّل سعر الشراء لـ <b>' + esc(i.name) + '</b>'; },
    store_close: function(){ return '<b>أغلق المتجر</b> (أوقف الطلبات)'; }, store_open: function(){ return '<b>فتح المتجر</b>'; },
    fees: function(i){ return 'غيّر رسوم التوصيل إلى ' + num(i.fee) + ' ر.س' + (i.freeOver ? '، ومجاني فوق ' + num(i.freeOver) : ''); },
    pin_admin: function(){ return 'غيّر <b>الرمز السري للإدارة</b>'; }, pin_driver: function(){ return 'غيّر <b>رقم المندوب</b>'; },
    order_new: function(i, r){ return 'سجّل طلبًا ' + ({ phone: "عبر الاتصال", whatsapp: "عبر واتساب", store: "في المتجر" }[i.src] || "") + ' <b dir="ltr">' + esc(r) + '</b> بـ ' + num(i.total) + ' ر.س' + (i.force ? ' (تجاوز المخزون)' : ''); },
    order_edit: function(i, r){ return 'عدّل الطلب <b dir="ltr">' + esc(r) + '</b> من ' + num(i.before) + ' إلى ' + num(i.after) + ' ر.س'; },
    status: function(i, r){ return (i.to === "canceled" ? '<b class="down">ألغى</b> الطلب ' : i.from === "canceled" ? 'استعاد الطلب الملغي ' : 'غيّر حالة الطلب ') + '<b dir="ltr">' + esc(r) + '</b>' + (i.to !== "canceled" && i.from !== "canceled" ? ' إلى «' + (OST[i.to] || i.to) + '»' : '') + ' (' + num(i.total) + ' ر.س)'; },
    promo_save: function(i, r){ return (i.active === false ? 'أوقف' : 'حفظ') + ' رمز الخصم <b dir="ltr">' + esc(r) + '</b>' + (i.value ? ' (' + num(i.value) + (i.kind === 'percent' ? '٪' : ' ر.س') + ')' : ''); },
    promo_remove: function(i, r){ return 'حذف رمز الخصم <b dir="ltr">' + esc(r) + '</b>'; },
    winback: function(i){ return 'راسل زبونًا لم يعد (…' + esc(i.tail || "") + ') عبر واتساب'; },
    cash_in: function(i){ return 'استلم <b>' + num(i.amount) + ' ر.س</b> نقدًا من المندوب' + (i.note ? ' (' + esc(i.note) + ')' : ''); }
  };
  function renderLog(force){
    var box = $("aLog"); if (!box) return;
    if (!apiUrl()) { box.innerHTML = '<div class="card"><p class="hint">يتطلب السجل خادم الطلبات.</p></div>'; return; }
    if (!logState.list || force) { box.innerHTML = '<div class="card"><p class="hint">جارٍ التحميل…</p></div>'; api("/admin/log", { pin: adminPin }).then(function(j){ logState.list = j.ok ? j.log : []; logState.err = j.ok ? "" : j.code; renderLog(); }); return; }
    var F = { imp: "المهم", all: "الكل", price: "الأسعار", order: "الطلبات", cancel: "الإلغاء", stock: "المخزون", cash: "المبالغ النقدية" };
    var match = function(x){ var f = logState.f; return f === "all" || (f === "imp" && !(x.act === "status" && x.info.to !== "canceled" && x.info.from !== "canceled")) || (f === "price" && (x.act === "price" || x.act === "sale" || x.act === "cost")) || (f === "order" && /^order_|status|^prep$|sub_propose|claim|assign|cancel_order|rate_order/.test(x.act)) || (f === "cancel" && (x.act === "cancel_order" || (x.act === "status" && (x.info.to === "canceled" || x.info.from === "canceled")))) || (f === "stock" && /^stock|avail_/.test(x.act)) || (f === "cash" && (x.act === "cash_in" || x.act === "driver_settlement")); };
    var l = logState.list.filter(match), lastDay = "";
    box.innerHTML = '<div class="card"><div class="sec-head" style="margin:0"><h2>سجل العمليات</h2><button class="btn btn-soft" type="button" id="logRef">تحديث</button></div><p class="hint">كل تغيير في الأسعار والمخزون والطلبات، ومن أجراه ومتى. وتؤخذ الأسماء من خانة «ما اسمك؟» في النظرة العامة.</p>' +
      '<div class="pays seg mini" role="group">' + Object.keys(F).map(function(k){ return '<button type="button" data-logf="' + k + '" aria-pressed="' + (logState.f === k) + '">' + F[k] + '</button>'; }).join("") + '</div>' +
      (logState.err ? '<p class="status err">' + (logState.err === "not_found" ? "حدّث شيفرة الخادم في Cloudflare أولًا." : "تعذر جلب السجل.") + '</p>' :
        l.length ? '<div class="logl">' + l.map(function(x){ var d = new Date(x.at), day = d.toLocaleDateString("ar-SA-u-nu-latn", { weekday: "long", day: "numeric", month: "long" }), f = LOGACT[x.act];
          var head = day !== lastDay ? '<div class="logday">' + esc(day) + '</div>' : ''; lastDay = day;
          return head + '<div class="logrow' + (x.act === "status" && x.info.to === "canceled" ? ' bad' : '') + '"><span class="tm">' + d.toLocaleTimeString("ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit" }) + '</span><span class="who">' + esc(x.who) + '</span><span class="what">' + (f ? f(x.info || {}, x.ref) : esc(x.act)) + '</span></div>'; }).join("") + '</div>' : '<p class="empty">لا توجد عمليات مطابقة لهذه التصفية.</p>') + '</div>';
    $("logRef").addEventListener("click", function(){ renderLog(true); });
  }
  document.addEventListener("click", function(e){ if (mode !== "admin" || !draft) return; var t = e.target.closest("[data-logf]"); if (t) { logState.f = t.dataset.logf; renderLog(); } });

  /* ---------- win back customers who did not return ---------- */
  var WB_DEF = "هلا {الاسم}، معك {المتجر}\nاشتقنا لك! طلبك الجاي نوصّله لين بابك، والطلب صار أسهل من الموقع:\n{الرابط}";
  function wbMsg(){ try { return localStorage.getItem("ohod-wb-msg") || WB_DEF; } catch(e){ return WB_DEF; } }
  function wbAgo(t){ var d = Math.floor((Date.now() - t) / 864e5); return d < 1 ? "اليوم" : d === 1 ? "أمس" : "قبل " + num(d) + " يوم"; }
  function renderWinback(force){
    var box = $("aCust"); if (!box) return;
    if (!apiUrl()) { box.innerHTML = '<div class="card"><p class="hint">تتطلب هذه الميزة خادم الطلبات.</p></div>'; return; }
    if ((!wb.data || force) && !wb.loading) { wb.loading = true; api("/admin/winback", { pin: adminPin, kind: wb.kind, days: wb.days }).then(function(j){ wb.loading = false; wb.data = j; if (aTab === "cust") renderWinback(); }); }
    var seg = function(arr, key){ return '<div class="pays seg mini" role="group">' + arr.map(function(x){ return '<button type="button" data-wbf="' + key + ':' + x[0] + '" aria-pressed="' + (String(wb[key]) === String(x[0])) + '">' + x[1] + '</button>'; }).join("") + '</div>'; };
    var j = wb.data, st = (j && j.stats) || {};
    var h = '<div class="card"><h2>زبائن لم يعودوا</h2><p class="hint">زبائن طلبوا منك سابقًا ولم يعودوا. أرسل لكل واحد منهم رسالة واتساب بضغطة زر، وسيتابع النظام من عاد بعدها وعدد طلباته.</p>' +
      (st.contacted ? '<div class="wb-res"><div><b>' + num(st.contacted) + '</b><span>زبون راسلته</span></div><div class="ok"><b>' + num(st.back || 0) + '</b><span>عادوا وطلبوا (' + num(Math.round((st.back || 0) / st.contacted * 100)) + '٪)</span></div><div class="ok"><b>' + num(Math.round(st.rev || 0)) + '</b><span>ريال طلبوها بعد الرسالة</span></div></div>' : '') +
      '<div class="wb-f">' + seg([["once","طلبوا مرة واحدة"],["loyal","كانوا يطلبون باستمرار وتوقفوا"],["all","الكل"]], "kind") + seg([[14,"منذ أسبوعين"],[30,"منذ شهر"],[60,"منذ شهرين"],[90,"منذ ٣ أشهر"]], "days") + '</div>' +
      '<details class="wb-tpl"><summary>نص الرسالة</summary><label for="wbMsg" class="hint">يمكنك كتابة {الاسم} و{المتجر} و{الرابط} وستُستبدل تلقائيًا.</label><textarea id="wbMsg" rows="4">' + esc(wbMsg()) + '</textarea><button type="button" class="linkbtn" id="wbReset">استعادة النص الأصلي</button></details></div>';
    if (!j) { box.innerHTML = h + '<div class="card"><p class="hint">جارٍ التحميل…</p></div>'; bindWb(); return; }
    if (!j.ok) { box.innerHTML = h + '<div class="card"><p class="status err">' + (j.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare أولًا." : "تعذر جلب القائمة (" + esc(j.code || "?") + ").") + '</p></div>'; bindWb(); return; }
    h += '<div class="card"><div class="sec-head" style="margin:0"><b>' + num(j.list.length) + ' زبون</b>' + (j.noPhone ? '<span class="hint">و' + num(j.noPhone) + ' لم يعد رقمهم محفوظًا (حُذف بعد مدة الحفظ المحددة في «بيانات المتجر»)</span>' : '') + '</div>' +
      (j.list.length ? '<div class="wbl">' + j.list.slice().sort(function(x, y){ return ((x.cat ? 1 : 0) - (y.cat ? 1 : 0)) || (x.cat && y.cat ? x.cat - y.cat : y.rev - x.rev); }).map(function(c){ var back = c.cat && c.last > c.cat;
        return '<div class="wbr"><span class="ic">' + ic("user") + '</span><span class="t"><b>' + esc(c.name || "زبون") + ' <span dir="ltr" class="ph">' + esc(c.phone) + '</span></b>' + contactButtons(c.phone) + '<span>' + (c.n > 1 ? num(c.n) + ' طلبات' : 'طلب مرة واحدة') + ' · ' + num(Math.round(c.rev)) + ' ر.س · آخر طلب ' + wbAgo(c.last) + '</span>' +
          (c.cat ? '<em class="' + (back ? 'back' : '') + '">' + (back ? 'عاد وطلب بعد رسالتك ✓' : 'راسلته ' + wbAgo(c.cat) + (c.cwho ? ' (' + esc(c.cwho) + ')' : '')) + '</em>' : '') + '</span>' +
          '<a class="btn btn-teal sm" target="_blank" rel="noopener" data-wbsend="' + esc(c.ch) + '" data-tail="' + esc(String(c.phone).slice(-4)) + '" href="https://wa.me/966' + esc(String(c.phone).replace(/^0/, "")) + '?text=' + encodeURIComponent(wbText(c)) + '">' + (c.cat ? 'راسله مرة أخرى' : 'واتساب') + '</a></div>'; }).join("") + '</div>'
        : '<p class="empty">لا يوجد زبائن مطابقون لهذه التصفية. جرّب مدة أقصر أو «الكل».</p>') + '<p class="hint">نصيحة: لا ترسل إلى الزبون نفسه أكثر من مرة في الشهر، حتى لا يشعر بالإزعاج.</p></div>';
    box.innerHTML = h; bindWb();
  }
  function contactButtons(phone){
    var n = normPhone(phone); if (!n) return '<small class="hint">رقم التواصل غير متاح بعد انقضاء مدة الحفظ</small>';
    var intl = '966' + n.slice(1);
    return '<span class="customer-contact"><a class="btn btn-soft sm" href="tel:' + n + '">اتصال</a><a class="btn btn-soft sm" target="_blank" rel="noopener" href="https://wa.me/' + intl + '">واتساب</a><button class="btn btn-soft sm" type="button" data-copyphone="' + n + '">نسخ الرقم</button></span>';
  }
  document.addEventListener('click', function(e){
    var b=e.target.closest('[data-copyphone]'); if (mode !== 'admin' || !b) return;
    if (!navigator.clipboard) { sToast('حدّد الرقم الظاهر وانسخه يدويًا'); return; }
    navigator.clipboard.writeText(b.dataset.copyphone).then(function(){ sToast('تم نسخ رقم العميل'); }, function(){ sToast('تعذر النسخ؛ حدّد الرقم وانسخه يدويًا'); });
  });
  function wbText(c){ return wbMsg().replace(/\{الاسم\}/g, c.name || "").replace(/\{المتجر\}/g, D.store.name || "").replace(/\{الرابط\}/g, location.origin + location.pathname).replace(/هلا ،/g, "هلا،"); }
  function bindWb(){
    var t = $("wbMsg"); if (t) t.addEventListener("change", function(){ try { localStorage.setItem("ohod-wb-msg", this.value); } catch(e){} renderWinback(); });
    var r = $("wbReset"); if (r) r.addEventListener("click", function(){ try { localStorage.removeItem("ohod-wb-msg"); } catch(e){} renderWinback(); });
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t;
    if ((t = e.target.closest("[data-wbf]"))) { var k = t.dataset.wbf.split(":"); wb[k[0]] = k[0] === "days" ? Number(k[1]) : k[1]; wb.data = null; renderWinback(); return; }
    if ((t = e.target.closest("[data-wbsend]"))) { var ch = t.dataset.wbsend; api("/admin/winback-mark", { pin: adminPin, ch: ch, tail: t.dataset.tail });
      (wb.data && wb.data.list || []).forEach(function(c){ if (c.ch === ch) { c.cat = Date.now(); c.cwho = STAFF || ""; } }); setTimeout(function(){ if (aTab === "cust") renderWinback(); }, 300); }
  });

  /* ---------- تقييمات الطلبات (الزبون يقيّم بعد التوصيل) ---------- */
  var rt = { days: 30, low: false, data: null, loading: false };
  var RT_TAG = { driver: "المندوب ممتاز", fast: "وصل بسرعة", fresh: "المنتجات طازجة", packing: "تغليف مرتب", late: "تأخر", missing: "منتج ناقص", wrong: "منتج غير صحيح", damaged: "منتج تالف" };
  function rtStars(n){ var h = ""; for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= n ? "on" : "") + '">★</i>'; return '<span class="rt-st" role="img" aria-label="' + num(n) + ' من ٥">' + h + '</span>'; }
  /* اقتراحات الزبائن بعد الطلب (طلب المالك ١٦ نوفمبر ٢٠٢٦): كل اقتراح معه رد جاهز يتعدّل، وزر يفتح واتساب الزبون والرد مكتوب */
  var SG_TOPICS = [
    [/صور|صوره|الصورة/, ["بخصوص الصور: نصوّر المنتجات أول بأول، وكل يوم تنضاف صور جديدة 📸", "الصور معك حق فيها، وكل يوم نضيف صور جديدة للمنتجات 📸"]],
    [/ابل باي|أبل باي|apple|مدى|بطاق|الكتروني|إلكتروني|اون لاين|أونلاين|الدفع/i, ["بخصوص الدفع: الدفع الإلكتروني (آبل باي ومدى) نشتغل عليه، وحالياً تقدر تدفع كاش أو شبكة عند الاستلام 💳", "الدفع بالبطاقة عند الباب متاح مع المندوب (شبكة)، والدفع من التطبيق نشتغل عليه 💳"]],
    [/تفتح|افتح|باقي الأقسام|الأقسام|خضار|فواكه|مخبز|خبز|اجبان|أجبان|محمص|قهوة/, ["بخصوص الأقسام: الخضار والفواكه والأجبان والمحمصة بنفتحها قريب، وأي غرض تبيه اكتبه في «ما لقيت غرضك؟ اكتبه» ونجيبه لك 🥬", "الأقسام الجديدة على الطريق، ولين تفتح اكتب لنا أي غرض في الطلب ونجيبه لك 🥬"]],
    [/تأخر|تاخر|متأخر|بطيء|بطي|سرعة|التوصيل|وقت/, ["بخصوص التوصيل: نعتذر لك على التأخير، وقاعدين نزيد المناديب وقت الزحمة عشان يوصلك أسرع 🛵", "حقك علينا في التأخير، ورتّبنا التجهيز والتوصيل عشان طلبك الجاي يوصل أسرع 🛵"]],
    [/غالي|الأسعار|الاسعار|سعر|خصم|عروض/, ["بخصوص الأسعار: أسعارنا نفس أسعار المحل، والعروض تتجدد كل يوم 🏷️", "الأسعار نفس المحل بالضبط، وتابع العروض في التطبيق لأنها تتغير يومياً 🏷️"]],
    [/تطبيق|ايفون|آيفون|اندرويد|أندرويد|الموقع/, ["تطبيقنا للآيفون نزل في متجر آبل (اكتب «متاجر أحد»)، وللأندرويد تقدر تطلب من الموقع لين ينزل تطبيقه 📱", "حمّل تطبيقنا من متجر آبل باسم «متاجر أحد»، وأهل الأندرويد يطلبون من الموقع لين يجهز تطبيقهم 📱"]],
    [/ناقص|ما لقيت|مو موجود|غير موجود|توفير|توفرون|وفروا|نقص/, ["بخصوص المنتجات: أي منتج تبيه وما لقيته اكتبه لنا ونوفّره لك إن شاء الله 🛒", "سجّلنا المنتج اللي تبيه، وبنحاول نوفره بأقرب وقت 🛒"]],
    [/مندوب|الموصل|السواق|تعامل|اسلوب|أسلوب/, ["بخصوص المندوب: وصلت ملاحظتك له وللإدارة، ونتابع معه 🙏", "ملاحظتك عن المندوب وصلت، ونهتم إن التعامل يكون دايماً بأحسن صورة 🙏"]],
    [/تغليف|كيس|اكياس|أكياس|مكسور|خربان|منتهي|صلاحي/, ["بخصوص التغليف والجودة: نعتذر لك، ونبّهنا المجهز يتأكد من كل منتج قبل لا يطلع 📦", "حقك علينا، وشددنا على فحص المنتجات وتغليفها قبل التوصيل 📦"]]
  ];
  var SG_OPEN_GOOD = ["شكراً على كلامك الحلو", "يسعدنا إن تجربتك كانت حلوة", "كلامك وسام على صدورنا، شكراً لك", "ممنونين لك على تقييمك"];
  var SG_OPEN_MID = ["شكراً على اقتراحك، وصلنا وقريناه", "شكراً إنك شاركتنا رأيك", "وصلتنا ملاحظتك ونقدّرها", "نشكرك على وقتك ورأيك"];
  var SG_OPEN_LOW = ["شكراً على صراحتك، ونعتذر إن تجربتك ما كانت مثل ما تستاهل", "حقك علينا، ونعتذر لك عن اللي صار", "نعتذر منك، وملاحظتك وصلت للإدارة مباشرة"];
  var SG_CLOSE_GOOD = ["ونسعد بخدمتك دايماً 🤍", "ننتظر طلبك الجاي 🤍", "وإن شاء الله دايماً عند حسن ظنك 🤍"];
  var SG_CLOSE_MID = ["رأيك يهمنا ويساعدنا نتحسن 🤍", "ونسعد بخدمتك دايماً 🤍", "وأي ملاحظة ثانية حنا نسمعك 🤍"];
  var SG_CLOSE_LOW = ["ودّنا تعطينا فرصة ثانية، وطلبك الجاي نهتم فيه بنفسنا.", "وطلبك الجاي علينا نتابعه خطوة بخطوة.", "وتواصل معنا هنا أي وقت ونحل لك أي شي."];
  // الرد يتغير من زبون لزبون: يختار صيغة حسب رقم الاقتراح، ويرد على موضوع كلامه، ولو ما عرف الموضوع يقتبس كلامه (المالك ٢٩ نوفمبر ٢٠٢٦: «نفس الرد ما يتغير»)
  function sgPick(arr, seed){ return arr[Math.abs(seed) % arr.length]; }
  function sgReply(x){
    var t = String(x.text || ""), first = String(x.name || "").trim().split(/\s+/)[0] || "", pts = [];
    var seed = 0, k0 = String(x.id || t); for (var i = 0; i < k0.length; i++) seed = (seed * 31 + k0.charCodeAt(i)) | 0;
    SG_TOPICS.forEach(function(k, j){ if (k[0].test(t)) pts.push(sgPick(k[1], seed + j)); });
    var low = x.stars && x.stars <= 2, good = x.stars >= 4 && !pts.length;
    var q = t.replace(/\s+/g, " ").trim(); if (q.length > 60) q = q.slice(0, 57) + "…";
    var hi = sgPick(["هلا", "مرحباً", "أهلاً"], seed) + (first ? " " + first : "") + "، معك متاجر أحد 🌿";
    var open = sgPick(low ? SG_OPEN_LOW : good ? SG_OPEN_GOOD : SG_OPEN_MID, seed >> 3) + ".";
    var body = pts.length ? pts.join("\n") : good ? "" : (q ? "بخصوص «" + q + "»: وصلت للإدارة ونشتغل عليها." : "");
    var close = sgPick(low ? SG_CLOSE_LOW : good ? SG_CLOSE_GOOD : SG_CLOSE_MID, seed >> 5);
    return [hi, open, body, close].filter(Boolean).join("\n");
  }
  var sgOpenDone = false;
  function sgCardHTML(list){
    if (!list.length) return '<div class="card"><h2>💡 اقتراحات الزبائن</h2><p class="empty">لا توجد اقتراحات في هذه الفترة حتى الآن.</p></div>';
    var wait = list.filter(function(x){ return !x.replied; }), done = list.filter(function(x){ return x.replied; });
    return '<div class="card sg-card"><h2>💡 اقتراحات الزبائن</h2><p class="hint">ما يكتبه الزبون بعد إتمام الطلب. يتوفر لكل اقتراح رد جاهز يمكنك تعديله، وعند الضغط على «أرسل عبر واتساب» تُفتح محادثة الزبون والرد مكتوب فيها، ثم ينتقل إلى «تم الرد عليها».</p>' +
      '<h3 class="sg-sub">بانتظار الرد (' + num(wait.length) + ')</h3>' + (wait.length ? '<div class="sgl">' + wait.map(sgRowHTML).join("") + '</div>' : '<p class="empty">تم الرد على جميع الاقتراحات 👌</p>') +
      (done.length ? '<details class="sg-done"' + (sgOpenDone ? ' open' : '') + '><summary>✓ تم الرد عليها (' + num(done.length) + ')</summary><div class="sgl">' + done.map(sgRowHTML).join("") + '</div></details>' : '') + '</div>';
  }
  function sgRowHTML(x){
    var d = new Date(x.at), done = x.replied, rd = done ? new Date(done.at) : null;
    return (function(){
        return '<div class="sgr' + (done ? ' done' : '') + '"><div class="sg-h"><b>' + esc(x.name || "زبون") + '</b>' + (x.no ? ' <span dir="ltr">' + esc(x.no) + '</span>' : '') + (x.stars ? ' ' + rtStars(x.stars) : '') + '<small>' + esc(d.toLocaleDateString("ar-SA-u-nu-latn", { weekday: "long", day: "numeric", month: "long" })) + ' ' + esc(d.toLocaleTimeString("ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit" })) + (done ? ' · ✓ تم الرد عليه ' + esc(rd.toLocaleDateString("ar-SA-u-nu-latn", { day: "numeric", month: "long" })) + (done.who && done.who !== "الإدارة" ? ' (' + esc(done.who) + ')' : '') : '') + '</small></div>' +
          '<p class="sg-q">«' + esc(x.text) + '»</p>' +
          '<label class="sg-rl">الرد الجاهز<textarea rows="8" data-sgtx="' + x.id + '">' + esc(sgReply(x)) + '</textarea></label>' +
          '<div class="sg-act">' + (x.phone ? '<button type="button" class="btn btn-teal" data-sgwa="' + x.id + '" data-ph="' + esc(x.phone) + '">أرسل عبر واتساب</button>' : '<span class="hint">لا يوجد رقم جوال (الاقتراح بدون رقم طلب)</span>') +
          '<button type="button" class="btn btn-soft" data-sgcp="' + x.id + '">نسخ الرد</button>' + (x.phone ? '<a class="btn btn-ghost" href="tel:' + esc(x.phone) + '">اتصال · <span dir="ltr">' + esc(x.phone) + '</span></a>' : '') +
          (done ? '<button type="button" class="btn btn-ghost" data-sgundo="' + x.id + '">إعادته إلى «بانتظار الرد»</button>' : '<button type="button" class="btn btn-ghost" data-sgmark="' + x.id + '">تم الرد عليه</button>') + '</div></div>'; })();
  }
  function sgMark(id, undo){
    var j = rt.data, x = j && (j.suggestions || []).filter(function(y){ return String(y.id) === String(id); })[0]; if (!x) return;
    x.replied = undo ? null : { at: Date.now(), who: STAFF || "" }; if (!undo) sgOpenDone = false; renderRatings();
    api("/admin/sg-done", { pin: adminPin, id: Number(id), undo: !!undo, by: STAFF || "" }).then(function(r){ if (!r.ok) { sToast(r.code === "not_found" ? "حدّث شيفرة الخادم أولًا" : "لم يتم الحفظ، حاول مرة أخرى"); x.replied = undo ? x.replied : null; renderRatings(); } });
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft || !e.target.closest) return;
    var m = e.target.closest("[data-sgmark],[data-sgundo]"); if (m) { sgMark(m.dataset.sgmark || m.dataset.sgundo, !!m.dataset.sgundo); return; }
    var t = e.target.closest("[data-sgwa],[data-sgcp]"); if (!t) return;
    var id = t.dataset.sgwa || t.dataset.sgcp, ta = document.querySelector('[data-sgtx="' + id + '"]'), txt = ta ? ta.value : "";
    if (t.dataset.sgwa) { var ph = String(t.dataset.ph || "").replace(/\D/g, "").replace(/^0/, "966"); window.open("https://wa.me/" + ph + "?text=" + encodeURIComponent(txt), "_blank", "noopener"); }
    else { var ok = function(){ sToast("انسخ الرد وألصقه في واتساب"); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function(){ ta.select(); document.execCommand("copy"); ok(); }); else { ta.select(); document.execCommand("copy"); ok(); } }
    // بعد الإرسال أو النسخ: ينتقل لـ«تم الرد عليها» (بعد لحظة عشان يمديه يلصق)
    var j0 = rt.data, x0 = j0 && (j0.suggestions || []).filter(function(y){ return String(y.id) === String(id); })[0];
    if (x0 && !x0.replied) setTimeout(function(){ sgMark(id, false); }, t.dataset.sgwa ? 600 : 1500);
  });
  /* ---------- «المسجلين برقمهم» (المالك ٢٩ ديسمبر ٢٠٢٦): زبون سجّل رقمه من التطبيق أو الموقع، ونرسل له إشعار أو هدية خاصة ---------- */
  var mb = { data: null, open: "", det: null, q: "" };
  function akStyle(){ if (!$("akCss")) { var st = document.createElement("style"); st.id = "akCss"; st.textContent = [
      ".ak-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}.ak-k div{border-radius:14px;background:#F4F5F7;padding:12px;display:grid;gap:2px}.ak-k b{font-size:24px;line-height:1.2;font-variant-numeric:tabular-nums}.ak-k span{font-size:12.5px;color:#4A5560;line-height:1.4}",
      ".ak-f{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}.ak-f button{min-height:40px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font:inherit;font-weight:700;font-size:13px;padding:0 14px;cursor:pointer}.ak-f button[aria-pressed=true]{background:#17212B;color:#fff;border-color:#17212B}",
      ".ak-r{border-top:1px solid var(--line);padding:14px 0;display:grid;gap:8px}.ak-r:first-child{border-top:0;padding-top:0}.ak-h{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}.ak-h b{font-size:15.5px;line-height:1.45}.ak-s{flex:none;font-size:12.5px;font-weight:700;border-radius:999px;padding:4px 10px;white-space:nowrap}.ak-s.yes{background:#E3F4EC;color:#0B6B50}.ak-s.no{background:#FDEBE7;color:#A8321C}.ak-s.note,.ak-s.done{background:#EEF0F3;color:#4A5560}",
      ".ak-m{font-size:12.5px;color:#5B6672;margin:0;line-height:1.6}.ak-ps{display:grid;gap:6px}.ak-pr{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;font-size:13.5px}.ak-pr i{width:44px;height:44px;display:block}.ak-pr img{width:100%;height:100%;object-fit:contain}.ak-pr small{display:block;color:#66707C}.ak-pr strong{white-space:nowrap}",
      ".ak-a{display:flex;gap:8px;flex-wrap:wrap}.ak-a .btn{min-height:40px;padding:0 14px;font-size:13px}"].join("\n"); document.head.appendChild(st); } }
  function renderMembers(){
    var box = $("aMembers"); if (!box) return;
    akStyle(); if (!$("mbCss")) { var st = document.createElement("style"); st.id = "mbCss"; st.textContent = ".mb-r{border-top:1px solid var(--line);padding:12px 0;display:grid;gap:10px}.mb-r:first-child{border-top:0;padding-top:0}.mb-h{display:flex;align-items:center;gap:10px;justify-content:space-between}.mb-h>span{display:grid;gap:3px;min-width:0}.mb-h b{font-size:15.5px}.mb-h small{font-size:12.5px;color:#5B6672;line-height:1.6}.mb-h .btn{min-height:44px;padding:0 14px;font-size:13.5px;flex:none}.mb-d{background:#F4F5F7;border-radius:14px;padding:14px;display:grid;gap:12px}.mb-d h3{margin:0;font-size:14.5px}.mb-d p{margin:0;font-size:13.5px;line-height:1.7}.mb-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.mb-g label{font-size:12.5px}"; document.head.appendChild(st); }
    var head = '<div class="card"><h2>المسجّلون بأرقامهم</h2><p class="hint">زبائن أدخلوا أرقامهم بأنفسهم في التطبيق أو الموقع. افتح أي حساب لتطلع على مشترياته، وأرسل له عرضًا أو هدية تظهر له وحده. لا نتحقق من الرقم برسالة نصية، لذا لا تكتب معلومات خاصة.</p>';
    if (!mb.data) { box.innerHTML = head + '<p class="status">جارٍ التحميل…</p></div>'; api("/admin/members", { pin: adminPin }).then(function(j){ mb.data = j; if (aTab === "members") renderMembers(); }); return; }
    if (!mb.data.ok) { box.innerHTML = head + '<p class="status err">' + (mb.data.code === "not_found" ? "تتطلب هذه الشاشة تحديث الخادم." : opError(mb.data)) + '</p></div>'; return; }
    var A = mb.data.list, day = function(t){ return new Date(t).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", timeZone: "Asia/Riyadh" }); };
    var q = asciiDigits(mb.q).trim(), L = A.filter(function(m){ return !q || m.phone.indexOf(q) >= 0 || (m.name || "").indexOf(q) >= 0; });
    box.innerHTML = head + '<div class="ak-k mb-g"><div><b>' + num(A.length) + '</b> <small>مسجّل</small></div><div><b>' + num(A.filter(function(m){ return m.orders; }).length) + '</b> <small>طلبوا</small></div><div><b>' + num(A.filter(function(m){ return m.reach; }).length) + '</b> <small>تصلهم إشعارات</small></div></div></div>' +
      '<div class="card">' + (A.length ? '<label class="fld">ابحث بالاسم أو الرقم<input id="mbQ" value="' + esc(mb.q) + '"></label>' + (L.map(function(m){ var op = mb.open === m.phone;
        return '<div class="mb-r"><div class="mb-h"><span><b>' + (m.name ? esc(m.name) + ' · ' : '') + '<span dir="ltr">' + esc(m.phone) + '</span></b><small>' + (m.orders ? num(m.orders) + ' طلب · ' + mny(m.total) + ' ر.س · آخرها ' + day(m.last) : 'لم يطلب حتى الآن') + '<br>سجّل ' + day(m.at) + (m.src === "app" ? ' من التطبيق' : ' من الموقع') + ' · ' + (m.reach ? 'تصله إشعارات' : 'بدون إشعارات، يراها في «حسابي»') + '</small></span><button type="button" class="btn ' + (op ? 'btn-soft' : 'btn-teal') + '" data-mbopen="' + esc(m.phone) + '" aria-expanded="' + op + '">' + (op ? 'إغلاق' : 'فتح') + '</button></div>' + (op ? mbDetail(m, day) : '') + '</div>'; }).join("") || '<p class="hint">لا يوجد أحد بهذا الاسم أو الرقم.</p>') : '<p class="hint">لم يسجّل أحد حتى الآن. فور إدخال أي زبون لرقمه سيظهر هنا.</p>') + '</div>';
  }
  function mbDetail(m, day){
    var d = mb.det; if (!d) return '<p class="status">جارٍ التحميل…</p>'; if (!d.ok) return '<p class="status err">' + opError(d) + '</p>';
    var I = d.items.map(function(x){ var p = byId(String(x.id).split(":").pop()); return p ? { name: p.name, n: x.n } : null; }).filter(Boolean);
    return '<div class="mb-d">' + (I.length ? '<div><h3>أكثر ما يشتريه</h3><p>' + I.map(function(x){ return esc(x.name) + (x.n > 1 ? ' (' + num(x.n) + ' مرات)' : ''); }).join("، ") + '</p></div>' : '') +
      (d.msgs.length ? '<div><h3>آخر ما أرسلته له</h3>' + d.msgs.map(function(x){ return '<p>' + day(x.at) + ' · ' + esc(x.title) + (x.code ? ' · رمز ' + esc(x.code) + (x.used ? ' (استخدمه)' : ' (لم يستخدمه)') : '') + '</p>'; }).join("") + '</div>' : '') +
      '<form id="mbForm" class="codes-form"><label class="fld" style="grid-column:1/-1">العنوان<input id="mbT" maxlength="60" required value="عرض خاص لك"></label><label class="fld" style="grid-column:1/-1">الرسالة<textarea id="mbB" maxlength="180" rows="3" required placeholder="مثلًا: خصم على طلبك القادم"></textarea></label>' +
      '<label class="chk" style="grid-column:1/-1"><input type="checkbox" id="mbG"> أرفق معها خصمًا خاصًا له</label><div class="mb-g" id="mbGf" style="grid-column:1/-1" hidden><label class="fld">الخصم (ريال)<input id="mbV" type="number" min="1" max="100" step="0.5" value="5" inputmode="decimal"></label><label class="fld">على طلب بقيمة<input id="mbM" type="number" min="0" max="1000" value="30" inputmode="numeric"></label><label class="fld">صالح لمدة كم يوم<input id="mbD" type="number" min="1" max="60" value="7" inputmode="numeric"></label></div>' +
      '<div class="actions" style="grid-column:1/-1"><button type="submit" class="btn btn-brand">أرسل له</button></div><p class="status" id="mbS" role="status" style="grid-column:1/-1"></p></form></div>';
  }
  document.addEventListener("click", function(e){ var t = mode === "admin" && e.target.closest && e.target.closest("[data-mbopen]"); if (!t) return; var ph = t.dataset.mbopen;
    if (mb.open === ph) { mb.open = ""; renderMembers(); return; } mb.open = ph; mb.det = null; renderMembers(); api("/admin/members", { pin: adminPin, phone: ph }).then(function(j){ if (mb.open !== ph) return; mb.det = j; if (aTab === "members") renderMembers(); }); });
  document.addEventListener("change", function(e){ if (e.target.id === "mbG") $("mbGf").hidden = !e.target.checked; if (e.target.id === "mbQ") { mb.q = e.target.value; renderMembers(); } });
  document.addEventListener("submit", function(e){ if (e.target.id !== "mbForm") return; e.preventDefault(); var s = $("mbS"), b = e.target.querySelector("[type=submit]"), ph = mb.open, m = mb.data.list.filter(function(x){ return x.phone === ph; })[0] || {}; b.disabled = true; s.className = "status"; s.textContent = "جارٍ الإرسال…";
    var body = { pin: adminPin, phone: ph, title: $("mbT").value, body: $("mbB").value }; if ($("mbG").checked) body.gift = { value: Number($("mbV").value), min: Number($("mbM").value) || 0, days: Number($("mbD").value) };
    api("/admin/member-send", body).then(function(j){ if (!j.ok) { b.disabled = false; s.className = "status err"; s.textContent = { daily_limit: "أرسلت له مرتين اليوم، وهذا كافٍ حتى لا يشعر بالإزعاج", bad_gift: "راجع قيمة الخصم (١ إلى ١٠٠ ريال) وعدد الأيام (١ إلى ٦٠)", bad_message: "أدخل العنوان والرسالة" }[j.code] || opError(j); return; }
      sToast(j.sent ? "وصله الإشعار، وسيجده في «حسابي» لديه" : "حُفظت له في «حسابي»، لكن ليس لديه إشعارات مفعّلة"); api("/admin/members", { pin: adminPin, phone: ph }).then(function(x){ if (mb.open === ph) { mb.det = x; if (aTab === "members") renderMembers(); } }); }); });
  /* ---------- «وش كتبوا الزباين» (طلب المالك ٢٩ ديسمبر ٢٠٢٦): المكتوب في «ما لقيت غرضك؟» ومطابقته مع منتجاتنا (askFind في index.html) ---------- */
  var ak = { days: 30, f: "no", data: null, open: "" };
  function akGroups(j){
    var G = {}, marks = {}; (j.marks || []).forEach(function(m){ marks[m.k] = m.state; });
    j.list.forEach(function(o){ var seen = {}; o.texts.forEach(function(t){ askLines(t).forEach(function(l){ var r = askFind(l); if (!r.note && !r.q) return; var k = r.note ? normAr(l).slice(0, 120) : r.q.slice(0, 120); if (seen[k]) return; seen[k] = 1;
      var g = G[k] || (G[k] = { k: k, line: l, r: r, o: [] }); g.o.push({ no: o.no, at: o.at, line: l }); }); }); });
    return Object.keys(G).map(function(k){ var g = G[k]; g.mark = marks[k] || ""; g.t = g.mark ? "done" : g.r.note ? "note" : g.r.ok ? "yes" : "no"; return g; }).sort(function(a, b){ return b.o.length - a.o.length || b.o[0].at - a.o[0].at; });
  }
  function renderAsked(){
    var box = $("aAsked"); if (!box) return;
    akStyle();
    var chips = function(a, key){ return '<div class="ak-f" role="group">' + a.map(function(x){ return '<button type="button" data-ak="' + key + ':' + x[0] + '" aria-pressed="' + (String(ak[key]) === String(x[0])) + '">' + x[1] + '</button>'; }).join("") + '</div>'; };
    var head = '<div class="card"><h2>ما كتبه الزبائن</h2><p class="hint">كل صنف كُتب في «ما لقيت غرضك؟» أو «نسيت شي؟»، ونقارنه بمنتجاتنا تلقائيًا.</p>' + chips([[7, "7 أيام"], [30, "30 يومًا"], [90, "3 أشهر"]], "days");
    if (!ak.data) { box.innerHTML = head + '<p class="status">جارٍ التحميل…</p></div>'; api("/admin/asked", { pin: adminPin, days: ak.days }).then(function(j){ ak.data = j; if (aTab === "asked") renderAsked(); }); return; }
    var j = ak.data; if (!j.ok) { box.innerHTML = head + '<p class="status err">' + (j.code === "not_found" ? "تتطلب هذه الشاشة تحديث الخادم." : opError(j)) + '</p></div>'; return; }
    var G = akGroups(j), by = function(t){ return G.filter(function(g){ return g.t === t; }); }, yes = by("yes"), no = by("no"), hits = j.list.reduce(function(a, o){ return a.concat(o.hits); }, []);
    var L = ak.f === "all" ? G : by(ak.f), day = function(t){ return new Date(t).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", timeZone: "Asia/Riyadh" }); }, LB = { yes: "✓ متوفر", no: "غير موجود", note: "ملاحظة", done: "" };
    box.innerHTML = head + '<div class="ak-k"><div><b>' + num(no.length) + '</b><span>لم نجده ضمن منتجاتنا</span></div><div><b>' + num(yes.length) + '</b><span>متوفر، ولم يجده الزبون</span></div><div><b>' + num(hits.length) + '</b><span>كتبه فظهر له متوفرًا وأضافه</span></div></div>' +
      chips([["no", "غير موجود (" + num(no.length) + ")"], ["yes", "متوفر (" + num(yes.length) + ")"], ["note", "ملاحظات (" + num(by("note").length) + ")"], ["done", "انتهيت منها (" + num(by("done").length) + ")"], ["all", "الكل"]], "f") + '</div>' +
      '<div class="card">' + (L.length ? L.map(function(g){
        return '<div class="ak-r"><div class="ak-h"><b>' + esc(g.line) + '</b><span class="ak-s ' + g.t + '">' + (g.mark === "done" ? "وفّرناه" : g.mark === "skip" ? "متجاهَل" : LB[g.t]) + '</span></div>' +
          '<p class="ak-m">' + (g.o.length > 1 ? 'كُتب ' + num(g.o.length) + ' مرات · ' : '') + 'آخرها ' + day(g.o[0].at) + ' · ' + g.o.slice(0, 5).map(function(o){ return '<button type="button" class="linkbtn" data-akopen="' + esc(o.no) + '" dir="ltr">' + esc(o.no) + '</button>'; }).join(" ") + '</p>' +
          (g.r.hits.length ? (g.t === "yes" ? '' : '<p class="ak-m">أقرب منتج لدينا:</p>') + '<div class="ak-ps">' + g.r.hits.slice(0, g.t === "yes" ? 3 : 2).map(function(p){ return '<div class="ak-pr"><i>' + imgTag(p.img, "") + '</i><span>' + esc(p.name) + '<small>' + esc(p.unit || "") + '</small></span><strong>' + mny(p.price) + ' ر.س</strong></div>'; }).join("") + '</div>' : '') +
          '<div class="ak-a">' + (g.mark ? '<button type="button" class="btn btn-soft" data-akm="" data-k="' + esc(g.k) + '">إعادته إلى القائمة</button>' : (g.t === "no" ? '<button type="button" class="btn btn-teal" data-akm="done" data-k="' + esc(g.k) + '">وفّرناه</button>' : '') + '<button type="button" class="btn btn-soft" data-akm="skip" data-k="' + esc(g.k) + '">' + (g.t === "no" ? "تجاهل" : "انتهيت منه") + '</button>') + '</div></div>'; }).join("") : '<p class="empty">لا يوجد شيء هنا خلال هذه المدة.</p>') + '</div>' +
      '<div class="card"><h2>كيف يتعرف عليه النظام؟</h2><p class="hint">يقارن النص بأسماء منتجاتنا مع التغاضي عن الأخطاء الإملائية. قد يخطئ أحيانًا، لذا راجع المنتج الذي اقترحه قبل الاعتماد عليه.</p></div>';
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft || aTab !== "asked") return;
    var t = e.target.closest("[data-ak]"); if (t) { var k = t.dataset.ak.split(":"); if (k[0] === "days") { ak.days = Number(k[1]); ak.data = null; } else ak.f = k[1]; renderAsked(); return; }
    if ((t = e.target.closest("[data-akopen]"))) { oState.q = t.dataset.akopen.replace(/\D/g, ""); oState.f = "all"; oState.range = 0; showTab("olist"); return; }
    if ((t = e.target.closest("[data-akm]"))) { t.disabled = true; var key = t.dataset.k, stt = t.dataset.akm; api("/admin/asked", { pin: adminPin, mark: key, state: stt }).then(function(j){ if (!j.ok) { t.disabled = false; sToast("لم يتم الحفظ، حاول مرة أخرى"); return; }
      ak.data.marks = ak.data.marks.filter(function(m){ return m.k !== key; }); if (stt) ak.data.marks.push({ k: key, state: stt }); renderAsked(); }); }
  });
  function renderRatings(force){
    var box = $("aRates"); if (!box) return;
    if (!apiUrl()) { box.innerHTML = '<div class="card"><p class="hint">تتطلب هذه الميزة خادم الطلبات.</p></div>'; return; }
    if ((!rt.data || force) && !rt.loading) { rt.loading = true; api("/admin/ratings", { pin: adminPin, days: rt.days, low: rt.low }).then(function(j){ rt.loading = false; rt.data = j; if (aTab === "rates") renderRatings(); }); }
    var seg = function(arr, key){ return '<div class="pays seg mini" role="group">' + arr.map(function(x){ return '<button type="button" data-rtf="' + key + ':' + x[0] + '" aria-pressed="' + (String(rt[key]) === String(x[0])) + '">' + x[1] + '</button>'; }).join("") + '</div>'; };
    var h = '<div class="card"><h2>تقييمات الطلبات</h2><p class="hint">بعد وصول الطلب، يقيّمه الزبون من ١ إلى ٥ نجوم ويختار ملاحظة سريعة. وعند التقييم بنجمتين أو أقل يصلك تنبيه فورًا (عبر الإشعارات وتيليجرام).</p>' +
      '<div class="wb-f">' + seg([[7, "آخر أسبوع"], [30, "آخر شهر"], [90, "آخر ٣ أشهر"]], "days") + seg([["false", "جميع التقييمات"], ["true", "المنخفضة فقط (٢ أو أقل)"]], "low") + '</div></div>';
    var j = rt.data;
    if (!j) { box.innerHTML = h + '<div class="card"><p class="hint">جارٍ التحميل…</p></div>'; return; }
    if (!j.ok) { box.innerHTML = h + '<div class="card"><p class="status err">' + (j.code === "not_found" ? "حدّث شيفرة الخادم في Cloudflare أولًا." : j.code === "forbidden" ? "لا تملك صلاحية عرض التقييمات." : "تعذر جلب التقييمات (" + esc(j.code || "?") + ").") + '</p></div>'; return; }
    var S2 = j.summary || {}, dist = S2.dist || [0, 0, 0, 0, 0], mx = Math.max(1, Math.max.apply(null, dist));
    var trend = S2.prevN ? (S2.avg > S2.prevAvg + 0.05 ? '<em class="up">أفضل من السابق (' + num(S2.prevAvg) + ')</em>' : S2.avg < S2.prevAvg - 0.05 ? '<em class="down">أقل من السابق (' + num(S2.prevAvg) + ')</em>' : '<em>الفترة السابقة نفسها</em>') : '';
    h += '<div class="card"><div class="wb-res"><div><b>' + (S2.n ? num(S2.avg) + ' ★' : '—') + '</b><span>متوسط التقييم ' + trend + '</span></div><div><b>' + num(S2.n || 0) + '</b><span>تقييم' + (S2.delivered ? ' من ' + num(S2.delivered) + ' طلب وصل (' + num(Math.round((S2.n || 0) / S2.delivered * 100)) + '٪)' : '') + '</span></div><div class="' + (S2.low ? 'bad' : 'ok') + '"><b>' + num(S2.low || 0) + '</b><span>تقييم منخفض (٢ أو أقل)</span></div></div>' +
      '<div class="rt-dist">' + [5, 4, 3, 2, 1].map(function(k){ var n = dist[k - 1] || 0; return '<div><span>' + num(k) + ' ★</span><i><b style="width:' + Math.round(n / mx * 100) + '%"></b></i><span>' + num(n) + '</span></div>'; }).join("") + '</div>' +
      ((j.tags || []).length ? '<p class="hint" style="margin-top:10px">أكثر الملاحظات</p><div class="rt-tags">' + j.tags.map(function(t){ return '<span class="' + (["late", "missing", "wrong", "damaged"].indexOf(t.t) > -1 ? 'bad' : '') + '">' + esc(RT_TAG[t.t] || t.t) + ' <b>' + num(t.n) + '</b></span>'; }).join("") + '</div>' : '') +
      ((j.drivers || []).length > 1 || ((j.drivers || [])[0] && (j.drivers[0].name || "")) ? '<p class="hint" style="margin-top:10px">حسب المندوب</p><div class="rt-tags">' + j.drivers.map(function(d){ return '<span><b>' + esc(d.name || (d.id === "admin" ? "الإدارة" : "مندوب")) + '</b>: ' + num(d.avg) + '★ من ' + num(d.n) + ' تقييم' + (d.low ? '، منها ' + num(d.low) + ' منخفض' : '') + '</span>'; }).join("") + '</div>' : '') + '</div>';
    h += sgCardHTML(j.suggestions || []);
    h += '<div class="card"><div class="sec-head" style="margin:0"><b>' + num(j.list.length) + (j.low ? ' تقييم منخفض' : ' تقييم') + '</b><button class="btn btn-soft" type="button" id="rtRef">تحديث</button></div>' +
      (j.list.length ? '<div class="wbl">' + j.list.map(function(r){ var d = new Date(r.at);
        return '<div class="wbr rtr' + (r.stars <= 2 ? ' bad' : '') + '"><span class="t">' + rtStars(r.stars) + '<b>طلب ' + esc(r.no) + (r.name ? ' · ' + esc(r.name) : '') + (r.total != null ? ' · ' + num(r.total) + ' ر.س' : '') + '</b>' +
          ((r.tags || []).length ? '<span>' + r.tags.map(function(t){ return esc(RT_TAG[t] || t); }).join(" · ") + '</span>' : '') + (r.note ? '<span class="rt-note">«' + esc(r.note) + '»</span>' : '') +
          '<span>' + esc(d.toLocaleDateString("ar-SA-u-nu-latn", { weekday: "long", day: "numeric", month: "long" })) + ' ' + esc(d.toLocaleTimeString("ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit" })) + (r.drvName ? ' · المندوب: ' + esc(r.drvName) : '') + (r.edits ? ' · عدّله الزبون' : '') + '</span>' +
          (r.stars <= 2 && r.phone ? contactButtons(r.phone) : '') + '</span></div>'; }).join("") + '</div>'
        : '<p class="empty">' + (j.low ? 'لا توجد تقييمات منخفضة في هذه الفترة 👌' : 'لا توجد تقييمات في هذه الفترة حتى الآن.') + '</p>') + '</div>';
    box.innerHTML = h;
    if ($("rtRef")) $("rtRef").onclick = function(){ rt.data = null; renderRatings(true); };
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t = e.target.closest("[data-rtf]"); if (!t) return;
    var k = t.dataset.rtf.split(":"); rt[k[0]] = k[0] === "days" ? Number(k[1]) : k[1] === "true"; rt.data = null; renderRatings(true);
  });

  /* ---------- printable in-store offer sign ---------- */
  var sg = { tpl: "market", paper: "a4", pid: "", name: "", unit: "", price: "", old: "", top: "عرض", line: "لفترة محدودة", until: "", img: "", q: "" };
  var SIGN_CSS = '@page{size:A4 portrait;margin:0}' +
    '*{box-sizing:border-box}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.sg{--u:1mm;width:calc(210*var(--u));height:calc(297*var(--u));position:relative;overflow:hidden;background:#fff;color:#111;font-family:"Readex Pro",Tahoma,sans-serif;direction:rtl;display:flex;flex-direction:column;align-items:center;page-break-after:always;break-after:page}' +
    '.sg.a5{--u:0.7071mm}' +
    '.sg .band{width:100%;height:calc(62*var(--u));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(2*var(--u));position:relative}' +
    '.sg .band b{font-size:calc(34*var(--u));line-height:1;font-weight:700;letter-spacing:-.01em}' +
    '.sg .band span{font-size:calc(7.5*var(--u));font-weight:500}' +
    '.sg .logo{position:absolute;top:calc(8*var(--u));left:calc(9*var(--u));width:calc(24*var(--u));height:calc(24*var(--u));border-radius:50%;background:#fff;object-fit:contain;padding:calc(2*var(--u))}' +
    '.sg .pic{flex:1;width:100%;min-height:0;display:flex;align-items:center;justify-content:center;padding:calc(6*var(--u)) calc(20*var(--u)) calc(2*var(--u))}' +
    '.sg .pic img{width:100%;height:100%;object-fit:contain}' +
    '.sg .pic .ph{width:calc(110*var(--u));height:calc(90*var(--u));border:calc(.8*var(--u)) dashed #bbb;border-radius:calc(6*var(--u));display:grid;place-items:center;color:#999;font-size:calc(6*var(--u))}' +
    '.sg .nm{font-weight:700;text-align:center;line-height:1.15;padding:0 calc(12*var(--u));max-width:100%}' +
    '.sg .un{font-size:calc(7*var(--u));color:#555;margin-top:calc(1.5*var(--u))}' +
    '.sg .pr{display:flex;align-items:center;justify-content:center;gap:calc(8*var(--u));width:100%;padding:calc(5*var(--u)) calc(12*var(--u)) calc(10*var(--u))}' +
    '.sg .now{display:flex;align-items:baseline;gap:calc(2.5*var(--u));direction:rtl;font-weight:700;line-height:.9}' +
    '.sg .now .n{direction:ltr;font-variant-numeric:tabular-nums;letter-spacing:-.03em}' +
    '.sg .now .c{font-size:calc(11*var(--u));font-weight:600}' +
    '.sg .was{font-size:calc(8.5*var(--u));color:#555;text-align:center;margin-bottom:calc(-2*var(--u))}' +
    '.sg .was s{text-decoration-thickness:calc(.8*var(--u))}' +
    '.sg .save{width:calc(44*var(--u));height:calc(44*var(--u));border-radius:50%;display:grid;place-items:center;align-content:center;text-align:center;font-weight:700;line-height:1.1;flex:none;transform:rotate(-8deg)}' +
    '.sg .save small{display:block;font-size:calc(5.5*var(--u));font-weight:600}.sg .save b{font-size:calc(11*var(--u))}' +
    '.sg .till{position:absolute;bottom:calc(4*var(--u));left:0;right:0;text-align:center;font-size:calc(5*var(--u));color:#666}' +
    /* red */
    '.sg.red .band{background:#D7192D;color:#fff}.sg.red .now{color:#D7192D}.sg.red .save{background:#FFD21F;color:#111}' +
    '.sg.red::after{content:"";position:absolute;left:0;right:0;bottom:0;height:calc(3*var(--u));background:#D7192D}' +
    /* yellow */
    '.sg.yellow{background:#FFD21F}.sg.yellow .band{color:#111}.sg.yellow .band b{color:#D7192D}' +
    '.sg.yellow .pic{margin:0 calc(14*var(--u));width:auto;align-self:stretch;background:#fff;border-radius:calc(10*var(--u));padding:calc(8*var(--u))}' +
    '.sg.yellow .nm{margin-top:calc(6*var(--u))}.sg.yellow .un{color:#333}.sg.yellow .was{margin-bottom:calc(2*var(--u))}' +
    '.sg.yellow .now{background:#D7192D;color:#fff;border-radius:calc(8*var(--u));padding:calc(4*var(--u)) calc(9*var(--u)) calc(5*var(--u))}' +
    '.sg.yellow .save{background:#111;color:#FFD21F}.sg.yellow .was{color:#222}.sg.yellow .till{color:#333}' +
    /* black and white, ink saver */
    '.sg.bw{border:calc(4*var(--u)) solid #111}.sg.bw .band{height:calc(54*var(--u));border-bottom:calc(1.6*var(--u)) solid #111}' +
    '.sg.bw .band b{font-size:calc(30*var(--u))}.sg.bw .now{color:#111}.sg.bw .save{border:calc(1.4*var(--u)) solid #111;color:#111;transform:none}' +
    '.sg.bw .logo{border:calc(.5*var(--u)) solid #111;top:calc(7*var(--u));left:calc(8*var(--u))}';
  SIGN_CSS += ' .sg.market{background:#FFF7EE;color:#512719;border:calc(3*var(--u)) solid #E96621}.sg.market .band{background:#E96621;color:white;height:calc(58*var(--u));border-radius:0 0 calc(24*var(--u)) 0}.sg.market .now{color:#C7460A}.sg.market .save{background:#512719;color:#fff;border-radius:calc(7*var(--u));transform:rotate(-6deg)}.sg.market .pic{padding:calc(10*var(--u)) calc(24*var(--u))}.sg.market .till{color:#512719} .sg.fresh{background:#F1F6EB;color:#193C2D;border:calc(3*var(--u)) solid #193C2D}.sg.fresh .band{background:#193C2D;color:#fff;height:calc(52*var(--u))}.sg.fresh .band b{font-size:calc(28*var(--u))}.sg.fresh .pic{margin:calc(8*var(--u)) calc(18*var(--u));width:calc(174*var(--u));background:#fff;border-radius:50%;padding:calc(10*var(--u))}.sg.fresh .now{color:#193C2D}.sg.fresh .save{background:#C7E49A;color:#193C2D;transform:none}.sg.fresh .un{color:#365E46} .sg.night{background:#142437;color:#fff}.sg.night .band{align-items:flex-start;padding-right:calc(14*var(--u));height:calc(56*var(--u));border-bottom:calc(1*var(--u)) solid #D5AF64}.sg.night .band b{color:#F3D38C;font-size:calc(29*var(--u))}.sg.night .pic{margin:calc(8*var(--u)) calc(20*var(--u));width:calc(170*var(--u));background:#fff;border-radius:calc(8*var(--u))}.sg.night .now{color:#F3D38C}.sg.night .save{background:#F3D38C;color:#142437;transform:none;border-radius:calc(5*var(--u))}.sg.night .un,.sg.night .was,.sg.night .till{color:#DDD8CC} .sg.clean{border:calc(1*var(--u)) solid #222;background:#fff}.sg.clean .band{height:calc(48*var(--u));border-bottom:calc(1*var(--u)) solid #222;margin:0 calc(10*var(--u));width:calc(190*var(--u))}.sg.clean .band b{font-size:calc(26*var(--u))}.sg.clean .logo{width:calc(20*var(--u));height:calc(20*var(--u))}.sg.clean .save{border:calc(1*var(--u)) solid #222;border-radius:0;transform:none}.sg.clean .nm{border-bottom:calc(.4*var(--u)) solid #bbb;padding-bottom:calc(6*var(--u))}.sg.clean .now{color:#111} ';
  var SIGN_TEMPLATES = [["market","سوق أحد","برتقالي واضح للعروض اليومية"],["fresh","طازج","أخضر للمنتجات الطازجة"],["night","فاخر","كحلي وذهبي للعروض المميزة"],["clean","اقتصادي","أبيض وأسود بطباعة موفرة"],["red","أحمر","التصميم الكلاسيكي"],["yellow","أصفر","عرض قوي وواضح"],["bw","إطار أسود","بسيط وموفر للحبر"]];
  function sgFit(text, maxMm, perChar, maxW){ var n = Math.max(1, String(text).length); return Math.max(maxMm * 0.42, Math.min(maxMm, maxW / (n * perChar))); }
  function signHTML(o){
    var price = Number(o.price) || 0, old = Number(o.old) || 0, save = old > price ? Math.round((old - price) * 100) / 100 : 0;
    var pTxt = num(price), nmSize = sgFit(o.name || "اسم المنتج", 17, 0.62, 175), prSize = sgFit(pTxt, save ? 54 : 64, 0.6, save ? 120 : 170);
    return '<div class="sg ' + o.tpl + (o.paper === "a5" ? ' a5' : '') + '">' +
      '<div class="band"><img class="logo" src="' + D.imgs.logo + '" alt=""><b>' + esc(o.top || "عرض") + '</b>' + (o.line ? '<span>' + esc(o.line) + '</span>' : '') + '</div>' +
      '<div class="pic">' + (o.img ? '<img src="' + o.img + '" alt="">' : '<div class="ph">صورة المنتج</div>') + '</div>' +
      '<div class="nm" style="font-size:calc(' + nmSize.toFixed(1) + '*var(--u))">' + esc(o.name || "اسم المنتج") + '</div>' + (o.unit ? '<div class="un">' + esc(o.unit) + '</div>' : '') +
      '<div class="pr">' + (save ? '<div class="save"><small>وفّر</small><b>' + num(save) + '</b><small>ريال</small></div>' : '') +
        '<div>' + (save ? '<div class="was">بدل <s>' + num(old) + '</s> ريال</div>' : '') + '<div class="now"><span class="n" style="font-size:calc(' + prSize.toFixed(1) + '*var(--u))">' + pTxt + '</span><span class="c">ريال</span></div></div></div>' +
      (o.until ? '<div class="till">العرض ساري لين ' + esc(o.until) + ' أو حتى نفاد الكمية</div>' : '') + '</div>';
  }
  function signGalleryHTML(){ return SIGN_TEMPLATES.slice(0,4).map(function(t){ var sample=Object.assign({},sg,{tpl:t[0],paper:'a4',name:sg.name || 'جبنة شيدر',unit:sg.unit || 'عبوة ٢٠٠ غرام',price:sg.price || '9.95',old:sg.old || (!sg.pid && !sg.name ? '14.95' : '')}); return '<button type="button" class="sign-choice" data-sgt="'+t[0]+'" aria-pressed="'+(sg.tpl===t[0])+'"><span class="sign-thumb">'+signHTML(sample)+'</span><b>'+t[1]+'</b><small>'+t[2]+'</small></button>'; }).join(''); }
  function renderSign(){
    var box = $("aSign"); if (!box) return;
    if (!$("sgCss")) { var st = document.createElement("style"); st.id = "sgCss"; st.textContent = SIGN_CSS.replace(/@page\{[^}]*\}/, "").replace("body{margin:0;", "body{"); document.head.appendChild(st); }
    var q = sg.q.trim(), res = q ? admFind(q, draft.products).slice(0, 8) : [];
    box.innerHTML = '<div class="sign-wrap"><div class="card sign-form"><h2>ورقة عرض للمتجر</h2><p class="hint">اختر المنتج ليُدرج اسمه وصورته وسعره تلقائيًا، أو اكتب اسم منتج وارفع صورته، ثم اضغط «طباعة».</p>' +
      '<label>اختر منتجًا من المتجر<input id="sgQ" type="search" value="' + esc(sg.q) + '" placeholder="أدخل اسم المنتج…" autocomplete="off"></label>' +
      (res.length ? '<div class="sg-res">' + res.map(function(x){ return '<button type="button" data-sgp="' + x.id + '">' + imgTag(x.img, "") + '<span>' + esc(x.name) + '</span><b>' + num(x.price) + '</b></button>'; }).join("") + '</div>' : '') +
      '<div class="fields">' +
        '<label class="wide">اسم المنتج<input data-sg="name" value="' + esc(sg.name) + '" placeholder="مثال: جبنة شيدر"></label>' +
        '<label>الحجم (اختياري)<input data-sg="unit" value="' + esc(sg.unit) + '" placeholder="٢٠٠ غرام"></label>' +
        '<label>سعر العرض<input data-sg="price" type="number" step="0.05" min="0" inputmode="decimal" value="' + esc(sg.price) + '"></label>' +
        '<label>السعر قبل الخصم (اختياري)<input data-sg="old" type="number" step="0.05" min="0" inputmode="decimal" value="' + esc(sg.old) + '" placeholder="يظهر مشطوبًا"></label>' +
        '<label>العرض حتى (اختياري)<input data-sg="until" value="' + esc(sg.until) + '" placeholder="مثال: نهاية الشهر"></label>' +
        '<label>العبارة الرئيسية<input data-sg="top" value="' + esc(sg.top) + '" placeholder="عرض"></label>' +
        '<label>السطر أسفلها<input data-sg="line" value="' + esc(sg.line) + '" placeholder="لفترة محدودة"></label>' +
      '</div>' +
      '<div class="sg-img"><label class="btn btn-soft sm" for="sgFile">' + (sg.img ? 'تغيير الصورة' : 'رفع صورة من الجوال') + '</label><input id="sgFile" type="file" accept="image/*" hidden>' + (sg.img ? '<button type="button" class="linkbtn" id="sgNoImg">بدون صورة</button>' : '') + '</div>' +
      '<div id="sgInfo">' + sgInfo() + '</div>' +
      '<b class="sg-l">التصميم</b><div class="pays seg mini">' + SIGN_TEMPLATES.map(function(x){ return '<button type="button" data-sgt="' + x[0] + '" aria-pressed="' + (sg.tpl === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>' +
      '<b class="sg-l">مقاس الورقة</b><div class="pays seg mini">' + [["a4","A4 (ورقة كاملة)"],["a5","A5 (نصف ورقة)"]].map(function(x){ return '<button type="button" data-sgs="' + x[0] + '" aria-pressed="' + (sg.paper === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>' +
      '<div class="actions"><button class="btn btn-brand" type="button" id="sgPrint">طباعة</button></div>' +
      '<p class="hint">في نافذة الطباعة: اختر الطابعة، واضبط «الهوامش: بدون» وفعّل «خلفية الرسومات» لتظهر الألوان.</p></div>' +
      '<div class="sign-prev" aria-label="معاينة الورقة"><b>معاينة التصميم المختار</b><div class="sg-scale ' + sg.paper + '">' + signHTML(sg) + '</div></div></div><div class="card"><h2>قارن التصاميم</h2><p class="hint">اضغط على أي نموذج لتطبيقه. تستخدم جميع النماذج بيانات المنتج نفسها.</p><div class="sign-gallery">' + signGalleryHTML() + '</div></div>';
    $("sgQ").addEventListener("input", function(){ sg.q = this.value; var pos = this.selectionStart; renderSign(); var n = $("sgQ"); n.focus(); try { n.setSelectionRange(pos, pos); } catch(e){} });
    Array.prototype.forEach.call(box.querySelectorAll("[data-sg]"), function(inp){ inp.addEventListener("input", function(){ sg[this.dataset.sg] = this.value; if (this.dataset.sg === "name" && sg.pid && dById(sg.pid) && this.value !== dById(sg.pid).name) sg.pid = "";
      var pv = box.querySelector(".sg-scale"); if (pv) pv.innerHTML = signHTML(sg); var inf = $("sgInfo"); if (inf) inf.innerHTML = sgInfo(); var gallery=box.querySelector(".sign-gallery"); if(gallery) gallery.innerHTML=signGalleryHTML(); }); });
    $("sgFile").addEventListener("change", function(){ var f = this.files && this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function(){ var im = new Image(); im.onload = function(){ var mx = 1400, k = Math.min(1, mx / Math.max(im.width, im.height)), cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); sg.img = cv.toDataURL("image/jpeg", 0.9); renderSign(); }; im.src = r.result; }; r.readAsDataURL(f); });
    if ($("sgNoImg")) $("sgNoImg").addEventListener("click", function(){ sg.img = ""; renderSign(); });
    $("sgPrint").addEventListener("click", printSign);
  }
  function sgInfo(){
    var p = sg.pid && dById(sg.pid), c = p ? costOf(p.id) : null, pr = Number(sg.price) || 0, marg = c != null && pr > 0 ? Math.round((pr - c) / pr * 100) : null;
    return (marg != null ? '<p class="sg-marg ' + (marg < 0 ? 'bad' : marg < 10 ? 'mid' : 'good') + '">' + (marg < 0 ? 'تنبيه: هذا السعر أقل من سعر الشراء (' + num(c) + ' ريال)، ما يعني خسارة في كل حبة.' : 'ربحك بهذا السعر ' + num(Math.round((pr - c) * 100) / 100) + ' ريال في الحبة (' + marg + '٪).') + '</p>' : '') +
      (p && pr && pr !== Number(p.price) ? '<p class="hint">سعر المنتج في الموقع ' + num(p.price) + ' ريال. لا تغيّر الورقة سعر الموقع؛ وإذا أردت تعديله في الموقع أيضًا، فعدّله من «المنتجات».</p>' : '');
  }
  function printSign(){
    if (!sg.name.trim() || !(Number(sg.price) > 0) || !Number.isFinite(Number(sg.price))) { sToast("أدخل اسم المنتج وسعر عرض صحيحًا قبل الطباعة"); return; }
    var win = window.open("", "_blank"); if (!win) return;
    var css = SIGN_CSS.replace("size:A4 portrait", sg.paper === "a5" ? "size:A5 portrait" : "size:A4 portrait");
    win.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(sg.name || "عرض") + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;500;600;700&display=swap"><style>' + css + '</style></head><body>' + signHTML(sg) +
      '<script>(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function(){ var ims = Array.prototype.slice.call(document.images); return Promise.all(ims.map(function(i){ return i.complete ? 0 : new Promise(function(r){ i.onload = i.onerror = r; }); })); }).then(function(){ setTimeout(function(){ print(); }, 250); });<\/script></body></html>');
    win.document.close();
  }
  document.addEventListener("click", function(e){
    if (mode !== "admin" || !draft) return;
    var t;
    if ((t = e.target.closest("[data-sgp]"))) { var p = dById(t.dataset.sgp); if (!p) return; sg.pid = p.id; sg.name = p.name; sg.unit = p.unit || "";
      var onS = p.old && p.old > p.price; sg.price = String(p.price); sg.old = onS ? String(p.old) : ""; sg.img = isPath(p.img) ? p.img : isPhoto(p.img) && draft.imgs[p.img] ? draft.imgs[p.img] : ""; sg.q = ""; renderSign(); return; }
    if ((t = e.target.closest("[data-sgt]"))) { sg.tpl = t.dataset.sgt; renderSign(); return; }
    if ((t = e.target.closest("[data-sgs]"))) { sg.paper = t.dataset.sgs; renderSign(); return; }
  });

  /* ---------- الزوار والتحويل (١٧ نوفمبر ٢٠٢٦): من عدّاد /hit الدقيق. زائر = جهاز مختلف، وأجهزة الموظفين مستثناة ---------- */
  var visDays = 7, visData = null;
  var VIS_SRC = { "": "مباشر (أدخل الرابط أو من المفضلة)", qr: "ملصق QR", bag: "ورقة الكيس", google: "جوجل", bing: "بينج", instagram: "إنستغرام", facebook: "فيسبوك", tiktok: "تيك توك", snapchat: "سناب شات", x: "إكس (تويتر)", whatsapp: "واتساب", wa: "واتساب", "wa-group": "مجموعة واتساب الحي", push: "إشعار من المتجر", track: "رابط تتبع الطلب", "home-icon": "أيقونة على شاشة الجوال" };
  var VIS_LINKS = [["qr", "ملصق QR عند الصندوق"], ["bag", "ورقة داخل الكيس"], ["wa-group", "مجموعة واتساب الحي"], ["instagram", "إنستغرام"], ["snapchat", "سناب شات"]];
  function visPct(a, b){ return b ? Math.round(a / b * 1000) / 10 : 0; }
  function visBar(v, max, label, sub){ var w = max ? Math.max(2, Math.round(v / max * 100)) : 0; return '<div class="vis-bar"><span class="l">' + label + '</span><span class="t"><i style="width:' + w + '%"></i></span><b>' + num(v) + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; }
  // أوقات الطلبات (١٧ نوفمبر ٢٠٢٦، طلب المالك): كل طلب كم أخذ عند المجهز لين صار جاهز، وكم أخذ لين المندوب استلمه وطلع، وكم أخذ التوصيل
  var otDays = 1;
  function otDur(ms){ if (ms == null || !isFinite(ms) || ms < 0) return '—'; var m = Math.round(ms / 60000); if (m < 1) return 'أقل من دقيقة'; return m < 60 ? num(m) + ' د' : num(Math.floor(m / 60)) + ' س' + (m % 60 ? ' ' + num(m % 60) + ' د' : ''); }
  function otPhases(o, now){
    var end = function(t){ return t || null; };
    var prep = o.ready ? o.ready - o.created : null;
    var pickFrom = o.ready || o.created, pick = o.onway ? o.onway - pickFrom : null;
    var deliv = o.onway && o.delivered ? o.delivered - o.onway : null, total = o.delivered ? o.delivered - o.created : null;
    var live = o.status !== "delivered" ? (o.onway ? ['deliv', now - o.onway] : o.ready ? ['pick', now - o.ready] : ['prep', now - o.created]) : null;
    return { prep: prep, pick: pick, deliv: deliv, total: total, noPrep: !o.ready && !!o.onway, live: live };
  }
  // «رسالة جماعية» (المالك ١٩ نوفمبر ٢٠٢٦): يلصق الأرقام ويكتب الرسالة، وكل ضغطة تفتح واتساب للرقم التالي والرسالة جاهزة.
  // بدون خادم ولا خدمة مدفوعة: واتساب ما يسمح بإرسال تلقائي مجاني، فالإرسال ضغطة لكل رقم. الأرقام تنحفظ في جهاز المالك بس.
  var BK = "ohod-bulk";
  function bulkGet(){ try { return JSON.parse(localStorage.getItem(BK) || "{}"); } catch(e){ return {}; } }
  function bulkSet(o){ try { localStorage.setItem(BK, JSON.stringify(o)); } catch(e){} }
  function bulkNums(t){
    t = String(t || "").replace(/[٠-٩]/g, function(c){ return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/[۰-۹]/g, function(c){ return "۰۱۲۳۴۵۶۷۸۹".indexOf(c); });
    var out = [], seen = {};
    (t.match(/\+?\d[\d \t\-() ]{7,}\d/g) || []).forEach(function(r){
      var d = r.replace(/\D/g, "");
      if (/^00/.test(d)) d = d.slice(2);
      if (/^05\d{8}$/.test(d)) d = "966" + d.slice(1); else if (/^5\d{8}$/.test(d)) d = "966" + d;
      if (!/^\d{10,15}$/.test(d) || seen[d]) return; seen[d] = 1; out.push(d); });
    return out;
  }
  function bulkShow(d){ return /^9665\d{8}$/.test(d) ? "0" + d.slice(3) : "+" + d; }
  function renderBulk(){
    var box = $("aBulk"); if (!box) return;
    if (!$("bkCss")) { var st = document.createElement("style"); st.id = "bkCss"; st.textContent = [
      ".bk{display:grid;gap:12px}.bk textarea{width:100%;min-height:120px;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;font-size:15px;resize:vertical;box-sizing:border-box}",
      ".bk-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bk-prog{height:10px;border-radius:9px;background:#EEF0F3;overflow:hidden}.bk-prog i{display:block;height:100%;background:#0E8A6A;border-radius:9px}",
      ".bk-list{display:grid;gap:6px;max-height:420px;overflow:auto}.bk-row{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:#F7F8FA;font-variant-numeric:tabular-nums}.bk-row b{flex:1;direction:ltr;text-align:end}.bk-row.done{opacity:.55}.bk-row.done b::before{content:'✓ ';color:#0E8A6A}",
      ".bk-big{min-height:52px;font-size:17px}"].join(""); document.head.appendChild(st); }
    var o = bulkGet(), sent = o.sent || {}, nums = bulkNums(o.nums || ""), left = nums.filter(function(n){ return !sent[n]; });
    if (o.msg == null) o.msg = "السلام عليكم 🌿\nمعك *متاجر أحد – حي الرمال*\n\nنزل تطبيقنا رسمياً 🎉 واطلب منه أسهل وأسرع من الاتصال، والدفع عند الاستلام.\n\n📲 آيفون: https://apps.apple.com/sa/app/id6833559955\n🌐 أندرويد وأي جوال: https://1097mbnalll-ui.github.io/Super/\n\nوحنا في الافتتاح التجريبي، أي ملاحظة ردّ علينا هنا 🤍";
    var done = nums.length - left.length, pct = nums.length ? Math.round(done * 100 / nums.length) : 0;
    box.innerHTML = '<div class="card bk"><h3 style="margin:0">رسالة جماعية عبر واتساب</h3>' +
      '<p class="hint" style="margin:0">١) اكتب الرسالة. ٢) ألصق الأرقام (من جهات الاتصال أو أي قائمة، بأي صيغة: ٠٥… أو ٩٦٦… أو أرقام عربية). ٣) اضغط «أرسل إلى التالي»: سيفتح واتساب والرسالة جاهزة، اضغط إرسال ثم عد إلى هنا للرقم التالي.</p>' +
      '<label><b>الرسالة</b><textarea id="bkMsg">' + esc(o.msg) + '</textarea></label>' +
      '<label><b>الأرقام</b><textarea id="bkNums" placeholder="0551234567&#10;0509876543&#10;...">' + esc(o.nums || "") + '</textarea></label>' +
      '<div class="bk-bar"><b>' + nums.length + ' رقم</b><span class="hint">أرسلت ' + done + ' · المتبقي ' + left.length + '</span></div>' +
      (nums.length ? '<div class="bk-prog"><i style="width:' + pct + '%"></i></div>' : '') +
      '<div class="bk-bar">' + (left.length ? '<button class="btn btn-teal bk-big" type="button" data-bknext>أرسل إلى التالي (' + esc(bulkShow(left[0])) + ')</button>' : nums.length ? '<b style="color:#0E8A6A">✓ تم الإرسال للجميع</b>' : '') +
      (done ? '<button class="btn btn-soft sm" type="button" data-bkreset>ابدأ من جديد</button>' : '') + (nums.length ? '<button class="btn btn-soft sm" type="button" data-bkclear>مسح الأرقام</button>' : '') + '</div>' +
      (nums.length ? '<div class="bk-list">' + nums.map(function(n){ return '<div class="bk-row' + (sent[n] ? ' done' : '') + '"><b>' + esc(bulkShow(n)) + '</b><button class="btn btn-soft sm" type="button" data-bkone="' + n + '">' + (sent[n] ? 'أرسل مرة أخرى' : 'واتساب') + '</button></div>'; }).join("") + '</div>' : '') +
      '<p class="hint" style="margin:0">تُحفظ الأرقام على هذا الجهاز فقط. ولا يسمح واتساب بالإرسال التلقائي للجميع بضغطة واحدة إلا عبر خدمة مدفوعة، لذلك يُرسل كل رقم بضغطة مستقلة.</p></div>';
    var save = function(){ var x = bulkGet(); x.msg = $("bkMsg").value; x.nums = $("bkNums").value; bulkSet(x); };
    $("bkMsg").oninput = save;
    $("bkNums").onchange = function(){ save(); setTimeout(renderBulk, 0); };
    var send = function(n){ save(); var x = bulkGet(); x.sent = x.sent || {}; x.sent[n] = Date.now(); bulkSet(x);
      window.open("https://wa.me/" + n + "?text=" + encodeURIComponent(x.msg || ""), "_blank", "noopener"); renderBulk(); };
    box.onclick = function(e){ var t = e.target.closest("button"); if (!t) return;
      if (t.hasAttribute("data-bknext")) { var l = bulkNums($("bkNums").value).filter(function(n){ return !(bulkGet().sent || {})[n]; }); if (l[0]) send(l[0]); }
      else if (t.dataset.bkone) send(t.dataset.bkone);
      else if (t.hasAttribute("data-bkreset")) { if (confirm("هل تريد البدء من أول رقم مجددًا؟")) { var x = bulkGet(); x.sent = {}; bulkSet(x); renderBulk(); } }
      else if (t.hasAttribute("data-bkclear")) { if (confirm("هل تريد مسح جميع الأرقام؟")) { var y = bulkGet(); y.nums = ""; y.sent = {}; bulkSet(y); renderBulk(); } } };
  }
  /* ---------- أداء الميزات (٢٤ ديسمبر ٢٠٢٦، طلب المالك): كل ميزة جديدة: مين شافها، مين استخدمها، وكم طلب جابت ----------
     ميزة جديدة = سطر هنا + معرّفها في FEAT_IDS بالخادم وFT_SEL في index.html */
  var ftDays = 30, FT_MIN = 30;
  var FT_LIST = [
    { id: "house", t: "قائمة مشترياتي", d: "22 ديسمبر", at: "2026-12-22", s: ["شاهدوها", "فتحوها", "أضافوا فيها منتجًا", "أضافوها إلى السلة"], fix: "جرّب رفعها إلى الأعلى في «ترتيب الصفحة الرئيسية»." },
    { id: "gift", t: "اطلب لبيتك", d: "22 ديسمبر", at: "2026-12-22", s: ["شاهدوها", "فتحوها", "أدخلوا المستلم", "أرسلوا الطلب"], fix: "جرّب إرسال إشعار وقت الدوام: «هل أنت خارج المنزل؟ اطلب لبيتك»." },
    { id: "cook", t: "وصفات أحد", d: "24 ديسمبر", at: "2026-12-24", s: ["شاهدوها", "فتحوا وصفة", "عدّلوا المقادير", "أضافوها إلى السلة"], fix: "" },
    { id: "family", t: "سلة العائلة", d: "تحت التجربة", trial: "family", s: ["شاهدوها", "بدؤوها", "أرسلوا الرابط", "طلبوا من خلالها"], fix: "" },
    { id: "again", t: "طلباتك المعتادة / الأكثر طلبًا", d: "14 نوفمبر", s: ["شاهدوه", "ضغطوا عليه", "", "أضافوا منه"], fix: "" },
    { id: "due", t: "يمكن خلص عندك؟", d: "14 نوفمبر", s: ["شاهدوه", "ضغطوا عليه", "", "أضافوا منه"], fix: "" },
    { id: "moment", t: "شريط وقت اليوم (فطور، غداء، سهرة)", d: "14 نوفمبر", s: ["شاهدوه", "ضغطوا عليه", "", "أضافوا منه"], fix: "" },
    { id: "season", t: "شريط الموسم (مشتريات الشهر، رمضان)", d: "14 نوفمبر", s: ["شاهدوه", "ضغطوا عليه", "", "أضافوا منه"], fix: "" },
    { id: "myoffers", t: "عروض على أغراضك", d: "14 نوفمبر", s: ["شاهدوه", "ضغطوا عليه", "", "أضافوا منه"], fix: "" }
  ];
  function ftP(v){ return num(Math.round(v)); }
  function ftVerdict(x, f){
    var a = f.steps[0], b = f.steps[1], c = f.steps[3];
    if (x.trial && (S.labs || []).some(function(l){ return l && l.id === x.trial; })) return ["wait", "تحت التجربة", "لم تُنشر للزبائن، لذا لا توجد لها أرقام."];
    if (!a) return ["wait", "لا توجد أرقام", "لم يشاهدها أحد منذ بدء القياس، أو أنها لا تظهر إلا لبعض الزبائن."];
    if (a < FT_MIN) return ["wait", "من المبكر الحكم", "شاهدها " + num(a) + " فقط. نُصدر الحكم بعد أن يشاهدها " + num(FT_MIN) + " على الأقل."];
    if (b / a < 0.05) return ["bad", "لا ينتبه لها أحد", "من كل 100 شاهدوها فتحها " + ftP(visPct(b, a)) + ". المشكلة في موقعها أو اسمها. " + x.fix];
    if (c / Math.max(1, b) < 0.25) return ["mid", "يفتحونها ويتركونها", "فتحها " + num(b) + " وأكملها " + num(c) + ". العنوان جذاب، لكن المحتوى الداخلي لم يقنعهم."];
    if (!f.orders) return ["mid", "تُستخدم دون طلبات", "أكملها " + num(c) + " ولم يطلب أحد بعدها خلال 24 ساعة."];
    return ["good", "فعّالة", "أكملها " + num(c) + "، وجاء بعدها " + num(f.orders) + " طلب."];
  }
  function ftBars(st, names){ var m = st[0] || 1; return '<div class="ft-f">' + names.map(function(n, i){ return n ? '<div><span>' + n + '</span><i><u style="width:' + (st[i] ? Math.max(3, Math.round(st[i] / m * 100)) : 0) + '%"></u></i><b>' + num(st[i]) + '</b></div>' : ''; }).join("") + '</div>'; }
  // من وين جات الأرقام: التطبيق لحاله والموقع لحاله
  function ftAppLine(f, names){ var a = f.stepsApp; if (!a || !a[0]) return '<p class="ft-p s">جميع هذه الأرقام من الموقع. وسيُحتسب التطبيق هنا تلقائيًا عند إطلاق نسخته الجديدة.</p>';
    return '<table class="ft-t"><thead><tr><th></th><th class="n">التطبيق</th><th class="n">الموقع</th></tr></thead><tbody>' + names.map(function(n, i){ return n ? '<tr><td>' + n + '</td><td class="n">' + num(a[i]) + '</td><td class="n">' + num(f.steps[i] - a[i]) + '</td></tr>' : ''; }).join("") + '<tr><td>طلب بعدها</td><td class="n">' + num(f.app) + '</td><td class="n">' + num(f.orders - f.app) + '</td></tr></tbody></table>'; }
  function ftDyn(F){
    var K = (S.cook || []).map(function(d){ return [d.name, F["k_" + d.id]]; }).filter(function(x){ return x[1]; }).sort(function(a, b){ return b[1].steps[1] - a[1].steps[1]; });
    var X = ((S.svc && S.svc.items) || []).filter(function(x){ return /^x_/.test(x.id); }).map(function(x){ return [x.t, F[x.id]]; }).filter(function(x){ return x[1]; });
    var tb = function(t, hint, cols, rows){ return '<div class="card"><h2>' + t + '</h2><p class="hint">' + hint + '</p><table class="ft-t"><thead><tr><th></th>' + cols.map(function(c){ return '<th class="n">' + c + '</th>'; }).join("") + '</tr></thead><tbody>' + rows + '</tbody></table></div>'; };
    return (K.length ? tb("كل وصفة على حدة", "عدد الأجهزة التي فتحتها، وعدد من أضاف مقاديرها إلى السلة، وعدد الطلبات التي تلتها.", ["فتحوها", "أضافوها", "طلبات", "من التطبيق"], K.map(function(x){ var f = x[1]; return '<tr><td>' + esc(x[0]) + '</td><td class="n">' + num(f.steps[1]) + '</td><td class="n">' + num(f.steps[3]) + '</td><td class="n">' + num(f.orders) + '</td><td class="n">' + num((f.stepsApp || [])[1] || 0) + '</td></tr>'; }).join("")) : '') +
      (X.length ? tb("إضافاتك", "المربعات التي أضفتها من «الوصفات والميزات».", ["شاهدوها", "فتحوها", "طلبات", "من التطبيق"], X.map(function(x){ var f = x[1]; return '<tr><td>' + esc(x[0]) + '</td><td class="n">' + num(f.steps[0]) + '</td><td class="n">' + num(f.steps[1]) + '</td><td class="n">' + num(f.orders) + '</td><td class="n">' + num((f.stepsApp || [])[1] || 0) + '</td></tr>'; }).join("")) : ''); }
  function ftCard(x, f){
    var v = ftVerdict(x, f), cmp = f.usedN >= 10 && f.skipN >= 10, days = f.daily.slice(-14), mx = Math.max.apply(null, days.map(function(d){ return d.seen; }).concat([1]));
    return '<details class="ft-c"><summary><span class="ft-n"><b>' + x.t + '</b><small>' + x.d + ' · ' + ((f.stepsApp || [])[0] ? 'الموقع والتطبيق' : 'الموقع فقط') + '</small></span><span class="ft-v ' + v[0] + '">' + v[1] + '</span><span class="ft-q">' + v[2] + '</span></summary>' +
      (f.steps[0] ? ftBars(f.steps, x.s) + ftAppLine(f, x.s) + '<div class="ft-k"><div><b>' + num(f.orders) + '</b><span>طلب بعدها</span></div><div><b>' + mny(f.sales) + '</b><span>ر.س مبيعاتها</span></div><div><b>' + num(f.again) + '</b><span>عادوا إليها في يوم آخر</span></div></div>' +
        '<p class="ft-p">' + (cmp ? 'من استخدموها طلب منهم <b>' + ftP(visPct(f.usedBuy, f.usedN)) + '٪</b>، ومن شاهدوها وتركوها <b>' + ftP(visPct(f.skipBuy, f.skipN)) + '٪</b>. يمثل الفرق مؤشرًا وليس دليلًا قاطعًا؛ لأن الزبون الجاد يستخدم الميزات أكثر بطبيعته.' : 'تظهر المقارنة بين من استخدمها ومن تركها عندما يبلغ عدد المستخدمين في كل جهة 10 أشخاص.') + '</p>' +
        '<div class="ft-d" role="img" aria-label="آخر ' + days.length + ' يوم">' + days.map(function(d){ return '<div><i style="height:' + Math.round(d.seen / mx * 54 + 2) + 'px"><u style="height:' + Math.round(d.used / Math.max(1, d.seen) * 100) + '%"></u></i><small>' + Number(d.day.slice(8)) + '</small></div>'; }).join("") + '</div><p class="ft-p s">يمثل كل عمود يومًا: اللون الفاتح لمن شاهدوها، والداكن لمن استخدموها.</p>'
        : '') + '</details>';
  }
  function ftSrv(t, d, where, big, unit, txt, more){ return '<details class="ft-c"><summary><span class="ft-n"><b>' + t + '</b><small>' + d + ' · ' + where + '</small></span><span class="ft-b"><b>' + big + '</b> ' + unit + '</span><span class="ft-q">' + txt + '</span></summary>' + more + '</details>'; }
  function renderFeats(){
    var box = $("aFeats"); if (!box) return;
    if (!$("ftCss")) { var st = document.createElement("style"); st.id = "ftCss"; st.textContent = [
      "#aFeats .card>h2{margin:0 0 4px}.ft-chips{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 6px}.ft-chips button{min-height:40px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font:inherit;font-weight:700;font-size:13.5px;padding:0 16px;cursor:pointer}.ft-chips button[aria-pressed=true]{background:#17212B;color:#fff;border-color:#17212B}",
      ".ft-i{list-style:none;margin:8px 0 0;padding:0}.ft-i li{display:grid;gap:4px;padding:14px 0;border-top:1px solid var(--line)}.ft-i li:first-child{border-top:0}.ft-i b{font-size:15.5px;line-height:1.5}.ft-i p{margin:0;color:#4A5560;font-size:14px;line-height:1.7}.ft-i .linkbtn{justify-self:start;min-height:36px;font-weight:700}",
      ".ft-c{border-top:1px solid var(--line)}.ft-c:first-of-type{border-top:0}.ft-c summary{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:14px 0;cursor:pointer;list-style:none}.ft-c summary::-webkit-details-marker{display:none}.ft-c summary:focus-visible{outline:2px solid #0E8A6A;outline-offset:2px}",
      ".ft-n{display:grid;min-width:0}.ft-n b{font-size:16px}.ft-n small{color:#66707C;font-size:12.5px}.ft-q{grid-column:1/-1;font-size:14px;color:#4A5560;line-height:1.65}.ft-v{font-size:13px;font-weight:700;border-radius:999px;padding:5px 12px;white-space:nowrap}.ft-v.good{background:#DDF1EA;color:#0A5E49}.ft-v.mid{background:#FFEBCF;color:#7A4300}.ft-v.bad{background:#FBE0DD;color:#8F1D14}.ft-v.wait{background:#ECEEF1;color:#48525D}",
      ".ft-b{font-size:13px;color:#4A5560;white-space:nowrap}.ft-b b{font-size:23px;color:#17212B;font-variant-numeric:tabular-nums}",
      ".ft-f{display:grid;gap:8px;padding:4px 0 12px}.ft-f div{display:grid;grid-template-columns:118px minmax(0,1fr) 40px;gap:10px;align-items:center;font-size:13.5px}.ft-f i{height:14px;background:#EEF0F3;border-radius:7px;overflow:hidden;display:block}.ft-f u{display:block;height:100%;background:#0E8A6A;border-radius:7px}.ft-f b{text-align:end;font-variant-numeric:tabular-nums}",
      ".ft-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ft-k div{background:#F4F5F7;border-radius:12px;padding:10px;display:grid}.ft-k b{font-size:20px;font-variant-numeric:tabular-nums}.ft-k span{font-size:12.5px;color:#4A5560}.ft-p{font-size:14px;line-height:1.7;margin:12px 0}.ft-p.s{font-size:12.5px;color:#66707C;margin-top:4px}",
      ".ft-d{display:flex;gap:4px;align-items:flex-end}.ft-d div{flex:1;max-width:34px;display:grid;justify-items:center;gap:3px}.ft-d i{width:100%;background:#CFE9E0;border-radius:4px 4px 0 0;display:flex;align-items:flex-end;overflow:hidden}.ft-d u{display:block;width:100%;background:#0E8A6A}.ft-d small{font-size:11px;color:#66707C}",
      ".ft-t{width:100%;border-collapse:collapse;font-size:13.5px}.ft-t td,.ft-t th{padding:9px 4px;border-top:1px solid var(--line);text-align:start;vertical-align:top}.ft-t th{border:0;font-size:12.5px;color:#66707C}.ft-t .n{text-align:end;font-variant-numeric:tabular-nums;white-space:nowrap}.ft-t small{display:block;color:#66707C}",
      "@media(max-width:520px){.ft-f div{grid-template-columns:100px minmax(0,1fr) 34px;gap:8px}}"
    ].join("\n"); document.head.appendChild(st); }
    box.innerHTML = '<div class="card"><p class="status">جارٍ التحميل…</p></div>';
    api("/admin/features", { pin: adminPin, days: ftDays }).then(function(j){
      if (!$("aFeats")) return;
      if (!j.ok) { box.innerHTML = '<div class="card"><p class="status err">' + (j.code === "not_found" ? "تتطلب هذه الشاشة تحديث الخادم." : opError(j)) + '</p></div>'; return; }
      var R = j.srv, A = j.all, site = A.orders - A.app, appP = Math.round(visPct(A.app, A.orders)), day = function(t){ return new Date(t).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", timeZone: "Asia/Riyadh" }); };
      var ins = [], say = function(t, p, tab, lbl){ ins.push('<li><b>' + t + '</b><p>' + p + '</p>' + (tab ? '<button type="button" class="linkbtn" data-atab="' + tab + '">' + lbl + '</button>' : '') + '</li>'); };
      if (A.orders >= 10 && appP >= 50) say(num(appP) + "٪ من طلباتك عبر تطبيق آيفون", "وميزتا «قائمة مشترياتي» و«اطلب لبيتك» في الموقع فقط، ما يعني أنها لم تصل إلا لأصحاب " + num(site) + " طلب من " + num(A.orders) + ".");
      var ed = (R.cancel.why.filter(function(w){ return w[0] === "أبي أعدّل الطلب"; })[0] || [0, 0])[1], mis = (R.cancel.why.filter(function(w){ return w[0] === "طلبته بالغلط"; })[0] || [0, 0])[1], late = (R.cancel.why.filter(function(w){ return w[0] === "تأخر"; })[0] || [0, 0])[1];
      if (R.cancel.n >= 5 && late) say(num(late) + " طلب أُلغي بسبب التأخير", "من " + num(R.cancel.n) + " إلغاء من الزبائن. راجع المرحلة التي يتوقف عندها الطلب في المتجر.", "otimes", "افتح أوقات الطلبات");
      if (ed >= 3) say(num(ed) + " ألغوا لأنهم يرغبون في تعديل الطلب", "لا يتوفر لديهم زر تعديل، فيلغون الطلب ويعيدون الطلب من جديد. ومن جميع الإلغاءات عاد للطلب خلال 3 ساعات " + num(R.cancel.back) + ".");
      if (R.remind.n >= 20) say("تذكير السلة أعاد " + num(R.remind.got) + " من " + num(R.remind.n), visPct(R.remind.got, R.remind.n) < 10 ? "النسبة ضعيفة. التذكير وحده لا يكفي، وقد يحتاج إلى سبب يدفعهم للعودة." : "نسبة جيدة، أبقِه قيد التشغيل.");
      var sTot = R.subs.yes + R.subs.no + R.subs.gone;
      if (sTot >= 10 && R.subs.gone / sTot > 0.3) say(num(R.subs.gone) + " من " + num(sTot) + " بديل سُحب قبل رد الزبون", "لم يرَ الزبون السؤال، أو لم ينتظر المندوب. ومن الذين ردوا وافق منهم " + num(R.subs.yes) + " ورفض " + num(R.subs.no) + ".");
      var P = R.push.list, pg = P.reduce(function(a, p){ return a + p.got; }, 0), pu = Math.round(P.reduce(function(a, p){ return a + p.usual; }, 0) * 10) / 10;
      var weak = P.length >= 5 && pg <= pu;
      if (weak) say("الإشعارات لم تزد الطلبات", "بعد " + num(P.length) + " إشعار ورد " + num(pg) + " طلب، والمعتاد في الساعات نفسها " + ftP(pu) + ". الرسالة العامة للجميع لا تحقق استجابة؛ جرّب شريحة محددة بعرض واضح.", "orders", "افتح إشعارات الزبائن");
      if (!j.on.sched) say("الإشعارات اليومية جاهزة ومتوقفة", num(R.push.subs) + " جهاز مشترك. " + (weak ? "عدّل نوع الرسائل قبل تشغيلها." : "لا يرسل الجدول حتى تقوم بتشغيله."), "orders", "افتح جدول الإشعارات");
      box.innerHTML = '<div class="card"><h2>أداء الميزات</h2><p class="hint">كل ميزة أضفناها: من شاهدها، ومن استخدمها، وكم طلبًا حققت. اضغط على أي ميزة لعرض تفاصيلها.</p>' +
        '<div class="ft-chips" role="group" aria-label="المدة">' + [[7, "7 أيام"], [30, "30 يومًا"], [90, "3 أشهر"]].map(function(x){ return '<button type="button" data-ftd="' + x[0] + '" aria-pressed="' + (ftDays === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>' +
        '<p class="hint">' + num(A.orders) + ' طلب خلال هذه المدة: ' + num(A.app) + ' من التطبيق و' + num(site) + ' من الموقع. أجهزة الموظفين مستثناة.</p></div>' +
        (ins.length ? '<div class="card"><h2>ماذا تقول الأرقام</h2><ul class="ft-i">' + ins.join("") + '</ul></div>' : '') +
        '<div class="card"><h2>ميزات الصفحة</h2><p class="hint">' + (j.since ? "بدأ القياس في " + day(j.since) + ". وما سبق ذلك لم يُحتسب." : "يبدأ القياس مع أول زبون يفتح الموقع بعد التحديث.") + '</p>' + FT_LIST.map(function(x){ return ftCard(x, j.feats[x.id]); }).join("") + '</div>' + ftDyn(j.feats) +
        '<div class="card"><h2>ميزات الطلب</h2><p class="hint">أرقام مؤكدة من الطلبات نفسها، في التطبيق والموقع.</p>' +
          ftSrv("ما لقيت غرضك؟", "يكتب الزبون ما يريده", "التطبيق والموقع", num(R.free.orders), "طلب", mny(R.free.sales) + " ر.س مبيعات الطلبات التي تحتوي على منتج مكتوب.", '<p class="ft-p">من التطبيق ' + num(R.free.app) + '، ومن الموقع ' + num(R.free.orders - R.free.app) + '، وأُلغي ' + num(R.free.canceled) + '. ما يكتبونه مؤشر على المنتجات الناقصة لديك.</p>') +
          ftSrv("نسيت شي؟", "إضافة بعد إرسال الطلب", "التطبيق والموقع", num(R.add.orders), "طلب", "من كل 100 طلب أُضيف على " + ftP(visPct(R.add.orders, A.orders)) + ".", '<p class="ft-p">إجمالي الطلبات التي أُضيف عليها ' + mny(R.add.sales) + ' ر.س (قيمة الطلب كاملًا، وليس الإضافة وحدها).</p>') +
          ftSrv("البديل بموافقة الزبون", "يقترح المندوب ويرد الزبون", "التطبيق والموقع", num(R.subs.yes), "وافقوا", "رفض " + num(R.subs.no) + "، وسُحب " + num(R.subs.gone) + " دون رد.", ftBars([sTot, R.subs.yes + R.subs.no, R.subs.yes, 0], ["اقتراح", "رد الزبون", "وافق", ""])) +
          ftSrv("تقييم الطلب", "نجوم بعد التوصيل", "التطبيق والموقع", num(R.rate.n), "تقييم", "قيّم " + ftP(visPct(R.rate.n, j.delivered)) + "٪ من الطلبات الموصّلة. المتوسط " + R.rate.avg.toFixed(1) + " من 5.", '<p class="ft-p">' + num(R.rate.low) + ' تقييم بنجمتين أو أقل. <button type="button" class="linkbtn" data-atab="rates">افتح التقييمات</button></p>') +
          ftSrv("اقتراحات الزبائن", "يكتبون لك مباشرة", "التطبيق والموقع", num(R.sugg), "اقتراح", "يتوفر لكل اقتراح رد جاهز في «التقييمات والاقتراحات».", '') +
          ftSrv("تذكير السلة", "إشعار لمن ترك سلته", R.remind.on ? "نشط" : "متوقف", num(R.remind.got), "طلبوا", "من " + num(R.remind.n) + " جهاز وصله تذكير، خلال 24 ساعة.", '<p class="ft-p">يُحتسب آخر تذكير لكل جهاز.</p>') +
          ftSrv("إلغاء الطلب من قِبل الزبون", "دون الحاجة إلى الاتصال", "التطبيق والموقع", num(R.cancel.n), "إلغاء", num(R.cancel.app) + " من التطبيق. وبعد الإلغاء عاد للطلب خلال 3 ساعات " + num(R.cancel.back) + ".", ftBars([R.cancel.n].concat(R.cancel.why.slice(0, 5).map(function(w){ return w[1]; })), ["الكل"].concat(R.cancel.why.slice(0, 5).map(function(w){ return esc(w[0]); })))) +
          ftSrv("تعديل المجهّز للطلب", "السعر أو الكمية بسبب", "شاشة المجهّز", num(R.prepEdit), "طلب", "يُحفظ كل تعديل مع سببه داخل الطلب.", '') + '</div>' +
        '<div class="card"><h2>الإشعارات: هل تجلب طلبات؟</h2>' + (P.length ? '<p class="hint">بعد ' + num(P.length) + ' إشعار ورد ' + num(pg) + ' طلب خلال 3 ساعات، والمعتاد في الساعات نفسها ' + ftP(pu) + '.' + (P.length < 10 ? ' العدد قليل، فاعتبره مؤشرًا فقط.' : '') + '</p><table class="ft-t"><thead><tr><th>الإشعار</th><th class="n">طلبات</th><th class="n">المعتاد</th></tr></thead><tbody>' +
          P.slice(0, 12).map(function(p){ return '<tr><td>' + esc(p.body) + '<small>' + day(p.at) + ' · ' + num(p.sent) + ' جهاز' + (p.auto ? ' · تلقائي' : '') + '</small></td><td class="n"><b>' + num(p.got) + '</b></td><td class="n">' + (p.usual < 1 ? 'أقل من 1' : ftP(p.usual)) + '</td></tr>'; }).join("") + '</tbody></table>' : '<p class="hint">لا توجد إشعارات خلال هذه المدة.</p>') + '</div>' +
        '<div class="card"><h2>آلية الحساب</h2><p class="ft-p">«شاهدها» تعني أنها ظهرت أمامه على الشاشة، وليس مجرد فتح الموقع. و«طلب بعدها» تعني أنه أكمل استخدام الميزة وطلب خلال 24 ساعة، مع احتمال أنه كان سيطلب بدونها. والشخص الذي يستخدم جوالين يُحتسب كشخصين. ولا يرسل التطبيق بيانات استخدام ميزات الصفحة حتى الآن.</p></div>';
      box.querySelectorAll("[data-ftd]").forEach(function(b){ b.onclick = function(){ ftDays = Number(b.dataset.ftd); renderFeats(); }; });
    });
  }
  function renderOTimes(){
    var box = $("aOTimes"); if (!box) return;
    if (!$("otCss")) { var st = document.createElement("style"); st.id = "otCss"; st.textContent = [
      ".ot-chips{display:flex;gap:6px;flex-wrap:wrap}.ot-chips button{min-height:36px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font:inherit;font-weight:700;font-size:13px;padding:0 14px;cursor:pointer}.ot-chips button[aria-pressed=true]{background:#17212B;color:#fff;border-color:#17212B}",
      ".ot-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.ot-kpi{border-radius:14px;padding:12px;display:grid;gap:3px;background:#F4F5F7}.ot-kpi b{font-size:24px;font-variant-numeric:tabular-nums;line-height:1.2}.ot-kpi span{font-size:13px;font-weight:700}.ot-kpi small{font-size:12px;color:#66707C}",
      ".ot-kpi.k1{background:#FFF4E5}.ot-kpi.k2{background:#EAF2FF}.ot-kpi.k3{background:#E8F6F0}.ot-kpi.k4{background:#F1EEFB}",
      ".ot-wrap{overflow-x:auto}.ot-tbl{width:100%;border-collapse:collapse;font-size:13.5px;min-width:620px}.ot-tbl th,.ot-tbl td{padding:9px 6px;border-bottom:1px solid var(--line);text-align:start;white-space:nowrap}.ot-tbl td.n{font-variant-numeric:tabular-nums}",
      ".ot-live{color:#B5530A;font-weight:700}.ot-slow{color:#C0392B;font-weight:700}.ot-note{font-size:11.5px;color:#66707C;display:block}",
      ".ot-who{display:grid;gap:6px}.ot-who div{display:flex;justify-content:space-between;gap:10px;padding:8px 10px;background:#F4F5F7;border-radius:10px;font-size:13.5px}"].join("\n"); document.head.appendChild(st); }
    box.innerHTML = '<div class="card"><p class="status">جارٍ التحميل…</p></div>';
    api("/admin/order-times", { pin: adminPin, days: otDays }).then(function(j){
      if (!j.ok) { box.innerHTML = '<div class="card"><p class="status err">' + (j.code === "not_found" ? "تتطلب هذه الميزة تحديث الخادم." : opError(j)) + '</p></div>'; return; }
      var now = Date.now(), rows = j.orders.map(function(o){ return { o: o, t: otPhases(o, now) }; });
      var avg = function(k){ var l = rows.map(function(r){ return r.t[k]; }).filter(function(v){ return v != null; }); return l.length ? { v: l.reduce(function(a, b){ return a + b; }, 0) / l.length, n: l.length } : null; };
      var A = { prep: avg("prep"), pick: avg("pick"), deliv: avg("deliv"), total: avg("total") };
      var kpi = function(cls, a, t, sub){ return '<div class="ot-kpi ' + cls + '"><span>' + t + '</span><b>' + (a ? otDur(a.v) : '—') + '</b><small>' + (a ? 'متوسط ' + num(a.n) + ' طلب · ' : '') + sub + '</small></div>'; };
      // لكل مندوب ولكل مجهز
      var by = function(key, ph){ var m = {}; rows.forEach(function(r){ var k = r.o[key], v = r.t[ph]; if (!k || v == null) return; (m[k] = m[k] || []).push(v); });
        return Object.keys(m).map(function(k){ var l = m[k]; return '<div><b>' + esc(k) + '</b><span>' + otDur(l.reduce(function(a, b){ return a + b; }, 0) / l.length) + ' · ' + num(l.length) + ' طلب</span></div>'; }).join(""); };
      var drvPick = by("drv", "pick"), drvDel = by("drv", "deliv"), prepBy = by("prep", "prep");
      var slow = function(v, lim){ return v != null && v > lim * 60000 ? ' class="n ot-slow"' : ' class="n"'; };
      var cell = function(r, k, lim){ if (r.t.live && r.t.live[0] === k) return '<td class="n ot-live">جارٍ · ' + otDur(r.t.live[1]) + '</td>'; return '<td' + slow(r.t[k], lim) + '>' + otDur(r.t[k]) + (k === "pick" && r.t.noPrep ? '<span class="ot-note">من الطلب (بدون مجهّز)</span>' : '') + '</td>'; };
      var time = function(t){ var d = new Date(t + 3 * 36e5); return String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0"); };
      box.innerHTML = '<div class="card"><div class="sec-head" style="margin:0"><h2>أوقات الطلبات</h2><button class="btn btn-soft" type="button" id="otRe">تحديث</button></div>' +
        '<p class="hint">المدة التي استغرقها كل طلب لدى المجهّز حتى أصبح جاهزًا، ومدة استلام المندوب وخروجه، ومدة التوصيل حتى وصوله إلى الزبون. ولا تُحتسب الطلبات الملغية.</p>' +
        '<div class="ot-chips">' + [[1, "اليوم"], [7, "آخر ٧ أيام"], [30, "آخر ٣٠ يومًا"]].map(function(x){ return '<button type="button" data-otd="' + x[0] + '" aria-pressed="' + (otDays === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div></div>' +
        '<div class="card"><div class="ot-kpis">' + kpi("k1", A.prep, "١) التجهيز", "من وصول الطلب حتى يصبح جاهزًا") + kpi("k2", A.pick, "٢) استلام المندوب", "من الجاهزية حتى خروج المندوب به") + kpi("k3", A.deliv, "٣) التوصيل", "من الخروج حتى الوصول إلى الزبون") + kpi("k4", A.total, "الطلب كاملًا", "من تقديم الطلب حتى وصوله") + '</div></div>' +
        (prepBy || drvPick || drvDel ? '<div class="card"><h2>لكل موظف</h2><div class="ot-who">' + (prepBy ? '<h3 style="margin:4px 0">التجهيز</h3>' + prepBy : '') + (drvPick ? '<h3 style="margin:4px 0">استلام المندوب</h3>' + drvPick : '') + (drvDel ? '<h3 style="margin:4px 0">التوصيل</h3>' + drvDel : '') + '</div></div>' : '') +
        '<div class="card"><h2>كل طلب (' + num(rows.length) + ')</h2>' + (rows.length ? '<p class="hint">بالأحمر: تجهيز يتجاوز ١٥ دقيقة، استلام يتجاوز ١٠ دقائق، توصيل يتجاوز ٣٠ دقيقة. وبالبرتقالي: الطلب ما زال في هذه المرحلة.</p><div class="ot-wrap"><table class="ot-tbl"><thead><tr><th>الطلب</th><th>وقته</th><th>التجهيز</th><th>استلام المندوب</th><th>التوصيل</th><th>كامل</th><th>المجهّز</th><th>المندوب</th></tr></thead><tbody>' +
          rows.map(function(r){ return '<tr><td dir="ltr">' + esc(r.o.no) + '</td><td class="n">' + time(r.o.created) + (otDays > 1 ? '<span class="ot-note">' + esc(new Date(r.o.created + 3 * 36e5).toISOString().slice(5, 10)) + '</span>' : '') + '</td>' + cell(r, "prep", 15) + cell(r, "pick", 10) + cell(r, "deliv", 30) + '<td class="n">' + otDur(r.t.total) + '</td><td>' + esc(r.o.prep || '—') + '</td><td>' + esc(r.o.drv || '—') + '</td></tr>'; }).join("") +
          '</tbody></table></div><p class="hint">الطلبات السابقة لتاريخ ١٧ نوفمبر لا تتوفر لها أوقات المراحل، ويظهر لها الوقت الإجمالي فقط.</p>' : '<p class="hint">لا توجد طلبات في هذه المدة.</p>') + '</div>';
      $("otRe").onclick = renderOTimes;
      Array.prototype.forEach.call(box.querySelectorAll("[data-otd]"), function(b){ b.onclick = function(){ otDays = Number(b.dataset.otd); renderOTimes(); }; });
    });
  }
  function renderVisits(){
    var box = $("aVisits"); if (!box) return;
    if (!$("visCss")) { var st = document.createElement("style"); st.id = "visCss"; st.textContent = [
      ".vis-chips{display:flex;gap:6px;flex-wrap:wrap}.vis-chips button{min-height:36px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font:inherit;font-weight:700;font-size:13px;padding:0 14px;cursor:pointer}.vis-chips button[aria-pressed=true]{background:#17212B;color:#fff;border-color:#17212B}",
      ".vis-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.vis-kpi{background:#F4F5F7;border-radius:12px;padding:12px;display:grid;gap:2px}.vis-kpi b{font-size:26px;font-variant-numeric:tabular-nums;line-height:1.2}.vis-kpi span{font-size:12.5px;color:#66707C}.vis-kpi small{font-size:12px;font-weight:700}.vis-kpi small.up{color:#0E8A6A}.vis-kpi small.down{color:#B3261E}",
      ".vis-bar{display:grid;grid-template-columns:minmax(90px,170px) minmax(0,1fr) 52px;align-items:center;gap:10px;font-size:13.5px;padding:4px 0}.vis-bar .t{height:12px;background:#EEF0F3;border-radius:6px;overflow:hidden}.vis-bar .t i{display:block;height:100%;background:#0E8A6A;border-radius:6px}.vis-bar b{font-variant-numeric:tabular-nums;text-align:end}.vis-bar small{grid-column:2/-1;color:#66707C;font-size:12px;margin-top:-4px}",
      ".vis-tbl{width:100%;border-collapse:collapse;font-size:13.5px}.vis-tbl th,.vis-tbl td{padding:8px 6px;border-bottom:1px solid var(--line);text-align:start}.vis-tbl td.n,.vis-tbl th.n{text-align:end;font-variant-numeric:tabular-nums}.vis-wrap{overflow-x:auto}",
      ".vis-hours{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:2px;align-items:end;height:120px;padding-top:8px}.vis-hours div{background:#CFE9E0;border-radius:3px 3px 0 0;position:relative;min-height:2px}.vis-hours div.o{background:#0E8A6A}.vis-hlbl{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));font-size:9.5px;color:#66707C;text-align:center}",
      ".vis-acc{display:flex;gap:12px;align-items:center}.vis-acc .big{font-size:30px;font-weight:800;font-variant-numeric:tabular-nums}.vis-acc.good .big{color:#0E8A6A}.vis-acc.warn .big{color:#B5530A}",
      ".vis-link{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}.vis-link code{font-size:12px;direction:ltr;overflow-wrap:anywhere;color:#334}",
      ".vh-ctl{display:flex;gap:10px;align-items:end;flex-wrap:wrap;margin:6px 0}.vh-ctl label{display:grid;gap:4px;font-size:12.5px}.vh-ctl input{min-height:38px}.vh-peak{margin:4px 0 8px;font-size:14px}",
      ".vh-bars{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px;align-items:end;height:150px}.vh-b{height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px;border:0;background:none;padding:0;cursor:pointer;border-radius:4px;min-width:0}",
      ".vh-b i{display:block;width:100%;min-height:2px;background:#CFE9E0;border-radius:4px 4px 0 0}.vh-b.o i{background:#0E8A6A}.vh-b.on i{background:#EE7417}.vh-b small{font-size:9.5px;color:#66707C;order:-1}.vh-b:hover i{filter:brightness(.92)}.vh-b:focus-visible{outline:2px solid #EE7417}",
      ".vh-lbl{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));font-size:9.5px;color:#66707C;text-align:center;margin-top:4px}.vh-det{margin-top:12px;border-top:1px solid var(--line);padding-top:10px;display:grid;gap:10px}.vh-det h3{margin:0;font-size:15px}.vh-new{background:#E3F3EE;color:#0A5E49;border-radius:6px;padding:0 5px;font-size:11px}",
      ".nd-main{font-size:16px;margin:6px 0 10px}.nd-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-bottom:12px}.nd-grid fieldset{border:1px solid var(--line);border-radius:12px;padding:12px;margin:0;display:grid;gap:8px;min-width:0}.nd-grid fieldset .hint{margin:0}",
      ".nd-grid label{display:grid;grid-template-columns:minmax(0,1fr) 120px;align-items:center;gap:8px;font-size:13px}.nd-in{display:flex;align-items:center;gap:4px}.nd-in input{width:100%;min-width:0;min-height:38px}.nd-in small{color:#66707C}.nd-tg{display:flex!important;gap:8px}.nd-tg b{font-size:15px}",
      ".nd-pz{display:grid;grid-template-columns:minmax(0,1.2fr) repeat(4,minmax(0,1fr)) auto;gap:6px}.nd-pz input,.nd-pz select{min-width:0;min-height:36px;padding:4px 6px}",
      "@media (max-width:600px){.vis-bar{grid-template-columns:96px minmax(0,1fr) 40px;font-size:12.5px}}"
    ].join("\n"); document.head.appendChild(st); }
    var chips = '<div class="vis-chips" role="group" aria-label="المدة">' + [[1, "اليوم"], [7, "٧ أيام"], [30, "٣٠ يومًا"], [90, "٣ أشهر"]].map(function(x){ return '<button type="button" data-visd="' + x[0] + '" aria-pressed="' + (visDays === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>';
    box.innerHTML = '<div class="card"><div class="sec-head" style="margin:0 0 10px"><h2>الزوار والتحويل</h2><button class="btn btn-soft sm" type="button" id="visRe">تحديث</button></div>' + chips + '<p class="hint" id="visMsg">جارٍ التحميل…</p></div><div id="visBody"></div>';
    box.querySelectorAll("[data-visd]").forEach(function(b){ b.onclick = function(){ visDays = Number(b.dataset.visd); renderVisits(); }; });
    $("visRe").onclick = renderVisits;
    api("/admin/visits", { pin: adminPin, days: visDays }).then(function(j){
      var msg = $("visMsg"); if (!msg) return;
      if (!j.ok) { msg.textContent = j.code === "not_found" ? "يتطلب هذا القسم تحديث الخادم في Cloudflare." : "تعذر جلب الأرقام (" + (j.code || "خطأ") + ")."; return; }
      visData = j; msg.textContent = "من " + j.from + (j.days > 1 ? " حتى اليوم" : "") + " · زائر = جهاز مختلف · أجهزة الموظفين مستثناة (" + num(j.staffDevices) + " جهاز)";
      var f = j.funnel, ch = j.prevVisitors ? Math.round((j.visitors - j.prevVisitors) / j.prevVisitors * 100) : null;
      var kpi = function(v, l, sub, cls){ return '<div class="vis-kpi"><b>' + v + '</b><span>' + l + '</span>' + (sub ? '<small class="' + (cls || "") + '">' + sub + '</small>' : '') + '</div>'; };
      var acc = j.coverage.orders ? visPct(j.coverage.seen, j.coverage.orders) : null;
      var maxH = 1, hmap = {}; (j.hours || []).forEach(function(h){ hmap[h.h] = h; if (h.visitors > maxH) maxH = h.visitors; });
      var base = location.origin + location.pathname;
      $("visBody").innerHTML =
        '<div class="card"><div class="vis-kpis">' +
          kpi(num(j.visitors), "زائر مختلف", ch == null ? "" : (ch >= 0 ? "▲ " : "▼ ") + Math.abs(ch) + "٪ مقارنة بالفترة السابقة", ch == null ? "" : ch >= 0 ? "up" : "down") +
          kpi(num(j.fresh), "زائر جديد", num(Math.max(0, j.visitors - j.fresh)) + " عائدون") +
          kpi(num(j.visits), "زيارة (جلسة)", num(j.opens) + " مشاهدة للصفحة") +
          kpi(visPct(f.ordered, j.visitors) + "٪", "نسبة الذين طلبوا", num(f.ordered) + " زبون طلب") +
          kpi(num(j.live), "متواجدون الآن", "آخر ٥ دقائق") +
        '</div></div>' +
        '<div class="card"><h2>رحلة الزبون</h2><p class="hint">يمثل كل رقم أجهزة مختلفة، ويوضح لك أين يتوقف الزبائن.</p>' +
          visBar(f.visited, f.visited, "زاروا الموقع") + visBar(f.viewed, f.visited, "شاهدوا منتجًا", visPct(f.viewed, f.visited) + "٪ من الزوار") +
          visBar(f.carted, f.visited, "أضافوا إلى السلة", visPct(f.carted, f.visited) + "٪ من الزوار") + visBar(f.checkout, f.visited, "وصلوا إلى صفحة الطلب", visPct(f.checkout, f.carted) + "٪ ممن أضافوا") +
          visBar(f.ordered, f.visited, "طلبوا فعلًا", visPct(f.ordered, f.checkout) + "٪ ممن وصلوا إلى صفحة الطلب") +
          (f.checkout > f.ordered ? '<p class="hint">' + num(f.checkout - f.ordered) + ' وصلوا إلى صفحة الطلب ولم يطلبوا. راجع رسوم التوصيل والحد الأدنى ومنطقة التوصيل.</p>' : '') + '</div>' +
        '<div class="card"><h2>دقة العدّاد</h2>' + (acc == null ? '<p class="hint">لا توجد طلبات من الموقع في هذه الفترة للقياس عليها.</p>' :
          '<div class="vis-acc ' + (acc >= 98 ? "good" : "warn") + '"><span class="big">' + acc + '٪</span><span>من طلبات الموقع (' + num(j.coverage.orders) + ' طلب) وجدنا زيارة صاحبها مسجلة في اليوم نفسه. ' + (acc >= 98 ? 'لم يُغفل العدّاد أحدًا.' : 'توجد طلبات لم تُسجّل زيارتها: ربما من نسخة قديمة للموقع أو التطبيق.') + '</span></div>' +
          (j.coverage.missing.length ? '<p class="hint">طلبات بدون زيارة: ' + j.coverage.missing.map(function(n){ return '#' + n; }).join("، ") + '</p>' : '')) +
          (j.ordersNoDev ? '<p class="hint">' + num(j.ordersNoDev) + ' طلب بدون جهاز (أُدخل من الإدارة عبر الهاتف أو واتساب، أو من نسخة قديمة) لا يُحتسب ضمن الزوار.</p>' : '') + '</div>' +
        '<div class="card"><h2>مصادر الزوار</h2><div class="vis-wrap"><table class="vis-tbl"><thead><tr><th>المصدر</th><th class="n">زوار</th><th class="n">طلبوا</th><th class="n">النسبة</th></tr></thead><tbody>' +
          (j.sources.length ? j.sources.map(function(s){ return '<tr><td>' + esc(VIS_SRC[s.src] || s.src) + '</td><td class="n">' + num(s.visitors) + '</td><td class="n">' + num(s.buyers) + '</td><td class="n">' + visPct(s.buyers, s.visitors) + '٪</td></tr>'; }).join("") : '<tr><td colspan="4">لا يوجد زوار في هذه الفترة.</td></tr>') +
          '</tbody></table></div></div>' +
        '<div class="card" id="visHours"></div>' +
        (j.daily.length > 1 ? '<div class="card"><h2>يومًا بيوم</h2><div class="vis-wrap"><table class="vis-tbl"><thead><tr><th>اليوم</th><th class="n">زوار</th><th class="n">جدد</th><th class="n">زيارات</th></tr></thead><tbody>' +
          j.daily.slice().reverse().map(function(d){ return '<tr><td>' + esc(d.day) + '</td><td class="n">' + num(d.visitors) + '</td><td class="n">' + num(d.fresh || 0) + '</td><td class="n">' + num(d.visits) + '</td></tr>'; }).join("") + '</tbody></table></div></div>' : '') +
        '<div class="card"><h2>الأجهزة</h2>' + (j.kinds.length ? j.kinds.map(function(k){ return visBar(k.visitors, j.visitors, k.kind === "m" ? "جوال" : k.kind === "d" ? "حاسوب" : k.kind === "ios" ? "تطبيق آيفون" : k.kind || "غير معروف"); }).join("") : '<p class="hint">—</p>') + '</div>' +
        '<div class="card" id="nudgeCard"><h2>عروض العودة</h2><p class="hint">جارٍ التحميل…</p></div>' +
        '<div class="card"><h2>روابط تتعرّف بها على مصدر الزبون</h2><p class="hint">استخدم هذه الروابط في الملصقات والمجموعات، وسيظهر لك هنا عدد الزبائن القادمين من كل مصدر وعدد الطلبات.</p>' +
          VIS_LINKS.map(function(x){ var u = base + "?src=" + x[0]; return '<div class="vis-link"><div><b>' + x[1] + '</b><br><code>' + esc(u) + '</code></div><button type="button" class="btn btn-soft sm" data-viscp="' + esc(u) + '">نسخ</button></div>'; }).join("") + '</div>' +
        '<div class="card"><h2>تقارير مساعدة</h2><div class="quick"><button type="button" class="btn btn-ghost" data-atab="stats">المنتجات الأكثر مبيعًا والبحث دون نتائج</button><button type="button" class="btn btn-ghost" data-atab="cust">الزبائن الذين لم يعودوا</button><button type="button" class="btn btn-ghost" data-atab="rates">التقييمات</button></div></div>' +
        '<div class="card"><h2>أجهزة الموظفين</h2><p class="hint">يُميَّز تلقائيًا أي جهاز دخل إلى الإدارة أو صفحة المندوب ولا يُحتسب ضمن الزوار. وإذا كان لديك جهاز آخر تتصفح به المتجر ودخلت منه الإدارة، فقد تم تمييزه بالفعل.</p>' +
          '<div class="quick"><button type="button" class="btn btn-soft" id="visMe">استثنِ هذا الجهاز</button><button type="button" class="btn btn-ghost" id="visClr">تصفير القائمة (' + num(j.staffDevices) + ')</button></div><p class="status" id="visStMsg" aria-live="polite"></p>' +
          '<p class="hint">آلية الاحتساب: يرسل الجهاز إشارة لحظة فتح الموقع (وليس عند الخروج)، وإذا لم تصل تُحفظ في الجهاز وتُرسل لاحقًا بوقتها. لا تُحتسب الروبوتات. وما يتعذر عدّه هو المتصفحات التي تعطّل JavaScript (وهي نادرة جدًا). وسيُحتسب تطبيق آيفون بدءًا من تحديثه القادم.</p></div>';
      renderNudge(); renderVisHours();
      $("visBody").querySelectorAll("[data-viscp]").forEach(function(b){ b.onclick = function(){ var u = b.dataset.viscp; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function(){ b.textContent = "تم النسخ ✓"; }).catch(function(){ window.prompt("انسخ الرابط:", u); }); }; });
      $("visMe").onclick = function(){ markStaffDev(); api("/admin/staff-dev", { pin: adminPin, dev: devId() }).then(function(x){ $("visStMsg").textContent = x.ok ? "تم، لن يُحتسب هذا الجهاز." : "لم ينجح الأمر، حاول مرة أخرى."; }); };
      $("visClr").onclick = function(){ if (!window.confirm("سيؤدي تصفير القائمة إلى احتساب أجهزة الموظفين حتى يدخلوا الإدارة مجددًا. هل أنت متأكد؟")) return; api("/admin/staff-dev", { pin: adminPin, clear: 1, dev: devId() }).then(function(x){ if (x.ok) renderVisits(); }); };
    });
  }
  /* ---------- الزيارات بالساعة (١٧ نوفمبر ٢٠٢٦): اختر أي يوم وأي ساعة، ويطلع كم زائر وكم زيارة وكم طلب، ومتى دخل كل واحد ---------- */
  var visH = { day: "", h: null };
  function hName(h){ return h === 0 ? "١٢ منتصف الليل" : h < 12 ? num(h) + " الصباح" : h === 12 ? "١٢ ظهرًا" : h < 16 ? num(h - 12) + " الظهر" : h < 18 ? num(h - 12) + " العصر" : num(h - 12) + " المساء"; }
  function hRange(h){ return hName(h) + " – " + hName((h + 1) % 24); }
  function renderVisHours(){
    var box = $("visHours"); if (!box) return;
    box.innerHTML = '<div class="sec-head" style="margin:0"><h2>الزيارات بالساعة</h2></div><div class="vh-ctl"><label>يوم محدد<input type="date" id="vhDay" value="' + esc(visH.day) + '" max="' + new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10) + '"></label>' + (visH.day ? '<button type="button" class="btn btn-ghost sm" id="vhAll">العودة إلى الفترة كاملة</button>' : '<span class="hint">أو المدة المختارة أعلاه</span>') + '</div><p class="hint" id="vhMsg">جارٍ التحميل…</p><div id="vhBody"></div>';
    $("vhDay").onchange = function(){ visH.day = this.value; visH.h = null; renderVisHours(); };
    if ($("vhAll")) $("vhAll").onclick = function(){ visH.day = ""; visH.h = null; renderVisHours(); };
    api("/admin/visit-hours", visH.day ? { pin: adminPin, day: visH.day, h: visH.h } : { pin: adminPin, days: visDays, h: visH.h }).then(function(j){
      if (!$("vhBody")) return;
      if (!j.ok) { $("vhMsg").textContent = j.code === "not_found" ? "يتطلب تحديث الخادم." : "تعذر جلب الأرقام."; return; }
      var hs = j.hours, mx = Math.max.apply(null, hs.map(function(x){ return x.visitors; }).concat([1])), peak = hs.slice().sort(function(a, b){ return b.visitors - a.visitors || b.opens - a.opens; })[0];
      var pOrd = hs.slice().sort(function(a, b){ return b.orders - a.orders; })[0];
      $("vhMsg").textContent = (j.days === 1 ? "يوم " + j.from : "من " + j.from + " حتى " + j.to) + " · " + num(j.visitors) + " زائر · " + num(j.opens) + " زيارة · اضغط على أي ساعة لعرض تفاصيلها";
      $("vhBody").innerHTML = (peak && peak.visitors ? '<p class="vh-peak">أكثر ساعة زوار: <b>' + hRange(peak.h) + '</b> (' + num(peak.visitors) + ' زائر)' + (pOrd && pOrd.orders ? ' · أكثر ساعة طلبات: <b>' + hRange(pOrd.h) + '</b> (' + num(pOrd.orders) + ' طلب)' : '') + '</p>' : '<p class="hint">لا توجد زيارات مسجلة في هذه الفترة.</p>') +
        '<div class="vh-bars" role="group" aria-label="الساعات">' + hs.map(function(x){ return '<button type="button" class="vh-b' + (visH.h === x.h ? ' on' : '') + (x.orders ? ' o' : '') + '" data-vh="' + x.h + '" title="' + hRange(x.h) + ': ' + x.visitors + ' زائر"><i style="height:' + Math.round(x.visitors / mx * 100) + '%"></i><small>' + (x.visitors || "") + '</small></button>'; }).join("") + '</div>' +
        '<div class="vh-lbl">' + hs.map(function(x){ return '<span>' + (x.h % 3 === 0 ? (x.h === 0 ? "١٢ص" : x.h < 12 ? num(x.h) + "ص" : x.h === 12 ? "١٢ظ" : num(x.h - 12) + "م") : "") + '</span>'; }).join("") + '</div>' +
        (j.h != null ? (function(){ var x = hs[j.h], L = j.list || [];
          return '<div class="vh-det"><h3>' + hRange(j.h) + '</h3><div class="vis-kpis"><div class="vis-kpi"><b>' + num(x.visitors) + '</b><span>زائر مختلف</span></div><div class="vis-kpi"><b>' + num(x.opens) + '</b><span>زيارة</span></div><div class="vis-kpi"><b>' + num(x.orders) + '</b><span>طلب</span></div></div>' +
            (L.length ? '<div class="vis-wrap"><table class="vis-tbl"><thead><tr><th>الوقت</th><th>الزائر</th><th>المصدر</th><th>الجهاز</th><th>هل طلب بعدها؟</th></tr></thead><tbody>' + L.map(function(v){ var d = new Date(v.at + 3 * 36e5);
              return '<tr><td>' + (j.days > 1 ? d.toISOString().slice(5, 10).replace("-", "/") + ' · ' : '') + String(d.getUTCHours() % 12 || 12) + ':' + String(d.getUTCMinutes()).padStart(2, "0") + (d.getUTCHours() < 12 ? ' ص' : ' م') + '</td><td>#' + esc(v.who) + (v.fresh ? ' <span class="vh-new">جديد</span>' : '') + '</td><td>' + esc(VIS_SRC[v.src] || v.src || "مباشر") + '</td><td>' + (v.kind === "m" ? "جوال" : v.kind === "d" ? "حاسوب" : esc(v.kind)) + '</td><td>' + (v.ordered ? '✅ طلب' : '—') + '</td></tr>'; }).join("") + '</tbody></table></div>' + (L.length >= 300 ? '<p class="hint">أول ٣٠٠ زيارة فقط.</p>' : '') : '<p class="hint">لا توجد زيارات في هذه الساعة.</p>') +
            '<p class="hint">«#» آخر ٤ أحرف من معرّف الجهاز (دون أي بيانات شخصية): الرقم نفسه يعني الزبون نفسه.</p></div>'; })() : '');
      $("vhBody").querySelectorAll("[data-vh]").forEach(function(b){ b.onclick = function(){ var h = Number(b.dataset.vh); visH.h = visH.h === h ? null : h; renderVisHours(); }; });
    });
  }
  /* ---------- عروض الرجعة: الإعدادات والتقرير (داخل «الزوار والتحويل») ---------- */
  var NUDGE_SRC = { cart: "سلة متروكة", view: "منتج يرغب به", wheel: "عجلة الهدايا" };
  function renderNudge(){
    var box = $("nudgeCard"); if (!box) return;
    api("/admin/nudge", { pin: adminPin, days: Math.max(30, visDays) }).then(function(j){
      if (!$("nudgeCard")) return;
      if (!j.ok) { box.innerHTML = '<h2>عروض العودة</h2><p class="hint">' + (j.code === "not_found" ? "يتطلب تحديث الخادم في Cloudflare." : "تعذر جلب الإعدادات.") + '</p>'; return; }
      var c = j.cfg, nf = function(id, label, v, step, suf){ return '<label>' + label + '<span class="nd-in"><input id="' + id + '" type="number" inputmode="decimal" step="' + (step || 1) + '" value="' + esc(v) + '">' + (suf ? '<small>' + suf + '</small>' : '') + '</span></label>'; };
      var tg = function(id, on, label){ return '<label class="chk nd-tg"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><b>' + label + '</b></label>'; };
      var st = j.stats || [], tot = st.reduce(function(a, x){ a.g += x.given; a.u += x.used; a.c += x.cost; a.s += x.sales; return a; }, { g: 0, u: 0, c: 0, s: 0 });
      box.innerHTML = '<div class="sec-head" style="margin:0"><h2>عروض العودة (تحويل الزائر إلى زبون)</h2></div>' +
        '<p class="hint">يحصل الزائر العائد الذي لم يطلب سابقًا على عرض شخصي لجواله فقط: إذا ترك سلة، أو شاهد منتجًا وغادر، أو زار الموقع مرارًا دون طلب. يُطبّق العرض تلقائيًا في صفحة الطلب، ومرة واحدة لكل جوال، ولا ينخفض السعر دون التكلفة.</p>' +
        '<label class="chk nd-main"><input type="checkbox" id="ndOn"' + (c.on ? ' checked' : '') + '><b>' + (c.on ? 'نشط' : 'متوقف') + '</b></label>' +
        '<div class="nd-grid">' +
          '<fieldset>' + tg("ndCartOn", c.cart.on, "ترك سلة") + '<p class="hint">عاد بعد يوم أو أكثر وفي سلته منتجات.</p>' + nf("ndCartPct", "الخصم", c.cart.pct, 1, "٪") + nf("ndCartCap", "الحد الأقصى للخصم", c.cart.cap, 1, "ر.س") + nf("ndCartH", "صالح لمدة", c.cart.hours, 1, "ساعة") + '</fieldset>' +
          '<fieldset>' + tg("ndViewOn", c.view.on, "منتج يرغب به ولم يشتره") + '<p class="hint">يختار المنتج الأكثر اهتمامًا به: شاهده لأيام أكثر وأضافه إلى السلة أكثر (تُحتسب الإضافة ٣ أضعاف المشاهدة)، ويصبح أرخص له (إذا كان السعر الجديد رقمًا صحيحًا يُنقص ٥ هللات).</p>' + nf("ndViewPct", "الخصم", c.view.pct, 1, "٪") + nf("ndViewH", "صالح لمدة", c.view.hours, 1, "ساعة") + '</fieldset>' +
          '<fieldset>' + tg("ndWheelOn", c.wheel.on, "عجلة الهدايا") + '<p class="hint">زار الموقع أيامًا كثيرة ولم يطلب: يدير العجلة، ويختار النظام الجائزة وفق النسب أدناه.</p>' + nf("ndWheelV", "بعد كم يوم زيارة", c.wheel.visits, 1, "أيام") + nf("ndWheelH", "صالح لمدة", c.wheel.hours, 1, "ساعة") +
            '<div class="nd-prizes" id="ndPrizes">' + c.wheel.prizes.map(function(x, i){ return '<div class="nd-pz" data-pz="' + i + '"><select aria-label="نوع الجائزة"><option value="percent"' + (x.kind === "percent" ? " selected" : "") + '>نسبة ٪</option><option value="amount"' + (x.kind === "amount" ? " selected" : "") + '>ريال</option></select><input type="number" step="1" aria-label="القيمة" value="' + x.value + '" title="القيمة"><input type="number" step="1" aria-label="الحد الأقصى للخصم" value="' + (x.cap || 0) + '" title="الحد الأقصى للخصم (للنسبة)"><input type="number" step="1" aria-label="الحد الأدنى للطلب" value="' + x.min + '" title="الحد الأدنى للطلب"><input type="number" step="1" aria-label="نسبة فرصتها" value="' + x.w + '" title="نسبة فرصتها"><button type="button" class="del" data-pzdel="' + i + '">إزالة</button></div>'; }).join("") +
            '</div><p class="hint">الأعمدة: النوع · القيمة · الحد الأقصى للخصم للنسبة (ر.س) · الحد الأدنى للطلب (ر.س) · فرصتها (كلما كبر الرقم زاد احتمال ظهورها).</p><button type="button" class="btn btn-soft sm" id="ndPzAdd">+ جائزة</button></fieldset>' +
          '<fieldset><b>حماية الربح</b>' + nf("ndMargin", "أدنى ربح فوق سعر الشراء", c.minMargin, 1, "٪") + nf("ndNoCost", "أقصى خصم لمنتج بدون سعر شراء", c.noCostPct, 1, "٪") + nf("ndCool", "المدة بين عرض وآخر للجهاز", c.cooldown, 1, "يوم") + nf("ndMax", "الحد الأقصى لعدد العروض للجهاز", c.maxPerDev, 1, "") +
            '<p class="hint">أغلب منتجاتك لا تملك سعر شراء، لذلك لن يتجاوز الخصم عليها هذه النسبة. للحصول على خصومات أقوى وآمنة: أضف سعر الشراء للمنتجات المهمة.</p></fieldset>' +
        '</div><button type="button" class="btn btn-brand" id="ndSave">احفظ إعدادات العروض</button><p class="status" id="ndMsg" aria-live="polite"></p>' +
        '<h3 style="margin:14px 0 6px;font-size:15px">النتيجة خلال آخر ' + num(Math.max(30, visDays)) + ' يوم</h3><div class="vis-wrap"><table class="vis-tbl"><thead><tr><th>العرض</th><th class="n">مُنح</th><th class="n">طلبوا من خلاله</th><th class="n">النسبة</th><th class="n">تكلفة الخصم</th><th class="n">مبيعاتها</th></tr></thead><tbody>' +
          (st.length ? st.map(function(x){ return '<tr><td>' + (NUDGE_SRC[x.src] || x.src) + '</td><td class="n">' + num(x.given) + '</td><td class="n">' + num(x.used) + '</td><td class="n">' + visPct(x.used, x.given) + '٪</td><td class="n">' + num(x.cost) + '</td><td class="n">' + num(x.sales) + '</td></tr>'; }).join("") + '<tr><th>المجموع</th><th class="n">' + num(tot.g) + '</th><th class="n">' + num(tot.u) + '</th><th class="n">' + visPct(tot.u, tot.g) + '٪</th><th class="n">' + num(Math.round(tot.c * 100) / 100) + '</th><th class="n">' + num(Math.round(tot.s * 100) / 100) + '</th></tr>' : '<tr><td colspan="6">لم يُمنح أي عرض حتى الآن.</td></tr>') +
        '</tbody></table></div>';
      $("ndOn").onchange = function(){ this.nextElementSibling.textContent = this.checked ? "نشط" : "متوقف"; };
      box.querySelectorAll("[data-pzdel]").forEach(function(b){ b.onclick = function(){ if (box.querySelectorAll(".nd-pz").length > 2) b.closest(".nd-pz").remove(); }; });
      $("ndPzAdd").onclick = function(){ var l = $("ndPrizes"); if (l.children.length >= 8) return; l.insertAdjacentHTML("beforeend", '<div class="nd-pz"><select aria-label="نوع الجائزة"><option value="percent">نسبة ٪</option><option value="amount">ريال</option></select><input type="number" aria-label="القيمة" value="5"><input type="number" aria-label="الحد الأقصى للخصم" value="10"><input type="number" aria-label="الحد الأدنى للطلب" value="30"><input type="number" aria-label="نسبة فرصتها" value="10"><button type="button" class="del" onclick="this.parentNode.remove()">إزالة</button></div>'); };
      $("ndSave").onclick = function(){
        var v = function(id){ return Number($(id).value); }, b = this; b.disabled = true; $("ndMsg").textContent = "جارٍ الحفظ…";
        var prizes = Array.prototype.map.call(box.querySelectorAll(".nd-pz"), function(r){ var f = r.querySelectorAll("input"), k = r.querySelector("select").value; return { kind: k, value: Number(f[0].value), cap: k === "percent" ? Number(f[1].value) : 0, min: Number(f[2].value), w: Number(f[3].value) }; });
        var cfg = { on: $("ndOn").checked, minMargin: v("ndMargin"), noCostPct: v("ndNoCost"), cooldown: v("ndCool"), maxPerDev: v("ndMax"),
          cart: { on: $("ndCartOn").checked, pct: v("ndCartPct"), cap: v("ndCartCap"), hours: v("ndCartH") }, view: { on: $("ndViewOn").checked, pct: v("ndViewPct"), hours: v("ndViewH") },
          wheel: { on: $("ndWheelOn").checked, visits: v("ndWheelV"), hours: v("ndWheelH"), prizes: prizes } };
        api("/admin/nudge", { pin: adminPin, cfg: cfg }).then(function(x){ b.disabled = false; $("ndMsg").className = "status" + (x.ok ? " ok" : " err"); $("ndMsg").textContent = x.ok ? (x.cfg.on ? "تم الحفظ، والعروض نشطة." : "تم الحفظ، والعروض متوقفة.") : "لم يتم الحفظ، حاول مرة أخرى."; if (x.ok) setTimeout(renderNudge, 900); });
      };
    });
  }
  /* ---------- لوحة الإدارة الجديدة (adm2، ١٧ نوفمبر ٢٠٢٦): شريط سفلي للجوال، قائمة كاملة، شريط حفظ عائم، منتجات خفيفة ---------- */
  var A2_TABS = [["over", "الرئيسية", "home"], ["olist", "الطلبات", "cart"], ["prods", "المنتجات", "box"], ["offers", "العروض", "tag"]];
  var A2_CSS = [
    ".adm2{--a2-bg:#F4F5F7;--a2-card:#FFFFFF;--a2-ink:#17212B;--a2-muted:#66707C;--a2-line:#E4E7EB;--a2-side:#14202B;--a2-side-ink:#C9D2DB;--a2-brand:#0E8A6A;--a2-brand-soft:#E3F3EE;--a2-hot:#EE7417;--a2-hot-soft:#FFF1E4;--a2-r:14px;background:var(--a2-bg);grid-template-columns:248px minmax(0,1fr);font-size:15px}",
    /* القائمة الجانبية (مكتب) */
    ".adm2 .adm-side{background:var(--a2-side);color:var(--a2-side-ink);border:0;padding:16px 12px;gap:10px}",
    ".adm2 .adm-brand{border-color:rgba(255,255,255,.08)}.adm2 .adm-brand b{color:#fff}.adm2 .adm-brand span{color:var(--a2-side-ink)}",
    ".adm2 .admin-nav-search{color:var(--a2-side-ink);font-size:12px}.adm2 .admin-nav-search input{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);color:#fff}",
    ".adm2 .adm-nav{gap:2px}.adm2 .admin-nav-group{border:0!important;padding:6px 0 2px;margin:0}",
    ".adm2 .admin-nav-group>h2{font-size:11px;letter-spacing:.04em;color:#7F8C99;margin:8px 10px 4px;font-weight:700}",
    ".adm2 .adm-nav .admin-group-links button{min-height:40px;border-radius:10px;color:var(--a2-side-ink);background:transparent;font-weight:600;font-size:14px;padding:6px 10px;gap:10px}",
    ".adm2 .adm-nav .admin-group-links button:hover{background:rgba(255,255,255,.06);color:#fff}",
    ".adm2 .adm-nav .admin-group-links button[aria-current=page]{background:var(--a2-brand);color:#fff}.adm2 .adm-nav .admin-group-links button svg{width:18px;height:18px;opacity:.85}",
    ".adm2 .adm-nav .admin-group-links button b,.adm2 .adm-nav .admin-group-links button .cnt{background:rgba(255,255,255,.12);color:#fff}",
    ".adm2 .a2-sidefoot{display:grid;gap:6px;border-top:1px solid rgba(255,255,255,.08);padding-top:10px;margin-top:auto}",
    ".adm2 .a2-sidefoot button,.adm2 .adm-exit{min-height:40px;border-radius:10px;border:0;background:rgba(255,255,255,.06);color:var(--a2-side-ink);font:inherit;font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px;padding:0 10px;cursor:pointer}",
    /* الرأس */
    ".adm2 .adm-top{position:sticky;top:0;z-index:20;background:rgba(244,245,247,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--a2-line);padding:12px 24px;display:flex;align-items:center;gap:10px;flex-wrap:nowrap;min-height:60px}",
    ".adm2 .adm-title{flex:1;min-width:0}.adm2 .adm-title h1{font-size:20px;margin:0;line-height:1.3}.adm2 .admin-page-hint{margin:2px 0 0;font-size:12.5px;color:var(--a2-muted)}",
    ".adm2 #aState,.adm2 #aSave,.adm2 #adminLogout,.adm2 .admin-menu-toggle{display:none!important}",
    ".adm2 #oaSnd{min-height:36px!important;border-radius:999px;background:var(--a2-card)!important;border:1px solid var(--a2-line)!important;color:var(--a2-ink);font-size:12.5px!important;white-space:nowrap}",
    ".adm2 #aStatus:empty{display:none}",
    /* المحتوى */
    ".adm2 .adm-body{padding:20px 24px 120px;max-width:1180px;width:100%;box-sizing:border-box;margin:0 auto}",
    ".adm2 .adm-panel{display:grid;gap:14px}.adm2 .adm-panel[hidden]{display:none}",
    ".adm2 .card{background:var(--a2-card);border:1px solid var(--a2-line);border-radius:var(--a2-r);box-shadow:none;padding:16px}",
    ".adm2 .card h2,.adm2 .sec-head h2{font-size:16px}",
    ".adm2 .btn{border-radius:12px;min-height:42px;font-weight:700}.adm2 .btn-brand{background:var(--a2-brand);color:#fff}.adm2 .btn-soft{background:var(--a2-brand-soft);color:#0A5E49}",
    ".adm2 input,.adm2 select,.adm2 textarea{border-radius:10px}",
    ".adm2 .admin-fold>summary{font-weight:700;cursor:pointer}",
    ".adm2 .adm-nav .admin-group-links button[hidden]{display:none!important}",
    /* أزرار الشاشات داخل الصفحة */
    ".adm2 .a2-pg{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0;padding:4px;background:var(--a2-card);border:1px solid var(--a2-line);border-radius:14px}.adm2 .a2-pg[hidden]{display:none}.adm2 .a2-pg::-webkit-scrollbar{display:none}",
    ".adm2 .a2-pg button{flex:1 0 auto;min-height:42px;padding:0 14px;border:0;border-radius:10px;background:transparent;color:var(--a2-muted);font:inherit;font-weight:700;font-size:14px;white-space:nowrap;cursor:pointer}.adm2 .a2-pg button[aria-current=page]{background:var(--a2-brand);color:#fff}",
    ".adm2 .admin-order-summary>span b.lg{font-size:19px;line-height:1.52}.adm2 .orow2 .w{white-space:normal;line-height:1.75}.adm2 .orow2 .w em{white-space:nowrap;display:inline-block;line-height:1.6}",
    /* الرئيسية */
    ".adm2 .admin-start{background:var(--a2-card);border:1px solid var(--a2-line);box-shadow:none;padding:14px 16px}.adm2 .admin-start>div:first-child{display:none}",
    ".adm2 .admin-task-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}",
    ".adm2 .admin-task-grid button{min-height:0;padding:12px;border-radius:12px;border:1px solid var(--a2-line);background:var(--a2-bg);display:grid;gap:4px;text-align:start}",
    ".adm2 .admin-task-grid button b{font-size:14px}.adm2 .admin-task-grid button span{font-size:12px;color:var(--a2-muted)}.adm2 .admin-task-grid svg{width:20px;height:20px;color:var(--a2-hot)}",
    ".adm2 .admin-order-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:4px 0 12px}",
    ".adm2 .admin-order-summary>span{background:var(--a2-bg);border-radius:12px;padding:12px;display:grid;gap:2px;font-size:12.5px;color:var(--a2-muted)}",
    ".adm2 .admin-order-summary>span b{font-size:24px;color:var(--a2-ink);font-variant-numeric:tabular-nums;line-height:1.2}",
    ".adm2 .a2-hello{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}.adm2 .a2-hello h2{margin:0;font-size:18px}.adm2 .a2-hello span{color:var(--a2-muted);font-size:13px}",
    /* المنتجات: صف خفيف */
    ".adm2 #aProds{display:grid;gap:8px}",
    ".adm2 .a2-mini{display:grid!important;grid-template-columns:52px minmax(0,1fr) 92px 46px auto;align-items:center;gap:10px;padding:8px 10px!important;border:1px solid var(--a2-line);border-radius:12px;background:var(--a2-card);box-shadow:none}",
    ".adm2 .a2-mini .imgbtn{width:52px;height:52px;border-radius:10px;overflow:hidden;padding:0;border:1px solid var(--a2-line);background:#fff}.adm2 .a2-mini .imgbtn img{width:100%;height:100%;object-fit:contain}",
    ".adm2 .a2-pn{background:none;border:0;padding:0;text-align:start;font:inherit;color:inherit;cursor:pointer;min-width:0;display:grid;gap:2px}",
    ".adm2 .a2-pn b{font-size:14px;font-weight:700;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.adm2 .a2-pn small{font-size:12px;color:var(--a2-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".adm2 .a2-price{display:grid;gap:2px;font-size:11px;color:var(--a2-muted);margin:0}.adm2 .a2-price input{min-height:38px;padding:0 8px;font-weight:700;font-variant-numeric:tabular-nums;width:100%;box-sizing:border-box}",
    ".adm2 .a2-sw{position:relative;width:46px;height:28px;margin:0;cursor:pointer}.adm2 .a2-sw input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}",
    ".adm2 .a2-sw span{position:absolute;inset:0;border-radius:999px;background:#CDD3DA;transition:background .15s}.adm2 .a2-sw span::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:inset-inline-start .15s}",
    ".adm2 .a2-sw input:checked+span{background:var(--a2-brand)}.adm2 .a2-sw input:checked+span::after{inset-inline-start:21px}.adm2 .a2-sw input:focus-visible+span{outline:3px solid var(--a2-hot);outline-offset:2px}",
    ".adm2 .a2-edit{min-height:38px;border-radius:10px;border:1px solid var(--a2-line);background:var(--a2-bg);font:inherit;font-weight:700;font-size:13px;padding:0 12px;cursor:pointer;color:var(--a2-ink)}",
    ".adm2 .a2-mini>*{min-width:0}.adm2 .a2-mini input{min-width:0}.adm2 .a2-mini{box-sizing:border-box;max-width:100%}",
    ".adm2 .a2-subs{display:flex;gap:8px;overflow-x:auto;padding:10px 0 2px;scrollbar-width:none}.adm2 .a2-subs[hidden]{display:none}.adm2 .a2-subs button{flex:none;min-height:40px;padding:0 14px;border-radius:20px;border:1px solid var(--a2-line);background:#fff;color:var(--a2-ink);font:inherit;font-size:14px;font-weight:600;cursor:pointer}.adm2 .a2-subs button[aria-pressed=true]{background:var(--a2-ink);color:#fff;border-color:var(--a2-ink)}.adm2 .a2-subs small{opacity:.65;font-weight:500}",
    ".adm2 .a2-selrow,.adm2 .a2-selall{display:grid;grid-template-columns:26px 52px minmax(0,1fr);align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:start;font:inherit;color:var(--a2-ink);background:#fff;border:1px solid var(--a2-line);border-radius:14px;padding:8px 12px;min-height:68px;cursor:pointer;touch-action:manipulation}.adm2 .a2-selall{grid-template-columns:26px minmax(0,1fr) auto;min-height:48px;font-weight:700}.adm2 .a2-selall small{color:var(--a2-muted);font-weight:500}",
    ".adm2 .a2-selrow i,.adm2 .a2-selall i{width:24px;height:24px;border-radius:50%;border:2px solid #B8C1C8;box-sizing:border-box;background:#fff}.adm2 .a2-selrow[aria-checked=true] i,.adm2 .a2-selall[aria-pressed=true] i{border-color:#0E9F7B;background:#0E9F7B url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 10.5l3.4 3.4L15 7'/%3E%3C/svg%3E\") center/16px no-repeat}.adm2 .a2-selrow[aria-checked=true]{border-color:#0E9F7B;background:#F0FAF6}",
    ".adm2 .a2-selrow .im{width:52px;height:52px;border-radius:10px;overflow:hidden;border:1px solid var(--a2-line);background:#fff}.adm2 .a2-selrow .im img{width:100%;height:100%;object-fit:contain}.adm2 .a2-selrow .tx{min-width:0;display:grid;gap:2px}.adm2 .a2-selrow b{font-size:15px;line-height:1.4;font-weight:600}.adm2 .a2-selrow small{color:var(--a2-muted);font-size:13px}.adm2 .a2-selto{margin:0;font-size:15px}",
    ".adm2 .selecting>.card:not(:has(#aQ)),.adm2 .selecting .card>.hint,.adm2 .selecting #offProds,.adm2 .selecting #addProd,.adm2 .selecting [data-selmode]{display:none!important}.adm2 .selecting>.card:has(#aQ){position:sticky;top:var(--a2-top,57px);z-index:5;padding-block:10px!important;box-shadow:0 6px 14px rgba(20,32,43,.06)}.adm2 .selecting .adm-tools{margin:0}",
    ".adm2 .a2-cat{display:grid!important;grid-template-columns:56px minmax(0,1fr) auto!important;gap:8px 12px!important;align-items:center;min-width:0}.adm2 .a2-cat .a2-ct{min-width:0;display:grid;gap:2px}.adm2 .a2-cat .a2-ct b{font-size:16px}.adm2 .a2-cat .a2-ct small{color:var(--a2-muted);font-size:13.5px}.adm2 .a2-cat .mv{grid-column:3!important;grid-row:1}.adm2 .a2-cat .cat-go,.adm2 .a2-cd{grid-column:1/-1!important}.adm2 .a2-cat .cat-go .btn{flex:1;min-height:44px}.adm2 .a2-cd summary{min-height:40px;display:flex;align-items:center;cursor:pointer;font-weight:600;font-size:14px;color:var(--a2-muted);list-style:none}.adm2 .a2-cd summary::after{content:'';width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin-inline-start:8px}.adm2 .a2-cd[open] summary::after{transform:rotate(-135deg)}.adm2 .a2-cd label{display:grid;gap:4px;margin-bottom:10px}.adm2 .a2-cd label.chk{display:flex;gap:8px;align-items:flex-start;white-space:normal}.adm2 .a2-cd input:not([type=checkbox]){width:100%;box-sizing:border-box}",
    ".adm2 .selecting{padding-bottom:84px}.adm2 .a2-selbar{position:fixed;z-index:32;inset-inline:calc(248px + 24px) 24px;margin-inline:auto;max-width:560px;bottom:calc(16px + var(--sa-bottom,0px));background:#fff;border:1px solid var(--a2-line);border-radius:18px;box-shadow:0 8px 28px rgba(20,32,43,.18);padding:8px;display:flex;align-items:center;gap:8px;box-sizing:border-box}.adm2 .a2-selbar button{font:inherit;font-weight:700;font-size:15px;min-height:48px;border-radius:12px;border:0;padding:0 14px;cursor:pointer;background:transparent;color:var(--a2-ink)}.adm2 .a2-selbar .go{flex:1;min-width:0;background:#0E7A5F;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.adm2 .a2-selbar button:disabled{opacity:.45;cursor:default}.adm2 .a2-selbar .n{white-space:nowrap;background:#F2F4F6}.adm2 .a2-selbar .n span{font-weight:500;font-size:14px}",
    ".adm2:has(.selecting:not([hidden])) .a2-savebar{bottom:calc(92px + var(--sa-bottom,0px))}",
    ".adm2 .mvs{position:fixed;inset:0;z-index:60;background:rgba(20,32,43,.45);display:flex;align-items:flex-end;justify-content:center}.adm2 .mvs-in{background:#fff;color:var(--a2-ink);width:100%;max-width:640px;max-height:88vh;max-height:88dvh;border-radius:22px 22px 0 0;display:flex;flex-direction:column;box-sizing:border-box;padding:14px 14px calc(14px + var(--sa-bottom,0px))}.adm2 .mvs-h{display:flex;align-items:center;gap:10px}.adm2 .mvs-h>div{flex:1;min-width:0;display:grid}.adm2 .mvs-h b{font-size:18px}.adm2 .mvs-h small{color:var(--a2-muted);font-size:14px}.adm2 .mvs-b{font:inherit;font-weight:700;font-size:14px;min-height:44px;padding:0 14px;border:0;border-radius:12px;background:#F2F4F6;color:var(--a2-ink);cursor:pointer}",
    ".adm2 .mvs-th{display:flex;gap:6px;align-items:center;padding:10px 0;overflow:hidden}.adm2 .mvs-th img{flex:none;width:38px;height:38px;object-fit:contain;border:1px solid var(--a2-line);border-radius:8px;background:#fff}.adm2 .mvs-th em{font-style:normal;color:var(--a2-muted);font-size:14px}.adm2 .mvs-g{overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;overscroll-behavior:contain}.adm2 .mvs-g button{font:inherit;display:grid;justify-items:center;align-content:start;gap:3px;padding:10px 6px;border:1px solid var(--a2-line);border-radius:14px;background:#fff;color:var(--a2-ink);cursor:pointer;min-width:0}.adm2 .mvs-g img{width:52px;height:52px;object-fit:contain}.adm2 .mvs-g b{font-size:14px;line-height:1.35}.adm2 .mvs-g small{color:var(--a2-muted);font-size:12.5px}.adm2 .mvs-l{overflow-y:auto;display:grid;gap:8px}.adm2 .mvs-l button{font:inherit;text-align:start;min-height:54px;padding:0 16px;border:1px solid var(--a2-line);border-radius:14px;background:#fff;color:var(--a2-ink);font-size:16px;cursor:pointer}.adm2 .mvs button:active{background:#F0FAF6;border-color:#0E9F7B}.adm2 .cat-go{display:flex;gap:8px;flex-wrap:wrap}",
    ".adm2 .a2-mini.off{opacity:1}.adm2 .a2-mini.off .a2-pn b{color:var(--a2-muted)}",
    ".adm2 #aProds>p,.adm2 #aProds>button,.adm2 .a2-full{grid-column:1/-1}",
    ".adm2 .openbox{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px}.adm2 .openbox>button{width:auto!important;min-width:170px}",
    ".adm2 .a2-full{scroll-margin-top:72px}.adm2 .a2-full{border:2px solid var(--a2-brand)!important;border-radius:var(--a2-r)!important;background:var(--a2-card)}",
    ".adm2 .a2-fullhead{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid var(--a2-line);padding-bottom:8px;margin-bottom:4px}.adm2 .a2-fullhead b{font-size:15px}",
    /* شريط الحفظ العائم */
    ".adm2 .a2-savebar{position:fixed;z-index:31;inset-inline:calc(248px + 24px) 24px;margin-inline:auto;width:fit-content;max-width:min(520px,calc(100% - 24px));bottom:calc(16px + var(--sa-bottom,0px));background:var(--a2-ink);color:#fff;border-radius:14px;padding:6px 8px 6px 14px;padding-inline:14px 8px;min-height:44px;box-sizing:border-box;display:flex;align-items:center;gap:8px;box-shadow:0 8px 24px rgba(20,32,43,.22)}.adm2 .a2-savebar[hidden]{display:none}",
    ".adm2 .a2-savebar span{font-weight:600;font-size:14px;line-height:1.5;padding-inline-end:6px}.adm2 .a2-savebar button{flex:none;min-height:36px;border:0;border-radius:10px;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-size:14px;font-weight:700;padding:0 14px;cursor:pointer}.adm2 .a2-savebar button[hidden]{display:none}.adm2 .a2-savebar button:disabled{opacity:.6}",
    ".adm2 .a2-chg{grid-column:1/-1;display:flex;align-items:flex-start;gap:6px;margin:8px 0 0;padding:7px 10px;border-radius:9px;background:#E7F5EF;color:#0B5B43;font-size:13px;font-weight:600;line-height:1.5}.adm2 .a2-chg svg{width:16px;height:16px;flex:none;margin-top:2px}.adm2 .a2-chg span{min-width:0;flex:1;overflow-wrap:anywhere}.adm2 .a2-chg.wait{background:#F2F4F6;color:var(--a2-muted)}.adm2 .a2-chg button{flex:none;align-self:center;font:inherit;font-weight:700;min-height:36px;margin:-3px 0;padding:0 14px;border:1px solid #9FD3BF;border-radius:9px;background:#fff;color:#0B5B43;cursor:pointer}.adm2 .a2-chg button:disabled{opacity:.5}",
    ".adm2 .a2-savebar[data-st=hold] button:not(.no){background:var(--a2-hot)}.adm2 .a2-savebar[data-st=err]{background:#9B1C1C}.adm2 .a2-savebar button:focus-visible{outline:3px solid #fff;outline-offset:1px}",
    /* الشريط السفلي (جوال) */
    ".adm2 .a2-tabs{display:none}",
    "@media(max-width:980px){.adm2 .pp-foot{bottom:calc(64px + var(--sa-bottom,0px));background:var(--a2-bg)}}",
    "@media (max-width:980px){",
    ".adm2{grid-template-columns:minmax(0,1fr);width:100%;max-width:100vw;overflow-x:clip}.adm2 .adm-main{min-width:0;width:100%}",
    ".adm2 .adm-top{flex-wrap:wrap;row-gap:4px}.adm2 #aStatus{order:5;flex-basis:100%;font-size:12.5px;margin:0}",
    ".adm2 .adm-top{padding:10px max(16px,var(--sa-left,0px));padding-top:calc(10px + var(--sa-top,0px));min-height:56px}.adm2 .adm-title h1{font-size:18px}.adm2 .admin-page-hint{display:none}",
    ".adm2 #oaSnd{width:40px;padding:0!important;font-size:0!important}.adm2 #oaSnd::before{content:attr(data-ic);font-size:18px}",
    ".adm2 .adm-body{padding:14px 12px calc(96px + var(--sa-bottom,0px))}",
    ".adm2 .card{padding:14px;border-radius:12px}",
    ".adm2 .a2-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));position:fixed;z-index:30;inset:auto 0 0 0;background:var(--a2-card);border-top:1px solid var(--a2-line);padding:6px 4px calc(6px + var(--sa-bottom,0px))}",
    ".adm2 .a2-tabs button{background:none;border:0;font:inherit;color:var(--a2-muted);display:grid;justify-items:center;gap:2px;font-size:11px;font-weight:700;min-height:50px;padding:4px 0;cursor:pointer;position:relative}",
    ".adm2 .a2-tabs svg{width:22px;height:22px}.adm2 .a2-tabs button[aria-current=page]{color:var(--a2-brand)}.adm2 .a2-tabs button[aria-current=page] svg{stroke-width:2.4}",
    ".adm2 .a2-tabs .dot{position:absolute;top:4px;inset-inline-end:calc(50% - 18px);min-width:16px;height:16px;border-radius:8px;background:var(--a2-hot);color:#fff;font-size:10px;line-height:16px;padding:0 4px}",
    ".adm2 .a2-savebar{inset-inline:12px;bottom:calc(74px + var(--sa-bottom,0px))}.adm2 .selecting #aCat{grid-column:1/-1;flex:1 1 100%;width:100%}.adm2 .a2-full{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}.adm2 .a2-full>.imgbtn{grid-column:1/-1;width:84px;height:84px}.adm2 .a2-full .wide{grid-column:1/-1!important}.adm2 .a2-selbar{inset-inline:10px;bottom:calc(8px + var(--sa-bottom,0px))}",
    /* القائمة الكاملة (المزيد) */
    ".adm2.admin-menu-open .adm-side{position:fixed;inset:0;z-index:60;width:auto;max-width:none;height:100%;overflow:auto;padding:calc(16px + var(--sa-top,0px)) 16px calc(24px + var(--sa-bottom,0px));transform:none}",
    ".adm2 .admin-menu-close{background:rgba(255,255,255,.1)!important;color:#fff!important;border:0}",
    ".adm2.admin-menu-open .adm-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.adm2.admin-menu-open .admin-nav-group:not([hidden]),.adm2.admin-menu-open .admin-group-links{display:contents}.adm2.admin-menu-open .admin-nav-group>h2{display:none}",
    ".adm2.admin-menu-open .adm-nav .admin-group-links button{min-height:56px;background:rgba(255,255,255,.05);align-items:center}",
    ".adm2 .admin-task-grid{grid-template-columns:repeat(2,minmax(0,1fr))}",
    ".adm2 .openbox{grid-template-columns:auto minmax(0,1fr)}.adm2 .openbox>button{grid-column:1/-1;width:100%!important}",
    ".adm2 .a2-mini{grid-template-columns:48px minmax(0,1fr) 78px 46px;grid-template-areas:'img name price sw';row-gap:0}",
    ".adm2 .a2-mini .imgbtn{grid-area:img;width:48px;height:48px}.adm2 .a2-mini .a2-pn{grid-area:name}.adm2 .a2-mini .a2-price{grid-area:price}.adm2 .a2-mini .a2-sw{grid-area:sw}.adm2 .a2-mini .a2-edit{display:none}",
    ".adm2 .a2-mini .a2-price span{display:none}",
    "}",
    "@media (prefers-reduced-motion:reduce){.adm2 .a2-sw span,.adm2 .a2-sw span::after{transition:none}}"
  ].join("\n");
  var a2Obs = null;
  function a2Tabs(){ return supervisorOnly() ? [["over", "الرئيسية", "home"], ["olist", "الطلبات", "cart"], ["cust", "الزبائن", "user"], ["rates", "الآراء", "spark"]] : A2_TABS; }
  function a2Sync(){
    var root = document.querySelector(".adm2"); if (!root) return;
    var pg = adminPageOf(aTab), first = pg && pg.subs[0][0], inTabs = false;
    root.querySelectorAll(".a2-tabs [data-apage]").forEach(function(b){ if (b.dataset.apage === first) inTabs = true; });
    root.querySelectorAll(".a2-tabs [data-a2more]").forEach(function(b){ if (!inTabs) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    asUi();
    var late = $("lateCount"), dot = root.querySelector(".a2-tabs [data-apage=olist] .dot"), n = late ? parseInt(late.textContent, 10) : 0;
    if (dot) { dot.hidden = !(n > 0); dot.textContent = n > 9 ? "9+" : String(n || ""); }
    if (late && late.hidden !== !(n > 0)) late.hidden = !(n > 0);
    var sb = $("oaSnd"); if (sb) { var icn = (sb.textContent.match(/^\S+/) || [""])[0]; if (sb.dataset.ic !== icn) sb.dataset.ic = icn; sb.title = sb.textContent; if (!sb.__a2 && a2Obs) { sb.__a2 = 1; a2Obs.observe(sb, { childList: true, characterData: true, subtree: true }); } }
  }
  function adm2(){
    var root = document.querySelector(".adm[data-simple-admin]"); if (!root || root.classList.contains("adm2")) return;
    if (!$("a2css")) { var st = document.createElement("style"); st.id = "a2css"; st.textContent = A2_CSS.replace(/\.adm2/g, ".adm.adm2[data-simple-admin]"); document.head.appendChild(st); }
    root.classList.add("adm2");
    // القائمة الجانبية: كل المجموعات مفتوحة (بدون طي)
    root.querySelectorAll(".adm-nav details.admin-nav-group").forEach(function(d){
      var s = document.createElement("section"); s.className = d.className; s.dataset.primary = "false";
      var h = document.createElement("h2"); h.textContent = d.querySelector("summary").textContent; s.appendChild(h);
      Array.prototype.slice.call(d.children).forEach(function(c){ if (c.tagName !== "SUMMARY") s.appendChild(c); }); d.replaceWith(s);
    });
    var side = root.querySelector(".adm-side"), exit = $("toStore"), lo = $("adminLogout");
    if (side && !side.querySelector(".a2-sidefoot")) {
      var foot = document.createElement("div"); foot.className = "a2-sidefoot"; side.appendChild(foot);
      if (exit) foot.appendChild(exit);
      if (lo) { var b2 = document.createElement("button"); b2.type = "button"; b2.innerHTML = ic("back") + "<span>تسجيل الخروج</span>"; b2.onclick = function(){ lo.click(); }; foot.appendChild(b2); }
    }
    if ($("aImport")) foldAdminCard($("aImport"), "استيراد الأصناف من ملف نقطة البيع (Excel)", false);
    // حالة الحفظ التلقائي (تطلع وقت الحفظ وبعده مع «تراجع»)
    var bar = document.createElement("div"); bar.className = "a2-savebar"; bar.hidden = true; bar.setAttribute("role", "status");
    bar.innerHTML = '<span></span><button type="button"></button><button type="button" class="no">إلغاء</button>';
    bar.querySelectorAll("button")[0].onclick = asBtn; bar.querySelectorAll("button")[1].onclick = asCancel;
    root.appendChild(bar);
    // الشريط السفلي للجوال
    var tabs = document.createElement("nav"); tabs.className = "a2-tabs"; tabs.setAttribute("aria-label", "أقسام الإدارة الرئيسية");
    tabs.innerHTML = a2Tabs().map(function(x){ var pg = adminPageOf(x[0]); return '<button type="button" data-apage="' + (pg ? pg.subs[0][0] : x[0]) + '">' + ic(x[2]) + '<span>' + x[1] + '</span>' + (x[0] === "olist" ? '<i class="dot" hidden></i>' : '') + '</button>'; }).join("") +
      '<button type="button" data-a2more>' + ic("grid") + '<span>المزيد</span></button>';
    tabs.querySelector("[data-a2more]").onclick = function(){ toggleAdminMenu(true); };
    root.appendChild(tabs);
    if (a2Obs) a2Obs.disconnect();
    a2Obs = new MutationObserver(a2Sync);
    ["aState", "aSave", "lateCount"].forEach(function(id){ var el = $(id); if (el) a2Obs.observe(el, { childList: true, characterData: true, subtree: true, attributes: true }); });
    var top = root.querySelector(".adm-top"); if (top) a2Obs.observe(top, { childList: true });
    Array.prototype.forEach.call(document.querySelectorAll("[data-atab]"), function(b){ if (b.dataset.atab === aTab) b.setAttribute("aria-current", "page"); });
    admStack = []; syncAdminChrome(); a2Sync();
    var ns = $("adminSectionSearch"); if (ns) ns.oninput();
  }
  // الرئيسية: الأرقام وآخر الطلبات أول شي، والاختصارات بعدها
  function a2Over(){
    var box = $("aOver"); if (!box || !document.querySelector(".adm2")) return;
    var latest = $("aOrders") && $("aOrders").closest(".card"), start = box.querySelector(".admin-start"), open = box.querySelector(".openbox");
    if (latest) { box.prepend(latest); var h = latest.querySelector("h2"); if (h && !latest.querySelector(".a2-hello")) { var d = new Date(), hr = d.getHours(); h.parentElement.outerHTML = '<div class="a2-hello"><h2>' + (hr < 12 ? "صباح الخير" : "مساء الخير") + '</h2><span>' + d.toLocaleDateString("ar-SA-u-nu-latn", { weekday: "long", day: "numeric", month: "long" }) + '</span></div>'; } }
    if (open && latest) latest.after(open);
    if (start) box.append(start);
  }
  ADMX = { flush: asFlush, adminShell: adminShell, showTab: showTab, loadDrvLoc: loadDrvLoc, publish: publish, renderOList: renderOList, oFind: oFind, openOrder: openOrder, loadToday: loadToday, renderStaff: renderStaff, adm2: adm2, drvCards: drvCards };

  /* ---------- تنبيه الطلب الجديد داخل لوحة الإدارة بصوت (طلب المالك ١٥ نوفمبر ٢٠٢٦) ----------
     كل ١٠ ثواني نسأل الخادم عن آخر الطلبات؛ أي طلب جديد من الزبون (مو اللي تدخله أنت) يطلع له شريط فوق وصوت يتكرر لين تضغط «تمام».
     الصوت يحتاج أن الصفحة مفتوحة وقدامك (المتصفح يوقف الصوت لو الصفحة بالخلفية أو الشاشة مقفلة). لو تبي إشعار والشاشة مقفلة فعّل «الإشعارات» من تبويب الإشعارات. */
  var oa = { seen: null, pending: [], on: true, ring: 0, busy: false, title: "" };
  try { oa.on = localStorage.getItem("ohod-admin-sound") !== "0"; } catch(e){}
  // تطبيق أندرويد (WebView) والمتصفحات يمنعون الصوت لين تلمس الشاشة مرة: أول لمسة داخل لوحة الإدارة تفتح الصوت (نشغّل نغمة صامتة)
  function oaUnlock(){
    try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.resume) audioCtx.resume();
      var b = audioCtx.createBuffer(1, 1, 22050), src = audioCtx.createBufferSource(); src.buffer = b; src.connect(audioCtx.destination); src.start(0); } catch(e){}
    oaUi();
  }
  ["touchstart", "pointerdown", "click", "keydown"].forEach(function(ev){ document.addEventListener(ev, function(){ if (mode === "admin" && (!audioCtx || audioCtx.state !== "running")) oaUnlock(); }, true); });
  function oaChime(){
    if (!oa.on) return;
    try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.resume) audioCtx.resume();
      [[0, 784], [0.18, 988], [0.36, 1175], [0.62, 784], [0.8, 988], [0.98, 1175]].forEach(function(n){ var t0 = audioCtx.currentTime + n[0], o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = "triangle"; o.frequency.value = n[1]; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.6, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
        o.connect(g); g.connect(audioCtx.destination); o.start(t0); o.stop(t0 + 0.32); });
    } catch(e){}
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch(e){}
  }
  function oaUi(){
    if (mode !== "admin") return;
    var top = document.querySelector(".adm-top"), b = $("oaSnd");
    if (top && !b) { b = document.createElement("button"); b.id = "oaSnd"; b.type = "button"; b.className = "btn btn-soft"; b.style.cssText = "min-height:36px;padding:4px 12px;font-size:.82rem"; top.appendChild(b);
      b.addEventListener("click", function(){ oa.on = !oa.on; try { localStorage.setItem("ohod-admin-sound", oa.on ? "1" : "0"); } catch(e){} if (oa.on) oaChime(); else oaStop(); oaUi(); }); }
    if (b) b.textContent = !oa.on ? "🔕 الصوت متوقف" : (audioCtx && audioCtx.state === "running") ? "🔔 صوت الطلبات يعمل" : "🔔 المس الشاشة لتفعيل الصوت";
    var bar = $("oaBar");
    if (!oa.pending.length) { if (bar) bar.remove(); return; }
    if (!bar) { bar = document.createElement("div"); bar.id = "oaBar"; bar.setAttribute("role", "alert");
      bar.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:200;background:#0E8A6A;color:#fff;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.25)";
      document.body.appendChild(bar); }
    var o = oa.pending[oa.pending.length - 1];
    bar.innerHTML = '<span style="flex:1;min-width:180px">🛎 طلب جديد ' + esc(o.no) + (o.total ? ' · ' + num(o.total) + ' ر.س' : '') + (o.name ? ' · ' + esc(o.name) : '') + (oa.pending.length > 1 ? ' (و ' + num(oa.pending.length - 1) + ' غيره)' : '') + '</span>' +
      '<button type="button" class="btn" id="oaOpen" style="background:#fff;color:#0E8A6A;min-height:38px">افتح الطلبات</button><button type="button" class="btn" id="oaOk" style="background:rgba(255,255,255,.2);color:#fff;min-height:38px">حسنًا</button>';
    bar.querySelector("#oaOk").onclick = oaStop; bar.querySelector("#oaOpen").onclick = function(){ oaStop(); if (typeof showTab === "function") { oState.list = null; showTab("olist"); if (typeof renderOList === "function") renderOList(); } };
  }
  function oaStop(){ oa.pending = []; clearInterval(oa.ring); oa.ring = 0; if (oa.title) { document.title = oa.title; oa.title = ""; } oaUi(); }
  function oaPoll(){
    if (mode !== "admin" || !adminPin || oa.busy || !apiUrl()) return;
    if (staffAuth && ["cashier", "preparer"].indexOf(staffAuth.user.role) > -1) return;
    oa.busy = true; oaUi();
    api("/admin/orders", { pin: adminPin, limit: 20, since: Date.now() - 36 * 3600e3, src: "online" }).then(function(j){
      oa.busy = false; if (!j || !j.ok || !j.orders) return;
      var fresh = [];
      if (oa.seen === null) { oa.seen = {}; j.orders.forEach(function(o){ oa.seen[o.no] = 1; }); return; }
      j.orders.forEach(function(o){ if (!oa.seen[o.no]) { oa.seen[o.no] = 1; if ((o.src === "web" || !o.src) && o.status === "new") fresh.push(o); } });
      if (!fresh.length) return;
      oa.pending = oa.pending.concat(fresh.reverse()); if (!oa.title) oa.title = document.title; document.title = "🛎 طلب جديد · " + oa.title;
      oaChime(); clearInterval(oa.ring); var n = 0; oa.ring = setInterval(function(){ if (++n > 14 || !oa.pending.length) { clearInterval(oa.ring); oa.ring = 0; return; } oaChime(); }, 8000);
      oaUi(); oState.at = 0; if (aTab === "olist" && !$("oSheet") && typeof renderOList === "function") renderOList();
    }).catch(function(){ oa.busy = false; });
  }
  if (!window.__oaTimer) { window.__oaTimer = setInterval(function(){ if (mode === "admin" && adminPin && aTab === "olist" && !$("oSheet") && !document.hidden && Date.now() - (oState.at || 0) > 30000 && typeof renderOList === "function") renderOList(); if (mode === "admin" && adminPin) oaPoll(); else if (oa.seen !== null || oa.pending.length) { oa.seen = null; oaStop(); } }, 10000); }
  oa.seen = null; setTimeout(function(){ oaUi(); oaPoll(); }, 1500);

  /* منتجات خاصة (طلب المالك ١٩ نوفمبر ٢٠٢٦): data.json → drafts. ما تنعرض للزبائن بالموقع ولا التطبيقات، تظهر هنا بس للمالك.
     «انشره» ينقله للمنتجات العادية (وينحفظ لحاله) */
  function renderDrafts(){
    var box = $("aDrafts"); if (!box || !draft) return;
    var L = Array.isArray(draft.drafts) ? draft.drafts : [];
    if (!L.length) { box.hidden = true; return; }
    box.hidden = false;
    var o = box.querySelector("details"); o = !!(o && o.open);   // مطوية: كانت تنزّل البحث شاشتين تحت
    box.innerHTML = '<details' + (o ? ' open' : '') + '><summary style="cursor:pointer;font-weight:700;min-height:32px;display:flex;align-items:center">منتجات مخفية عن الزبائن (' + num(L.length) + ')</summary><p class="hint">لا تُعرض للزبائن. أضف الصورة وراجع السعر، ثم اضغط «انشره» ليظهر في الموقع.</p>' +
      '<div style="display:grid;gap:6px">' + L.map(function(x, i){ return '<div style="display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:12px;padding:8px 10px"><span style="flex:1;font-weight:700">' + esc(x.name) + ' <small class="hint">' + esc(x.unit || "") + '</small></span><b>' + num(x.price) + ' ر.س</b><button class="btn btn-soft sm" type="button" data-pubdraft="' + i + '">انشره</button></div>'; }).join("") + '</div></details>';
  }
  document.addEventListener("click", function(e){ var b = e.target.closest && e.target.closest("[data-pubdraft]"); if (!b || mode !== "admin" || !draft) return;
    var i = Number(b.dataset.pubdraft), x = draft.drafts[i]; if (!x) return;
    draft.drafts.splice(i, 1); var np = JSON.parse(JSON.stringify(x)); np.stock = true; draft.products.unshift(np);
    markDirty(); renderDrafts(); if (typeof renderAProds === "function") renderAProds(); });
  setTimeout(renderDrafts, 0);

  /* ---------- «الوصفات والميزات» (المالك ٢٤ ديسمبر ٢٠٢٦: نضيف وصفات وحاجات جديدة بدون تحديث للتطبيق) ----------
     كل شي هنا ينحفظ في data.json ويقراه الموقع والتطبيق:
     store.cook الوصفات (off مخفية، img صورة مرفوعة) · store.featOff ميزات مطفية بالموقع · store.app.off مطفية بالتطبيق
     store.svc = {t, order, items:[{id:"x_…", t, s, img, go, site, app}]} صف «خلّها على أحد» · store.pages صفحات جديدة */
  var kitOpen = "", kitPick = "";
  var KIT_F = [["cook", "وصفات أحد", "يختار الزبون وصفة وتُضاف مقاديرها إلى السلة"], ["house", "قائمة مشترياتي", "يحفظ الزبون منتجاته لطلباته القادمة"], ["gift", "اطلب لبيتك", "يطلب وهو خارج المنزل، ويصل الطلب إلى بيته"]];
  function kitImgs(st){ var o = []; (st.cook || []).forEach(function(d){ o.push(d.img); }); ((st.svc && st.svc.items) || []).forEach(function(x){ o.push(x.img); }); (st.pages || []).forEach(function(p){ (p.blocks || []).forEach(function(b){ o.push(b.img); }); }); var up = (st.app || {}).update; ((st.app || {}).bans || []).forEach(function(x){ o.push(x.img); }); if (up) { o.push(up.img); (up.items || []).forEach(function(x){ o.push(x.img); }); } return o.filter(Boolean); }
  // تنبيه التحديث: نافذة في التطبيق (من 1.3) لكل نسخة أقدم من v، وبنر للنسخ اللي ما فيها النافذة. ban = بنر المحل العادي (للمحدّثين، ويرجع مع الإيقاف)
  var KIT_UB = "ban/update.webp?v=1";
  function kitUpd(){ var A = draft.store.app = draft.store.app || {}; if (!A.update) A.update = { v: "1.3", t: "نزل تحديث جديد", s: "فيه ميزات جديدة تنتظرك. حدّث التطبيق وجرّبها.", img: "ban/art-bag.webp", days: 3, items: [] }; return A.update; }
  function kitUpdOn(on){ var A = draft.store.app, u = kitUpd(), b = A.banImg = A.banImg || {}; if (!on) delete u.force; if (on) { u.on = 1; if (b.launch !== KIT_UB) { u.ban = b.launch || ""; b.launch = KIT_UB; } } else { delete u.on; if (b.launch === KIT_UB) { if (u.ban) b.launch = u.ban; else delete b.launch; } delete u.ban; } }
  function kitBans(){ var A = draft.store.app = draft.store.app || {}; if (!Array.isArray(A.bans)) A.bans = []; return A.bans; }
  function kitBansHTML(){ var B = kitBans(); return '<div class="card"><h2>لافتات التطبيق</h2><p class="hint">تظهر كأول اللافتات في رئيسية التطبيق من الإصدار 1.3 فما فوق. الصورة أفقية، ويفضّل مقاس 1083 × 528.</p>' + (B.length ? '<ul class="kt-l">' + B.map(function(x, i){
      return '<li class="kt-r"><div class="kt-ed kt-t kt-bn">' + kitPhoto(kitSrc(x.img), "bans:" + x.id) + '<div class="kt-2"><label class="kt-f">اسم اللافتة<input data-ki="xt" data-id="' + x.id + '" value="' + esc(x.t || "") + '"></label><label class="kt-f">عند الضغط تفتح' + kitGoSel('data-kc="xgo" data-id="' + x.id + '"', x.go) + '</label></div><div class="kt-foot">' + kitSw('data-kc="ban" data-id="' + x.id + '"', !x.off, x.off ? "مخفي" : "ظاهر") + kitMove("bans", x.id, i, B.length) + '<button type="button" class="linkbtn kt-x" data-k="del" data-t="bans" data-id="' + x.id + '">حذف</button></div></div></li>'; }).join("") + '</ul>' : '') + '<p></p><button type="button" class="btn btn-brand" data-k="add" data-t="bans">＋ أضف لافتة</button></div>'; }
  function kitUpdHTML(){ var u = kitUpd();
    return '<div class="card"><h2>تنبيه تحديث التطبيق</h2><p class="hint">يُعلم الزبون بتوفر إصدار جديد. شغّله <b>بعد توفر الإصدار في App Store</b>، وليس قبل ذلك. ومن حدّث التطبيق لن يظهر له التنبيه.</p>' + kitSw('data-kc="upon"', !!u.on, u.on ? "نشط" : "متوقف") + (u.on ? '<br>' + kitSw('data-kc="uforce"', !!u.force, "إلزامي: لا يمكنه المتابعة حتى يُحدّث") + '<p class="hint">' + (u.force ? "<em>من كان إصداره أقدم من " + esc(u.v) + " يُغلق التطبيق لديه حتى يقوم بالتحديث.</em> من لديه طلب جارٍ يستطيع متابعته." : "دون إلزام: تظهر له النافذة مع خيار «لاحقًا».") + ' يعمل من الإصدار 1.3 فما فوق.</p>' : "") +
      '<div class="kt-ed">' + kitPhoto(kitSrc(u.img), "upd:upd") + '<div class="kt-2"><label class="kt-f">رقم الإصدار الجديد<input dir="ltr" inputmode="decimal" data-ki="uv" value="' + esc(u.v || "") + '" placeholder="1.4"></label><label class="kt-f">العنوان<input data-ki="ut" value="' + esc(u.t || "") + '"></label><label class="kt-f">السطر أسفله<input data-ki="us" value="' + esc(u.s || "") + '"></label></div><h3>ما الجديد (اختياري)</h3><p class="hint">إذا أردت ذكر ميزات معيّنة، أضف سطرًا لكل ميزة.</p>' +
      u.items.map(function(x){ return '<div class="kt-b">' + kitPhoto(kitSrc(x.img), "upd:" + x.id) + '<div class="kt-2"><label class="kt-f">الاسم<input data-ki="xt" data-id="' + x.id + '" value="' + esc(x.t || "") + '"></label><label class="kt-f">الشرح<input data-ki="xs" data-id="' + x.id + '" value="' + esc(x.s || "") + '"></label></div><div class="kt-foot"><button type="button" class="linkbtn kt-x" data-k="udel" data-id="' + x.id + '">إزالته</button></div></div>'; }).join("") +
      (u.items.length < 4 ? '<button type="button" class="btn btn-soft" data-k="uadd">＋ أضف سطرًا</button>' : '') + '</div></div>'; }
  function kitSvc(){ var st = draft.store; if (!st.svc) st.svc = { t: "خلّها على أحد" }; if (!Array.isArray(st.svc.items)) st.svc.items = []; return st.svc; }
  function kitOff(where, id, on){ var st = draft.store, o = where === "app" ? (st.app = st.app || {}) : st, k = where === "app" ? "off" : "featOff", L = (o[k] || []).filter(function(x){ return x !== id; }); if (!on) L.push(id); if (L.length) o[k] = L; else delete o[k]; }
  function kitIsOn(where, id){ var L = where === "app" ? (draft.store.app || {}).off : draft.store.featOff; return (L || []).indexOf(id) < 0; }
  function kitSrc(k){ return !k ? "" : isPath(k) || /^ban\//.test(k) ? k : draft.imgs[k] || ""; }
  function kitDishSrc(d){ if (kitSrc(d.img)) return kitSrc(d.img); if (!/^r_/.test(d.id)) return "ban/dish-" + d.id + ".webp"; var it = (d.items || [])[0], p = it && dById((it.ids[0] || [])[0]); return p ? kitSrc(p.img) : ""; }
  // المنتج اللي ينضاف فعلاً: الأرخص لو «best»، وإلا أول واحد متوفر (نفس ckLines)
  function kitQ(it, x){ var p = dById(x[0]), v = it.a * 4 / x[1]; return p && isW(p) ? Math.max(0.25, Math.ceil(v * 4 - 0.2) / 4) : Math.max(1, Math.ceil(v - 0.12)); }
  function kitMain(it){ var A = it.ids.filter(function(x){ var p = dById(x[0]); return p && p.stock !== false && !p.soon && p.price > 0; }), c = Infinity, o = A[0];
    if (it.best) A.forEach(function(x){ var t = kitQ(it, x) * dById(x[0]).price; if (t < c - 0.001) { c = t; o = x; } }); return o || it.ids[0]; }
  function kitProd(it){ var x = kitMain(it); return x && dById(x[0]); }
  function kitW(it){ var p = kitProd(it); return !!(p && isW(p)); }
  function kitQty(it){ var x = kitMain(it); return x ? kitQ(it, x) : 1; }
  function kitTot(d){ return (d.items || []).reduce(function(a, it){ var p = kitProd(it); return a + (p && !it.home ? p.price * kitQty(it) : 0); }, 0); }
  function kitBad(d){ var o = []; if (!String(d.name || "").trim()) o.push("اسمها"); if (!(d.items || []).some(function(it){ return !it.home && it.ids.some(function(x){ return dById(x[0]); }); })) o.push("المقادير"); if (!kitDishSrc(d) || (/^r_/.test(d.id) && !kitSrc(d.img))) o.push("الصورة"); if (!(d.steps || []).length) o.push("طريقة التحضير"); return o; }
  function kitSw(attr, on, label){ return '<label class="kt-sw"><input type="checkbox" ' + attr + (on ? ' checked' : '') + '><i aria-hidden="true"></i><span>' + label + '</span></label>'; }
  function kitMove(k, id, i, n){ return '<span class="kt-mv"><button type="button" class="btn btn-soft sm" data-k="up" data-t="' + k + '" data-id="' + id + '"' + (i ? '' : ' disabled') + ' aria-label="رفعها">↑</button><button type="button" class="btn btn-soft sm" data-k="dn" data-t="' + k + '" data-id="' + id + '"' + (i < n - 1 ? '' : ' disabled') + ' aria-label="تنزيلها">↓</button></span>'; }
  function kitPhoto(src, target){ return '<button type="button" class="kt-ph" data-k="photo" data-p="' + target + '">' + (src ? '<img src="' + esc(src) + '" alt="">' : '') + '<span>' + (src ? "تغيير الصورة" : "رفع صورة") + '</span></button>'; }
  function kitGoSel(attr, v){ var o = [["", "لا يفتح شيئًا"], ["offers", "العروض"], ["recipes", "وصفات أحد"], ["house", "قائمة مشترياتي"], ["gift", "اطلب لبيتك"]].concat((draft.store.pages || []).map(function(p){ return ["page:" + p.id, "صفحة: " + p.t]; }), draft.cats.map(function(c){ return ["cat:" + c.id, "قسم: " + c.name]; }));
    if (/^prod:/.test(v || "")) { var p = dById(v.slice(5)); o.push([v, "منتج: " + (p ? p.name : "محذوف")]); }
    return '<select ' + attr + '>' + o.map(function(x){ return '<option value="' + esc(x[0]) + '"' + (x[0] === (v || "") ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join("") + '<option value="@prod">منتج محدد…</option></select>'; }
  function kitRecipe(d, i, n){
    var open = kitOpen === d.id, bad = kitBad(d), src = kitDishSrc(d);
    var h = '<li class="kt-r"><div class="kt-top"><button type="button" class="kt-m" data-k="open" data-id="' + d.id + '" aria-expanded="' + open + '">' + (src ? '<img src="' + esc(src) + '" alt="">' : '<span class="kt-no"></span>') + '<span><b>' + esc(d.name || "وصفة بدون اسم") + '</b><small>' + (bad.length ? '<em>ينقصها: ' + bad.join("، ") + '</em>' : num((d.items || []).length) + " مقادير · " + mny(kitTot(d)) + " ر.س" + (d.min ? " · " + num(d.min) + " دقيقة" : "")) + '</small></span></button>' + kitSw('data-kc="on" data-id="' + d.id + '"', !d.off, d.off ? "مخفية" : "ظاهرة") + '</div>';
    if (!open) return h + '</li>';
    return h + '<div class="kt-ed">' + kitPhoto(src, "cook:" + d.id) +
      '<div class="kt-2"><label class="kt-f">اسم الوصفة<input data-ki="name" data-id="' + d.id + '" value="' + esc(d.name || "") + '" placeholder="مثال: مندي دجاج"></label><label class="kt-f">الاسم بالإنجليزية (اختياري)<input dir="ltr" data-ki="en" data-id="' + d.id + '" value="' + esc(d.en || "") + '"></label><label class="kt-f">تجهز خلال كم دقيقة<input type="number" min="0" inputmode="numeric" data-ki="min" data-id="' + d.id + '" value="' + (d.min || "") + '"></label></div>' +
      '<h3>المقادير</h3><p class="hint">المنتج الأول هو الذي يُضاف إلى السلة، والبقية بدائل عند نفاده. خيار «اختر الأرخص» يحدد أرخص بديل. وخيار «غير محسوب» يعني ظهوره مع المقادير دون احتسابه إلا إذا اختاره الزبون.</p><ul class="kt-its">' + (d.items || []).map(function(it, j){ var p = kitProd(it), w = kitW(it), at = ' data-id="' + d.id + '" data-j="' + j + '"';
        return '<li><button type="button" class="kt-pp" data-k="prod"' + at + ' aria-label="اختر المنتج">' + (p ? imgTag(p.img, "") : '＋') + '</button><div><input aria-label="اسم المقدار" data-ki="iname"' + at + ' value="' + esc(it.n || "") + '" placeholder="مثال: دجاج"><small>' + (p ? esc(p.name) + " · " + mny(p.price) + " ر.س" + (it.ids.length > 1 ? " · و" + num(it.ids.length - 1) + " بديل" : "") : '<em>اختر المنتج</em>') + '</small><span class="kt-q"><button type="button" class="btn btn-soft sm" data-k="qd"' + at + ' aria-label="إنقاص">−</button><b>' + num(kitQty(it)) + (w ? " كيلو" : "") + '</b><button type="button" class="btn btn-soft sm" data-k="qu"' + at + ' aria-label="زيادة">＋</button><label><input type="checkbox" data-kc="home"' + at + (it.home ? ' checked' : '') + '> غير محسوب</label>' + (it.ids.length > 1 ? '<label><input type="checkbox" data-kc="best"' + at + (it.best ? ' checked' : '') + '> اختر الأرخص</label>' : '') + '<button type="button" class="linkbtn kt-x" data-k="idel"' + at + '>إزالته</button></span></div></li>'; }).join("") + '</ul>' +
      '<button type="button" class="btn btn-soft" data-k="iadd" data-id="' + d.id + '">＋ أضف مقدارًا</button>' +
      '<label class="kt-f">طريقة التحضير (كل خطوة في سطر)<textarea rows="6" data-ki="steps" data-id="' + d.id + '">' + esc((d.steps || []).join("\n")) + '</textarea></label>' +
      '<div class="kt-foot">' + kitMove("cook", d.id, i, n) + '<button type="button" class="linkbtn kt-x" data-k="del" data-t="cook" data-id="' + d.id + '">حذف الوصفة</button></div></div></li>';
  }
  function kitTile(x, i, n){
    return '<li class="kt-r"><div class="kt-ed kt-t">' + kitPhoto(kitSrc(x.img), "svc:" + x.id) + '<div class="kt-2"><label class="kt-f">الاسم<input data-ki="xt" data-id="' + x.id + '" value="' + esc(x.t || "") + '" placeholder="مثال: عروض الجمعة"></label><label class="kt-f">سطر توضيحي (اختياري)<input data-ki="xs" data-id="' + x.id + '" value="' + esc(x.s || "") + '"></label><label class="kt-f">عند الضغط تفتح' + kitGoSel('data-kc="xgo" data-id="' + x.id + '"', x.go) + '</label></div>' +
      '<div class="kt-foot">' + kitSw('data-kc="xsite" data-id="' + x.id + '"', x.site, "الموقع") + kitSw('data-kc="xapp" data-id="' + x.id + '"', x.app, "التطبيق") + kitMove("svc", x.id, i, n) + '<button type="button" class="linkbtn kt-x" data-k="del" data-t="svc" data-id="' + x.id + '">حذف</button></div></div></li>';
  }
  var KIT_B = { img: "صورة", text: "نص", prods: "منتجات", recipes: "الوصفات", btn: "زر" };
  function kitPage(p, i, n){
    var open = kitOpen === p.id, used = kitSvc().items.some(function(x){ return x.go === "page:" + p.id; });
    var h = '<li class="kt-r"><div class="kt-top"><button type="button" class="kt-m" data-k="open" data-id="' + p.id + '" aria-expanded="' + open + '"><span><b>' + esc(p.t || "صفحة بدون عنوان") + '</b><small>' + num((p.blocks || []).length) + ' أجزاء' + (used ? "" : ' · <em>لا يوجد مربع يفتحها</em>') + '</small></span></button></div>';
    if (!open) return h + '</li>';
    return h + '<div class="kt-ed"><label class="kt-f">عنوان الصفحة<input data-ki="pt" data-id="' + p.id + '" value="' + esc(p.t || "") + '"></label>' +
      (p.blocks || []).map(function(b, j){ var at = ' data-id="' + p.id + '" data-j="' + j + '"', m = (p.blocks || []).length;
        return '<div class="kt-b"><div class="kt-bh"><b>' + KIT_B[b.k] + '</b><span class="kt-mv"><button type="button" class="btn btn-soft sm" data-k="bup"' + at + (j ? '' : ' disabled') + ' aria-label="رفعه">↑</button><button type="button" class="btn btn-soft sm" data-k="bdn"' + at + (j < m - 1 ? '' : ' disabled') + ' aria-label="تنزيله">↓</button><button type="button" class="linkbtn kt-x" data-k="bdel"' + at + '>إزالته</button></span></div>' +
          (b.k === "img" ? kitPhoto(kitSrc(b.img), "page:" + p.id + ":" + j) : '') +
          (b.k !== "img" && b.k !== "btn" ? '<label class="kt-f">العنوان<input data-ki="bh"' + at + ' value="' + esc(b.h || "") + '"></label>' : '') +
          (b.k === "text" ? '<label class="kt-f">النص<textarea rows="3" data-ki="bt"' + at + '>' + esc(b.t || "") + '</textarea></label>' : '') + (b.k === "btn" ? '<label class="kt-f">نص الزر<input data-ki="bt"' + at + ' value="' + esc(b.t || "") + '"></label>' : '') +
          (b.k === "prods" ? '<div class="kt-foot">' + thumbs(b.ids) + '<button type="button" class="btn btn-soft sm" data-k="bprods"' + at + '>اختر المنتجات</button></div>' : '') +
          (b.k === "img" || b.k === "btn" ? '<label class="kt-f">عند الضغط تفتح' + kitGoSel('data-kc="bgo"' + at, b.go) + '</label>' : '') + '</div>'; }).join("") +
      '<div class="kt-add"><span>أضف إلى الصفحة:</span>' + Object.keys(KIT_B).map(function(k){ return '<button type="button" class="btn btn-soft sm" data-k="badd" data-b="' + k + '" data-id="' + p.id + '">＋ ' + KIT_B[k] + '</button>'; }).join("") + '</div>' +
      '<div class="kt-foot"><button type="button" class="linkbtn kt-x" data-k="del" data-t="pages" data-id="' + p.id + '">حذف الصفحة</button></div></div></li>';
  }
  function renderKit(){
    var box = $("aKit"); if (!box) return; var st = draft.store, C = st.cook || [], X = kitSvc().items, P = st.pages || [], T = (st.labs || []).filter(function(l){ return l && l.id; });
    if (!$("ktCss")) { var s = document.createElement("style"); s.id = "ktCss"; s.textContent = [
      "#aKit{padding-bottom:96px}#aKit h2{margin:0 0 4px}#aKit h3{margin:18px 0 2px;font-size:16px}#aKit em{color:#A3261B;font-style:normal}.kt-l{list-style:none;margin:12px 0 0;padding:0}.kt-r{border-top:1px solid var(--line);padding:10px 0}.kt-r:first-child{border-top:0}.kt-top{display:flex;align-items:center;gap:10px}",
      ".kt-m{flex:1;min-width:0;display:flex;align-items:center;gap:12px;min-height:60px;background:none;border:0;padding:0;font:inherit;color:inherit;text-align:start;cursor:pointer}.kt-m>img,.kt-no{width:72px;height:60px;border-radius:12px;object-fit:cover;background:#F4F5F7;flex:none}.kt-m>span:last-child{display:grid;gap:2px;min-width:0}.kt-m b{font-size:16px}.kt-m small{color:#4A5560;font-size:13px;line-height:1.5}",
      ".kt-sw{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:13.5px;font-weight:700;cursor:pointer;white-space:nowrap}.kt-sw input{position:absolute;opacity:0;width:1px;height:1px}.kt-sw i{width:44px;height:26px;border-radius:13px;background:#C9CED4;position:relative;transition:background .15s;flex:none}.kt-sw i::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:inset-inline-start .15s}.kt-sw input:checked+i{background:#0E8A6A}.kt-sw input:checked+i::after{inset-inline-start:21px}.kt-sw input:focus-visible+i{outline:2px solid #17212B;outline-offset:2px}",
      ".kt-ed{display:grid;gap:12px;padding:14px 0 6px}.kt-ed>.btn{justify-self:start}.kt-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}.kt-f{display:grid;gap:5px;font-size:13.5px;font-weight:700}.kt-f input,.kt-f textarea,.kt-f select,.kt-its input:not([type=checkbox]){width:100%;min-height:46px;border:1px solid #C9CED4;border-radius:12px;background:#fff;color:inherit;font:inherit;font-weight:500;font-size:16px;padding:10px 12px}.kt-f textarea{line-height:1.7;resize:vertical}",
      ".kt-ph{justify-self:start;position:relative;width:170px;height:140px;border:1px dashed #9AA3AD;border-radius:16px;background:#F4F5F7;padding:0;overflow:hidden;font:inherit;cursor:pointer;display:grid;place-items:center}.kt-ph img{width:100%;height:100%;object-fit:cover}.kt-ph span{font-weight:700;font-size:13.5px}.kt-ph img+span{position:absolute;inset-inline:0;bottom:0;background:#fff;padding:7px}",
      ".kt-bn .kt-ph{width:min(100%,300px);height:auto;aspect-ratio:361/176}.kt-bn .kt-ph img+span{inset-inline:auto 8px;bottom:8px;border-radius:10px;padding:5px 12px;border:1px solid var(--line)}",
      ".kt-its{list-style:none;margin:0;padding:0;display:grid;gap:10px}.kt-its li{display:grid;grid-template-columns:68px minmax(0,1fr);gap:12px;border:1px solid var(--line);border-radius:14px;padding:10px}.kt-its small{display:block;font-size:13px;color:#4A5560;line-height:1.5;margin:5px 0}.kt-pp{width:68px;height:68px;border-radius:12px;border:1px solid var(--line);background:#fff;padding:4px;cursor:pointer;font-size:22px}.kt-pp img{width:100%;height:100%;object-fit:contain}.kt-q{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13.5px}.kt-q .btn{min-width:44px}.kt-q label{display:inline-flex;align-items:center;gap:6px;min-height:44px}.kt-q input{width:20px;height:20px}",
      ".kt-x{color:#A3261B;min-height:44px}.kt-foot,.kt-add,.kt-mv{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.kt-mv .btn{min-width:44px;min-height:40px}.kt-foot .kt-x{margin-inline-start:auto}.kt-b{display:grid;gap:10px;border:1px solid var(--line);border-radius:14px;padding:12px}.kt-bh{display:flex;justify-content:space-between;align-items:center}",
      ".kt-g{width:100%;border-collapse:collapse}.kt-g td,.kt-g th{padding:10px 0;border-top:1px solid var(--line);text-align:start;vertical-align:middle}.kt-g th{border:0;font-size:13px;color:#4A5560;padding-bottom:2px}.kt-g td:not(:first-child),.kt-g th:not(:first-child){width:64px;text-align:center}.kt-g .kt-sw span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.kt-g small{display:block;color:#4A5560;font-size:13px;line-height:1.5}"
    ].join("\n"); document.head.appendChild(s); }
    box.innerHTML = '<div class="card"><h2>تشغيل الميزات</h2><p class="hint">تعمل كل ميزة وتتوقف بشكل مستقل في الموقع والتطبيق دون الحاجة إلى تحديث. وتبدأ ميزات التطبيق بالظهور من إصداره الجديد.</p><table class="kt-g"><thead><tr><th></th><th>الموقع</th><th>التطبيق</th></tr></thead><tbody>' +
        KIT_F.map(function(f){ return '<tr><td><b>' + f[1] + '</b><small>' + f[2] + '</small></td><td>' + kitSw('data-kc="fsite" data-id="' + f[0] + '"', kitIsOn("site", f[0]), f[1] + " في الموقع") + '</td><td>' + kitSw('data-kc="fapp" data-id="' + f[0] + '"', kitIsOn("app", f[0]), f[1] + " في التطبيق") + '</td></tr>'; }).join("") + '</tbody></table>' +
        (T.length ? '<h3>تحت التجربة</h3><p class="hint">لا يراها إلا أنت من <a href="lab.html" target="_blank" rel="noopener">صفحة التجربة</a>.</p><ul class="kt-l">' + T.map(function(l){ return '<li class="kt-r"><div class="kt-top"><span style="flex:1"><b>' + esc(l.name) + '</b><br><small class="hint">' + esc(l.note || "") + '</small></span><button type="button" class="btn btn-soft sm" data-k="pub" data-id="' + esc(l.id) + '">انشرها للجميع</button></div></li>'; }).join("") + '</ul>' : '') + '</div>' +
      '<div class="card"><h2>الوصفات</h2><p class="hint">اضغط على الوصفة لعرض تفاصيلها. الترتيب هنا هو الترتيب نفسه الذي يظهر للزبون.</p><ul class="kt-l">' + C.map(function(d, i){ return kitRecipe(d, i, C.length); }).join("") + '</ul><button type="button" class="btn btn-brand" data-k="add" data-t="cook">＋ أضف وصفة</button></div>' +
      '<div class="card"><h2>صف «' + esc(kitSvc().t || "خلّها على أحد") + '»</h2><p class="hint">الصف الذي يضم وصفات أحد وقائمة مشترياتي واطلب لبيتك. أضف إليه مربعات جديدة تفتح قسمًا أو منتجًا أو صفحة.</p><label class="kt-f">عنوان الصف<input data-ki="svct" value="' + esc(kitSvc().t || "") + '"></label>' + (X.length ? '<ul class="kt-l">' + X.map(function(x, i){ return kitTile(x, i, X.length); }).join("") + '</ul>' : '') + '<p></p><button type="button" class="btn btn-brand" data-k="add" data-t="svc">＋ أضف مربعًا</button></div>' +
      '<div class="card"><h2>صفحات جديدة</h2><p class="hint">أنشئ صفحة تحتوي على صور ونصوص ومنتجات (مثل: تجهيزات رمضان)، ثم أضف لها مربعًا أعلاه لفتحها.</p>' + (P.length ? '<ul class="kt-l">' + P.map(function(p, i){ return kitPage(p, i, P.length); }).join("") + '</ul>' : '') + '<button type="button" class="btn btn-brand" data-k="add" data-t="pages">＋ أضف صفحة</button></div>' +
      kitBansHTML() + kitUpdHTML() + '<input type="file" id="ktFile" accept="image/*" hidden>';
    box.onclick = kitClick; box.oninput = kitInput; box.onchange = kitChange;
  }
  function kitFind(L, id){ return (L || []).filter(function(x){ return x.id === id; })[0]; }
  function kitAny(id){ var st = draft.store; if (id === "upd") return kitUpd(); return kitFind(kitBans(), id) || kitFind(kitUpd().items, id) || kitFind(st.cook, id) || kitFind(kitSvc().items, id) || kitFind(st.pages, id); }
  function kitDone(){ markDirty(); renderKit(); }
  function kitClick(e){ var b = e.target.closest("[data-k]"); if (!b) return; var a = b.dataset.k, id = b.dataset.id, j = Number(b.dataset.j), st = draft.store, o = kitAny(id), L, i, it, q, x;
    if (a === "open") { kitOpen = kitOpen === id ? "" : id; return renderKit(); }
    if (a === "photo") { kitPick = b.dataset.p; $("ktFile").value = ""; return $("ktFile").click(); }
    if (a === "pub") { if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "هل أنت متأكد؟ اضغط مرة أخرى"; return; } if (!st[id]) st[id] = true; st.labs = (st.labs || []).filter(function(l){ return l.id !== id; }); return kitDone(); }
    if (a === "uadd") { kitUpd().items.push({ id: uid("ui"), t: "", s: "", img: "" }); return kitDone(); }
    if (a === "udel") { x = kitUpd(); x.items = x.items.filter(function(y){ return y.id !== id; }); return kitDone(); }
    if (a === "add") { x = b.dataset.t; if (x === "cook") { (st.cook = st.cook || []).push({ id: uid("r_"), name: "", en: "", c: "#F3F0EA", items: [], min: 30, steps: [], off: 1 }); kitOpen = st.cook[st.cook.length - 1].id; } else if (x === "bans") kitBans().push({ id: uid("n_"), t: "", go: "" }); else if (x === "svc") kitSvc().items.push({ id: uid("x_"), t: "", s: "", go: "", site: 1, app: 1 }); else { (st.pages = st.pages || []).push({ id: uid("p_"), t: "", blocks: [] }); kitOpen = st.pages[st.pages.length - 1].id; }
      kitDone(); var F = $("aKit").querySelectorAll(x === "cook" ? '[data-ki="name"]' : x === "bans" ? '.kt-bn [data-ki="xt"]' : x === "svc" ? '[data-ki="xt"]' : '[data-ki="pt"]'); if (F.length) F[F.length - 1].focus(); return; }
    L = b.dataset.t === "bans" ? kitBans() : b.dataset.t === "cook" ? st.cook : b.dataset.t === "svc" ? kitSvc().items : st.pages;
    if (a === "up" || a === "dn") { i = L.indexOf(o); L.splice(i, 1); L.splice(i + (a === "up" ? -1 : 1), 0, o); return kitDone(); }
    if (a === "del") { if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "هل أنت متأكد؟ اضغط مرة أخرى"; return; } L.splice(L.indexOf(o), 1); return kitDone(); }
    if (a === "iadd") { ppOpen("مقدار جديد", "اختر المنتج الأساسي أولًا، ثم البدائل في حال نفاده.", [], function(ids){ if (!ids.length) return; o.items.push({ n: dById(ids[0]).name, en: dById(ids[0]).name_en || "", a: 1, u: "", ids: ids.map(function(p){ return [p, 4]; }) }); renderKit(); }); return; }
    if (a === "prod") { it = o.items[j]; ppOpen(it.n || "المقدار", "الأول هو الذي يُضاف إلى السلة، والبقية بدائل بالترتيب.", it.ids.map(function(p){ return p[0]; }), function(ids){ if (!ids.length) return; q = kitQty(it); x = (it.ids[0] || [0, 4])[1]; it.ids = ids.map(function(p){ return it.ids.filter(function(y){ return y[0] === p; })[0] || [p, x]; }); it.a = q * it.ids[0][1] / 4; renderKit(); }); return; }
    if (a === "qu" || a === "qd") { it = o.items[j]; x = kitW(it) ? 0.25 : 1; q = Math.round((kitQty(it) + (a === "qu" ? x : -x)) * 100) / 100; if (q <= 0 || q > 50 || !it.ids[0]) return; it.a = q * kitMain(it)[1] / 4; return kitDone(); }
    if (a === "idel") { o.items.splice(j, 1); return kitDone(); }
    if (a === "badd") { o.blocks.push({ k: b.dataset.b }); return kitDone(); }
    if (a === "bdel") { o.blocks.splice(j, 1); return kitDone(); }
    if (a === "bup" || a === "bdn") { x = o.blocks.splice(j, 1)[0]; o.blocks.splice(j + (a === "bup" ? -1 : 1), 0, x); return kitDone(); }
    if (a === "bprods") { x = o.blocks[j]; ppOpen("منتجات الصفحة", "بالترتيب الذي تختاره.", x.ids || [], function(ids){ x.ids = ids; renderKit(); }); }
  }
  function kitInput(e){ var t = e.target, k = t.dataset.ki; if (!k) return; var v = t.value, o = kitAny(t.dataset.id), j = Number(t.dataset.j);
    if (k === "uv") kitUpd().v = asciiDigits(v).replace(/[^0-9.]/g, ""); else if (k === "ut") kitUpd().t = v; else if (k === "us") kitUpd().s = v; else if (k === "svct") kitSvc().t = v; else if (k === "name" || k === "en") o[k] = v; else if (k === "min") { if (Number(v) > 0) o.min = Math.round(Number(v)); else delete o.min; }
    else if (k === "steps") o.steps = v.split("\n").map(function(x){ return x.trim(); }).filter(Boolean); else if (k === "iname") o.items[j].n = v;
    else if (k === "xt" || k === "pt") o.t = v; else if (k === "xs") o.s = v; else if (k === "bh") o.blocks[j].h = v; else if (k === "bt") o.blocks[j].t = v; markDirty(); }
  function kitChange(e){ var t = e.target, k = t.dataset.kc, id = t.dataset.id, o = kitAny(id), j = Number(t.dataset.j), on = t.checked;
    if (t.id === "ktFile") return kitUpload(t); if (!k) return;
    if (k === "upon") { if (on && !/^\d+(\.\d+){1,2}$/.test(kitUpd().v || "")) { t.checked = false; $("aStatus").className = "status err"; $("aStatus").textContent = "أدخل رقم الإصدار الجديد أولًا، مثل 1.4"; return; } kitUpdOn(on); }
    else if (k === "uforce") { if (on && t.dataset.c !== "1") { t.checked = false; t.dataset.c = "1"; t.closest("label").querySelector("span").textContent = "هل أنت متأكد؟ اضغط مرة أخرى ليصبح إلزاميًا"; return; } if (on) kitUpd().force = 1; else delete kitUpd().force; }
    else if (k === "fsite" || k === "fapp") kitOff(k === "fapp" ? "app" : "site", id, on);
    else if (k === "on") { if (on) { var bad = kitBad(o).filter(function(x){ return x !== "الصورة" && x !== "طريقة التحضير"; }); if (bad.length) { t.checked = false; kitOpen = id; renderKit(); $("aStatus").className = "status err"; $("aStatus").textContent = "أكمل " + bad.join(" و") + " أولًا، وبعدها تظهر للزبون."; return; } delete o.off; } else o.off = 1; }
    else if (k === "home") { if (on) o.items[j].home = 1; else delete o.items[j].home; }
    else if (k === "best") { if (on) o.items[j].best = 1; else delete o.items[j].best; }
    else if (k === "ban") { if (on) delete o.off; else o.off = 1; }
    else if (k === "xsite") o.site = on ? 1 : 0; else if (k === "xapp") o.app = on ? 1 : 0;
    else if (k === "xgo" || k === "bgo") { var g = k === "xgo" ? o : o.blocks[j]; if (t.value === "@prod") { ppOpen("المنتج الذي يفتحه", "اختر منتجًا واحدًا.", /^prod:/.test(g.go || "") ? [g.go.slice(5)] : [], function(ids){ g.go = ids.length ? "prod:" + ids[ids.length - 1] : ""; renderKit(); }); return; } g.go = t.value; }
    kitDone(); }
  function kitUpload(inp){ var f = inp.files && inp.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function(){ var im = new Image(); im.onerror = function(){ $("aStatus").className = "status err"; $("aStatus").textContent = "تعذرت قراءة الصورة. جرّب صورة بصيغة JPG أو PNG."; };
      im.onload = function(){ var sc = Math.min(1, (kitPick.indexOf("bans:") ? 800 : 1200) / Math.max(im.width, im.height)), c = document.createElement("canvas"), x, url, k = uid("u"), a = kitPick.split(":"), o = kitAny(a[1]); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        url = c.toDataURL("image/webp", 0.76); if (url.indexOf("image/webp") < 0) url = c.toDataURL("image/jpeg", 0.78); if (!o) return; draft.imgs[k] = url; if (a[0] === "page") o.blocks[Number(a[2])].img = k; else o.img = k; kitDone(); };
      im.src = r.result; }; r.readAsDataURL(f); }
