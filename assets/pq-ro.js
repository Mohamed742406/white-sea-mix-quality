/* وضع الاطلاع فقط (مدير الجودة) — الإنتاج والمخزن
   طلب مهندس المحطة واعتماد محمد: مدير الجودة يشوف الأرصدة وحركة الخامات وبرنامج الصب
   من غير ما يعدّل أي بند.
   الحماية على مستويين:
   1) الواجهة: زراير الإضافة/التعديل/الحذف/الحفظ بتختفي، والخانات بتبقى للعرض بس.
   2) الكود: PQ.createDoc/patchDoc/delDoc/commit وCCSt.save بيرفضوا الكتابة أصلًا،
      ومزامنة السحابة (sync.js) مابقتش تقبل من مدير الجودة أي دفع لبيانات الإنتاج والتسليمات.
   يعني لو زرار فات من غير ما يتخفي، الحفظ نفسه بيترفض. */
(function () {
  if (window.PQRO) return;

  /* الصفحات اللي بقت اطلاع فقط لمدير الجودة: قائمة الإنتاج (برنامج الصب والتسليمات) والمخزن */
  var PAGES = { 'pq-sched.html': 1, 'deliveries.html': 1, 'inward.html': 1, 'balance.html': 1, 'waste.html': 1 };

  /* زراير الكتابة في كل صفحة (بالـid أو بالـdata attribute) */
  var HIDE = {
    'pq-sched.html': ['#pq-copy', '#pq-gen', '#pq-addplan', '#pq-imp', '#pf-ok',
      '[data-okj]', '[data-noj]', '[data-assign]', '[data-edit]', '[data-del]', '[data-join]', '[data-rm]', '[data-add]'],
    'deliveries.html': ['#add-d', '#add-p', '#add-f', '#p-refresh', '#tb-reset', '#tb-ex', '#tb-imp', '#tb-file',
      '[data-del]', '[data-delf]', '[data-delp]', '[data-edit]'],
    'inward.html': ['#add-r', '#add-f', '#tb-reset', '#tb-ex', '#tb-imp', '#tb-file', '[data-del]', '[data-delf]', '[data-edit]'],
    'balance.html': ['#add-a', '#tb-reset', '#tb-ex', '#tb-imp', '#tb-file', '[data-del]', '[data-edit]'],
    'waste.html': ['#add-w', '#tb-reset', '#tb-ex', '#tb-imp', '#tb-file', '[data-del]', '[data-dens]', '[data-edit]']
  };

  /* أي زرار نصه فيه كلمة من دول بيتخفي كمان (شبكة أمان لو اتضاف زرار جديد) */
  var WORDS = ['إضافة', 'اضافة', 'تعديل', 'حذف', 'حفظ', 'إزالة', 'ازالة', 'توليد', 'استيراد',
    'قبول', 'رفض', 'انضمام', 'تسوية', 'ترحيل', 'تصفير', 'اعتماد', 'هالك', 'شحنة', 'تسليم'];

  /* خانات مسموح تفضل شغالة: البحث والتصفية والتواريخ (مش بيانات) */
  function keepField(el) {
    if (!el) return false;
    var id = (el.id || '').toLowerCase(), t = (el.type || '').toLowerCase();
    if (t === 'date' || t === 'search' || t === 'file') return true;
    if (/^f-/.test(id)) return true;
    if (/date|search|filter|find/.test(id)) return true;
    return false;
  }

  function page() { try { return (location.pathname.split('/').pop() || 'index.html').toLowerCase() } catch (e) { return '' } }

  function roleList() {
    var rs = [];
    try { if (window.PQ && PQ.roles) rs = PQ.roles() || [] } catch (e) { }
    if (rs.length) return rs;
    try {
      var em = ((JSON.parse(CCk.g('cc_fb_auth') || '{}') || {}).e || '').toLowerCase();
      var c = JSON.parse((window.CCk ? CCk.g('cc-pq-cache:me:' + em) : null) || 'null');
      var m = c && c.v ? c.v : null;
      if (m) rs = [m.role].concat(Array.isArray(m.xroles) ? m.xroles : []).filter(Boolean);
    } catch (e) { }
    return rs;
  }

  /* هل الدور عنده مفتاح «تعديل الإنتاج والمخزن»؟ (بيتظبط من شاشة الصلاحيات) */
  function canEdit() {
    var rs = roleList();
    if (!rs.length) return true;
    try { if (window.RP && RP.edit) return !!RP.edit({ role: rs[0], xroles: rs.slice(1) }) } catch (e) { }
    return rs.indexOf('quality') < 0;
  }
  /* صفحات تبقى عرض فقط لدور معيّن حتى لو مفتاح «تعديل الإنتاج والمخزن» مفتوح له.
     أمين المخزن: الرصيد والتنبيهات عرض فقط — بيضيف ويعدل الوارد بس. */
  var FORCE_RO = { 'balance.html': ['storekeeper'] };
  function forceRO() {
    var rs = roleList(); if (!rs.length) return false;
    if (rs.indexOf('manager') >= 0 || rs.indexOf('quality') >= 0) return false;
    var f = FORCE_RO[page()]; if (!f) return false;
    return rs.some(function (r) { return f.indexOf(r) >= 0 });
  }
  /* أمين المخزن: يضيف ويعدل الوارد، والحذف ممنوع (زراير الحذف تختفي والكود يرفض) */
  var NO_DEL = { 'inward.html': ['storekeeper'] };
  function noDel() {
    var rs = roleList(); if (!rs.length) return false;
    if (rs.indexOf('manager') >= 0 || rs.indexOf('quality') >= 0) return false;
    var f = NO_DEL[page()]; if (!f) return false;
    return rs.some(function (r) { return f.indexOf(r) >= 0 });
  }
  /* اطلاع فقط = صفحة من الخمسة + مفيش مفتاح تعديل (أو دور مقفول على الصفحة دي) */
  function on() {
    if (!PAGES[page()]) return false;
    return forceRO() || !canEdit();
  }

  var MSG = 'وضع الاطلاع فقط — مدير الجودة يشوف الإنتاج والمخزن من غير تعديل أي بيانات.';
  var MSG_NODEL = 'الدور ده مايسمحش بالحذف — تقدر تضيف وتعدل سجلات الوارد، والحذف لمدير المحطة أو مدير الجودة.';

  function deny() {
    try {
      var b = document.getElementById('pq-ro-toast');
      if (!b) {
        b = document.createElement('div');
        b.id = 'pq-ro-toast';
        b.textContent = noDel() ? MSG_NODEL : MSG;
        b.setAttribute('style', 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#7a2e28;color:#fff;' +
          'padding:10px 16px;border-radius:10px;font:700 13px Cairo,Tahoma,sans-serif;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.25)');
        document.body.appendChild(b);
      }
      b.style.display = 'block';
      clearTimeout(deny._t);
      deny._t = setTimeout(function () { if (b) b.style.display = 'none' }, 3200);
    } catch (e) { }
    return false;
  }

  function css() {
    if (document.getElementById('pq-ro-css')) return;
    var s = document.createElement('style');
    s.id = 'pq-ro-css';
    s.textContent = [
      'html.pq-ro [data-pqro-hidden]{display:none!important}',
      'html.pq-ro .pq-ro-bar{background:#eef3fa;border:1px solid #cdd9ea;color:#1e3a5f;border-radius:10px;',
      'padding:8px 12px;margin:0 0 10px;font:700 12.5px Cairo,Tahoma,sans-serif;display:flex;gap:8px;align-items:center}',
      'html.pq-ro .pq-ro-bar .eye{font-size:15px}',
      'html.pq-ro input[data-pqro-lock],html.pq-ro textarea[data-pqro-lock]{background:#f1f4f8!important;color:#5b6b84!important;cursor:not-allowed}',
      'html.pq-ro select[data-pqro-lock]{background:#f1f4f8!important;color:#5b6b84!important;pointer-events:none}',
      'html.pq-ro [contenteditable="true"]{pointer-events:none;background:#f1f4f8!important}',
      '@media print{html.pq-ro .pq-ro-bar{display:none!important}}'
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  function bar() {
    if (document.querySelector('.pq-ro-bar')) return;
    var host = document.querySelector('main') || document.getElementById('pq-root') || document.getElementById('root') || document.body;
    if (!host) return;
    var d = document.createElement('div');
    d.className = 'pq-ro-bar';
    d.innerHTML = '<span class="eye">👁</span><span>' + MSG + '</span>';
    host.insertBefore(d, host.firstChild);
  }

  function hide(el) {
    if (!el || el.getAttribute('data-pqro-hidden')) return;
    el.setAttribute('data-pqro-hidden', '1');
    el.style.display = 'none';
    /* زرار مخفي بالشكل بس يفضل مقفول كمان لو حد وصله بالكيبورد */
    if (el.tagName === 'BUTTON') { el.disabled = true; el.setAttribute('aria-hidden', 'true'); }
  }

  function lock(el) {
    if (!el || el.getAttribute('data-pqro-lock')) return;
    el.setAttribute('data-pqro-lock', '1');
    if (el.tagName === 'SELECT') { el.disabled = true; return; }
    try { el.readOnly = true } catch (e) { }
    el.setAttribute('aria-readonly', 'true');
    /* الخانات اللي بتتبني بالكود بترجع قابلة للكتابة لو الصفحة أعادت الرسم — بنعيد القفل في sweep */
  }

  function sweep() {
    if (!on()) return;
    var list = (HIDE[page()] || []).join(',');
    if (list) {
      try { [].forEach.call(document.querySelectorAll(list), hide) } catch (e) { }
    }
    /* شبكة أمان: أي زرار نصه فيه كلمة كتابة */
    try {
      [].forEach.call(document.querySelectorAll('button, a.btn, .pq-btn'), function (b) {
        var t = (b.textContent || '').trim();
        if (!t) return;
        for (var i = 0; i < WORDS.length; i++) { if (t.indexOf(WORDS[i]) >= 0) { hide(b); return } }
      });
    } catch (e) { }
    /* الخانات للعرض بس */
    try {
      [].forEach.call(document.querySelectorAll('input, textarea, select'), function (el) {
        if (keepField(el)) return;
        lock(el);
      });
    } catch (e) { }
    try { [].forEach.call(document.querySelectorAll('[contenteditable="true"]'), function (el) { el.setAttribute('contenteditable', 'false') }) } catch (e) { }
    bar();
  }

  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(sweep, 60); }

  /* رجوع الوضع العادي: لو الصلاحية اتفكت (أو اتفتحت من شاشة الصلاحيات) نرجّع كل حاجة زي ما كانت */
  function unHide() {
    try {
      [].forEach.call(document.querySelectorAll('[data-pqro-hidden]'), function (el) {
        el.removeAttribute('data-pqro-hidden'); el.style.display = '';
        try { el.disabled = false } catch (e) { }
        el.removeAttribute('aria-hidden');
      });
      [].forEach.call(document.querySelectorAll('[data-pqro-lock]'), function (el) {
        el.removeAttribute('data-pqro-lock');
        try { el.readOnly = false } catch (e) { }
        if (el.tagName === 'SELECT') { try { el.disabled = false } catch (e) { } }
        el.removeAttribute('aria-readonly');
      });
      var b = document.querySelector('.pq-ro-bar'); if (b && b.parentNode) b.parentNode.removeChild(b);
      document.documentElement.classList.remove('pq-ro');
    } catch (e) { }
  }

  /* منع الحذف بس: زراير الحذف والتصفير والاستيراد تختفي، والإضافة والتعديل شغالين */
  var ND_HIDE = { 'inward.html': ['[data-del]', '[data-delf]', '#add-f', '#tb-reset', '#tb-imp', '#tb-file'] };
  function sweepNoDel() {
    if (!noDel()) return;
    try { [].forEach.call(document.querySelectorAll((ND_HIDE[page()] || []).join(',')), hide) } catch (e) { }
    try {
      [].forEach.call(document.querySelectorAll('button, a.btn'), function (b) {
        var t = (b.textContent || '').trim(); if (!t) return;
        if (/حذف|تصفير|استيراد/.test(t)) hide(b);
      });
    } catch (e) { }
  }
  var ndT = null;
  function startNoDel() {
    sweepNoDel();
    try { new MutationObserver(function () { clearTimeout(ndT); ndT = setTimeout(sweepNoDel, 80) }).observe(document.body, { childList: true, subtree: true }) } catch (e) { }
    setTimeout(sweepNoDel, 300); setTimeout(sweepNoDel, 900); setTimeout(sweepNoDel, 1800); setTimeout(sweepNoDel, 3000);
    setInterval(sweepNoDel, 800);
    /* أي إضافة أو تعديل بيعيد رسم الجدول: نمسح الزراير الجديدة فورًا */
    document.addEventListener('click', function () { setTimeout(sweepNoDel, 0); setTimeout(sweepNoDel, 120); }, true);
  }
  /* تبويبات الصفحة (الوارد/الرصيد/الهالك/التقارير): تختفي تبويبات الصفحات اللي مش مسموحة للدور */
  function pruneTabs() {
    var rs = roleList(); if (!rs.length) return;
    var me = { role: rs[0], xroles: rs.slice(1) };
    try {
      [].forEach.call(document.querySelectorAll('.tabs a[href]'), function (a) {
        var h = (a.getAttribute('href') || '').split('#')[0];
        if (!h || h === page()) return;
        try { if (window.RP && RP.allowed(me, h) === false) a.style.display = 'none' } catch (e) { }
      });
    } catch (e) { }
  }

  function start() {
    pruneTabs();
    if (!on()) { unHide(); if (noDel()) startNoDel(); return }
    document.documentElement.classList.add('pq-ro');
    css();
    sweep();
    try {
      new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
    /* الصفحات بتعيد الرسم بعد تحميل البيانات */
    setTimeout(sweep, 600); setTimeout(sweep, 1600); setTimeout(sweep, 3000);

    /* الصفحات اللي بتعيد الرسم لوحدها (poll) — إعادة الفحص على فاصل قصير */
    setInterval(sweep, 900);
    window.addEventListener('hashchange', soon);
  }

  window.PQRO = { on: on, deny: deny, sweep: sweep, msg: MSG, msgNoDel: MSG_NODEL, pages: PAGES, canEdit: canEdit, noDel: noDel, forceRO: forceRO };

  /* نقرا الصلاحيات المحفوظة مرة واحدة الأول (ممكن تكون اتغيرت من جهاز تاني)، وبعدها نبدأ */
  function boot(force) {
    try {
      if (window.RP && RP.load) { RP.load(!!force).then(start, start); return }
    } catch (e) { }
    start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* الدور بيوصل بعد نداء station_users — نعيد الحساب لما PQ يخلص تحميل المستخدم */
  /* الدور والصلاحيات بيوصلوا بعد نداء station_users — نعيد القراءة بعد شوية */
  setTimeout(function () { boot(true) }, 1200);
  setTimeout(function () { boot(true) }, 2600);
})();
