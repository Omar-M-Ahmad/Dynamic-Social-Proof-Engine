# Dynamic Social Proof Engine

منصة B2B SaaS لعرض مراجعات وشهادات مخصصة ديناميكياً حسب سياق الزائر (UTM، مسار الصفحة) — بواجهة ثنائية اللغة (عربي/إنجليزي، RTL/LTR كامل).

## آخر تحديث — وضع العرض التجريبي وصفحات الدليل والسياسة

- **لا توجد تجربة مجانية**: كل أزرار الـ CTA بصفحة الهبوط تفتح `/dashboard` — وهي الآن عرض تجريبي تفاعلي كامل ببيانات وهمية، بشريط تنويه ثابت أعلى اللوحة.
- **كل الأزرار حقيقية**: إضافة/حذف مراجعات (مع محاكاة تصنيف الـ AI: قيد التحليل ← منشورة)، فلاتر، إضافة/حذف نطاقات (مع تحقق)، إضافة/حذف قواعد عرض، تغيير/إلغاء/إعادة تفعيل الباقة، تعديل بيانات الحساب، إعادة تعيين البيانات. الحالة في `lib/demo/store.tsx` وتُحفظ في `localStorage` فقط (لا تُرسل لأي خادم).
- **صفحات جديدة**: `/guide` (دليل الاستخدام) و`/usage-policy` (سياسة الاستخدام: حقوق والتزامات الطرفين + شرح وضع العرض التجريبي).
- **إصلاح روابط**: روابط الـ Navbar/Footer صارت تعمل من أي صفحة (`/#pricing`)، و"Contact us" صار mailto حقيقي.
- **Clean Code**: مكوّنات مشتركة `components/ui/` (Button, Modal, ConfirmDialog, form-field, badges) بدل تكرار الأنماط، وتعريف واحد لألوان القطاعات، وحذف ملف البيانات الوهمية القديم.
- **الربط الحقيقي بقاعدة البيانات** (Supabase + Drizzle + API routes) جاهز في `lib/db` و`app/api` — يُفعَّل عند إضافة نظام تسجيل الدخول.

## آخر تحديث — إصلاحات وصفحة هبوط كاملة

- **إصلاح جذري لاختفاء الـ Sidebar في العربية**: السبب كان تعارض CSS specificity بين كلاس `rtl:` غير مقيّد بحجم شاشة وكلاس `lg:transform-none` — تم حل الجذر بتقييد كلاسات الإخفاء بـ `max-lg:` بدل الاعتماد على إلغاء الـ transform.
- **صفحة رئيسية جديدة بالكامل**: تحوّلت لصفحة هبوط تسويقية حقيقية (`components/marketing/`) — Hero، مشكلة/حل، خريطة "كيف تعمل" بـ4 خطوات، 6 مزايا، معاينة بصرية للـ Widget، أسعار (Starter/Growth)، أسئلة شائعة (Accordion بدون JS بـ`<details>`)، ودعوة نهائية + فوتر.
- **صفحات قانونية حقيقية**: `/privacy`، `/terms`، `/refund` — محتوى فعلي متوافق مع متطلبات Paddle (لا تُجمع بيانات تعريفية، الذكاء الاصطناعي يعالج نص المراجعة فقط، سياسة استرداد 14 يوم...).
- **مبدّل اللغة**: أُزيل نهائياً من كل صفحات لوحة التحكم، وأصبح موجوداً فقط في صفحة الهبوط (الـ Navbar) وصفحة الإعدادات، بتصميم Segmented Control أنضف.
- **حُذف التقويم** (`Apr 1 - Apr 30`) من رأس لوحة التحكم بالكامل.
- **إصلاح خطأ `INVALID_MESSAGE: UNCLOSED_TAG`**: أي `<head>` داخل نص مترجم لازم يتكتب كـ `'<head>'` (اقتباس مفرد) عشان next-intl يتعامل معاه كنص حرفي مش Tag. النصوص اللي بتتعرض عبر `t.raw()` (زي الأسئلة الشائعة) معفية من هذا القيد لأنها ما بتتفسرش بصيغة ICU أصلاً.

