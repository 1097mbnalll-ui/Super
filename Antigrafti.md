# Antigrafti — خطة وروابط الصور الحقيقية للمنتجات (`dairy` + `cheese` + `drinks` + `juice`)

- **المستودع:** `1097mbnalll-ui/Super`
- **الفرع:** `ag/dairy-50-images` (لم يُدمج في `main` أو `gh-pages` انتظاراً لأمر المالك «نزّله»)
- **حالة الصور المولّدة السابقة:** **تم حذف جميع الـ 12 صورة المولّدة بالذكاء الاصطناعي بالكامل** واسترجاع `data.json` لنسخة `origin/main` الأصلية.
- **إجمالي المنتجات الجاهزة بروابط صور حقيقية مطابقة بالباركود:** **605 منتجاً** عبر أعلى أربعة أقسام مبيعاً:
  - **قسم الألبان والبيض (`dairy`):** **160 منتجاً** (**59.7%** من أصل 268 منتجاً بلا صورة؛ المتبقي 108 أغلبها أصناف محلية أو باركودات داخلية).
  - **قسم الأجبان (`cheese`):** **79 منتجاً** (**67.5%** من أصل 117 منتجاً بلا صورة؛ المتبقي 38 تشمل أصنافاً محلية مثل الريع والعتش ومروج وكاكوفطيرة و5 أصناف بها تعارض بيانات موثّقة أدناه).
  - **قسم المشروبات والمياه (`drinks`):** **166 منتجاً** (**58.2%** من أصل 285 منتجاً بلا صورة؛ المتبقي 119 تشمل 22 صنفاً مصنّفاً بالخطأ داخل القسم من أدوات وحلويات وشاي جاف + تعارضي بيانات موثّقين أدناه + أصناف محلية/محدودة الفهرسة).
  - **قسم العصائر (`juice`):** **200 منتجاً** (**66.7%** من إجمالي 300 منتج بلا صورة، و**72.5%** من أصل 276 مشروباً فعلياً بعد استبعاد **24 صنفاً مصنّفاً بالخطأ** من جوارب وعناية شخصية وأدوات ومعلبات موثّقة أدناه).
- **تاريخ التحديث:** 2026-12-29

---

## 1) اشتراطات المشروع المعتمدة للصور (من `tools/photos/STANDARD.md` و`process.py` و`AGENTS.md`)

1. **صور حقيقية فقط (لا توليد بالذكاء الاصطناعي):** جلب صور العبوات الرسمية الفعلية من المتاجر والمصانع السعودية مطابقة برقم الباركود (`bc`).
2. **التدقيق البصري الإجباري قبل ربط أي صورة في `data.json`:**
   - مطابقة **اسم الشركة/العلامة التجارية**.
   - مطابقة **الوزن / الحجم / العدد** (جم، كجم، مل، لتر، طبق 30 حبة، عدد الشرائح أو المثلثات/المربعات).
   - مطابقة **النكهة ومستوى الدسم أو السكر** (كامل/قليل/خالي الدسم، عادي/دايت/زيرو سكر، بدون سكر مضاف، موهيتو، توت، حمضيات، شعير، حبيبات...).
   - التأكد أنها **صورة حبة واحدة** وليست كرتوناً أو عرض شدّة (إلا لو المنتج نفسه شدّة/ربطة مثل ربطة المراعي خالي اللاكتوز 4×1 لتر، أو شدّة المراعي شيدر 6×113 جم، أو عرض كرافت 2×870 جم، أو كرتون مياه/عبوات محددة بالوحدة).
3. **فحص الجودة (`STANDARD.md` / `process.py`):**
   - تُرفض الصورة إذا كان بُعد المنتج أقل من `450` بكسل (`MIN_PX = 450`)، أو مظلمة (`lum < 60`)، أو مهزوزة (`sharpness < 150`).
4. **المعالجة والمقاس والتوسيط (`STANDARD.md` / `process.py` / كوميت `1bfadfc`):**
   - الحفظ بصيغة `p/<id>-std.webp` بمقاس `300×300` `RGBA WEBP` (لا نكتب فوق ملف موجود).
   - حجم المنتج داخل المربع: العرض حتى `84%` والطول حتى `78%`، متوسّط أفقياً ونازل قليلاً عن المنتصف (`BOTTOM = 0.14`).
   - صور الاستوديو (خلفية بيضاء أو شفافة) لا نرفع سطوعها (`gamma = 1.0`) حتى لا تبهت الألوان، مع تباين ولون `1.06` وحدة خفيفة.
   - **العبوات البيضاء أو الشفافة ذات الحواف الفاتحة** (جالون حليب/لبن، علب زبادي ولبنة وفيتا بيضاء، برطمانات جبن كريمي، عبوات مياه شفافة أو علب بيضاء، ومشروبات الحليب النباتي/البروتين البيضاء) تُحفظ على **خلفية بيضاء نقية** حتى لا يتآكل جسم العبوة، والعبوات الملونة/المعدنية/الشفافة ذات أصل PNG شفاف تُفرّغ خلفيتها.
5. **بعد ربط الصور المعتمدة:** تشغيل `python3 tools/photos/cutouts.py data.json` لتجهيز صور البنرات المقصوصة في `pc/`.
6. **سياسة النشر:** العمل على فرع خاص `ag/dairy-50-images` فقط، وعدم الدمج في `main` أو `gh-pages` إلا بأمر صريح «نزّله».

---

## 2) طريقة التنزيل والتدقيق البصري والتطبيق

في هذه البيئة السحابية، الاتصال المباشر بالمواقع الخارجية محجوب عن الطرفية والمتصفح، بينما البحث بالباركود يعمل. لإكمال التنزيل والتدقيق البصري هنا مباشرة (أو من جهازك):

- **الخيار أ (تشغيل من هنا مباشرة):** فعّل الوصول الخارجي (Turbo mode) أو أضف هذه النطاقات (46 نطاقاً) إلى `allowed_hosts` ثم أخبرني، وسأنزّل الصور الـ 605 وأفحصها بصرياً وحدة بوحدة وأعالجها وأرفعها على الفرع:
  `alghoneim.com`, `almmedia.almarai.com`, `app-api.storeseco.com`, `assets.wuiltstore.com`, `bf1af2.akinoncloudcdn.com`, `biofood.sa`, `buyzo.co`, `calories-mall.com`, `careem-catalog-media.media.careem.com`, `cdn.files.salla.network`, `cdn.mafrservices.com`, `cdn.moshtare.com`, `cdn.salla.sa`, `d2j6dbq0eux0bg.cloudfront.net`, `durkignexzcpg.cloudfront.net`, `ecombe.nahdionline.com`, `ed0f1e.cdn.akinoncloud.com`, `f.bflcdn.com`, `f.nooncdn.com`, `furdtk.com`, `hungerstation.dhmedia.io`, `images.matjrah.online`, `images.todoorstep.com`, `img.ananinja.com`, `img.fattuta.com`, `img.zid.store`, `maqadhe.com`, `market.hypermousa.com`, `masterpoint.tajer.es`, `mcprod.hyperone.com.eg`, `media.ansargallery.com`, `media.mapp.sa`, `media.zid.store`, `mubarkiah.fra1.cdn.digitaloceanspaces.com`, `mudha.net`, `nada.com.sa`, `pinoyhyper.com`, `shofankom.com`, `shuyukhcoffee.com`, `storeseco.com`, `tajerlink.com`, `wadifatma.com.sa`, `wave-grocery.s3.eu-central-1.amazonaws.com`, `waw.sa`, `www.mumzworld.com`, `www.nadec.com`
- **الخيار ب (تشغيل فوري من جهازك عبر السكربت الجاهز):**
  ```bash
  git checkout ag/dairy-50-images
  python3 tools/photos/fetch_dairy_50.py --sources all --download
  # راجع لوحات الصور في:
  #   tools/photos/raw_dairy_50/review_sheet_*.png
  #   tools/photos/raw_cheese/review_sheet_*.png
  #   tools/photos/raw_drinks/review_sheet_*.png
  #   tools/photos/raw_juice/review_sheet_*.png
  python3 tools/photos/fetch_dairy_50.py --sources all --apply
  python3 tools/photos/cutouts.py data.json
  ```
  (ويمكن تشغيل قسم واحد فقط عبر `--sources dairy` أو `--sources cheese` أو `--sources drinks` أو `--sources juice`).

