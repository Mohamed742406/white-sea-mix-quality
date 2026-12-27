/* ASTM C40 organic impurities: colour plate selection (1-5), pass if plate <= 3, notes. Same logic as the original component. */
(function(){
function init(){
  var sec=document.querySelector('.print-section');if(!sec)return false;
  var btns=[].slice.call(sec.querySelectorAll('button[style*="background"]'));if(btns.length<5||sec.dataset.c40)return !!sec.dataset.c40;
  sec.dataset.c40='1';
  var grid=btns[0].parentElement,wrap=grid.parentElement;
  var hid=document.createElement('input');hid.type='hidden';hid.id='c40-color';hid.value='';wrap.appendChild(hid);
  var box=document.createElement('div');box.className='cc-c40-res';wrap.parentElement.insertBefore(box,wrap.nextSibling);
  var sel=0;
  function paint(){
    btns.forEach(function(b,i){var on=(i+1)===sel;
      b.className='rounded-xl p-3 text-center transition-all duration-200 border-2 '+(on?'border-primary shadow-[0_0_12px_hsl(var(--primary)/0.4)] scale-105':'border-transparent hover:border-border');
      b.style.transform=on?'scale(1.05)':'';b.style.borderColor=on?'hsl(var(--primary))':'';});
    if(!sel){box.innerHTML='';return}
    var ok=sel<=3,bg=btns[sel-1].style.backgroundColor;
    box.innerHTML='<div class="flex items-center gap-4 p-4 rounded-xl border '+(ok?'bg-emerald-500/8 border-emerald-500/25':'bg-destructive/8 border-destructive/25')+'" style="margin-top:12px"><div class="w-10 h-10 rounded-lg flex-shrink-0 border-2 border-white/20" style="width:40px;height:40px;background-color:'+bg+'"></div><div class="flex-1"><p class="font-bold text-sm '+(ok?'text-emerald-500':'text-destructive')+'">'+(ok?'✓ ليس أغمق من المرجع (رقم 3)':'✗ أغمق من المرجع — يُنصح بمتابعة ASTM C87، بانتظار متطلبات المشروع')+'</p><p class="text-[10px] text-muted-foreground font-mono">اللون رقم '+sel+' — الحد الأقصى: رقم 3 (ASTM C33 §6.1)</p></div></div>'
      +(ok?'':'<div class="p-3 rounded-lg bg-yellow-500/8 border border-yellow-500/25" style="margin-top:12px"><p class="text-xs text-muted-foreground leading-relaxed"><strong class="text-yellow-500">متابعة ASTM C87 مُشار إليها:</strong> قارن مقاومة مونة برمل مشبوه بمونة برمل نظيف — لو &gt; 95% = الرمل صالح.</p></div>');
  }
  function set(n){sel=n;hid.value=n?String(n):'';paint();}
  btns.forEach(function(b,i){b.addEventListener('click',function(e){e.preventDefault();set(i+1);hid.dispatchEvent(new Event('change',{bubbles:true}))})});
  hid.addEventListener('input',function(){var n=parseInt(hid.value,10)||0;if(n!==sel){sel=n;paint()}});
  sec.__c40set=set;
  return true;
}
var t=setInterval(function(){try{if(init())clearInterval(t)}catch(e){}},400);
})();
