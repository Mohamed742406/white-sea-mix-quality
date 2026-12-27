/* Custom project-information fields: add/remove (label + value), saved in localStorage 'cc-custom',
   shown in the report header block (report-live.js build) . No inputs are created (contenteditable), so
   index-based input scripts are unaffected. */
(function(){
var KEY='cc-custom';
function load(){try{var a=JSON.parse(CCk.g(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function save(a){try{CCk.s(KEY,JSON.stringify(a))}catch(e){}}
window.CC_customFields=function(){return load().filter(function(f){return f&&(String(f.l||'').trim()||String(f.v||'').trim())}).map(function(f){return [String(f.l||'').trim()||'Field',String(f.v||'').trim()]})};
function init(){
  var pn=document.querySelector('input[placeholder="اسم المشروع"]');if(!pn||document.querySelector('.cc-cf'))return;
  var card=pn.closest('.glass-card');if(!card)return;var grid=pn.closest('.grid');if(!grid)return;
  var st=document.createElement('style');st.textContent=
'.cc-cf{margin-top:12px;padding-top:10px;border-top:1px dashed hsl(var(--border)/.7)}'+
'.cc-cf-h{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;font-size:12px;font-weight:700;color:hsl(var(--foreground))}'+
'.cc-cf-h small{font:400 9px monospace;color:hsl(var(--muted-foreground))}'+
'.cc-cf-h .sp{flex:1}'+
'.cc-cf button{font:700 11px inherit;font-family:inherit;border-radius:8px;padding:4px 10px;cursor:pointer;border:1px solid hsl(var(--primary)/.35);background:hsl(var(--primary)/.1);color:hsl(var(--primary))}'+
'.cc-cf button.chip{background:transparent;color:hsl(var(--muted-foreground));border-color:hsl(var(--border));font-weight:600;padding:2px 8px}'+
'.cc-cf button:hover{filter:brightness(1.1)}'+
'.cc-cf-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}'+
'.cc-cf-i{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:0;border:1px solid hsl(var(--border));border-radius:8px;overflow:hidden;background:hsl(var(--muted)/.25)}'+
'.cc-cf-i [contenteditable]{padding:4px 8px;font-size:11px;min-width:0;outline:none;overflow-wrap:break-word}'+
'.cc-cf-i [contenteditable]:empty:before{content:attr(data-ph);color:hsl(var(--muted-foreground)/.7);font-weight:400}'+
'.cc-cf-i .l{flex:none;font-weight:700;font-size:10px!important;padding-left:24px!important;color:hsl(var(--foreground));background:hsl(var(--muted)/.5);border-bottom:1px solid hsl(var(--border))}'+
'.cc-cf-i .v{flex:1;color:hsl(var(--foreground))}'+
'.cc-cf-i .x{position:absolute;top:0;left:0;height:22px;border:0;border-radius:0;background:transparent;color:hsl(var(--muted-foreground));padding:0 7px;font-size:14px;line-height:1}'+
'.cc-cf-i .x:hover{color:#ef4444;background:hsl(0 80% 50%/.1)}'+
'@media print{.cc-cf{display:none!important}}';
  document.head.appendChild(st);
  var box=document.createElement('div');box.className='cc-cf';box.setAttribute('dir','rtl');
  box.innerHTML='<div class="cc-cf-h"><span>حقول إضافية</span><small>Custom Fields — تظهر في التقرير</small><span class="sp"></span><span class="cc-chips"></span><button type="button" class="add">+ إضافة حقل</button></div><div class="cc-cf-g"></div>';
  grid.parentNode.insertBefore(box,grid.nextSibling);
  var g=box.querySelector('.cc-cf-g');var chips=box.querySelector('.cc-chips');
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  function render(){var a=load();g.innerHTML='';a.forEach(function(f,i){var d=document.createElement('div');d.className='cc-cf-i';
    d.innerHTML='<div class="l" contenteditable="plaintext-only" dir="auto" data-ph="اسم الحقل">'+esc(f.l||'')+'</div><div class="v" contenteditable="plaintext-only" dir="auto" data-ph="القيمة">'+esc(f.v||'')+'</div><button type="button" class="x" title="حذف الحقل">×</button>';
    d.querySelector('.l').addEventListener('input',function(e){var b=load();if(b[i]){b[i].l=e.target.textContent;save(b)}});
    d.querySelector('.v').addEventListener('input',function(e){var b=load();if(b[i]){b[i].v=e.target.textContent;save(b)}});
    [].forEach.call(d.querySelectorAll('[contenteditable]'),function(el){el.addEventListener('keydown',function(e){if(e.key==='Enter')e.preventDefault()})});
    d.querySelector('.x').addEventListener('click',function(){var b=load();b.splice(i,1);save(b);render()});
    g.appendChild(d)});
    g.style.display=a.length?'grid':'none';}
  function add(l,focusV){var b=load();b.push({l:l||'',v:''});save(b);render();var it=g.lastElementChild;if(it){var t=it.querySelector(focusV?'.v':'.l');if(t)t.focus()}}
  box.querySelector('.add').addEventListener('click',function(){add('',false)});
  (['Location','Weather','Supplier','Pour Ref.'].concat((location.pathname.split('/').pop()||'').replace('.html','').replace('cubes','c39')==='c39'?['Client','REF.','Permit No.','Source','Sampling Method','Cement Type','Cement Content (kg/m³)',"Spec. 7-day strength (MPa)"]:[])).forEach(function(l){var c=document.createElement('button');c.type='button';c.className='chip';c.dir='ltr';c.textContent='+ '+l;c.addEventListener('click',function(){add(l,true)});chips.appendChild(c)});
  render();window.CC_customRender=render;
  window.addEventListener('storage',function(e){if(e.key===KEY)render()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,50)});else setTimeout(init,50);
})();
