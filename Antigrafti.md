# Antigrafti — خطة وروابط الصور الحقيقية لقسم الألبان والبيض (`dairy`)

- **المستودع:** `1097mbnalll-ui/Super`
- **الفرع:** `ag/dairy-50-images` (لم يُدمج في `main` أو `gh-pages` انتظاراً لأمر المالك «نزّله»)
- **حالة الصور المولّدة السابقة:** **تم حذف جميع الـ 12 صورة المولّدة بالذكاء الاصطناعي بالكامل** واسترجاع `data.json` لنسخة `origin/main` الأصلية.
- **المنتجات الجاهزة بروابط صور حقيقية مطابقة بالباركود:** **57 منتجاً** (الـ 50 الأعلى مبيعاً/أهمية + 7 إضافية).
- **تاريخ التحديث:** 2026-12-23

---

## 1) اشتراطات المشروع المعتمدة للصور (من `tools/photos/STANDARD.md` و`process.py` و`AGENTS.md`)

1. **صور حقيقية فقط (لا توليد بالذكاء الاصطناعي):** جلب صور العبوات الرسمية الفعلية من المتاجر والمصانع السعودية مطابقة برقم الباركود (`bc`).
2. **التدقيق البصري الإجباري قبل ربط أي صورة في `data.json`:**
   - مطابقة **اسم الشركة/العلامة التجارية**.
   - مطابقة **الوزن / الحجم / العدد** (جم، كجم، مل، لتر، طبق 30 حبة).
   - مطابقة **النكهة ومستوى الدسم** (كامل الدسم، قليل الدسم، خالي الدسم، شوكولاتة، فراولة، فانيليا، موز، تمر...).
   - التأكد أنها **صورة حبة واحدة** وليست كرتوناً أو عرض شدّة (إلا لو المنتج نفسه شدّة/ربطة).
3. **فحص الجودة (`STANDARD.md` / `process.py`):**
   - تُرفض الصورة إذا كان بُعد المنتج أقل من `450` بكسل (`MIN_PX = 450`)، أو مظلمة (`lum < 60`)، أو مهزوزة (`sharpness < 150`).
4. **المعالجة والمقاس والتوسيط (`STANDARD.md` / `process.py` / كوميت `1bfadfc`):**
   - الحفظ بصيغة `p/<id>-std.webp` بمقاس `300×300` `RGBA WEBP` (لا نكتب فوق ملف موجود).
   - حجم المنتج داخل المربع: العرض حتى `84%` والطول حتى `78%`، متوسّط أفقياً ونازل قليلاً عن المنتصف (`BOTTOM = 0.14`).
   - صور الاستوديو (خلفية بيضاء أو شفافة) لا نرفع سطوعها (`gamma = 1.0`) حتى لا تبهت الألوان، مع تباين ولون `1.06` وحدة خفيفة.
   - **العبوات البيضاء عند الحافة** (جالون حليب/لبن، علب زبادي بيضاء) تُحفظ على **خلفية بيضاء نقية** حتى لا يتآكل جسم العبوة، والعبوات الملونة/المعدنية/الشفافة تُفرّغ خلفيتها.
5. **بعد ربط الصور المعتمدة:** تشغيل `python3 tools/photos/cutouts.py data.json` لتجهيز صور البنرات المقصوصة في `pc/`.
6. **سياسة النشر:** العمل على فرع خاص `ag/dairy-50-images` فقط، وعدم الدمج في `main` أو `gh-pages` إلا بأمر صريح «نزّله».

---

## 2) لماذا لم تُنزّل الصور مباشرة داخل هذه الجلسة حتى الآن؟

في هذه البيئة السحابية، الاتصال المباشر بالمواقع الخارجية محجوب عن الطرفية والمتصفح، بينما البحث بالباركود يعمل. لإكمال التنزيل والتدقيق البصري هنا مباشرة (أو من جهازك):

- **الخيار أ (تشغيل من هنا مباشرة):** فعّل الوصول الخارجي (Turbo mode) أو أضف هذه النطاقات إلى `allowed_hosts` ثم أخبرني، وسأنزّل الصور الـ 57 وأفحصها بصرياً وحدة بوحدة وأعالجها وأرفعها على الفرع:
  `alghoneim.com`, `buyzo.co`, `calories-mall.com`, `cdn.salla.sa`, `hungerstation.dhmedia.io`, `images.matjrah.online`, `img.ananinja.com`, `img.fattuta.com`, `img.zid.store`, `masterpoint.tajer.es`, `media.zid.store`, `mudha.net`, `storeseco.com`, `wadifatma.com.sa`, `waw.sa`
