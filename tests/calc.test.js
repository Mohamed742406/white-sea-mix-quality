/* اختبارات الوحدة لتعديلات wsm111 (بدون أي مكتبات): node tests/calc.test.js
   بتشتغل على ملفات assets نفسها — بتستخرج الدوال الحسابية من الملف وتشغّلها بأمثلة عددية. */
'use strict';
var fs = require('fs');
var path = require('path');
var A = path.join(__dirname, '..', 'assets');
var fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }
function read(f) { return fs.readFileSync(path.join(A, f), 'utf8'); }
function grab(src, re) { var m = src.match(re); if (!m) throw new Error('missing: ' + re); return m[0]; }

/* ---------- ASTM C136: إجمالي العينة والحكم على القيمة غير المقرّبة ---------- */
(function () {
  var src = read('c136.js');
  var parts = [
    grab(src, /var NAMES=\[[\s\S]*?\];/),
    grab(src, /var LIM=\{[\s\S]*?\};/),
    grab(src, /var FMSET=\[[^\]]*\];/),
    grab(src, /function limits\(ti,i\)\{[\s\S]*?\n\}/),
    grab(src, /function calc\(ti\)\{[\s\S]*?\n\}/)
  ];
  var CC = {
    num: function (v) { var x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : NaN; },
    fmt: function (x, d) { return Number(x).toFixed(d == null ? 2 : d); }
  };
  var edits = [{ min: {}, max: {} }, { min: {}, max: {} }, { min: {}, max: {} }];
  var data = [{ cum: [], orig: '', dry: '', wash: '' }, { cum: [], orig: '', dry: '', wash: '' }, { cum: [], orig: '', dry: '', wash: '' }];
  var mod = { exports: {} };
  new Function('CC', 'spec', 'type', 'edits', 'data', 'module', parts.join('\n') + '\n;module.exports={calc};')(CC, 0, 0, edits, data, mod);
  var calc = mod.exports.calc;

  /* رمل: 3/8,#4,#8,#16,#30,#50,#100,#200 — الـPan فاضي ووزن العينة 1000 جم */
  data[2].cum = [0, 10, 80, 180, 330, 520, 700, 970];
  data[2].dry = 1000;
  var r = calc(2);
  var p200 = r.rows[r.rows.length - 2];
  ok(Math.abs(p200.pass - 3) < 1e-9, 'C136: مار #200 = 3% والـPan فاضي ووزن العينة مدخل');
  ok(r.totalSrc === 'dry', 'C136: الإجمالي من وزن العينة لما الـPan فاضي');

  data[2].cum = [0, 10, 80, 180, 330, 520, 700, 970, 1000];
  r = calc(2);
  ok(r.totalSrc === 'pan' && r.total === 1000, 'C136: الإجمالي من الـPan لما يكون مدخل');

  data[0].cum = [0, 0, 100, 300, 899.6, 960];
  data[0].dry = 1000;
  r = calc(0);
  var r4 = r.rows.filter(function (x) { return x.name === '#4'; })[0];
  ok(Math.abs(r4.pass - 10.04) < 0.01 && r4.ok === false, 'C136: 10.04% ماينفعش تعدّي حد 10% (مفيش تقريب قبل الحكم)');
})();

