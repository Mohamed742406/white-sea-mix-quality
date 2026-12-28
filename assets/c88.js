/* ASTM C88 soundness.
   كان بيجمع فقد الناعم والخشن في رقم واحد من غير أي حكم مطابقة. بقى يعرض كل مجموعة لوحدها بنسبة الفقد
   وبحكم مقابل حد إدخال من المستخدم (C88 مافيهاش حد عام: الحد بيعتمد على نوع الاستخدام والمواصفة). */
(function(){
function panelFor(t){
  var p=t.parentNode.querySelector('[data-c88-sum]');
  if(!p){
    p=document.createElement('div');p.setAttribute('data-c88-sum','1');
    p.className='glass-card p-3 mt-2 text-xs';
    p.innerHTML='<div class="font-bold mb-1">حكم المطابقة (ASTM C88)</div>'
     +'<div class="text-[10px] text-muted-foreground mb-2">C88 مافيهاش حد فقد عام — الحد بيعتمد على نوع الاستخدام والمواصفة. الحدود تحت إدخال منك، ومفيش حكم من غيرها.</div>'
     +'<div style="display:flex;gap:14px;flex-wrap:wrap">'
     +'<label>حد فقد الناعم % <input data-f type="text" inputmode="decimal" dir="ltr" data-cc-skip="1" class="input-engineering w-16 text-center" value="'+((CC.limits&&CC.limits('c88').f)||'')+'"></label>'
     +'<label>حد فقد الخشن % <input data-c type="text" inputmode="decimal" dir="ltr" data-cc-skip="1" class="input-engineering w-16 text-center" value="'+((CC.limits&&CC.limits('c88').c)||'')+'"></label>'
     +'</div><div data-res class="mt-2 font-bold"></div>';
    t.parentNode.appendChild(p);
    p.querySelector('[data-f]').addEventListener('input',function(){if(CC.setLimit)CC.setLimit('c88','f',CC.num(this.value));calc()});
    p.querySelector('[data-c]').addEventListener('input',function(){if(CC.setLimit)CC.setLimit('c88','c',CC.num(this.value));calc()});
  }
  return p;
}
function calc(){
  CC.tables().forEach(function(t){
    var tr=t.querySelectorAll('tbody tr');
    function group(rows,totalRow){
      var tot=0,ret=0;
      rows.forEach(function(r){
        var c=tr[r].cells,v=[].map.call(tr[r].querySelectorAll('input'),function(i){return CC.num(i.value);});
        var rw=isFinite(v[0])?v[0]:0,bef=isFinite(v[1])?v[1]:0,aft=isFinite(v[2])?v[2]:0;
        var loss=bef-aft,pct=bef>0?loss/bef*100:0;
        c[5].textContent=loss.toFixed(1);c[6].textContent=pct.toFixed(2);
        c[7].textContent=(Math.round(rw*(+pct.toFixed(2))/100*1000)/1000).toFixed(3);
        tot+=pct*rw/100;ret+=rw;
      });
      tr[totalRow].cells[1].textContent=tot.toFixed(3);
      return {loss:tot,ret:ret,pct:ret>0?tot/ret*100:NaN};
    }
    var f=group([1,2,3,4],5),c=group([7,8,9],10);
    tr[11].cells[1].textContent=String(Math.round(f.loss+c.loss));
    var p=panelFor(t);
    var lf=CC.num(p.querySelector('[data-f]').value),lc=CC.num(p.querySelector('[data-c]').value);
    function one(name,g,lim){
      if(!isFinite(g.pct))return '<span class="text-muted-foreground">'+name+': لا بيانات</span>';
      var txt=name+': فقد '+g.pct.toFixed(2)+'%';
      if(!isFinite(lim))return '<span class="text-muted-foreground">'+txt+' — حدد الحد</span>';
      return g.pct<=lim?'<span class="text-success">'+txt+' ✓ مطابق (حد '+lim+'%)</span>':'<span class="text-destructive">'+txt+' ✗ غير مطابق (حد '+lim+'%)</span>';
    }
    p.querySelector('[data-res]').innerHTML=one('الناعم',f,lf)+'<br>'+one('الخشن',c,lc);
  });
}
CC.wire(calc);
})();
