#!/bin/sh
# فحص قواعد Firestore قبل النشر.
# usage: sh check_rules.sh firestore_rules_pq.PUBLISH.txt
# بيتأكد من: عدم وجود placeholders، وجود بريد الأدمن 4 مرات، ووجود الضمانات الأمنية الأساسية
# (الملف القديم كان بيتأكد من الشكل بس، فقاعدة ضعيفة كانت بتعدي).
f="${1:-firestore_rules_pq.PUBLISH.txt}"
fail=0
need() { grep -q -- "$2" "$f" || { echo "FAIL: missing $1"; fail=1; }; }
forbid() { grep -q -- "$2" "$f" && { echo "FAIL: found $1"; fail=1; }; }

if grep -n -E 'ADMIN_EMAIL_HERE|_HERE|YOUR_|CHANGE_ME|TODO' "$f"; then echo "FAIL: placeholder found in $f"; fail=1; fi
n=$(grep -c 'elkasaby1988@gmail.com' "$f")
[ "$n" -eq 4 ] || { echo "FAIL: expected 4 admin email lines, found $n"; fail=1; }

# الحساب الموقوف
need "stActive helper" "function stActive()"
need "stMember uses stActive" "function stMember(lab) { return stActive()"
need "users: list requires stActive" "allow list: if stActive() && resource.data.lab"
# منع رفع الصلاحية ومنع تعديل النفس
need "users: profileOnly" "function profileOnly()"
need "users: notSelf" "function notSelf()"
forbid "users: old self-service update" "allow update: if stSigned() && exists(stUser()) && isMQ()"
# علامة المسح
need "meta: wipe guard" "request.resource.data.get('wipe', '') == resource.data.get('wipe', '')"
# القراءة العامة للصبّات اتشالت
# الصبات ما بقتش مقروءة للعامة
if awk '/match \/station_labs\/\{lab\}\/pq_pours\/\{pid\}/{f=1} f&&/allow get: if true;/{bad=1} END{exit !bad}' "$f"; then
  echo "FAIL: pours: public get"; fail=1
fi
need "published read model" "match /pq_pub/{id}"
# توقيعات المحطة وقواعد ناقصة
need "lab signatures rule" "match /station_labs/{lab}/pq_sigs/{email}"
need "adm products rule" "pq_adm_products"

[ "$fail" -eq 0 ] && echo "OK: $f — no placeholders, 4 admin lines, security guards present"
exit $fail
