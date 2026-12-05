/* BS tab calculations. Durability limits: BS 8500-1:2015+A2:2019 Tables A.4, A.5, A.7, A.9. Proportioning: BRE "Design of normal concrete mixes" (2nd ed.) Tables 2, 3, Figs 3-6.
   Fig 4, 5, 6 are digitised from the page images: APPROXIMATE. */
(function(){
var B=window.CCBS;if(!B)return;
var T2={'42.5':{unc:{3:22,7:30,28:42,91:49},cr:{3:27,7:36,28:49,91:56}},'52.5':{unc:{3:29,7:37,28:48,91:54},cr:{3:34,7:43,28:55,91:61}}};
var T3={10:{unc:[150,180,205,225],cr:[180,205,230,250]},20:{unc:[135,160,180,195],cr:[170,190,210,225]},40:{unc:[115,140,160,175],cr:[155,175,190,205]}};
var A7=[[0.70,240,240,260,280],[0.65,260,240,280,300],[0.60,300,280,320,340],[0.60,280,260,300,320],[0.55,300,280,320,340],[0.55,320,300,340,360],[0.50,320,300,340,360],[0.50,340,320,360,380],[0.45,340,320,360,360],[0.45,360,340,380,380],[0.40,380,360,380,380],[0.35,380,380,380,380]];
var XF={XF1:{wc:0.60,air:[4.0,4.5,5.5,6.5],cemAir:[260,280,300,320],noAir:{cls:'C28/35 or LC28/31',wc:0.60,cem:[260,280,300,320]},cl:'C25/30',alt:'PAV1 and RC28/35'},
 XF2:{wc:0.60,air:[4.0,4.5,5.5,6.5],cemAir:[260,280,300,320],noAir:{cls:'C32/40 or LC32/35',wc:0.55,cem:[280,300,320,340]},cl:'C25/30',alt:'PAV1 and RC32/40'},
 XF3:{wc:0.60,air:[4.0,4.5,5.5,6.5],cemAir:[260,280,300,320],noAir:{cls:'C40/50 or LC40/44',wc:0.45,cem:[320,340,360,360]},cl:'C25/30',alt:'PAV1 and RC40/50XF',agg:true,exc:true},
 XF4:{wc:0.55,air:[4.0,4.5,5.5,6.5],cemAir:[280,300,320,340],noAir:{cls:'C40/50 or LC40/44',wc:0.45,cem:[320,340,360,360]},cl:'C28/35',alt:'PAV1 and RC40/50XF',agg:true,exc:true}};
function clsNum(c){var m=/^C(\d+)\/(\d+)/.exec(c||'');return m?{cyl:+m[1],cube:+m[2]}:null;}
/* A.4/A.5 lookup: returns rows for the exposure class, working life and cover */
function groups(life,exp){var t=life>=100?'A.5':'A.4',o=[];Object.keys(B.A45).forEach(function(k){var p=k.split('|');if(p[0]===t&&p[1]===exp)o.push(p[2]);});return o;}
function covers(life,exp,grp){var t=life>=100?'A.5':'A.4',d=B.A45[t+'|'+exp+'|'+grp];return d?Object.keys(d).map(Number).sort(function(a,b){return a-b}):[];}
function cell(life,exp,grp,cov){var t=life>=100?'A.5':'A.4',d=B.A45[t+'|'+exp+'|'+grp];if(!d)return undefined;return d[String(cov)];}
function a7(wc,cem20,size){var i=size>=40?2:size===14?3:size===10?4:-1;if(size===20)return cem20;if(i<0)return null;var r=A7.filter(function(x){return Math.abs(x[0]-wc)<1e-9&&x[1]===cem20})[0];return r?r[i]:null;}
function lerp(a,b,t){return a+(b-a)*t;}
/* Fig 4 */
var W4=[0.4,0.5,0.6,0.7,0.8,0.9];
function crv(i,w){var c=B.F4[i],k;if(w<=0.5){k=0;}else k=Math.min(4,Math.floor((w-0.4)/0.1+1e-9));k=Math.max(0,Math.min(4,k));var a=c[k],b=c[k+1],t=(w-W4[k])/0.1;return Math.exp(lerp(Math.log(a),Math.log(b),t));}
var S0=B.F4.map(function(r){return r[1]});
function fam(s0,w){s0=Math.max(S0[S0.length-1],Math.min(S0[0],s0));var i=0;while(i<S0.length-2&&s0<S0[i+1])i++;var t=(S0[i]-s0)/(S0[i]-S0[i+1]);return Math.exp(lerp(Math.log(crv(i,w)),Math.log(crv(i+1,w)),t));}
function wcFor(f,s0){var lo=0.3,hi=0.9;if(f>=fam(s0,lo))return {w:lo,out:'low'};if(f<=fam(s0,hi))return {w:hi,out:'high'};for(var n=0;n<60;n++){var m=(lo+hi)/2;if(fam(s0,m)>f)lo=m;else hi=m;}return {w:(lo+hi)/2,out:(lo+hi)/2<0.4?'ext':''};}
/* Fig 5 */
function density(rd,W){var F=B.F5.slice().sort(function(a,b){return a[0]-b[0]}),r=Math.max(2.4,Math.min(2.9,rd)),v=F.map(function(x){return x[1]+(x[2]-x[1])*(W-100)/160});var i=Math.min(4,Math.floor((r-2.4)/0.1+1e-9));return lerp(v[i],v[i+1],(r-F[i][0])/0.1);}
/* Fig 6 */
var P6=[15,40,60,80,100];
function fines(size,sl,wc,p600){var pan=B.F6[size+'_'+sl];if(!pan)return null;var ys=pan.map(function(c){return c[0]+(c[1]-c[0])*(wc-0.2)/0.6});p=Math.max(15,Math.min(100,p600));var i=0;while(i<3&&p>P6[i+1])i++;return lerp(ys[i],ys[i+1],(p-P6[i])/(P6[i+1]-P6[i]));}
function sd(fc,data){if(data!=null)return data;return fc<20?0.4*fc:8;}
function r5(x){return Math.round(x/5)*5;}
window.CCBSC={T2:T2,T3:T3,XF:XF,clsNum:clsNum,groups:groups,covers:covers,cell:cell,a7:a7,wcFor:wcFor,fam:fam,density:density,fines:fines,sd:sd,r5:r5,S0:S0};
})();
