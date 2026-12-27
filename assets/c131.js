/* ASTM C131 Los Angeles abrasion. Loss shown to 1 % (C131/C131M-20 11.1.3); calculation unchanged. */
/* C131/C131M-20 Table 1 and 6.5.1: abrasive charge per grading */
var CHG={A:'12 spheres, 5000 ± 25 g',B:'11 spheres, 4580 ± 25 g',C:'8 spheres, 3330 ± 20 g',D:'6 spheres, 2500 ± 15 g'};
CC.wire(function(){CC.tables().forEach(function(t){
  var sel=t.querySelector('select'),gc=t.querySelectorAll('tbody tr')[0].cells[2];
  if(sel&&gc)gc.textContent=CHG[sel.value]?('Charge: '+CHG[sel.value]):'';
  var v=CC.vals(t),B=[v[0],v[1]],C=[v[2],v[3]],r=[],row=t.querySelectorAll('tbody tr')[3];
  for(var i=0;i<2;i++){var ok=isFinite(B[i])&&isFinite(C[i])&&B[i]>0;var w=ok?(B[i]-C[i])/B[i]*100:NaN;r.push(w);
    row.cells[1+i].textContent=ok?String(Math.round(w))+'%':'—';}
  /* متوسط على القراءات المدخلة بس (كان بيعدّ الفاضي صفر) */
  var good=r.filter(isFinite);
  row.cells[3].textContent=good.length?String(Math.round(good.reduce(function(a,b){return a+b;},0)/good.length))+'%':'—';
});});
