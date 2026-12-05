/* ASTM C128 fine aggregate: relative density and absorption */
CC.wire(function(){CC.tables().forEach(function(t){
  var v=CC.vals(t),A=v[0],B=v[1],E=v[2],F=v[3],ok=v.every(isFinite);
  var set=function(r,s){CC.cell(t,r,1).textContent=s;};
  var d=A+E-F;
  set(4,ok?String(A-B):'0');
  set(5,ok&&B>0?((A-B)/B*100).toFixed(1):'0');
  set(6,ok&&d>0?CC.fmt(B/d):'0');
  set(7,ok&&d>0?CC.fmt(A/d):'0');
  set(8,ok&&(B+E-F)>0?CC.fmt(B/(B+E-F)):'0');
});});