## صفحة الهبوط (Landing Page)

كل الأقسام مكوّنات منفصلة قابلة لإعادة الترتيب:
```
components/marketing/
  navbar.tsx           → Sticky، روابط تمرير للأقسام، مبدّل لغة، CTA
  hero.tsx             → العنوان الرئيسي + إحصائيات ثقة
  problem-solution.tsx → مقارنة "الطريقة القديمة" مقابل "طريقة سوشيال بروف AI"
  how-it-works.tsx     → خريطة مفاهيمية بـ4 خطوات متصلة بخط (تنعكس تلقائياً بالعربي)
  features.tsx         → 6 بطاقات مزايا
  product-preview.tsx  → معاينة بصرية بـCSS فقط (بدون صور خارجية) للـ Widget فوق موقع تجريبي
  pricing.tsx          → باقتا Starter/Growth
  faq.tsx              → أسئلة شائعة (native <details>، بدون state)
  final-cta.tsx
  footer.tsx
```
كل النصوص تحت مفتاح `landing` في `messages/en.json` و`messages/ar.json`.

## التنقل بين اللغات — أين يظهر الآن؟

مبدّل اللغة (`components/language-switcher.tsx`) موجود في مكانين فقط:
1. الـ Navbar في صفحة الهبوط (`/`)
2. قسم "اللغة" في صفحة `/dashboard/settings`

لا يظهر في أي مكان آخر داخل لوحة التحكم — قرار متعمد بناءً على طلبك.



```bash
pnpm install
cp .env.example .env.local   # ثم عبّي القيم الحقيقية
pnpm run dev
```

الموقع يعمل على `http://localhost:3000` وسيحوّلك تلقائياً إلى `/en` أو `/ar` حسب لغة المتصفح.

## قاعدة البيانات (Drizzle ORM)

المشروع يستخدم **Drizzle ORM** بدل الاستعلامات الخام — متوافق مع Supabase أو Neon مباشرة.

```bash
# 1) عبّي DATABASE_URL في .env.local بسلسلة اتصال Supabase/Neon
# 2) ولّد الـ migration (تم توليد أول واحدة بالفعل في drizzle/)
pnpm run db:generate

# 3) طبّق الـ migrations فعلياً على قاعدة بياناتك
pnpm run db:migrate

# أو، أثناء التطوير فقط: ادفع المخطط مباشرة بدون ملفات migration
pnpm run db:push

# متصفح مرئي لقاعدة البيانات
pnpm run db:studio
```

مخطط قاعدة البيانات بالكامل موجود في `lib/db/schema.ts` — هذا هو المصدر الوحيد للحقيقة (Single Source of Truth)، وأي تعديل عليه يتطلب `db:generate` من جديد.

## اللغتان والاتجاه (i18n)