- **الخيار ب (تشغيل فوري من جهازك عبر السكربت الجاهز):**
  ```bash
  git checkout ag/dairy-50-images
  python3 tools/photos/fetch_dairy_50.py --download
  # راجع لوحات الصور في tools/photos/raw_dairy_50/review_sheet_*.png للتدقيق البصري
  python3 tools/photos/fetch_dairy_50.py --apply
  python3 tools/photos/cutouts.py data.json
  ```

الملفات الجاهزة على الفرع:
- `tools/photos/dairy_50_sources.json` — قائمة الـ 57 منتجاً بروابطها الحقيقية الأساسية والبديلة.
- `tools/photos/fetch_dairy_50.py` — سكربت التنزيل وفحص الجودة وتوليد لوحات المراجعة والمعالجة حسب `STANDARD.md`.

---

## 3) قائمة الـ 57 منتجاً الأعلى مبيعاً في قسم الألبان والبيض (روابط صور حقيقية بالباركود)

| # | المعرّف | الباركود | الاسم | الحجم | `rk` | عبوة بيضاء | رابط الصورة الحقيقية الأساسي |
|---|---|---|---|---|---|---|---|
| 1 | `x6281057001118` | `6281057001118` | نادك زبادي كامل الدسم | 170 جم | 436 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6937d512e98c141d175ce56d.png?width=1440&quality=75&webp=true) |
| 2 | `x6281007046466` | `6281007046466` | زبادي بنكهة الفروالة المراعي | 150 جم | 343 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68deb0bee02071aa8759e25b.png?width=1440&quality=75&webp=true) |
| 3 | `x6281007034067` | `6281007034067` | المراعي لبن كامل الدسم | 2.85 لتر | 339 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6aaba22ee8aa43d490fdfd01.jpg?width=1440&quality=75&webp=true) |
| 4 | `x62810487` | `62810487` | المراعي قشطة طازجة كاملة ازرق | 100 جم | 270 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68deb0b2e02071aa8759daa7.png?width=1440&quality=75&webp=true) |
| 5 | `x6281007027380` | `6281007027380` | زبادي المراعي | 2 كجم | 269 | نعم | [رابط الصورة](https://cdn.salla.sa/dPKDdg/7de1a6ab-2271-4278-92da-e916beb71651-750x1000-B4wpT2MNUib4tDkO2UMJNfipQYUvVgS3GufYdIAf.png) |
| 6 | `x6281000279052` | `6281000279052` | طبيق بيض حقول بلاستيك | طبق | 251 | نعم | [رابط الصورة](https://cdn.salla.sa/AzAbWD/w43uBY2Htsohy0WvV3JNlxeVkyeRdh45Au6D1sif.jpg) |
| 7 | `x6281057012244` | `6281057012244` | نادك حليب كامل الدسم | 2.85 لتر | 250 | نعم | [رابط الصورة](https://cdn.salla.sa/dPKDdg/eb0237ef-1a43-40fe-a890-dede7328b7e4-750.20610057708x1000-SMl011vzHdCqLlbDmLNIUheDwPD7gdBV9jLLMter.png) |
| 8 | `x6281057030040` | `6281057030040` | نادك زبادي كامل الدسم | 2 كجم | 207 | نعم | [رابط الصورة](https://cdn.salla.sa/Rwzaq/9e15a4cf-cc1c-426a-aeb2-763d9581054b-1000x1000-MLnyc3nHrOMnB1X6tYPUnrvg8SXNcWxTWR41Td8x.jpg) |
| 9 | `x6281062351765` | `6281062351765` | الوطنية بيض | طبق | 199 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6866ab92d35f4cb212119c94.png?width=1440&quality=75&webp=true) |
| 10 | `x6281007120500` | `6281007120500` | المراعي حليب قليل الدسم | 2 لتر | 189 | نعم | [رابط الصورة](https://cdn.salla.sa/Rwzaq/9d201154-45e3-4ad1-ac76-496c4105e983-1000x1000-Khsd4klNidxCaSBheWCVXsrtpbfINXGh7uNN9Ll3.jpg) |
| 11 | `x6291106850789` | `6291106850789` | قشطة راسخ | 170 جم | 183 | لا | [رابط الصورة](https://cdn.salla.sa/XeYvmn/bfbe1c50-7555-4c46-bbb5-8b9e1420c794-1000x1000-Ni5uqOWIJTF3y41iybbIKddFEAz3sLntGqAjxh5X.jpg) |
| 12 | `x6281100112952` | `6281100112952` | قشطة لينا | 170 جم | 178 | لا | [رابط الصورة](https://wadifatma.com.sa/ar/media/com_hikashop/upload/dsc_6025_368089465.jpg) |
| 13 | `x6281057002658` | `6281057002658` | نادك حليب كامل الدسم | 800 مل | 113 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a55fedbf9c55b759d3f95d.png?width=1440&quality=75&webp=true) |
| 14 | `x6281057030019` | `6281057030019` | نادك زبادي كامل الدسم | 400 جم | 103 | نعم | [رابط الصورة](https://img.ananinja.com/media/ninja-catalog-42/sa_creations/supplier/6281057030019.png?w=1080) |
| 15 | `x6281022120370` | `6281022120370` | الصافي حليب كامل الدسم | 180 مل | 93 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac13c54b14ee68c27fcfab7.png?width=1440&quality=75&webp=true) |
| 16 | `x6281057007011` | `6281057007011` | نادك حليب فراولة 125 مل | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac7d57c360bb9d3dedf6117.png?width=1440&quality=75&webp=true) |
| 17 | `x6281039174113` | `6281039174113` | السعودية حليب بالفانيلا | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bcacd5758be5c484eee5.jpg?width=1440&quality=75&webp=true) |
| 18 | `x6281039172911` | `6281039172911` | السعودية حليب دبل شوكولاتة 125 مل | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a84296e178702b2c96ef71a.jpg?width=1440&quality=75&webp=true) |
| 19 | `x6281039174410` | `6281039174410` | السعودية حليب بالفانيلا 200 مل | 200 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/b0ef529c-e833-4500-9911-30779726d584-741x1000-OPg8wQnrfa4oByy2o4f3DqIDBad5eB46kIPaEyHj.jpg) |
| 20 | `x6281007038959` | `6281007038959` | المراعي حليب فانيليا | 150 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a012271a0148fcd5256571.png?width=1440&quality=75&webp=true) |
| 21 | `x6281007038980` | `6281007038980` | المراعي حليب نجوم موز | 150 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a01261bb0d09983d4c7ae5.png?width=1440&quality=75&webp=true) |
| 22 | `x6281026121366` | `6281026121366` | الربيع حليب كامل الدسم | 125 مل | 93 | نعم | [رابط الصورة](https://img.fattuta.com/p/FS55D79E9E79/1d53de3411_640.webp) |
| 23 | `x6281026121403` | `6281026121403` | الربيع حليب شوكولاتة | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bc12d5758be5c484c0b3.jpg?width=1440&quality=75&webp=true) |
| 24 | `x6281026121441` | `6281026121441` | الربيع حليب فراولة | 125 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/dPNRyP/tJeb04AEjEnq4yudfdRbMcTBrSihLh3MLg1H5w4L.png) |
| 25 | `x6281039162011` | `6281039162011` | السعودية حليب بالتمر | 200 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/dPNRyP/ElYXDmUgwShyyBwA8Tm40B2LIPF45AknJYM8Ageh.png) |
| 26 | `x6281039163216` | `6281039163216` | السعودية حليب شوكولاتة | 200 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689e00338fefcf4041dcb7c4.png?width=1440&quality=75&webp=true) |
| 27 | `x6281039163414` | `6281039163414` | السعودية حليب فراولة | 200 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/67f4d2a26154a7f9767443d9.jpg?width=1440&quality=75&webp=true) |
| 28 | `x6281039175318` | `6281039175318` | السعودية حليب الشوكولاتة بالكراميل | 200 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/9e20cce2-3dfc-49e7-ad20-f4777ee68421-1000x1000-jXZEKBOaSE2wVUuD78gi748vyN1zkeg4tk4kG9y7.png) |
| 29 | `x6281057000067` | `6281057000067` | نادك حليب كامل الدسم | 200 مل | 93 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a55f86bf9c55b759d3f934.png?width=1440&quality=75&webp=true) |
| 30 | `x6281057001064` | `6281057001064` | نادك حليب قليل الدسم | 200 مل | 93 | نعم | [رابط الصورة](https://media.zid.store/cdn-cgi/image/fit=scale-down,width=1000,height=1000/https://media.zid.store/969aaff4-b667-4f28-be4e-713e1977b550/d5bb9e06-2b15-43ef-978f-c803cd3e6178.jpg) |
| 31 | `x6281057007035` | `6281057007035` | نادك حليب فانيليا | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a55e3fc7df185247cfc5fb.png?width=1440&quality=75&webp=true) |
| 32 | `x6287042121007` | `6287042121007` | نادك حليب نوق بالشوكولاتة | 125 مل | 93 | لا | [رابط الصورة](https://img.fattuta.com/p/FS7E411C3885/c0cc6ec0bb_640.webp) |
| 33 | `x6281022134087` | `6281022134087` | الصافي يوبروحليب بروتين فانيليا | 250 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/dPNRyP/tLaIPOFgBXg7ghtqEGoU4dXw1HYVjtlBZYRA5l92.png) |
| 34 | `x6281062510506` | `6281062510506` | الوطنية حليب ماعز | 1 لتر | 92 | نعم | [رابط الصورة](https://images.matjrah.online/1404/image/catalog/1759398786-1700260736-29-1100x1100-1100x1100.png) |
| 35 | `x6281007038614` | `6281007038614` | حليب المراعي مجفف | 900 جم | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69426245a6585482ce640bce.png?width=1440&quality=75&webp=true) |
| 36 | `x6281057015078` | `6281057015078` | نادك حليب بروتين فانيليا | 350 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6988773f523c807168c6265c.png?width=1440&quality=75&webp=true) |
| 37 | `x6281057016389` | `6281057016389` | نادك حليب بالشوكولاتة بلو | 185 مل | 85 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/4rwkWScKYbF1XmW21BMVVkOvNMcl4CKtuC7Tpdi6.png) |
| 38 | `x6281007073110` | `6281007073110` | المراعي حليب البروتين شوكولاتة | 400 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68e63e19dd10097785ca0c2d.png?width=1440&quality=75&webp=true) |
| 39 | `x6281007073301` | `6281007073301` | المراعي حليب غني وكريمي | 2 لتر | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/1ae8c7f4-1a9a-4523-9979-9d8de4b4df42-1000x1000-5JBN0TZcUpMZYyQRImy243nGlWCiG33nEjGwFl0t.png) |
| 40 | `x6281057016365` | `6281057016365` | نادك حليب بالفراولة بلو | 185 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68a18f6d726e97ab0fd13f8f.png) |
| 41 | `x6281007070058` | `6281007070058` | المراعي حليب كامل الدسم | 1.4 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6900a5aae011ef57b6a0b730.jpg?width=1440&quality=75&webp=true) |
| 42 | `x6281026121007` | `6281026121007` | الربيع حليب | 185 مل | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/wpzly/978f6e8c-2844-4c6e-9090-933b86d88048-1000x1000-nE2xGbam02HeL8jmULo2ZxQslw2Q0QXwxNUYlUoL.png) |
| 43 | `x6281057016341` | `6281057016341` | نادك حليب كامل الدسم طويل الأجل بلو | 185 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68a18f70726e97ab0fd140dc.png?width=1440&quality=75&webp=true) |
| 44 | `x6281026121182` | `6281026121182` | الربيع حليب بالشوكولاتة | 185 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69638f529c348ff5b1ecd325.png?width=1440&quality=75&webp=true) |
| 45 | `x6281022120349` | `6281022120349` | الصافي حليب كامل الدسم | 1.5 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bb92d5758be5c4849b6e.jpg?width=1440&quality=75&webp=true) |
| 46 | `x6281022120363` | `6281022120363` | الصافي حليب كامل الدسم | 360 مل | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/696367f13d0809ff893f1e5b.png?width=1440&quality=75&webp=true) |
| 47 | `x6281022120417` | `6281022120417` | الصافي حليب كامل الدسم | 850 مل | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ad4bfd930fa8afde45756b1.png?width=1440&quality=75&webp=true) |
| 48 | `x6281022120431` | `6281022120431` | الصافي حليب كامل الدسم | 2.9 لتر | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/jROPm/78d96900-6a3b-406a-baaa-d4fe53c53abc-1000x1000-1QOkJDEjsppdUrbwvMbq9Yu8etPmtSS8Qg7QTmCC.png) |
| 49 | `x6281022120967` | `6281022120967` | الصافي حليب كامل الدسم | 1.2 لتر | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/jROPm/c1db1200-c87d-420f-bb4a-a5c19f65c115-1000x1000-4xiDRxBT8H6MInIJCca0TnNaAe9bjlVCGoVGg3hm.webp) |
| 50 | `x6281022125344` | `6281022125344` | الصافي حليب قليل الدسم | 1.5 لتر | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/AzAbWD/NQpPOwIwyR7INtDphMtREiFWYeihhkjVzjjMo3Ro.jpg) |
| 51 | `x6281022134063` | `6281022134063` | الصافي يوبرو حليب بروتين بالمانشا | 300 مل | 85 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/15e1ecfc-d9e9-4954-a1d9-74f797e27fea-1000x1000-TIAjmwajkU9F2tlHCsYTdON0aIHzpDu115HFgIRB.jpg) |
| 52 | `x6281022180411` | `6281022180411` | الصافي حليب طويل الاجل قليل الدسم | 1 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69de478ea113029a172eaadd.jpg?width=1440&quality=75&webp=true) |
| 53 | `x6281039101218` | `6281039101218` | السعودية حليب خالي الدسم | 1 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68e63e57dd10097785ca133c.png?width=1440&quality=75&webp=true) |
| 54 | `x6281039105810` | `6281039105810` | السعودية حليب مدعم للاطفال بالعسل | 200 جم | 85 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/k367V3VquJO5rC2bJ51MYnFewnxepSdCX87rRcm1.png) |
| 55 | `x6281039160918` | `6281039160918` | حليب السعودية شوكولاتة | 1 لتر | 85 | لا | [رابط الصورة](https://calories-mall.com/web/image/product.template/214906/image_1024?unique=f61e0cc) |
| 56 | `x6281039371215` | `6281039371215` | السعودية حليب بودره | 1800 جم | 85 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/CMksnOY6DahdWpGAoaNSBRvpDLIOGkBTIkuEVmQx.jpg) |
| 57 | `x6281057002672` | `6281057002672` | نادك حليب قليل الدسم | 1.75 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac622e9662420fa61b00ca9.png?width=1440&quality=75&webp=true) |

