"""«رفوف المحل» (طلب المالك ٢١ ديسمبر ٢٠٢٦): ممر لكل قسم محدد، فيه الأكثر مبيعاً بس (٢٧ منتج بالممر، وما يقل عن ٢٥).
الأكثر مبيعاً = نقص الكمية بين ملفات التحديث اليومي (بيع المحل) + طلبات الموقع والتطبيق من D1 (قراءة بس).
يكتب store.shelf في data.json وصور شفافة في sh/<id>.webp. الكميات نفسها ما تنحفظ (المستودع عام)، الترتيب بس.
الاستخدام: python3 tools/shelf/build.py data.json ملف1.xlsx ملف2.xlsx …   (بترتيب التاريخ، ملفين على الأقل)
يحتاج openpyxl و Pillow و numpy."""
import json, os, sys, urllib.request
from collections import defaultdict, deque
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
DATA, FILES = (sys.argv + [''])[1], sys.argv[2:]; _a, sys.argv = sys.argv, ['x']
sys.path.insert(0, os.path.join(ROOT, 'tools', 'daily')); import update; sys.argv = _a
CFG = json.load(open(os.path.join(HERE, 'shelf.json'), encoding='utf-8'))
KEEP = 33  # ٢٧ تنعرض و٦ احتياط لو نفد شي
URL = 'https://api.cloudflare.com/client/v4/accounts/66ca4d319e2722cb7cb018f5352c21f6/d1/database/4e195d2f-6c9e-4bf5-a7aa-5c0848789036/query'

def ranks(d):
    P = {p['id'] for p in d['products']}; mg = {k: v for k, v in json.load(open(update.MERGED, encoding='utf-8')).items() if k != '_'}
    Q = []
    for f in FILES:
        t = defaultdict(float)
        for code, _, _, qty, _ in update.read_rows(f): t[mg.get(str(code)) or 'x' + str(code)] += qty
        Q.append(t)
    iv = defaultdict(list)
    for a, b in zip(Q, Q[1:]):
        for i in a:
            if i in P and i in b and a[i] > b[i]: iv[i].append(a[i] - b[i])
    r = urllib.request.Request(URL, data=json.dumps({'sql': "SELECT l.id id, COUNT(DISTINCT l.no) n FROM oline l JOIN orders o ON o.no = l.no WHERE o.status != 'canceled' GROUP BY l.id"}).encode(), headers={'Content-Type': 'application/json', 'Authorization': 'Bearer x'})
    on = defaultdict(int)
    for x in json.load(urllib.request.urlopen(r, timeout=60))['result'][0]['results']: on[str(x['id']).split('~')[0].split(':')[-1]] += x['n']
    def score(i):
        v = sorted(iv.get(i, []), reverse=True)
        if v: v[0] = min(v[0], 2 * v[1] if len(v) > 1 else 6)  # قفزة وحدة كبيرة = غالباً تعديل جرد مو بيع
        return sum(v) + 3 * on.get(i, 0)
    return score

def flood(ok, m):
    H, W = ok.shape; bg = np.zeros((H, W), bool); q = deque()
    for y, x in [(y, x) for x in range(m, W - m) for y in (m, H - 1 - m)] + [(y, x) for y in range(m, H - m) for x in (m, W - 1 - m)]:
        if ok[y, x] and not bg[y, x]: bg[y, x] = 1; q.append((y, x))
    while q:
        y, x = q.popleft()
        for c, e in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= c < H and 0 <= e < W and ok[c, e] and not bg[c, e]: bg[c, e] = 1; q.append((c, e))
    return bg
def biggest(m):
    H, W = m.shape; seen = np.zeros((H, W), bool); best = []
    for y0 in range(0, H, 3):
        for x0 in range(0, W, 3):
            if not m[y0, x0] or seen[y0, x0]: continue
            seen[y0, x0] = 1; q = deque([(y0, x0)]); l = []
            while q:
                y, x = q.popleft(); l.append((y, x))
                for c, e in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= c < H and 0 <= e < W and m[c, e] and not seen[c, e]: seen[c, e] = 1; q.append((c, e))
            if len(l) > len(best): best = l
    o = np.zeros((H, W), bool); a = np.array(best); o[a[:, 0], a[:, 1]] = 1; return o

