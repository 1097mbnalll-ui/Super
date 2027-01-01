#!/usr/bin/env python3
"""جلب ومعالجة صور منتجات المتجر الحقيقية وفق معيار متاجر أحد (tools/photos/STANDARD.md و process.py).

يدعم الأقسام المجهّزة:
  - dairy  (الألبان والبيض:   tools/photos/dairy_50_sources.json -> raw_dairy_50/)
  - cheese (الأجبان:          tools/photos/cheese_sources.json   -> raw_cheese/)
  - drinks (المشروبات والمياه: tools/photos/drinks_sources.json   -> raw_drinks/)
  - juice  (العصائر:          tools/photos/juice_sources.json    -> raw_juice/)
  - snacks (المقرمشات والتسالي: tools/photos/snacks_sources.json  -> raw_snacks/)
  - pantry (المعلبات والمطبخ:  tools/photos/pantry_sources.json  -> raw_pantry/)
  - sweets (الحلويات والشوكولاتة: tools/photos/sweets_sources.json -> raw_sweets/)
  - tea    (الشاي والقهوة:     tools/photos/tea_sources.json    -> raw_tea/)
  - meat   (اللحوم والدواجن:   tools/photos/meat_sources.json   -> raw_meat/)
  - icecream (المثلجات:         tools/photos/icecream_sources.json -> raw_icecream/)
  - grains (الأرز والدقيق:      tools/photos/grains_sources.json   -> raw_grains/)
  - biscuits (البسكويت:         tools/photos/biscuits_sources.json -> raw_biscuits/)
  - care   (العناية الشخصية:    tools/photos/care_sources.json     -> raw_care/)
  - all    (جميع الأقسام المجهّزة معاً)

الاستخدام:
  1) تنزيل الصور الحقيقية وفحص الجودة وتوليد لوحات المراجعة البصرية (بدون تعديل data.json):
     python3 tools/photos/fetch_dairy_50.py --sources all --download
  2) بعد التدقيق البصري (التأكد من الشركة + الوزن/الحجم + النكهة)، معالجة الصور المعتمدة وربطها:
     python3 tools/photos/fetch_dairy_50.py --sources all --apply [--only id1,id2] [--skip id3]
"""
import argparse
import json
import os
import sys
import urllib.request
from collections import deque
from io import BytesIO
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps, ImageStat

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DATA_JSON = os.path.join(ROOT, "data.json")
SOURCE_CONFIGS = {
    "dairy": {
        "sources": os.path.join(HERE, "dairy_50_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_dairy_50"),
    },
    "cheese": {
        "sources": os.path.join(HERE, "cheese_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_cheese"),
    },
    "drinks": {
        "sources": os.path.join(HERE, "drinks_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_drinks"),
    },
    "juice": {
        "sources": os.path.join(HERE, "juice_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_juice"),
    },
    "snacks": {
        "sources": os.path.join(HERE, "snacks_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_snacks"),
    },
    "pantry": {
        "sources": os.path.join(HERE, "pantry_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_pantry"),
    },
    "sweets": {
        "sources": os.path.join(HERE, "sweets_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_sweets"),
    },
    "tea": {
        "sources": os.path.join(HERE, "tea_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_tea"),
    },
    "meat": {
        "sources": os.path.join(HERE, "meat_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_meat"),
    },
    "icecream": {
        "sources": os.path.join(HERE, "icecream_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_icecream"),
    },
    "grains": {
        "sources": os.path.join(HERE, "grains_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_grains"),
    },
    "biscuits": {
        "sources": os.path.join(HERE, "biscuits_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_biscuits"),
    },
    "care": {
        "sources": os.path.join(HERE, "care_sources.json"),
        "raw_dir": os.path.join(HERE, "raw_care"),
    },
}

# معايير STANDARD.md و process.py
MIN_PX = 450
MIN_LUM = 60
MIN_SHARP = 150
OUT_SIZE = 300   # مطابقة لحجم صور p/ الحالية في المستودع (كوميت 1bfadfc)
MAX_W = 0.84
MAX_H = 0.78
BOTTOM = 0.14


