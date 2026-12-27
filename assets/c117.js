/* ASTM C117 material finer than 75 um */
CC.wire(function(){CC.tables().forEach(function(t){
  var lim=[1,1,5];
  [].forEach.call(t.querySelectorAll('tbody tr'),function(tr,i){
    var ins=tr.querySelectorAll('input'),b=CC.num(ins[0].value),a=CC.num(ins[1].value);
    var p=isFinite(a)&&isFinite(b)&&b>0?(b-a)/b*100:0;
    tr.cells[3].textContent=(Math.abs(p)>=10?String(Math.round(p)):p.toFixed(1))+'%';
    var ok=p<=lim[i];
    tr.cells[4].innerHTML='<span class="text-[10px] font-bold '+(ok?'text-success':'text-destructive')+'">'+(ok?'مطابق':'غير مطابق')+'</span>';
  });
});});
