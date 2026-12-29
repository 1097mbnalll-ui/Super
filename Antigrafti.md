# Antigrafti — خطة وروابط الصور الحقيقية للمنتجات (`dairy` + `cheese` + `drinks`)

- **المستودع:** `1097mbnalll-ui/Super`
- **الفرع:** `ag/dairy-50-images` (لم يُدمج في `main` أو `gh-pages` انتظاراً لأمر المالك «نزّله»)
- **حالة الصور المولّدة السابقة:** **تم حذف جميع الـ 12 صورة المولّدة بالذكاء الاصطناعي بالكامل** واسترجاع `data.json` لنسخة `origin/main` الأصلية.
- **إجمالي المنتجات الجاهزة بروابط صور حقيقية مطابقة بالباركود:** **405 منتجاً** عبر أعلى ثلاثة أقسام مبيعاً:
  - **قسم الألبان والبيض (`dairy`):** **160 منتجاً** (**59.7%** من أصل 268 منتجاً بلا صورة؛ المتبقي 108 أغلبها أصناف محلية أو باركودات داخلية).
  - **قسم الأجبان (`cheese`):** **79 منتجاً** (**67.5%** من أصل 117 منتجاً بلا صورة؛ المتبقي 38 تشمل أصنافاً محلية مثل الريع والعتش ومروج وكاكوفطيرة و5 أصناف بها تعارض بيانات موثّقة أدناه).
  - **قسم المشروبات والمياه (`drinks`):** **166 منتجاً** (**58.2%** من أصل 285 منتجاً بلا صورة؛ المتبقي 119 تشمل 22 صنفاً مصنّفاً بالخطأ داخل القسم من أدوات وحلويات وشاي جاف + تعارضي بيانات موثّقين أدناه + أصناف محلية/محدودة الفهرسة).
- **تاريخ التحديث:** 2026-12-29

---

## 1) اشتراطات المشروع المعتمدة للصور (من `tools/photos/STANDARD.md` و`process.py` و`AGENTS.md`)

1. **صور حقيقية فقط (لا توليد بالذكاء الاصطناعي):** جلب صور العبوات الرسمية الفعلية من المتاجر والمصانع السعودية مطابقة برقم الباركود (`bc`).
2. **التدقيق البصري الإجباري قبل ربط أي صورة في `data.json`:**
   - مطابقة **اسم الشركة/العلامة التجارية**.
   - مطابقة **الوزن / الحجم / العدد** (جم، كجم، مل، لتر، طبق 30 حبة، عدد الشرائح أو المثلثات/المربعات).
   - مطابقة **النكهة ومستوى الدسم أو السكر** (كامل/قليل/خالي الدسم، عادي/دايت/زيرو سكر، موهيتو، توت، حمضيات، شعير...).
   - التأكد أنها **صورة حبة واحدة** وليست كرتوناً أو عرض شدّة (إلا لو المنتج نفسه شدّة/ربطة مثل ربطة المراعي خالي اللاكتوز 4×1 لتر، أو شدّة المراعي شيدر 6×113 جم، أو عرض كرافت 2×870 جم، أو كرتون مياه/عبوات محددة بالوحدة).
3. **فحص الجودة (`STANDARD.md` / `process.py`):**
   - تُرفض الصورة إذا كان بُعد المنتج أقل من `450` بكسل (`MIN_PX = 450`)، أو مظلمة (`lum < 60`)، أو مهزوزة (`sharpness < 150`).
4. **المعالجة والمقاس والتوسيط (`STANDARD.md` / `process.py` / كوميت `1bfadfc`):**
   - الحفظ بصيغة `p/<id>-std.webp` بمقاس `300×300` `RGBA WEBP` (لا نكتب فوق ملف موجود).
   - حجم المنتج داخل المربع: العرض حتى `84%` والطول حتى `78%`، متوسّط أفقياً ونازل قليلاً عن المنتصف (`BOTTOM = 0.14`).
   - صور الاستوديو (خلفية بيضاء أو شفافة) لا نرفع سطوعها (`gamma = 1.0`) حتى لا تبهت الألوان، مع تباين ولون `1.06` وحدة خفيفة.
   - **العبوات البيضاء أو الشفافة ذات الحواف الفاتحة** (جالون حليب/لبن، علب زبادي ولبنة وفيتا بيضاء، برطمانات جبن كريمي، عبوات مياه شفافة أو علب بيضاء مثل دايت/مونستر ألترا أبيض) تُحفظ على **خلفية بيضاء نقية** حتى لا يتآكل جسم العبوة، والعبوات الملونة/المعدنية/الشفافة ذات أصل PNG شفاف تُفرّغ خلفيتها.
5. **بعد ربط الصور المعتمدة:** تشغيل `python3 tools/photos/cutouts.py data.json` لتجهيز صور البنرات المقصوصة في `pc/`.
6. **سياسة النشر:** العمل على فرع خاص `ag/dairy-50-images` فقط، وعدم الدمج في `main` أو `gh-pages` إلا بأمر صريح «نزّله».

---

## 2) طريقة التنزيل والتدقيق البصري والتطبيق

في هذه البيئة السحابية، الاتصال المباشر بالمواقع الخارجية محجوب عن الطرفية والمتصفح، بينما البحث بالباركود يعمل. لإكمال التنزيل والتدقيق البصري هنا مباشرة (أو من جهازك):

- **الخيار أ (تشغيل من هنا مباشرة):** فعّل الوصول الخارجي (Turbo mode) أو أضف هذه النطاقات (40 نطاقاً) إلى `allowed_hosts` ثم أخبرني، وسأنزّل الصور الـ 405 وأفحصها بصرياً وحدة بوحدة وأعالجها وأرفعها على الفرع:
  `alghoneim.com`, `almmedia.almarai.com`, `app-api.storeseco.com`, `assets.wuiltstore.com`, `bf1af2.akinoncloudcdn.com`, `buyzo.co`, `calories-mall.com`, `careem-catalog-media.media.careem.com`, `cdn.files.salla.network`, `cdn.mafrservices.com`, `cdn.moshtare.com`, `cdn.salla.sa`, `d2j6dbq0eux0bg.cloudfront.net`, `durkignexzcpg.cloudfront.net`, `ecombe.nahdionline.com`, `ed0f1e.cdn.akinoncloud.com`, `f.nooncdn.com`, `furdtk.com`, `hungerstation.dhmedia.io`, `images.matjrah.online`, `images.todoorstep.com`, `img.ananinja.com`, `img.fattuta.com`, `img.zid.store`, `maqadhe.com`, `market.hypermousa.com`, `masterpoint.tajer.es`, `mcprod.hyperone.com.eg`, `media.ansargallery.com`, `media.mapp.sa`, `media.zid.store`, `mubarkiah.fra1.cdn.digitaloceanspaces.com`, `mudha.net`, `nada.com.sa`, `storeseco.com`, `wadifatma.com.sa`, `wave-grocery.s3.eu-central-1.amazonaws.com`, `waw.sa`, `www.mumzworld.com`, `www.nadec.com`
- **الخيار ب (تشغيل فوري من جهازك عبر السكربت الجاهز):**
  ```bash
  git checkout ag/dairy-50-images
  python3 tools/photos/fetch_dairy_50.py --sources all --download
  # راجع لوحات الصور في:
  #   tools/photos/raw_dairy_50/review_sheet_*.png
  #   tools/photos/raw_cheese/review_sheet_*.png
  #   tools/photos/raw_drinks/review_sheet_*.png
  python3 tools/photos/fetch_dairy_50.py --sources all --apply
  python3 tools/photos/cutouts.py data.json
  ```
  (ويمكن تشغيل قسم واحد فقط عبر `--sources dairy` أو `--sources cheese` أو `--sources drinks`).

الملفات الجاهزة على الفرع:
- `tools/photos/dairy_50_sources.json` — قائمة الـ **160 منتجاً** لقسم الألبان والبيض بروابطها الحقيقية الأساسية والبديلة.
- `tools/photos/cheese_sources.json` — قائمة الـ **79 منتجاً** لقسم الأجبان بروابطها الحقيقية الأساسية والبديلة.
- `tools/photos/drinks_sources.json` — قائمة الـ **166 منتجاً** لقسم المشروبات والمياه بروابطها الحقيقية الأساسية والبديلة.
- `tools/photos/fetch_dairy_50.py` — سكربت التنزيل (يدعم `--sources {dairy,cheese,drinks,all}` والاستئناف التلقائي عبر الكاش) وفحص الجودة وتوليد لوحات المراجعة والمعالجة حسب `STANDARD.md`.

---

