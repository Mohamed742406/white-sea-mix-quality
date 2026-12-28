/* White Sea Mix mix design page: form, validation and calculation.
   Calculation tables/functions are the original ACI 211.1 code, copied unchanged. */
(function(){
var HEAD=["<button class=\"w-full flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors\"><div class=\"step-badge bg-accent text-accent-foreground\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-lightbulb w-4 h-4\"><path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"></path><path d=\"M9 18h6\"></path><path d=\"M10 22h4\"></path></svg></div><div class=\"flex-1 text-right\"><span class=\"font-bold text-sm text-foreground block\">\u0645\u0631\u062c\u0639 \u0633\u0631\u064a\u0639 \u2014 ACI 211.1-22</span><span class=\"text-[11px] text-muted-foreground font-mono\">Typical values for common concrete elements</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down w-5 h-5 text-muted-foreground transition-transform\"><path d=\"m6 9 6 6 6-6\"></path></svg></button>", "<button class=\"w-full flex items-center gap-3 p-5 hover:bg-muted/30 transition-colors text-right\"><div class=\"step-badge flex-shrink-0\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-flask-conical w-4 h-4\"><path d=\"M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2\"></path><path d=\"M8.5 2h7\"></path><path d=\"M7 16h10\"></path></svg></div><div class=\"flex-1 text-right\"><div class=\"flex items-center gap-2 flex-wrap\"><span class=\"font-bold text-base text-foreground\">\u0645\u062a\u0637\u0644\u0628\u0627\u062a \u0627\u0644\u062a\u0635\u0645\u064a\u0645</span></div><span class=\"text-[11px] text-muted-foreground font-mono\">Design Requirements \u2014 ACI 211.1-22</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down w-5 h-5 text-muted-foreground transition-transform flex-shrink-0\"><path d=\"m6 9 6 6 6-6\"></path></svg></button>", "<button class=\"w-full flex items-center gap-3 p-5 hover:bg-muted/30 transition-colors text-right\"><div class=\"step-badge flex-shrink-0\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-flame w-4 h-4\"><path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\"></path></svg></div><div class=\"flex-1 text-right\"><div class=\"flex items-center gap-2 flex-wrap\"><span class=\"font-bold text-base text-foreground\">\u0646\u0648\u0639 \u0627\u0644\u0623\u0633\u0645\u0646\u062a \u0648\u0637\u0631\u064a\u0642\u0629 \u0627\u0644\u0645\u0639\u0627\u0644\u062c\u0629</span></div><span class=\"text-[11px] text-muted-foreground font-mono\">Cement Type &amp; Curing \u2014 ASTM C150 / ACI 308R</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down w-5 h-5 text-muted-foreground transition-transform flex-shrink-0\"><path d=\"m6 9 6 6 6-6\"></path></svg></button>", "<button class=\"w-full flex items-center gap-3 p-5 hover:bg-muted/30 transition-colors text-right\"><div class=\"step-badge flex-shrink-0\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-shield w-4 h-4\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"></path></svg></div><div class=\"flex-1 text-right\"><div class=\"flex items-center gap-2 flex-wrap\"><span class=\"font-bold text-base text-foreground\">\u062c\u0648\u062f\u0629 \u0627\u0644\u0645\u0648\u0627\u062f \u0648\u062a\u0623\u062b\u064a\u0631\u0647\u0627 \u0639\u0644\u0649 \u0627\u0644\u062e\u0644\u0637\u0629</span></div><span class=\"text-[11px] text-muted-foreground font-mono\">Material Quality \u2014 Dynamic Algorithm Inputs</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down w-5 h-5 text-muted-foreground transition-transform flex-shrink-0\"><path d=\"m6 9 6 6 6-6\"></path></svg></button>", "<button class=\"w-full flex items-center gap-3 p-5 hover:bg-muted/30 transition-colors text-right\"><div class=\"step-badge flex-shrink-0\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-mountain w-4 h-4\"><path d=\"m8 3 4 8 5-5 5 15H2L8 3z\"></path></svg></div><div class=\"flex-1 text-right\"><div class=\"flex items-center gap-2 flex-wrap\"><span class=\"font-bold text-base text-foreground\">\u0627\u0644\u0631\u0643\u0627\u0645 \u0627\u0644\u062e\u0634\u0646</span></div><span class=\"text-[11px] text-muted-foreground font-mono\">Coarse Aggregate \u2014 ASTM C127 / C29</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down w-5 h-5 text-muted-foreground transition-transform flex-shrink-0\"><path d=\"m6 9 6 6 6-6\"></path></svg></button>", "<button class=\"w-full flex items-center gap-3 p-5 hover:bg-muted/30 transition-colors text-right\"><div class=\"step-badge flex-shrink-0\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-hammer w-4 h-4\"><path d=\"m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9\"></path><path d=\"m18 15 4-4\"></path><path d=\"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5\"></path></svg></div><div class=\"flex-1 text-right\"><div class=\"flex items-center gap-2 flex-wrap\"><span class=\"font-bold text-base text-foreground\">\u0627\u0644\u0631\u0643\u0627\u0645 \u0627\u0644\u0646\u0627\u0639\u0645 (\u0627\u0644\u0631\u0645\u0644)</span></div><span class=\"text-[11px] text-muted-foreground font-mono\">Fine Aggregate \u2014 ASTM C128</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down w-5 h-5 text-muted-foreground transition-transform flex-shrink-0\"><path d=\"m6 9 6 6 6-6\"></path></svg></button>", "<button class=\"w-full flex items-center gap-3 p-5 hover:bg-muted/30 transition-colors text-right\"><div class=\"step-badge flex-shrink-0\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-layers w-4 h-4\"><path d=\"m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z\"></path><path d=\"m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65\"></path><path d=\"m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65\"></path></svg></div><div class=\"flex-1 text-right\"><div class=\"flex items-center gap-2 flex-wrap\"><span class=\"font-bold text-base text-foreground\">\u0627\u0644\u0625\u0636\u0627\u0641\u0627\u062a \u0627\u0644\u0645\u0639\u062f\u0646\u064a\u0629 (SCM)</span></div><span class=\"text-[11px] text-muted-foreground font-mono\">Supplementary Cementitious Materials \u2014 ACI 232/233/234</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down w-5 h-5 text-muted-foreground transition-transform flex-shrink-0\"><path d=\"m6 9 6 6 6-6\"></path></svg></button>", "<button class=\"w-full flex items-center gap-3 p-5 hover:bg-muted/30 transition-colors text-right\"><div class=\"step-badge flex-shrink-0\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-beaker w-4 h-4\"><path d=\"M4.5 3h15\"></path><path d=\"M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3\"></path><path d=\"M6 14h12\"></path></svg></div><div class=\"flex-1 text-right\"><div class=\"flex items-center gap-2 flex-wrap\"><span class=\"font-bold text-base text-foreground\">\u0627\u0644\u0625\u0636\u0627\u0641\u0627\u062a \u0627\u0644\u0643\u064a\u0645\u064a\u0627\u0626\u064a\u0629</span></div><span class=\"text-[11px] text-muted-foreground font-mono\">Chemical Admixtures \u2014 ASTM C494 / ACI 212.3R</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down w-5 h-5 text-muted-foreground transition-transform flex-shrink-0\"><path d=\"m6 9 6 6 6-6\"></path></svg></button>", "<button class=\"w-full flex items-center gap-3 p-5 hover:bg-muted/30 transition-colors text-right\"><div class=\"step-badge flex-shrink-0\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-dollar-sign w-4 h-4\"><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\"></line><path d=\"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6\"></path></svg></div><div class=\"flex-1 text-right\"><div class=\"flex items-center gap-2 flex-wrap\"><span class=\"font-bold text-base text-foreground\">\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0645\u0648\u0627\u062f</span></div><span class=\"text-[11px] text-muted-foreground font-mono\">Material Prices \u2014 \u0644\u0644\u062a\u0642\u0631\u064a\u0631 \u0627\u0644\u0627\u0642\u062a\u0635\u0627\u062f\u064a \u0641\u0642\u0637</span></div><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chevron-down w-5 h-5 text-muted-foreground transition-transform flex-shrink-0\"><path d=\"m6 9 6 6 6-6\"></path></svg></button>"];
var QR="<div class=\"px-5 pb-4 border-t border-border/50 pt-3 overflow-x-auto\" dir=\"rtl\"><table class=\"w-full text-xs border-collapse\"><thead><tr class=\"bg-muted/50 border-b border-border\"><th class=\"py-2 px-3 text-right font-bold text-foreground\">الاستخدام</th><th class=\"py-2 px-3 text-center font-bold text-foreground border-l border-border\">f'c (MPa)</th><th class=\"py-2 px-3 text-center font-bold text-foreground border-l border-border\">هبوط (مم)</th><th class=\"py-2 px-3 text-center font-bold text-foreground border-l border-border\">Agg max</th><th class=\"py-2 px-3 text-center font-bold text-foreground border-l border-border\">الأسمنت</th></tr></thead><tbody><tr class=\"border-b border-border/40 hover:bg-muted/20\"><td class=\"py-2 px-3 text-right font-medium text-foreground  \">أساسات عادية</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">20–25</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">25–75</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">25–37.5</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border text-primary\">Type I</td></tr><tr class=\"border-b border-border/40 hover:bg-muted/20\"><td class=\"py-2 px-3 text-right font-medium text-foreground  \">أعمدة وكمرات</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">25–35</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">75–100</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">19–25</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border text-primary\">Type I/II</td></tr><tr class=\"border-b border-border/40 hover:bg-muted/20\"><td class=\"py-2 px-3 text-right font-medium text-foreground  \">بلاطات وأرضيات</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">25–30</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">25–75</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">19–25</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border text-primary\">Type I</td></tr><tr class=\"border-b border-border/40 hover:bg-muted/20\"><td class=\"py-2 px-3 text-right font-medium text-foreground  \">خرسانة كبريتات</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">30–35</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">75–100</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">19</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border text-primary\">Type V</td></tr><tr class=\"border-b border-border/40 hover:bg-muted/20\"><td class=\"py-2 px-3 text-right font-medium text-foreground  \">خرسانة كتلية (سدود)</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">20–30</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">25–50</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">37.5–75</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border text-primary\">Type IV</td></tr><tr class=\"border-b border-border/40 hover:bg-muted/20\"><td class=\"py-2 px-3 text-right font-medium text-foreground  \">خرسانة مضخية</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">25–35</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">100–175</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">12.5–25</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border text-primary\">Type I+WRA</td></tr><tr class=\"border-b border-border/40 hover:bg-muted/20\"><td class=\"py-2 px-3 text-right font-medium text-foreground  \">خرسانة HPC</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">40–80</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">75–200</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border \">9.5–19</td><td class=\"py-2 px-3 text-center font-mono text-foreground border-l border-border text-primary\">Type I+SF</td></tr></tbody></table></div>";
var INFO='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-info w-2.5 h-2.5 flex-shrink-0"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>';
var WARN='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-triangle-alert w-2.5 h-2.5"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>';
var OKI='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check w-4 h-4 text-emerald-500"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>';
var WARN4=WARN.replace('w-2.5 h-2.5','w-3.5 h-3.5 flex-shrink-0 mt-0.5');
var HDRI=WARN.replace('w-2.5 h-2.5','w-4 h-4 text-primary');
var SUMI=INFO.replace('w-2.5 h-2.5 flex-shrink-0','w-4 h-4 text-primary');
var ADMI=INFO.replace('w-2.5 h-2.5 flex-shrink-0','w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5');
var ee=function(a,b){return Object.assign(a,b)},de=function(a,b){return Object.assign({},a,b)};
// ---- original calculation code (verbatim) ----
function MC(x){return x&&x.minCementUser>0?x.minCementUser:0}function MX(x){return x&&x.maxCementUser>0?x.maxCementUser:0}
var Zme={"25-50":{9.5:208,12.5:199,19:187,25:178,37.5:163,50:154},"75-100":{9.5:228,12.5:217,19:202,25:193,37.5:178,50:169},"150-175":{9.5:243,12.5:228,19:214,25:202,37.5:187,50:178}},e0e={"25-50":{9.5:181,12.5:175,19:166,25:160,37.5:148,50:142},"75-100":{9.5:202,12.5:193,19:181,25:175,37.5:163,50:157},"150-175":{9.5:217,12.5:205,19:193,25:184,37.5:172,50:166}},t0e={9.5:3,12.5:2.5,19:2,25:1.5,37.5:1,50:.5},r0e={9.5:6,12.5:5.5,19:5,25:4.5,37.5:4.5,50:4},r1e={9.5:7.5,12.5:7,19:6,25:6,37.5:5.5,50:5},n0e=[[48.3,.34],[41.4,.41],[34.5,.48],[27.6,.57],[20.7,.68],[13.8,.82]],i0e=[[41.4,.32],[34.5,.4],[27.6,.48],[20.7,.59],[13.8,.74]],a0e={9.5:{"2.4":.5,"2.6":.48,"2.8":.46,"3.0":.44},12.5:{"2.4":.59,"2.6":.57,"2.8":.55,"3.0":.53},19:{"2.4":.66,"2.6":.64,"2.8":.62,"3.0":.6},25:{"2.4":.71,"2.6":.69,"2.8":.67,"3.0":.65},37.5:{"2.4":.75,"2.6":.73,"2.8":.71,"3.0":.69},50:{"2.4":.78,"2.6":.76,"2.8":.74,"3.0":.72}},ws={fly_ash_F:{sg:0,user:1,minPct:15,maxPct:25,nameAr:"رماد متطاير F",nameEn:"Fly Ash Class F"},fly_ash_C:{sg:0,user:1,minPct:15,maxPct:35,nameAr:"رماد متطاير C",nameEn:"Fly Ash Class C"},slag:{sg:0,user:1,minPct:25,maxPct:70,nameAr:"خبث أفران",nameEn:"Slag (GGBFS)"},silica_fume:{waterUser:1,sg:0,user:1,minPct:5,maxPct:10,nameAr:"غبار السيليكا",nameEn:"Silica Fume"},metakaolin:{waterUser:1,sg:0,minPct:5,maxPct:15,nameAr:"ميتاكاولين",nameEn:"Metakaolin",user:1},natural_pozzolan:{waterUser:1,sg:0,minPct:10,maxPct:20,nameAr:"بوزولان طبيعي",nameEn:"Natural Pozzolan",user:1},rice_husk_ash:{waterUser:1,sg:0,minPct:0,maxPct:0,nameAr:"رماد قشر الأرز",nameEn:"Rice Husk Ash",user:1},limestone_powder:{waterUser:1,sg:0,minPct:0,maxPct:0,nameAr:"مسحوق جيري",nameEn:"Limestone Powder",user:1},none:{sg:3.15,minPct:0,maxPct:0,nameAr:"بدون",nameEn:"None"}};function o0e(e){return e}function s0e(e,t){const r=[...t].sort((n,i)=>i[0]-n[0]);for(let n=0;n<r.length-1;n++){const[i,a]=r[n],[o,s]=r[n+1];if(e>=o&&e<=i)return a+(e-i)/(o-i)*(s-a)}return e>=r[0][0]?r[0][1]:r[r.length-1][1]}function l0e(e,t){const r=a0e[e];if(!r)return .62;const n=Object.keys(r).map(Number).sort((i,a)=>i-a);if(t<=n[0])return r[n[0].toFixed(1)];if(t>=n[n.length-1])return r[n[n.length-1].toFixed(1)];for(let i=0;i<n.length-1;i++)if(t>=n[i]&&t<=n[i+1]){const a=r[n[i].toFixed(1)],o=r[n[i+1].toFixed(1)];return a+(t-n[i])/(n[i+1]-n[i])*(o-a)}return .62}function A0e(e){var l,A;const r=(A=(l=(e.airEntrained?e0e:Zme)[e.slump])==null?void 0:l[e.maxAggSize])!=null?A:190,n=[],i=[];let a=0;if(e.aggShape==="rounded"||e.useRoundedAgg){const _p=(e.roundedWaterPct==null||e.roundedWaterPct===""?8:Math.abs(+e.roundedWaterPct)),f=Math.round(r*_p/100);_p>0&&(n.push({reason:"ركام مدور (−"+_p+"%)",percent:-_p,litersSaved:f}),a-=_p,i.push({factor:"شكل الركام",waterSavedLit:f,cementSavedKg:0,description:"الركام المدور يقلل الماء "+_p+"% (ACI 211.1-22 جدول 5.3.3.1 ص 15: −8%)"}))}if(e.useHRWRA){const c=(e.hrwraPercent>0?e.hrwraPercent:12),f=Math.round(r*c/100);n.push({reason:`HRWRA Superplasticizer (−${c}%)`,percent:-c,litersSaved:f}),a-=c,i.push({factor:"HRWRA / Superplasticizer",waterSavedLit:f,cementSavedKg:0,description:`يخفض الماء ${c}% — أعلى كفاءة في تقليل الأسمنت`})}if(e.useWRA&&!e.useHRWRA){const c=Math.max(5,e.wraPercent||5),f=Math.round(r*c/100);n.push({reason:`WRA Mid-Range (−${c}%)`,percent:-c,litersSaved:f}),a-=c,i.push({factor:"WRA Mid-Range",waterSavedLit:f,cementSavedKg:0,description:`يخفض الماء ${c}% — مناسب للخلطات العادية`})}if(e.useRetarder&&e.retarderPercent>0){const c=e.retarderPercent,f=Math.round(r*c/100);n.push({reason:`Retarder مُبطِّئ (−${c}%)`,percent:-c,litersSaved:f}),a-=c,i.push({factor:"Retarder",waterSavedLit:f,cementSavedKg:0,description:`مُبطِّئ الشك يقلل الماء ${c}%`})}if(e.useAccelerator&&e.acceleratorPercent>0){const c=e.acceleratorPercent,f=Math.round(r*c/100);n.push({reason:`Accelerator مُعجِّل (+${c}%)`,percent:+c,litersSaved:-f}),a+=c,i.push({factor:"Accelerator",waterSavedLit:-f,cementSavedKg:0,description:`مُعجِّل الشك يزيد الماء ${c}%`})}if(e.useWaterproofing&&n.push({reason:"Waterproofing (±0%)",percent:0,litersSaved:0}),e.useShrinkageReducer&&e.shrinkageWaterPct){const p=e.shrinkageWaterPct,c=Math.round(r*Math.abs(p)/100)*(p>0?-1:1);n.push({reason:`SRA (${p>0?"+":""}${p}% user-entered)`,percent:p,litersSaved:c}),a+=p,i.push({factor:"SRA",waterSavedLit:c,cementSavedKg:0,description:"تغيّر الماء من إدخال المستخدم (لا رقم في ACI)"})}if(e.useSCM&&e.scmType!=="none"){if(e.scmType==="fly_ash_F"||e.scmType==="fly_ash_C"){const c=Math.round(e.scmPercent*.3*10)/10,f=Math.round(r*c/100);n.push({reason:`Fly Ash ${e.scmPercent}% (−${c}%)`,percent:-c,litersSaved:f}),a-=c,i.push({factor:`Fly Ash ${e.scmPercent}%`,waterSavedLit:f,cementSavedKg:0,description:`رماد متطاير يقلل الماء ${c}% (0.3% لكل 1% FA)`})}else if(e.scmType==="slag"){const c=Math.round(e.scmPercent*.5*10)/10,f=Math.round(r*c/100);n.push({reason:`Slag ${e.scmPercent}% (−${c}%)`,percent:-c,litersSaved:f}),a-=c,i.push({factor:`Slag ${e.scmPercent}%`,waterSavedLit:f,cementSavedKg:0,description:`خبث الأفران يقلل الماء ${c}% (0.5% لكل 1% Slag — ACI 211.1-22 جدول 5.3.3.1)`})}if(ws[e.scmType]&&ws[e.scmType].waterUser&&e.scmWaterPct){const c=Math.round(e.scmWaterPct*10)/10,f=Math.round(r*Math.abs(c)/100)*(c<0?1:-1);n.push({reason:`${ws[e.scmType].nameEn} (${c>0?"+":""}${c}% user-entered)`,percent:c,litersSaved:f}),a+=c,i.push({factor:ws[e.scmType].nameAr,waterSavedLit:f,cementSavedKg:0,description:"تغيّر الماء من إدخال المستخدم (لا يوجد رقم في المراجع)"})}}const s=Math.round(r*(1+a/100));return{baseWater:r,adjustedWater:s,adjustments:n,steps:i,totalPct:a}}function c0e(e,t){var l;const r=e.airEntrained?i0e:n0e,n=s0e(t/ECP.CYL,r);let i=0,a=n;const o=lw(e),s=Math.min(Math.round(a*100)/100,o);
 /* جدول ACI 211.1 محدود: فوق أقصى مقاومة في الجدول النتيجة كانت بتثبت عند 0.34 من غير أي تحذير */
 const xr=t/ECP.CYL,xhi=Math.max.apply(null,r.map(function(q){return q[0]})),xlo=Math.min.apply(null,r.map(function(q){return q[0]}));
 const xc=xr>xhi?'high':(xr<xlo?'low':'');
 return{wcRatio:s,wcRawFromStrength:n,wcAdjusted:s<a,cementQualityBonus:i,wcClamped:xc}}function u0e(e,t,r){var l;const n=[],i=Math.max(MC(r),lc(r));let a=Math.round(e/t);const o=a<i;o&&(n.push(`⚠ الحساب أعطى ${a} kg/m³ لكن الحد الأدنى المدخل من مواصفات المشروع يطلب ${i} kg/m³ — تم تطبيق الحد الأدنى تلقائياً`),a=i);const s=d7(r.targetStrength,r);return s.max>0&&a>s.max&&n.push(`⚠ المحتوى الإسمنتي ${a} kg/m³ أعلى من الحد الأقصى المدخل من مواصفات المشروع (${s.max} kg/m³) — راجع المدخلات أو فعّل إضافات لتخفيضه`),{totalCem:a,minCemApplied:o,minCemRequired:i,warnings:n}}function d7(e,t){return{min:MC(t),max:MX(t)}}function f0e(e){const t=[];return e.useWRA&&t.push({nameAr:"مُخفِّض الماء WRA",nameEn:"Water Reducing Admixture",dosage:e.wraDosage>0?e.wraDosage:"—",unit:"ml/100kg cement",type:"ASTM C494 Type "+(e.wraType||"A"),effect:`−${Math.max(5,e.wraPercent||5)}% ماء`,waterEffect:-Math.max(5,e.wraPercent||5)}),e.useHRWRA&&t.push({nameAr:"ملدّن فائق HRWRA",nameEn:"Superplasticizer",dosage:e.hrwraDosage>0?e.hrwraDosage:"—",unit:"ml/100kg cement",type:"ASTM C494 Type "+(e.hrwraType||"F"),effect:`−${(e.hrwraPercent>0?e.hrwraPercent:12)}% ماء`,waterEffect:-(e.hrwraPercent>0?e.hrwraPercent:12)}),e.useRetarder&&t.push({nameAr:"مُبطِّئ الشك",nameEn:"Set Retarder",dosage:e.retarderDosage>0?e.retarderDosage:"—",unit:"ml/100kg cement",type:"ASTM C494 Type B/D",effect:e.retarderPercent>0?`−${e.retarderPercent}% ماء`:"—",waterEffect:-(e.retarderPercent>0?e.retarderPercent:0)}),e.useAccelerator&&t.push({nameAr:"مُعجِّل الشك",nameEn:"Set Accelerator",dosage:e.acceleratorDosage>0?e.acceleratorDosage:"—",unit:"ml/100kg cement",type:"ASTM C494 Type C/E",effect:e.acceleratorPercent>0?`+${e.acceleratorPercent}% ماء`:"—",waterEffect:(e.acceleratorPercent>0?e.acceleratorPercent:0)}),e.useWaterproofing&&t.push({nameAr:"مانع التسرب",nameEn:"Waterproofing Admixture",dosage:e.waterproofingDosage>0?e.waterproofingDosage:"—",unit:"kg/m³",type:"ASTM C494 Type D",effect:"نفاذية↓",waterEffect:0}),e.useCorrosionInhibitor&&t.push({nameAr:"مانع التآكل",nameEn:"Corrosion Inhibitor",dosage:e.corrosionInhibitorDosage>0?e.corrosionInhibitorDosage:"—",unit:"L/m³",type:"ASTM C1582",effect:"حماية حديد التسليح",waterEffect:0}),e.useShrinkageReducer&&t.push({nameAr:"مخفض الانكماش SRA",nameEn:"Shrinkage Reducing Admixture",dosage:e.shrinkageReducerDosage>0?e.shrinkageReducerDosage:"—",unit:"L/m³",type:"ASTM C494",effect:e.shrinkageWaterPct?`${e.shrinkageWaterPct>0?"+":""}${e.shrinkageWaterPct}% ماء`:"—",waterEffect:e.shrinkageWaterPct||0}),e.useAEA&&t.push({nameAr:"مُثبِّت الهواء AEA",nameEn:"Air Entraining Agent",dosage:e.aeaDosage>0?e.aeaDosage:"—",unit:"ml/100kg cement",type:"ASTM C260",effect:"مقاومة الصقيع",waterEffect:0}),t}function d0e(e,t,r,n,i,a,o,s,l,A){var F,E;const c=Math.min(Math.round(i*100)/100,lw(e)),f=Math.max(Math.round(t/(c||n)),MC(e),lc(e)),d=Math.max(0,t-r),h=t>0?Math.round(d/t*100):0,g=Math.max(0,f-a),p=f>0?Math.round(g/f*100):0,v=l.map(O=>de(ee({},O),{cementSavedKg:O.waterSavedLit>0?Math.round(O.waterSavedLit/n):0}));if(e.useSCM&&e.scmType!=="none"){const O=Math.round(a*e.scmPercent/100);v.push({factor:ws[e.scmType].nameAr,waterSavedLit:0,cementSavedKg:O,description:`${ws[e.scmType].nameAr} أحل محل ${O} kg/m³ أسمنت (${e.scmPercent}%)`})}const m=d7(e.targetStrength,e),y=e.cementUnitPrice||0,x=e.scmUnitPrice||0,w=f/1e3*y,C=e.useSCM&&e.scmType!=="none"?e.scmPercent/100:0,S=a*(1-C)/1e3*y+a*C/1e3*x;return{baselineCement:f,baselineWater:t,baselineWC:c,optimizedCement:a,optimizedWater:r,optimizedWC:n,cementReduction:g,cementReductionPct:p,waterReduction:d,waterReductionPct:h,cementInTargetRange:(m.min<=0||a>=m.min)&&(m.max<=0||a<=m.max),targetRangeMin:m.min,targetRangeMax:m.max,steps:v,costSavingPerM3:(y>0&&(C===0||x>0))?+(w-S).toFixed(1):'—',costSavingPct:(y>0&&(C===0||x>0))&&w>0?+((w-S)/w*100).toFixed(1):'—',warnings:A,minCementApplied:o}}function h0e(e0){var e=Object.assign({},e0,{airEntrained:!!(e0.airEntrained||e0.freezeThaw||e0.useAEA)});var M,$,z,X;if(!e.cementSpecificGravity||e.cementSpecificGravity<=0)throw new Error("الكثافة النوعية للأسمنت (Gs) مطلوبة ويجب أن تكون أكبر من صفر");if(!e.coarseSpecificGravity||e.coarseSpecificGravity<=0)throw new Error("الكثافة النوعية للركام الخشن مطلوبة ويجب أن تكون أكبر من صفر");if(!e.fineSpecificGravity||e.fineSpecificGravity<=0)throw new Error("الكثافة النوعية للركام الناعم مطلوبة ويجب أن تكون أكبر من صفر");if(!e.coarseUnitWeight||e.coarseUnitWeight<=0)throw new Error("كثافة الركام الخشن الظاهرية مطلوبة ويجب أن تكون أكبر من صفر");if(!e.targetStrength||e.targetStrength<=0)throw new Error("مقاومة الضغط المستهدفة f'c مطلوبة");const t=ECP.target(e).fm,r=airOf(e),{baseWater:n,adjustedWater:i,adjustments:a,steps:o}=A0e(e),{wcRatio:s,wcRawFromStrength:l,cementQualityBonus:A,wcClamped:wcC}=c0e(e,t),{totalCem:c,minCemApplied:f,minCemRequired:d,warnings:h}=u0e(i,s,e),g=[...h];
 /* نسبة الماء/الأسمنت المعروضة لازم تكون الفعلية بعد رفع الأسمنت للحد الأدنى */
 const wcAct=(c>0)?Math.round(i/c*1000)/1000:null;
 if(f&&wcAct!=null&&Math.abs(wcAct-s)>0.005)g.push('⚠ رفع الأسمنت للحد الأدنى ('+c+' كجم/م³) خلّى نسبة الماء/الأسمنت الفعلية '+wcAct+' بدل '+s+' المحسوبة من المقاومة');
 if(wcC==='high')g.push('⚠ المقاومة المطلوبة أعلى من مدى جدول ACI 211.1 — نسبة الماء/الأسمنت اتثبتت عند 0.34 (أدنى قيمة في الجدول). راجع المقاومة أو استخدم إضافات/مواد أسمنتية تكميلية');
 if(wcC==='low')g.push('⚠ المقاومة المطلوبة أقل من مدى جدول ACI 211.1 — نسبة الماء/الأسمنت اتثبتت عند أقصى قيمة في الجدول');e.useRetarder&&e.useAccelerator&&g.push("⚠ المُبطِّئ والمُعجِّل متضادان — راجع الاختيار"),e.useShrinkageReducer&&!e.useWRA&&!e.useHRWRA&&g.push("⚠ SRA يزيد الماء +2% — أضف WRA لتعويضه"),A>0&&g.push(`ℹ أسمنت عالي الجودة: تم رفع w/c بـ +${(A*100).toFixed(0)}% → أقل أسمنت`);let p=0,v=c,m=e.cementSpecificGravity;e.useSCM&&e.scmType!=="none"&&e.scmPercent>0&&(p=Math.round(c*e.scmPercent/100),v=c-p,!(e.scmSpecificGravity>0)&&(()=>{throw new Error("أدخل الكثافة النسبية للإضافة المعدنية (لا توجد قيمة في المراجع)")})(),m=e.scmSpecificGravity);const y=l0e(e.maxAggSize,e.finenessModulus),x=Math.round(y*e.coarseUnitWeight),w=v/(e.cementSpecificGravity*1e3),C=p>0?p/(m*1e3):0,S=i/1e3,F=x/(e.coarseSpecificGravity*1e3),E=r/100,O=1-(w+C+S+F+E);O<0&&g.push(`⚠ حجم الركام الناعم المحسوب سالب (${O.toFixed(4)} m³) — المدخلات غير متوافقة: الحجوم تتجاوز 1 m³. تحقق من كثافات الركام والأسمنت.`);const I=Math.round(Math.max(0,O)*e.fineSpecificGravity*1e3),N=w+C+S+F+E+Math.max(0,O),P=O>=0&&Math.abs(N-1)<=.005,L=(e.coarseMoistureContent-e.coarseAbsorption)/100,R=(e.fineMoistureContent-e.fineAbsorption)/100,W=Math.round(x*(1+e.coarseMoistureContent/100)),Q=Math.round(I*(1+e.fineMoistureContent/100)),D=Math.round(i-x*L-I*R),U=v+p+D+W+Q,j=f0e(e),V=d0e(e,n,i,s,l,c,f,d,o,g),Z={mixID:`MIX-${Date.now().toString(36).toUpperCase().slice(-6)}`,fc:e.targetStrength,fcr:Math.round(t*10)/10,wcRatio:s,totalCementitious:c,cementReductionPct:V.cementReductionPct,waterReductionPct:V.waterReductionPct,complianceOK:s<=lw(e)&&c>=d&&(!ECP.limits(e).fcu||ECP.target(e).fcu>=ECP.limits(e).fcu),cementInTargetRange:V.cementInTargetRange,activeAdmixtures:j.map(ne=>ne.nameAr)};var _L=ECP.limits(e),_T=ECP.target(e);if(!e.cemType||e.cemType==="CEM I"){if(v>450)g.push("⚠ محتوى الأسمنت CEM I "+v+" كجم/م³ يزيد على 450: يلزم اعتبارات إنشائية خاصة لتفادي الشروخ (بند 2-3-4-2-4 ص 2-30)")}if(c>500)g.push("⚠ إجمالي المواد الأسمنتية "+c+" كجم/م³ يزيد على 500: يلزم اعتبارات خاصة للشروخ الحرارية والانكماش (بند 2-3-4-2-4 ص 2-30)");return!P&&O>=0&&g.push(`⚠ مجموع الأحجام = ${N.toFixed(4)} m³ — تحقق من الكثافات المدخلة`),{designStrength:Math.round(t*10)/10,waterContent:n,waterAdjusted:i,airContent:r,wcRatio:s,wcActual:(c>0?Math.round(i/c*1000)/1000:s),cementContent:c,scmContent:p,pureCementContent:v,coarseAggDryWeight:x,fineAggDryWeight:I,cementVolume:+w.toFixed(4),scmVolume:+C.toFixed(4),waterVolume:+S.toFixed(4),coarseAggVolume:+F.toFixed(4),airVolume:+E.toFixed(4),fineAggVolume:+Math.max(0,O).toFixed(4),totalVolume:+N.toFixed(4),volumeBalanceOK:P,correctedWater:D,correctedCoarseAgg:W,correctedFineAgg:Q,totalWeight:U,waterAdjustments:a,admixtureDosages:j,optimization:V,reportSummary:Z,ecp:{fcu:_T.fcu,M:_T.M,fm:_T.fm,rule:_T.rule,ref:_T.ref,kind:_T.kind,wcACI:Math.round(l*1000)/1000,wcCode:_L.wc,wcGov:s,cemCode:_L.cem,cemUser:MC(e),limits:_L,airSrc:airSrc(e),cylEq:Math.round(t/ECP.CYL*10)/10}}};
// ---- state ----
var Cq={minCementUser:0,maxCementUser:0,targetStrength:0,slump:"75-100",maxAggSize:19,exposureCondition:"none",structure:"reinforced",steelFy:"420",specimen:"cube150",prevCount:0,stdDev:0,minDim:0,slabThk:0,barSpace:0,concTemp:0,freezeThaw:false,abrasion:false,carbClass:"none",chlClass:"none",seaClass:"none",sulfSoilTotal:0,sulfSoil21:0,sulfGW:0,mgSO4:0,phEnv:0,soilContact:false,cemType:"CEM I",cemGrade:"42.5",aggTypeC:"gravel",aggTypeF:"sand",finishType:"exposed",fines63C:0,fines63F:0,clayC:0,clayF:0,laLos:0,impactVal:0,flakiness:0,shapeIdx:0,orgC:0,orgF:0,clC:0,clF:0,so3C:0,so3F:0,mgC:0,mgF:0,naC:0,naF:0,asrBar:0,asrC1293:0,carbC586:0,waterSource:"potable",wTDS:0,wCl:0,wSO3:0,wCarb:0,wNaS:0,wOrg:0,wInorg:0,wPH:0,wSetI:0,wSetIdiff:0,wSetF:0,wSetFdiff:0,wMort7:0,airEntrained:false,cementQuality:"standard",aggShape:"crushed",aggGrading:"normal",coarseSpecificGravity:0,coarseAbsorption:0,coarseMoistureContent:0,coarseUnitWeight:0,fineSpecificGravity:0,fineAbsorption:0,fineMoistureContent:0,finenessModulus:0,cementSpecificGravity:0,useSCM:false,scmType:"fly_ash_F",scmPercent:20,scmWaterPct:0,wraType:"A",hrwraType:"F",scmSpecificGravity:0,useWRA:false,wraPercent:5,wraDosage:0,useHRWRA:false,hrwraPercent:12,hrwraDosage:0,useRoundedAgg:false,roundedWaterPct:8,useRetarder:false,retarderPercent:0,retarderDosage:0,useAccelerator:false,acceleratorPercent:0,acceleratorDosage:0,useWaterproofing:false,waterproofingDosage:0,useCorrosionInhibitor:false,corrosionInhibitorDosage:0,useShrinkageReducer:false,shrinkageReducerDosage:0,shrinkageWaterPct:0,useAEA:false,aeaDosage:0,cementUnitPrice:0,scmUnitPrice:0,cementType:"I",curingMethod:"moist_7d"};
var S=Object.assign({},Cq), TAB='requirements', LOCKED=false, OPEN={qr:false,req:true,cem:false,qual:false,coarse:true,fine:false,scm:false,adm:true,prices:true,exp:true,agg:false,wat:false};
try{var __ms=JSON.parse(CCk.g('cc-mix')||'null');if(__ms&&__ms.s)Object.assign(S,__ms.s)}catch(e){}
window.CCMIX={state:S,defaults:Cq,calc:h0e,ws:ws,d7:d7,f0e:f0e,onResult:null};
function esc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}

/* كتالوج الإضافات (assets/admixtures-data.json): القائمة والمدى والجرعة الافتراضية من الكتالوج،
   والربط بمعرّف المنتج id مش بالاسم. مفيش أي سعر افتراضي: التكلفة تتحسب بعد ما تدخل سعر اللتر. */
var ADMCAT=null, ADMCATERR='', ADMUSER=[];
function admProds(types){
 var all=admAll();
 return all.filter(function(p){
  if(p.group!=='mix')return false;
  if(p.engineRoute&&/supplementary/.test(p.engineRoute))return false;
  var t=(p.astmC494Types||[]).join('');
  return types.some(function(k){return t.indexOf(k)>=0});
 });
}
function admAll(){
 var out=[];if(ADMCAT&&ADMCAT.products)out=out.concat(ADMCAT.products);
 (ADMUSER||[]).forEach(function(u){out.push(u)});
 return out;
}
function admUserProds(){return (ADMUSER||[]).slice()}
function admByKind(kind){
 var map={WRA:['A','D'],HRWRA:['F','G'],RETARDER:['B','D'],ACCELERATOR:['C','E']};
 return admProds(map[kind]||['F','G']);
}
function admProdById(id){
 if(!id)return null;
 var out=null;
 admAll().forEach(function(p){if(p.id===id)out=p});
 return out;
}
function admRangeText(p){return (p&&p.dosage&&p.dosage.display)||''}
function admDoseMl(p){
 if(!p||!p.dosage||p.dosage.inputUnit!=='litre')return null;
 return Math.round(p.dosage.min*1000);
}
function admPick(k,types){
 var key=k+'ProductId';
 var list=admProds(types);
 var head='<div class="col-span-full flex items-center justify-between gap-2">'
  +'<span class="text-[10px] text-muted-foreground">'+(ADMCAT?'قائمة المنتجات (كتالوج + منتجاتك)':'كتالوج الإضافات بيتحمّل…')+(ADMCATERR?' — الكتالوج مش متاح ('+esc(ADMCATERR)+')، الإدخال يدوي':'')+'</span>'
  +'<button type="button" data-adm-add="'+k+'" class="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-primary text-primary-foreground">+ إضافة منتج</button></div>';
 if(!list.length)return head+'<div class="col-span-full text-[10px] text-yellow-500">مفيش منتجات بنوع ASTM C494 '+types.join(' / ')+' — ضيف منتجك أو أدخل يدوي.</div>';
 var opts=[['','— اختر منتج —']].concat(list.map(function(p){
  var tail=p.userAdded?(p.source==='datasheet'?' · منتجك (داتا شيت)':' · منتجك (مدى من إدخالك)'):(p.computationEnabled===false?' · المصدر ناقص (مفيش داتا شيت)':'');
  return [p.id,p.name+' · '+admRangeText(p)+tail,p.computationEnabled===false];
 }));
 var h='<div class="space-y-1">'+lab('المنتج','Product')+'<select class="input-engineering w-full text-xs" data-k="'+key+'">'+opts.map(function(o){
  return '<option value="'+o[0]+'"'+(String(S[key])===o[0]?' selected':'')+(o[2]?' disabled':'')+'>'+esc(o[1])+'</option>';
 }).join('')+'</select></div>';
 return head+h+admManage(k)+admLockBox();
}
function admLock(){
 try{var st=JSON.parse((CCk.g('cc-station')||'null')||'{}');return (st.admLock&&st.admLock.productId)||''}catch(e){return ''}
}
function admLockSet(id){
 var st={};try{st=JSON.parse((CCk.g('cc-station')||'null')||'{}')||{}}catch(e){st={}}
 st.admLock={productId:id||'',at:Date.now()};
 try{CCk.s('cc-station',JSON.stringify(st))}catch(e){}
 render();
}
function admLockBox(){
 var list=admProds(['A','D','F','G']).filter(function(p){return p.computationEnabled!==false});
 var cur=admLock();
 var opts='<option value="">بدون قفل</option>'+list.map(function(p){return '<option value="'+esc(p.id)+'"'+(p.id===cur?' selected':'')+'>'+esc(p.name)+'</option>'}).join('');
 return '<div class="col-span-full rounded-xl border border-border/60 p-2"><div class="text-[10px] font-bold text-muted-foreground mb-1">المنتج المعتمد للمحطة (قفل مصدر الإضافة)</div>'
  +'<select class="input-engineering w-full text-xs" data-adm-lock="1">'+opts+'</select>'
  +'<div class="text-[10px] text-muted-foreground mt-1">'+(cur?'النظام ينبه لو الصبة استخدمت منتج مختلف.':'مفيش منتج معتمد — مفيش تنبيه.')+'</div></div>';
}
function admManage(k){
 var mine=admUserProds().filter(function(p){return k==='scm'?p.kind==='SCM':p.kind!=='SCM'});
 if(!mine.length)return '';
 return '<div class="col-span-full rounded-xl border border-border/60 p-2 space-y-1"><div class="text-[10px] font-bold text-muted-foreground">منتجاتك ('+mine.length+')</div>'
  +mine.map(function(p){
   var st=p.computationEnabled?(p.source==='datasheet'?'<span class="text-emerald-500">داتا شيت مرفوعة — يدخل الحساب</span>':'<span class="text-yellow-500">المصدر: إدخال من المستخدم — يدخل الحساب (مسؤوليتك)</span>'):'<span class="text-yellow-500">مفيش مدى — مش بيدخل الحساب</span>';
   return '<div class="flex items-center gap-2 text-[11px]"><span class="font-bold">'+esc(p.name)+'</span><span class="text-muted-foreground">'+esc(admRangeText(p))+'</span><span class="mr-auto">'+st+'</span>'
    +'<button type="button" data-adm-edit="'+p.id+'" class="px-2 py-1 rounded border border-border">تعديل</button>'
    +'<button type="button" data-adm-del="'+p.id+'" class="px-2 py-1 rounded border border-destructive/40 text-destructive">حذف</button></div>';
  }).join('')+'</div>';
}

function admInfo(k){
 var p=admProdById(S[k+'ProductId']);if(!p)return '';
 if(p.computationEnabled===false)return '<div class="col-span-full text-[10px] text-yellow-500 leading-relaxed">'+esc(p.name)+' — مفيش مدى جرعة ولا داتا شيت، فالمنتج مش بيدخل أي حساب. حدد المدى أو ارفع الداتا شيت من «تعديل».</div>';
 if(p.source==='user')return '<div class="col-span-full text-[10px] text-yellow-500 leading-relaxed">'+esc(p.name)+' — <b>المصدر: إدخال من المستخدم</b> ('+esc(p.enteredBy||'جهاز غير مسجل')+'، '+(p.enteredAt?new Date(p.enteredAt).toLocaleDateString('ar-EG'):'بدون تاريخ')+'). مفيش داتا شيت مرفوعة، فالرقم على مسؤوليتك ويلزم مراجعته قبل الاستخدام.</div>';
 var bits=[esc(p.name)+' — المدى: '+esc(admRangeText(p))];
 if(p.astmC494Types&&p.astmC494Types.length)bits.push('ASTM C494 '+esc(p.astmC494Types.join(' / ')));
 bits.push(p.userAdded?'منتجك — الداتا شيت مرفوعة':'من الكتالوج');
 bits.push('الجرعة الافتراضية = أقل قيمة في المدى');
 return '<div class="col-span-full text-[10px] text-muted-foreground leading-relaxed">'+bits.join(' · ')+'</div>';
}
function num1(x){return (Math.round(x*100)/100).toLocaleString('en-US')}
function admCost(k){
 var p=admProdById(S[k+'ProductId']), price=S[k+'UnitPrice']||0, dose=S[k+'Dosage']||0;
 if(!p)return '<div class="col-span-full text-[10px] text-muted-foreground">تكلفة الإضافة: اختر منتج الأول.</div>';
 if(p.computationEnabled===false)return '<div class="col-span-full text-[10px] text-yellow-500">تكلفة الإضافة: مش محسوبة — المنتج مالوش مدى جرعة.</div>';
 if(!(price>0)||!(dose>0))return '<div class="col-span-full text-[10px] text-muted-foreground">تكلفة الإضافة: محتاجة سعر اللتر (فارغ = مفيش حساب تكلفة).</div>';
 var per100=dose/1000*price;
 var r=(window.CCMIX&&CCMIX.results&&CCMIX.results.adm&&CCMIX.results.adm.r)||null;
 var cem=r?r.cementContent:0;
 var t=num1(per100)+' ج.م لكل 100 كجم مواد أسمنتية';
 if(cem>0)t+=' · '+num1(per100*cem/100)+' ج.م/م³ على '+num1(cem)+' كجم/م³';
 return '<div class="col-span-full text-[11px] font-bold text-emerald-500">تكلفة الإضافة: '+t+'</div>';
}
function admScmProds(){
 var out=(ADMCAT&&ADMCAT.products?ADMCAT.products:[]).filter(function(p){return /supplementary/.test(p.engineRoute||'')});
 (ADMUSER||[]).forEach(function(u){if(u.kind==='SCM')out.push(u)});
 return out;
}
function admPickSCM(){
 var list=admScmProds();
 var head='<div class="col-span-full flex items-center justify-between gap-2">'
  +'<span class="text-[10px] text-muted-foreground">قائمة الإضافات المعدنية (كتالوج + منتجاتك)</span>'
  +'<button type="button" data-adm-add="scm" class="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-primary text-primary-foreground">+ إضافة منتج</button></div>';
 if(!list.length)return head;
 var opts=[['','— اختر منتج —']].concat(list.map(function(p){
  var tail=p.userAdded?(p.source==='datasheet'?' · منتجك (داتا شيت)':' · منتجك (مدى من إدخالك)'):(p.computationEnabled===false?' · المصدر ناقص (مفيش داتا شيت)':'');
  return [p.id,p.name+' · '+admRangeText(p)+tail,p.computationEnabled===false];
 }));
 var h='<div class="space-y-1">'+lab('المنتج المعدني','SCM product')+'<select class="input-engineering w-full text-xs" data-k="scmProductId">'+opts.map(function(o){
  return '<option value="'+o[0]+'"'+(String(S.scmProductId)===o[0]?' selected':'')+(o[2]?' disabled':'')+'>'+esc(o[1])+'</option>';
 }).join('')+'</select></div>';
 return head+h+admManage('scm');
}
function loadAdmCat(){
 var cat=fetch('assets/admixtures-data.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(d){
  ADMCAT=d;ADMCATERR='';
 }).catch(function(e){ADMCATERR=(e&&e.message)||'تعذر التحميل'});
 var mine=(window.ADMP?ADMP.list():Promise.resolve([])).then(function(a){ADMUSER=a||[]}).catch(function(){ADMUSER=[]});
 return Promise.all([cat,mine]).then(function(){try{render()}catch(e){}});
}
function admReload(){return loadAdmCat()}
/* نافذة إضافة/تعديل منتج */
function admForm(id,kindHint){
 var p=id?admProdById(id):null;
 var isNew=!p;
 var KINDS=(window.ADMP?ADMP.KINDS:{WRA:'ملدن عادي WRA',HRWRA:'ملدن فائق HRWRA',RETARDER:'مؤخر شك',ACCELERATOR:'معجل شك',SCM:'إضافة معدنية'});
 var kind=p?(p.kind||'HRWRA'):(kindHint==='scm'?'SCM':'HRWRA');
 var wrap=document.createElement('div');
 wrap.id='adm-modal';
 wrap.style.cssText='position:fixed;inset:0;z-index:200;background:rgba(15,23,42,.55);display:flex;align-items:flex-start;justify-content:center;padding:24px;overflow:auto';
 wrap.innerHTML='<div class="glass-card-elevated" style="max-width:640px;width:100%;padding:18px;direction:rtl">'
  +'<div class="flex items-center justify-between mb-3"><b class="text-sm">'+(isNew?'إضافة منتج إضافة':'تعديل منتج إضافة')+'</b><button type="button" data-adm-close="1" class="px-2 py-1 rounded border border-border text-xs">إغلاق</button></div>'
  +'<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">'
  +'<label class="space-y-1"><span class="text-muted-foreground">الاسم</span><input id="adm-f-name" class="input-engineering w-full" value="'+esc(p?p.name:'')+'" placeholder="اسم المنتج"></label>'
  +'<label class="space-y-1"><span class="text-muted-foreground">النوع</span><select id="adm-f-kind" class="input-engineering w-full">'
   +Object.keys(KINDS).map(function(k){return '<option value="'+k+'"'+(k===kind?' selected':'')+'>'+KINDS[k]+'</option>'}).join('')+'</select></label>'
  +'<label class="space-y-1"><span class="text-muted-foreground">نوع ASTM C494</span><select id="adm-f-astm" class="input-engineering w-full">'
   +['A','B','C','D','E','F','G'].map(function(t){return '<option value="'+t+'"'+(p&&p.astm===t?' selected':'')+'>Type '+t+'</option>'}).join('')+'</select></label>'
  +'<label class="space-y-1"><span class="text-muted-foreground">الوحدة</span><select id="adm-f-unit" class="input-engineering w-full">'
   +'<option value="litre"'+(p&&p.unit==='litre'?' selected':'')+'>لتر لكل 100 كجم مواد أسمنتية</option>'
   +'<option value="mass_percent"'+(p&&p.unit==='mass_percent'?' selected':'')+'>% من وزن المواد الأسمنتية</option></select></label>'
  +'<label class="space-y-1"><span class="text-muted-foreground">من</span><input id="adm-f-min" inputmode="decimal" class="input-engineering w-full" value="'+(p?p.min:'')+'"></label>'
  +'<label class="space-y-1"><span class="text-muted-foreground">إلى</span><input id="adm-f-max" inputmode="decimal" class="input-engineering w-full" value="'+(p?p.max:'')+'"></label>'
  +'<label class="col-span-full space-y-1" id="adm-f-scmwrap"><span class="text-muted-foreground">نوع الإضافة المعدنية والمواصفة</span><div class="flex gap-2">'
   +'<select id="adm-f-scmtype" class="input-engineering flex-1">'
    +'<option value="silica_fume">غبار سيليكا (silica fume)</option><option value="fly_ash">رماد متطاير (fly ash)</option><option value="slag">خبث أفران (slag / GGBFS)</option></select>'
   +'<select id="adm-f-spec" class="input-engineering flex-1">'
    +'<option value="C1240">ASTM C1240</option><option value="C618">ASTM C618</option><option value="C989">ASTM C989</option></select></div></label>'
  +'<label class="col-span-full space-y-1"><span class="text-muted-foreground">الداتا شيت (PDF)</span><input id="adm-f-pdf" type="file" accept="application/pdf" class="w-full text-xs"></label>'
  +'<div id="adm-f-pdfstate" class="col-span-full text-[10px] text-muted-foreground">'+(p&&p.tdsName?('مرفوع: '+esc(p.tdsName)):'مفيش داتا شيت — المنتج هيتحفظ computationEnabled = false ومش هيدخل أي حساب')+'</div>'
  +'<div id="adm-f-err" class="col-span-full text-[11px] text-destructive"></div>'
  +'</div>'
  +'<div class="flex gap-2 mt-4"><button type="button" id="adm-f-save" class="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold">حفظ</button>'
  +'<button type="button" data-adm-close="1" class="px-4 py-2 rounded-lg border border-border text-xs">إلغاء</button></div></div>';
 document.body.appendChild(wrap);
 var curTds={name:(p&&p.tdsName)||'',size:(p&&p.tdsSize)||0,data:(p&&p.tdsData)||''};
 if(p&&p.kind==='SCM'){
  var st2=wrap.querySelector('#adm-f-scmtype');if(st2&&p.scmType)st2.value=p.scmType;
  var sp2=wrap.querySelector('#adm-f-spec');if(sp2&&p.astm)sp2.value=p.astm;
 }
 wrap.querySelector('#adm-f-pdf').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  if(!/pdf$/i.test(f.type||'')&&!/\.pdf$/i.test(f.name)){wrap.querySelector('#adm-f-pdfstate').textContent='الملف لازم PDF.';return}
  if(f.size>1500000){wrap.querySelector('#adm-f-pdfstate').textContent='الملف أكبر من 1.5 ميجا — اضغطه وارفع نسخة أصغر.';return}
  var rd=new FileReader();
  rd.onload=function(){curTds={name:f.name,size:f.size,data:String(rd.result)};wrap.querySelector('#adm-f-pdfstate').textContent='جاهز للرفع: '+f.name+' ('+(f.size<1024?f.size+' بايت':(Math.round(f.size/1024*10)/10)+' كيلوبايت')+')'};
  rd.readAsDataURL(f);
 });
 function syncKind(){
  var kk=wrap.querySelector('#adm-f-kind').value, isScm=kk==='SCM';
  wrap.querySelector('#adm-f-scmwrap').style.display=isScm?'':'none';
  wrap.querySelector('#adm-f-astm').parentNode.style.display=isScm?'none':'';
  wrap.querySelector('#adm-f-unit').value=isScm?'mass_percent':wrap.querySelector('#adm-f-unit').value;
 }
 wrap.querySelector('#adm-f-kind').addEventListener('change',syncKind);
 syncKind();
 wrap.querySelector('#adm-f-save').onclick=function(){
  var name=wrap.querySelector('#adm-f-name').value.trim();
  var min=parseFloat(String(wrap.querySelector('#adm-f-min').value).replace(',','.'));
  var max=parseFloat(String(wrap.querySelector('#adm-f-max').value).replace(',','.'));
  var err=wrap.querySelector('#adm-f-err');
  if(!name)return err.textContent='الاسم مطلوب.';
  if(!isFinite(min)||!isFinite(max)||min<=0||max<min)return err.textContent='المدى لازم يكون أرقام، والحد الأدنى أقل من أو يساوي الأعلى.';
  var kindV=wrap.querySelector('#adm-f-kind').value;
  var rec={id:(p&&p.id)||('u-'+Date.now().toString(36)),name:name,kind:kindV,
   astm:(kindV==='SCM'?wrap.querySelector('#adm-f-spec').value:wrap.querySelector('#adm-f-astm').value),
   scmType:(kindV==='SCM'?wrap.querySelector('#adm-f-scmtype').value:''),
   min:min,max:max,unit:(kindV==='SCM'?'mass_percent':wrap.querySelector('#adm-f-unit').value),
   tdsName:curTds.name,tdsSize:curTds.size,tdsData:curTds.data};
  ADMP.save(rec).then(function(){wrap.remove();admReload()});
 };
 wrap.addEventListener('click',function(e){
  if(e.target.getAttribute&&e.target.getAttribute('data-adm-close'))wrap.remove();
  if(e.target===wrap)wrap.remove();
 });
}
function admDel(id){
 if(!confirm('حذف المنتج من القائمة؟'))return;
 ADMP.del(id).then(function(){admReload()});
}
document.addEventListener('change',function(e){
 var t=e.target;
 if(t&&t.getAttribute&&t.getAttribute('data-adm-lock')){admLockSet(t.value)}
});
document.addEventListener('click',function(e){
 var t=e.target;
 if(!t||!t.getAttribute)return;
 if(t.getAttribute('data-adm-add')){admForm(null,t.getAttribute('data-adm-add'));return}
 if(t.getAttribute('data-adm-edit')){admForm(t.getAttribute('data-adm-edit'));return}
 if(t.getAttribute('data-adm-del')){admDel(t.getAttribute('data-adm-del'));return}
});
function p0e(e){return e.replace(/[٠-٩]/g,function(t){return String(t.charCodeAt(0)-1632)}).replace(/[۰-۹]/g,function(t){return String(t.charCodeAt(0)-1776)}).replace(/[^\d.]/g,"")}
function lab(ar,en){return '<span><span class="block text-foreground font-medium text-xs">'+ar+'</span><span class="block text-[9px] text-muted-foreground font-mono">'+en+'</span></span>'}

