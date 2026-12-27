/* ASTM D2419 sand equivalent */
CC.wire(function(){CC.tables().forEach(function(t){
  function cl(x){return Math.ceil(Math.round(x*1e6)/1e6);}
  function se(x){return cl(Math.round(x*10)/10);} /* 12.1 calc to 0.1, 12.2 next higher whole number */
  var v=CC.vals(t),S=[v[0],v[1]],C=[v[2],v[3]],r=[],row=t.querySelectorAll('tbody tr')[2],av=t.querySelectorAll('tbody tr')[3];
  for(var i=0;i<2;i++){var ok=isFinite(S[i])&&isFinite(C[i])&&C[i]>0;var w=ok?S[i]/C[i]*100:NaN;r.push(w);
    row.cells[1+i].textContent=ok?String(se(w))+'%':'0%';}
  /* 12.2: المتوسط على القيم الخام ثم التقريب لأعلى مرة واحدة — كان بيقرّب كل قراءة الأول فيطلع أعلى من الصح */
  var g=r.filter(isFinite);
  av.cells[1].textContent=g.length?String(cl(g.reduce(function(a,b){return a+b;},0)/g.length))+'%':'—';
});});