def download_one(urls):
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
        ),
        "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    }
    last_err = None
    for url in urls:
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=25) as r:
                data = r.read()
            im = Image.open(BytesIO(data))
            im.verify()
            return data, url
        except Exception as e:
            last_err = f"{url}: {e}"
    return None, last_err


def quality_check(im):
    notes = []
    w, h = im.size
    if max(w, h) < MIN_PX:
        notes.append(f"صغيرة ({w}x{h} < {MIN_PX})")
    rgb = im.convert("RGB")
    l0 = ImageStat.Stat(rgb.convert("L")).mean[0]
    sh = ImageStat.Stat(rgb.convert("L").filter(ImageFilter.FIND_EDGES)).var[0]
    if l0 < MIN_LUM:
        notes.append(f"مظلمة ({round(l0)})")
    if sh < MIN_SHARP:
        notes.append(f"ضبابية ({round(sh)})")
    return {"size": [w, h], "lum": round(l0), "sharp": round(sh), "notes": notes}


def process_image(src_path, out_path, white_packaging=False):
    """معالجة وفق STANDARD.md و process.py + كوميت 1bfadfc:
    - إذا كانت العبوة بيضاء عند الحافة: توسيط نظيف على خلفية بيضاء نقية (حتى لا يتآكل جسم العبوة).
    - إذا كانت ملونة/معدنية أو أصلها PNG شفاف: تفريغ الخلفية البيضاء وتوسيط شفاف.
    - إضاءة الاستوديو لا تُرفع؛ تباين ولون خفيف 1.06 + UnsharpMask خفيف.
    """
    raw = ImageOps.exif_transpose(Image.open(src_path))
    has_alpha = raw.mode in ("RGBA", "LA") and raw.getchannel("A").getextrema()[0] < 20

    if has_alpha:
        im = raw.convert("RGBA")
        bbox = im.getbbox()
        if bbox:
            im = im.crop(bbox)
    elif white_packaging:
        rgb = raw.convert("RGB")
        w, h = rgb.size
        px = rgb.load()
        minx, miny, maxx, maxy = w, h, 0, 0
        for y in range(h):
            for x in range(w):
                r, g, b = px[x, y]
                if not (r >= 244 and g >= 244 and b >= 244):
                    if x < minx: minx = x
                    if y < miny: miny = y
                    if x > maxx: maxx = x
                    if y > maxy: maxy = y
        if maxx > minx and maxy > miny:
            rgb = rgb.crop((max(0, minx - 4), max(0, miny - 4), min(w, maxx + 5), min(h, maxy + 5)))
        im = rgb.convert("RGBA")
    else:
        im = raw.convert("RGBA")
        w, h = im.size
        px = im.load()
        visited = [[False] * w for _ in range(h)]
        q = deque()
        for x in range(w):
            for y in (0, h - 1):
                r, g, b, _ = px[x, y]
                if min(r, g, b) > 230 and max(r, g, b) - min(r, g, b) < 22:
                    visited[y][x] = True
                    q.append((x, y))
        for y in range(h):
            for x in (0, w - 1):
                if not visited[y][x]:
                    r, g, b, _ = px[x, y]
                    if min(r, g, b) > 230 and max(r, g, b) - min(r, g, b) < 22:
                        visited[y][x] = True
                        q.append((x, y))
        while q:
            x, y = q.popleft()
            px[x, y] = (255, 255, 255, 0)
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                    r, g, b, _ = px[nx, ny]
                    if min(r, g, b) > 228 and max(r, g, b) - min(r, g, b) < 24:
                        visited[ny][nx] = True
                        q.append((nx, ny))
        bbox = im.getbbox()
        if bbox:
            im = im.crop(bbox)

    # تباين وحدة خفيفة مطابقة لـ process.py
    alpha = im.split()[-1]
    rgb = im.convert("RGB")
    rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
    rgb = ImageEnhance.Color(rgb).enhance(1.06)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))

    # المقاس والمكان (العرض لين 84% والطول لين 78% ونازل قليلاً عن المنتصف)
    w, h = rgb.size
    f = min(OUT_SIZE * MAX_W / w, OUT_SIZE * MAX_H / h)
    nw, nh = max(1, round(w * f)), max(1, round(h * f))
    rgb = rgb.resize((nw, nh), Image.Resampling.LANCZOS)
    alpha = alpha.resize((nw, nh), Image.Resampling.LANCZOS)
    x = (OUT_SIZE - nw) // 2
    y = min(OUT_SIZE - round(OUT_SIZE * BOTTOM) - nh, round((OUT_SIZE - nh) / 2 + OUT_SIZE * 0.04))

    bg_color = (255, 255, 255, 255) if (white_packaging and not has_alpha) else (0, 0, 0, 0)
    canvas = Image.new("RGBA", (OUT_SIZE, OUT_SIZE), bg_color)
    rgb.putalpha(alpha)
    canvas.paste(rgb, (x, y), rgb)
    canvas.save(out_path, "WEBP", quality=86, method=6)
    return os.path.getsize(out_path)


