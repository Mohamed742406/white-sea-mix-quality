/* grouped side navigation (home + station pages) */
(function(){
var PAGE=(location.pathname.split('/').pop()||'index.html');
var G=JSON.parse(JSON.stringify(window.WSM_NAV||[]));if(G.length)G[G.length-1].i.push(['بيانات المعمل والختم والنشر','#panel'],['النسخ الاحتياطي','lab.html#backup']);
var css='.cc-navov{display:none}.side details{margin-top:6px}.side summary{cursor:pointer;list-style:none;padding:8px 10px;border-radius:8px;color:var(--st-sidelink);font-weight:700;font-size:13px;background:var(--st-sum);display:flex;justify-content:space-between}.side summary::-webkit-details-marker{display:none}.side summary::after{content:"\\25BE";color:var(--st-sidemut)}.side details:not([open]) summary::after{content:"\\25C2"}.side details a{padding:6px 18px 6px 8px;font-size:13px;margin-top:2px}.side details a.off{opacity:.45;cursor:default}.side details a.off small{font-size:10px;margin-right:4px}.mbar{display:none;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:var(--st-side);border-bottom:1px solid var(--st-sideb);color:#fff}.mbar b{margin-inline-end:auto}.mbar button{background:#fff;border:0;color:var(--st-side);border-radius:8px;padding:6px 12px;font:700 14px Cairo,system-ui;cursor:pointer}@media(max-width:800px){.wrap{display:block!important}.mbar{display:flex}html,body{overflow-x:clip}.side{display:block!important;position:fixed!important;inset-inline-start:0;top:0;bottom:0;width:min(86vw,320px);z-index:90;background:var(--st-side);transform:translateX(105%);transition:transform .2s;overflow:auto;border:0}html[dir=ltr] .side{transform:translateX(-105%)}html[dir=ltr] .side.open,html[dir=rtl] .side.open{transform:none}.side.open{transform:none;box-shadow:0 0 40px rgba(0,0,0,.45)}.cc-navov.on{display:block;position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:80}.side details a{padding:10px 20px}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function build(){var nav=document.getElementById('sd');if(!nav)return;
var saved={};try{saved=JSON.parse(CCk.g('ccnav')||'{}')}catch(e){}
var h='<b>White Sea Mix</b><small>منصة الخرسانة والمواد</small>';
G.forEach(function(g,gi){var here=g.i.some(function(x){return x[1]&&x[1].split('#')[0]===PAGE&&(x[1].indexOf('#')<0||x[1]==='index.html#tests'&&false)});
var op=here||saved[gi]===1||(saved[gi]==null&&gi===0);
h+='<details data-g="'+gi+'"'+(op?' open':'')+'><summary>'+g.t+'</summary>'+g.i.map(function(x){
if(!x[1])return '<a class="off" title="قريباً"><span>'+x[0]+'</span><small>(قريباً)</small></a>';
var on=x[1]===PAGE;return '<a class="'+(on?'on':'')+'" href="'+(x[1]==='#panel'?'#':x[1])+'"'+(x[1]==='#panel'?' data-panel="1"':'')+'>'+x[0]+'</a>'}).join('')+'</details>'});
nav.innerHTML=h;
[].forEach.call(nav.querySelectorAll('details'),function(d){d.addEventListener('toggle',function(){var s={};try{s=JSON.parse(CCk.g('ccnav')||'{}')}catch(e){}s[d.dataset.g]=d.open?1:0;CCk.s('ccnav',JSON.stringify(s))})});
var p=nav.querySelector('[data-panel]');if(p)p.onclick=function(e){e.preventDefault();if(window.CCVer&&CCVer.panel)CCVer.panel()};
var w=document.querySelector('.wrap');if(w&&!document.querySelector('.mbar')){var m=document.createElement('div');m.className='mbar';m.innerHTML='<b>'+(document.title.split(' - ')[0]||'White Sea Mix')+'</b><button type="button">\u2630 القائمة</button>';w.parentNode.insertBefore(m,w);
var ov=document.createElement('div');ov.className='cc-navov';document.body.appendChild(ov);
var closeNav=function(){nav.classList.remove('open');ov.classList.remove('on')};
var thb=document.createElement('button');thb.type='button';thb.setAttribute('data-wsm-th','1');thb.style.cssText='background:transparent;border:1px solid rgba(255,255,255,.55);color:#fff;border-radius:8px;padding:5px 10px;font:700 14px Cairo,system-ui;cursor:pointer';thb.onclick=function(){WSM_THEME.toggle()};m.insertBefore(thb,m.querySelector('button'));
m.querySelector('button[onclick],button:last-child');
m.querySelectorAll('button')[m.querySelectorAll('button').length-1].onclick=function(){var open=nav.classList.toggle('open');ov.classList.toggle('on',open)};
var top=document.querySelector('.top');if(top&&!top.querySelector('[data-wsm-th]')){var th2=document.createElement('button');th2.type='button';th2.setAttribute('data-wsm-th','1');th2.className='btn';th2.style.padding='5px 12px';th2.onclick=function(){WSM_THEME.toggle()};top.appendChild(th2)}
if(window.WSM_THEME)WSM_THEME.paint();
ov.onclick=closeNav;
nav.addEventListener('click',function(e){if(e.target.closest('a'))closeNav()})}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build()})();