مبني على `next-intl` مع توجيه `/en` و`/ar`:
- `middleware` (اسمه الآن `proxy.ts` حسب اصطلاح Next.js 16) يكتشف اللغة ويعيد التوجيه تلقائياً.
- `<html dir="rtl">` يُضبط تلقائياً لصفحات العربية، وكل التصميم مبني بخصائص CSS منطقية (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-e`, إلخ) بدل الفيزيائية (`ml`, `mr`...) — فينقلب التخطيط تلقائياً بدون أي كود شرطي.
- كود التضمين (`<script>`)، معرّف الـ Widget، والنطاقات تبقى دائماً `dir="ltr"` حتى داخل الصفحة العربية، لأنها محتوى تقني وليس نص عادي.
- الأرقام والتواريخ تُنسَّق حسب اللغة عبر `useFormatter` من next-intl (فواصل الآلاف، صيغة النسبة المئوية، صيغة التاريخ).
- مبدّل اللغة (`components/language-switcher.tsx`) يحافظ على المسار الحالي عند التبديل.
- كل النصوص في `messages/en.json` و`messages/ar.json`.

## الاستجابة (Responsive)

- القائمة الجانبية تتحول إلى Drawer قابل للسحب على الجوال (زر ☰ في شريط علوي)، وتظهر ثابتة على الشاشات الكبيرة (`lg:`).
- كل الجداول قابلة للتمرير الأفقي على الشاشات الضيقة بدل أن تنكسر.
- بطاقات الإحصائيات والشبكات تتكيف من عمود واحد على الجوال إلى عدة أعمدة على الشاشات الأكبر.

## الأيقونة (Favicon)

`app/icon.svg` (المتصفحات الحديثة)، `app/favicon.ico` (توافق قديم)، `app/apple-icon.png` (iOS) — الثلاثة تتبع اصطلاح ملفات Next.js التلقائي، لا حاجة لأي `<link>` يدوي.

## قبل التشغيل الفعلي

1. أنشئ قاعدة بيانات PostgreSQL (Supabase أو Neon)، وشغّل `pnpm run db:push` أو `db:migrate`.
2. عبّي `DATABASE_URL` في `.env.local`.
3. `SESSION_SECRET`: أي نص عشوائي طويل (`openssl rand -base64 32`).
4. `OPENAI_API_KEY`: مفتاح OpenAI لتصنيف المراجعات.
5. متغيرات Paddle: تُؤخذ من لوحة تحكم Paddle Billing بعد إنشاء الحساب.

## هيكل المشروع

```
app/
  [locale]/                    → كل الصفحات مضاعفة اللغة (en/ar)
    layout.tsx                 → يضبط lang/dir حسب اللغة
    page.tsx                   → الصفحة الرئيسية
    dashboard/
      layout.tsx                → Sidebar + Drawer للجوال
      page.tsx                  → لوحة التحكم الرئيسية
      reviews/                  → إدارة المراجعات
      widget-settings/          → النطاقات المسموحة + قواعد العرض
      analytics/                → التحليلات
      billing/                  → الفوترة والباقات
      settings/                 → إعدادات الحساب
  api/v1/widget/render/         → نقطة نهاية عرض الـ Widget (عامة، بدون جلسة)
  api/v1/reviews/                → إنشاء مراجعة جديدة (يتطلب جلسة Dashboard)
  api/webhooks/paddle/           → معالج Webhooks الخاص بالفوترة
  icon.svg / favicon.ico / apple-icon.png → أيقونات الموقع
proxy.ts                        → توجيه اللغة (next-intl)
i18n/                           → إعدادات next-intl (routing, navigation, request)
messages/                       → ملفات الترجمة en.json / ar.json
lib/
  db/schema.ts                  → مخطط Drizzle ORM (المصدر الوحيد للحقيقة)
  db/client.ts                  → عميل Drizzle المتصل بـ Postgres
  db/tenants.ts, reviews.ts      → طبقة الوصول للبيانات (Drizzle queries)
  middleware/cors.ts            → التحقق من CORS لكل مستأجر
  ai/tagging.ts                 → تصنيف المراجعات بالذكاء الاصطناعي (غير متزامن)
  auth/session.ts               → جلسات لوحة التحكم (JWT في كوكي httpOnly)
drizzle/                        → ملفات SQL migration المولّدة
public/widget-src/widget.js     → كود الـ Widget القابل للتضمين (Vanilla JS)
```

## ملاحظة مهمة

كل صفحات الـ Dashboard تعمل بروابط حقيقية وبيانات وهمية (`lib/mock-dashboard-data.ts`) لحين ربطها بالـ API الفعلي. لا يوجد بعد:
- شاشات تسجيل الدخول / إنشاء الحساب الفعلية (الجلسة موجودة بنيوياً في `lib/auth/session.ts` لكن بدون واجهة)
- دمج Paddle Checkout من جهة العميل
- Cron job لتشغيل `processPendingTaggingQueue`
