#!/bin/sh
# usage: sh check_rules.sh firestore_rules_pq.PUBLISH.txt
# Fails if the file still has a placeholder or lacks the real admin email (4 places).
f="${1:-firestore_rules_pq.PUBLISH.txt}"
if grep -n -E 'ADMIN_EMAIL_HERE|_HERE|YOUR_|CHANGE_ME|TODO' "$f"; then echo "FAIL: placeholder found in $f"; exit 1; fi
n=$(grep -c 'elkasaby1988@gmail.com' "$f")
[ "$n" -eq 4 ] || { echo "FAIL: expected 4 admin email lines, found $n"; exit 1; }
echo "OK: $f has no placeholders and 4 admin email lines"
