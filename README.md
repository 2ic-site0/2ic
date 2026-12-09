# 2IC JavaScript & TypeScript SDK (`2ic.site`)

[![License: MIT](https://img.shields.io/badge/License-MIT-ffe17c.svg)](./LICENSE)
[![Website](https://img.shields.io/badge/Website-2ic.site-171e19.svg)](https://2ic.site)
[![Docs](https://img.shields.io/badge/Docs-free.2ic.site-b7c6c2.svg)](https://free.2ic.site)

المكتبة الرسمية المجانية لمنصة **2IC** (`https://2ic.site`) لاختصار الروابط وتوليد صفحات الهبوط الاجتماعية برمجياً عبر JavaScript و TypeScript بالكامل من جهة العميل دون الحاجة إلى قواعد بيانات أو مفاتيح API أو اشتراكات.

---

## الروابط والخدمات الرسمية

- **المنصة الرئيسية:** https://2ic.site
- **استدعاء المكتبة (Script CDN):** https://js.2ic.site
- **نقطة الربط المباشر (API):** https://api.2ic.site
- **دليل الاستخدام والأكواد الجاهزة:** https://free.2ic.site
- **صفحة المطور والتواصل:** https://dev.2ic.site

---

## التثبيت والاستدعاء

### 1. عبر رابط JavaScript المباشر في HTML (`js.2ic.site`)

```html
<script src="https://js.2ic.site"></script>
<script>
  async function run() {
    const res = await TwoIC.shorten([
      { url: 'https://youtube.com/@it_125', label: 'YouTube' },
      { url: 'https://t.me/it_125', label: 'Telegram' }
    ]);

    console.log(res.shortUrl);  // https://2ic.site/u=...
    console.log(res.directUrl); // https://2ic.site/?u=...
  }
  run();
</script>
```

### 2. عبر ES Module (`2ic.mjs`)

```js
import TwoIC from 'https://js.2ic.site/2ic.mjs';

const result = await TwoIC.shorten('https://example.com');
console.log(result.shortUrl);
```

### 3. الاستدعاء عبر مسار `api.2ic.site`

يمكن استدعاء الواجهة مباشرة في المتصفح لتوليد رابط مختصر بصيغة JSON:

```text
https://api.2ic.site/?url=https://example.com
```

أو تحميل المكتبة ديناميكياً عبر JavaScript:

```js
const script = document.createElement('script');
script.src = 'https://api.2ic.site';
script.onload = async () => {
  const data = await window.TwoIC.shorten('https://example.com');
  console.log(data.shortUrl);
};
document.head.appendChild(script);
```

---

## توليد صفحة تواصل اجتماعي مخصصة (`createBioPage`)

```js
const bio = await TwoIC.createBioPage({
  displayName: 'علي حاتم كريم',
  handle: '@it_125',
  subtitle: 'مطور ويب',
  bio: 'جميع حساباتي الرسمية في مكان واحد.',
  verified: true,
  style: {
    bgColor: '#ffe17c',
    cardColor: '#ffffff',
    textColor: '#000000',
    btnBg: '#ffe17c',
    btnText: '#000000',
    pattern: 'dots',
    avatarShape: 'rounded',
    btnRadius: 'soft',
    btnLayout: 'list',
    shadowMode: 'hard',
    align: 'center',
    font: 'cairo'
  },
  links: [
    { label: 'تيليغرام', url: 'https://t.me/it_125' },
    { label: 'يوتيوب', url: 'https://www.youtube.com/@it_125' }
  ]
});

console.log(bio.shortUrl); // https://2ic.site/p=...
```

---

## إضافة إعلاناتك الخاصة على صفحة الهبوط (اختياري)

تدعم دالتا `TwoIC.shorten` و `TwoIC.createBioPage` تمرير كود إعلانك الخاص ليظهر لزوار الرابط المختصر:

```js
const monetized = await TwoIC.shorten('https://example.com', {
  scriptSrc: 'https://your-ad-network.com/script.js',
  smartlinkUrl: 'https://your-ad-network.com/smartlink',
  smartlinkTitle: 'عرض خاص لزوار الرابط'
});
```

---

## محتويات مجلد GitHub

| الملف | الوصف |
| :--- | :--- |
| `2ic.js` | المكتبة الأساسية للمتصفح و Node/CommonJS (`window.TwoIC`) |
| `2ic.mjs` | نسخة ES Module للاستيراد الحديث |
| `2ic.d.ts` | تعريفات الأنواع الكاملة للغة TypeScript |
| `package.json` | بيانات الحزمة الجاهزة للنشر |
| `README.md` | دليل التوثيق والاستخدام |
| `LICENSE` | نص رخصة الاستخدام المفتوحة (MIT) |
| `COPYRIGHT.md` | وثيقة حقوق الملكية الفكرية والعلامة التجارية |

---

## المطور والتواصل

- **الاسم:** علي حاتم كريم
- **اللقب:** ابن حتومة
- **تيليغرام:** [@it_125](https://t.me/it_125)
- **يوتيوب:** [@it_125](https://www.youtube.com/@it_125)
- **البريد الإلكتروني:** `ali@2ic.site`
- **صفحة المطور:** https://dev.2ic.site