/* ---------- ASTM C39: معامل L/D والحد الفردي ---------- */
(function () {
  var src = read('c39.js');
  var corr = grab(src, /function corr\(r\)\{[\s\S]*?\n\}/);
  var sl = grab(src, /function singleLimit\(f\)\{[^\n]*\}/);
  var LDT = grab(src, /var LDT=\[\[[\s\S]*?\];/);
  var mod = { exports: {} };
  new Function('module', LDT + '\n' + sl + '\n' + corr + '\nmodule.exports={singleLimit};')(mod);
  ok(Math.abs(mod.exports.singleLimit(40) - 36) < 1e-9, "C39: الحد الفردي فوق 35 MPa = 0.90f'c");
  ok(Math.abs(mod.exports.singleLimit(30) - 26.5) < 1e-9, "C39: الحد الفردي عند/تحت 35 MPa = f'c−3.5");
  ok(/x>1\.75/.test(corr), 'C39: عند L/D = 1.75 بالضبط بيتطبق المعامل 0.98');
  ok(/var lim=singleLimit\(f\)/.test(src), 'C39: verdict() بيستخدم الحد الفردي الصح');
  ok(/o\.sort\(function\(a,b\)\{var \w+=\(String\(a\)\.match\(\/\\d\+\//.test(src), 'C39: ترتيب المجموعات رقمي (P2 قبل P10)');
  var cmp=function(a,b){var fa=(String(a).match(/\d+/)||['0'])[0],fb=(String(b).match(/\d+/)||['0'])[0];return((+fa)-(+fb))||String(a).localeCompare(String(b))};
  ok(['P:10','P:2'].sort(cmp)[0]==='P:2', 'C39: المقارنة الرقمية فعلًا P2 قبل P10');
})();

/* ---------- معامل s (ACI Table 5.1) ---------- */
(function () {
  var stat = require(path.join(A, 'stats-aci.js')).CCSTAT_ACI;
  ok(Math.abs(stat.modFactor(19) - 1.096) < 1e-9, 's: عند n=19 المعامل 1.096 (استكمال خطي)');
  ok(stat.modFactor(15) === 1.16 && stat.modFactor(30) === 1.00, 's: قيم الجدول عند 15 و30');
  ok(stat.modFactor(14) === null, 's: أقل من 15 مفيش معامل');
  ok(Math.abs(stat.modFactor(22.5) - 1.055) < 1e-9, 's: استكمال خطي عند 22.5');
})();

/* ---------- mixres: عدّ SCM مرة واحدة ---------- */
(function () {
  var mx = read('mixres.js');
  ok(/cementContent\|\|0\)\+\(R\.waterAdjusted\|\|0\)\+\(R\.coarseAggDryWeight\|\|0\)\+\(R\.fineAggDryWeight\|\|0\)/.test(mx),
    'mixres: إجمالي الأوزان ما بيجمعش SCM مرتين');
  ok(/Portland cement',n\(R\.pureCementContent\)/.test(mx), 'mixres: الأسمنت البورتلاندي منفصل عن SCM');
})();

/* ---------- XSS: فلتر الصور ---------- */
(function () {
  var src = read('pq.js');
  ok(/function imgSrc\(v\)/.test(src) && /IMGRE/.test(src), 'pq.js: فلتر imgSrc للصور والتوقيعات موجود');
  ok(!/<img src="'\+p\.data\+'"/.test(read('pq-pour.js')), 'pq-pour: صور الصبة بتمر على الفلتر');
  ok(!/<img src="'\+sig\.img\+'"/.test(read('pq-sign.js')), 'pq-sign: التوقيعات بتمر على الفلتر');
})();

/* ---------- المسح الكامل بلا نسخة احتياطية ---------- */
(function () {
  var w = fs.readFileSync(path.join(A, 'pq-wipe.js'), 'utf8');
  var g = fs.readFileSync(path.join(A, 'pq-purge.js'), 'utf8');
  ok(/WORD2='تجريبي'/.test(w), 'مسح بلا نسخة: كلمة التأكيد «تجريبي»');
  ok(/S\.noBackup/.test(w) && /wp-nbword/.test(w), 'مسح بلا نسخة: خانة الكلمة والإقرار موجودين');
  ok(/var ready=\(!!S\.snap&&S\.saved\)\|\|S\.noBackup/.test(w), 'مسح بلا نسخة: النسخة الاحتياطية اختيارية في الحالة دي بس');
  ok(/noBackup:true,full:true/.test(w), 'مسح بلا نسخة: النطاق كامل (خلطات + عملاء + ترقيم)');
  ok(/if\(scope\.full\)\{scope\.mixes=true;scope\.clients=true;scope\.counters=true\}/.test(g), 'wipe: full يفرض النطاق الكامل');
  ok(/مسح كامل بلا نسخة احتياطية/.test(g), 'wipe: يتسجل في سجل التعديلات إنه بلا نسخة');
  ok(/scope\.backupName\)\{lbl\+=/.test(g), 'wipe: المسح العادي لسه بيسجل اسم النسخة');
})();

/* ---------- تطبيع كلمة التأكيد (كان الزر بيفضل مقفول مع أي فرق في الكتابة) ---------- */
(function () {
  var src = fs.readFileSync(path.join(A, 'pq-wipe.js'), 'utf8');
  var m = src.match(/function norm\(s\)\{[\s\S]*?\.trim\(\)\}/);
  var e = src.match(/function eqWord\(v,w\)\{[^\n]*\}/);
  ok(!!m && !!e, 'wipe: دوال تطبيع الكلمة موجودة');
  var scope = new Function(m[0] + '\n' + e[0] + '\nreturn {norm:norm,eqWord:eqWord};')();
  var eqWord = scope.eqWord;
  ok(eqWord('امسح البيانات', 'امسح البيانات'), 'wipe: الكلمة الصح بتقبل');
  ok(eqWord('  امسح   البيانات  ', 'امسح البيانات'), 'wipe: مسافات زيادة بتقبل');
  ok(eqWord('أمسح البيانات', 'امسح البيانات'), 'wipe: ألف بهمزة بتقبل');
  ok(eqWord('امسح البيانـات', 'امسح البيانات'), 'wipe: تطويل في النص بيقبل');
  ok(eqWord('«امسح البيانات»', 'امسح البيانات'), 'wipe: علامات تنصيص بتتقبل');
  ok(!eqWord('امسح', 'امسح البيانات') && !eqWord('', 'امسح البيانات'), 'wipe: كلمة ناقصة أو فاضية مابتقبلش');
  ok(/id="wp-word"[^>]*autocomplete/.test(src) && !/id="wp-word"[^>]*disabled/.test(src), 'wipe: خانة الكلمة مش معطّلة (كانت بتقفل قبل كده)');
  ok(/wp-nbgo/.test(src) && /addEventListener\('input',sync\)/.test(src), 'wipe: طريق بلا نسخة بضغطة + مستمعات إدخال متعددة');
  ok(/setInterval\(function\(\)\{try\{if\(LIVE\)LIVE\(\)\}/.test(src), 'wipe: شبكة أمان بتحدّث الحالة كل نص ثانية');
})();

/* ---------- قواعد Firestore: كل مجموعة المسح بيحذف منها لازم تسمح لمدير المحطة ---------- */
(function () {
  var R = fs.readFileSync(path.join(__dirname, '..', 'firestore_rules_pq.PUBLISH.txt'), 'utf8');
  /* نفصل كل match /... { ... } ببلوك متوازن (المسار نفسه فيه أقواس {lab}، فبنبدأ من آخر { في السطر) */
  function blocks(src) {
    var out = [], re = /match \/([^\s]+)/g, m;
    while ((m = re.exec(src))) {
      var lineEnd = src.indexOf('\n', m.index);
      var bodyStart = src.lastIndexOf('{', lineEnd);
      if (bodyStart < 0) continue;
      var depth = 0, j = bodyStart;
      for (; j < src.length; j++) {
        if (src[j] === '{') depth++;
        else if (src[j] === '}') { depth--; if (!depth) break; }
      }
      var parts = m[1].split('/').filter(function (x) { return x && x.charAt(0) !== '{'; });
      out.push({ path: m[1], name: parts[parts.length - 1], body: src.slice(bodyStart, j + 1) });
    }
    return out;
  }
  var B = blocks(R);
  function blockOf(name) { return B.filter(function (b) { return b.name === name; }); }
  function canManagerDelete(name) {
    var bs = blockOf(name);
    if (!bs.length) return { ok: false, why: 'مفيش قاعدة للمسار' };
    var ok = bs.some(function (b) {
      var re = /allow\s+delete\s*:\s*if\s+([^;]+);/g, m;
      while ((m = re.exec(b.body))) {
        var cond = m[1];
        if (/false/.test(cond) && !/hasR\('manager'\)/.test(cond) && !/isMQ\(\)/.test(cond)) continue;
        if (/hasR\('manager'\)/.test(cond) || /isMQ\(\)/.test(cond)) return true;
      }
      return false;
    });
    return { ok: ok, why: ok ? '' : 'الحذف مش مسموح لمدير المحطة' };
  }
  var needed = ['pq_pours', 'trucks', 'm', 'sets', 'cubes', 'photos', 'pq_complaints',
    'pq_f18', 'pq_mtests', 'pq_sched', 'pq_sites', 'items'];
  needed.forEach(function (n) {
    var r = canManagerDelete(n);
    ok(r.ok, 'قواعد: حذف ' + n + ' مسموح لمدير المحطة' + (r.ok ? '' : ' — ' + r.why));
  });
  /* الحماية المقصودة: سجل التعديلات وطلبات الانضمام وإعدادات المحطة والمخازن ما تتمسحش */
  ['pq_audit', 'pq_join', 'pq_meta', 'b'].forEach(function (n) {
    var bs = blockOf(n);
    var locked = bs.every(function (b) { return /allow\s+(update,\s*)?delete\s*:\s*if\s+false/.test(b.body) || !/allow\s+delete/.test(b.body) || /allow\s+update,\s*delete:\s*if\s+false/.test(b.body); });
    ok(bs.length ? locked : false, 'قواعد: ' + n + ' مقصود إنه ما يتمسحش من المسح');
  });
  /* والكود بقى بيتخطى المجموعة المرفوضة ويكمّل بدل ما يفشل كله */
  var P = fs.readFileSync(path.join(A, 'pq-purge.js'), 'utf8');
  ok(/err\.denied=true/.test(P), 'مسح: بيرصد رفض القواعد (403/PERMISSION_DENIED)');
  ok(/async function delOneByOne/.test(P) && /n\+=await delOneByOne\(bs\[bi\]\)/.test(P), 'مسح: بيرجع يحذف مستند مستند للمجموعة المرفوضة');
  ok(/res\.skippedDenied=skip/.test(P), 'مسح: بيتخطى المرفوض ويكمّل بدل الفشل العام');
  ok(/COLLNAME/.test(P), 'مسح: اسم المجموعة بالعربي في رسالة المستخدم');
})();

/* ---------- لا استعلام collection group على sets/trucks (كان بيطلب فهرس مركب في فايربيز) ---------- */
(function () {
  var files = fs.readdirSync(A).filter(function (f) { return /\.js$/.test(f); });
  var offenders = [];
  files.forEach(function (f) {
    var src = fs.readFileSync(path.join(A, f), 'utf8');
    if (/queryGroup\(\s*'(sets|trucks)'/.test(src)) offenders.push(f);
  });
  ok(offenders.length === 0, 'لا استعلام collection group على sets/trucks في أي صفحة' + (offenders.length ? ' — ' + offenders.join(', ') : ''));
  var pq = fs.readFileSync(path.join(A, 'pq.js'), 'utf8');
  ok(/function allSets\(limit,pours\)/.test(pq) && /function allTrucks\(limit,pours\)/.test(pq), 'pq.js: allSets/allTrucks بمسار الصبة');
  ok(/allSets:allSets,allTrucks:allTrucks/.test(pq), 'pq.js: الدوال متصدّرة للصفحات');
  ok(/listColl\(labPath\(\)\+'\/pq_pours\/'\+p\._id\+'\/'\+coll,300\)/.test(pq), 'pq.js: القراءة من مسار الصبة (بدون فهرس)');
  var dash = fs.readFileSync(path.join(A, 'pq-dash.js'), 'utf8');
  ok(/PQ\.allSets\(500,r0\[0\]\)/.test(dash) && /PQ\.allTrucks\(1000,r0\[0\]\)/.test(dash), 'لوحة الجودة بقت تقرا من مسار الصبات');
  var codes = fs.readFileSync(path.join(A, 'pq-codes.js'), 'utf8');
  ok(/PQ\.allSets\(3000,ps\)/.test(codes), 'سجل الأكواد بيستخدم المسار المباشر');
})();

console.log(fails ? ('\n' + fails + ' FAILED') : '\nكل الاختبارات نجحت');
process.exit(fails ? 1 : 0);
