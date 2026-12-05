# White Sea Mix, Plant Quality section

Pages: pq-*.html (open pq-home.html). Station forms SMC-PR-08-Fxx are in pq-mtests.html (assets/pq-forms.js).

## Setup
1. fbconfig.js: put your Firebase project values.
2. firestore_rules_pq.txt: replace ADMIN_EMAIL_HERE with the first manager email, publish the rules.
3. Firebase console, Authentication: enable Email/Password (and Google if wanted).
4. Create the first manager document in station_users (document id = the manager email in lowercase, fields: role="manager" (string), lab="wsm-test" (string), name (string), active=true (boolean)).
5. Firebase console, Authentication, Settings, Authorized domains: add the GitHub Pages domain (needed for Google sign-in).

Password accounts: after pressing activate, the person gets a verification email, taps the link, then signs in. The Firestore rules need a verified email.

## Accounts
Each person signs in with their own email and password. The manager adds the email, name and role in "المستخدمون والأدوار". The person opens the system, presses "تفعيل حسابي" and sets a password. An email that is not listed in station_users gets no access. Use "نسيت كلمة السر" to reset by email.

## Notes
- Form limits start from the paper forms and are editable per form.
- First visit of each page needs internet; after that pages open offline and writes queue until the connection returns.
- Forms F16, F17, F18, F20, F21, F23 are not built.

## Demo
Manager home page has a demo card. Load adds records with ids starting demo- (sites, one pour with trucks and cubes, complaints, material tests). Clear removes only those. Users, schedules, settings and real records are never touched.

## اكواد العينات (WSM)
- الكود: `WSM رقم-حرف سنة` مثال `WSM 1-A 2027`. الرقم بيزيد مع كل صبة، وبعد 100 الحرف يتغير (A, B, C...) والرقم يرجع 1. البادئة وطول الدفعة (100) في `assets/brand.js` (`PQ_CODE_PREFIX`, `PQ_CODE_BLOCK`).
- كود واحد لكل صبة، وكل الفنيين على نفس الصبة بيسجلوا عيناتهم تحت نفس الكود. كود العينة: `الكود · العمر d-حرف`، والمكعب: نفس الكود + رقم.
- جدول التوزيع بيولد الكود لما تتضاف الصبة المخططة، وزر «توليد اكواد اليوم» بيكمل اللي ناقص. فوق كل موقع نطاق اكواد اليوم.
- «سجل الاكواد» (pq-codes.html) لمدير الجودة: الكود مربوط بالموقع والمشروع والاستشاري والعنصر والخرسانة وتاريخ الصب والفنيين وعدد المكعبات. بحث وتصدير CSV وطباعة.
- توليد الكود محتاج انترنت. العداد بيبدأ من 1 كل سنة (سنة تاريخ الصب).
- اغلاق الصبة: الفني بيقفل شغله، والصبة بتتقفل لما كل الفنيين عليها يخلصوا (ومدير الجودة/المعمل يقدر يقفلها قبل كده). بعدها بتظهر «مغلقة - للمراجعة» لمدير الجودة والمعمل. إعادة الفتح: مدير الجودة والمعمل للمغلقة، ومدير المعمل بس للمعتمدة.
