/* ASTM C142 clay lumps and friable particles */
/* حد C142 بقى إدخال من المستخدم: مفيش حد عام واحد في المواصفة (بيعتمد على نوع الاستخدام) */
function panel(t){
  var p=t.parentNode.querySelector('[data-c142]');
  if(!p){p=document.createElement('div');p.setAttribute('data-c142','1');p.className='glass-card p-3 mt-2 text-xs';
   p.innerHTML='<div class="font-bold mb-1">حد المطابقة (ASTM C142)</div><div class="text-[10px] text-muted-foreground mb-1">الحد إدخال منك حسب مواصفة المشروع.</div>'
    +'<label>حد إجمالي الشوائب % <input data-lim data-cc-skip="1" type="text" inputmode="decimal" dir="ltr" class="input-engineering w-16 text-center" value="'+((CC.limits&&CC.limits('c142').tot)||'')+'"></label><div data-res class="mt-2 font-bold text-muted-foreground">حدد الحد</div>';
   t.parentNode.appendChild(p);p.querySelector('[data-lim]').addEventListener('input',function(){if(CC.setLimit)CC.setLimit('c142','tot',CC.num(this.value));calc()});}
  return p;
}
function calc(){CC.tables().forEach(function(t){
  var tr=t.querySelectorAll('tbody tr'),tot=0;
  [0,1].forEach(function(r){
    var v=[].map.call(tr[r].querySelectorAll('input'),function(i){return CC.num(i.value);});
    var ret=isFinite(v[1])?v[1]:0,bef=isFinite(v[2])?v[2]:0,aft=isFinite(v[3])?v[3]:0;
    var loss=bef-aft,pct=bef>0?loss/bef*100:0,c=pct*ret/100;tot+=c;
    tr[r].cells[4].textContent=loss.toFixed(1);tr[r].cells[5].textContent=pct.toFixed(3);tr[r].cells[6].textContent=(+pct.toFixed(3)*ret/100).toFixed(3);
  });
  tr[2].cells[2].textContent=tot.toFixed(3);
  var p=panel(t),lim=CC.num(p.querySelector('[data-lim]').value),v=p.querySelector('[data-res]');
  var any=false;[].forEach.call(t.querySelectorAll('tbody tr'),function(r){[].forEach.call(r.querySelectorAll('input'),function(i){if(String(i.value).trim()!=='')any=true})});
  if(!any){v.className='mt-2 font-bold text-muted-foreground';v.textContent='لا بيانات — مفيش حكم'}
  else if(!isFinite(lim)){v.className='mt-2 font-bold text-muted-foreground';v.textContent='حدد الحد'}
  else if(tot<=lim){v.className='mt-2 font-bold text-success';v.textContent='مطابق — '+tot.toFixed(3)+' ≤ '+lim+'%'}
  else{v.className='mt-2 font-bold text-destructive';v.textContent='غير مطابق — '+tot.toFixed(3)+' > '+lim+'%'}
});}
CC.wire(calc);
