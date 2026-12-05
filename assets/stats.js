/* Statistics tab core. Source: ECP 203-2025 Chapter 8 (clauses 8-8, 8-9, 8-13; Tables 8-3 to 8-7) and Chapter 2 Table 2-30 (required average strength). */
(function(g){
var D={2:1.128,3:1.693,4:2.059,5:2.326,6:2.534}; /* Table 8-4 (n=2 only after a drop, footnote) */
function mean(a){return a.reduce(function(x,y){return x+y},0)/a.length}
function sd(a){var m=mean(a),s=0;a.forEach(function(x){s+=(x-m)*(x-m)});return Math.sqrt(s/(a.length-1))} /* n-1 */
function cov(a){return sd(a)/mean(a)*100}
var T83=[8,11,14,17],T85=[3.5,4.5,6.0,7.5],T86=[7.5,10.0,12.5,15.0];
function grade(v,lim){for(var i=0;i<lim.length;i++)if(v<lim[i])return i;return 4}
/* clause 8-8: each test result is the mean of at least 3 cubes of one batch. */
function accept(fcu,tests){var lowFail=[],avgFail=[],below=0;
 tests.forEach(function(t,i){if(t<0.9*fcu)lowFail.push(i);if(t<fcu)below++;if(i>=2&&mean(tests.slice(i-2,i+1))<fcu)avgFail.push(i)});
 var share=tests.length?below/tests.length*100:0;
 return{lowFail:lowFail,avgFail:avgFail,below:below,share:share,okA:!lowFail.length&&share<=5,okB:!avgFail.length&&tests.length>=3,ok:!lowFail.length&&share<=5&&!avgFail.length&&tests.length>=3}}
/* clause 8-9-2 within batch: groups of >=3 cubes, drop cubes more than 20% from the group mean. */
function within(groups){var Rs=[],ds=[],means=[],dropped=0;
 groups.forEach(function(a){if(a.length<3)return;var m=mean(a),k=a.filter(function(v){return Math.abs(v-m)<=0.20*m});dropped+=a.length-k.length;if(k.length<2||!D[k.length])return;
  Rs.push(Math.max.apply(null,k)-Math.min.apply(null,k));ds.push(D[k.length]);means.push(mean(k))});
 if(!Rs.length)return null;
 var s1=mean(Rs.map(function(r,i){return r/ds[i]})),xb=mean(means);return{n:Rs.length,s1:s1,V1:s1/xb*100,dropped:dropped,means:means}}
g.CCSTAT={mean:mean,sd:sd,cov:cov,accept:accept,within:within,grade:grade,T83:T83,T85:T85,T86:T86,D:D};
})(typeof window!=="undefined"?window:module.exports);
