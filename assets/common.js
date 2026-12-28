/* shared helpers for White Sea Mix standalone pages */
window.CC={
  num:function(v){v=parseFloat(String(v).replace(',','.'));return isFinite(v)?v:NaN;},
  fmt:function(x,n){return isFinite(x)?String(+x.toFixed(n==null?2:n)):'0';},
  tables:function(){return [].slice.call(document.querySelectorAll('table'));},
  /* both tables (the two aggregate size types) mirror each other; run calc on every edit */
  wire:function(calc){
    var T=CC.tables();
    T.forEach(function(t,ti){
      [].forEach.call(t.querySelectorAll('input,select'),function(el,i){
        var h=function(){T.forEach(function(o,oi){if(oi===ti)return;var m=o.querySelectorAll('input,select')[i];if(m)m.value=el.value;});calc();};
        el.addEventListener('input',h);el.addEventListener('change',h);
      });
    });
    calc();
  },
  /* حدود القبول اللي المستخدم بيدخلها بتتحفظ على الجهاز وتفضل بعد إعادة التحميل */
  limits:function(pg){try{var o=JSON.parse(CCk.g('cc-limits')||'{}');return (o&&o[pg])||{}}catch(e){return {}}},
  setLimit:function(pg,k,v){try{var o=JSON.parse(CCk.g('cc-limits')||'{}')||{};o[pg]=o[pg]||{};o[pg][k]=v;CCk.s('cc-limits',JSON.stringify(o));window.CC_LIMITS=o}catch(e){}},
  cell:function(t,r,c){var tr=t.querySelectorAll('tbody tr')[r];return tr&&tr.cells[c];},
  vals:function(t){return [].map.call(t.querySelectorAll('input'),function(i){return CC.num(i.value);});}
};

/* result store: every test page keeps its raw inputs so the compliance check (quality.html) can combine them */
(function(){
  var PG=(location.pathname.split('/').pop()||'').replace('.html','');
  if(!/^(c127|c128|c29|c131|c117|c142|c88|d2419|d4791)$/.test(PG))return;
  var KEY='cc-raw';
  function rd(){try{return JSON.parse(CCk.g(KEY)||'{}')}catch(e){return {}}}
  function ins(r,sel){return [].filter.call(r.querySelectorAll(sel||'input,select'),function(i){return i.type!=='file'&&!i.hasAttribute('data-cc-skip')}).map(function(i){return i.value});}
  function proj(){var o={},m={'اسم المشروع':'projectName','المقاول':'contractor','الاستشاري':'consultant','رقم العينة':'sampleNumber','تاريخ الاختبار':'testDate'};Object.keys(m).forEach(function(k){var i=document.querySelector('input[placeholder="'+k+'"]');if(i&&i.value)o[m[k]]=i.value;});try{var p=JSON.parse(CCk.g('cc-proj')||'{}');Object.keys(o).forEach(function(k){p[k]=o[k]});CCk.s('cc-proj',JSON.stringify(p))}catch(e){}}
  /* results published for the mix design pull buttons: the displayed values only (no calculation here) */
  function txt(t,r){try{return String(CC.cell(t,r,1).textContent).trim()}catch(e){return ''}}
  function pubRes(){var t=CC.tables()[0];if(!t)return null;var ro=[].slice.call(t.querySelectorAll('input'));
    if(PG==='c127'||PG==='c128'){var ia=ro.length&&ro.every(function(i){return i.value.trim()!==''&&isFinite(parseFloat(i.value))});var ar=PG==='c127'?4:5,sr=PG==='c127'?6:7;var a=txt(t,ar),g=txt(t,sr);
      return {abs:ia&&a!==''&&a!=='0'?a:null,ssd:ia&&g!==''&&g!=='0'?g:null};}
    if(PG==='c29'){var tr=t.querySelectorAll('tbody tr');if(!tr[2]||!tr[3])return null;var ia2=ro.slice(0,3).length===3&&ro.slice(0,3).every(function(i){return i.value.trim()!==''&&isFinite(parseFloat(i.value))});
      var dens=[1,2,3].map(function(c){return tr[2].cells[c]?parseFloat(tr[2].cells[c].textContent):NaN});var okd=ia2&&dens.every(function(d){return isFinite(d)&&d>0});var av=parseFloat(tr[3].cells[1].textContent);
      return {ub:okd&&isFinite(av)&&av>0&&!/⚠/.test(tr[2].textContent)?String(av):null};}
    return null;}
  function save(){proj();var o=rd();var e={all:ins(document),tables:CC.tables().map(function(t){return ins(t,'input')}),at:Date.now()};var r=pubRes();if(r)e.res=r;o[PG]=e;try{CCk.s(KEY,JSON.stringify(o))}catch(er){}}
  document.addEventListener('input',function(){save();setTimeout(save,0)},true);document.addEventListener('change',function(){save();setTimeout(save,0)},true);
  addEventListener('load',function(){setTimeout(function(){var s0=rd()[PG];if(s0&&!s0.res)save();},900)},false);
  /* restore saved values when the page is opened again */
  addEventListener('load',function(){var s=rd()[PG];if(!s)return;
    var all=[].filter.call(document.querySelectorAll('input,select'),function(i){return i.type!=='file'&&!i.hasAttribute('data-cc-skip')});
    all.forEach(function(el,i){if(s.all[i]!=null&&s.all[i]!==el.value){el.value=s.all[i];el.dispatchEvent(new Event('input',{bubbles:true}));}});},false);
})();
