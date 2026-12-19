/* pq-sample.js — بيانات نموذج تجريبي لصفحة الكود (رابط QR تجريبي).
   لا تقرأ ولا تكتب أي شيء في قاعدة البيانات، ولا تخص أي صبة حقيقية.
   تُفتح بالكود: pq-view.html?s=wsm-demo */
(function(){
if(window.PQSample)return;
var TOKEN='wsm-demo';
function isDemo(t){return String(t||'').trim().toLowerCase()===TOKEN}
function sig(path){
 var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 64"><path d="'+path+'" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
var S1=sig('M12 46 C 34 10, 58 56, 82 30 S 126 8, 148 42 S 184 22, 204 34');
var S2=sig('M14 40 C 30 52, 44 12, 66 34 S 104 52, 126 22 S 168 46, 202 26 M40 50 C 74 44, 110 52, 150 40');
var S3=sig('M10 36 C 26 14, 46 50, 70 36 S 106 14, 128 40 S 164 50, 196 24');
var SIG={
 tech:{img:S1,byName:'م. أحمد سامي',by:'tech@demo',at:new Date(2026,11,16,9,15).getTime()},
 plant:{img:S2,byName:'م. محمود عبد الله',by:'plant@demo',at:new Date(2026,11,16,11,40).getTime()},
 quality:{img:S3,byName:'م. محمد أحمد',by:'quality@demo',at:new Date(2026,11,16,13,5).getTime()},
 labtech:{img:S3,byName:'م. سامي فتحي',by:'labtech@demo',at:new Date(2026,11,16,12,20).getTime()}
};
var TRUCKS=[
 {no:1,plate:'أ ب ج 4521',qty:9,vol:9,load:'07:40',arr:'08:15',start:'08:22',fin:'08:55',temp:29,slump:110,cube:2,note:''},
 {no:2,plate:'د هـ و 7788',qty:9,vol:9,load:'08:35',arr:'09:10',start:'09:16',fin:'09:48',temp:31,slump:125,cube:2,note:'إضافة مياه 8 لتر بموافقة الجودة'},
 {no:3,plate:'ز ح ط 1043',qty:9,vol:9,load:'09:30',arr:'10:05',start:'10:12',fin:'10:44',temp:30,slump:120,cube:2,note:''}
];
function res(weight,density,loadKn,mpa){return {weight:weight,density:density,loadKn:loadKn,mpaDev:mpa,mpa:mpa,area:22500}}
var SETS=[
 {_id:'demo-set-7',sampleCode:'WSM 4-A 2026 · 7d',age:7,count:3,stage:'broken',due:'2026-11-25',
  history:[{stage:'cast',at:new Date(2026,10,18,11,0).getTime(),byName:'م. أحمد سامي'},{stage:'broken',at:new Date(2026,10,25,10,30).getTime(),byName:'م. سامي فتحي'}],
  avgMpa:27.1,sdMpa:0.7,
  results:[res(8.06,2388,596.3,26.5),res(8.04,2382,625.5,27.8),res(8.08,2394,609.8,27.1)]},
 {_id:'demo-set-28',sampleCode:'WSM 4-A 2026 · 28d',age:28,count:3,stage:'broken',due:'2026-12-16',
  history:[{stage:'cast',at:new Date(2026,10,18,11,0).getTime(),byName:'م. أحمد سامي'},{stage:'broken',at:new Date(2026,11,16,10,45).getTime(),byName:'م. سامي فتحي'}],
  avgMpa:38.5,sdMpa:0.6,
  results:[res(8.05,2385,864.0,38.4),res(8.07,2391,852.8,37.9),res(8.02,2376,879.8,39.1)]}
];
var POUR={
 _id:'demo-pour-1',_path:'station_labs/wsm-main/pq_pours/demo-pour-1',
 pourId:'WSM-0004',disp:'WSM-0004',code:'WSM 4-A 2026',codeSeq:4,codeYear:2026,
 date:'2026-11-18',status:'closed',totalQty:27,plannedVol:27,truckCount:3,
 site:'موقع النموذج — محور A',siteId:'demo-site',
 element:'سقف الدور الثالث',grade:'C40',
 techs:['demo-tech'],techNames:{'demo-tech':'م. أحمد سامي'},
 f:{client:'عميل تجريبي',project:'مشروع النموذج',structure:'سقف الدور الثالث — محور A إلى C',mix:'C40 / MX-41',
    cement:'CEM I 42.5 N',cementContent:380,spec28:40,ref:'REF-DEMO-04',permit:'PM-DEMO-04',
    method:'سكوب من الخلاطة',ambient:33,source:'المحطة',tMin:25,tMax:35,sMin:100,sMax:140},
 sigs:SIG
};
function coll(path){
 path=String(path||'');
 if(/\/trucks$/.test(path))return TRUCKS.map(function(t){return Object.assign({},t,{_path:'demo/trucks/'+t.no})});
 if(/\/sets$/.test(path))return SETS.map(function(s){return Object.assign({},s,{_path:'demo/sets/'+s._id})});
 if(/\/cubes$/.test(path)){var m=path.match(/sets\/([^\/]+)\/cubes$/);var id=m?m[1]:'';var st=SETS.filter(function(x){return x._id===id})[0];if(!st)return [];return (st.results||[]).map(function(r,i){return {no:i+1,_id:id+'-c'+(i+1),_path:'demo/sets/'+id+'/cubes/c'+(i+1),mpa:r.mpa,mpaDev:r.mpaDev,weight:r.weight,density:r.density,loadKn:r.loadKn,area:22500}})}
 if(/\/photos$/.test(path))return [];
 return [];
}
window.PQSample={token:TOKEN,isDemo:isDemo,pour:function(){return Object.assign({},POUR)},trucks:function(){return TRUCKS.slice()},sets:function(){return SETS.map(function(s){return Object.assign({},s)})},coll:coll,sigs:SIG};
})();
