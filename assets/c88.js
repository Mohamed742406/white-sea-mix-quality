/* ASTM C88 soundness */
CC.wire(function(){CC.tables().forEach(function(t){
  var tr=t.querySelectorAll('tbody tr');
  function group(rows,totalRow){
    var tot=0;
    rows.forEach(function(r){
      var c=tr[r].cells,v=[].map.call(tr[r].querySelectorAll('input'),function(i){return CC.num(i.value);});
      var ret=isFinite(v[0])?v[0]:0,bef=isFinite(v[1])?v[1]:0,aft=isFinite(v[2])?v[2]:0;
      var loss=bef-aft,pct=bef>0?loss/bef*100:0;
      c[5].textContent=loss.toFixed(1);c[6].textContent=pct.toFixed(2);
      c[7].textContent=(Math.round(ret*(+pct.toFixed(2))/100*1000)/1000).toFixed(3);
      tot+=pct*ret/100;
    });
    tr[totalRow].cells[1].textContent=tot.toFixed(3);return tot;
  }
  var f=group([1,2,3,4],5),c=group([7,8,9],10);
  tr[11].cells[1].textContent=String(Math.round(f+c));
});});