/* moisture pull-from-grading (C136 page weights, saved in localStorage cc-c136): MC = (original - dry) / dry * 100. Fills the field only on click. */
function ccMcSources(kind){var out=[],sv=null;try{sv=JSON.parse(CCk.g('cc-c136')||'null')}catch(e){}if(!sv)return out;
 var list=[];if(kind==='fine'){if(sv.std&&sv.std[2])list.push(['رمل',sv.std[2]]);}else{if(sv.std&&sv.std[0])list.push(['سن 3/4',sv.std[0]]);if(sv.std&&sv.std[1])list.push(['سن 3/8',sv.std[1]]);(sv.custom||[]).forEach(function(c){if(c&&c.data)list.push([c.name||'مقاس مخصص',c.data])});}
 list.forEach(function(x){var o=parseFloat(x[1].orig),d=parseFloat(x[1].dry);if(isFinite(o)&&isFinite(d)&&o>0&&d>0&&o>=d)out.push({n:x[0],mc:Math.round((o-d)/d*10000)/100});});return out;}
function pullRow(kind){var src=ccMcSources(kind);var h='<div class="cc-pull" data-pullrow="'+kind+'" style="margin-top:-4px;margin-bottom:8px;padding:6px 8px;border:1px dashed rgba(120,160,255,.45);border-radius:8px;font-size:11px"><div class="text-[10px] text-muted-foreground">اكتب النسبة يدوياً في الخانة، أو اسحبها من أوزان صفحة التدرج:</div>';
 if(!src.length)return h+'<div class="text-[10px] text-muted-foreground" style="margin-top:3px">لا توجد أوزان صالحة في التدرج لهذا النوع (أدخل الوزن الأصلي والجاف، والأصلي ≥ الجاف).</div></div>';
 h+='<div style="margin-top:4px;display:flex;gap:6px;align-items:center;flex-wrap:wrap"><select class="input-engineering text-xs" style="width:auto" data-pullsel="'+kind+'">'+src.map(function(s,i){return '<option value="'+i+'">'+s.n+' — MC = '+s.mc+'%</option>'}).join('')+'</select><button type="button" data-pull="'+kind+'" class="text-xs font-bold" style="padding:4px 12px;border-radius:8px;background:hsl(var(--primary));color:hsl(var(--primary-foreground))">سحب من التدرج</button></div></div>';return h;}

