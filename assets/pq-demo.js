/* Demo data: loads sample records for a trial and removes exactly those records afterwards.
   Every demo record has an id starting with "demo-" (sites, pours, complaints, material tests). Nothing else is ever deleted.
   Users, schedules, notifications, settings and real records are never touched. */
(function(){
var PFX='demo-';
function ds(ms){var d=new Date(ms);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function plan(){
 var N=Date.now(),D=864e5,me=PQ.email(),nm=(PQ.me()&&PQ.me().name)||me,L=PQ.labPath();
 var yr=new Date().getFullYear(),cA='DEMO 2-A '+yr,cB='DEMO 1-A '+yr,d0=ds(N),dm1=ds(N-D),dm3=ds(N-3*D),dm28=ds(N-28*D),dp25=ds(N+25*D);
 var P=[];function add(path,f){P.push({path:path,f:f})}
 add(L+'/pq_sites/demo-site1',{name:'موقع تجريبي 1',project:'مشروع تجريبي 1',client:'عميل تجريبي',consultant:'استشاري تجريبي',prefix:'DM',active:true,demo:true});
 add(L+'/pq_sites/demo-site2',{name:'موقع تجريبي 2',project:'مشروع تجريبي 2',client:'عميل تجريبي 2',consultant:'',prefix:'DN',active:true,demo:true});
 var f1={client:'عميل تجريبي',project:'مشروع تجريبي 1',consultant:'استشاري تجريبي',ref:'REF-DEMO',structure:'سقف الدور الثالث',source:'المحطة',permit:'PM-DEMO',mix:'C40 / MX-DEMO',method:'سكوب من الخلاطة',receipt:d0,ambient:33,cement:'OPC',cementContent:380,spec28:40,tMin:25,tMax:35,sMin:100,sMax:140};
 var f2=Object.assign({},f1,{structure:'أعمدة البدروم',mix:'C35 / MX-DEMO2',receipt:dm28,cementContent:360,spec28:35,ambient:30});
 add(L+'/pq_pours/demo-pourA',{pourId:'DM-0001',disp:'DM-0001',date:d0,siteId:'demo-site1',site:'موقع تجريبي 1',project:'مشروع تجريبي 1',status:'open',remarks:'',plannedVol:45,createdAt:N,createdBy:me,createdByName:nm,techs:[me],techNames:(function(){var o={};o[me]=nm;return o})(),truckCount:4,totalQty:36,code:cA,codeSeq:2,codeYear:yr,agesPlan:{3:3,7:3,28:3},f:f1,demo:true});
 add(L+'/pq_pours/demo-pourB',{pourId:'DM-0000',disp:'DM-0000',date:dm28,siteId:'demo-site1',site:'موقع تجريبي 1',project:'مشروع تجريبي 1',status:'approved',remarks:'',createdAt:N-28*D,createdBy:me,createdByName:nm,truckCount:4,totalQty:30,code:cB,codeSeq:1,codeYear:yr,agesPlan:{28:3},f:f2,demo:true});
 var T=[
  {no:1,mixId:'MX-DEMO',qty:9,vol:9,plate:'أ ب ج 4521',load:'11:40',arr:'12:15',fin:'12:50',temp:27,slump:105,water:0,note:'',tempPlant:25,slumpPlant:120},
  {no:2,mixId:'MX-DEMO',qty:9,vol:9,plate:'أ ب ج 4521',load:'12:38',arr:'13:10',fin:'13:42',temp:29,slump:115,water:10,note:'إضافة مياه بموافقة الجودة',tempPlant:26,slumpPlant:125},
  {no:3,mixId:'MX-DEMO',qty:9,vol:9,plate:'د هـ و 7788',load:'13:55',arr:'14:20',fin:'14:47',temp:30,slump:130,water:0,note:'',tempPlant:27,slumpPlant:140,stopMin:15,stopReason:'عطل مضخة الموقع'},
  {no:4,mixId:'MX-DEMO',qty:9,vol:9,plate:'س ص ع 9901',load:'15:05',arr:'15:32',fin:'',temp:33,slump:150,water:0,note:'',tempPlant:28,slumpPlant:145,rejected:true,rejectReason:'هبوط أعلى من المسموح'}];
 T.forEach(function(t){t.byName=nm;t.demo=true;add(L+'/pq_pours/demo-pourA/trucks/'+t.no,t)});
 function cubes(path,arr){arr.forEach(function(c){add(path+'/cubes/'+c.n,c)})}
 var SA=[
  {id:'sA1',sampleCode:cA+' · 3d-A',group:cA,age:3,due:d0,stage:'broken',seq:1,truckNo:2,truckPlate:'أ ب ج 4521',loadAt:'13:42',siteId:'demo-site1',curePlace:'حوض 1',cureLog:[],pourId:'demo-pourA',results:[{code:cA+' · 3d-A1',weight:8.12,dims:'150×150×150',density:2403,loadKn:709,mpa:31.5},{code:cA+' · 3d-A2',weight:8.2,dims:'150×150×150',density:2427,loadKn:729,mpa:32.4},{code:cA+' · 3d-A3',weight:8.08,dims:'150×150×150',density:2391,loadKn:695,mpa:30.9}],avgMpa:31.6,sdMpa:0.8},
  {id:'sA2',sampleCode:cA+' · 7d-B',group:cA,age:7,due:d0,stage:'curing',seq:2,truckNo:3,truckPlate:'د هـ و 7788',loadAt:'14:47',siteId:'demo-site1',curePlace:'حوض 1',cureLog:[],pourId:'demo-pourA'},
  {id:'sA3',sampleCode:cA+' · 28d-C',group:cA,age:28,due:dp25,stage:'received',seq:3,truckNo:1,truckPlate:'أ ب ج 4521',loadAt:'12:50',siteId:'demo-site1',cureLog:[],pourId:'demo-pourA'}];
 var SB=[{id:'sB1',sampleCode:cB+' · 28d-A',group:cB,age:28,due:dm1,stage:'broken',seq:1,siteId:'demo-site1',curePlace:'حوض 2',cureLog:[],pourId:'demo-pourB',results:[{code:cB+' · 28d-A1',weight:8.1,dims:'150×150×150',density:2400,loadKn:821,mpa:36.5},{code:cB+' · 28d-A2',weight:8.15,dims:'150×150×150',density:2415,loadKn:837,mpa:37.2},{code:cB+' · 28d-A3',weight:8.05,dims:'150×150×150',density:2385,loadKn:806,mpa:35.8}]}];
 SA.forEach(function(s){var id=s.id;delete s.id;s.demo=true;var p=L+'/pq_pours/demo-pourA/sets/'+id;add(p,s);
  cubes(p,id==='sA1'?[{n:1,mpa:31.5,weight:8.12,loadKn:709},{n:2,mpa:32.4,weight:8.2,loadKn:729},{n:3,mpa:30.9,weight:8.08,loadKn:695}]:[{n:1},{n:2},{n:3}])});
 SB.forEach(function(s){var id=s.id;delete s.id;s.demo=true;var p=L+'/pq_pours/demo-pourB/sets/'+id;add(p,s);cubes(p,[{n:1,mpa:36.5,weight:8.1,loadKn:821},{n:2,mpa:37.2,weight:8.15,loadKn:837},{n:3,mpa:35.8,weight:8.05,loadKn:806}])});
 [{site:'موقع تجريبي 1',date:d0,type:'تأخير التوريد',status:'مفتوحة',text:'تأخير 45 دقيقة عن موعد وصول الخلاطة الثالثة'},{site:'موقع تجريبي 1',date:dm1,type:'جودة الخرسانة',status:'قيد المعالجة',text:'ملاحظة استشاري على نعومة السطح بعد الفك'},{site:'موقع تجريبي 2',date:dm3,type:'أخرى',status:'مغلقة',text:'طلب تغيير موعد التوريد الصباحي'}].forEach(function(c,i){c.byName=nm;c.demo=true;add(L+'/pq_complaints/demo-c'+i,c)});
 [{mat:'أسمنت',per:'يومي',date:d0,test:'القوام القياسي',result:27.5,limitMin:25,limitMax:30,note:''},{mat:'مياه',per:'شهري',date:dm1,test:'كلوريد المياه',result:420,limitMin:'',limitMax:500,note:'عينة خزان المحطة'},{mat:'إضافات',per:'يومي',date:d0,test:'نسبة الجرعة',result:1.2,limitMin:0.8,limitMax:1.0,note:'مراجعة المورد'}].forEach(function(m,i){m.byName=nm;m.demo=true;add(L+'/pq_mtests/demo-m'+i,m)});
 return P}
function isDemoPath(p){return /\/(pq_sites|pq_pours|pq_complaints|pq_mtests)\/demo-[A-Za-z0-9]+(\/|$)/.test(p)}
function split(p){var i=p.lastIndexOf('/');return[p.slice(0,i),p.slice(i+1)]}
function loaded(){return PQ.getDoc(PQ.labPath()+'/pq_pours/demo-pourA').then(function(d){return !!d},function(){return false})}
function seq(items,fn){return items.reduce(function(a,x){return a.then(function(){return fn(x)})},Promise.resolve())}
function load(){var P=plan();return seq(P,function(x){var s=split(x.path);return PQ.createDoc(s[0],s[1],x.f)})}
function clear(){var P=plan().filter(function(x){return isDemoPath(x.path)}).reverse();return seq(P,function(x){return PQ.delDoc(x.path)})}
function card(root,me){
 if(me.role!=='manager')return;
 var w=document.createElement('div');w.className='pq-card';w.style.marginTop='14px';
 w.innerHTML='<h3 style="margin:0 0 6px">بيانات تجريبية (ديمو)</h3><p class="pq-mut" style="margin:0 0 10px">للتجربة فقط: يحمّل مواقع وصبة وعينات وشكاوى واختبارات مواد تجريبية، وزر المسح يزيل الخاص به فقط. بياناتك الحقيقية لا تُمسّ.</p><div id="dm-st" class="pq-mut" style="margin-bottom:8px"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pq-btn gr" id="dm-load">تحميل الديمو</button><button class="pq-btn ghost" id="dm-clear">مسح الديمو</button></div>';
 root.appendChild(w);
 var st=w.querySelector('#dm-st'),bl=w.querySelector('#dm-load'),bc=w.querySelector('#dm-clear');
 function refresh(){loaded().then(function(on){st.textContent=on?'الديمو محمّل حاليا.':'الديمو غير محمّل، النظام فارغ.';bl.disabled=on;bc.disabled=!on})}
 function busy(t){st.textContent=t;bl.disabled=true;bc.disabled=true}
 function guard(){if(!navigator.onLine){alert('يجب اتصال بالإنترنت.');return false}return true}
 bl.onclick=function(){if(!guard())return;busy('جاري التحميل...');load().then(function(){location.reload()},function(e){alert('فشل التحميل: '+(e&&e.message||e));refresh()})};
 bc.onclick=function(){if(!guard())return;if(!confirm('مسح كل البيانات التجريبية؟ بياناتك الحقيقية لن تتأثر.'))return;busy('جاري المسح...');clear().then(function(){location.reload()},function(e){alert('فشل المسح: '+(e&&e.message||e));refresh()})};
 if(window.WSM_LIVE){bl.style.display='none';w.style.display='none';loaded().then(function(on){if(on){w.style.display='';st.textContent='توجد بيانات تجريبية قديمة في النظام. امسحها قبل بدء التشغيل الفعلي.'}})}
 refresh()}
window.PQDemo={plan:plan,isDemoPath:isDemoPath,load:load,clear:clear,card:card};
})();
