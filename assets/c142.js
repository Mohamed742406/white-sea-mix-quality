/* ASTM C142 clay lumps and friable particles */
CC.wire(function(){CC.tables().forEach(function(t){
  var tr=t.querySelectorAll('tbody tr'),tot=0;
  [0,1].forEach(function(r){
    var v=[].map.call(tr[r].querySelectorAll('input'),function(i){return CC.num(i.value);});
    var ret=isFinite(v[1])?v[1]:0,bef=isFinite(v[2])?v[2]:0,aft=isFinite(v[3])?v[3]:0;
    var loss=bef-aft,pct=bef>0?loss/bef*100:0,c=pct*ret/100;tot+=c;
    tr[r].cells[4].textContent=loss.toFixed(1);tr[r].cells[5].textContent=pct.toFixed(3);tr[r].cells[6].textContent=(+pct.toFixed(3)*ret/100).toFixed(3);
  });
  tr[2].cells[2].textContent=tot.toFixed(3);
});});
