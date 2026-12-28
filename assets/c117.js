/* ASTM C117 material finer than 75 um.
   حد القبول بقى إدخال من المستخدم لكل نوع ركام (الافتراضي غير موثّق كمصدر عام — عدّله حسب مواصفة المشروع)،
   ومفيش حكم «مطابق» من غير بيانات (كان بيطلع 0% و«مطابق» قبل أي إدخال). */
(function(){
var DEF=[1,1,5];
function wire(t){
  [].forEach.call(t.querySelectorAll('tbody tr'),function(tr){
    var cell=tr.cells[4];if(!cell)return;
    if(!cell.querySelector('input[data-lim]')){
      var i=[].indexOf.call(t.querySelectorAll('tbody tr'),tr);var saved=CC.limits?CC.limits('c117'):{};
      cell.innerHTML='<div style="display:flex;flex-direction:column;align-items:center;gap:2px"><span data-v class="text-[10px] font-bold text-muted-foreground"></span>'
       +'<label class="text-[9px] text-muted-foreground" title="الحد الأقصى المسموح — الافتراضي غير موثّق كمصدر عام">حد % <input data-lim data-cc-skip="1" type="text" inputmode="decimal" dir="ltr" class="input-engineering w-12 text-center text-[10px]" value="'+(saved[i]!=null?saved[i]:(DEF[i]!=null?DEF[i]:''))+'"></label></div>';
      cell.querySelector('input[data-lim]').addEventListener('input',function(){
        var ix=[].indexOf.call(t.querySelectorAll('tbody tr'),tr);
        if(CC.setLimit)CC.setLimit('c117',ix,CC.num(this.value));upd(t)});
    }
  });
  upd(t);
}
function upd(t){
  [].forEach.call(t.querySelectorAll('tbody tr'),function(tr){
    var c1=tr.cells[1]&&tr.cells[1].querySelector('input'),c2=tr.cells[2]&&tr.cells[2].querySelector('input'),cell=tr.cells[4];
    if(!c1||!c2||!cell)return;
    var b=CC.num(c1.value),a=CC.num(c2.value);
    var has=isFinite(b)&&b>0&&isFinite(a);
    var p=has?(b-a)/b*100:NaN;
    tr.cells[3].textContent=has?((Math.abs(p)>=10?String(Math.round(p)):p.toFixed(1))+'%'):'—';
    var inp=cell.querySelector('input[data-lim]'),lim=inp&&isFinite(CC.num(inp.value))?CC.num(inp.value):NaN;
    var v=cell.querySelector('[data-v]');if(!v)return;
    if(!has){v.className='text-[10px] font-bold text-muted-foreground';v.textContent='لا بيانات';return}
    if(!isFinite(lim)){v.className='text-[10px] font-bold text-muted-foreground';v.textContent='حدد الحد';return}
    var ok=p<=lim;
    v.className='text-[10px] font-bold '+(ok?'text-success':'text-destructive');
    v.textContent=ok?'مطابق':'غير مطابق';
  });
}
CC.wire(function(){CC.tables().forEach(wire)});
})();