/* pull design inputs from the test pages (values as displayed in each test: C127/C128 results, C29 average, C136 FM) */
var CCPULL={coarseSpecificGravity:['c127','ssd','C127 سطر ب'],coarseAbsorption:['c127','abs','C127 سطر هـ'],coarseUnitWeight:['c29','ub','C29 المتوسط'],fineSpecificGravity:['c128','ssd','C128 سطر ب'],fineAbsorption:['c128','abs','C128 سطر د'],finenessModulus:['c136','fm','C136 رمل']};
function ccPullVal(k){var d=CCPULL[k],v=null;try{if(d[0]==='c136'){var sv=JSON.parse(CCk.g('cc-c136')||'null');v=sv&&sv.fm!=null?sv.fm:null}else{var raw=JSON.parse(CCk.g('cc-raw')||'{}');var e=raw[d[0]];v=e&&e.res&&e.res[d[1]]!=null?e.res[d[1]]:null}}catch(x){}
 var n=v==null?NaN:parseFloat(v);return isFinite(n)?n:null;}
function ccPullBox(k){var d=CCPULL[k];if(!d)return '';var v=ccPullVal(k);return '<div class="cc-pull" data-pullrow="'+k+'" style="margin-top:6px;margin-bottom:8px;padding:5px 8px;border:1px dashed rgba(120,160,255,.45);border-radius:8px;font-size:11px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+(v==null?'<span class="text-[10px] text-muted-foreground">لا توجد نتيجة من '+d[2]+' (أدخل الاختبار أولاً) — أو اكتب القيمة يدوياً</span>':'<span>من '+d[2]+' = <b dir="ltr">'+v+'</b></span><button type="button" data-pullk="'+k+'" class="text-xs font-bold" style="padding:2px 12px;border-radius:8px;background:hsl(var(--primary));color:hsl(var(--primary-foreground))">سحب</button>')+'</div>';}
function pullAllBox(){var n=0;Object.keys(CCPULL).forEach(function(k){if(ccPullVal(k)!=null)n++});['coarse','fine'].forEach(function(k){if(ccMcSources(k).length===1)n++});
 return '<div class="glass-card p-3 mb-3 flex flex-wrap items-center gap-3" data-pullall="1" style="border:1px solid hsl(var(--primary)/.4)"><button type="button" data-pullall-btn="1" class="text-xs font-bold" '+(n?'':'disabled ')+'style="padding:6px 14px;border-radius:8px;background:hsl(var(--primary));color:hsl(var(--primary-foreground));'+(n?'':'opacity:.5;')+'">سحب كل القيم المتاحة من الاختبارات</button><span class="text-[10px] text-muted-foreground">'+(n?'متاح '+n+' قيمة. الرطوبة تُسحب تلقائياً فقط لو مصدرها واحد، وإلا اخترها من القائمة. اكتب يدوياً أو عدّل بعد السحب.':'لا توجد نتائج اختبارات محفوظة بعد. اكتب القيم يدوياً أو أدخل الاختبارات.')+'</span></div>';}
function num(key,ar,en,o){o=o||{};var r=S[key],f=r>0&&((o.min!==undefined&&r<o.min)||(o.max!==undefined&&r>o.max));
 var cls='input-engineering flex-1 min-w-0 '+(o.unit?'rounded-l-none border-l-0 ':' ')+(f?'border-yellow-500/40 focus:border-yellow-500':'');
 var show=(r>0?String(r):'');
 return '<div class="space-y-1">'+lab(ar,en)+'<div class="flex"><input type="text" inputmode="decimal" dir="ltr" placeholder="0" class="'+cls+'" data-k="'+key+'" value="'+show+'">'+(o.unit?'<span class="inline-flex items-center px-3 text-[11px] font-mono text-muted-foreground bg-muted/60 border border-border rounded-l-lg select-none whitespace-nowrap">'+o.unit+'</span>':'')+'</div>'
 +(o.hint?'<p class="text-[9px] text-muted-foreground/70 flex items-center gap-1">'+INFO+o.hint+'</p>':'')
 +(f&&o.min!==undefined&&r<o.min?'<p class="text-[9px] text-yellow-500 flex items-center gap-1">'+WARN+' أقل من الموصى ('+o.min+')</p>':'')
 +(f&&o.max!==undefined&&r>o.max?'<p class="text-[9px] text-yellow-500 flex items-center gap-1">'+WARN+' أعلى من الموصى ('+o.max+')</p>':'')+'</div>'}
function sel(key,ar,en,opts,wrap){var h='<div class="space-y-1">'+lab(ar,en)+'<select class="input-engineering w-full text-xs" data-k="'+key+'">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(String(S[key])===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div>';return wrap?'<div class="col-span-full">'+h+'</div>':h}
var BADGE={green:"bg-emerald-500/10 text-emerald-500 border-emerald-500/20",blue:"bg-blue-500/10 text-blue-400 border-blue-500/20",orange:"bg-orange-500/10 text-orange-400 border-orange-500/20",red:"bg-destructive/10 text-destructive border-destructive/20",purple:"bg-purple-500/10 text-purple-400 border-purple-500/20"};
function tog(key,ar,en,badge,col){var on=!!S[key];return '<div data-t="'+key+'" class="flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all duration-200 select-none\n        '+(on?'border-primary/30 bg-primary/5':'border-border bg-muted/20 hover:bg-muted/40')+'"><div class="w-9 h-5 rounded-full relative transition-colors duration-200 flex-shrink-0 '+(on?'bg-primary':'bg-muted-foreground/30')+'"><div class="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 '+(on?'left-[18px]':'left-0.5')+'"></div></div><div class="flex-1"><span class="text-xs font-bold text-foreground block">'+ar+'</span><span class="text-[9px] text-muted-foreground font-mono">'+en+'</span></div>'+(badge?'<span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border '+BADGE[col]+'">'+badge+'</span>':'')+'</div>'}
function chev(h,open){return open?h.replace(/(lucide-chevron-down[^"]*)"/,'$1 rotate-180"'):h}
function sec(id,hi,bd){return '<div class="glass-card-elevated overflow-hidden" data-sec="'+id+'">'+chev(HEAD[hi],OPEN[id])+(OPEN[id]?'<div>'+bd+'</div>':'')+'</div>'}
function bodyw(x){return '<div class="px-5 pb-5 space-y-4 border-t border-border/50 pt-4">'+x+'</div>'}
function pct(v,lo,hi,d){return Math.min(hi,Math.max(lo,v||d))}
function adm(key,ar,en,badge,col,fields){var o=tog(key,ar,en,badge,col);if(S[key])o+='<div class="pr-12 grid grid-cols-1 sm:grid-cols-2 gap-3">'+fields+'</div>';return o}
function gtot(){var s=S;return (s.useHRWRA?-Math.max(12,s.hrwraPercent||12):0)+(s.useWRA&&!s.useHRWRA?-Math.max(5,s.wraPercent||5):0)+(s.aggShape==="rounded"||s.useRoundedAgg?-(s.roundedWaterPct==null||s.roundedWaterPct===''?8:Math.abs(+s.roundedWaterPct)):0)+0+(s.useRetarder?-(s.retarderPercent>0?s.retarderPercent:0):0)+(s.useAccelerator?(s.acceleratorPercent>0?s.acceleratorPercent:0):0)+(s.useShrinkageReducer?(s.shrinkageWaterPct||0):0)}
function secT(id,hi,ar,en,bd){var h=HEAD[hi].replace(/(font-bold text-base text-foreground">)[^<]*/,'$1'+ar).replace(/(text-\[11px\] text-muted-foreground font-mono">)[^<]*/,'$1'+en);return '<div class="glass-card-elevated overflow-hidden" data-sec="'+id+'">'+chev(h,OPEN[id])+(OPEN[id]?'<div>'+bd+'</div>':'')+'</div>'}
function lw(e){var w=ECP.limits(e).wc;return w==null?1:w}
function lc(e){return ECP.limits(e).cem||0}
function airOf(e){if(e.freezeThaw){var f=ECP.freezeAir(e.maxAggSize);if(f!=null)return f;return r1e[e.maxAggSize]!=null?r1e[e.maxAggSize]:5}return e.airEntrained?(r0e[e.maxAggSize]!=null?r0e[e.maxAggSize]:5):(t0e[e.maxAggSize]!=null?t0e[e.maxAggSize]:2)}
function airSrc(e){return e.freezeThaw?(ECP.freezeAir(e.maxAggSize)!=null?'ECP 203 '+ECP.FREEZE_REF:'ACI 211.1 (لا قيمة بالكود لمقاس 10 مم أو أقل)'):e.airEntrained?'ACI 211.1 Table 6.3.3 (مرجع ACI وليس ECP)':'ACI 211.1 Table 6.3.3 هواء محبوس (مرجع ACI وليس ECP)'}
function box(h,cls){return '<div class="px-3 py-2 rounded-lg border text-[11px] leading-6 '+(cls||'border-primary/20 bg-primary/5')+'">'+h+'</div>'}
function strengthBox(){var T=ECP.target(S);if(!(T.fcu>0))return box('أدخل fcu لحساب fm.');
 return box('<b>fcu</b> على مكعب 150 مم = <b dir="ltr">'+T.fcu+'</b> N/mm² (جدول 2-14)<br>'+T.rule+'<br><b>fm = fcu + M = <span dir="ltr">'+T.fcu+' + '+T.M+' = '+T.fm+'</span> N/mm²</b> (معادلة 2-11 ص 2-43)<br><span class="text-muted-foreground">المرجع: '+T.ref+'</span>')}
function limitsBox(){var L=ECP.limits(S);
 if(!L.rows.length)return box('لا يوجد حد من جداول الكود لهذه المدخلات. حد الأسمنت الأدنى من خانة المشروع فقط. (الكود لا يعطي جدولاً للخرسانة العادية في بيئة غير مصنفة.)','border-border bg-muted/20');
 var h='<div class="font-bold mb-1">الحدود المطبقة (الأشد في كل عمود)</div><div class="overflow-x-auto"><table class="w-full text-[11px] border-collapse"><thead><tr class="bg-muted/50"><th class="p-1 border border-border">البند</th><th class="p-1 border border-border">أقصى w/c</th><th class="p-1 border border-border">أدنى أسمنت kg/m³</th><th class="p-1 border border-border">أدنى fcu</th><th class="p-1 border border-border">أدنى غطاء mm</th><th class="p-1 border border-border">المرجع</th></tr></thead><tbody>';
 L.rows.forEach(function(r){h+='<tr><td class="p-1 border border-border">'+r.name+(r.adj?'<br><span class="text-muted-foreground">'+r.adj+'</span>':'')+'</td><td class="p-1 border border-border text-center font-mono">'+(r.wc==null?'-':r.wc)+'</td><td class="p-1 border border-border text-center font-mono">'+(r.cem||'-')+'</td><td class="p-1 border border-border text-center font-mono">'+(r.fcu||'-')+'</td><td class="p-1 border border-border text-center font-mono">'+(r.cov||'-')+'</td><td class="p-1 border border-border">'+r.tab+'</td></tr>'});
 h+='<tr class="font-bold bg-primary/10"><td class="p-1 border border-border">الحاكم</td><td class="p-1 border border-border text-center font-mono">'+(L.wc==null?'-':L.wc)+'</td><td class="p-1 border border-border text-center font-mono">'+(L.cem||'-')+'</td><td class="p-1 border border-border text-center font-mono">'+(L.fcu||'-')+'</td><td class="p-1 border border-border text-center font-mono">'+(L.cover||'-')+'</td><td class="p-1 border border-border"></td></tr></tbody></table></div>';
 return box(h)}
function rowsTbl(R,empty){if(!R.length)return box(empty,'border-border bg-muted/20');
 return box('<div class="overflow-x-auto"><table class="w-full text-[11px] border-collapse"><thead><tr class="bg-muted/50"><th class="p-1 border border-border">البند</th><th class="p-1 border border-border">القيمة</th><th class="p-1 border border-border">الحد</th><th class="p-1 border border-border">النتيجة</th><th class="p-1 border border-border">المرجع</th></tr></thead><tbody>'+R.map(function(r){return '<tr><td class="p-1 border border-border">'+r.name+'</td><td class="p-1 border border-border text-center font-mono">'+r.val+' '+r.unit+'</td><td class="p-1 border border-border text-center font-mono">'+r.lim+' '+r.unit+'</td><td class="p-1 border border-border text-center '+(r.ok?'text-emerald-500':'text-destructive')+'">'+(r.ok?'مطابق':(r.mid?'يلزم اختبار إضافي':'غير مطابق'))+'</td><td class="p-1 border border-border">'+r.ref+'</td></tr>'}).join('')+'</tbody></table></div>')}
function aggBox(){return rowsTbl(ECP.aggRows(S),'لم تُدخل نتائج اختبارات ركام بعد.')}
function watBox(){return rowsTbl(ECP.waterRows(S),'لم تُدخل نتائج تحليل ماء بعد.')}
function body(){
 var h='';
 if(TAB==='requirements'){
  h+='<div class="flex gap-2"><button type="button" data-demo="1" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-primary/10 border border-primary/30 text-primary">مثال تجريبي</button><button type="button" data-demo="0" class="px-3 py-1.5 rounded-lg text-xs font-bold border border-border text-muted-foreground">مسح المدخلات</button></div>';
  h+='<div class="glass-card-elevated overflow-hidden" data-sec="qr">'+chev(HEAD[0],OPEN.qr)+(OPEN.qr?QR:'')+'</div>';
  h+=secT('req',1,'متطلبات التصميم','Design Requirements, ECP 203-2025',bodyw(
   sel('structure','نوع العنصر الخرساني','Structure type, ECP 203 cl. 2-3-2-1',ECP.STRUCT.map(function(x){return [x[0],x[1]]}),1)
   +(S.structure==='reinforced'||!S.structure?sel('steelFy','مقاومة خضوع حديد التسليح fy','Reinforcement yield strength fy, ECP 203 Table 2-13',ECP.FY.map(function(x){return [x[0],x[1]+' (أدنى رتبة '+x[2]+')']}),1):'')
   +sel('specimen','نوع العينة المُدخلة للمقاومة','Specimen, ECP 203 Table 2-14',ECP.SPEC.map(function(x){return [x[0],x[1]+' (معامل '+x[2]+')']}),1)
   +num('targetStrength',"المقاومة المميزة المطلوبة fcu",'Characteristic strength, 28 days, ECP 203 cl. 2-3-2-1',{unit:'N/mm²',hint:'الرتب: مسلحة من 20 إلى 60 حسب fy (جدول 2-13 ص 2-22)، سابقة الإجهاد 30 إلى 60، عادية 15 على الأقل (بند 2-3-2-1 ص 2-21)',min:15,max:60})
   +num('prevCount','عدد النتائج السابقة المتتابعة (اختياري)','Previous consecutive results, cl. 2-4-2-2',{hint:'40 أو أكثر من خلطات مماثلة خلال 12 شهراً (بند 2-4-2-2 ص 2-43). فارغ = بدون بيانات'})
   +num('stdDev','الانحراف المعياري S (اختياري)','Standard deviation S',{unit:'N/mm²',hint:'يُستخدم فقط مع 40 نتيجة أو أكثر: M = 1.64 × S (معادلة 2-12)'})
   +'<div class="col-span-full">'+strengthBox()+'</div>'
   +sel('slump','هبوط الخرسانة (Slump)','Target Slump, ECP 203 Table 2-11 p. 2-20',[['25-50','25 إلى 50 مم (جدول 2-11: خرسانة كتلية)'],['75-100','75 إلى 100 مم (جدول 2-11: تسليح متوسط 75 إلى 125 مم)'],['150-175','150 إلى 175 مم (جدول 2-11: 125 إلى 200 مم، يلزم إضافات كيميائية)']],1)
   +sel('maxAggSize','أقصى مقاس اسمي للركام (NMS)','Nominal Maximum Size, ECP 203 cl. 2-2-2-1 (و, ز)',[['9.5','9.5 mm'],['12.5','12.5 mm'],['19','19 mm (الأكثر شيوعاً)'],['25','25 mm (أقصى حد لسابقة الإجهاد)'],['37.5','37.5 mm (أقصى حد للمسلحة 38 مم)'],['50','50 mm (أعلى من حد الكود)']],1)
   +num('minDim','أصغر بُعد بين جانبي القالب (اختياري)','Narrowest form dimension',{unit:'mm',hint:'المقاس لا يزيد على خُمسه (بند 2-2-2-1 و)'})
   +num('slabThk','سمك البلاطة (اختياري)','Slab thickness',{unit:'mm',hint:'المقاس لا يزيد على ثُلثه'})
   +num('barSpace','المسافة الخالصة بين الأسياخ (اختياري)','Clear bar spacing',{unit:'mm',hint:'المقاس لا يزيد على ثلاثة أرباعها'})
   +num('concTemp','درجة حرارة الخرسانة المتوقعة عند الصب (اختياري)','Concrete temperature',{unit:'°C',hint:'لا تزيد على 35 م (بند 2-3-1-6 ص 2-21)'})
   +num('minCementUser','أقل محتوى مواد أسمنتية من مواصفات المشروع (اختياري)','Project min cementitious content',{unit:'kg/m³',hint:'يُؤخذ الأكبر بينه وبين حد جداول الكود. فارغ = حد الكود فقط'})+num('maxCementUser','أقصى محتوى مواد أسمنتية من مواصفات المشروع (اختياري)','Project max cementitious content',{unit:'kg/m³',hint:'تحذير ثابت من الكود: 450 كجم/م³ مع CEM I و500 مع المواد الأخرى (بند 2-3-4-2-4 ص 2-30)'})
   +'<div class="col-span-full">'+tog('freezeThaw','تعرض للتجمد والذوبان','ECP 203 cl. 2-3-4-2-15: هواء محبوس حسب الكود','AEA','blue')+'</div>'
   +'<div class="col-span-full">'+tog('abrasion','سطح معرض للبري والتآكل (رصف، أرضيات)','ECP 203 cl. 2-3-4-3-2','','blue')+'</div>'
   +'<div class="col-span-full">'+tog('airEntrained','هواء محبوس بالطريقة الأولية ACI (بدون تجمد)','ACI 211.1 Table 6.3.3 (مرجع ACI وليس ECP)','AEA','blue')+'</div>'));
  h+=secT('exp',1,'بيئة التعرض والتحمل مع الزمن','Exposure, ECP 203 Tables 2-21 to 2-24',bodyw(
   '<div class="col-span-full text-[11px] text-muted-foreground">الحدود مأخوذة من جداول 2-21 إلى 2-24 للتحمل مع الزمن. عند اختيار أكثر من بيئة يُؤخذ الأشد في كل عمود.</div>'
   +sel('carbClass','الكربنة: درجة الرطوبة، جدول 2-21 ص 2-32','Carbonation, Table 2-21',[['none','غير محدد']].concat(Object.keys(ECP.CARB).map(function(k){return [k,ECP.CARB[k].ar]})),1)
   +sel('chlClass','الكلوريدات: جدول 2-22 ص 2-33','Chlorides, Table 2-22',[['none','لا يوجد']].concat(Object.keys(ECP.CHL).map(function(k){return [k,ECP.CHL[k].ar]})),1)
   +sel('seaClass','ماء البحر والهجوم المزدوج: جدول 2-23 ص 2-34','Seawater, Table 2-23',[['none','لا يوجد']].concat(Object.keys(ECP.SEA).map(function(k){return [k,ECP.SEA[k].ar]})),1)
   +num('sulfSoilTotal','كبريتات SO4 الكلية في التربة (اختياري)','Total SO4 in soil, Table 2-24',{unit:'%'})
   +num('sulfSoil21','كبريتات في مستخلص 2:1 تربة إلى ماء (اختياري)','SO4 in 2:1 soil-water extract',{unit:'g/L'})
   +num('sulfGW','كبريتات في الماء الأرضي (اختياري)','SO4 in groundwater',{unit:'ppm'})
   +num('mgSO4','كبريتات مغنسيوم في الماء الأرضي (اختياري)','Magnesium sulfate',{unit:'ppm',hint:'أكثر من 1200 ppm: هامش جدول 2-24'})
   +num('phEnv','pH الوسط المحيط (اختياري)','pH of environment',{hint:'أقل من 5.5: بند 2-3-4-2-14 ص 2-36'})
   +'<div class="col-span-full">'+tog('soilContact','العنصر تحت سطح الأرض أو ملامس للتربة (أساسات)','cl. 2-2-1 ب-4','','blue')+'</div>'
   +'<div class="col-span-full">'+limitsBox()+'</div>'));
  h+=secT('cem',2,'نوع الأسمنت وطريقة المعالجة','Cement type CEM, ECP 203 cl. 2-2-1',bodyw(sel('cemType','نوع الأسمنت','Cement type, ECP 203 cl. 2-2-1',ECP.CEM,1)
   +sel('cemGrade','رتبة الأسمنت (N/mm²)','Cement grade',ECP.CEMGRADES.map(function(x){return [x,x]}),1)
   +sel('curingMethod','طريقة المعالجة','Curing Method (مرجع ACI 308R)',[['moist_7d','معالجة رطبة 7 أيام'],['moist_28d','معالجة رطبة 28 يوم'],['steam','بخار مضغوط (Precast)'],['air','هوائية حقلية، كفاءة أقل']],1)
   +num('cementSpecificGravity','الكثافة النسبية للأسمنت','Cement Specific Gravity',{hint:'عادةً 3.15 (OPC)، ASTM C188',min:3,max:3.3})));
  h+=sec('qual',3,bodyw(sel('aggShape','شكل الركام','Aggregate Shape',[['crushed','مكسور — يزيد الترابط والمقاومة'],['rounded','مدور — يقلل الماء 8% (ACI 211.1-22 جدول 5.3.3.1 ص 15)']],1)
   +(S.aggShape==='rounded'?num('roundedWaterPct','تقليل الماء بسبب الركام المدور','Water reduction for rounded aggregate %',{unit:'%',hint:'ACI 211.1-22 Table 5.3.3.1 (ص 15): 8%؛ تقدر تعدلها'}):'')
   +sel('aggGrading','تدرج الركام','Aggregate Grading',[['poor','سيء — يحتاج ماء أكثر'],['normal','عادي — ACI C33'],['well','جيد — لا رقم في ACI 211.1، لا تأثير على الحساب']],1)
   +sel('cementQuality','جودة الأسمنت','Cement Quality',[['standard','قياسي'],['high','عالي (لا رقم في ACI 211.1، لا تأثير على الحساب)']],1)));
 }else if(TAB==='materials'){
  h+=pullAllBox();
  h+=sec('coarse',4,bodyw(num('coarseSpecificGravity','الكثافة النسبية (SSD)','Specific Gravity (Bulk SSD)',{hint:'ASTM C127 — عادةً 2.5–2.8',min:2.3,max:3})+ccPullBox('coarseSpecificGravity')
   +num('coarseAbsorption','نسبة الامتصاص','Absorption %',{unit:'%',max:5})+ccPullBox('coarseAbsorption')+num('coarseMoistureContent','المحتوى الرطوبي','Moisture Content %',{unit:'%',max:8})+pullRow('coarse')
   +num('coarseUnitWeight','وزن الوحدة الجاف المدكوك','Dry Rodded Unit Weight — ASTM C29',{unit:'kg/m³',hint:'عادةً 1500–1700 kg/m³',min:1350,max:1850})+ccPullBox('coarseUnitWeight')));
  h+=sec('fine',5,bodyw(num('fineSpecificGravity','الكثافة النسبية (SSD)','Specific Gravity (Bulk SSD)',{hint:'ASTM C128 — عادةً 2.5–2.7',min:2.2,max:2.85})+ccPullBox('fineSpecificGravity')
   +num('fineAbsorption','نسبة الامتصاص','Absorption %',{unit:'%',max:7})+ccPullBox('fineAbsorption')+num('fineMoistureContent','المحتوى الرطوبي','Moisture Content %',{unit:'%',max:10})+pullRow('fine')
   +num('finenessModulus','معامل النعومة (FM)','Fineness Modulus — ASTM C136',{hint:'المدى المثالي: 2.3–3.1 (ASTM C33 §6.1)',min:2.3,max:3.1})+ccPullBox('finenessModulus')));
   h+=secT('agg',4,'فحص صلاحية الركام','Aggregate suitability, ECP 203 Tables 2-1 to 2-4',bodyw(
   '<div class="col-span-full text-[11px] text-muted-foreground">أدخل ما تتوفر لك نتائجه من اختبارات الركام (م.ق.م 1109). كل خانة فارغة لا تُفحص. الامتصاص يؤخذ من خانتي الركام الخشن والناعم.</div>'
   +sel('aggTypeC','نوع الركام الكبير','Coarse type',[['gravel','زلط (أو كسر زلط)'],['crushed','كسر أحجار']],1)
   +sel('aggTypeF','نوع الركام الصغير','Fine type',[['sand','رمل'],['crushed','ناعم كسر الأحجار']],1)
   +sel('finishType','نوع السطح الظاهر','Surface',[['exposed','عناصر خرسانية ظاهرة'],['fair','أسطح ظاهرة ملساء (Fair faced)']],1)
   +num('fines63C','مواد ناعمة مارة من منخل 63 ميكرون: كبير','Fines 63 µm coarse',{unit:'%'})+num('fines63F','مواد ناعمة مارة من منخل 63 ميكرون: صغير','Fines 63 µm fine',{unit:'%'})
   +num('clayC','طين وكتل قابلة للتفتت: كبير','Clay lumps coarse',{unit:'%'})+num('clayF','طين وكتل قابلة للتفتت: صغير','Clay lumps fine',{unit:'%'})
   +num('laLos','معامل لوس أنجلوس','Los Angeles',{unit:'%'})+num('impactVal','معامل الصدم','Impact value',{unit:'%'})
   +num('flakiness','معامل التفلطح','Flakiness',{unit:'%'})+num('shapeIdx','معامل الشكل','Shape index',{unit:'%'})
   +num('orgC','شوائب عضوية خفيفة الوزن: كبير','Organic impurities coarse',{unit:'%'})+num('orgF','شوائب عضوية خفيفة الوزن: صغير','Organic impurities fine',{unit:'%'})
   +num('clC','كلوريدات Cl ذائبة في الماء: كبير','Chloride coarse',{unit:'%'})+num('clF','كلوريدات Cl ذائبة في الماء: صغير','Chloride fine',{unit:'%'})
   +num('so3C','كبريتات SO3 الكلية: كبير','SO3 coarse',{unit:'%'})+num('so3F','كبريتات SO3 الكلية: صغير','SO3 fine',{unit:'%'})
   +num('mgC','ثبات الحجم، كبريتات مغنسيوم: كبير','Soundness Mg coarse',{unit:'%'})+num('mgF','ثبات الحجم، كبريتات مغنسيوم: صغير','Soundness Mg fine',{unit:'%'})
   +num('naC','ثبات الحجم، كبريتات صوديوم: كبير','Soundness Na coarse',{unit:'%'})+num('naF','ثبات الحجم، كبريتات صوديوم: صغير','Soundness Na fine',{unit:'%'})
   +num('asrBar','التفاعل القلوي السيليسي: تمدد المنشور المعجل 14 يوم','ASR mortar bar, Table 2-3',{unit:'%'})
   +num('asrC1293','التفاعل القلوي السيليسي: C1293 سنة','ASR C1293, Table 2-3',{unit:'%'})
   +num('carbC586','التفاعل القلوي الكربوناتي: C586','Alkali-carbonate C586, Table 2-4',{unit:'%'})
   +'<div class="col-span-full">'+aggBox()+'</div>'));
  h+=secT('wat',5,'ماء الخلط (اختياري)','Mixing water, ECP 203 cl. 2-2-3',bodyw(
   sel('waterSource','مصدر ماء الخلط','Water source',[['potable','ماء شرب'],['other','مصدر آخر (يلزم تحليل)'],['sea','ماء بحر']],1)
   +num('wTDS','الأملاح الكلية الذائبة T.D.S','TDS',{unit:'g/L',hint:'الحد 2.00'})+num('wCl','الكلوريدات Cl','Chloride',{unit:'g/L',hint:'الحد 0.50'})
   +num('wSO3','الكبريتات SO3','Sulfate',{unit:'g/L',hint:'الحد 0.30'})+num('wCarb','الكربونات والبيكربونات','Carbonates',{unit:'g/L',hint:'الحد 1.00'})
   +num('wNaS','كبريتيد الصوديوم','Sodium sulfide',{unit:'g/L',hint:'الحد 0.10'})+num('wOrg','المواد العضوية','Organic',{unit:'g/L',hint:'الحد 0.20'})
   +num('wInorg','المواد غير العضوية (طين وعالقة)','Inorganic',{unit:'g/L',hint:'الحد 2.00'})+num('wPH','الأس الهيدروجيني pH','pH',{hint:'لا يقل عن 7.00'})
   +num('wSetI','زمن الشك الابتدائي للأسمنت بالماء','Initial set',{unit:'min',hint:'لا يقل عن 45 دقيقة'})+num('wSetIdiff','فرق الشك الابتدائي عن الماء المقطر','Initial set diff',{unit:'%',hint:'لا يزيد على 25%'})
   +num('wSetF','زمن الشك النهائي','Final set',{unit:'h',hint:'لا يزيد على 12 ساعة'})+num('wSetFdiff','فرق الشك النهائي عن الماء المقطر','Final set diff',{unit:'%',hint:'لا يزيد على 25%'})
   +num('wMort7','مقاومة مونة 7 أيام نسبة إلى الماء المقطر','7-day mortar',{unit:'%',hint:'لا تقل عن 90%'})
   +'<div class="col-span-full">'+watBox()+'</div>'));
  var w=ws[S.scmType]||{};
  var scm='<div class="col-span-full">'+tog('useSCM','استخدام إضافات معدنية (SCM)','Use Supplementary Cementitious Materials','SCM','orange')+'</div>';
  if(S.useSCM)scm+='<div class="col-span-full grid grid-cols-1 sm:grid-cols-2 gap-4">'+sel('scmType','نوع الإضافة المعدنية','SCM Type',[['fly_ash_F','رماد متطاير Class F (ACI 211.1-22 §4.7.6: 15–25%)'],['fly_ash_C','رماد متطاير Class C (§4.7.6: 15–35%)'],['slag','خبث أفران GGBFS (§4.7.6: 25–70%؛ §7.3.2: عادةً 20–50% وحتى 80%)'],['silica_fume','غبار السيليكا SF (§4.7.6 و§7.3.3: 5–10%)'],['metakaolin','ميتاكاولين (§7.3.4: 5–15%)'],['natural_pozzolan','بوزولان طبيعي (§4.7.6: 10–20%)'],['rice_husk_ash','رماد قشر الأرز (بدون نسبة في المرجع)'],['limestone_powder','مسحوق جيري (BS 8500-1 Table A.6: 6–20% في IIA؛ ACI بدون نسبة)']])
   +admPickSCM()+num('scmPercent','نسبة الإحلال من الأسمنت','Replacement % of Cement',{unit:'%',hint:(w.maxPct?'المدى النموذجي '+w.minPct+'–'+w.maxPct+'% (ACI 211.1-22 '+(S.scmType==='metakaolin'?'§7.3.4 ص 20':'§4.7.6 ص 11')+'، للخلطة التجريبية الأولى فقط). ':'')+'أدخل النسبة بنفسك',min:0,max:100})
   +num('scmSpecificGravity','الكثافة النسبية للإضافة','SCM Specific Gravity',{hint:'مطلوبة: من نشرة المورد أو اختبار (لا قيمة افتراضية)',min:2,max:3})+(w.waterUser?num('scmWaterPct','تغيّر الماء بسبب الإضافة','Water change % (user-entered, negative = reduction)',{unit:'%',hint:'لا يوجد رقم في ACI لهذه الإضافة؛ تدخله أنت'}):'')+'</div>';
  h+=sec('scm',6,bodyw(scm));
 }else if(TAB==='admixtures'){
  h+='<div class="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-emerald-500/8 border border-emerald-500/20">'+ADMI+'<span class="text-[10px] text-emerald-400 leading-relaxed">تفعيل الإضافات يُخفِّض الماء تلقائياً ← ينخفض الأسمنت مع ثبات w/cm والمقاومة.<span class="font-bold"> WRA: −5% | HRWRA: −12% (ACI 211.1-22 جدول 5.3.3.1 ص 15؛ §4.7.6: لا تقل عن 5% و12%). الأعلى من بيانات المورد</span></span></div>';
  var g=gtot(),b=bodyw('<div class="col-span-full space-y-3">'
   +adm('useWRA','مُخفِّض الماء WRA — Mid Range','Water Reducing Admixture — ASTM C494 Type A — تخفيض 5% (ACI 211.1-22 جدول 5.3.3.1 ص 15، §4.7.6: لا يقل عن 5%)','−'+Math.max(5,S.wraPercent||5)+'% ماء','green',admPick('wra',['A','D'])+sel('wraType','نوع الملدن (ASTM C494)','ASTM C494 type',[['A','Type A — ملدن (مخفض ماء)'],['D','Type D — ملدن مؤخر للشك'],['E','Type E — ملدن مسرّع للشك']])+num('wraPercent','نسبة تخفيض الماء','Water Reduction % (min 5)',{unit:'%',min:5,hint:'ACI 211.1-22 §4.7.6 (ص 11) وجدول 5.3.3.1: 5%. ACI 212.3R-10 §6.7.1 (ص 18): لا يقل عن 5%، وحتى 12% لـ MRWRA، و5–10% للجنوسلفونات. الأعلى من بيانات المورد'})+num('wraDosage','الجرعة (من نشرة المورد)','Dosage (supplier data)',{unit:'ml/100kg'})+num('wraUnitPrice','سعر اللتر','Unit price',{unit:'ج.م/لتر',hint:'فارغ = مفيش حساب تكلفة'})+admInfo('wra')+admCost('wra'))
   +adm('useHRWRA','ملدّن فائق HRWRA / Superplasticizer','High Range WRA — ASTM C494 Type F/G — تخفيض 12% (ACI 211.1-22 جدول 5.3.3.1 ص 15، §4.7.6: لا يقل عن 12%)','−'+Math.max(12,S.hrwraPercent||12)+'% ماء','green',admPick('hrwra',['F','G'])+sel('hrwraType','نوع الملدن الفائق (ASTM C494)','ASTM C494 type',[['F','Type F — فائق التلدين'],['G','Type G — فائق التلدين ومؤخر']])+num('hrwraPercent','نسبة تخفيض الماء','Water Reduction % (min 12)',{unit:'%',min:12,hint:'ACI 211.1-22 §4.7.6 (ص 11) وجدول 5.3.3.1: 12%. ACI 212.3R-10 §6.7.1 (ص 18): لا يقل عن 12% وبلا حد أعلى (تخفيضات أكبر من 30% متسجلة)؛ جدول ص 2: 12 إلى 40%. الأعلى من بيانات المورد'})+num('hrwraDosage','الجرعة (من نشرة المورد)','Dosage (supplier data)',{unit:'ml/100kg'})+num('hrwraUnitPrice','سعر اللتر','Unit price',{unit:'ج.م/لتر',hint:'فارغ = مفيش حساب تكلفة'})+admInfo('hrwra')+admCost('hrwra'))
   +adm('useRetarder','مُبطِّئ الشك — Retarder','Set Retarder — ASTM C494 Type B/D',(S.retarderPercent>0?'−'+S.retarderPercent+'% ماء':'ماء: أدخل'),'purple',num('retarderPercent','نسبة تخفيض الماء','Water change % (user-entered, blank = none)',{unit:'%',hint:'ACI 211.1-22 gives no number for retarders: enter your supplier value or leave empty'})+num('retarderDosage','الجرعة (من نشرة المورد)','Dosage (supplier data)',{unit:'ml/100kg'}))
   +adm('useAccelerator','مُعجِّل الشك — Accelerator','Set Accelerator — ASTM C494 Type C/E',(S.acceleratorPercent>0?'+'+S.acceleratorPercent+'% ماء':'ماء: أدخل'),'orange',num('acceleratorPercent','نسبة زيادة الماء','Water change % (user-entered, blank = none)',{unit:'%',hint:'ACI 211.1-22 gives no number for accelerators: enter your supplier value or leave empty'})+num('acceleratorDosage','الجرعة (من نشرة المورد)','Dosage (supplier data)',{unit:'ml/100kg'}))
   +adm('useWaterproofing','مانع التسرب — Waterproofing','ASTM C494 Type D','نفاذية↓','blue',num('waterproofingDosage','الجرعة (من نشرة المورد)','Dosage (supplier data)',{unit:'kg/m³'}))
   +adm('useCorrosionInhibitor','مانع التآكل — Corrosion Inhibitor','ASTM C1582','حديد↑','red',num('corrosionInhibitorDosage','الجرعة (من نشرة المورد)','Dosage (supplier data)',{unit:'L/m³'}))
   +adm('useShrinkageReducer','مخفض الانكماش — SRA','Shrinkage Reducing Admixture','انكماش↓','purple',num('shrinkageReducerDosage','الجرعة (من نشرة المورد)','Dosage (supplier data)',{unit:'L/m³'})+num('shrinkageWaterPct','تغيّر الماء %','Water change % (user-entered, blank = none)',{unit:'%',hint:'ACI 211.1-22 gives no number for SRA: enter supplier value or leave empty'}))
   +adm('useAEA','مُثبِّت الهواء — AEA','Air Entraining Agent — ASTM C260','صقيع↓','blue',num('aeaDosage','الجرعة (من نشرة المورد)','Dosage (supplier data)',{unit:'ml/100kg'}))
   +((S.useWRA||S.useHRWRA||S.useRetarder||S.useAccelerator||S.useShrinkageReducer)?'<div class="flex flex-wrap items-center gap-2 px-4 py-3 rounded-xl bg-primary/8 border border-primary/25">'+SUMI+'<span class="text-xs font-bold text-foreground">إجمالي تعديلات الماء:</span>'+(S.useHRWRA?'<span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold">HRWRA −'+Math.max(12,S.hrwraPercent||12)+'%</span>':'')+(S.useWRA?'<span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary/15 text-primary font-bold">WRA −'+Math.max(5,S.wraPercent||5)+'%</span>':'')+'<span class="text-[10px] text-muted-foreground font-mono mr-auto font-bold">'+(g>0?'+':'')+g.toFixed(0)+'% ماء</span></div>':'')+'</div>');
  h+=sec('adm',7,b);
 }else{
  h+=sec('prices',8,bodyw(num('cementUnitPrice','سعر الأسمنت','Cement Price',{unit:'جنيه/طن',hint:'يُستخدم في تبويب التكلفة فقط. فارغ = لا حساب تكلفة'})+num('scmUnitPrice','سعر SCM','SCM Price',{unit:'جنيه/طن',hint:'رماد متطاير / خبث أفران'})));
 }
 return h}
function checks(){var e=S,a=[];
 a=a.concat(ECP.checks(e));
 if(!(e.finenessModulus>0)){}else if(e.finenessModulus<2.3)a.push({l:'warn',t:"FM = "+e.finenessModulus+" — الرمل ناعم جداً، يزيد الماء والأسمنت"});else if(e.finenessModulus>3.1)a.push({l:'warn',t:"FM = "+e.finenessModulus+" — الرمل خشن جداً، يؤثر على قابلية التشغيل"});
 if(e.coarseSpecificGravity>0&&(e.coarseSpecificGravity<2.3||e.coarseSpecificGravity>3))a.push({l:'warn',t:"كثافة الخشن "+e.coarseSpecificGravity+" خارج المدى (2.3–3.0)"});
 if(e.fineSpecificGravity>0&&(e.fineSpecificGravity<2.2||e.fineSpecificGravity>2.9))a.push({l:'warn',t:"كثافة الناعم "+e.fineSpecificGravity+" خارج المدى (2.2–2.9)"});
 if(e.useSCM&&e.scmType!=="none"){var f={fly_ash_F:[15,25],fly_ash_C:[15,35],slag:[25,70],silica_fume:[5,10],metakaolin:[5,15],natural_pozzolan:[10,20]},r=f[e.scmType]||[0,100];
  if(e.scmPercent<r[0]||e.scmPercent>r[1])a.push({l:'warn',t:"SCM "+e.scmPercent+"% خارج النطاق الموصى ("+r[0]+"–"+r[1]+"%) مرجع ACI/ASTM وليس ECP"});
}
 if(e.useWRA&&e.useHRWRA)a.push({l:'warn',t:"WRA و HRWRA معاً — لا رقم في ACI للجمع بينهما: يُحسب HRWRA فقط"});
 if(e.useRetarder&&e.useAccelerator)a.push({l:'error',t:"المُبطِّئ والمُعجِّل لا يُستخدمان معاً — متضادان"});
 if(e.slump==="150-175"&&!e.useHRWRA&&!e.useWRA)a.push({l:'info',t:"هبوط 150–175 مم بدون إضافات — يُنصح بـ HRWRA للحفاظ على w/cm"});
 if(e.useShrinkageReducer&&!e.shrinkageWaterPct)a.push({l:'info',t:"SRA: لا رقم في ACI لتأثيره على الماء. أدخل تغيّر الماء من المورد أو اتركه فارغًا (لا تأثير)"});
 if(e.useSCM&&e.scmType==="silica_fume"&&!e.useHRWRA&&!e.scmWaterPct)a.push({l:'warn',t:"السيليكا فيوم (ACI 7.3.3): يزيد الماء المطلوب ويحتاج HRWRA أو زيادة ماء. لا رقم في ACI، أدخل تغيّر الماء"});
 if(e.useRetarder&&!(e.retarderPercent>0)||e.useAccelerator&&!(e.acceleratorPercent>0))a.push({l:'info',t:"المُبطِّئ/المُعجِّل: لا رقم في ACI لتأثيره على الماء. أدخله من المورد أو اتركه فارغًا"});
 return a}
function checksHTML(){var t=checks();
 if(!t.length)return '<div class="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/8 border border-emerald-500/20">'+OKI+'<span class="text-xs font-bold text-emerald-500">جميع المدخلات ضمن النطاقات المقبولة ✓</span></div>';
 var r=t.filter(function(x){return x.l==='error'}),n=t.filter(function(x){return x.l==='warn'}),i=t.filter(function(x){return x.l==='info'});
 var bg={error:'bg-destructive/8 border-destructive/20',warn:'bg-yellow-500/8 border-yellow-500/20',info:'bg-primary/5 border-primary/20'},tc={error:'text-destructive',warn:'text-yellow-500',info:'text-primary/80'};
 return '<div class="glass-card-elevated p-4 space-y-3"><div class="flex items-center gap-2">'+HDRI+'<span class="font-bold text-sm text-foreground">التحقق التلقائي من المدخلات</span><div class="flex gap-1.5 mr-auto">'
  +(r.length?'<span class="text-[9px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20 font-bold">'+r.length+' خطأ</span>':'')
  +(n.length?'<span class="text-[9px] px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 font-bold">'+n.length+' تحذير</span>':'')
  +(i.length?'<span class="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-bold">'+i.length+' ملاحظة</span>':'')+'</div></div><div class="space-y-2">'
  +r.concat(n,i).map(function(x){return '<div class="flex items-start gap-2 px-3 py-2 rounded-lg border text-xs\n            '+bg[x.l]+'">'+WARN4+'<span class="'+tc[x.l]+'">'+esc(x.t)+'</span></div>'}).join('')+'</div></div>'}
var panel=null,P3,P4,P5,tabs,LOCKI='',CALCBTN='',lockBtn=null,LK0='',LK1='';
var TABIDS=['requirements','materials','admixtures','prices'];
function mixSave(){try{var d={},o=Cq;Object.keys(S).forEach(function(k){if(JSON.stringify(S[k])!==JSON.stringify(o[k]))d[k]=S[k]});var pi={},has=false;[].forEach.call(document.querySelectorAll('input[data-pi]'),function(i){if(i.value){pi[i.getAttribute('data-pi')]=i.value;has=true}});if(Object.keys(d).length||has)CCk.s('cc-mix',JSON.stringify({s:d,pi:pi}));else CCk.d('cc-mix')}catch(e){}}
function render(){
 mixSave();
 var ae=document.activeElement,key=ae&&ae.getAttribute&&ae.getAttribute('data-k'),ss=ae&&ae.selectionStart;
 P3.innerHTML=body();P4.innerHTML=checksHTML();
 if(key&&ae.tagName==='INPUT'){var n=P3.querySelector('input[data-k="'+key+'"]');if(n){n.focus();try{n.setSelectionRange(ss,ss)}catch(e){}}}
 [].forEach.call(tabs,function(t,i){var on=TABIDS[i]===TAB;t.className=t.className.replace(/bg-primary text-primary-foreground|bg-muted\/30 text-muted-foreground hover:bg-muted\/60/,on?'bg-primary text-primary-foreground':'bg-muted/30 text-muted-foreground hover:bg-muted/60')});
 P5.innerHTML=LOCKED?'<div class="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold">'+LOCKI+'التصميم مقفل — اضغط على زر القفل أعلاه للتعديل</div>':CALCBTN;
 var cb=P5.querySelector('button');if(cb)cb.onclick=calculate;
}
function lockRender(){lockBtn.className=LOCKED?'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border bg-amber-500/15 text-amber-500 border-amber-500/30 hover:bg-amber-500/25':'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border bg-muted/40 text-muted-foreground border-border hover:text-amber-500 hover:border-amber-500/30';lockBtn.innerHTML=LOCKED?LK1:LK0}
function toast(t,d,bad){var c=document.getElementById('cc-toasts');if(!c){c=document.createElement('div');c.id='cc-toasts';c.style.cssText='position:fixed;bottom:16px;left:16px;z-index:100;display:flex;flex-direction:column;gap:8px;max-width:360px';document.body.appendChild(c)}
 var x=document.createElement('div');x.className='glass-card-elevated p-4';x.style.cssText='direction:rtl;font-size:13px';x.innerHTML='<div class="font-bold '+(bad?'text-destructive':'text-foreground')+'">'+esc(t)+'</div><div class="text-xs text-muted-foreground">'+esc(d)+'</div>';c.appendChild(x);setTimeout(function(){x.remove()},5000)}
window.CC=window.CC||{};window.CC.toast=toast;
function info(){var o={};[].forEach.call(document.querySelectorAll('input[data-pi]'),function(i){o[i.getAttribute('data-pi')]=i.value});return o}
var ADDK=['useSCM','useWRA','useHRWRA','useRetarder','useAccelerator','useWaterproofing','useCorrosionInhibitor','useShrinkageReducer','useAEA'];
function plainState(){var o=Object.assign({},S);ADDK.forEach(function(k){o[k]=false});return o}
function anyAdd(){return ADDK.some(function(k){return !!S[k]})}
function cmpData(){var M=window.CCMIX,Q=M.results;if(!Q)return null;var P=Q.plain.r,A=Q.adm.r,sp=Q.plain.s,sa=Q.adm.s;
 var pr=sa.cementUnitPrice||2500,sr=sa.scmUnitPrice||1200;
 var cost=function(R){return R.pureCementContent/1000*pr+R.scmContent/1000*sr};
 var rows=[['Portland cement','kg/m³',P.pureCementContent,A.pureCementContent,0],['Mineral addition (SCM)','kg/m³',P.scmContent,A.scmContent,0],['Total cementitious','kg/m³',P.cementContent,A.cementContent,0],['Mixing water (adjusted)','kg/m³',P.waterAdjusted,A.waterAdjusted,0],['w/cm','',P.wcRatio,A.wcRatio,2],['Coarse aggregate (dry)','kg/m³',P.coarseAggDryWeight,A.coarseAggDryWeight,0],['Fine aggregate (dry)','kg/m³',P.fineAggDryWeight,A.fineAggDryWeight,0],['Air content','%',P.airContent,A.airContent,1],['Unit weight','kg/m³',P.totalWeight,A.totalWeight,0],['Cost of cement + SCM','per m³',cost(P),cost(A),1]];
 return {rows:rows,P:P,A:A,sp:sp,sa:sa,pr:pr,sr:sr,
  pcSave:P.pureCementContent-A.pureCementContent,pcPct:P.pureCementContent>0?(P.pureCementContent-A.pureCementContent)/P.pureCementContent*100:0,
  binderDiff:A.cementContent-P.cementContent,waterDiff:A.waterAdjusted-P.waterAdjusted,
  adms:A.admixtureDosages||[],active:anyAdd()}}
var FV=null;function calculate(){var r,rp,sp=plainState();try{r=h0e(S);rp=h0e(sp)}catch(e){toast('⚠ خطأ في المدخلات',e&&e.message||'تحقق من القيم المدخلة',true);return}
 var M=window.CCMIX;M.results={plain:{r:rp,s:sp},adm:{r:r,s:Object.assign({},S)}};M.cmp=cmpData;
 M.view=FV||(anyAdd()?'adm':'plain');
 M.setView=function(v){M.view=v;M.result=v==='plain'?rp:r;M.rstate=v==='plain'?sp:S};M.setView(M.view);
 if(M.onResult)M.onResult(M.result,M.rstate,info())}
window.CCMIX.demoAdm=function(v){var D1={targetStrength:30,slump:'75-100',maxAggSize:19,exposureCondition:'none',airEntrained:false,aggShape:'crushed',aggGrading:'normal',coarseSpecificGravity:2.65,coarseAbsorption:1,coarseMoistureContent:.5,coarseUnitWeight:1600,fineSpecificGravity:2.63,fineAbsorption:1.2,fineMoistureContent:3,finenessModulus:2.7,cementSpecificGravity:3.15,useSCM:true,scmType:'fly_ash_F',scmPercent:25,scmSpecificGravity:2.3,useHRWRA:true,hrwraPercent:12};Object.assign(S,Cq,D1);FV=v==='plain'?'plain':v;try{calculate()}finally{FV=null}render()};
function init(){
 if(panel)return;
 tabs=[].filter.call(document.querySelectorAll('button'),function(x){return /rounded-t-lg/.test(x.className)});
 if(tabs.length<4)return;
 panel=tabs[0].parentElement.parentElement;
 P3=panel.children[3];P4=panel.children[4];P5=panel.children[5];
 CALCBTN=P5.innerHTML;
 lockBtn=[].filter.call(panel.querySelectorAll('button'),function(b){return /قفل التصميم/.test(b.textContent)})[0];
 LK0=lockBtn.innerHTML;LK1=LK0.replace('lucide-lock-open','lucide-lock').replace('<path d="M7 11V7a5 5 0 0 1 9.9-1"></path>','<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>').replace('قفل التصميم','🔒 مقفل — اضغط للفتح');
 LOCKI=LK1.replace(/<svg[^>]*>/,function(m){return m.replace('w-3.5 h-3.5','w-5 h-5')}).replace('🔒 مقفل — اضغط للفتح','');
 lockBtn.onclick=function(){LOCKED=!LOCKED;lockRender();render()};
 [].forEach.call(tabs,function(t,i){t.onclick=function(){TAB=TABIDS[i];render()}});
 var pis=[].filter.call(panel.querySelectorAll('input'),function(i){return !P3.contains(i)});
 pis.forEach(function(i,n){i.setAttribute('data-pi',['projectName','contractor','consultant','sampleNumber','testDate','labName'][n])});
 P3.addEventListener('click',function(e){
  var dm=e.target.closest('[data-demo]');if(dm){var D1={targetStrength:30,slump:'75-100',maxAggSize:19,exposureCondition:'none',airEntrained:false,aggShape:'crushed',aggGrading:'normal',coarseSpecificGravity:2.65,coarseAbsorption:1,coarseMoistureContent:.5,coarseUnitWeight:1600,fineSpecificGravity:2.63,fineAbsorption:1.2,fineMoistureContent:3,finenessModulus:2.7,cementSpecificGravity:3.15},Z0={targetStrength:0,coarseSpecificGravity:0,coarseAbsorption:0,coarseMoistureContent:0,coarseUnitWeight:0,fineSpecificGravity:0,fineAbsorption:0,fineMoistureContent:0,finenessModulus:0,cementSpecificGravity:0};Object.assign(S,dm.getAttribute('data-demo')==='1'?D1:Z0);render();return}
  var pk=e.target.closest('[data-pullk]');if(pk){var k1=pk.getAttribute('data-pullk'),v1=ccPullVal(k1);if(v1!=null){S[k1]=v1;render()}return}
  var pa=e.target.closest('[data-pullall-btn]');if(pa){Object.keys(CCPULL).forEach(function(k){var v=ccPullVal(k);if(v!=null)S[k]=v});['coarse','fine'].forEach(function(k){var ss=ccMcSources(k);if(ss.length===1)S[k+'MoistureContent']=ss[0].mc});render();return}
  var pb=e.target.closest('[data-pull]');if(pb){var kd=pb.getAttribute('data-pull'),sl=P3.querySelector('[data-pullsel="'+kd+'"]'),ss=ccMcSources(kd),pick=ss[sl?parseInt(sl.value,10)||0:0];if(pick){S[kd==='fine'?'fineMoistureContent':'coarseMoistureContent']=pick.mc;render()}return}
  var h=e.target.closest('[data-sec]>button');if(h){var id=h.parentElement.getAttribute('data-sec');OPEN[id]=!OPEN[id];render();return}
  var t=e.target.closest('[data-t]');if(t){var k=t.getAttribute('data-t');S[k]=!S[k];render()}});
 P3.addEventListener('change',function(e){var k=e.target.getAttribute('data-k');if(!k||e.target.tagName!=='SELECT')return;var v=e.target.value;
  if(k==='maxAggSize')v=Number(v);S[k]=v;
  if(k==='scmType'){var w=ws[v];S.scmSpecificGravity=0;S.scmWaterPct=0;S.scmPercent=0}
  if(k==='wraType'||k==='hrwraType'){var tbl={A:5,D:5,E:5,F:12,G:12};if(tbl[v]!=null)S[(k==='wraType'?'wra':'hrwra')+'Percent']=tbl[v]}
  if(k==='wraProductId'||k==='hrwraProductId'){var kk=k.replace('ProductId',''),ap=admProdById(v);if(ap&&ap.computationEnabled===false)ap=null;if(ap){var ml=admDoseMl(ap);if(ml!=null)S[kk+'Dosage']=ml;var ty=(ap.astmC494Types||[]);if(ty.length)S[kk+'Type']=ty[0];S[kk+'ProductName']=ap.name}}
  if(k==='scmProductId'){var ps=admProdById(v);if(ps&&ps.computationEnabled!==false&&ps.dosage){
   var map={silica_fume:'silica_fume',fly_ash:'fly_ash_F',slag:'slag'};
   S.scmType=map[ps.scmType]||'silica_fume';S.scmPercent=ps.dosage.min;S.scmProductName=ps.name;S.scmProductSpec=ps.astm||''}}
  render()});
 P3.addEventListener('input',function(e){var k=e.target.getAttribute('data-k');if(!k||e.target.tagName!=='INPUT')return;
  var h=p0e(e.target.value);e.target.value=h;var g=parseFloat(h);if(isNaN(g)){if(h===''||h==='.')S[k]=0}else S[k]=g;P4.innerHTML=checksHTML()});
 P3.addEventListener('focusout',function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-k');if(k&&e.target.tagName==='INPUT'){S[k]=parseFloat(e.target.value)||0;render()}});
 try{var __pp=(JSON.parse(CCk.g('cc-mix')||'null')||{}).pi||{};pis.forEach(function(i){var v=__pp[i.getAttribute('data-pi')];if(v){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}})}catch(e){}
 document.addEventListener('input',function(){setTimeout(mixSave,0)},true);
 render();
}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
window.addEventListener('load',init);
try{loadAdmCat()}catch(e){}
})();
