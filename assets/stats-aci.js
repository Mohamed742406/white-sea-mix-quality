/* Statistics tab core. Sources: ACI 214R-11 (4-1..4-6, Tables 4.1, 5.1, 5.2, 5.3, 5.4), ACI 301M-20 1.7.6.1, ACI 318-19 26.12.3.1 */
(function(g){
var D2={2:1.128,3:1.693,4:2.059}; /* Table 4.1 */
var Z={0.52:30,0.67:25,0.84:20,1.00:15.9,1.04:15,1.28:10,1.65:5,1.96:2.5,2.00:2.3,2.33:1,2.58:0.5,3.00:0.13}; /* Table 5.4: z -> % below */
function mean(a){return a.reduce(function(x,y){return x+y},0)/a.length}
function sd(a){var m=mean(a),s=0;a.forEach(function(x){s+=(x-m)*(x-m)});return Math.sqrt(s/(a.length-1))} /* 4-2 */
function cov(a){return sd(a)/mean(a)*100} /* 4-4 */
function pooled(sets){var n=0,s=0;sets.forEach(function(a){var k=a.length-1;n+=k;s+=k*Math.pow(sd(a),2)});return Math.sqrt(s/n)} /* 4-3 */
/* Table 5.1 — ACI 318/214R يسمحوا بالاستكمال الخطي بين القيم، والكود كان بياخد قيمة الشريحة الأعلى
   (أكثر تحفظًا لكن مش القيمة الصح: عند n=19 الناتج 1.16 بدل 1.096) */
function modFactor(n){if(n>=30)return 1.00;if(n<15)return null;
 var T=[[15,1.16],[20,1.08],[25,1.03],[30,1.00]];
 for(var i=0;i<T.length-1;i++){if(n>=T[i][0]&&n<=T[i+1][0]){var a=T[i],b=T[i+1];return a[1]+(b[1]-a[1])*(n-a[0])/(b[0]-a[0])}}
 return null}
function fcrNoData(fc){return fc<21?fc+7:fc<=35?fc+8.3:1.1*fc+5} /* 301M-20, MPa */
/* Table 5.3 equations. mode "V" (coefficient of variation, %) or "s" (std dev). crit: 1,2,3,4. k: 3.5 MPa (crit 3) or 0.90 (crit 4). n for crit 2 */
function fcrReq(fc,crit,z,x,mode,n,k){var v=mode==="V"?x/100:null,t=mode==="V"?v:x;
 if(mode==="V"){ if(crit==1)return fc/(1-z*v); if(crit==2)return fc/(1-z*v/Math.sqrt(n)); if(crit==3)return (fc-k)/(1-z*v); return k*fc/(1-z*v);}
 if(crit==1)return fc+z*x; if(crit==2)return fc+z*x/Math.sqrt(n); if(crit==3)return (fc-k)+z*x; return k*fc+z*x;}
function accept(fc,tests){ /* 301M 1.7.6.1 / 318-19 26.12.3.1: tests = strength-test averages, in order */
 var lim=fc<=35?fc-3.5:0.9*fc,avgFail=[],lowFail=[];
 tests.forEach(function(t,i){if(t<lim)lowFail.push(i);if(i>=2&&mean(tests.slice(i-2,i+1))<fc)avgFail.push(i)});
 return{minIndividual:lim,ok:!avgFail.length&&!lowFail.length&&tests.length>=3,avgFail:avgFail,lowFail:lowFail}}
g.CCSTAT_ACI={mean:mean,sd:sd,cov:cov,pooled:pooled,modFactor:modFactor,fcrNoData:fcrNoData,fcrReq:fcrReq,accept:accept,d2:D2};
})(typeof window!=="undefined"?window:module.exports);