---

## 4) منتجات استُبعدت مؤقتاً لعدم توفر صورة رسمية مؤكدة بالباركود في البحث

| المعرّف | الباركود | الاسم | الحجم | السبب |
|---|---|---|---|---|
| `x6281101494767` | `6281101494767` | حليب مكثف | 390 جم | الاسم بدون علامة تجارية والباركود لم يُظهر صورة مؤكدة |
| `x2500656145486` | `2500656145486` | المروج بيض فاخر | 15 حبة | باركود محلي غير مفهرس بصورة رسمية على الويب |
| `x6287004980123` | `6287004980123` | زبادي قرية | 180 جم | لم تتوفر صورة رسمية بالباركود (تحتاج تصوير من المحل) |
| `x6281007031103` | `6281007031103` | حليب المراعي بغطاء | 500 مل | لم تتوفر صورة مؤكدة لهذا الباركود |
| `x6281039141115` | `6281039141115` | السعودية حليب للأطفال في طور النمو فانيليا | 200 مل | لم تتوفر صورة مؤكدة بالباركود |
| `x7613039093801` | `7613039093801` | نستله حليب عصار شوكولاتة | 450 جم | وُجدت صفحات المنتج لكن بدون رابط صورة مباشر في نتائج البحث |
| `x6287042120949` | `6287042120949` | نادك حليب نوق | 310 مل | وُجدت صفحة المنتج في Open Food Facts وهنقرستيشن بدون رابط صورة مباشر |
