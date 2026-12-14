/* بوابة دخول لصفحات المحطة: بيانات المحطة (الخلطات والخامات والتسليمات والإنتاج) بقت مشتركة على الحساب
   وتتزامن بين الأجهزة، فلازم تسجيل دخول قبل أي قراءة أو كتابة. الصفحات اللي بتفتح من غير حساب بتتقفل بالكامل. */
(function(){
function signed(){try{return !!(window.CCVer&&CCVer.signedIn&&CCVer.signedIn())}catch(e){return false}}
if(signed())return;
function build(){
 if(document.getElementById('st-auth'))return;
 var d=document.createElement('div');d.id='st-auth';d.setAttribute('data-cc-skip','1');
 d.style.cssText='position:fixed;inset:0;z-index:999999;background:#0f172a;color:#e2e8f0;display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:Cairo,system-ui,sans-serif';
 d.innerHTML='<div style="max-width:390px;width:100%;background:#1e293b;border-radius:14px;padding:20px;box-shadow:0 10px 30px rgba(0,0,0,.45)">'
  +'<h2 style="margin:0 0 6px;font-size:19px">تسجيل الدخول</h2>'
  +'<p style="margin:0 0 14px;font-size:13px;color:#94a3b8;line-height:1.6">بيانات المحطة (الخلطات والخامات والتسليمات والإنتاج) بقت محفوظة على الحساب وتظهر على أي جهاز تدخل منه. سجّل دخول الأول.</p>'
  +'<label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px">البريد الإلكتروني</label>'
  +'<input id="st-au-e" type="email" dir="ltr" autocomplete="username" style="width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#e2e8f0;margin-bottom:10px">'
  +'<label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px">كلمة المرور</label>'
  +'<input id="st-au-p" type="password" dir="ltr" autocomplete="current-password" style="width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#e2e8f0">'
  +'<div id="st-au-msg" style="color:#fca5a5;font-size:12px;margin-top:8px;min-height:16px"></div>'
  +'<button id="st-au-go" type="button" style="width:100%;margin-top:10px;padding:10px;border:0;border-radius:9px;background:#2563eb;color:#fff;font:700 14px Cairo,system-ui;cursor:pointer">دخول</button>'
  +'<a href="pq-home.html" style="display:block;text-align:center;margin-top:10px;color:#93c5fd;font-size:12px;text-decoration:none">رجوع للمنصة</a>'
  +'</div>';
 (document.body||document.documentElement).appendChild(d);
 function msg(t){var m=d.querySelector('#st-au-msg');if(m)m.textContent=t||''}
 function go(){
  var e=d.querySelector('#st-au-e').value.trim(),p=d.querySelector('#st-au-p').value;
  if(!e||!p)return msg('اكتب البريد وكلمة المرور');
  d.querySelector('#st-au-go').disabled=true;msg('بيتم الدخول...');
  CCVer.signInEmail(e,p).then(function(){location.reload()},function(err){
   d.querySelector('#st-au-go').disabled=false;
   var m=(err&&err.message)||'فشل الدخول';
   msg(m==='not-configured'?'المنصة مش مضبوطة على قاعدة البيانات.':(m==='auth/invalid-password'?'كلمة المرور غلط.':m));
  });
 }
 d.querySelector('#st-au-go').onclick=go;
 d.querySelector('#st-au-p').onkeydown=function(ev){if(ev.key==='Enter')go()};
 var f=d.querySelector('#st-au-e');if(f)setTimeout(function(){f.focus()},80);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
