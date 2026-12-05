/* ASTM C127 coarse aggregate: relative density and absorption */
CC.wire(function(){CC.tables().forEach(function(t){
  var v=CC.vals(t),A=v[0],B=v[1],C=v[2],ok=isFinite(A)&&isFinite(B)&&isFinite(C);
  var set=function(r,s){CC.cell(t,r,1).textContent=s;};
  set(3,ok?String(A-B):'0');
  set(4,ok&&B>0?((A-B)/B*100).toFixed(1):'0');
  set(5,ok&&A-C!==0?CC.fmt(B/(A-C)):'0');
  set(6,ok&&A-C!==0?CC.fmt(A/(A-C)):'0');
  set(7,ok&&B-C!==0?CC.fmt(B/(B-C)):'0');
});});
