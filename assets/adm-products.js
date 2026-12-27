/* منتجات الإضافات اللي المستخدم بيضيفها بنفسه (شاشة تصميم الخلطة).
   التخزين: مجموعة pq_adm_products جوه قاعدة المعمل على Firestore (نفس مسار الصبات) لو PQ متاح،
   ومعه نسخة محلية cc-adm-products عشان القائمة تظهر فورًا وتشتغل أوفلاين.
   المنتج بدون داتا شيت مرفوعة بيفضل computationEnabled=false ومش بيدخل أي حساب. */
window.ADMP=(function(){
var KEY='cc-adm-products';
var KINDS={WRA:'ملدن عادي WRA',HRWRA:'ملدن فائق HRWRA',RETARDER:'مؤخر شك',ACCELERATOR:'معجل شك',SCM:'إضافة معدنية'};
function mirror(){try{return JSON.parse((CCk.g(KEY)||'[]'))||[]}catch(e){return[]}}
function setMirror(a){try{CCk.s(KEY,JSON.stringify(a))}catch(e){}}
function coll(){return (window.PQ&&PQ.labPath)?PQ.labPath()+'/pq_adm_products':null}
function canCloud(){return !!(window.PQ&&PQ.listColl&&PQ.createDoc&&navigator.onLine)}
function who(){
 try{var u=window.PQ&&PQ.me&&PQ.me();if(u)return u.email||u.name||''}catch(e){}
 try{return (JSON.parse((CCk.g('cc-mix')||'null')||'{}').who)||''}catch(e){}
 return '';
}
function norm(r){
 var p={id:r.id||r._id||('u-'+Math.random().toString(36).slice(2,9)),name:r.name||'',kind:r.kind||'HRWRA',
  astm:(r.astm||''),scmType:(r.scmType||''),min:Number(r.min),max:Number(r.max),unit:r.unit||'litre',
  tdsName:r.tdsName||'',tdsSize:r.tdsSize||0,tdsData:r.tdsData||'',
  enteredBy:r.enteredBy||'',enteredAt:r.enteredAt||0,userAdded:true,
  group:'mix',engineRoute:(r.kind==='SCM'?'supplementary_cementitious_material':'ordinary_concrete_admixture')};
 p.astmC494Types=(p.astm||'').split(/[^A-Z]+/).filter(function(x){return x&&x.length<=1});
 var hasRange=isFinite(p.min)&&isFinite(p.max)&&p.min>0&&p.max>=p.min;
 p.source=p.tdsData?'datasheet':(hasRange?'user':'none');
 p.computationEnabled=hasRange;
 p.dosage={min:p.min,max:p.max,inputUnit:p.unit,referenceBasis:'cement_kg',referenceAmount:100,
  display:(hasRange?(p.min+' – '+p.max+(p.unit==='litre'?' لتر لكل 100 كجم مواد أسمنتية':'% من وزن المواد الأسمنتية')):'بدون مدى')};
 return p;
}
function list(){
 var m=mirror();
 if(!canCloud())return Promise.resolve(m.map(norm));
 return PQ.listColl(coll(),200).then(function(rs){
  var a=(rs||[]).map(norm);setMirror(a);return a;
 }).catch(function(){return m.map(norm)});
}
function save(p){
 var rec={id:p.id,name:p.name,kind:p.kind,astm:p.astm,scmType:p.scmType||'',min:p.min,max:p.max,unit:p.unit,
  tdsName:p.tdsName||'',tdsSize:p.tdsSize||0,tdsData:p.tdsData||'',updatedAt:Date.now(),userAdded:true,
  enteredBy:p.enteredBy||who(),enteredAt:p.enteredAt||Date.now()};
 var m=mirror(),found=false;
 m=m.map(function(x){if(x.id===rec.id){found=true;return rec}return x});
 if(!found)m.push(rec);
 setMirror(m);
 var out=Promise.resolve(rec);
 if(canCloud()){
  out=(found?PQ.patchDoc(coll()+'/'+rec.id,rec):PQ.createDoc(coll(),rec.id,rec)).then(function(){return rec}).catch(function(){return rec});
 }
 return out.then(function(){return norm(rec)});
}
function del(id){
 setMirror(mirror().filter(function(x){return x.id!==id}));
 if(canCloud())return PQ.delDoc(coll()+'/'+id).catch(function(){return true}).then(function(){return true});
 return Promise.resolve(true);
}
return {list:list,save:save,del:del,norm:norm,KINDS:KINDS,KEY:KEY,canCloud:canCloud};
})();