def make_contact_sheets(items, raw_dir, quality_by_id=None):
    quality_by_id = quality_by_id or {}
    per_sheet = 10
    for start in range(0, len(items), per_sheet):
        chunk = items[start : start + per_sheet]
        sheet = Image.new("RGB", (760, 260 * len(chunk)), (255, 255, 255))
        dr = ImageDraw.Draw(sheet)
        for idx, it in enumerate(chunk):
            raw_path = os.path.join(raw_dir, f"{it['id']}.img")
            y = idx * 260
            if os.path.exists(raw_path):
                im = Image.open(raw_path).convert("RGB")
                im.thumbnail((230, 230), Image.Resampling.LANCZOS)
                sheet.paste(im, (15, y + 15))
            q = quality_by_id.get(it["id"], {})
            size_txt = f"{q['size'][0]}x{q['size'][1]}" if q.get("size") else "?"
            warn_txt = " | WARN: " + ", ".join(q["notes"]) if q.get("notes") else " | OK"
            wp_txt = "white_bg" if it.get("white_packaging") else "cutout"
            dr.text(
                (270, y + 25),
                f"#{start + idx + 1}  {it['id']}  (rk={it.get('rk', 0)})\n"
                f"bc: {it['bc']}  |  {wp_txt}\n"
                f"size: {size_txt}{warn_txt}",
                fill=(0, 0, 0),
            )
            dr.line([(0, y + 259), (760, y + 259)], fill=(200, 200, 200))
        out = os.path.join(raw_dir, f"review_sheet_{start // per_sheet + 1:02d}.png")
        sheet.save(out)
        print("Review sheet saved:", out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--sources",
        choices=["dairy", "cheese", "drinks", "juice", "snacks", "pantry", "sweets", "tea", "meat", "icecream", "grains", "biscuits", "care", "all"],
        default="dairy",
        help="القسم المستهدف: dairy (الألبان والبيض) أو cheese (الأجبان) أو drinks (المشروبات والمياه) أو juice (العصائر) أو snacks (المقرمشات والتسالي) أو pantry (المعلبات والمطبخ) أو sweets (الحلويات والشوكولاتة) أو tea (الشاي والقهوة) أو meat (اللحوم والدواجن) أو icecream (المثلجات) أو grains (الأرز والدقيق) أو biscuits (البسكويت) أو care (العناية الشخصية) أو all (الكل)",
    )
    ap.add_argument("--download", action="store_true", help="تنزيل الصور الحقيقية وفحص الجودة وتجهيز لوحات المراجعة")
    ap.add_argument("--force-download", action="store_true", help="إعادة تنزيل الصور حتى لو كانت محفوظة مسبقاً")
    ap.add_argument("--apply", action="store_true", help="معالجة الصور وربطها في data.json بعد التدقيق البصري")
    ap.add_argument("--only", default="", help="قائمة معرّفات مفصولة بفاصلة")
    ap.add_argument("--skip", default="", help="معرّفات مستثناة مفصولة بفاصلة")
    args = ap.parse_args()

    if not args.download and not args.apply:
        ap.print_help()
        return

    only = {x.strip() for x in args.only.split(",") if x.strip()}
    skip = {x.strip() for x in args.skip.split(",") if x.strip()}
    selected_keys = list(SOURCE_CONFIGS.keys()) if args.sources == "all" else [args.sources]

    loaded_batches = []
    for key in selected_keys:
        cfg = SOURCE_CONFIGS[key]
        raw_items = json.load(open(cfg["sources"], encoding="utf-8"))
        filtered = [it for it in raw_items if (not only or it["id"] in only) and it["id"] not in skip]
        loaded_batches.append((key, cfg["raw_dir"], filtered))

    if args.download:
        total_ok = 0
        total_items = 0
        for key, raw_dir, items in loaded_batches:
            if not items:
                continue
            os.makedirs(raw_dir, exist_ok=True)
            print(f"\n=== [{key}] Downloading {len(items)} products -> {raw_dir} ===")
            report = []
            ok_items = []
            quality_by_id = {}
            for it in items:
                raw_path = os.path.join(raw_dir, f"{it['id']}.img")
                used_url = "cached"
                if not args.force_download and os.path.exists(raw_path) and os.path.getsize(raw_path) > 0:
                    try:
                        with Image.open(raw_path) as im_chk:
                            im_chk.verify()
                    except Exception:
                        os.remove(raw_path)
                if args.force_download or not os.path.exists(raw_path):
                    urls = [it["primary_url"]] + it.get("fallback_urls", [])
                    data, info = download_one(urls)
                    if not data:
                        print(f"FAIL  {it['id']:16s} | {it['name']} -> {info}")
                        report.append({"id": it["id"], "ok": False, "error": info})
                        continue
                    with open(raw_path, "wb") as f:
                        f.write(data)
                    used_url = info
                q = quality_check(Image.open(raw_path))
                quality_by_id[it["id"]] = q
                tag = "CACHE" if used_url == "cached" else "OK   "
                print(f"{tag} {it['id']:16s} | {q['size']} | lum={q['lum']} sharp={q['sharp']} | {q['notes']} | {it['name']}")
                report.append({"id": it["id"], "ok": True, "url": used_url, **q})
                ok_items.append(it)
            json.dump(report, open(os.path.join(raw_dir, "download_report.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
            make_contact_sheets(ok_items, raw_dir, quality_by_id)
            total_ok += len(ok_items)
            total_items += len(items)
            print(f"[{key}] Downloaded {len(ok_items)}/{len(items)} images. Review sheets in {raw_dir}")
        if len(loaded_batches) > 1:
            print(f"\nTOTAL Downloaded {total_ok}/{total_items} images across {', '.join(selected_keys)}.")

    if args.apply:
        d = json.load(open(DATA_JSON, encoding="utf-8"))
        by_id = {p["id"]: p for p in d["products"]}
        linked = 0
        for key, raw_dir, items in loaded_batches:
            if not items:
                continue
            print(f"\n=== [{key}] Applying {len(items)} products from {raw_dir} ===")
            for it in items:
                raw_path = os.path.join(raw_dir, f"{it['id']}.img")
                if not os.path.exists(raw_path):
                    continue
                out_rel = f"p/{it['id']}-std.webp"
                out_abs = os.path.join(ROOT, out_rel)
                if os.path.exists(out_abs):
                    print("SKIP existing:", out_rel)
                    continue
                sz = process_image(raw_path, out_abs, white_packaging=it.get("white_packaging", False))
                if it["id"] in by_id:
                    by_id[it["id"]]["img"] = out_rel
                    linked += 1
                print(f"LINK  {it['id']:16s} -> {out_rel} ({sz} bytes)")
        open(DATA_JSON, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
        print(f"\nLinked {linked} products in data.json. Now run: python3 tools/photos/cutouts.py data.json")


if __name__ == "__main__":
    main()
