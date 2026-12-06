/* Keeps the typed inputs of the statistics tab on this device (key cc-stats), restored after a page reload. */
(function(){
var PG=(location.pathname.split('/').pop()||'').replace('.html','');
if(PG!=='stats'||!window.CCk)return;
var KEY='cc-stats';
function fields(){return [].slice.call(document.querySelectorAll('input,select,textarea')).filter(function(e){return e.type!=='file'&&e.type!=='button'&&e.type!=='hidden'&&!e.closest('#cc-tabbar,header,#cc-rep-dlg')&&!e.hasAttribute('data-cc-skip')})}
function kf(e,i){return e.id?('#'+e.id):('n'+i)}
function save(){try{var o={},any=false;fields().forEach(function(e,i){var v=(e.type==='checkbox'||e.type==='radio')?(e.checked?'1':'0'):e.value;o[kf(e,i)]=v;if(!(e.type==='checkbox'||e.type==='radio')&&e.tagName!=='SELECT'&&e.type!=='date'&&v!=='')any=true});if(any)CCk.s(KEY,JSON.stringify(o));else CCk.d(KEY)}catch(x){}}
var setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
function restore(){var o=null;try{o=JSON.parse(CCk.g(KEY)||'null')}catch(x){}if(!o)return;
 fields().forEach(function(e,i){var k=kf(e,i);if(!(k in o))return;var v=o[k];
  if(e.type==='checkbox'||e.type==='radio'){e.checked=v==='1'}else if(e.tagName==='SELECT'||e.tagName==='TEXTAREA'){e.value=v}else setter.call(e,v);
  e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})}
var t;function later(){clearTimeout(t);t=setTimeout(save,250)}
window.addEventListener('load',function(){setTimeout(function(){restore();document.addEventListener('input',later,true);document.addEventListener('change',later,true)},500)});
})();