def cut(t):
    i, src = t; s = Image.open(os.path.join(ROOT, src)).convert('RGBA'); im = Image.new('RGBA', s.size, 'white'); im.alpha_composite(s); im = im.convert('RGB')
    if i in CFG['crop']:  # صورة كرتون جنبه حبة: ناخذ الحبة بس
        c = np.where((np.asarray(im).min(2) < 235).sum(0) > 2)[0]; k = int(c[0] + (c[-1] - c[0]) * CFG['crop'][i])
        z = Image.new('RGB', im.size, 'white'); z.paste(im.crop((k, 0, im.width, im.height)), (k, 0)); im = z
    a = np.asarray(im).astype(float); mn = a.min(2); sa = np.asarray(s)[:, :, 3] / 255
    if i in CFG['scene']:  # صورة بخلفية ملونة: ناخذ أكبر قطعة بعد ما نشيل الخلفية المتدرجة
        w = np.where(mn < 236); box = (w[1].min() + 3, w[0].min() + 3, w[1].max() - 3, w[0].max() - 3); im = im.crop(box)
        b = np.asarray(im.filter(ImageFilter.GaussianBlur(1.6))).astype(float); g = np.zeros(b.shape[:2])
        g[:-1] = np.maximum(g[:-1], abs(np.diff(b, axis=0)).max(2)); g[:, :-1] = np.maximum(g[:, :-1], abs(np.diff(b, axis=1)).max(2))
        al = Image.fromarray(((~flood(g < 4.5, 1)) * 255).astype('uint8'))
        for f in (ImageFilter.MinFilter(7), ): al = al.filter(f)
        al = Image.fromarray((biggest(np.asarray(al) > 0) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)); o = im.convert('RGBA'); o.putalpha(al)
    elif sa[0].max() < .1 and sa[:, 0].max() < .1 and i not in CFG['crop']: o = s  # الصورة أصلاً شفافة
    else:  # خلفية بيضاء: شفافية متدرجة بدل القص، عشان العلب البيضاء ما تنأكل (خلفية الرف لازم تبقى فاتحة)
        bg = flood((mn > 205) & (a.max(2) - mn < 34), 0); A = np.where(bg, np.clip((250 - mn) / 250, 0, 1), 1.); S = np.maximum(A, .004)[..., None]
        o = Image.fromarray(np.dstack([np.where(bg[..., None], np.clip((a - (1 - S) * 255) / S, 0, 255), a), A * 255]).astype('uint8'), 'RGBA')
    m = np.asarray(o)[:, :, 3] > 70; r, c = np.where(m.sum(1) > 4)[0], np.where(m.sum(0) > 4)[0]
    o = o.crop((c[0], r[0], c[-1] + 1, r[-1] + 1)); o.thumbnail((290, 300), Image.LANCZOS); o.save(os.path.join(ROOT, 'sh', i + '.webp'), 'WEBP', quality=80, method=6)

if __name__ == '__main__':
    d = json.load(open(DATA, encoding='utf-8')); score = ranks(d); aisles = []; jobs = []; skip = set(CFG['skip'])
    for c in CFG['cats']:
        l = [(score(p['id']), p) for p in d['products'] if p['cat'] == c and p.get('stock') and not p.get('soon') and p.get('price') and str(p.get('img', '')).startswith('p/') and p['id'] not in skip]
        l = [p for s, p in sorted([x for x in l if x[0] >= 3], key=lambda x: -x[0])[:KEEP]]
        print(c, len(l), '' if len(l) >= 27 else '⚠️ أقل من ٢٧'); aisles.append({'id': c, 'ids': [p['id'] for p in l]}); jobs += [(p['id'], p['img']) for p in l]
    os.makedirs(os.path.join(ROOT, 'sh'), exist_ok=True); want = {i + '.webp' for i, _ in jobs}
    for f in os.listdir(os.path.join(ROOT, 'sh')):
        if f not in want: os.remove(os.path.join(ROOT, 'sh', f))
    with Pool() as p: p.map(cut, jobs, chunksize=6)
    old = d['store'].get('shelf') or {}; d['store']['shelf'] = {**({'until': old['until']} if old.get('until') else {}), 'aisles': aisles}
    lay = d['store'].setdefault('layout', [])
    if not any(x['id'] == 'shelf' for x in lay): lay.insert(0, {'id': 'shelf', 'on': True})
    open(DATA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
    print('صور:', len(jobs), 'كيلو:', sum(os.path.getsize(os.path.join(ROOT, 'sh', i + '.webp')) for i, _ in jobs) // 1024)
