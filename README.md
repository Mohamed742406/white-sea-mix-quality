> **قواعد Firestore: الملف اللي يتنشر هو `firestore_rules_pq.PUBLISH.txt`** (فيه إيميل المدير الحقيقي). `firestore_rules_pq.txt` قالب فيه ADMIN_EMAIL_HERE ومينفعش يتنشر زي ما هو. قبل أي نشر شغّل `sh check_rules.sh firestore_rules_pq.PUBLISH.txt` ولازم يطلع OK.

# White Sea Mix, Plant Quality section

Pages: pq-*.html are the plant quality pages (open pq-home.html). The material tests, mix design (ACI 211, BS) and plant management pages (c*.html, d*.html, mix.html, bs.html, station.html, inward, deliveries, balance, waste, reports, stats, quality, lab.html) are part of the same system and share one side menu (assets/wsm-nav.js). Station forms SMC-PR-08-Fxx are in pq-mtests.html (assets/pq-forms.js).

## Setup
1. fbconfig.js: put your Firebase project values.
2. Publish firestore_rules_pq.PUBLISH.txt (the template firestore_rules_pq.txt still has ADMIN_EMAIL_HERE and must not be published as is). Run check_rules.sh first.
3. Firebase console, Authentication: enable Email/Password (and Google if wanted).
4. Create the first manager document in station_users (document id = the manager email in lowercase, fields: role="manager" (string), lab="wsm-main" (string), name (string), active=true (boolean)).
5. Firebase console, Authentication, Settings, Authorized domains: add the GitHub Pages domain (needed for Google sign-in).

Password accounts: after pressing activate, the person gets a verification email, taps the link, then signs in. The Firestore rules need a verified email.

## Accounts
Each person signs in with their own email and password. The manager adds the email, name and role in "المستخدمون والأدوار". The person opens the system, presses "تفعيل حسابي" and sets a password. An email that is not listed in station_users gets no access. Use "نسيت كلمة السر" to reset by email.

## Notes
- Form limits start from the paper forms and are editable per form.
- First visit of each page needs internet; after that pages open offline and writes queue until the connection returns.
- Forms from the paper pack, all built in the paper layout (light print, A4/A5, Arabic and English):
  - pq-prod.html: F16 daily production, F17 cube crushing follow-up, F20 production monitoring, F21 mix table, F23 work orders. Data comes from the distribution schedule, Mixes and Rates, Deliveries and Production, and the crushing results. Manager and quality only.
  - pq-f18.html: F18 trial mix; the client's Concrete Mix Design Technical Report is generated from the same record (collection pq_f18, needs the rule in firestore_rules_pq.txt).
  - pq-notice.html: concrete delivery notice (اخطار تسليم خرسانة) per truck, filled from the pour and truck, with a QR. Scanning the QR by the site technician opens the pour record, confirms arrival (if the truck left the plant and the role may do the arrival stage) and pre-fills the truck. Several technicians can scan the same truck: arrival is recorded once (first scan, never changed), every scan (name + time) is logged, and each technician adds his own slump/temperature/note under his name without overwriting the others; all appear in the pour record and the report.
  - pq-load.html: plant sheet figures per truck: actual, target and difference per material.
  - Handover of the ticket to the client or the neutral lab (name and time) is on the live truck board and shows in the pour report.
- Plant address and phone printed on the forms are set in settings (المواقع والمشاريع), not in code.

## Demo
Manager home page has a demo card. Load adds records with ids starting demo- (sites, one pour with trucks and cubes, complaints, material tests). Clear removes only those. Users, schedules, settings and real records are never touched.

## اكواد العينات (WSM)
- الكود: `WSM رقم-حرف سنة` مثال `WSM 1-A 2027`. الرقم بيزيد مع كل صبة، وبعد 100 الحرف يتغير (A, B, C...) والرقم يرجع 1. البادئة وطول الدفعة (100) في `assets/brand.js` (`PQ_CODE_PREFIX`, `PQ_CODE_BLOCK`).
- كود واحد لكل صبة، وكل الفنيين على نفس الصبة بيسجلوا عيناتهم تحت نفس الكود. كود العينة: `الكود · العمر d-حرف`، والمكعب: نفس الكود + رقم.
- جدول التوزيع بيولد الكود لما تتضاف الصبة المخططة، وزر «توليد اكواد اليوم» بيكمل اللي ناقص. فوق كل موقع نطاق اكواد اليوم.
- «سجل الاكواد» (pq-codes.html) لمدير الجودة: الكود مربوط بالموقع والمشروع والاستشاري والعنصر والخرسانة وتاريخ الصب والفنيين وعدد المكعبات. بحث وتصدير CSV وطباعة.
- توليد الكود محتاج انترنت. العداد بيبدأ من 1 كل سنة (سنة تاريخ الصب).
- اغلاق الصبة: الفني بيقفل شغله، والصبة بتتقفل لما كل الفنيين عليها يخلصوا (ومدير الجودة/المعمل يقدر يقفلها قبل كده). بعدها بتظهر «مغلقة - للمراجعة» لمدير الجودة والمعمل. إعادة الفتح: مدير الجودة والمعمل للمغلقة، ومدير المعمل بس للمعتمدة.

## اللغة
- الواجهة كلها عربي RTL افتراضيا، وزر واحد (English / عربي) بيحوّل كل الصفحات للانجليزي LTR. الاختيار محفوظ في مفتاح واحد `pq-lang` لكل الصفحات.
- الترجمة في `assets/pq-i18n.js` (قاموس مبني من ~1170 جملة)، وصفحات الاختبارات القديمة لها قاموسها الخاص `assets/i18n-ecp.js` والاتنين شغالين مع بعض.
- مش بيتترجم: اللي المستخدم بيكتبه (اسماء، ملاحظات، مواقع، عملاء، لوحات سيارات، وصف عناصر) وأي نص مخزن في Firestore بحرية (الاشعارات القديمة المخزنة بصيغة غير معروفة). تقرير الصبة pq-report.html انجليزي بتصميمه (تقرير للعميل).
- الأرقام انجليزية دايما.

## صفحة واحدة لكل وظيفة
المواقع + سجل العملاء، المستخدمين + المزامنة، العينات + مكعبات المحطة، تسجيل الصبة + ورقة الفني: كل زوج صفحة واحدة بتبويبين (assets/wsm-tabs.js). بيانات كل جزء محفوظة زي ما هي. ملفات clients/sync/stcubes/tech.html بتفتح جوه التبويب (embed=1) ومتتفتحش من القايمة لوحدها.
