/* Language switch for pages without the shell menu. Stores the choice in the shared key wsm-lang and reloads, so text, direction and cover image all follow it. */
(function(){
function cur(){try{return CCk.g('wsm-lang')==='en'?'en':'ar'}catch(e){return 'ar'}}
function make(){
 if(document.getElementById('ccLangBtn'))return;
 var en=cur()==='en',b=document.createElement('button');
 b.id='ccLangBtn';b.type='button';b.setAttribute('data-cc-skip','1');
 b.textContent=en?'\u0627\u0644\u0639\u0631\u0628\u064A\u0629':'English';
 b.title=en?'\u0627\u0644\u0639\u0631\u0628\u064A\u0629':'English';b.setAttribute('aria-label','Language');
 b.onclick=function(){try{CCk.s('wsm-lang',en?'ar':'en')}catch(e){try{localStorage.setItem('wsm-lang',en?'ar':'en')}catch(x){}}location.reload()};
 var top=document.querySelector('main .top > div');
 if(top){b.className='btn';b.style.cssText='cursor:pointer;font:inherit';top.appendChild(b)}
 else{b.style.cssText='position:fixed;top:10px;'+(en?'right':'left')+':10px;z-index:99999;background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:6px 12px;font:600 13px system-ui,Cairo,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)';document.body.appendChild(b)}
}
if(document.readyState!=='loading')setTimeout(make,0);else document.addEventListener('DOMContentLoaded',make);
})();
