/* White Sea Mix shared A4 report template (lab platform report look). One template for all tests, the mix and the compliance check.
   CCReport.html({style:'color'|'classic', ...data}) returns a full HTML document string (one or more .page elements). */
(function(){
var FONT="@font-face{font-family:'Cairo';font-weight:400;src:url(FONTBASE/cairo-arabic-400.woff2) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC}@font-face{font-family:'Cairo';font-weight:500;src:url(FONTBASE/cairo-arabic-500.woff2) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC}@font-face{font-family:'Cairo';font-weight:600;src:url(FONTBASE/cairo-arabic-600.woff2) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC}@font-face{font-family:'Cairo';font-weight:700;src:url(FONTBASE/cairo-arabic-700.woff2) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC}@font-face{font-family:'Cairo';font-weight:800;src:url(FONTBASE/cairo-arabic-800.woff2) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC}@font-face{font-family:'Cairo';font-weight:400;src:url(FONTBASE/cairo-latin-400.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2212}@font-face{font-family:'Cairo';font-weight:500;src:url(FONTBASE/cairo-latin-500.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2212}@font-face{font-family:'Cairo';font-weight:600;src:url(FONTBASE/cairo-latin-600.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2212}@font-face{font-family:'Cairo';font-weight:700;src:url(FONTBASE/cairo-latin-700.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2212}@font-face{font-family:'Cairo';font-weight:800;src:url(FONTBASE/cairo-latin-800.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2212}@font-face{font-family:'Cairo';font-weight:400;src:url(FONTBASE/cairo-latin-ext-400.woff2) format('woff2');unicode-range:U+0100-02AF,U+1E00-1EFF}@font-face{font-family:'Cairo';font-weight:500;src:url(FONTBASE/cairo-latin-ext-500.woff2) format('woff2');unicode-range:U+0100-02AF,U+1E00-1EFF}@font-face{font-family:'Cairo';font-weight:600;src:url(FONTBASE/cairo-latin-ext-600.woff2) format('woff2');unicode-range:U+0100-02AF,U+1E00-1EFF}@font-face{font-family:'Cairo';font-weight:700;src:url(FONTBASE/cairo-latin-ext-700.woff2) format('woff2');unicode-range:U+0100-02AF,U+1E00-1EFF}@font-face{font-family:'Cairo';font-weight:800;src:url(FONTBASE/cairo-latin-ext-800.woff2) format('woff2');unicode-range:U+0100-02AF,U+1E00-1EFF}";
var P={ /* palette per style */
 color:{a:'#0f2044',b:'#1e3a6e',c:'#2563eb',acc:'#f59e0b',lbl:'#f0f4fb',line:'#dde2ed',zebra:'#f5f7fc',txt:'#1a1a2e',ok:'#166534',okb:'#dcfce7',bad:'#b91c1c',badb:'#fee2e2',hl:'#fff7ed',hlt:'#c2410c'},
 modern:{a:'#0f172a',b:'#0f766e',c:'#14b8a6',acc:'#f97316',lbl:'#f1f5f9',line:'#e2e8f0',zebra:'#f8fafc',txt:'#0f172a',ok:'#047857',okb:'#d1fae5',bad:'#be123c',badb:'#ffe4e6',hl:'#fff7ed',hlt:'#c2410c'},
 formal:{a:'#1f2937',b:'#374151',c:'#6b7280',acc:'#b45309',lbl:'#f3f1ec',line:'#c8c3b8',zebra:'#faf9f6',txt:'#111827',ok:'#14532d',okb:'#f0fdf4',bad:'#7f1d1d',badb:'#fef2f2',hl:'#fdf6e7',hlt:'#92400e'},
 classic:{a:'#111',b:'#222',c:'#444',acc:'#111',lbl:'#eee',line:'#888',zebra:'#f6f6f6',txt:'#000',ok:'#000',okb:'#fff',bad:'#000',badb:'#fff',hl:'#eee',hlt:'#000'}};

var X={modern:`
.hd{background:#fff!important;color:#0f172a!important;border-bottom:3px solid #14b8a6}.accent{background:linear-gradient(90deg,#0f766e,#14b8a6 60%,#f97316)!important;height:6px}
.hd-s{color:#0f766e!important}.hd-std{color:#f97316!important;font-weight:700}
.hd-no{background:#f0fdfa!important;border:1px solid #99f6e4!important;border-radius:10px}.hd-no small{color:#0f766e!important}.hd-no b{color:#0f172a!important}
.sec{background:#f1f5f9!important;color:#0f172a!important;border-left:5px solid #14b8a6!important;border-radius:6px}.sec .n{background:#14b8a6!important;color:#fff!important}
.tb{font-size:calc(7pt*var(--tz,1))!important}.tb th{font-size:calc(6.5pt*var(--tz,1))!important;padding-left:2px!important;padding-right:2px!important}.tb td{padding-left:2px!important;padding-right:2px!important}.tb th{background:#0f766e!important;border-color:#0f766e!important;border-radius:0}.card,.stat,.box,.rem,.kv{border-radius:10px!important}.card{background:#f8fafc!important}.card.g{background:#ecfdf5!important}.card.o{background:#fff7ed!important}.card .v{color:#0f766e!important}.card.o .v{color:#c2410c!important}.card.g .v{color:#047857!important}.iso{background:#0f766e!important}`,
formal:`
body{font-family:'Times New Roman',Georgia,'Cairo',serif;font-size:9.4pt}.tb{font-size:9pt}.tb th{font-size:8.4pt}.tb td{padding:4.5px 4px}.kv .v{font-size:9.2pt}.kv .l{font-size:8.2pt}.kv>div{min-height:23px}.body{gap:8px}.rem{min-height:var(--rh,44px);font-size:9.4pt}.sig>div{min-height:60px}.card .v{font-size:19pt}
.hd{background:#fff!important;color:#111827!important;border-top:4px double #1f2937;border-bottom:4px double #1f2937;text-align:center;grid-template-columns:1fr auto}.hd>div:first-child{text-align:left}.accent{display:none}
.hd-t{font-size:17pt;letter-spacing:.02em}.hd-s{color:#4b5563!important;font-style:italic}.hd-std{color:#b45309!important;font-weight:700}
.hd-no{background:#fff!important;border:1px solid #1f2937!important;border-radius:0}.hd-no small{color:#374151!important}.hd-no b{color:#1f2937!important}
.sec{background:#fff!important;color:#1f2937!important;border:none!important;border-bottom:1px solid #b45309!important;border-top:1px solid #1f2937!important;padding:3px 2px;text-transform:uppercase;letter-spacing:.04em;font-size:8pt}.sec .n{background:#1f2937!important;color:#fff!important;border-radius:2px}
.tb th{background:#1f2937!important;border-color:#1f2937!important}.card,.stat,.box,.rem{border-radius:0!important;border-width:1px!important}.card{background:#faf9f6!important;border-color:#1f2937!important}.card.g,.card.o{background:#faf9f6!important;border-color:#1f2937!important}.card .v,.card.g .v,.card.o .v{color:#1f2937!important}
.iso{background:#1f2937!important;border-radius:0}.ft{border-top:3px double #1f2937!important;background:#fff!important}`};
function css(st,fb){var p=P[st]||P.color,cl=st==='classic';
return FONT.replace(/FONTBASE/g,fb)+`
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Cairo','Segoe UI',Arial,sans-serif;font-size:8.2pt;color:${p.txt};background:#e8ecf0}
.page{width:210mm;height:297mm;margin:6mm auto;background:#fff;box-shadow:0 4px 24px rgba(0,0,0,.18);display:flex;flex-direction:column;overflow:hidden;position:relative}
.accent{height:5px;${cl?'background:#111':`background:linear-gradient(90deg,${p.a} 0%,${p.c} 45%,${p.acc} 45%,#fbbf24 100%)`}}
.hd{${cl?'border-bottom:2px solid #111;color:#000':`background:linear-gradient(135deg,${p.a} 0%,${p.b} 60%,#1e4080 100%);color:#fff`};padding:8px 14px 7px;display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center}
.hd-t{font-size:15pt;font-weight:800;line-height:1.25}.hd-s{font-size:8.5pt;${cl?'color:#333':'color:#93c5fd'};margin-top:1px}.hd-std{font-size:8pt;${cl?'color:#333;font-weight:700':'color:#fbbf24'};margin-top:2px;text-align:left}
.hd-no{${cl?'border:1.5px solid #000':'background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28)'};border-radius:5px;padding:5px 11px;text-align:center;min-width:120px}
.hd-no small{display:block;font-size:7pt;${cl?'color:#444':'color:#bfdbfe'}}.hd-no b{font-size:11pt;${cl?'':'color:#fbbf24;'}letter-spacing:.04em}
.hd-lab{font-size:7.5pt;${cl?'color:#333':'color:#bfdbfe'};margin-top:3px}
.body{padding:6px 12px 4px;flex:1;display:flex;flex-direction:column;gap:5px}
.sec{${cl?'border-bottom:1.5px solid #000;color:#000;background:#fff;padding:2px 2px':`background:linear-gradient(90deg,${p.b},${p.c});color:#fff;padding:3px 9px;border-left:4px solid ${p.acc}`};font-weight:700;font-size:8.5pt;display:flex;align-items:center;gap:6px}
.sec .n{${cl?'border:1.5px solid #000;color:#000':`background:${p.acc};color:#1a1a2e`};width:16px;height:16px;border-radius:50%;font-size:7pt;font-weight:800;display:inline-flex;align-items:center;justify-content:center}
.sec .en{font-weight:400;opacity:.85;font-size:7.5pt;margin-inline-start:4px;direction:ltr}
.kv{display:grid;grid-template-columns:1fr 1fr 1fr;border:1px solid ${p.line};border-bottom:none}
.kv>div{display:flex;border-bottom:1px solid ${p.line};border-inline-start:1px solid ${p.line};min-height:18px}
.kv>div:nth-child(3n+1){border-inline-start:none}.kv.c1{grid-template-columns:1fr}.kv.c1>div{border-inline-start:none}.kv.c2{grid-template-columns:1fr 1fr}.kv.c2>div:nth-child(3n+1){border-inline-start:1px solid ${p.line}}.kv.c2>div:nth-child(2n+1){border-inline-start:none}.kv.c4{grid-template-columns:1fr 1fr 1fr 1fr}.kv.c4>div:nth-child(3n+1){border-inline-start:1px solid ${p.line}}.kv.c4>div:nth-child(4n+1){border-inline-start:none}.two>div{display:flex;flex-direction:column;gap:5px}
.kv .l{background:${p.lbl};font-weight:700;font-size:7.2pt;padding:2px 6px;min-width:78px;display:flex;align-items:center;color:${cl?'#000':'#374151'}}
.kv .v{padding:2px 6px;flex:1;display:flex;align-items:center;font-size:8pt}
.tb{width:100%;border-collapse:collapse;font-size:calc(7.8pt*var(--tz,1))}
.tb th{${cl?'background:#ddd;color:#000;border:1px solid #000':`background:linear-gradient(135deg,${p.b},${p.c});color:#fff;border:1px solid ${p.b}`};padding:3px 4px;font-weight:700;text-align:center;font-size:calc(7.2pt*var(--tz,1))}
.tb td{border:1px solid ${p.line};padding:var(--ty,2.5px) 4px;text-align:center;unicode-bidi:normal}
.tb.wide{--tz:1;font-size:7pt!important}.tb.wide th{font-size:6.4pt!important;padding-left:2px!important;padding-right:2px!important}.tb.wide td{padding-left:2px!important;padding-right:2px!important}
.tb td:first-child{text-align:left;font-weight:700;background:${cl?'#f3f3f3':'#f8f9fc'}}
.tb tbody tr:nth-child(even) td{background:${p.zebra}}.tb tbody tr:nth-child(even) td:first-child{background:${cl?'#ececec':'#edf0f8'}}
.tb .hl td{background:${p.hl}!important;color:${p.hlt};font-weight:800}
.tb .tot td{border-top:2px solid ${cl?'#000':p.c};font-weight:800;background:${p.lbl}!important}
.tb .ok{color:${p.ok};font-weight:800}.tb .bad{color:${p.bad};font-weight:800}
.cards{display:grid;gap:5px}.card{border-radius:6px;padding:5px 8px;text-align:center;border:${cl?'1.5px solid #000':`2px solid ${p.c}`};${cl?'':'background:linear-gradient(135deg,#eff6ff,#dbeafe)'}}
.card.g{${cl?'':'border-color:#16a34a;background:linear-gradient(135deg,#f0fdf4,#dcfce7)'}}.card.o{${cl?'':'border-color:#ea580c;background:linear-gradient(135deg,#fff7ed,#ffedd5)'}}
.card .t{font-size:7.5pt;font-weight:700;color:${cl?'#000':'#6b7280'};display:block}.card .s{font-size:6.8pt;color:${cl?'#333':'#9ca3af'};display:block;direction:ltr}.card .v{font-size:16pt;font-weight:800;line-height:1.15;display:block;${cl?'':'color:#1d4ed8'}}.card.g .v{${cl?'':'color:#166534'}}.card.o .v{${cl?'':'color:#c2410c'}}.card .u{font-size:7.5pt;color:${cl?'#000':'#6b7280'};display:block}
.blk{display:flex;flex-direction:column;gap:5px}.two{display:grid;grid-template-columns:1.55fr 1fr;gap:6px}
.box{border:1px solid ${p.line};border-radius:4px;padding:4px}
.stat{display:flex;align-items:center;gap:8px;border:${cl?'2px solid #000':'2px solid'};border-radius:6px;padding:5px 10px;font-weight:800;font-size:10pt}
.stat.ok{border-color:${p.ok};background:${p.okb};color:${p.ok}}.stat.bad{border-color:${p.bad};background:${p.badb};color:${p.bad}}.stat small{font-weight:400;font-size:7.5pt;color:#333}
.rem{border:1px solid ${p.line};border-radius:3px;min-height:var(--rh,34px);padding:3px 7px;font-size:8pt;background:#fafbfd}
.note{font-size:7pt;color:${cl?'#222':'#6b7280'};line-height:1.5}
.sig{display:grid;grid-template-columns:1fr 1fr 1fr 90px;border:1px solid ${p.line}}.sig>div{padding:4px 9px;border-inline-start:1px solid ${p.line};min-height:46px}.sig>div:first-child{border-inline-start:none}
.sig .sg{height:24px;border-bottom:1px dotted #777;display:flex;align-items:flex-end}.sig .sg img{max-height:24px;max-width:100%}.sig .sn{font-size:8pt;font-weight:700;min-height:11px}.sig b{font-size:7.2pt;color:${cl?'#000':'#6b7280'};display:block}.sig i{display:block;border-bottom:1px dotted #777;height:20px}.sig small{font-size:6.8pt;color:#666}
.qr{display:flex;align-items:center;justify-content:center;font-size:6.5pt;color:#888;text-align:center}.qr span{width:48px;height:48px;border:1px dashed #999;display:flex;align-items:center;justify-content:center}
.ft{margin-top:auto;background:${cl?'#fff;border-top:1.5px solid #000':`${p.lbl};border-top:1px solid ${p.line}`};padding:4px 14px;display:flex;justify-content:space-between;font-size:7pt;color:${cl?'#000':'#6b7280'}}
.iso{${cl?'border:1px solid #000':'background:#1e3a6e;color:#fff'};font-size:6.8pt;padding:1px 7px;border-radius:3px;margin-inline-end:5px;direction:ltr;display:inline-block}
.dir{direction:ltr}.bar{height:9px;border-radius:3px;display:inline-block}
${X[st]||''}
@media print{@page{size:A4 portrait;margin:0}body{background:#fff}.page{margin:0;box-shadow:none;page-break-after:always}.page:last-child{page-break-after:auto}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
`}
function esc(s){return String(s==null?'':s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
var R={css:css,esc:esc,
 two:function(l,r,tpl){return '<div class="two" style="grid-template-columns:'+(tpl||'1.55fr 1fr')+'"><div>'+l+'</div><div>'+r+'</div></div>'},
 kv:function(a,cols){var nc=cols||3;a=a.slice();while(a.length%nc)a.push(['','']);return '<div class="kv'+(cols?' c'+cols:'')+'">'+a.map(function(x){return '<div><span class="l">'+x[0]+'</span><span class="v">'+(x[0]?esc(x[1]||'—'):'')+'</span></div>'}).join('')+'</div>'},
 sec:function(n,t){return '<div class="sec"><span class="n">'+n+'</span><span>'+t+'</span></div>'},
 table:function(head,rows,o){o=o||{};return '<table class="tb'+(head.length>=14?' wide':'')+'"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){var cls=r.cls||'',cells=r.cells||r;return '<tr class="'+cls+'">'+cells.map(function(c){return /^\d{4}-\d\d-\d\d$/.test(String(c).trim())?'<td style="white-space:nowrap"><bdi>'+c+'</bdi></td>':'<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>'},
 cards:function(a,cols){return '<div class="cards" style="grid-template-columns:repeat('+(cols||a.length)+',1fr)">'+a.map(function(c){return '<div class="card '+(c.k||'')+'"><span class="t">'+c.t+'</span><span class="s">'+(c.s||'')+'</span><span class="v">'+c.v+'</span><span class="u">'+(c.u||'')+'</span></div>'}).join('')+'</div>'},
 status:function(ok,t,sub){return '<div class="stat '+(ok?'ok':'bad')+'"><span style="font-size:14pt">'+(ok?'✓':'✗')+'</span><div>'+t+(sub?'<br><small>'+sub+'</small>':'')+'</div></div>'},
 /* page(): d={title,titleEn,std,docNo,rev,date,lab,project:[[l,v]...],body:'html',page:'1/2',foot:'text'} */
 page:function(d){return '<div class="page"><div class="accent"></div><div class="hd"><div><div class="hd-t">'+d.title+'</div><div class="hd-s">'+(d.sub||'')+'</div><div class="hd-std">'+(d.std||'')+'</div></div>'+(d.hideNo?'':'<div class="hd-no"><small>'+(d.noLabel||'Report No.')+'</small><b><bdi>'+esc(d.docNo)+'</bdi></b><small>'+(d.revLabel||'Rev.')+' <bdi>'+esc(d.rev||'01')+'</bdi> · <bdi>'+esc(d.date||'')+'</bdi></small></div>')+'</div>'
  +'<div class="body" style="'+(d.bstyle||'')+'">'+d.body+'</div>'
  +'<div class="ft"><span>'+esc(d.lab||'')+'</span><span>'+esc(d.foot||'')+'</span><span class="dir">'+esc(d.pageNo||'')+'</span></div></div>'},
 sig:function(roles,vals,dl){dl=dl||'Date:';roles=roles||['Tested by','Reviewed by','Approved by'];vals=vals||[];return '<div class="sig">'+roles.map(function(r,i){var v=vals[i]||{};return '<div><b>'+r+'</b><div class="sg">'+(v.img?'<img src="'+v.img+'">':'')+'</div><div class="sn">'+esc(v.name||'')+'</div><small>'+dl+' '+esc(v.date||'____ / ____ / ______')+'</small></div>'}).join('')+'<div class="qr"><span>QR</span></div></div>'},
 doc:function(style,pages,fontBase){return '<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><title>Report</title><style>'+css(style,fontBase||'assets/fonts')+'</style></head><body>'+pages.join('')+'</body></html>'}
};
window.CCReport=R;
})();