## 3) قائمة الـ 160 منتجاً الأعلى مبيعاً في قسم الألبان والبيض (`dairy`)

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
| 13 | `x6287004980123` | `6287004980123` | زبادي قريه | 180 جم | 154 | نعم | [رابط الصورة](https://cdn.files.salla.network/products/1113600564/7a5b73f5-d41c-463c-97f0-a2f2d4ab11b0-standard.webp) |
| 14 | `x6281057002658` | `6281057002658` | نادك حليب كامل الدسم | 800 مل | 113 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a55fedbf9c55b759d3f95d.png?width=1440&quality=75&webp=true) |
| 15 | `x6281057030019` | `6281057030019` | نادك زبادي كامل الدسم | 400 جم | 103 | نعم | [رابط الصورة](https://img.ananinja.com/media/ninja-catalog-42/sa_creations/supplier/6281057030019.png?w=1080) |
| 16 | `x6281007038959` | `6281007038959` | المراعي حليب فانيليا | 150 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a012271a0148fcd5256571.png?width=1440&quality=75&webp=true) |
| 17 | `x6281007038980` | `6281007038980` | المراعي حليب نجوم موز | 150 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a01261bb0d09983d4c7ae5.png?width=1440&quality=75&webp=true) |
| 18 | `x6281022120370` | `6281022120370` | الصافي حليب كامل الدسم | 180 مل | 93 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac13c54b14ee68c27fcfab7.png?width=1440&quality=75&webp=true) |
| 19 | `x6281022134087` | `6281022134087` | الصافي يوبروحليب بروتين فانيليا | 250 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/dPNRyP/tLaIPOFgBXg7ghtqEGoU4dXw1HYVjtlBZYRA5l92.png) |
| 20 | `x6281026121366` | `6281026121366` | الربيع حليب كامل الدسم | 125 مل | 93 | نعم | [رابط الصورة](https://img.fattuta.com/p/FS55D79E9E79/1d53de3411_640.webp) |
| 21 | `x6281026121403` | `6281026121403` | الربيع حليب شوكولاتة | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bc12d5758be5c484c0b3.jpg?width=1440&quality=75&webp=true) |
| 22 | `x6281026121441` | `6281026121441` | الربيع حليب فراولة | 125 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/dPNRyP/tJeb04AEjEnq4yudfdRbMcTBrSihLh3MLg1H5w4L.png) |
| 23 | `x6281039141115` | `6281039141115` | السعودية حليب للأطفال في طور النمو فانيليا | 200 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/6p2EJujizHf2KfUnKqHH8QTpFAIfMdlYbcIlg895.jpg) |
| 24 | `x6281039162011` | `6281039162011` | السعودية حليب بالتمر | 200 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/dPNRyP/ElYXDmUgwShyyBwA8Tm40B2LIPF45AknJYM8Ageh.png) |
| 25 | `x6281039163216` | `6281039163216` | السعودية حليب شوكولاتة | 200 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689e00338fefcf4041dcb7c4.png?width=1440&quality=75&webp=true) |
| 26 | `x6281039163414` | `6281039163414` | السعودية حليب فراولة | 200 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/67f4d2a26154a7f9767443d9.jpg?width=1440&quality=75&webp=true) |
| 27 | `x6281039172911` | `6281039172911` | السعودية حليب دبل شوكولاتة 125 مل | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a84296e178702b2c96ef71a.jpg?width=1440&quality=75&webp=true) |
| 28 | `x6281039174113` | `6281039174113` | السعودية حليب بالفانيلا | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bcacd5758be5c484eee5.jpg?width=1440&quality=75&webp=true) |
| 29 | `x6281039174410` | `6281039174410` | السعودية حليب بالفانيلا 200 مل | 200 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/b0ef529c-e833-4500-9911-30779726d584-741x1000-OPg8wQnrfa4oByy2o4f3DqIDBad5eB46kIPaEyHj.jpg) |
| 30 | `x6281039175318` | `6281039175318` | السعودية حليب الشوكولاتة بالكراميل | 200 مل | 93 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/9e20cce2-3dfc-49e7-ad20-f4777ee68421-1000x1000-jXZEKBOaSE2wVUuD78gi748vyN1zkeg4tk4kG9y7.png) |
| 31 | `x6281057000067` | `6281057000067` | نادك حليب كامل الدسم | 200 مل | 93 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a55f86bf9c55b759d3f934.png?width=1440&quality=75&webp=true) |
| 32 | `x6281057001064` | `6281057001064` | نادك حليب قليل الدسم | 200 مل | 93 | نعم | [رابط الصورة](https://media.zid.store/cdn-cgi/image/fit=scale-down,width=1000,height=1000/https://media.zid.store/969aaff4-b667-4f28-be4e-713e1977b550/d5bb9e06-2b15-43ef-978f-c803cd3e6178.jpg) |
| 33 | `x6281057007011` | `6281057007011` | نادك حليب فراولة 125 مل | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac7d57c360bb9d3dedf6117.png?width=1440&quality=75&webp=true) |
| 34 | `x6281057007035` | `6281057007035` | نادك حليب فانيليا | 125 مل | 93 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a55e3fc7df185247cfc5fb.png?width=1440&quality=75&webp=true) |
| 35 | `x6287042121007` | `6287042121007` | نادك حليب نوق بالشوكولاتة | 125 مل | 93 | لا | [رابط الصورة](https://img.fattuta.com/p/FS7E411C3885/c0cc6ec0bb_640.webp) |
| 36 | `x6281062510506` | `6281062510506` | الوطنية حليب ماعز | 1 لتر | 92 | نعم | [رابط الصورة](https://images.matjrah.online/1404/image/catalog/1759398786-1700260736-29-1100x1100-1100x1100.png) |
| 37 | `x7613039093801` | `7613039093801` | نستله حليب عصار شوكولاتة | 450 جم | 92 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6968d65ac36ccc0a6d573dd1.png?width=1440&quality=75&webp=true) |
| 38 | `x5711953195235` | `5711953195235` | بوك زبادي بروتين بنكهة التوت | 150 جم | 85 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/9efc7ddc-d718-499b-a9ca-834e4f9004e5-500x500-2d02V4uk09CvIQoGJTEA6aBYJBgQrTTzFn8np0ND.png) |
| 39 | `x6281007038614` | `6281007038614` | حليب المراعي مجفف | 900 جم | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69426245a6585482ce640bce.png?width=1440&quality=75&webp=true) |
| 40 | `x6281007050890` | `6281007050890` | المراعي حليب لاكتوز | ربطة | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bd12d5758be5c485076f.jpg?width=1440&quality=75&webp=true) |
| 41 | `x6281007070058` | `6281007070058` | المراعي حليب كامل الدسم | 1.4 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6900a5aae011ef57b6a0b730.jpg?width=1440&quality=75&webp=true) |
| 42 | `x6281007073110` | `6281007073110` | المراعي حليب البروتين شوكولاتة | 400 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68e63e19dd10097785ca0c2d.png?width=1440&quality=75&webp=true) |
| 43 | `x6281007073301` | `6281007073301` | المراعي حليب غني وكريمي | 2 لتر | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/1ae8c7f4-1a9a-4523-9979-9d8de4b4df42-1000x1000-5JBN0TZcUpMZYyQRImy243nGlWCiG33nEjGwFl0t.png) |
| 44 | `x6281022120349` | `6281022120349` | الصافي حليب كامل الدسم | 1.5 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bb92d5758be5c4849b6e.jpg?width=1440&quality=75&webp=true) |
| 45 | `x6281022120363` | `6281022120363` | الصافي حليب كامل الدسم | 360 مل | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/696367f13d0809ff893f1e5b.png?width=1440&quality=75&webp=true) |
| 46 | `x6281022120417` | `6281022120417` | الصافي حليب كامل الدسم | 850 مل | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ad4bfd930fa8afde45756b1.png?width=1440&quality=75&webp=true) |
| 47 | `x6281022120431` | `6281022120431` | الصافي حليب كامل الدسم | 2.9 لتر | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/jROPm/78d96900-6a3b-406a-baaa-d4fe53c53abc-1000x1000-1QOkJDEjsppdUrbwvMbq9Yu8etPmtSS8Qg7QTmCC.png) |
| 48 | `x6281022120967` | `6281022120967` | الصافي حليب كامل الدسم | 1.2 لتر | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/jROPm/c1db1200-c87d-420f-bb4a-a5c19f65c115-1000x1000-4xiDRxBT8H6MInIJCca0TnNaAe9bjlVCGoVGg3hm.webp) |
| 49 | `x6281022122558` | `6281022122558` | الصافي داناو 5 فيتامينات بدون سكر | 160 مل | 85 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/7c5c9195-8e9d-46d2-afdf-95e3c544073b-752.94117647059x1000-LaLrhpMiiRRn4D61rSZGQ3sG2zx2uJVVhYseFBAk.jpg) |
| 50 | `x6281022125344` | `6281022125344` | الصافي حليب قليل الدسم | 1.5 لتر | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/AzAbWD/NQpPOwIwyR7INtDphMtREiFWYeihhkjVzjjMo3Ro.jpg) |
| 51 | `x6281022134063` | `6281022134063` | الصافي يوبرو حليب بروتين بالمانشا | 300 مل | 85 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/15e1ecfc-d9e9-4954-a1d9-74f797e27fea-1000x1000-TIAjmwajkU9F2tlHCsYTdON0aIHzpDu115HFgIRB.jpg) |
| 52 | `x6281022180411` | `6281022180411` | الصافي حليب طويل الاجل قليل الدسم | 1 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69de478ea113029a172eaadd.jpg?width=1440&quality=75&webp=true) |
| 53 | `x6281026121007` | `6281026121007` | الربيع حليب | 185 مل | 85 | نعم | [رابط الصورة](https://cdn.salla.sa/wpzly/978f6e8c-2844-4c6e-9090-933b86d88048-1000x1000-nE2xGbam02HeL8jmULo2ZxQslw2Q0QXwxNUYlUoL.png) |
| 54 | `x6281026121182` | `6281026121182` | الربيع حليب بالشوكولاتة | 185 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69638f529c348ff5b1ecd325.png?width=1440&quality=75&webp=true) |
| 55 | `x6281039101218` | `6281039101218` | السعودية حليب خالي الدسم | 1 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68e63e57dd10097785ca133c.png?width=1440&quality=75&webp=true) |
| 56 | `x6281039105810` | `6281039105810` | السعودية حليب مدعم للاطفال بالعسل | 200 جم | 85 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/k367V3VquJO5rC2bJ51MYnFewnxepSdCX87rRcm1.png) |
| 57 | `x6281039160918` | `6281039160918` | حليب السعودية شوكولاتة | 1 لتر | 85 | لا | [رابط الصورة](https://calories-mall.com/web/image/product.template/214906/image_1024?unique=f61e0cc) |
| 58 | `x6281039161816` | `6281039161816` | حليب السعودية بالتمر | 1 لتر | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/darkstores/nv-global-catalog/sa/91b1c1a1-c4a1-4e8e-9c51-03dd5f80a119.png) |
| 59 | `x6281039371215` | `6281039371215` | السعودية حليب بودره | 1800 جم | 85 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/CMksnOY6DahdWpGAoaNSBRvpDLIOGkBTIkuEVmQx.jpg) |
| 60 | `x6281057002672` | `6281057002672` | نادك حليب قليل الدسم | 1.75 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac622e9662420fa61b00ca9.png?width=1440&quality=75&webp=true) |
| 61 | `x6281057002702` | `6281057002702` | نادك حليب فراولة | 360 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/693acccac9b0f486a58d4066.png?width=1440&quality=75&webp=true) |
| 62 | `x6281057002719` | `6281057002719` | نادك حليب شوكولاتة | 360 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6938392634fed8119a027d11.png?width=1440&quality=75&webp=true) |
| 63 | `x6281057011018` | `6281057011018` | نادك حليب قليل الدسم طويل الاجل | 1 لتر | 85 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6abff2595751ce1abdade52a.png?width=1440&quality=75&webp=true) |
| 64 | `x6281057015047` | `6281057015047` | نادك حليب بروتين شوكولاتة | 350 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a7efdbe97356d09b6c1a39.png?width=1440&quality=75&webp=true) |
| 65 | `x6281057015054` | `6281057015054` | نادك حليب بروتين فراولة | 350 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a7f037a26e1e2232f0f3d3.png?width=1440&quality=75&webp=true) |
| 66 | `x6281057015078` | `6281057015078` | نادك حليب بروتين فانيليا | 350 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6988773f523c807168c6265c.png?width=1440&quality=75&webp=true) |
| 67 | `x6281057016198` | `6281057016198` | نادك حليب كراميل مملح | 225 مل | 85 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/82992809-7dad-464b-b366-c11f2cb0208b-750.39745627981x1000-4sv8xybs4NOqWHrwxM8EjqgOAui1Ux6qqItO08IX.png) |
| 68 | `x6281057016204` | `6281057016204` | نادك حليب شوكولاتة جوز الهند | 225 مل | 85 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/d80e15c6-0464-4c38-9cba-2459fc7f0c35-750x1000-kLOjf24UJnjXySdRM2w2HGwCRx1XaFnyQRGfiLNu.png) |
| 69 | `x6281057016341` | `6281057016341` | نادك حليب كامل الدسم طويل الأجل بلو | 185 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68a18f70726e97ab0fd140dc.png?width=1440&quality=75&webp=true) |
| 70 | `x6281057016365` | `6281057016365` | نادك حليب بالفراولة بلو | 185 مل | 85 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68a18f6d726e97ab0fd13f8f.png) |
| 71 | `x6281057016389` | `6281057016389` | نادك حليب بالشوكولاتة بلو | 185 مل | 85 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/4rwkWScKYbF1XmW21BMVVkOvNMcl4CKtuC7Tpdi6.png) |
| 72 | `x6294017119235` | `6294017119235` | حليب نيدو اكياس | 2250 جم | 85 | لا | [رابط الصورة](https://www.mumzworld.com/media/catalog/product/n/e/nes-6294017119235-nido-nestle-fortified-milk-powder-pouch-2250g-1683801972.jpg) |
| 73 | `x6294017122037` | `6294017122037` | حليب نيدو مجفف | 1800 جم | 85 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/6a041075-2e60-4c2a-ac39-918b06501573-667.05882352941x1000-FmM7HPRXAzrWBkeINxYv7ji1eiDQYph2SzmK3fir.jpg) |
| 74 | `x6281022110098` | `6281022110098` | الصافي لبن عيران | 200 مل | 83 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685d12ade85118e9e57eeaac.png?width=1440&quality=75&webp=true) |
| 75 | `x6281022115727` | `6281022115727` | الصافي لبن بنكهة المانجو | 180 مل | 83 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bcd0d5758be5c484fa40.jpg?width=1440&quality=75&webp=true) |
| 76 | `x6281022115734` | `6281022115734` | الصافي لبن فراولة | 340 مل | 83 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/94ac4490-3da8-4f0d-937b-792beb7ef42f-1000x1000-pDUqnSrH6R10Cr8fh1rTgPJOFwXCTlWuLOnLwcpO.jpg) |
| 77 | `x6281022115741` | `6281022115741` | الصافي لبن مانجو | 340 مل | 83 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/c41c9259-537d-4c0f-bcac-a2743c120873-1000x1000-VNfiJPqDLtHpD375jUiOLzVKWlWDLIq9rUGK0mgv.webp) |
| 78 | `x6281057012237` | `6281057012237` | نادك لبن كامل الدسم | 340 مل | 83 | نعم | [رابط الصورة](https://cdn.salla.sa/dPKDdg/6a77e156-f63d-45d7-a647-0906d266ded8-785.17270429655x1000-9vtjWU6FC7aSAM0fwVcRaB9cOLw8Gx1jLzFQJO22.png) |
| 79 | `x6281057013470` | `6281057013470` | نادك لبن مانجو | 180 مل | 83 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/66c749b7030717353fea4ed8.jpg?width=1440&quality=75&webp=true) |
| 80 | `x6281007110402` | `6281007110402` | المراعي لبن كامل الدسم | 2 لتر | 82 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6900c4ee62ffda8fb9dbdea0.jpg) |
| 81 | `x6287004980079` | `6287004980079` | لبن القرية | 900 مل | 78 | نعم | [رابط الصورة](https://cdn.salla.sa/QdydVV/fe781082-4c5f-4d26-a860-2034cc638a8a-1000x1000-jBl5YjJaMCoqCrHRDJAaic7eLKxTgggvSx10IVQC.png) |
| 82 | `x6281007023511` | `6281007023511` | لبن المراعي قليل الدسم | 360 مل | 75 | نعم | [رابط الصورة](https://cdn.salla.sa/dPKDdg/274da060-a747-4ced-84a7-8622d9d857c6-749.80205859066x1000-ldyrsLdx5iZ5mcDdHZmLPcCKOBpeHbaUjMlyRWNu.png) |
| 83 | `x6281007037150` | `6281007037150` | زبادي المراعي الشام | 1 كجم | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac623c55ebe172c0714c893.png?width=1440&quality=75&webp=true) |
| 84 | `x6281007058704` | `6281007058704` | المراعي زبادي يوناني مانجو | 150 جم | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bb92d5758be5c4849b91.jpg?width=1440&quality=75&webp=true) |
| 85 | `x6281007070065` | `6281007070065` | المراعي لبن طازج | 1.4 لتر | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a00686bb0d09983d4c76fd.png?width=1440&quality=75&webp=true) |
| 86 | `x6281007076456` | `6281007076456` | المراعي زبادي يوناني فراوله قليل الدسم | 150 جم | 75 | نعم | [رابط الصورة](https://almmedia.almarai.com/Gallery/sku_18710082022152649.png) |
| 87 | `x6281022110050` | `6281022110050` | الصافي لبن عيران | 1.5 لتر | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68e63e3ddd10097785ca0fb6.png?width=1440&quality=75&webp=true) |
| 88 | `x6281022110074` | `6281022110074` | الصافي لبن عيران | 360 مل | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68e76d7dfd4cee05cad47a58.jpg) |
| 89 | `x6281022113150` | `6281022113150` | الصافي لبن كامل الدسم | 1.2 لتر | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ab100dcb31e8fc18d22cb15.png?width=1440&quality=75&webp=true) |
| 90 | `x6281022117554` | `6281022117554` | الصافي اكتيفيا كفير مانجو | 280 مل | 75 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/f6d17bad-1b68-4acb-9325-176487f465ad-1000x1000-6LXyoUMdYzJFDG1k3w5Q0SKzGIleydDzNskIaUtl.png) |
| 91 | `x6281022117561` | `6281022117561` | الصافي اكتيفيا كفير توت ازرق | 280 مل | 75 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/29334f4e-6476-4a06-b692-d3eaa0237feb-1000x1000-63NzoHDrBYjM8lEbPu8HAg614aBSUzEs34NZM52a.png) |
| 92 | `x6281022118094` | `6281022118094` | الصافي لبن اكتيفيا قليل الدسم | 1.750 مل | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/693161402a67dea98910ba38.png) |
| 93 | `x6281022123296` | `6281022123296` | الصافي اكتيفيا كفير دبل زيرو | 280 مل | 75 | لا | [رابط الصورة](https://durkignexzcpg.cloudfront.net/media/products/000_2041bZ4.webp) |
| 94 | `x6281022126990` | `6281022126990` | الصافي لبن كفير | 850 مل | 75 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/8e42b5ec-e6bf-491e-a8f7-3eebead9fcb7-1000x1000-v5LElOsxVqFAk4raWJiOYHjAyQ6iRyaCjx5AqXi0.jpg) |
| 95 | `x6281022131147` | `6281022131147` | الصافي كفير سادة | 850 مل | 75 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/f65e08f1-7017-4fe9-9bbf-22cacdd355ad-1000x1000-xOVOt1LPkspTjwn1yBub9Vt0Eus8LOmj1uKxXCS8.png) |
| 96 | `x6281022131239` | `6281022131239` | الصافي لبن كفير | 1.2 لتر | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/699da911b2303c009cd08f8c.jpg?width=1440&quality=75&webp=true) |
| 97 | `x6281022131307` | `6281022131307` | الصافي كفير تمر و هيل | 280 مل | 75 | لا | [رابط الصورة](https://careem-catalog-media.media.careem.com/catalogs/e79091443539966ba2742376c5e56bb2.png) |
| 98 | `x6281022131314` | `6281022131314` | الصافي كفير لومي ليمون | 280 مل | 75 | لا | [رابط الصورة](https://careem-catalog-media.media.careem.com/catalogs/267b2f63410f9c0f1f3ff06be57b5b60.png) |
| 99 | `x6281022132250` | `6281022132250` | الصافي زبادي | 1 كجم | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68e63deedd10097785ca04ac.png?width=1440&quality=75&webp=true) |
| 100 | `x6281057001149` | `6281057001149` | نادك زبادي منزوع الدسم | 170 جم | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6937d514e98c141d175ce5d1.png?width=1440&quality=75&webp=true) |
| 101 | `x6281057002597` | `6281057002597` | نادك لبن كامل الدسم | 800 مل | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a560cfbf9c55b759d3f9eb.png?width=1440&quality=75&webp=true) |
| 102 | `x6281057004133` | `6281057004133` | نادك لبن عيران | 225 مل | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6866ab90d35f4cb212119bf0.png?width=1440&quality=75&webp=true) |
| 103 | `x6281057005956` | `6281057005956` | نادك زبادي يوناني توت مشكل | 160 جم | 75 | نعم | [رابط الصورة](https://cdn.salla.sa/dPKDdg/9be50923-aed7-4c3e-8e55-6e3d023ba43c-667.05882352941x1000-dJTmkaK7Go2ahf4HQhoUTWxJ88Fkj90Wp8Ue0kQw.jpg) |
| 104 | `x6281057012220` | `6281057012220` | نادك لبن قليل الدسم | 2.85 لتر | 75 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bd2ad5758be5c48510ce.jpg?width=1440&quality=75&webp=true) |
| 105 | `x6281057016044` | `6281057016044` | نادك زبادي خالي من الاكتوز | 160 جم | 75 | نعم | [رابط الصورة](https://cdn.salla.sa/dPKDdg/5dfa430d-5621-4310-b431-c94be46f4f76-667.05882352941x1000-1O7JegOXeHBAq7b5uJqtbHngrGrxqfPIQIxnNTgq.jpg) |
| 106 | `x6281057018352` | `6281057018352` | نادك لبن مانجو كفير | 225 مل | 75 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/9a6fad56-60b2-4743-92b7-b2c0e3ccd087-1000x1000-XYzcCKFtgGQdNcTsb1iMq5Rky0KxgLJUKlbThmGj.png) |
| 107 | `x6281057018406` | `6281057018406` | نادك كفير شاي اخضر و ليمون | 225 مل | 75 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/b7879c42-b501-4b73-8a47-b2032818681a-1000x1000-ehG2FdAIiz25fL4SeK0rCxCtnDZDTSqXKfPxM9um.jpg) |
| 108 | `x6281057018888` | `6281057018888` | نادك كفير فراوله | 225 مل | 75 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/fa7b212b-d376-4664-bd31-9f592776b180-1000x1000-90AKGttOx3FwkmSvdNNTRa0vpjJdSjEYnNmYljd0.webp) |
| 109 | `x6281057018895` | `6281057018895` | نادك زبادي كفير توت مشكل | 160 جم | 75 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/a757a033-43f3-407f-b8fa-e733b4b936c8-1000x1000-rTOetDpNTUR6UdSkJyzD8vJcfZ67ZobmdgLMJFol.jpg) |
| 110 | `x6271002101727` | `6271002101727` | كددي حليب كامل الدسم | 180 مل | 68 | نعم | [رابط الصورة](https://cdn.salla.sa/wpzly/fOHdwc5j55NZyq6sdVTMMmg0z1pZcBnU0zH4JFNQ.png) |
| 111 | `x6281022101188` | `6281022101188` | داناو 5 فيتامينات | 180 مل | 68 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68ac523263c3a241887be5e4.png?width=1440&quality=75&webp=true) |
| 112 | `x6281048105108` | `6281048105108` | قشطة قيمر بوك | 125 مل | 63 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ad717fb744f97ead9a30c7c.jpg?width=1440&quality=75&webp=true) |
| 113 | `x3575410594922` | `3575410594922` | روناجرو حليب أطفال | 1700 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/yKErG/ca3a6f93-f29a-4990-b6bb-98ade92325be-1000x1000-jc4QPkABVt9f4v4609uZ9hqNekJFHAai12jxttqY.jpg) |
| 114 | `x3575410716676` | `3575410716676` | رونالاك حليب أطفال رقم 2 | 850 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/yKErG/d6ee2627-2ba9-4d0f-96be-ec03095d94da-1000x1000-euUARmFheO3NQXpiLodHrioD7bQy86c3E8xzzQ4m.jpg) |
| 115 | `x3575410727344` | `3575410727344` | رونالاك حليب أطفال رقم 1 | 400 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/yKErG/3c11e15d-bfdd-4fad-a17f-27edb7eb097e-1000x1000-5jn5Ypf4F3WeUAEnC5miNx3DbZcX3xgNFktHVRj5.jpg) |
| 116 | `x4003490052937` | `4003490052937` | حليب بوني زجاج كبير كامل الدسم | 340 جم | 60 | لا | [رابط الصورة](https://bf1af2.akinoncloudcdn.com/products/2024/12/16/218842/46148d44-7480-49c3-9ef1-78241f1b01a2_size1920x1920.jpg) |
| 117 | `x6253350506560` | `6253350506560` | بيان حليب بودرة | 1800 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/vwaxy/C7O5bl30hyaHqZ5wYItpDANHIjntZfWGnw4AOzMK.png) |
| 118 | `x6253350506645` | `6253350506645` | بيان حليب بودره | 900 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/HqxsU0KjLTPKc1B2mUhmfRtHIhd64qCvjVjRjG23.jpg) |
| 119 | `x6281018140368` | `6281018140368` | ندى حليب كامل الدسم طويل الأجل | 1 لتر | 60 | نعم | [رابط الصورة](https://nada.com.sa/wp-content/uploads/2024/12/UHT-1L-FC-RC-AR.jpg) |
| 120 | `x6281020173484` | `6281020173484` | لونا حليب مركز عدني | 170 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/a72db031-acda-4a01-911c-951345f5c566-667.05882352941x1000-1uX0YrAXKyOrPUE8YsbPxP1BZ1g0sVhhWDzxwMWe.jpg) |
| 121 | `x6281020314337` | `6281020314337` | لونا حليب مركز | 170 جم | 60 | لا | [رابط الصورة](https://cdn.mafrservices.com/pim-content/SAU/media/product/766532/1782826800/766532_main.jpg) |
| 122 | `x6281021110105` | `6281021110105` | ابو قوس حليب طويل الاجل | 1 لتر | 60 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/73c2d0ac-1c8d-44b0-ac33-748647fdf3b1-1000x1000-M5ZvGMwx4f4ZN7KTuVxVVOQdRvatBIltvq0gEV3N.png) |
| 123 | `x6281022183382` | `6281022183382` | صافيو تعزيز المناعة شوكولاتة | 140 مل | 60 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a706bcd829684dc2dde3fdb.jpeg?width=1440&quality=75&webp=true) |
| 124 | `x6281022183405` | `6281022183405` | صافيو تعزيز مناعة نكهة الموز | 140 مل | 60 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac3549ca945a8b100d28f13.png?width=1440&quality=75&webp=true) |
| 125 | `x6281100113119` | `6281100113119` | حليب وادي فاطمة بودرة | 900 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/onBjjB/0a94a0cd-73cf-46a5-b315-758e90e00dd5-500x500-gAFV8K3PciZC9ncYKux3lJRAzYakRRMcdqtWoWcL.png) |
| 126 | `x6281100113157` | `6281100113157` | حليب بودرة وادي فاطمة | 2500 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/ZOylQ/56a7a6cb-28f9-4a4b-b016-78cff88494ae-1000x1000-471LaCHmUSJ2xuZEc6HAmOchV02Pat7Uc4Vqvowx.png) |
| 127 | `x6281100680093` | `6281100680093` | حليب الطائي سائل | 170 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/qGxrQ/30e17224-c623-4b2c-8379-25a8fe317d91-1000x931.54761904762-qoW8jCJnva8xYZNACdbLHQDo6fftPXhvid2SyvfB.png) |
| 128 | `x6281101490233` | `6281101490233` | الخير حليب كامل الدسم | 900 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/onBjjB/3f1Q8IJwYmDAb6HRvggS0q4eGTc7ZHoAJrGvfSHF.png) |
| 129 | `x6287004980048` | `6287004980048` | حليب القرية | 900 مل | 60 | نعم | [رابط الصورة](https://cdn.salla.sa/YZVXo/2ab59076-2a78-4ad2-beda-0e26ff5a91df-750x1000-LECIxrTjSRUOfqJfHJdeMkocNzj2SGsp59GbBhNh.png) |
| 130 | `x8716200675499` | `8716200675499` | حليب ابو قوس عدني | 160 مل | 60 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ad4bfb630fa8afde45747eb.png?width=1440&quality=75&webp=true) |
| 131 | `x9415007015734` | `9415007015734` | حليب انكور | 1800 جم | 60 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/hh1FPt9RVbLMaLSYdJOr3LtqCUHZm8QhFT5wxpEH.jpg) |
| 132 | `x9415007021711` | `9415007021711` | اكياس انكور | 2.25 كجم | 60 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2ee5c97953c774623b84.png?width=1440&quality=75&webp=true) |
| 133 | `x6281022126587` | `6281022126587` | اكتيفيا يوناني فراولة | 180 مل | 58 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac66280662420fa61b06260.png?width=1440&quality=75&webp=true) |
| 134 | `x6281022118308` | `6281022118308` | زبادي اكتيفيا | 125 جم | 57 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6941174fee334f273f56b7cb.jpg?width=1440&quality=75&webp=true) |
| 135 | `x5711953040641` | `5711953040641` | بوك كريمة طبخ خفيفة | 500 جم | 55 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69491633b64416af3a9b7743.png?width=1440&quality=75&webp=true) |
| 136 | `x6281007031783` | `6281007031783` | المراعي كريمة الخفق | 1 لتر | 55 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bca0d5758be5c484e8c0.jpg?width=1440&quality=75&webp=true) |
| 137 | `x6281007032070` | `6281007032070` | كريمة الطبخ المراعي قليلة الدسم | 500 مل | 55 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/699ee86c788eb8ff51b7f941.png?width=1440&quality=75&webp=true) |
| 138 | `x6281007033152` | `6281007033152` | زبدة المراعي طبيعية غير مملحة | 400 جم | 55 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac7d2ed360bb9d3dedf5e2f.png?width=1440&quality=75&webp=true) |
| 139 | `x6281007035095` | `6281007035095` | المراعي زبدة غير مملحة 100 جم × 10 | علبة | 55 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/hs-sa/Farm/6281007035095.jpg) |
| 140 | `x6281007042642` | `6281007042642` | المراعي قشطة | 170 جم × 6 | 55 | لا | [رابط الصورة](https://cdn.salla.sa/cdn-cgi/image/fit=scale-down,onerror=redirect,format=auto,width=800/jROPm/UgVx55zz1Wx36qRqc05cVLFGKJNauHqMwctmdv4E.jpg) |
| 141 | `x6281014800563` | `6281014800563` | قودي زبدة بالعسل | 510 جم | 55 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/RlbTVE7RAAHZKc7HxkOmtv7mH8HhgsrS8J5j0NJr.jpg) |
| 142 | `x6281048105702` | `6281048105702` | بوك قشطه مخفوقه | 250 جم | 55 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/eae13df2-4283-4a96-b31d-6f01c592531c-1000x1000-pZrlvOzK06yRttp2uzn8wUH3pGhG3LgoHOMf09D4.jpg) |
| 143 | `x6281057004874` | `6281057004874` | نادك قشطة لايت | 100 جم | 55 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/95f2932f-6485-494d-8bf4-8743a8e4857c-1000x1000-tganNp8ADb6CJhRFFLsfUTXUMXq9BJDrGLGkYUgP.png) |
| 144 | `x6281057005512` | `6281057005512` | نادك كريمة الخفق | 1 لتر | 55 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/695259fc63f6ba54c4802fc8.jpg) |
| 145 | `x6281057006113` | `6281057006113` | نادك كريمة الطبخ | 500 مل | 55 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2f7dc97953c774629af1.png?width=1440&quality=75&webp=true) |
| 146 | `x6281057006120` | `6281057006120` | نادك كريمة الخفق | 500 مل | 55 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/35d1eb14-7e59-440f-8ca7-37855afe38b7-1000x1000-SVEjzzodRRtlLr3IIpOTdzXX5Tw51di76nGg25v1.png) |
| 147 | `x6281057081066` | `6281057081066` | نادك زبدة | 1 كجم | 55 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68deb081e02071aa8759c343.png?width=1440&quality=75&webp=true) |
| 148 | `x6281007032834` | `6281007032834` | زبادي فيتال بطبقة الفواكه | 140 جم | 50 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2f7dc97953c774629b26.png?width=1440&quality=75&webp=true) |
| 149 | `x6281022116472` | `6281022116472` | اكتيفيا زبادي جامد كامل الدسم | 150 جم | 50 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68b6d362b703d0c2fc918bae.png?width=1440&quality=75&webp=true) |
| 150 | `x6281022117356` | `6281022117356` | اكتيفيا زبادي جو فراولة | 280 مل | 50 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bb92d5758be5c4849bba.jpg?width=1440&quality=75&webp=true) |
| 151 | `x6281022117363` | `6281022117363` | اكتيفيا زبادي جو مانجو خوخ | 280 مل | 50 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a0db5ca4c38382ab2debff2.png?width=1440&quality=75&webp=true) |
| 152 | `x6281022117370` | `6281022117370` | اكتيفيا زبادي جو خوخ | 280 مل | 50 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a0db54ffa84050a3cdbd064.png) |
| 153 | `x6281022117387` | `6281022117387` | اكتيفيا زبادي جو كيوي فراولة | 280 مل | 50 | لا | [رابط الصورة](https://careem-catalog-media.media.careem.com/catalogs/046b84cb33616cb70ea177bfc35d9e68.png) |
| 154 | `x6281022118070` | `6281022118070` | لبن اكتيفيا قليل الدسم | 375 مل | 50 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2f7dc97953c774629b02.png?width=1440&quality=75&webp=true) |
| 155 | `x6281022118407` | `6281022118407` | لبن اكتيفيا | 850 مل | 50 | لا | [رابط الصورة](https://cdn.salla.sa/QdydVV/c21e07b1-c44d-462b-91f7-23f484cfcb4f-1000x1000-bUA6QGNEAChyJyIXUFFfoduoXnSoU9u5RbsrGLoe.png) |
| 156 | `x6281022132366` | `6281022132366` | اكتيفيا زبادي يوناني حبوب وشوفان | 150 جم | 50 | نعم | [رابط الصورة](https://cdn.salla.sa/Rwzaq/4325b00c-a01b-4325-b7ac-986aefda2630-1000x1000-8YGAhGinlnU1MVJyTVmnzByOY4oWHnkSkebwjzZ3.jpg) |
| 157 | `x5740900864405` | `5740900864405` | لورباك زبدة غير مملحة | 400 جم | 30 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69491633b64416af3a9b7749.png?width=1440&quality=75&webp=true) |
| 158 | `x9556626001002` | `9556626001002` | سمن شوكة وملعقة | 450 جم | 30 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/6d46529d-8466-47b1-887c-1bc6af0fa272-1000x1000-W9AIcTQebATgddR7OIaZiuPQObaPcMsDFEzo5kmq.jpg) |
| 159 | `x9556626001019` | `9556626001019` | سمن شوكة وملعقة | 900 جم | 30 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/a7316c6f-493d-4643-b612-8a943e4c60f4-1000x1000-tjgRz6abXa1cNBoNOMDmuYgD2xVz9MlefJPbKayT.jpg) |
| 160 | `x9556626001088` | `9556626001088` | سمن شوكة وملعقة | 2 كجم | 30 | لا | [رابط الصورة](https://cdn.files.salla.network/theme/1161513754/5295d6a9-1738-4cc2-a05c-5f0c72bb561d_500x500.png) |

---

## 4) قائمة الـ 79 منتجاً الأعلى مبيعاً في قسم الأجبان (`cheese`)

| # | المعرّف | الباركود | الاسم | الحجم | `rk` | عبوة بيضاء | رابط الصورة الحقيقية الأساسي |
|---|---|---|---|---|---|---|---|
| 1 | `x6281007037181` | `6281007037181` | المراعي لبنة فاخرة | 180 جم | 188 | نعم | [رابط الصورة](https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/dc77d1ae-65ef-4853-88fb-36fd3302faf5.jpg) |
| 2 | `x6281057015979` | `6281057015979` | نادك لبنة زيتون | 180 مل | 84 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69677e11093314255a95493a.png?width=1440&quality=75&webp=true) |
| 3 | `x3073781142372` | `3073781142372` | أبو ولد جبنة سائل | 500 جم | 65 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/29fd54cb-c021-4b89-876a-429c4841249a-1000x1000-vux7absQ6nOAloy6jVT6DLieWdn3aZDMDgPaY5ev.png) |
| 4 | `x5711953164088` | `5711953164088` | بوك جبنة كاسات | 230 جم | 65 | نعم | [رابط الصورة](https://cdn.salla.sa/wpzly/psQcamztChFwQZUN0yXco7tgGX9mUWewaRvpcxGV.jpg) |
| 5 | `x5711953181399` | `5711953181399` | بوك جبنة مثلثات | 480 جم | 65 | لا | [رابط الصورة](https://cdn.mafrservices.com/pim-content/SAU/media/product/755231/1759737042/755231_main.jpg) |
| 6 | `x5711953200571` | `5711953200571` | بوك جبن سكوزي ضاغط قابل للدهن | 750 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/6a35b637-7bdb-446d-ae58-af66e4f29756-778.90625x1000-rvQXw8hyi0koYbR8wSpiBPYVL8NIWxsOqN8Zh3SR.jpg) |
| 7 | `x5711953202483` | `5711953202483` | بوك جبنة شيدر مبشور مكس | 400 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689b38a96d3b9e038bdf1692.jpg?width=1440&quality=75&webp=true) |
| 8 | `x5711953202940` | `5711953202940` | بوك جبن شيدر مبشور | 180 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689b38a96d3b9e038bdf1691.jpg?width=1440&quality=75&webp=true) |
| 9 | `x5760466732567` | `5760466732567` | بوك جبنة كريم | 200 جم | 65 | نعم | [رابط الصورة](https://cdn.salla.sa/NNKNq/75d390a7-735f-4200-8fff-98b5cadfc05d-1000x1000-R2VROvoYvVOB14w33IGDLZEyZ5WZ0hrLIlWCG3s4.jpg) |
| 10 | `x6281007021241` | `6281007021241` | المراعي لبنة كامل الدسم | 200 جم | 65 | نعم | [رابط الصورة](https://cdn.mafrservices.com/pim-content/SAU/media/product/404078/1755187203/404078_main.jpg) |
| 11 | `x6281007023955` | `6281007023955` | المراعي جبنة | 6 قطع | 65 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/GLjHUExSQQ0u8VpYTbGwTlNkSZNSFhFmWytOqZzt.jpg) |
| 12 | `x6281007023979` | `6281007023979` | المراعي جبن مربعات | 432 جم · 24 قطعة | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6aaf7c66268dfedd73001358.png?width=1440&quality=75&webp=true) |
| 13 | `x6281007026017` | `6281007026017` | المراعي لبنة تركية فاخرة | 400 جم | 65 | نعم | [رابط الصورة](https://cdn.salla.sa/jROPm/3npZVxZT88c7ciRQI33J3cYW0BoAVS1glw9s7KYI.jpg) |
| 14 | `x6281007026420` | `6281007026420` | المراعي جبن شرائح شيدر | 200 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6866ae38d35f4cb21211d9cf.png?width=1440&quality=75&webp=true) |
| 15 | `x6281007033053` | `6281007033053` | جبن شرائح المراعي قليل الدسم | 400 جم | 65 | لا | [رابط الصورة](https://bf1af2.akinoncloudcdn.com/products/2024/09/12/73728/7f8c9208-866e-43d1-bcc2-c43fa41bb599_size1920x1920.jpg) |
| 16 | `x6281007033077` | `6281007033077` | المراعي جبن شرائح برجر المراعي | 400 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/67150419-ce1d-442c-bd93-4a23f8805794-1000x1000-Fc6SzOmdgM1LWjkBqZP1rmq9QqP9wMV3m1MVEOAu.jpg) |
| 17 | `x6281007033091` | `6281007033091` | المراعي جبن شرائح شيدر | 400 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/60bd5ace-59ec-47ee-8791-451fd1739d49-1000x1000-JHrSSsfTKQJ1y3bmxqWSd8E5uKU41KnDn2G5gY1H.jpg) |
| 18 | `x6281007037112` | `6281007037112` | المراعي جبنة مربعات 3 × 6 | 180 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/VEERq9WylH0gtqf3XxXlhEgTgG3PLxDFimC6dJ8M.jpg) |
| 19 | `x6281007042499` | `6281007042499` | المراعي جبنة كريم | 120 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/2d5b0470-ffcc-478c-8b27-d02c46f72161-667.05882352941x1000-mXStehMcb16Fp8PSudtaqyUsfGAm0UjnFZAJFsen.jpg) |
| 20 | `x6281007043359` | `6281007043359` | المراعي جبنة كريم | 200 جم | 65 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/26e85146-b5d2-4dd8-8476-cf2a3692a995.jpg) |
| 21 | `x6281007058001` | `6281007058001` | المراعي جبنة شيدر كامل الدسم باكت | 250 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/ad3bef37-eaf8-4830-8d04-8df244f6cba1-1000x941.17647058824-nTUqKTrd1sc58dUk0XMiFI2JJpZpNW6eXvRYXo8F.jpg) |
| 22 | `x6281007063135` | `6281007063135` | المراعي جبنة موزاريلا | 900 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/3a01528c-1587-48ac-86e8-1a1c4f7d0421-1000x1000-mjOzyYRLIhrZlTdDgrpZjFMXY4IEnMU3YA3w0FUa.png) |
| 23 | `x6281007063265` | `6281007063265` | المراعي جبن شرائح ساندوتش | 400 جم | 65 | لا | [رابط الصورة](https://bf1af2.akinoncloudcdn.com/products/2024/09/12/73455/1da2b43e-b3fb-4149-bdb5-ae963a21e6e5_size1920x1920.jpg) |
| 24 | `x6281007072687` | `6281007072687` | المراعي جبنة يونانية فيتا تروفوس كيس | 200 جم | 65 | نعم | [رابط الصورة](https://almmedia.almarai.com/Gallery/50138-Almarai_Trofos_Greek-Feta-200g-Vacuum-Top-&-Bottom-Labels-V7_3D107202571741AM.jpg) |
| 25 | `x6281007072694` | `6281007072694` | المراعي جبنة يونانية فيتا تروفوس كيس | 400 جم | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/699ef1194d2e6d458180bcbb.png?width=1440&quality=75&webp=true) |
| 26 | `x6281007072700` | `6281007072700` | المراعي جبنة يونانية فيتا تروفوس علبة | 400 جم | 65 | نعم | [رابط الصورة](https://cdn.mafrservices.com/pim-content/SAU/media/product/753385/1758034805/753385_main.jpg) |
| 27 | `x6281007073912` | `6281007073912` | المراعي شرائح جبن شيدر | 400 جم · 20 شريحة | 65 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/ebf4bc4d-9b74-46d3-a91d-e93eda0daa31-750x1000-TAbORpQYC5xnv9Ug9i6PY314GL764yIlh4SyuiYf.png) |
| 28 | `x6281007073929` | `6281007073929` | المراعي شرائح جبن ساندويتش | 400 جم · 20 شريحة | 65 | لا | [رابط الصورة](https://cdn.mafrservices.com/sys-master-root/hfa/h57/52511828148254/709866_main.jpg) |
| 29 | `x6281007167826` | `6281007167826` | المراعي جبنة معلبات | 200 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/699ffc42bb0d09983d4c746f.png?width=1440&quality=75&webp=true) |
| 30 | `x6281007169004` | `6281007169004` | المراعي جبن شرائح برجر | حبة | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68deb0b6e02071aa8759dc88.png?width=1440&quality=75&webp=true) |
| 31 | `x6281007169202` | `6281007169202` | المراعي شرائح الجبن ساندوتش | حبة | 65 | لا | [رابط الصورة](https://img.ananinja.com/media/ninja-catalog-42/Banmaly/6281007169202_2.png) |
| 32 | `x6281007184489` | `6281007184489` | المراعي جبنة شيدر شرائح الجبن قليلة الدسم | حبة | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68deb081e02071aa8759c324.png?width=1440&quality=75&webp=true) |
| 33 | `x6281022166095` | `6281022166095` | الصافي جبنة فيتا | 500 جم | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6979b5efb286d768806535bb.png?width=1440&quality=75&webp=true) |
| 34 | `x6281022167016` | `6281022167016` | الصافي جبنة كريمة مطبوخة | 500 جم | 65 | نعم | [رابط الصورة](https://bf1af2.akinoncloudcdn.com/products/2025/06/17/79667/47ba1320-b9b8-4edb-9b69-eee3cdea5d12_size1920x1920.jpg) |
| 35 | `x6281022167184` | `6281022167184` | الصافي جبنة فيتا | 250 جم | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/686fdb2f1289c220eb1e726e.png?width=1440&quality=75&webp=true) |
| 36 | `x6281022167306` | `6281022167306` | الصافي جبن قشقوان | 350 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/105c6602-7929-4d26-9adf-6caf72749c5f-1000x1000-pTmF3nVTKH6W8KqBmZJp4HIK4l9pRo4EqVLZntGN.jpg) |
| 37 | `x6281022167368` | `6281022167368` | الصافي جبن موزاريلا | 200 جم | 65 | لا | [رابط الصورة](https://cdn.mafrservices.com/sys-master-root/h07/h14/26993935220766/620337_main.jpg) |
| 38 | `x6281048100707` | `6281048100707` | بوك جبنة موزاريلا مبشورة | 400 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/NNKNq/e914d249-4d00-4275-a2a4-a99892856a97-1000x1000-nvQ8UFdmxgranhcHolvh4bQN4aScHdMDGA1NLemo.jpg) |
| 39 | `x6281048100721` | `6281048100721` | بوك جبنة مبشورة موزاريلا | 900 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/XRVjV/a31ee9f9-67af-43f4-a54c-b3e823925f5f-1000x1000-5Q9UcqAR5lHONkwkVrfN4Z46MMBSqp4iQ9ro8rO5.png) |
| 40 | `x6281048105580` | `6281048105580` | بوك جبنة مثلثات | 8 قطع | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685d13c9e85118e9e57f449b.png?width=1440&quality=75&webp=true) |
| 41 | `x6281048106938` | `6281048106938` | بوك جبنة | 240 جم · 16 قطعة | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68deafd1e02071aa875982d0.png?width=1440&quality=75&webp=true) |
| 42 | `x6281048109458` | `6281048109458` | بوك جبنة شيداريلا | 180 جم | 65 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/2b17c5e9-32d3-4949-bfd2-4caa9eaaa9bf-852.12569316081x1000-bvYNY12ClAzhBiONWOhGBLK5IYyLOIL7seNv5Zdj.png) |
| 43 | `x6281048114490` | `6281048114490` | بوك جبنة موزاريلا البقرات الثلاث | 900 جم | 65 | لا | [رابط الصورة](https://bf1af2.akinoncloudcdn.com/products/2025/11/25/320259/8e4d04c8-1f48-4904-8224-74c95aabc517_size1920x1920.jpg) |
| 44 | `x6281057002115` | `6281057002115` | نادك جبنة موزاريلا | 200 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/693ff774ee334f273f56a924.jpg?width=1440&quality=75&webp=true) |
| 45 | `x6281057002122` | `6281057002122` | نادك جبنة موزاريلا | 500 جم | 65 | لا | [رابط الصورة](https://img.ananinja.com/media/ninja-catalog-42/81499e66-6c3b-4a0f-a5e0-39222aee1911_6281057002122-01.png?w=1080) |
| 46 | `x6281057002528` | `6281057002528` | نادك جبن فيتا كامل الدسم | 500 جم | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af3017c97953c77462fbeb.png?width=1440&quality=75&webp=true) |
| 47 | `x6281057002535` | `6281057002535` | نادك جبن فيتا كامل الدسم | 250 جم | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2f9bc97953c77462ae5b.png?width=1440&quality=75&webp=true) |
| 48 | `x6281057007318` | `6281057007318` | نادك جبن شرائح برجر | 400 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689dfcaf8fefcf4041d9fe07.png?width=1440&quality=75&webp=true) |
| 49 | `x6281057007400` | `6281057007400` | نادك جبن شرائح ساندويتش | 400 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bcd0d5758be5c484fa6f.jpg?width=1440&quality=75&webp=true) |
| 50 | `x6281057009077` | `6281057009077` | نادك لبنة فاخرة كامل الدسم | 180 جم | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2f24c97953c77462619e.png?width=1440&quality=75&webp=true) |
| 51 | `x6281057015986` | `6281057015986` | نادك لبنة بزعتر | 180 جم | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/696752ab8db57a0b53b1b673.png?width=1440&quality=75&webp=true) |
| 52 | `x6281057040001` | `6281057040001` | نادك جبنة فيتا بيضاء | 200 جم | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6866ab90d35f4cb212119c0d.png?width=1440&quality=75&webp=true) |
| 53 | `x6281057040025` | `6281057040025` | نادك جبنة فيتا ملح أقل كامل الدسم | 450 جم | 65 | نعم | [رابط الصورة](https://cdn.salla.sa/Rwzaq/40a171b3-0122-4f36-a444-893d0a51bd96-1000x1000-WmgoyHYc3NNh5jtyE4DIH2NxVlkSKsfulndFY5yg.jpg) |
| 54 | `x6281057050017` | `6281057050017` | نادك جبنة كريم قابلة للدهن | 140 جم | 65 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/75628c61-fe92-44c6-901a-50a9e9622bba-1000x1000-gc8bqZzbmelzPkMGqEYvPmsUSxXWjH5i3WtcSppt.png) |
| 55 | `x6281057050024` | `6281057050024` | نادك جبنة كاسات شبيه الجبنة كريم | 240 جم | 65 | نعم | [رابط الصورة](https://alghoneim.com/Content/Images/20220703093710470_1831241.jpg) |
| 56 | `x6281057050031` | `6281057050031` | نادك جبن كريم | 500 جم | 65 | نعم | [رابط الصورة](https://cdn.salla.sa/BrBYGy/5499d01f-f455-47d1-a4b3-21289ee9e3cf-1000x998.08429118774-gaYckbXOXJKXpQQLe7UvGERQeRz917ae1ZjGfoTA.png) |
| 57 | `x6281057050246` | `6281057050246` | نادك جبن مثلثات | 120 جم · 8 قطع | 65 | لا | [رابط الصورة](https://cdn.salla.sa/wpzly/rqM86had5f6jMSNc5WmHlcZKR4CjIfmPz2ScHp4Q.png) |
| 58 | `x6281057050253` | `6281057050253` | نادك جبن مثلثات | 240 جم · 16 قطع | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689e00e08fefcf4041dd36f1.png?width=1440&quality=75&webp=true) |
| 59 | `x6281057062652` | `6281057062652` | نادك جبن شرائح | 200 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68187934c3489b1613a885fa.jpg?width=1440&quality=75&webp=true) |
| 60 | `x9009301000369` | `9009301000369` | بوك جبن شرائح شيدر | 200 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689dfd88eca7e0ad0dd3ecf3.png?width=1440&quality=75&webp=true) |
| 61 | `x9009301000376` | `9009301000376` | بوك جبن شرائح عادية | 200 جم | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6b0489a65f7919277b1088f7.png?width=1440&quality=75&webp=true) |
| 62 | `x6281100500179` | `6281100500179` | فرسان موزاريلا مبشورة | حبة | 61 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685d30ee2c3f1fd36a79e86c.png?width=1440&quality=75&webp=true) |
| 63 | `x5033712451803` | `5033712451803` | الكبير أصابع جبنة الموزاريلا | 250 جم | 40 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/npGDvAUpPZtlXYZbamwo8bOTNphzeN59CMns07vf.jpg) |
| 64 | `x5711953113567` | `5711953113567` | كرافت جبنة شرائح لايت 200 × 10 | حبة | 40 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/856944f8-aef7-4d64-8d20-8fca9bda1e09-1000x1000-Z9kOS2mEHJMsUB13dG6oYh0tqLJ9rpiBUO9Cpp9z.png) |
| 65 | `x6084012090390` | `6084012090390` | كرافت جبن ٨٧٠ جم × ٢ عرض | حبة | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68bead74817e686ce2b9d17b.png?width=1440&quality=75&webp=true) |
| 66 | `x6084012090703` | `6084012090703` | كرافت جبن شيدر | 500 جم | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69491633b64416af3a9b775c.png?width=1440&quality=75&webp=true) |
| 67 | `x6223003771225` | `6223003771225` | داري بريزيدن جبنة بيضاء فيتا | 250 جم | 40 | نعم | [رابط الصورة](https://cdn.salla.sa/Rwzaq/f9d5abf1-6d89-4a9d-9d12-375ac4bdf99c-1000x1000-hBc79SLI93LJp5zaZ1KZ9SkmySCiouKhHNqGrs2o.jpg) |
| 68 | `x6281007024457` | `6281007024457` | جبنة شيدر مطبوخة | حبة | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/690cb874bd0926dd48b79e10.png?width=1440&quality=75&webp=true) |
| 69 | `x6281007026819` | `6281007026819` | جبنة فيتا مكعبات | 200 جم | 40 | نعم | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/3dfac062-0e10-4b87-af14-41b816f1152c/6e13f16f-3185-4174-bba6-b41ff2b089aa.png) |
| 70 | `x6281024010808` | `6281024010808` | برايد جبنة كامل الدسم | 200 جم | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689dfe13eca7e0ad0dd43ce6.png?width=1440&quality=75&webp=true) |
| 71 | `x6281051002265` | `6281051002265` | داري جبنة موزاريلا | 180 جم | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/690867396c2c6e5a187818c5.jpg?width=1440&quality=75&webp=true) |
| 72 | `x6281051004269` | `6281051004269` | داري جبن حلومي | 225 جم | 40 | نعم | [رابط الصورة](https://app-api.storeseco.com/storage/products/6281051004269.webp) |
| 73 | `x6281051099333` | `6281051099333` | داري جبن كريمي | 500 جم | 40 | نعم | [رابط الصورة](https://cdn.salla.sa/QdydVV/93b2e0af-207d-4722-b581-83889d4ecb17-1000x1000-wZpwYl9N8zICMu8VROkuLk0GHRCh5u1MjPUxdtH9.png) |
| 74 | `x6281102101237` | `6281102101237` | سالم جبنة شيدر | 113 جم | 40 | لا | [رابط الصورة](https://app-api.storeseco.com/storage/products/6281102101237.jpg) |
| 75 | `x7622210624918` | `7622210624918` | كرافت جبنة فيلادلفيا | 280 جم | 40 | نعم | [رابط الصورة](https://careem-catalog-media.media.careem.com/catalogs/12dcb45bc0e65360f44b286a86f9e4cb.png) |
| 76 | `x8690565003626` | `8690565003626` | بينار لبنة | 370 جم | 40 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6967b56a61f87bfc37326702.png?width=1440&quality=75&webp=true) |
| 77 | `x8692971031569` | `8692971031569` | داري لبنة بريزيدن | 550 جم | 40 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bc9bd5758be5c484e4f4.jpg?width=1440&quality=75&webp=true) |
| 78 | `x8692971031583` | `8692971031583` | داري لبنة بريزيدن تركية الكريمية | 275 جم | 40 | نعم | [رابط الصورة](https://cdn.salla.sa/wpzly/Y7A7A0KDA2b8EF7dDcF5XlkXzOxQLMZG2mrmj9vb.png) |
| 79 | `x8718444725206` | `8718444725206` | الادام جبنة شرائح 6 طبقات | 150 جم | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685d1464e85118e9e57f6fe0.png?width=1440&quality=75&webp=true) |

---

## 5) قائمة الـ 166 منتجاً الأعلى مبيعاً في قسم المشروبات والمياه (`drinks`)

| # | المعرّف | الباركود | الاسم | الحجم | `rk` | عبوة بيضاء | رابط الصورة الحقيقية الأساسي |
|---|---|---|---|---|---|---|---|
| 1 | `x12000057267` | `12000057267` | حمضيات علب | 240 مل | 462 | لا | [رابط الصورة](https://cdn.salla.sa/onBjjB/ZqpUh52ywm86sPpdgHTkSin963UjyIIFderIg3mN.png) |
| 2 | `x12000057427` | `12000057427` | ديو | 320 مل | 358 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/products/Dme91yJab8WvFlHryzlfGkq1Af1el8KKpp3zkUrt.png) |
| 3 | `x12000002311` | `12000002311` | بيبسي دايت عائلي | 2 لتر | 264 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ad4bfa730fa8afde457346d.png?width=1440&quality=75&webp=true) |
| 4 | `x12000048098` | `12000048098` | بيبسي | 250 مل | 264 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/1faa629f-31c2-4ce2-98a6-6b43672685cb-1000x1000-ZqaRK8F7lCsx9WMwY7lneSqisiKUaNBrV2QnwUuO.jpg) |
| 5 | `x12000057298` | `12000057298` | ديو علب | 240 مل | 262 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/6XwCKJCWhpTp6L8tUbqVuSzQ7UkILCLx3yNnuwle.png) |
| 6 | `x6287042953370` | `6287042953370` | ريتا جيمي كولا حمضيات | 240 مل | 216 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/4c563303-b4ea-4edf-a856-d252ade5d6f9-906.51085141903x1000-OKLlHk8BJdvkRNg2sozIQUNMzMagR42aU9eq3rL1.jpg) |
| 7 | `x5061013944113` | `5061013944113` | منستر الترا وايت | 500 مل | 197 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/a881bc01-cf7f-4cdf-9af3-f2a24713f571-1000x1000-xIOMsVoUplnHVAet11sSx8tR2mXtjZx43899SgU8.png) |
| 8 | `x12000800344` | `12000800344` | سفن اب عائلي | 2 - 2.25 لتر | 196 | لا | [رابط الصورة](https://cdn.salla.sa/wpzly/CqOuyMsr2w3FaPBpHcOI1Iz3vZWZP9vQXTeCZ7LM.png) |
| 9 | `x12000057465` | `12000057465` | شاني | 320 مل | 167 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/f89704e4-337d-4242-a3a4-710723e27cba-1000x1000-KTCnzqalK4szcm6iJpR9bo7Y0qlWIgTbpkJSGuGh.png) |
| 10 | `x6281060030112` | `6281060030112` | بايسن | 250 مل | 137 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/91bhv17YoxTF9meBrRJAarugbLM0Ns2iY6pnk3Na.jpg) |
| 11 | `x5061013945653` | `5061013945653` | منستر انرجي | 500 مل | 136 | لا | [رابط الصورة](https://cdn.salla.sa/jKRaK/3e8ff156-e72e-48be-b748-b9064b2b1b25-1000x1000-cLyEeMMA99qdJcUJ6x91sfSzOMzjwsBF6crMkLog.jpg) |
| 12 | `x5061013945684` | `5061013945684` | منستر مانجو لوكو | 500 مل | 136 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ad4c01c30fa8afde4576dc9.png?width=1440&quality=75&webp=true) |
| 13 | `x12000057397` | `12000057397` | ميرندا حمضيات | 320 مل | 121 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/72d9cc74-ad94-4b9d-b031-4076a61c7d06-1000x1000-pZG0RQ5TrcMMXDsSWO2gPKZriiZcJsBSClpMfJFM.jpg) |
| 14 | `x12000069413` | `12000069413` | بيبسي نايت | 320 مل | 121 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/261015a4-3342-4196-8014-0e3bc74de5c3-1000x1000-LknbPUXIvEYREshM5tTM53mh50CHCvRRh4fe5sjL.png) |
| 15 | `x12000800306` | `12000800306` | ديو | 330 مل | 121 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/3dfac062-0e10-4b87-af14-41b816f1152c/148c5b7b-d6c6-438c-86c3-4db07cd406e7.png) |
| 16 | `x12000804571` | `12000804571` | ميرندا حمضيات زجاج | 250 مل | 120 | لا | [رابط الصورة](https://cdn.salla.sa/wpzly/JQRYRb1CtgUnCXIw3vyFuKVaBeH7POZPnAN7F7oP.jpg) |
| 17 | `x12000051821` | `12000051821` | ميرندا برتقال | 325 مل | 112 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bc5fd5758be5c484ccb3.jpg) |
| 18 | `x6281035000188` | `6281035000188` | نوفا مياه شرب | 12 لتر | 111 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bc3ed5758be5c484c99d.jpg?width=1440&quality=75&webp=true) |
| 19 | `x5449000043382` | `5449000043382` | كوكا كولا علبة | 355 مل | 108 | لا | [رابط الصورة](https://market.hypermousa.com/8160-large_default/%D9%83%D9%88%D9%83%D8%A7%D9%83%D9%88%D9%84%D8%A7-%D9%83%D8%A7%D9%86%D8%B2-355-%D9%85%D9%84-%D8%B2%D9%8A%D8%A7%D8%AF%D9%87-10-%D9%85%D8%B4%D8%B1%D9%88%D8%A8%D8%A7%D8%AA-%D8%BA%D8%A7%D8%B2%D9%8A%D9%87-%D9%88%D8%B7%D8%A7%D9%82%D9%87.jpg) |
| 20 | `x5449000155337` | `5449000155337` | شويبس سودا مياه | 250 مل | 103 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68ff6192796fbfd64b7f2012.png?width=1440&quality=75&webp=true) |
| 21 | `x6287008230224` | `6287008230224` | نقي مياه شرب قطرة | 200 مل | 103 | نعم | [رابط الصورة](https://cdn.salla.sa/jROPm/CEnOngKHMA0FxQWmciropl3ARUPoN7KVLbx32aSM.png) |
| 22 | `x12000057373` | `12000057373` | سفن اب دايت | 320 مل | 95 | نعم | [رابط الصورة](https://mudha.net/wp-content/uploads/2024/08/%D9%84%D9%82%D8%B7%D8%A9-%D8%A7%D9%84%D8%B4%D8%A7%D8%B4%D8%A9-2024-11-12-171644.png) |
| 23 | `x12000066351` | `12000066351` | سفن اب موهيتو | 320 مل | 95 | لا | [رابط الصورة](https://img.zid.store/img/w=512,h=512,q=90,fit=pad,background=white/https://media.zid.store/969aaff4-b667-4f28-be4e-713e1977b550/ffc38e53-3536-4b6d-acd9-e304d56cc72f.png) |
| 24 | `x12000069390` | `12000069390` | بيبسي نايت طويل | 240 مل | 95 | لا | [رابط الصورة](https://img.zid.store/img/w=600,q=82,f=webp/https://media.zid.store/751db8d1-3667-408a-a61c-dae4a2d767a0/8e70a870-6187-490b-8e50-0bf34720557f.webp) |
| 25 | `x6281035000348` | `6281035000348` | نوفا مياه شرب | 550 مل | 95 | نعم | [رابط الصورة](https://mubarkiah.fra1.cdn.digitaloceanspaces.com/10304/1718888506537-%D9%86%D9%88%D9%81%D8%A7-%D9%85%D9%8A%D8%A7%D8%A9-550-%D9%85%D9%84.webp) |
| 26 | `x12000063022` | `12000063022` | ميرندا بلس تفاح | 300 مل | 91 | لا | [رابط الصورة](https://cdn.salla.sa/wpzly/564e49b7-0fa2-4ddd-940c-3517e3b066eb-1000x1000-G9EteYofkmMVqnk5CWjvsW4nChVE1sQoEoEik1Jn.jpg) |
| 27 | `x12000048111` | `12000048111` | ميرندا برتقال بلاستيك | 250 مل | 88 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/HElm2b3y3xj85ayz5JgxTIWIRfHVWCrb4M9YRxn7.jpg) |
| 28 | `x12000057212` | `12000057212` | بيبسي علبة | 240 مل | 88 | لا | [رابط الصورة](https://cdn.salla.sa/wpzly/d89d42a2-2744-4907-a234-d77de506e65f-1000x1000-07LT2RLcBI0DD3lZ9voNz8TskpUH8j3O2Auzwn8t.png) |
| 29 | `x12000057243` | `12000057243` | سفن اب زيرو علبة | 240 مل | 88 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/6ec6fde5-1354-43c4-bea4-12f63912d89b-1000x1000-N3zVCVK3N8jvuZ9cT6QXSQBfgXIl7mc3PSNmB14m.png) |
| 30 | `x12000057250` | `12000057250` | ميرندا برتقال علبة | 240 مل | 88 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/693915cd0f00ff1ed7df07c2.png?width=1440&quality=75&webp=true) |
| 31 | `x12000057359` | `12000057359` | بيبسي دايت | 320 مل | 88 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/products/pVsh0i6t71da8EL2l7y3dlZNWU2jsjKtjAve5CnR.png) |
| 32 | `x12000057380` | `12000057380` | ميرندا برتقال | 320 مل | 88 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/products/hjpRoSMlAPmyysYXrEKYDFbcO380JJGhRBTBpRwb.png) |
| 33 | `x12000057403` | `12000057403` | ميرندا فراولة | 320 مل | 88 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/b94d0a43-2c40-49d5-9df2-0758ce41b626.png) |
| 34 | `x12000060342` | `12000060342` | بيبسي ماكس | 320 مل | 88 | لا | [رابط الصورة](https://media.zid.store/cdn-cgi/image/w=1000,q=85,f=webp/https://media.zid.store/751db8d1-3667-408a-a61c-dae4a2d767a0/53ab0abb-9103-4947-8a56-f8a3c15ae89b.webp) |
| 35 | `x12000060830` | `12000060830` | بيبسي زيرو علبة | 240 مل | 88 | لا | [رابط الصورة](https://cdn.salla.sa/wWZjln/ff88d0f8-b555-4e6e-9763-72ed9b225b0b-1000x1000-h4P4zcna4hIxrK0eWriS4ZvmOHYwLxtrmTDYwJQP.png) |
| 36 | `x12000063466` | `12000063466` | ميرندا حمضيات زيرو | 150 مل | 88 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/c983067e-2cbc-47bc-91af-ab08783725e9-500x500-NYEbig1cSSJsza8Q21NVDEgdbhOQEmjARLPqgv2I.jpg) |
| 37 | `x12000070365` | `12000070365` | بيبسي كريم صودا | 330 مل | 88 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/e37ed5d8-9724-421f-88fb-ab9388c84ca7.webp) |
| 38 | `x12000070389` | `12000070389` | بيبسي زيرو فراولة | 240 مل | 88 | لا | [رابط الصورة](https://media.zid.store/cdn-cgi/image/w=1000,q=85,f=webp/https://media.zid.store/751db8d1-3667-408a-a61c-dae4a2d767a0/9a209fa2-4d5d-4029-9a87-7fba063fc0fe.webp) |
| 39 | `x12000801891` | `12000801891` | بيبسي دايت | 150 مل | 88 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685d1308e85118e9e57f0be2.png?width=1440&quality=75&webp=true) |
| 40 | `x12000802805` | `12000802805` | ميرندا برتقال زجاج | 250 مل | 88 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/47ebacd4-4535-4be6-9af8-cf4ad77da8fa.png) |
| 41 | `x50112142` | `50112142` | فانتا فراولة | 250 مل | 88 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/RyehACZrpuaX3IUNUjx23z2AlfYDvmDSzwRebBdp.png) |
| 42 | `x5449000045812` | `5449000045812` | فانتا حمضيات | 250 مل | 88 | لا | [رابط الصورة](https://cdn.salla.sa/zvlWQP/73414e01-a3fa-44fb-8865-7721bdb482be-1000x1000-PZ2Rwis7ES1YGTUfXBTlbhasqkBVAiQQIErjKWPY.jpg) |
| 43 | `x5449000222299` | `5449000222299` | شويبس رمان | 250 مل | 88 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2dc4c97953c77461748c.png?width=1440&quality=75&webp=true) |
| 44 | `x5449000255310` | `5449000255310` | شويبس تونيك | 250 مل | 88 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68deb0aae02071aa8759d562.png?width=1440&quality=75&webp=true) |
| 45 | `x5449000275813` | `5449000275813` | شويبس موهيتو | 250 مل | 88 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69fa5d9749e38ea9aacd36fc.png?width=1440&quality=75&webp=true) |
| 46 | `x5449000295026` | `5449000295026` | فانتا برتقال | 320 مل | 88 | لا | [رابط الصورة](https://market.hypermousa.com/7007-large_default/%D9%81%D8%A7%D9%86%D8%AA%D8%A7-%D8%A8%D8%B1%D8%AA%D9%82%D8%A7%D9%84-%D9%83%D8%A7%D9%86%D8%B2-320-%D9%85%D9%84%D9%84%D9%89-%D9%85%D8%B4%D8%B1%D9%88%D8%A8%D8%A7%D8%AA-%D8%BA%D8%A7%D8%B2%D9%8A%D9%87-%D9%88%D8%B7%D8%A7%D9%82%D9%87.jpg) |
| 47 | `x5449000295033` | `5449000295033` | فانتا فراولة | 320 مل | 88 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689dfbb8eca7e0ad0dd2cc9f.png?width=1440&quality=75&webp=true) |
| 48 | `x5449000333933` | `5449000333933` | سبرايت حمضيات ونعناع | 320 مل | 88 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/000c190f-fec8-434c-b35a-a18c71e2261e.png) |
| 49 | `x54491014` | `54491014` | كوكاكولا كويتي | 150 مل | 88 | لا | [رابط الصورة](https://waw.sa/sites/default/files/styles/height380/public/2019/02/28/15513831021499646790-54491014.jpg?itok=1caCJJIY) |
| 50 | `x6281026165346` | `6281026165346` | الربيع شراب كولا | 125 مل | 88 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69673323093314255a952c33.jpg) |
| 51 | `x6281057015610` | `6281057015610` | نادك موهيتو فراولة | 180 مل | 88 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/0a963a6f-8309-4a4a-a48c-69ecd021aca4-1000x1000-qGMgQdIvRf96q9CfxVC2kSXMeV5ea3Tce8l2pXWP.jpg) |
| 52 | `x90338120` | `90338120` | كوكا كولا زيرو زجاج | 250 مل | 88 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/da879eac-2711-44f6-9220-e6f86b23cdc6.webp) |
| 53 | `x12000038839` | `12000038839` | ميرندا تفاح | 1 لتر | 87 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/694d521d63f6ba54c4801931.jpg?width=1440&quality=75&webp=true) |
| 54 | `x5060517887230` | `5060517887230` | مشروب مونستر الترا | 250 مل | 87 | نعم | [رابط الصورة](https://cdn.salla.sa/jROPm/7d8ad4cf-a38e-4b35-a984-16b742b40f47-874.28101889893x1000-zCjj0DH6yRPse43OwwcJvGJ1vfqDEidY1gt1vQ29.jpg) |
| 55 | `x12000002953` | `12000002953` | بيبسي دايت | 1 لتر | 80 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/b1e34d18-1f51-44ef-ae37-f7176b1d15ed.jpg) |
| 56 | `x12000005459` | `12000005459` | ميرندا برتقال عائلي | 2 - 2.25 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/BErKw/e5391009-b1ee-4544-bd06-155b42cc5155-932.12669683258x1000-MaDaZ3B2clj4LrLvuNXQk9dDdIJ8bhAgO27RN4pY.jpg) |
| 57 | `x12000039812` | `12000039812` | بيبسي | 2.20 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/2bf5ba82-43de-4590-be18-100fc4d4cb94-1000x1000-kvksbyo9FsWI8bK3vfpZDvZQIqOeZVeLyrgjwlVF.jpg) |
| 58 | `x12000057649` | `12000057649` | بيبسي زيرو بلاستيك | 400 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/wWZjln/991fe342-6730-4da1-a84c-e1c14d083fe2-673.52666043031x1000-w7forfuDz3QjVxTQVIlkB8LsL1kly7TBUuLXuhi0.jpg) |
| 59 | `x12000060090` | `12000060090` | سفن اب زيرو عائلي | 2 لتر | 80 | نعم | [رابط الصورة](https://cdn.salla.sa/AzAbWD/fwUDy5xgx0dFf9Bz2sTiS9fCxQ6O3rlvKegC9Ztq.jpg) |
| 60 | `x12000061417` | `12000061417` | بيبسي ماكس | 1 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/dPNRyP/DWxYzP0Ea9pZPoWIoArz0a5sB7jehVnwhLspoaR3.png) |
| 61 | `x12000062858` | `12000062858` | بيبسي زيرو | 2 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/zvXnEg/96ed7d56-bad7-4b11-83d5-223d61ec7b7e-1000x1000-Cw2lrgGplqGrND1wtZDGstkXYgIYsVDc1re4ked8.jpg) |
| 62 | `x12000063046` | `12000063046` | ميرندا بلس ليمون ونعناع | 300 مل | 80 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69d4b2770f57e12273131b5c.jpg?width=1440&quality=75&webp=true) |
| 63 | `x12000063060` | `12000063060` | ميرندا بلس مانجو وخوخ | 300 مل | 80 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69d4b23c0f57e12273131b27.jpg?width=1440&quality=75&webp=true) |
| 64 | `x12000063121` | `12000063121` | ميرندا بلس تروبيكال مندرينا | 300 مل | 80 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69d4b3250f57e12273131b6d.jpg?width=1440&quality=75&webp=true) |
| 65 | `x12000063145` | `12000063145` | ميرندا بلس مندرين برتقال | 300 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/9d9e60c3-b814-4141-b629-3b4a39040ea2-1000x1000-3PrRakDhTiKtUxTb4XnZvlK0PCXbVVf1EWbJpb6p.png) |
| 66 | `x12000063435` | `12000063435` | ميرندا زيرو سكر حمضيات | 325 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/wWZjln/a1017f4f-6357-4fe3-a231-b7a6ab67863b-1000x1000-Orbhon7h5vLWeiZmNNWZoPcdCab1peGlcVkVQnIh.jpg) |
| 67 | `x12000063480` | `12000063480` | ميرندا حمضيات زيرو | 1 لتر | 80 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bdc1d5758be5c48542d2.jpg?width=1440&quality=75&webp=true) |
| 68 | `x12000063497` | `12000063497` | ميرندا حمضيات زيرو | 2 لتر | 80 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69d4c232d96dc80c4048d526.jpg?width=1440&quality=75&webp=true) |
| 69 | `x12000070006` | `12000070006` | ميرندا برتقال | 2.25 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/wWZjln/DubTkKHMs0AH6TlmvFJOfWa9JwKKkGz0QDipHA1B.jpg) |
| 70 | `x12000108037` | `12000108037` | سفن اب قارورة | 500 مل | 80 | لا | [رابط الصورة](https://waw.sa/sites/default/files/styles/height380/public/2019/02/28/15513831241686040216-012000108037.jpg?itok=7Ul8s__o) |
| 71 | `x12000801754` | `12000801754` | بيبسي بلاستيك | 500 مل | 80 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6866ab21d35f4cb21211747b.png?width=1440&quality=75&webp=true) |
| 72 | `x12000802843` | `12000802843` | ميرندا قارورة | 500 مل | 80 | لا | [رابط الصورة](https://waw.sa/sites/default/files/styles/height380/public/2019/02/28/1551383126368415131-012000802843.jpg?itok=mPGd7nd2) |
| 73 | `x12000803024` | `12000803024` | ميرندا فراولة | 1 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/596dad4e-b65c-4452-9683-16d0e344b990-1000x1000-3TY1B3AOgiVVo1jW97juTOMJdgwxbceA5xUGCrf2.jpg) |
| 74 | `x12000804465` | `12000804465` | بيبسي دايت | 400 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/4P8IKjtHl77lDo4MGIwJiLRcZ3JChJXoBX8B3EhG.jpg) |
| 75 | `x12000805233` | `12000805233` | ميرندا برتقال بلاستيك | 400 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/rzWfRw4UQSJUXqueQualSAAbeOpVVSBKbKTsiBE3.jpg) |
| 76 | `x12000805257` | `12000805257` | بيبسي بلاستيك | 400 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/OxSaxdfL389XqmQdHG5UuJlkvaqlPImLNBWw9iTX.jpg) |
| 77 | `x12000805332` | `12000805332` | سفن اب بلاستيك | 400 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/3f7d721e-97ee-4d79-8245-620e7f2d7e71-855.9670781893x1000-yNiMfi6xYxOacLMdoN5XndoUfGIo7TiTXoWSXDeP.jpg) |
| 78 | `x5000112510362` | `5000112510362` | سبرايت زيرو كالوري | 245 مل | 80 | نعم | [رابط الصورة](https://cdn.salla.sa/QdydVV/860d87ab-d7c3-4ac4-9500-2a1289ca4611-1000x1000-3kLZlBvT78p865KZqFVYRk52BeBcTnwGAUy75NVT.png) |
| 79 | `x5000112674057` | `5000112674057` | كوكاكولا زيرو سكر | 185 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/QdydVV/6bfb190d-64f0-4586-b1bf-c90e802342bc-1000x1000-3n4aABc9EEZukUAVqexvnFvrAaFFo2yARdLRXWkM.png) |
| 80 | `x5449000019950` | `5449000019950` | كوكا كولا زيرو | 400 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/zvXnEg/e343f4c3-8a17-41a6-b7bd-036c0fe98ccf-500x500-iVIfm3iEnVpiDKabZuSelUvdM7MQKRDZDMlqlr4J.jpg) |
| 81 | `x5449000043245` | `5449000043245` | فانتا حمضيات | 1 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/1769781c-f554-4eef-ba9b-2a32a1f51e89-1000x1000-DMNPcEaLzu0KcxRLDIQzurrtqr7PbUNOONVO51oB.jpg) |
| 82 | `x5449000065247` | `5449000065247` | فانتا فراولة | 1 لتر | 80 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685d14dae85118e9e57f9405.png?width=1440&quality=75&webp=true) |
| 83 | `x5449000133328` | `5449000133328` | كوكا كولا زيرو | 1 لتر | 80 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6af56c3659e0f9d81734e075.png) |
| 84 | `x5449000183163` | `5449000183163` | كوكاكولا زيرو | 2.20 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/ES3xHwpmdQBgDRXlXMqbgQQTZRD27Nq3q9gncMJ3.jpg) |
| 85 | `x5449000185556` | `5449000185556` | فانتا برتقال | 185 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/HbbShEY31IHNI9Y2eKnVmudaGBvTTTDYYXCIWuqJ.jpg) |
| 86 | `x5449000285850` | `5449000285850` | فانتا برتقال | 2.25 لتر | 80 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/97ee3399-9258-4d44-9210-2f90dcd9db04.png) |
| 87 | `x5449000285867` | `5449000285867` | سبرايت | 2.20 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/wWPlEB/ex5Z5xidmE9H1n5Ha1PuDVZ6S5yjOX7ijC6rjqdU.jpg) |
| 88 | `x5449000291516` | `5449000291516` | سبرايت زيرو سكر | 185 مل | 80 | نعم | [رابط الصورة](https://cdn.salla.sa/AzAbWD/d4ZmwJtPcfbKxAKp4WFGZriSj4CEWCNv6X9Bz34i.jpg) |
| 89 | `x5449000304148` | `5449000304148` | فانتا فراولة | 2.25 لتر | 80 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689df877eca7e0ad0dd0c609.png?width=1440&quality=75&webp=true) |
| 90 | `x5449000337382` | `5449000337382` | كوكا كولا زيرو | 350 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/QmYzF5Qr3Kx66fZ6CdSkQKxBsav4Nt79OUfMdr5j.jpg) |
| 91 | `x5449000339188` | `5449000339188` | كوكا كولا لايت | 350 مل | 80 | نعم | [رابط الصورة](https://cdn.salla.sa/dPNRyP/URV44g8zlc9dtZLo6jgxDsqkPoPK7A3sLExrwBEB.png) |
| 92 | `x5449000339195` | `5449000339195` | سبرايت | 350 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/wWZjln/6eb620e3-f128-47f1-a336-35da253b3d20-1000x1000-PSza82dAHubxoRC8RuPvY1jDSOxK5M5UZ7aWuW2S.jpg) |
| 93 | `x5449000339218` | `5449000339218` | فانتا برتقال علبة | 350 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/onBjjB/OLBlaQz6YglmFhGSfOkSZ5RpSQPsSwAnJGuemNkj.png) |
| 94 | `x5449000339348` | `5449000339348` | فانتا فراولة علبة | 350 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/onBjjB/b644c4c5-dd12-477d-b74f-4c7bce9c3231-500x500-BxOwhiJMRbtvYpJXU7q6JSat8Dg9aO9VuqI9jVwJ.png) |
| 95 | `x5449000343468` | `5449000343468` | سبرايت حمضيات ونعناع | 2.20 لتر | 80 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/l6Ui8CmCNdlTrFAR25t0NKvaHWKbdcBGzfipejaP.jpg) |
| 96 | `x6281057015603` | `6281057015603` | نادك موهيتو فراولة | 1.3 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/f2b0b86f-da8e-42e1-a412-ba017175d7f2-1000x1000-FFwLwZ63F6Tpk4MJjSPssXHgUsi6267gPvL94WjQ.jpg) |
| 97 | `x12000048333` | `12000048333` | أكوافينا مياه فوارة | 250 مل | 78 | نعم | [رابط الصورة](https://media.zid.store/cdn-cgi/image/w=1000,q=85,f=webp/https://media.zid.store/751db8d1-3667-408a-a61c-dae4a2d767a0/fb92e16a-2480-4e39-a029-a48b4b8da9c7.webp) |
| 98 | `x6281100063001` | `6281100063001` | صفاء مكة مياه شرب | 330 مل | 78 | نعم | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/d1185849-3ff9-408c-9dbd-bc3264373ec6.png) |
| 99 | `x90370465` | `90370465` | أروى مياه شرب زيرو | 330 مل | 78 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/686fdb6c1289c220eb1e8468.png?width=1440&quality=75&webp=true) |
| 100 | `x12000063428` | `12000063428` | حمضيات دايت | 240 مل | 74 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/bb515930-11f4-4042-921f-ef1283a73857-1000x1000-wEGF1AYaEaSY2kn76eyEmrB1MfOMNdAc4BnjkGUh.png) |
| 101 | `x12000002090` | `12000002090` | أكوافينا مياه شرب | 1.5 لتر | 70 | نعم | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/c785c161-0f79-438c-aeb5-9367a1d255f3.jpg) |
| 102 | `x3179730013134` | `3179730013134` | بيرييه مياه غازية كبير | 750 مل | 70 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/8f349604-2895-4e05-b9a0-335c1bf30b12-1000x1000-BZtB7uKKR1mKSbiDOBgE1ehhmM1hVynN0Cx0Xvbq.jpg) |
| 103 | `x5449000084071` | `5449000084071` | أروى مياه شرب | 1.5 لتر | 70 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bc60d5758be5c484ccdc.jpg?width=1440&quality=75&webp=true) |
| 104 | `x6281100780090` | `6281100780090` | هناء مياه شرب | 5 لتر | 70 | نعم | [رابط الصورة](https://cdn.salla.sa/wpzly/04e0fea5-4d24-4223-8bbe-0a885130ef9f-1000x1000-K7Q13UJlv8NENvxs3k9pApZUmzgnEpLULrQziVbl.jpg) |
| 105 | `x12000057335` | `12000057335` | شاني علب | 240 مل | 63 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/691c2326264a061906f13afa.png?width=1440&quality=75&webp=true) |
| 106 | `x12000063411` | `12000063411` | حمضيات زيرو | 320 مل | 63 | لا | [رابط الصورة](https://media.zid.store/cdn-cgi/image/w=1000,q=85,f=webp/https://media.zid.store/751db8d1-3667-408a-a61c-dae4a2d767a0/7c0a68ba-ec72-42bd-927d-a13782810948.webp) |
| 107 | `x12000066740` | `12000066740` | ماونتن ديو زيرو | 240 مل | 63 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/fe3f579f-782c-4b5f-8135-4ff33e789215.webp) |
| 108 | `x12000803055` | `12000803055` | شاني كويتي | 150 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/5vBxcGk1z5699CA8BBsDN29fAuuyG2JJjlQQjcR5.png) |
| 109 | `x12000803123` | `12000803123` | شاني زجاج | 250 مل | 63 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/e32d168e-ee15-456d-9104-1f8e343a80a4.png) |
| 110 | `x5449000294982` | `5449000294982` | كولا زيرو | 320 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/QdydVV/fc2f2839-24f0-4848-a774-bc9abe9c0584-1000x1000-hipt7AuXTtFQI50Zf4bhLJ7ss7UtSxtUMdzD8I4V.png) |
| 111 | `x6281012034670` | `6281012034670` | سن كولا علبة | 240 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/3b8f31a5-6d88-47b2-a233-7c2326c950e3-835.9375x1000-zpHUhBc41J7jIPNhKE6NMzUxuBPvztrHnWSEnd9z.jpg) |
| 112 | `x6281034001087` | `6281034001087` | راني عصير فيمتو مصاص | 250 مل | 63 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685d1327e85118e9e57f14a4.png?width=1440&quality=75&webp=true) |
| 113 | `x6281034904456` | `6281034904456` | بربيكان رمان | 330 مل | 63 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69f9d3d1814bf578b7685775.png?width=1440&quality=75&webp=true) |
| 114 | `x6281034907822` | `6281034907822` | بربيكان عنب | 330 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/xpvtZiPBKLssWY4a9HDneGzAGShMbLpOBRgVdJHy.jpg) |
| 115 | `x6281034908607` | `6281034908607` | راني عصير فيمتو توت أزرق | 250 مل | 63 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6af18e7a831a3cdc14a38878.png?width=1440&quality=75&webp=true) |
| 116 | `x6281034910471` | `6281034910471` | فيمتو تيترا التوت الأزرق | 125 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/wWZjln/9c8eb6e7-4eb8-425f-9e5f-32ad10a3c4df-1000x1000-ERt5RaH4dEEuGSuEplO2YgBIq2iHff1bTPzqWlOX.jpg) |
| 117 | `x6281034913731` | `6281034913731` | بربيكان تيربو شراب شعير كيوي لايم | 240 مل | 63 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/3dfac062-0e10-4b87-af14-41b816f1152c/0ebe1e47-99fa-4e32-b568-1d1e32f5935e.jpeg) |
| 118 | `x6281034915438` | `6281034915438` | فيمتو قوارير | 200 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/wWZjln/90089da7-4752-430b-b941-970c24e345d5-751x1000-8KI63KYQtBjJP3x9mGdumHRmlqleGTHRUnRNFaJW.png) |
| 119 | `x6281034915575` | `6281034915575` | بربيكان مشروب شعير نكهة التوت المثلج | 330 مل | 63 | لا | [رابط الصورة](https://app-api.storeseco.com/storage/products/6281034915575.webp) |
| 120 | `x6281034915605` | `6281034915605` | بربيكان مشروب شعير نكهة البرتقال | 330 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/I7D6fXOghv4CqFluh7wcOyRYwz3ouwsjAxddULf0.jpg) |
| 121 | `x6281034916527` | `6281034916527` | راني فيمتو توت بري | 250 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/00e66984-b0d0-40ed-ad4e-5adb499f5a00-1000x1000-eIcEHaIFB2BnB5wVOAehIkuHGYavoQtT37Z0DwZ4.png) |
| 122 | `x6281034917258` | `6281034917258` | عصير فيمتو رضاعة كرز وتوت | 250 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/8541b430-5618-4d24-ab23-c1438fb1cdc5-1000x1000-JGe1N2UMaW9y07sNG7rWfxcZLMjNux6IpBbUAa3n.jpg) |
| 123 | `x6281058000943` | `6281058000943` | فيفا برتقال | 320 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/9cbe3a12-8650-43e8-8cc1-f41761041326-1000x1000-qAhATEjGpuvGUGnYlwMskKAWFGg24DqNOB5Xt6mk.png) |
| 124 | `x6281058102104` | `6281058102104` | فيفا حمضيات | 250 مل | 63 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/3dfac062-0e10-4b87-af14-41b816f1152c/98c71596-5df7-4821-ba41-51fd8e224830.jpg) |
| 125 | `x6285572002087` | `6285572002087` | ريتا رد بدون سكر | 240 مل | 63 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/90076b8b-96bc-4af4-8b28-c60eae978433-1000x1000-o6coPMtL1mTm7b04odVe6qYA66OM69Rgx9QS6dGd.jpg) |
| 126 | `x6287034100010` | `6287034100010` | كينزا كولا | 250 مل | 63 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=770,height=770/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/027a375a-7b0d-4cc0-8a6a-a24fea451b9f.webp) |
| 127 | `x6287042956449` | `6287042956449` | ريتا بطيخ | 240 مل | 63 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6af9d80cdaee73f95cddfacc.png?width=1440&quality=75&webp=true) |
| 128 | `x12000002977` | `12000002977` | ماونتن ديو | 1 لتر | 55 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/xcntMl1oax13DJtwHaxVmY58ZkOhJ3NCtfl4QuBG.jpg) |
| 129 | `x12000039843` | `12000039843` | ماونتن ديو عائلي | 2 - 2.25 لتر | 55 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/products/88b3YZjorfg6TsKEhHGIimBX59zuqfBq0ElSNww5.png) |
| 130 | `x12000067532` | `12000067532` | ديو افز زيرو | 1 لتر | 55 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/HHdJq0ga2eQoj3TGYnZsyKrYIaHGjBIzQ7j4yXRe.jpg) |
| 131 | `x12000805240` | `12000805240` | حمضيات بلاستيك | 400 مل | 55 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/npp1z1Fq7MKLpBclYcEFenYADZdmoGG8BPSehnvo.jpg) |
| 132 | `x12000805318` | `12000805318` | ماونتن ديو بلاستيك | 400 مل | 55 | لا | [رابط الصورة](https://cdn.salla.sa/wWZjln/c4c93cae-17e8-49da-be72-a0681a1f5f33-778.7610619469x1000-GINkZC8GaiEE56XzBFnxLkbQFRXt6rIsCnXooW56.webp) |
| 133 | `x6281034912635` | `6281034912635` | فيمتو زيرو | 710 مل | 55 | لا | [رابط الصورة](https://media.zid.store/cdn-cgi/image/w=1000,q=85,f=webp/https://media.zid.store/751db8d1-3667-408a-a61c-dae4a2d767a0/bc6cc70a-0e6d-43d7-87c7-5e31029ff08f.webp) |
| 134 | `x6281034917289` | `6281034917289` | راني فيمتو أصلي بلاستيك | 1 لتر | 55 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/6c2e1750-2674-424c-9232-ad88f30eb5be-1000x1000-UW6pMdEZo1EAvuUsR6w9vGsbUV8NyumEbdGlSNtT.jpg) |
| 135 | `x6281034917296` | `6281034917296` | راني فيمتو فراولة بلاستيك | 1 لتر | 55 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/9c150c27-418b-4d02-9992-60cdfada2b8a-1000x1000-0wruZZ75PcfIhAOqDe73vPiEl4BLfiyDE5iZjVdX.jpg) |
| 136 | `x6281034917302` | `6281034917302` | راني فيمتو توت بري | 1 لتر | 55 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/95357432-3257-413e-928c-7d91bad982e5-1000x1000-gUAXpddpy8lahHd7T2Vy2CqAoVAWoEkTC6AtOxZz.jpg) |
| 137 | `x6281058099374` | `6281058099374` | السي كولا حمضيات | 185 مل | 55 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/373aaebe-8ae0-4771-9f49-868ba6676d9d-1000x1000-aborzgQ1krtL4iRfb1yE1wesj3WLkO9Z1ocBTrE5.png) |
| 138 | `x6281058107260` | `6281058107260` | ستريم | 185 مل | 55 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/products/S8I1j8FJcwtnE5sKdNsmhMbeTWddblv5KknZ4Rn7.png) |
| 139 | `x6281058164362` | `6281058164362` | السي كولا برتقال | 185 مل | 55 | لا | [رابط الصورة](https://cdn.salla.sa/BErKw/60f4b447-a6c9-4931-bed7-7e95239420bd-1000x1000-F8L1pTv7QaDYPlEQl7KlaHSRhgvy7k3ThjRFf5Dr.png) |
| 140 | `x6281058292638` | `6281058292638` | كود ريد موهيتو | 205 مل | 55 | لا | [رابط الصورة](https://media.zid.store/cdn-cgi/image/w=1000,q=85,f=webp/https://media.zid.store/751db8d1-3667-408a-a61c-dae4a2d767a0/e62e5cda-896f-4f0b-8a3b-6898cff855ae.webp) |
| 141 | `x6281060102819` | `6281060102819` | كادية أحمر بينك زجاج | 300 مل | 55 | لا | [رابط الصورة](https://cdn.salla.sa/BrBYGy/503fed21-d1af-488e-a183-2d93a3e2e635-1000x1000-YCeua0t6d2uusjoVOGBUzQnDB9EScPPuXAXf51xH.jpg) |
| 142 | `x6281060139143` | `6281060139143` | كادية يوسفندي | 300 مل | 55 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/6a1bd46b-1619-4328-b188-be6e253e0554-1000x1000-rbByWxoC5mTDUBbIGA3d7r15G5djTay2H50XiQb5.jpg) |
| 143 | `x6285572000250` | `6285572000250` | مشروب ريتا بلو توت | 275 مل | 55 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/jsetTC6GDQ8hRAr9OHqTOowq8thT8L1MZN6zRckQ.jpg) |
| 144 | `x6281007068055` | `6281007068055` | المراعي آيس تي ليمون وزهرة البيلسان | 240 مل | 53 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/46ddfb11-0183-4178-b32c-d2c5e1e61ad8-750x1000-UXoVrJUXNRfipm6DbNPDmjgvkcTZJyl2b7y7Iix2.png) |
| 145 | `x6281007076210` | `6281007076210` | المراعي آيس تي خوخ زيرو | 315 مل | 45 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/vS7NmujaWAc6fKsv4ctZGJSLY70EoW9q1icoAMHO.jpg) |
| 146 | `x98000010655` | `98000010655` | ليبتون آيس تي مانجو تانجو زيرو سكر | 240 مل | 35 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/d90f4f21-6adb-4478-8684-6f8db4093b5f.webp) |
| 147 | `x12000047466` | `12000047466` | ستينج رد | 240 مل | 33 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/83d9c559-913b-45e3-b68c-31222f35080f.jpg) |
| 148 | `x6281058290276` | `6281058290276` | كود رد لايت | 250 مل | 33 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/ibMd4n1FzFk3vXXKIiRPOBgpJbGKsxqXjAhU57pS.jpg) |
| 149 | `x6285572000687` | `6285572000687` | ريتا بلو علبة | 240 مل | 33 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2c31c97953c7746083fb.png?width=1440&quality=75&webp=true) |
| 150 | `x8855790000554` | `8855790000554` | كارباو مشروب طاقة | 250 مل | 33 | لا | [رابط الصورة](https://cdn.salla.sa/wWpggR/6aaa3842-30c1-4e19-8cc9-124e4d7a5b3a-1000x1000-20lJfIF166wOwcYt8N8lYwQKJj6pcQjsYtgTgPBB.jpg) |
| 151 | `x9008442000948` | `9008442000948` | باور هورس | 330 مل | 33 | لا | [رابط الصورة](https://cdn.salla.sa/dPNRyP/05ec8hEz9Z3xbTQEZ9RGHABnjYyfRpgmOU9rlXS2.png) |
| 152 | `x6285572000915` | `6285572000915` | ريتا بلو علب | 185 مل | 32 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ae1b12da97f8a615ad7c1cb.png?width=1440&quality=75&webp=true) |
| 153 | `x12000061264` | `12000061264` | ليبتون فواكه زيرو | 320 مل | 28 | لا | [رابط الصورة](https://cdn.salla.sa/dPNRyP/TMnH8OMRWzPpwM0YsTzJgaR5ueGf51WtzcyXRZjJ.png) |
| 154 | `x12000061271` | `12000061271` | ليبتون آيس تي زيرو | 240 مل | 28 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/a20a15bf-d621-4e3f-a456-8d075cbe6f67-1000x1000-vgVsV032LPENnCLi5pZOfffvYHVC0DZfj0LW3Pdd.png) |
| 155 | `x6281000010303` | `6281000010303` | شاي مثلج زوي بنكهة التوت الازرق | 320 مل | 28 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/15310ae1-86a7-4f77-8f33-8ceaf6342b08.webp) |
| 156 | `x6281168001359` | `6281168001359` | ليبتون آيس تي كوكتيل فواكه | 320 مل | 28 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69f0bf73413f3eee1f51271d.png?width=1440&quality=75&webp=true) |
| 157 | `x6281168002257` | `6281168002257` | آيس تي ليمون | 240 مل | 28 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/3370fb7f-b34f-4e77-9f97-27006e206911.webp) |
| 158 | `x98000010099` | `98000010099` | ليبتون آيس تي تروبيكال | 320 مل | 28 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/9ea7306c-3541-4a9c-a7d4-39f10ba1fcab-1000x1000-7GsqiHxHSdUnVCJjELa5OfI9qBpQZXpb30LWgljx.png) |
| 159 | `x12000069277` | `12000069277` | ستينج | 185 مل | 25 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/98217574-c2cc-4718-a079-bced4a7577c9-1000x1000-Auf6VUUllfZBNIGldWj8omwPgUaNAUSgLUrsfMPx.png) |
| 160 | `x6281060100051` | `6281060100051` | بايسن زجاج | 300 مل | 25 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/2b473958-4b54-4b08-b6ad-8cc6fbb6b53b.png) |
| 161 | `x6281060781960` | `6281060781960` | بايسن توت ذهبي صغير جولد | 185 مل | 25 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/c9fefe83-8453-4c3d-93bb-8077132d1883-1000x1000-8JDl4A1BZoj2LwEGu1mnMkbXf78NAS3X0GzRUgos.png) |
| 162 | `x6285572000267` | `6285572000267` | ريتا بلو توت بري | 275 مل | 25 | لا | [رابط الصورة](https://cdn.salla.sa/cdn-cgi/image/fit=scale-down,onerror=redirect,format=auto,width=800/wpzly/0OuULYYzMAKB8Rahqa6N8q0jHEr5t7VfEFSHLA38.png) |
| 163 | `x12000059490` | `12000059490` | آيس تي خوخ بدون سكر زيرو | حبة | 20 | لا | [رابط الصورة](https://media.zid.store/cdn-cgi/image/w=1000,q=85,f=webp/https://media.zid.store/4db7f442-f30a-4d15-9b40-9d70eb3cfa7c/fb194e6c-3018-4531-833c-9629df6e81ed.png) |
| 164 | `x12000061288` | `12000061288` | ليبتون آيس تي زيرو كوكتيل فواكه | 315 مل | 20 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/gDreUHm7g91PHr5YA7cZKNrZnS5MLCD1igs8xIRG.jpg) |
| 165 | `x6281168003124` | `6281168003124` | ليبتون آيس تي خوخ | 315 مل | 20 | لا | [رابط الصورة](https://cdn.salla.sa/jGbEB/Xlm5Mn5cCgV1UcaS9Wb7pj7WfTkaH9MkT7Azq5tT.jpg) |
| 166 | `x6281168003162` | `6281168003162` | ليبتون آيس تي فواكه | 315 مل | 20 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/a9fd7232-1dd6-4bcf-93b2-31d149814f22-1000x1000-BrySKSquqvvsfj9vxZ1GQRrfM4neOKfSmjpty6U9.png) |

---

## 6) ملاحظات تدقيق بيانات ومنتجات استُبعدت حفاظاً على الدقة

### أ) قسم الألبان والبيض (`dairy`)

| المعرّف | الباركود | الاسم في `data.json` | الحجم | سبب الاستبعاد / الملاحظة |
|---|---|---|---|---|
| `x6281007076432` | `6281007076432` | نادك زبادي يوناني سادة | 150 جم | **تعارض بيانات:** بادئة الباركود `6281007` تخص **المراعي** بينما الاسم في `data.json` يقول **نادك** — يحتاج مراجعة الباركود قبل ربط صورة |
| `x6281100392507` / `3931` / `9643` / `10327` | متفرقة | الري حليب 125 مل (شوكولاتة/موز/سادة/فانيليا) | 125 مل | السعر `1 ر.س` (حبة مفردة)، بينما الصور المتوفرة بالبحث هي صور كرتون/شدّة 18 حبة فقط — استُبعدت التزاماً بقاعدة الحبة الواحدة |
| `x6281101494767` | `6281101494767` | حليب مكثف | 390 جم | الاسم بدون علامة تجارية والباركود لم يُظهر صورة مؤكدة |
| `x2500656145486` | `2500656145486` | المروج بيض فاخر | 15 حبة | باركود محلي غير مفهرس بصورة رسمية على الويب |
| `x6281007031103` | `6281007031103` | حليب المراعي بغطاء | 500 مل | لم تتوفر صورة مؤكدة لهذا الباركود |
| `x6287042120949` / `0956` / `0963` | متفرقة | نادك حليب نوق (سادة/شوكولاتة/فراولة) | 230–310 مل | لم تتوفر روابط صور مباشرة مؤكدة في نتائج البحث |
| `x6281007035095` | `6281007035095` | المراعي زبدة غير مملحة 100 جم × 10 | علبة | **مدرجة بالقائمة:** الباركود الرسمي مطابق تماماً لعبوة المراعي زبدة غير مملحة 100 قطعة × 10 جم (إجمالي 1000 جم بنفس السعر 60 ر.س) |

### ب) قسم الأجبان (`cheese`)

| المعرّف | الباركود | الاسم في `data.json` | الحجم | سبب الاستبعاد / الملاحظة |
|---|---|---|---|---|
| `x8692971032573` | `8692971032573` | أولكر لبنة تركية قليل الدسم | 275 جم | **تعارض علامة تجارية:** الباركود (بادئة `8692971`) يعود رسمياً لـ **بريزيدن لبنة تركية قليل الدسم 275 جم** وليس أولكر — استُبعدت لحين تصحيح الاسم |
| `x8690504434733` | `8690504434733` | أولكر لبنة تركية صغير | 180 جم | **تعارض علامة تجارية:** العبوات المتداولة بهذا الباركود في السوق السعودي حالياً تحمل علامة **بريزيدن لبنة تركية 180 جم** (بعد استحواذ بريزيدن على خط لبنة أولكر) — استُبعدت لحين تأكيد العبوة الفعلية على الرف |
| `x6281024010716` | `6281024010716` | برايد جبنة كامل الدسم | 400 جم | **تعارض مستوى الدسم:** الباركود يعود رسمياً لـ **برايد شرائح جبنة لايت (قليل الدسم) 400 جم** وليس كامل الدسم — استُبعدت لحين تصحيح الوصف |
| `x6281024010907` | `6281024010907` | برايد جبنة ساندويتش | 400 جم | **تعارض الوزن:** الباركود والسعر (`8 ر.س`) يطابقان **برايد شرائح جبنة شيدر ساندويتش 200 جم** وليس `400 جم` — استُبعدت لحين تصحيح الوحدة |
| `x6281100508809` | `6281100508809` | فرسانا جبنة لايت | 170 جم | **تعارض الصنف:** الباركود يظهر في المتاجر كـ **فرسانا شرائح شيدر 10 قطع** وليس جبنة لايت 170 جم — استُبعدت حفاظاً على الدقة |
| `x6281007024457` | `6281007024457` | جبنة شيدر مطبوخة | حبة | **مدرجة بالقائمة:** الباركود والسعر (`25 ر.س`) يطابقان تماماً **المراعي جبنة شيدر معلبة شدّة 6×113 جم (5+1 مجاناً)** |
| `x5711953113567` | `5711953113567` | كرافت جبنة شرائح لايت 200 × 10 | حبة | **مدرجة بالقائمة:** بادئة `5711953` (أرلا/بوك) هي المصنّع المعتمد لشرائح كرافت بالخليج والباركود مطابق 100% لشرائح كرافت لايت 200 جم |
| أصناف محلية (الريع 8، العتش 7، مروج 2، كاكوفطيرة 2، مذاق الريع 1، و`xnf0f39fbb11` بلا باركود) | متفرقة | أصناف أجبان ولبنة محلية | متعددة | لا تتوفر لها صور رسمية مفهرسة بالباركود على الويب؛ يُفضّل تصويرها مباشرة من الرف ومعالجتها بـ `tools/photos/process.py` |

### ج) قسم المشروبات والمياه (`drinks`)

| المعرّف | الباركود | الاسم في `data.json` | الحجم / السعر | سبب الاستبعاد / الملاحظة |
|---|---|---|---|---|
| `x12000022777` | `12000022777` | سفن اب زيرو دايت | 150 مل · `2 ر.س` | **تعارض بيانات:** المتاجر السعودية تفهرس الباركود `012000022777` كـ **سفن اب عادي 150 مل** وليس زيرو دايت — استُبعدت لحين مراجعة الباركود |
| `x12000066924` | `12000066924` | ديو افز | `8 ر.س` | **تعارض حجم/سعر:** السعر `8 ر.س` يوحي بعبوة عائلية بينما فهرسة المتاجر تشير لعبوة 1 لتر زيرو — استُبعدت احتياطاً لحين تأكيد العبوة على الرف |
| `x22135454`, `x1700108000009`, `x1629231568906`, `x6923549433525`, `x22229`, `x4016188137052`, `x6902425203032`, `x26-2030`, `x3550190501414`, `x442016919264`, `x985855`, `x4895239145808`, `x4895239145815`, `x6905615210940`, `x6905615485102`, `xndde5c855cb`, `x2203704000002`, `x6934770124359`, `xn44da132d8f`, `x8087340039879` | متفرقة (18 صنفاً) | أدوات ومستلزمات منزلية (مفك بيبسي، كاسات ماء، شفاط/بخاخ/طرمبة/مضخة/بمب/قربة ماء، خضاض كابتشينو، سطل 25 لتر، مصفة شاي) | متعددة | **تصنيف خاطئ في `data.json`:** ليست مشروبات ويجب نقلها إلى قسم الأدوات المنزلية |
| `x6281102740863`, `x8690997022042`, `x8850632606918`, `x6253505460341` | متفرقة (4 أصناف) | كاكو كورسون برونتو ديو (كرواسون)، جيمي حامض بيج كولا (حلوى)، سورزنك ميني كولا حلاوة جلي (حلوى)، شاي الكبوس 100 جم (شاي جاف) | متعددة | **تصنيف خاطئ في `data.json`:** تنتمي لأقسام المخبوزات والحلويات والشاي الجاف وليس المشروبات |
| `x54491014`, `x12000108037`, `x12000802843` | 3 أصناف | كوكاكولا كويتي / سفن اب قارورة / ميرندا قارورة | متفرقة | **تنبيه دقة (مدرجة للمراجعة):** الرابط الأساسي من `waw.sa` بارتفاع `380px` (أقل من `MIN_PX = 450`) وسيُنبّه عنه سكربت الفحص تلقائياً عند التنزيل لتأكيده أو استبداله بصورة أعلى دقة |
| أصناف مياه/مشروبات محلية وبلا باركود قياسي (`xn3f88c6be0d` ثلج الصيعري، `xn735f7faf28` ماء أبيض، مياه محلية محدودة الفهرسة) | متفرقة | أصناف محلية وداخلية | متعددة | لا تتوفر لها صور رسمية مفهرسة بالباركود على الويب؛ يُفضّل تصويرها من الرف ومعالجتها بـ `tools/photos/process.py` |