الملفات الجاهزة على الفرع:
- `tools/photos/dairy_50_sources.json` — قائمة الـ **160 منتجاً** لقسم الألبان والبيض بروابطها الحقيقية الأساسية والبديلة.
- `tools/photos/cheese_sources.json` — قائمة الـ **79 منتجاً** لقسم الأجبان بروابطها الحقيقية الأساسية والبديلة.
- `tools/photos/drinks_sources.json` — قائمة الـ **166 منتجاً** لقسم المشروبات والمياه بروابطها الحقيقية الأساسية والبديلة.
- `tools/photos/juice_sources.json` — قائمة الـ **200 منتجاً** لقسم العصائر بروابطها الحقيقية الأساسية والبديلة.
- `tools/photos/fetch_dairy_50.py` — سكربت التنزيل (يدعم `--sources {dairy,cheese,drinks,juice,all}` والاستئناف التلقائي عبر الكاش) وفحص الجودة وتوليد لوحات المراجعة والمعالجة حسب `STANDARD.md`.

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

## 6) قائمة الـ 200 منتجاً الأعلى مبيعاً في قسم العصائر (`juice`)

| # | المعرّف | الباركود | الاسم | الحجم | `rk` | عبوة بيضاء | رابط الصورة الحقيقية الأساسي |
|---|---|---|---|---|---|---|---|
| 1 | `x6281007053723` | `6281007053723` | المراعي عصير التوت المشكل | 200 مل | 334 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bc0bd5758be5c484bcc5.jpg) |
| 2 | `x6281057018390` | `6281057018390` | عصير التوت البري صغير | 180 مل | 314 | لا | [رابط الصورة](https://img.ananinja.com/media/bra-public-files/services-admin/files/9b7ffffc-b6e5-4d83-8e78-e566c0d7e295?w=1080) |
| 3 | `xN-1171` | `N-1171` | عصير نادك رمان 180 مل | حبة | 226 | لا | [رابط الصورة](https://www.nadec.com/sites/default/files/styles/product_detail_style/public/2025-02/Pomegranate180ml-Eya.png?itok=tkRiXLTQ) |
| 4 | `x6281026164202` | `6281026164202` | عصير الربيع تفاح | 250 مل | 177 | لا | [رابط الصورة](https://cdn.salla.sa/qQqpAm/9ffd9f65-b863-4a66-811a-4dc01a0ea7b3-1000x1000-FeBjFWKCGOv4DF9A4FtezCTrMHt30euUN3F0SaZy.jpg) |
| 5 | `x6281057015689` | `6281057015689` | نادك عصير التفاح | 125 مل | 94 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/d5b1385c-85bc-423c-a328-477eabe5bbf2-1000x1000-snSaxHo3hGenS307596gydqAvoFXGJcr46naoXKe.png) |
| 6 | `x6281007061544` | `6281007061544` | المراعي فارمز شمندر | 250 مل | 87 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a9e62e01cd5d6fc08e265dc.jpg) |
| 7 | `x6281057013760` | `6281057013760` | نادك عصير نكتار جوافة | 180 مل | 84 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/b4a6a738-b43f-4780-8508-47c70c4997bf-1000x1000-G0XEkwVp5qcjtG735YA8sCevGQ7cnsH7ssQn29um.png) |
| 8 | `x5411188081852` | `5411188081852` | البرو مشروب الصويا فانيليا | 1 لتر | 80 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/c3ec9aed-bbbf-45aa-9e9e-a24e6a041ffd-1000x1000-FvcV2MagrHEX96LpHBmDQdSNgtBZIXiR840HspvN.png) |
| 9 | `x6281026180486` | `6281026180486` | الربيع عصير مانجو الفونسو | 250 مل | 80 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/b8a2409d-e643-4c64-8ce1-d47f2107c66c-500x500-Mev0eQrKLQ2epwLECOFSpqxmPYDkgb3RLeTMgklM.jpg) |
| 10 | `x6281007061551` | `6281007061551` | المراعي عصير فارمز سيلكت شمندر برتقال تفاح | 1 لتر | 76 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/1db319c4-dba5-4329-a095-f7d7c6576c3e-1000x1000-0Vl1i4m0u8BWSNRoj9n2wcDR2tD6yFF1NVNvRbUB.png) |
| 11 | `x5449000323132` | `5449000323132` | مشروب شويبس جريب فروت | 250 مل | 73 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2dc4c97953c77461748d.png?width=1440&quality=75&webp=true) |
| 12 | `x6281007053662` | `6281007053662` | المراعي عصير الليمون باللب | 200 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/5a35394e-37e0-401a-8018-d9886848f159-750x1000-dpXHDphMkAMEotV6AnwdUCWa78uEvZ2Gb1JFbdm1.png) |
| 13 | `x6281007055284` | `6281007055284` | المراعي عصير برتقال بدون سكر | 200 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/cdd7e891-988e-48f3-8792-8935292c504d-1000x1000-l7mq4FcoXMeL3doDqRgLsNVhe0ntpoPSrDuSL3Gz.png) |
| 14 | `x6281022159035` | `6281022159035` | الصافي عصير فراولة | 180 مل | 73 | لا | [رابط الصورة](https://img.ananinja.com/media/ninja-catalog-42/Studio/A75A76/6281022159035_1.png?w=3840&q=90) |
| 15 | `x6281022159066` | `6281022159066` | الصافي عصير فواكه مشكلة | 180 مل | 73 | لا | [رابط الصورة](https://img.ananinja.com/media/ninja-catalog-42/Banmaly/6281022159066_1.png?w=3840&q=75) |
| 16 | `x6281026164400` | `6281026164400` | الربيع عصير مانجو | 250 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/nPeO2UCLMd9f14VA4drwIAYNq8NFItfPm962WFS6.jpg) |
| 17 | `x6281026164417` | `6281026164417` | الربيع عصير التوت المشكل | 250 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/6diDX31PBnkV8FuvcRUPXolhonc3IyIpohd9Gvhy.jpg) |
| 18 | `x6281026164462` | `6281026164462` | الربيع شراب جوافة | 250 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/wWZjln/a7e1abfa-6ca4-40f3-a934-6029f8df92c1-1000x1000-zxGkTgLjvdRxq7R0so62MGqLvSKE3W8Ru6YXNCCo.jpg) |
| 19 | `x6281026165094` | `6281026165094` | الربيع عصير فواكه مشكلة | 250 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/qpDebSW76bLFAD8LrsXLr0yUMiTMWGdgESSgunwX.jpg) |
| 20 | `x6281026165131` | `6281026165131` | الربيع عصير تفاح | 125 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/28f48f03-d2b4-437f-a166-97cef85a06b6-1000x1000-Ek7O5MNXREV1xTXcb3vAs5kL3vNaYMqY5DP1sEb6.jpg) |
| 21 | `x6281026165155` | `6281026165155` | الربيع عصير توت مشكل | 125 مل | 73 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69707878fc32592cbd50e492.png?width=1440&quality=75&webp=true) |
| 22 | `x6281026165667` | `6281026165667` | الربيع عصير الفواكه المشكلة | 125 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/70bc6322-401d-43ba-878d-9dd1c589997f-1000x1000-xhyYhLfWYrLH6A9nR1XhX16fCnBA9XP0b8mS88Tx.jpg) |
| 23 | `x6281026170128` | `6281026170128` | الربيع أناناس | 330 مل | 73 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68f7a10e9ffe5c1e36c67577.jpg?width=1440&quality=75&webp=true) |
| 24 | `x6281026170241` | `6281026170241` | الربيع فواكه مشكل | 250 مل | 73 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68deb03ce02071aa8759a979.png?width=1440&quality=75&webp=true) |
| 25 | `x6281026170890` | `6281026170890` | الربيع عصير ليمون ونعناع | 250 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/QdBRRa/KbIQNz2ajPqzkM4sDWmJwxiwP2WM18JrQCm1ocme.jpg) |
| 26 | `x6281057013739` | `6281057013739` | نادك عصير نكتار فواكه مشكل | 180 مل | 73 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6866ab90d35f4cb212119c08.png?width=1440&quality=75&webp=true) |
| 27 | `x6281057013777` | `6281057013777` | نادك عصير نكتار أناناس مشكل | 180 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/422727bf-9ca0-4c92-a55e-bd8a2d0e3168-1000x1000-VMelWEDhZnRRQgKhZ7BKRUxtj7bmkUM3ip809Qip.jpg) |
| 28 | `x6281057013784` | `6281057013784` | نادك عصير نكتار كيوي وليمون ونعناع | 180 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/41aa3c9f-0b97-41ad-814c-81adc069125e-1000x1000-7Wz1heyaXu5dTG7VQvrXmo449cTQeTOhjcWqonIb.jpg) |
| 29 | `x6281057013814` | `6281057013814` | نادك عصير قمر الدين | 180 مل | 73 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/882fbefa-2a04-4138-9ea9-22a454366d66-1000x1000-TE1mHg5xlWJ8Bl9mR5CWBaRJMGfXUYyTHZxzUVu2.png) |
| 30 | `x6281057015672` | `6281057015672` | نادك عصير البرتقال | 125 مل | 73 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a561eebf9c55b759d3fa4c.png?width=1440&quality=75&webp=true) |
| 31 | `x6281057017959` | `6281057017959` | نادك سوبيا | 180 مل | 73 | لا | [رابط الصورة](https://img.ananinja.com/media/bra-public-files/services-admin/files/edb9e67f-ff3b-4480-ba37-98e25370b60b) |
| 32 | `x6281057017973` | `6281057017973` | نادك عصير تمر هندي | 180 مل | 73 | لا | [رابط الصورة](https://img.ananinja.com/media/bra-public-files/services-admin/files/293664d5-a41e-4c71-9f9b-7a3c4dde769c) |
| 33 | `x6287042915699` | `6287042915699` | ريتا رد فيب سليم صغير أحمر | 185 مل | 68 | لا | [رابط الصورة](https://cdn.salla.sa/BErKw/4fa6acee-b572-45d1-9f0e-fc76e7dde067-1000x1000-IjjKvpvH4OxmAkPEoYpPrSqbql4dFiaxfPSnuhT9.png) |
| 34 | `x5411188116592` | `5411188116592` | الصافي البرو مشروب اجوز الهند | 1 لتر | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6866aae4d35f4cb2121161b5.png?width=1440&quality=75&webp=true) |
| 35 | `x6281007053358` | `6281007053358` | المراعي عصير مانجو بدون سكر | 300 مل | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/698c4b56a4e594b1e593f59e.png?width=1440&quality=75&webp=true) |
| 36 | `x6281007054959` | `6281007054959` | المراعي عصير تفاح | 140 مل | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a05761264b5657af74668b4.jpg?width=1440&quality=75&webp=true) |
| 37 | `x6281007056021` | `6281007056021` | المراعي عصير سوبر | 1 لتر | 65 | لا | [رابط الصورة](https://careem-catalog-media.media.careem.com/catalogs/13bd2ba59f1c32555466a3648e6b15cc.jpg) |
| 38 | `x6281007070737` | `6281007070737` | المراعي عصير برتقال | 1.4 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bcbad5758be5c484f554.jpg?width=1440&quality=75&webp=true) |
| 39 | `x6281007070768` | `6281007070768` | المراعي عصير توت مشكل | 1.4 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2c33c97953c774608483.png?width=1440&quality=75&webp=true) |
| 40 | `x6281022111415` | `6281022111415` | داناو 5 فيتامين الصافي مشروب عصير مع الحليب | 900 مل | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac0f5fe463a1e748a46c094.png?width=1440&quality=75&webp=true) |
| 41 | `x6281022122534` | `6281022122534` | الصافي داناو خوخ ومشمش بدون سكر | 160 مل | 65 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/ea79eb1d-bc16-472e-8af5-879516357efe-752.94117647059x1000-yLtAnODbN4tzgmGKluywvAN36FbM9lpcAH1NsV38.jpg) |
| 42 | `x6281022122541` | `6281022122541` | الصافي داناو برتقال وموز وفراولة بدون سكر | 160 مل | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6937f35b315c7c1d7eac0070.png) |
| 43 | `x6281022131321` | `6281022131321` | الصافي مشروب البان يوناني سادة 280 مل بروتين | 22 جم | 65 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/8c06bd45-1a2d-4ce4-963d-d73f169d85ad-1000x1000-ZTXujufqXKz81EDGAiGVjHrZa2Ye04CDfUmq3SmL.jpg) |
| 44 | `x6281022156836` | `6281022156836` | الصافي عصير توت مشكل 1.4 لتر | 1.4 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/BAWACWrC9Q7WNp9sfgS5vvoaFUdVXak5b6OMWTGM.jpg) |
| 45 | `x6281022157352` | `6281022157352` | الصافي عصير نكتار المانجو مع فواكه مشكلة بدون سكر | 1.5 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bcd0d5758be5c484fa54.jpg?width=1440&quality=75&webp=true) |
| 46 | `x6281022159189` | `6281022159189` | الصافي عصير فراولة | 1.5 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/aaae37e0-88b6-48d1-b68e-f3c91b3cb9f5-1000x1000-vvoGARBEgQDm5odkNzvzHzGEXL5JGWLEReEcZjRF.jpg) |
| 47 | `x6281022159202` | `6281022159202` | الصافي عصير ليمون | 1.5 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac639a875fa2e2fff394c5e.png?width=1440&quality=75&webp=true) |
| 48 | `x6281022159783` | `6281022159783` | الصافي عصير رمان عضوي | 1 لتر | 65 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/4c014624-206d-43df-a6d3-064b19937af4/8840d04c-9e9d-458f-b0e9-4d6fc03dbd65.jpg) |
| 49 | `x6281026083664` | `6281026083664` | الربيع تفاح | 120 مل | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685ff55fe03a9c5aef0fe70c.jpg?width=1440&quality=75&webp=true) |
| 50 | `x6281026120840` | `6281026120840` | الربيع مانجو | 185 مل | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689df8aeeca7e0ad0dd0e5c8.png?width=1440&quality=75&webp=true) |
| 51 | `x6281026122288` | `6281026122288` | الربيع كيوي وليمون | 185 مل | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6abb6066345757cffa55882d.png?width=1440&quality=75&webp=true) |
| 52 | `x6281026166800` | `6281026166800` | الربيع عصير خوخ وبرتقال | 185 مل | 65 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/f46b4658-0967-4937-9df6-dc1387d135c6.jpeg) |
| 53 | `x6281026305001` | `6281026305001` | الربيع برتقال وفواكه مشكلة | 1 لتر | 65 | لا | [رابط الصورة](https://img.ananinja.com/media/bra-public-files/services-admin/files/0231eacf-4f86-45fe-b402-dad5818710c5) |
| 54 | `x6281026305407` | `6281026305407` | الربيع عصير أناناس | 1 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6afd82e6197e41d66564ca91.png?width=1440&quality=75&webp=true) |
| 55 | `x6281026305605` | `6281026305605` | الربيع عنب | 1 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6937e03b6b4284f536c5aea4.png?width=1440&quality=75&webp=true) |
| 56 | `x6281026306008` | `6281026306008` | الربيع مانجو | 1 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6937df2c864e74631375c4d7.png?width=1440&quality=75&webp=true) |
| 57 | `x6281026306671` | `6281026306671` | الربيع عصير تمر هندي وتمر | 1 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68deb045e02071aa8759ad18.png?width=1440&quality=75&webp=true) |
| 58 | `x6281026310708` | `6281026310708` | الربيع توت مشكل | 1 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6937e232699519dd84b01f8b.png?width=1440&quality=75&webp=true) |
| 59 | `x6281026311354` | `6281026311354` | الربيع كيوي وليمون | 1 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac35ce9ce4b510b63010408.png?width=1440&quality=75&webp=true) |
| 60 | `x6281026311552` | `6281026311552` | الربيع عصير ليمون ونعناع | 1 لتر | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689e00098fefcf4041dc9805.png?width=1440&quality=75&webp=true) |
| 61 | `x6281026311668` | `6281026311668` | الربيع مانجو الفونسو وفواكه مشكلة | 1 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/BErKw/4e41af31-ed4b-483b-90a2-6f8a31952f7a-1000x1000-eNX44tc95IxhELYHSHz64hc0gz91dPUOXxwTEAxo.jpg) |
| 62 | `x6281026326242` | `6281026326242` | الربيع عصير شمندر ورمان فواكه مشكلة | 10 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/onBjjB/wQEDfv61fjD4xG5OS57YP38KhSxUbbiMXj4xyOVO.webp) |
| 63 | `x6281039121117` | `6281039121117` | السعودية شراب صويا | 1 لتر | 65 | نعم | [رابط الصورة](https://cdn.salla.sa/GYNEpb/e80e8100-5b7a-4562-9dd2-2c4e40abd348-1000x1000-r371sr741Ukk9KXvygQqBE4OOgnmQXhTInBgB5Xv.png) |
| 64 | `x6281039121315` | `6281039121315` | السعودية مشروب الشوفان | 1 لتر | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ad4bfde30fa8afde45758d6.png?width=1440&quality=75&webp=true) |
| 65 | `x6281039121414` | `6281039121414` | السعودية مشروب اللوز | 1 لتر | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685d1549e85118e9e57fb464.png?width=1440&quality=75&webp=true) |
| 66 | `x6281039121711` | `6281039121711` | مشروب السعودية جوز الهند | 1 لتر | 65 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6908abcb6c2c6e5a18782ef3.png?width=1440&quality=75&webp=true) |
| 67 | `x6281057007981` | `6281057007981` | نادك عصير نكتار مشكل | 300 مل | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69a561ca83b86bcb29ee9a4c.png?width=1440&quality=75&webp=true) |
| 68 | `x6281057008018` | `6281057008018` | نادك عصير نكتار فراولة | 300 مل | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bca8d5758be5c484ec76.jpg?width=1440&quality=75&webp=true) |
| 69 | `x6281057008117` | `6281057008117` | نادك عصير نكتار تفاح بدون سكر | 300 مل | 65 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6b28f415300c74a5606b985f.png) |
| 70 | `x6281057008148` | `6281057008148` | نادك عصير برتقال بدون سكر | 300 مل | 65 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/1101bfc3-7701-448f-a691-4d3f9a6e7bc8-750.40916530278x1000-vICJllSismQUhACcbdZ4NlVPB8F4GYIaXfTgOBQH.png) |
| 71 | `x6281057013555` | `6281057013555` | نادك عصير نكتار برتقال | 1.3 لتر | 65 | لا | [رابط الصورة](https://images.todoorstep.com/product/164550156/Ar.jpg?t=1787575883) |
| 72 | `x6281057013609` | `6281057013609` | نادك عصير فواكه مشكلة 8 فيتامينات | 1.3 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/BErKw/olRp9fAbkWQyJQ5LHQmk2yyVj6tLSwQdIz2rEodX.png) |
| 73 | `x6281057013616` | `6281057013616` | نادك عصير برتقال وجزر | 1.3 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/1377f4e9-cb3c-4457-822b-67ed20aab768-1000x1000-eycHe3g9vHxcPdpYhxdcwvGchbarewCC8Vuv6Rne.png) |
| 74 | `x6281057013623` | `6281057013623` | نادك عصير نكتار جوافة | 1.3 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/4ea95bd6-6e0d-4a2d-8f9d-20819a50f379-1000x1000-lMhv7Be3KQmfNgEyQPyNtrueHyM7H7hF5JndBu3j.png) |
| 75 | `x6281057013630` | `6281057013630` | نادك عصير نكتار أناناس مشكل | 1.3 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/cce23880-06ca-4485-8dc8-ae93bc4ffac6-1000x1000-dlNc1r4EXoAqS9pgb7bDMnc1jMyIXqRcrT6Xn6Kr.png) |
| 76 | `x6281057013654` | `6281057013654` | نادك عصير رمان | 1.3 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/products/2VpoWsZQWIMcHX0ibylJKdDeMPjzArnZ03dRkt3j.png) |
| 77 | `x6281057013661` | `6281057013661` | نادك عصير ليمون ونعناع | 1.3 لتر | 65 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/12c2ada0-bf5b-4eb2-84bb-92d8648fb192-1000x1000-cXU2XaixAhWS8K4hyQ28lCTVVNdb9G6m7ALlz15m.png) |
| 78 | `x6281057013678` | `6281057013678` | نادك عصير قمر الدين | 1.3 لتر | 65 | لا | [رابط الصورة](https://img.ananinja.com/media/bra-public-files/services-admin/files/2604b520-6141-44ec-9d1c-75b83fc3cf03?w=1080) |
| 79 | `x6281057017966` | `6281057017966` | نادك شراب تمر هندي | 1.3 لتر | 65 | لا | [رابط الصورة](https://img.ananinja.com/media/bra-public-files/services-admin/files/fcc9e761-8109-449f-a30c-ed9cd876b395) |
| 80 | `x6281057019045` | `6281057019045` | نادك عصير تفاح | 185 مل | 65 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/d665fcbf-1109-4daf-a142-e24e928fe33b-1000x1000-WBbmQZho6eG1lVpW53txX6Xzk45JMzYEZXRN4TpM.jpg) |
| 81 | `x6281057019717` | `6281057019717` | نادك عصير ليمون خوخ | 1.3 لتر | 65 | لا | [رابط الصورة](https://img.ananinja.com/media/bra-public-files/services-admin/files/1d3d4147-0876-4c8c-b27b-95badffd9a44?w=1080) |
| 82 | `x6281034900748` | `6281034900748` | راني مشكل | 1.5 لتر | 61 | لا | [رابط الصورة](https://cdn.salla.sa/BErKw/20169f74-ee1f-49e0-96be-577568ddec7b-1000x1000-oFMsEvRCQkURV2mQUDf5y8WICQoGWdAcbABEBlku.jpg) |
| 83 | `x5411188119753` | `5411188119753` | البرو مشروب جوز الهند والصويا | 1 لتر | 55 | نعم | [رابط الصورة](https://cdn.salla.sa/xAwyaw/b1144077-0bb6-4b16-b23f-4fa4a1062565-1000x1000-HNF8F41sloFfIHHdpmYVWU4SPu6CUxnKcGNH45QR.png) |
| 84 | `x5060337506700` | `5060337506700` | مشروب منستر انرجي | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jGbEB/c0afa228-be5a-4422-b281-253e22e1d263-1000x1000-suSrFox5oT2ocKxM2u6jE07fJvnhxTKXN7120PP5.jpg) |
| 85 | `x5711953185755` | `5711953185755` | ارلا بروتين مشروب شوكولاتة | 250 مل | 48 | نعم | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2e80c97953c77461f357.png?width=1440&quality=75&webp=true) |
| 86 | `x6251916000101` | `6251916000101` | كودو توت وعنب | 200 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/93474657-e0d1-4e90-a058-d537ed4a9f79-1000x1000-REDcDMZRnuhYVcrR34WcvVv3R2CYmnWNbol0k1tF.png) |
| 87 | `x6251916000460` | `6251916000460` | كودو شراب الفاكهة توت الأزرق | 200 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/afb0920c-98c9-4641-bc13-9d5e12d18f0c-1000x1000-z0dEkpGOrk88lMgXuTt3y2QLdBP93jPkwDiG2i7u.png) |
| 88 | `x6253500771671` | `6253500771671` | ميني جواهر شراب أخضر | 200 مل | 48 | لا | [رابط الصورة](https://media.zid.store/8f69c530-5ef7-4fb3-9818-b6e9078616bc/12fe6940-b006-4738-9272-6fbe75af387c.png) |
| 89 | `x6253500771688` | `6253500771688` | ميني جواهر شراب أزرق | 200 مل | 48 | لا | [رابط الصورة](https://media.zid.store/8f69c530-5ef7-4fb3-9818-b6e9078616bc/f1124e64-393c-442b-bbb9-a5563c11fbe7.png) |
| 90 | `x6253500771695` | `6253500771695` | ميني جواهر شراب أحمر | 200 مل | 48 | لا | [رابط الصورة](https://media.zid.store/8f69c530-5ef7-4fb3-9818-b6e9078616bc/9cfc2725-f64c-4bf8-808e-52f972806d9f.png) |
| 91 | `x6270290000347` | `6270290000347` | مشروب فلاش أزرق | 180 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/23743cc4-9368-4aba-b20f-0da2e409ae30-1000x1000-X9uNLXGgXoimLojGyI3DiTtMf8qWndOhTQjDlm7M.webp) |
| 92 | `x6270290000361` | `6270290000361` | مشروب فلاش وردي | 180 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/5d69e3e1-898a-4f6b-a772-2dae5fd3ac84-1000x1000-D1LOgeWxtpi3XhBrTDCfcjau3TSEh5zNj7pq0hfi.webp) |
| 93 | `x6271002205166` | `6271002205166` | كددي مانجو 125 مل 6 حبة ربطة | ربطة | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68d9559e93d9cc11ab3e5569.png?width=1440&quality=75&webp=true) |
| 94 | `x6271002205586` | `6271002205586` | كددي عصير جود فور مي تفاح وتوت | 250 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69819e1db00dec8f0c264fc2.png?width=1440&quality=75&webp=true) |
| 95 | `x6271002220916` | `6271002220916` | كددي عصير برتقال | 180 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a40cadf562e517e1f0b8c74.png?width=1440&quality=75&webp=true) |
| 96 | `x6271014010321` | `6271014010321` | سانكيست عصير بالمانجو | 200 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jGbEB/527160bc-5489-40ee-b51c-a6efc9f4b220-1000x1000-XW86zgNoOR5V3GTfgTNR8XYhRmm89xsOq1VUgHJZ.jpg) |
| 97 | `x6281012033345` | `6281012033345` | سن توب توت مشكل | 250 مل | 48 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/7e8fd459-6f77-4d0d-92be-8244c128ffc0.webp) |
| 98 | `x6281012034267` | `6281012034267` | سن توب عنب وتفاح | 180 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/b96befca-0a1f-4710-a4d6-fa4911624369-1000x1000-DbU48USXUBtxuaQsHLdAQU23YK5nLKB8ecmAU2g1.png) |
| 99 | `x6281012034441` | `6281012034441` | سن توب جوافة | 125 مل | 48 | لا | [رابط الصورة](https://tajerlink.com/uploads/merchants/tj_8db429_siraj_8dbc02/documents/items/102037704660943814-dde73158e1e56907829d8a9af8d5e8018d3e886cfc00536fa484ec4eb0a5a432.jpeg) |
| 100 | `x6281022101126` | `6281022101126` | داناو خوخ ومشمش | 180 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6937f293fd54198ff38a5f02.png?width=1440&quality=75&webp=true) |
| 101 | `x6281022101133` | `6281022101133` | داناو برتقال وموز وفراولة | 180 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/67d485a6-021b-4d44-8491-b91586c157d5-1000x1000-r2ZPttwkWweDatrqovLxGUBr5rmK5aT743SqnbIZ.jpg) |
| 102 | `x6281034906375` | `6281034906375` | راني جوافة حبيبات | 240 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/wpzly/70bd0758-8a96-42b3-8137-f60c16a9f304-996.53379549393x1000-BA3NihA0WpxWWq7Y4YkFvCVNPxqaR7cC4KhTEPzM.png) |
| 103 | `x6281034910204` | `6281034910204` | راني عصير حبيبات برتقال | 240 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68b6abb3bb023540ad8e1248.jpg?width=1440&quality=75&webp=true) |
| 104 | `x6281034915698` | `6281034915698` | بربكان راني توت المثلج | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/d1afc7d5-a469-44fb-a72b-532830d0a04a-1000x1000-NWSagqUEJgJ6diKXXHuLdoofIIksmslow8WusWUr.jpg) |
| 105 | `x6281034916329` | `6281034916329` | راني حبيبات خوخ | 200 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69cbdc3e4426ae71993de8bf.png?width=1440&quality=75&webp=true) |
| 106 | `x6281060100082` | `6281060100082` | سيزر عصير فواكه | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/xPdma/69a493b4-409b-4cd7-8e47-6430f864d98a-1000x1000-0W3zzFylahVwvXwfMOrOx6ggcWahluLGcmnDqfgN.jpg) |
| 107 | `x6281060301779` | `6281060301779` | سيزر عصير مانجو | 200 مل | 48 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/cb5aa9a2-30f6-43fd-b91b-6338dcc46caf.jpeg) |
| 108 | `x6281060301816` | `6281060301816` | سيزر عصير تفاح تتراباك | 200 مل | 48 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=770,height=770/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/fefbd4fd-cdc1-4efb-8f37-2bfb68dbc19b.jpeg) |
| 109 | `x6281060780024` | `6281060780024` | سيزر عصير ليمون ونعناع | 250 مل | 48 | لا | [رابط الصورة](https://img.ananinja.com/media/ninja-catalog-42/sa_creations/supplier/6281060780024.jpg) |
| 110 | `x6281060903140` | `6281060903140` | سيزر جوافة بدون سكر | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/products/NZUQtbNqEz02ruaYEGsjrdTRAGZVlxmweeusVWdd.png) |
| 111 | `x6281060903164` | `6281060903164` | سيزر مانجو وفواكه مشكلة بدون سكر | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/wpzly/4e8cd924-c2fb-44cf-9a47-373418f2353b-1000x1000-DUKEm3M7b8jr90rh3YsEN3SvQGmuHd7WW2iUpEAZ.jpg) |
| 112 | `x6281060903331` | `6281060903331` | سيزر عصير ليمون نعناع | 250 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68556baa970b3561ec67767f.png) |
| 113 | `x6281100390145` | `6281100390145` | الري عصير فواكه مشكلة | 125 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/5cff99f5-567a-4d51-b573-d262b1990d89-1000x1000-urj0V3xqGGM5oSoJRaA5grDUrCImRyAUPzSgtLjG.jpg) |
| 114 | `x6281100390169` | `6281100390169` | الري عصير كوكتيل المانجو والعنب | 125 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/7f17e222-87dd-44e1-9193-235b8b1a4730-1000x1000-a1oFjE2VrjrCCE8Y5xJH1aLc918iwYscrixmEXlh.webp) |
| 115 | `x6281100396710` | `6281100396710` | الري عصير كوكتيل العنب والفواكه المشكلة | 200 مل | 48 | لا | [رابط الصورة](https://f.nooncdn.com/p/pzsku/ZDA8ABBD5FB02DF605819Z/45/_/1790721007/44738987-1b67-471c-b58b-f927b29ab9d9.jpg?width=940) |
| 116 | `x6281100515050` | `6281100515050` | أورجينال عصير جونيور مانجو | 125 مل | 48 | لا | [رابط الصورة](https://images.todoorstep.com/product/100213810/Ar.jpg?t=1783338046) |
| 117 | `x6281100515074` | `6281100515074` | أورجينال عصير جونيور مشكل | 125 مل | 48 | لا | [رابط الصورة](https://images.todoorstep.com/product/100213803/Ar.jpg?t=1783338009) |
| 118 | `x6281101260096` | `6281101260096` | كابري سن برتقال | 200 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jGbEB/rbrHvjFsAiSnM4hYU5Ambt8PLHUOGCi5JZBRaoqv.jpg) |
| 119 | `x6281101260102` | `6281101260102` | كابري سن مانجو | 200 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jGbEB/iXaHVhKnREcDvg4oUsTMcF7ZTDUKx4KMDcJqAc7F.jpg) |
| 120 | `x6281104970015` | `6281104970015` | أهلا وسهلا مانجو زجاج | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/products/CneLApEyqoYGDu2QCrei17dqHBUAX55BH8jQDgVP.png) |
| 121 | `x6281104970053` | `6281104970053` | أهلا وسهلا شراب الجوافة | 250 مل | 48 | لا | [رابط الصورة](https://durkignexzcpg.cloudfront.net/media/thumbs/products/Untitled-1_dSiMIAV.webp) |
| 122 | `x6285572000649` | `6285572000649` | ريتا توت بري | 240 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689dffbb8fefcf4041dc58db.png?width=1440&quality=75&webp=true) |
| 123 | `x6285572000670` | `6285572000670` | ريتا مسك علب | 240 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/685d30f32c3f1fd36a79ea3c.png?width=1440&quality=75&webp=true) |
| 124 | `x6285572000922` | `6285572000922` | ريتا رد | 180 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/wpzly/5fbf12d4-76c6-4bd7-9ed5-63e31d80b348-1000x1000-0qomx8hFhpXh2VRKFhlfXSspyJSaVnlwcvTVO2Ys.png) |
| 125 | `x6285572001257` | `6285572001257` | ريتا شراب بلونا تفاح زجاج | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/BrBYGy/728ff644-8cb2-4001-a581-84d1d79c3307-749.79079497908x1000-6Ia8NjLkNQaT4YXmvt0up13LrzPbBEfe5ltFr68z.jpg) |
| 126 | `x6285572002148` | `6285572002148` | ريتا مشروب ليمون ونعناع | 240 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2d38c97953c7746119f8.png?width=1440&quality=75&webp=true) |
| 127 | `x6287014280053` | `6287014280053` | عصير قها سعودي | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/30ab4d66-85b4-441c-a637-ba2c675b60a8-1000x998-aGT5EIYDyPeMddTwfJfYwp0EuZBXRDYTGpuN5CHD.png) |
| 128 | `x6287014280435` | `6287014280435` | عصير قها سعودي صغير | 180 مل | 48 | لا | [رابط الصورة](https://images.matjrah.online/1510/image/catalog/1665385241-74CUu1592924323-550x550.jpg) |
| 129 | `x6287014280466` | `6287014280466` | تارو نكتار مانجو | 180 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/d8ade63d-8c9a-4581-958f-681a265f4e8e-1000x1000-6Ru67kPL8rRRaKWNDyMxqS98gS7TtKlzzHB00RMj.png) |
| 130 | `x6287042953288` | `6287042953288` | جيمي بيري توت | 240 مل | 48 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69e89ff77d31abdd1de505b1.png?width=1440&quality=75&webp=true) |
| 131 | `x6287042955008` | `6287042955008` | جيمي مشروب بينك ليمونيد | 240 مل | 48 | لا | [رابط الصورة](https://img.ananinja.com/media/bra-public-files/services-admin/files/15846e6c-2a80-4fd6-96d4-533b0af75b5d) |
| 132 | `x6287042955022` | `6287042955022` | ريتا سكتلز علبة | 240 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/4f3b66f7-88f8-41e0-bf07-aa523f8ac46c-995.03722084367x1000-1vbYhqCexgxfK0t82zQNpIBRM4Kd09ak71qh1P6D.jpg) |
| 133 | `x6287042955848` | `6287042955848` | جيمي ليمون لايت | 240 مل | 48 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/3a29f4e9-11d0-49ab-af57-2071ce78e908/e3a7ecb6-36b1-41c5-9033-a944108d78df.jpg) |
| 134 | `x6287042956371` | `6287042956371` | ريتا جيمي برتقال | 240 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/138d5d56-64fb-4529-91de-b7f661c2f0cb-1000x1000-fr0Z0wIcMVomgoTZcBY0DNpmZPXdJoBJy2DT93rH.webp) |
| 135 | `x7427306964653` | `7427306964653` | سن بلس عصير برتقال بدون سكر | 200 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/ABKxd/ZXqD8FsGnEMv8W6OeejtcXC3e5Nad2UcYw5SnHlp.png) |
| 136 | `x8681845444444` | `8681845444444` | مشروب اليوسفي كلاسيك | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/33b58a1e-b476-4e4a-849c-e0486410f4bf-1000x1000-sI2qwlqjKwphHr3oWdkQet7sJYaK6EFeGd7Uz2ZU.png) |
| 137 | `x87295627` | `87295627` | شراب بوني موز | 250 مل | 48 | نعم | [رابط الصورة](https://cdn.salla.sa/xPdma/6d035d05-1474-4741-826d-9b1c86b6fa22-1000x1000-rWjHJdMalNTpTcEQ0qNdTy3h6k4rkAzgp7vcYm1k.png) |
| 138 | `x9008700152648` | `9008700152648` | راوخ خوخ زجاج | 250 مل | 48 | لا | [رابط الصورة](https://cdn.salla.sa/jGbEB/Ld2ohfrvJK61lft44BllF0gJbEyQI5Rb0400lS1H.jpg) |
| 139 | `x6281034016425` | `6281034016425` | راني مانجو | 1.4 لتر | 47 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/b3625339-6565-4355-a26e-b18ff0c14e14-1000x1000-xMSjr43I5TU7qMm5WD8e23QFwqMbDUOnJXGbvAxD.png) |
| 140 | `x6281034917388` | `6281034917388` | راني مانجو حبيبات بلاستيك | 1 لتر | 47 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69d75e08d639abbc81d13ba8.jpg?width=1440&quality=75&webp=true) |
| 141 | `x5010543200466` | `5010543200466` | شراب توت كريستال | 725 مل | 40 | لا | [رابط الصورة](https://cdn.salla.sa/VqPwee/f3a64ccb-8acb-4422-a59e-81d4810a7808-1000x1000-r8FKpIBe1F9iayzPLcsHUJhXPbeq1HeW4UvOWjCH.webp) |
| 142 | `x5411188115366` | `5411188115366` | البرو مشروب حليب الشوفان | 1 لتر | 40 | نعم | [رابط الصورة](https://careem-catalog-media.media.careem.com/catalogs/0c88888364bd29edaceb95e671cb244d.jpg) |
| 143 | `x6221004018301` | `6221004018301` | تانج برتقال دايت | 1.5 كجم | 40 | لا | [رابط الصورة](https://f.nooncdn.com/p/b9d37f9193de5823a0dc3c4700ef5ebc%7Cpzsku/Z843ED254502EF45BBF2EZ/45/1769522352/eb271be7-44e3-4e42-93fe-74abb615a6e8.jpg?width=940) |
| 144 | `x6223000811139` | `6223000811139` | وادي النحل مشروب الزنجبيل | حبة | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68dced9b18028f95d0bbeaac.png?width=1440&quality=75&webp=true) |
| 145 | `x6251916000026` | `6251916000026` | فريشكو شراب تفاح | 210 مل | 40 | لا | [رابط الصورة](https://media.zid.store/8f69c530-5ef7-4fb3-9818-b6e9078616bc/573cb8df-9b17-405f-837f-6fd7d34c483f.webp) |
| 146 | `x6271002203018` | `6271002203018` | كددي عصير برتقال | 1 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689dfcd58fefcf4041da1e8e.png?width=1440&quality=75&webp=true) |
| 147 | `x6271002203117` | `6271002203117` | كددي عصير أناناس | 1 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ad4bfd930fa8afde45756b0.png?width=1440&quality=75&webp=true) |
| 148 | `x6271002203513` | `6271002203513` | كددي مانجو | 1 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689dfd388fefcf4041da6d5c.png?width=1440&quality=75&webp=true) |
| 149 | `x6271002203810` | `6271002203810` | كددي عصير تفاح | 1 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/689dffcf8fefcf4041dc691d.png?width=1440&quality=75&webp=true) |
| 150 | `x6271002203919` | `6271002203919` | كددي عصير عنب أحمر | 1 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/692c2ccd63bb6b1d0b96c015.png?width=1440&quality=75&webp=true) |
| 151 | `x6271002205852` | `6271002205852` | كددي الكويتي نكتار الأناناس | 1 لتر | 40 | لا | [رابط الصورة](https://shofankom.com/wp-content/uploads/2026/10/kdd-pineapple-nectar-1l-store-1024.jpg) |
| 152 | `x6271002205982` | `6271002205982` | الكويتي نكتار برتقال وعنب | 1 لتر | 40 | لا | [رابط الصورة](https://furdtk.com/web/image/product.template/220850/image_1024?unique=f33caea) |
| 153 | `x6271014002197` | `6271014002197` | سانكيست نكتار البرتقال | حبة | 40 | لا | [رابط الصورة](https://media.zid.store/7418521b-0e68-4f79-97fe-04b9d3ff7da9/d8cc71a8-d4f0-4533-b333-b3c7ac4572fa.png) |
| 154 | `x6281012046109` | `6281012046109` | سن كويك ليمون | 700 مل | 40 | لا | [رابط الصورة](https://cdn.salla.sa/wpzly/UWUu9tvSwkDqmXjzINscxvBo2EjtYDsJCanEVRpl.png) |
| 155 | `x6281012046116` | `6281012046116` | سن كويك مانجو | 700 مل | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68556ba5970b3561ec677433.png?width=1440&quality=75&webp=true) |
| 156 | `x6281012046130` | `6281012046130` | سن كويك توت مشكل | 700 مل | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68e3e1c8e739c0da7348fac4.png?width=1440&quality=75&webp=true) |
| 157 | `x6281034900090` | `6281034900090` | راني برتقال | 1.4 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ac66a0c5de77c116113ff3a.png?width=1440&quality=75&webp=true) |
| 158 | `x6281034900106` | `6281034900106` | راني أناناس | 1.4 لتر | 40 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/0acfcaa1-8664-44df-b195-9980a7f207b8-1000x1000-klNmfrvMX81yUB67Ob8PASCZTrbXnBdooqH8t4c1.png) |
| 159 | `x6281034904036` | `6281034904036` | راني جوافة | 1.4 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6a71bbe2d5758be5c484b4ab.jpg?width=1440&quality=75&webp=true) |
| 160 | `x6281034913953` | `6281034913953` | راني رمان 1.4 لتر | 1.4 لتر | 40 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/fff6037c-2059-4626-b6a6-e415d7df9836-1000x1000-TmmnJuvLPb5WDYf9RfFWySvxizvZmWTteOEVVxcN.png) |
| 161 | `x6281034916183` | `6281034916183` | راني حبيبات علبة أناناس وجوز الهند | 235 مل | 40 | نعم | [رابط الصورة](https://cdn.salla.sa/wpzly/4e65bd76-54f3-492c-8aa0-9c51b5fb32be-903.52504638219x1000-GNSQvQstXvA9lnxVPyNz5nIdJDSaWCLSqfikr1RT.png) |
| 162 | `x6281034916206` | `6281034916206` | راني حبيبات مانجو | 1 لتر | 40 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/9b5e6637-e1c5-460f-b554-9cec760bc200-342.66886326194x500-3skK2P0IK4c6bdkU99eaJ5L6EJl0xMDVMQBSrJlD.jpg) |
| 163 | `x6281034916824` | `6281034916824` | راني حبيبات ليموناضة وردية | 235 جم | 40 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/d91b1473-2894-4019-994e-4d9a0e47a356-1000x1000-my7snqNHY7bDOeoenLRUX6OH5EJUIFHNZ1R3wlM6.jpg) |
| 164 | `x6281034917395` | `6281034917395` | راني خوخ حبيبات بلاستيك | 1 لتر | 40 | لا | [رابط الصورة](https://cdn.salla.sa/zvXnEg/940246b5-cf85-479f-b649-a881a25c35b2-1000x1000-q26A48JqJERtQ0Y3Ind3H8Lniax9hklsM9AQaV81.jpg) |
| 165 | `x6281057018383` | `6281057018383` | عصير التوت البري | 1.3 لتر | 40 | لا | [رابط الصورة](https://cdn.mafrservices.com/pim-content/SAU/media/product/769918/1791894600/769918_main.jpg) |
| 166 | `x6281058250249` | `6281058250249` | السي ليمون | 185 مل | 40 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/hksD3BVRCUPcIcYbBxjtZchwr7JvKsT0Heu1E65R.jpg) |
| 167 | `x6281060103618` | `6281060103618` | سيزر مانجو | 1 لتر | 40 | لا | [رابط الصورة](https://cdn.salla.sa/xPdma/Db3SSO4XaLJKjKHARIBeNL8Z9TWz0pAYYLNj2fEV.jpg) |
| 168 | `x6281060103656` | `6281060103656` | سيزر مشكل | 1 لتر | 40 | لا | [رابط الصورة](https://cdn.salla.sa/xPdma/82EqcSoHS0TL6iEQII4l6RbuWtdYDVY6Leyk6KVR.jpg) |
| 169 | `x6281060268218` | `6281060268218` | كادية ليمون زنجبيل | 300 مل | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6981ec7635d73899719e22eb.png?width=1440&quality=75&webp=true) |
| 170 | `x6281060903232` | `6281060903232` | سيزر عصير فواكه مشكل | 1 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/691d21b5a702bc98f44d22a0.png?width=1440&quality=75&webp=true) |
| 171 | `x6281060903287` | `6281060903287` | سيزر عصير مانجو وفواكه مشكلة | 1 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68af2f7dc97953c774629af7.png?width=1440&quality=75&webp=true) |
| 172 | `x6281063881230` | `6281063881230` | فرشلي عصير ليمون | 946 مل | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6abff3205751ce1abdade5bb.png?width=1440&quality=75&webp=true) |
| 173 | `x6281063882633` | `6281063882633` | فرشلي عصير ليمون | 443 مل | 40 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/afaf1cd3-4cc1-4d0e-827a-17da5c922ad7-1000x1000-25zVz1qrbTRD1R6CLmvP23R8Zx0ISUAsIjSzq5Zt.png) |
| 174 | `x6281100320012` | `6281100320012` | شراب مركز تونو | 710 جم | 40 | لا | [رابط الصورة](https://cdn.salla.sa/dPKDdg/0907c914-5816-4314-99fb-25bae65a2ea6-333.52941176471x500-RVX8cgmfYF1LWFWpwr7JPV6rYPG3gML3V2SMiGpr.jpg) |
| 175 | `x6281100390398` | `6281100390398` | الري ليمون | 190 مل | 40 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/1606708c-901a-46d1-9441-63f65492aa8a-1000x1000-neQ1aHgymCET8EvAXpuh3ocTk3PDMx868AZedeLY.png) |
| 176 | `x6281100514428` | `6281100514428` | أورجينال عصير أناناس | 1.4 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68556b30970b3561ec674f23.png?width=1440&quality=75&webp=true) |
| 177 | `x6281100515531` | `6281100515531` | أورجينال عصير تفاح | 400 مل | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/695a596182ccd9b810d44d5d.png?width=1440&quality=75&webp=true) |
| 178 | `x6281100515548` | `6281100515548` | أورجينال عصير أناناس | 400 مل | 40 | لا | [رابط الصورة](https://cdn.salla.sa/qQqpAm/07bdd4f6-3b10-42a7-b6ee-890846a3888b-1000x1000-BWUfiFECcr6OJ7gsOzbO3PEoYdJVoZETQ8hEzqYd.jpg) |
| 179 | `x6281100519614` | `6281100519614` | أورجينال عصير تفاح بدون سكر | 1.4 لتر | 40 | لا | [رابط الصورة](https://img.ananinja.com/media/ninja-catalog-42/Banmaly/6281100519614_1.png) |
| 180 | `x6281102642082` | `6281102642082` | هايل عصير برتقال بودرة | 2.2 كجم | 40 | لا | [رابط الصورة](https://cdn.files.salla.network/products/1885578355/c9638639-9417-4340-b5fd-134740c11e6d-original.jpg) |
| 181 | `x6281112002715` | `6281112002715` | مشروب رمان وادي النحل | حبة | 40 | لا | [رابط الصورة](https://cdn.salla.sa/RrKRy/cc293c25-274a-401c-8211-17dc1bedeee8-1000x1000-E1Vnog4AD7StTaI0IuBN1z3LEob5Dj4JSSGiR8iR.jpg) |
| 182 | `x6281112152137` | `6281112152137` | مشروب الكمون | حبة | 40 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/fQTOAIrVt2GeYZOAMF5x8J8KjfAbo8QC9MZ8cokQ.jpg) |
| 183 | `x6281112152144` | `6281112152144` | مشروب الزعتر | حبة | 40 | لا | [رابط الصورة](https://cdn.salla.sa/RrKRy/e88f6289-191b-47da-a23f-8f83930dbebf-1000x1000-1kZKqlv9bTJtEdXkHAKpIpLyJug6nTnQD30agJdg.jpg) |
| 184 | `x6285572000953` | `6285572000953` | ريتا توت | 185 مل | 40 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/6dd3a9b2-d44f-4533-b3f0-4ae5e66dc832-1000x1000-ppKteOWY02MN20Og0qvbl2La0nFNlZbKLMp4eZMz.jpg) |
| 185 | `x6287042953219` | `6287042953219` | ريتا رد بدون سكر | 185 مل | 40 | لا | [رابط الصورة](https://cdn.salla.sa/zvXnEg/acd60018-b39e-4585-a31f-3997aa9c3be2-1000x1000-yIMTyHflnMoYwjh44jgQkC8FnCYNMC3y39icrMYE.jpg) |
| 186 | `x6287042955718` | `6287042955718` | ريتا أزرق | 185 مل | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ae1b12da97f8a615ad7c1cb.png?width=1440&quality=75&webp=true) |
| 187 | `x7622201128456` | `7622201128456` | تانج برتقال علبة مربع | 2 كجم | 40 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/RJEyWtQoDxn84Uk7RybATBuMajDcr9xOrYzGIliY.jpg) |
| 188 | `x7622201128548` | `7622201128548` | تانج ليمون | 2 كجم | 40 | لا | [رابط الصورة](https://cdn.salla.sa/zvlWQP/9f5712b4-894f-4c4f-91bc-06766b117b69-1000x1000-ASYjBfOLn4HK5VvT2aMpq23KHlqIorUAlrBIAtSl.jpg) |
| 189 | `x7622202360497` | `7622202360497` | تانج برتقال قليل السكر علبة | 1.5 كجم | 40 | لا | [رابط الصورة](https://f.bflcdn.com/t_mpm/f_auto,q_auto/products/26/9/7622202360497_1.JPG) |
| 190 | `x7622210967602` | `7622210967602` | تانج برتقال | 2 كجم | 40 | لا | [رابط الصورة](https://img.zid.store/img/fit=scale-down,width=1000,height=1000/https://media.zid.store/871869d3-a34e-4dd2-9efd-80c109e01b5b/1d836e6a-4ad7-43ac-9093-9f240d429a3a.jpeg) |
| 191 | `x7622300473723` | `7622300473723` | تانج مانجو زجاج | 750 جم | 40 | لا | [رابط الصورة](https://cdn.salla.sa/GYNEpb/edc45afa-112c-40b8-b6e5-4c9677f9b0ad-1000x1000-TuXQUKAMlH1nsbuC0xdm6hoRKIcB2PfVLtMRjkP5.png) |
| 192 | `x800100300112` | `800100300112` | مشروب النعناع البري | حبة | 40 | لا | [رابط الصورة](https://cdn.salla.sa/RrKRy/254ca307-5dc2-40dd-894d-4aecef2ee4a3-1000x1000-MUTyPsQwvIVeMZ0fJkeGB9FvnICZ0ZES02WpnXz1.jpg) |
| 193 | `x8005533052696` | `8005533052696` | شراب ايطالي ترينكيتو | 70 مل | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/68c3c57e7062ae1a9d27a765.png?width=1440&quality=75&webp=true) |
| 194 | `x90020049` | `90020049` | راوخ تفاح زجاج | 900 مل | 40 | لا | [رابط الصورة](https://images.todoorstep.com/product/3111245/Ar.jpg?t=1793862846) |
| 195 | `x90020056` | `90020056` | راوخ عنب أحمر | 900 مل | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/69fa5df149e38ea9aacd56f1.png?width=1440&quality=75&webp=true) |
| 196 | `x9008700120364` | `9008700120364` | راوخ خوخ زجاج | 1 لتر | 40 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/695f557d0c3350e2ec781cf0.png?width=1440&quality=75&webp=true) |
| 197 | `x6281057016440` | `6281057016440` | نادك عصير مانجو بلو | 185 مل | 25 | لا | [رابط الصورة](https://cdn.salla.sa/AzAbWD/B7lIYAuX3UHyqEED74HwOXQgFlZHyQ5uOZJ84xdz.jpg) |
| 198 | `x6271002205159` | `6271002205159` | كددي عصير مانجو | 125 مل | 15 | لا | [رابط الصورة](https://hungerstation.dhmedia.io/image/product-information-management/6ad4bff230fa8afde4575af0.png?width=1440&quality=75&webp=true) |
| 199 | `x6271002203612` | `6271002203612` | كددي عصير كركديه مشكل | 1 لتر | 0 | لا | [رابط الصورة](https://cdn.salla.sa/jROPm/b6f931d4-ca56-4014-aa62-ded00fc5e511-1000x1000-5eHvxW9CwZUD0eVpOZM2RvgpgrrE94DSkN1LBF2u.webp) |
| 200 | `x8964000122006` | `8964000122006` | روح افزا | 800 مل | 0 | لا | [رابط الصورة](https://cdn.salla.sa/Rwzaq/15cba54f-1f76-4e47-8e5e-7e0a1af322cd-1000x1000-oOXgf3C3FwfT8aiHh1YQ1tLd0knw9aYW1t31xw3a.jpg) |

---

## 7) ملاحظات تدقيق بيانات ومنتجات استُبعدت حفاظاً على الدقة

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

### د) قسم العصائر (`juice`)

| المعرّف | الباركود | الاسم في `data.json` | الحجم / الملاحظة | سبب الاستبعاد / الملاحظة |
|---|---|---|---|---|
| `x01-115`, `x14_47`, `x1952-01-01_00_00_00`, `x2030120117232`, `x44466`, `x6294018398974`, `x66551`, `x6920250612027`, `x6920250612041`, `x6920250612058`, `x6941761307622`, `x6948393206897`, `x6959346700010`, `x6981562386013`, `x741`, `x7454342456811`, `x8695662023263`, `x8695662827274` | متفرقة (18 صنفاً) | جوارب («شراب» الخروف، صيني، رويال، اسباني، برمودة، ملون، سبورت، شتوي، سيراميك...) | جوارب (`x1952-01-01_00_00_00` يحمل أيضاً باركوداً تالفاً بتحويل تاريخ إكسل) | **تصنيف خاطئ في `data.json`:** جوارب أُدخلت بالخطأ في قسم العصائر بسبب كلمة «شراب» — استُبعدت تماماً ويجب نقلها لقسم الملابس/المنوعات |
| `x5011321361089`, `x8858854618818` | صنفان | هيدشولدر ليمون طبيعة 400 مل (شامبو)، صنفره شفاء توت 300 مل (مقشر جسم) | عناية شخصية | **تصنيف خاطئ في `data.json`:** منتجات عناية شخصية تنتمي لقسم `care` — استُبعدت تماماً |
| `x1746408000004`, `x984256931258` | صنفان | كاسات عصير بيرل وسط، جيك عصير شفاف كبير | أدوات منزلية | **تصنيف خاطئ في `data.json`:** أواني وكاسات تنتمي لقسم الأدوات المنزلية (`misc`) — استُبعدت تماماً |
| `x6281063632115`, `x6281063450283` | صنفان | أناناس حلق بالشراب 565 جم، فرشلي شراب التوفي 15 أونز 425 جم | معلبات / صوص حلويات | **تصنيف خاطئ في `data.json`:** تنتمي لأقسام المعلبات/الحلويات (`pantry`/`sweets`) وليس العصائر — استُبعدت |
| `x6281026326242` | `6281026326242` | الربيع عصير شمندر ورمان | الوحدة مكتوبة `10 لتر` | **خطأ وحدة في `data.json` (مدرجة بصورة العبوة الفعلية):** الباركود يطابق عبوة **1 لتر** وليس 10 لتر — يُنصح بتصحيح الوحدة إلى `1 لتر` |
| `x6281022131321` | `6281022131321` | الصافي لبن يوناني بروتين سادة | الوحدة مكتوبة `22 جم` | **خطأ وحدة في `data.json` (مدرجة بصورة العبوة الفعلية):** `22 جم` هو محتوى البروتين بينما حجم العبوة الفعلي **280 مل** |
| `x6281026165681` | `6281026165681` | الربيع عصير شراب برتقال | الوحدة مكتوبة `1.25 مل × 18` | **خطأ مطبعي في الوحدة (مدرجة):** المقصود **125 مل × 18** |
| `x76222023593165` | `76222023593165` | تانج برتقال دايت | 300 جم | **باركود تالف (14 رقماً بدلاً من 13):** رقم زائد بالباركود — استُبعد لحين تصحيح الباركود |
| `x6281034915698` | `6281034915698` | بربكان راني توت المثلج | 250 مل | **ملاحظة اسم/تصنيف (مدرجة بالباركود):** الباركود يخص **بربيكان شراب شعير توت مثلج علبة 250 مل** (يُنصح بنقله لقسم `drinks`) |
| `x6287014280053` | `6287014280053` | عصير قها سعودي | 250 مل | **تعارض اسم (مدرجة بالباركود):** الباركود يعود رسمياً لـ **ذوقها عصير المانجو والعنب 250 مل** وليس عصير قها |
| `x6271002203612` | `6271002203612` | كددي عصير كركديه مشكل | 1 لتر | **خطأ اسم في `data.json` (مدرجة بالباركود):** الباركود يطابق **كي دي دي شراب الفواكه المشكلة (الكوكتيل) 1 لتر** (خطأ إملائي بين «كوكتيل» و«كركديه») |
| `xN-1171`, `x26-374` | أكواد داخلية | عصير نادك رمان 180 مل (`xN-1171`)، عصير غوار (`x26-374`) | كود POS داخلي | تستخدم أكواد متجر داخلية بدلاً من باركود EAN-13؛ تم توثيق صورة `xN-1171` (نادك رمان 180 مل) واستبعاد `x26-374` لعدم وضوح الحجم والنكهة |
| مشروبات غازية/طاقة، حليب نباتي/بروتين، وأكياس أعشاب وادي النحل | متفرقة | مثل: شويبس (`5449000323132`)، مونستر (`5060337506700`)، بريداتور (`5060895749106`)، السي، فلاش، ريتا/جيمي، ألبرو/السعودية (شوفان/صويا/لوز/جوز الهند)، آرلا بروتين، وأكياس مشروبات وادي النحل | مشروبات فعلية | **مدرجة بصورها الحقيقية المؤكدة:** هذه مشروبات حقيقية مسجلة حالياً ضمن قسم `juice` في `data.json`، ويمكن لاحقاً إعادة توزيعها على `drinks` و`dairy` و`hot` حسب رغبة المالك |
