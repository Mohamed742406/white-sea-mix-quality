/* White Sea Mix real PDF export: html2canvas + jsPDF (both bundled in assets/, no CDN). Page cuts fall between rows/cards. */
(function(){
var base=(function(){var s=document.currentScript;return s?s.src.replace(/[^\/]*$/,''):'assets/'})();
function load(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function css(){if(document.getElementById('cc-pdf-css'))return;var l=document.createElement('link');l.id='cc-pdf-css';l.rel='stylesheet';l.href=base+'pdf-mode.css';l.media='all';document.head.appendChild(l)}
async function libs(){if(!window.html2canvas)await load(base+'html2canvas.min.js');if(!window.jspdf)await load(base+'jspdf.umd.min.js')}
function toast(t){var d=document.getElementById('cc-pdf-toast');if(!d){d=document.createElement('div');d.id='cc-pdf-toast';d.className='cc-noprint';d.style.cssText='position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 18px;border-radius:10px;font:13px sans-serif;z-index:99999;direction:rtl';document.body.appendChild(d)}d.textContent=t;d.style.display=t?'block':'none'}
/* opts: {target: element or selector, name: file name, prep(): optional (adds print-active classes), done(): optional cleanup} */
async function exportPDF(o){
 try{
  toast('جارٍ إنشاء PDF…');await libs();css();
  var T=typeof o.target==='string'?document.querySelector(o.target):o.target;
  document.body.classList.add('cc-pdf');if(o.prep)o.prep();
  await new Promise(function(r){setTimeout(r,250)});
  var W=T.scrollWidth||794;
  var cv=await html2canvas(T,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false,windowWidth:794,onclone:function(doc){
   /* inputs/selects as plain text so values are not clipped */
   [].forEach.call(doc.querySelectorAll('input,textarea,select'),function(e){
     if(e.type==='checkbox'||e.type==='radio'||e.type==='hidden'||e.type==='button')return;
     var v=e.tagName==='SELECT'?(e.options[e.selectedIndex]?e.options[e.selectedIndex].text:''):e.value;
     var d=doc.createElement('div');d.textContent=v||'';var cs=doc.defaultView.getComputedStyle(e);
     d.style.cssText='box-sizing:border-box;width:'+(e.offsetWidth||0)+'px;min-height:'+(e.offsetHeight||0)+'px;display:flex;align-items:center;padding:0 10px;border:1px solid #999;border-radius:8px;background:#fff;color:#000;font:'+cs.font+';direction:'+cs.direction+';text-align:'+cs.textAlign+';white-space:pre-wrap;overflow:hidden';
     if(!v)d.style.color='#999';
     e.parentNode.replaceChild(d,e)})}});
  var tb=T.getBoundingClientRect(),sc=cv.width/tb.width;
  /* safe cut positions: bottoms of rows and cards */
  var cuts=[];[].forEach.call(T.querySelectorAll('tr,.glass-card,.print-keep,.iso-footer,[class*="rounded"][class*="border"],.space-y-4>div,.space-y-3>div'),function(e){var r=e.getBoundingClientRect();if(r.height>2&&!(e.closest&&e.closest('thead')))cuts.push((r.bottom-tb.top)*sc)});
  cuts.sort(function(a,b){return a-b});
  var jsPDF=window.jspdf.jsPDF,pdf=new jsPDF({unit:'mm',format:'a4',orientation:'portrait'});
  var PW=210,PH=297,M=8,cw=PW-2*M,ph=PH-2*M,pxPerMm=cv.width/cw,pagePx=ph*pxPerMm,y=0,first=true;
  while(y<cv.height-2){
   var end=y+pagePx;
   if(end<cv.height){var best=-1;for(var i=0;i<cuts.length;i++){if(cuts[i]>y+pagePx*0.55&&cuts[i]<=end)best=cuts[i]}if(best>0)end=best}else end=cv.height;
   var h=Math.max(1,Math.round(end-y)),pc=document.createElement('canvas');pc.width=cv.width;pc.height=h;
   var cx=pc.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,pc.width,h);cx.drawImage(cv,0,Math.round(y),cv.width,h,0,0,cv.width,h);
   if(!first)pdf.addPage();first=false;
   pdf.addImage(pc.toDataURL('image/jpeg',0.92),'JPEG',M,M,cw,h/pxPerMm);
   y=end;
  }
  var pages=pdf.getNumberOfPages();
  if(window.CC_PDF_TEST){window.CC_PDF_TEST(pdf);return pdf.getNumberOfPages()}
  pdf.save((o.name||'report')+'.pdf');
  toast('تم إنشاء PDF ('+pages+' صفحات)');setTimeout(function(){toast('')},2500);
  return pages;
 }catch(e){toast('تعذر إنشاء PDF: '+e.message);setTimeout(function(){toast('')},4000);console.error(e)}
 finally{document.body.classList.remove('cc-pdf');if(o.done)o.done()}
}
window.CCPDF={export:exportPDF};
})();
