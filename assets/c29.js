/* ASTM C29 bulk density and voids */
(function(){
  var I=[].slice.call(document.querySelectorAll('input,select'));
  var ext=[11,12,18,19,20].map(function(k){return I[k];});
  function r10(x){return String(Math.round(x/10)*10);}
  function calc(){
    var dd=CC.num(I[13].value),hh=CC.num(I[14].value),tare=CC.num(I[11].value),vol=CC.num(I[12].value),Gs=CC.num(I[19].value),ab=CC.num(I[20].value);
    CC.tables().forEach(function(t){
      var vv=vol>0?vol:(dd>0&&hh>0?+(Math.PI/4*Math.pow(dd/1000,2)*hh/1000).toFixed(6):0.00283);var anyBad=false;var g=CC.vals(t).slice(0,3),dens=[],tr=t.querySelectorAll('tbody tr'),tw=isFinite(tare)?tare:0;
      for(var i=0;i<3;i++){
        var net=(isFinite(g[i])?g[i]:0)-tw;
        tr[1].cells[1+i].textContent=String(+net.toFixed(4));
        var d=net/vv;dens.push(d);
        tr[2].cells[1+i].textContent=String(r10(d));
        /* FIX-13: gross weight below the tare gave a negative density with no warning */
        var bad=net<0;tr[1].cells[1+i].classList.toggle('text-destructive',bad);tr[2].cells[1+i].classList.toggle('text-destructive',bad);
        if(bad){tr[2].cells[1+i].textContent='⚠ أقل من وزن الوعاء';anyBad=true;}
      }
      /* المتوسط على الوحدات المدخلة بس: كان بيقسم على 3 دايمًا فالسجل الفاضي كان بيسحب المتوسط */
      var good=dens.filter(function(x){return isFinite(x)&&x>0});
      var avg=good.length?good.reduce(function(x,y){return x+y},0)/good.length:NaN;
      /* الرطوبة: لو مدخلة، الوزن المقاس رطب → الكثافة الجافة = الرطب / (1 + الرطوبة/100) */
      /* الرطوبة = الخانة اللي عنوانها «الرطوبة % Moisture» (فهرس 21 في ترتيب الحقول)، مش Gs (Bulk SSD) */
      var mi=I[21]&&CC.num(I[21].value),moist=isFinite(mi)&&mi>0?mi:0;
      var dry=isFinite(avg)?avg/(1+moist/100):NaN;
      if(anyBad||!good.length){for(var q=3;q<=6;q++)tr[q].cells[1].textContent='—';return;}
      tr[3].cells[1].textContent=r10(avg)+' kg/m³'+(moist?' (رطب)':'');
      tr[4].cells[1].textContent=r10(dry)+' kg/m³';
      tr[5].cells[1].textContent=r10(dry*(1+(isFinite(ab)?ab:0)/100))+' kg/m³';
      var den=(isFinite(Gs)?Gs:0)*998;
      tr[6].cells[1].textContent=(den>0?String(Math.round((den-dry)/den*100)):'0')+'%';
    });
  }
  CC.tables().forEach(function(t,ti){[].forEach.call(t.querySelectorAll('input'),function(el,i){
    el.addEventListener('input',function(){CC.tables().forEach(function(o,oi){if(oi!==ti){var m=o.querySelectorAll('input')[i];if(m)m.value=el.value;}});calc();});});});
  [11,12,13,14,18,19,20,21].forEach(function(k){if(I[k])I[k].addEventListener('input',calc);});
  /* C29/C29M-23 Table 1: measure capacity by nominal maximum aggregate size; 7.1 sample 125 % to 200 % of capacity */
  (function(){var vf=I[12].parentNode,grid=vf.parentNode;if(!grid||grid.querySelector('[data-cc-size]'))return;
    var d=document.createElement('div');d.className='space-y-1 col-span-2';d.setAttribute('data-cc-size','1');
    var T=[['12.5 mm (1/2 in.) — 2.8 L',0.0028],['25 mm (1 in.) — 9.3 L',0.0093],['37.5 mm (1 1/2 in.) — 14 L',0.014],['75 mm (3 in.) — 28 L',0.028],['100 mm (4 in.) — 70 L',0.070]];
    d.innerHTML='<label class="text-[10px] text-muted-foreground">المقاس الاسمي الأقصى<br><span class="font-mono">Nominal max size (C29-23 Table 1)</span></label><select data-cc-skip="1" class="input-engineering w-full text-xs text-center"><option value="">Default 0.00283 m³</option>'+T.map(function(x){return '<option value="'+x[1]+'">'+x[0]+'</option>';}).join('')+'</select><div class="text-[9px] text-muted-foreground">حجم العينة 125% إلى 200% من سعة الحاوية (C29-23, 7.1)</div>';
    grid.appendChild(d);
    d.querySelector('select').addEventListener('change',function(e){if(!e.target.value)return;I[12].value=e.target.value;I[12].dispatchEvent(new Event('input',{bubbles:true}));});})();
  calc();
})();
