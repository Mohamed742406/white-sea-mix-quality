/* ASTM D4791-99 flat particles, elongated particles, flat and elongated particles.
   8.3 / 8.4: separate flat and elongated groups, or one flat-and-elongated group; 8.3.2 / 8.4.3: proportion by count or by mass;
   Fig. 1 ratios 1:2 to 1:5; 7.2 minimum test sample mass by nominal maximum size; 9.1 percentages to the nearest 1 % per sieve size. */
(function(){
  var T=CC.tables(),half=T.length/2;
  var MIN=[['9.5 mm (3/8 in.)',1],['12.5 mm (1/2 in.)',2],['19.0 mm (3/4 in.)',5],['25.0 mm (1 in.)',10],['37.5 mm (1 1/2 in.)',15],['50 mm (2 in.)',20],['63 mm (2 1/2 in.)',35],['75 mm (3 in.)',60],['90 mm (3 1/2 in.)',100],['100 mm (4 in.)',150],['112 mm (4 1/2 in.)',200],['125 mm (5 in.)',300],['150 mm (6 in.)',500]];
  var S=[];for(var i=0;i<half;i++)S.push({method:'mass',type:'sep',ratio:'',size:''});
  function fld(lbAr,lbEn,opts,key,ti){
    var d=document.createElement('div');d.className='space-y-1';
    d.innerHTML='<label class="text-[10px] text-muted-foreground">'+lbAr+'<br><span class="font-mono">'+lbEn+'</span></label>';
    var s=document.createElement('select');s.setAttribute('data-cc-skip','1');s.className='input-engineering w-full text-xs text-center';
    opts.forEach(function(o){var op=document.createElement('option');op.value=o[0];op.textContent=o[1];op.setAttribute('data-base',o[1]);s.appendChild(op);});
    s.addEventListener('change',function(){S[ti][key]=s.value;calc();});d.appendChild(s);return d;}
  for(var ti=0;ti<half;ti++){
    var wrap=T[ti].parentElement,g=document.createElement('div');g.className='grid grid-cols-2 sm:grid-cols-5 gap-3';g.setAttribute('data-cc-d4791','1');
    var pe=wrap.previousElementSibling;while(pe&&!(pe.tagName==='P'&&/Sample:/.test(pe.textContent)))pe=pe.previousElementSibling;
    var sn=pe?pe.textContent.replace(/^.*Sample:\s*/,'').trim():'';
    var sd=document.createElement('div');sd.className='space-y-1';sd.innerHTML='<label class="text-[10px] text-muted-foreground">العينة<br><span class="font-mono">Sample</span></label>';
    var ss=document.createElement('select');ss.setAttribute('data-cc-skip','1');ss.className='input-engineering w-full text-xs text-center';ss.disabled=true;var so=document.createElement('option');so.textContent=sn||('#'+(ti+1));ss.appendChild(so);sd.appendChild(ss);g.appendChild(sd);
    g.appendChild(fld('طريقة النسبة','Proportion by (8.3.2 / 8.4.3)',[['mass','Mass'],['count','Count']],'method',ti));
    g.appendChild(fld('نوع الاختبار','Test (8.3 / 8.4)',[['sep','Flat and elongated separately (8.3)'],['comb','Flat and elongated (8.4)']],'type',ti));
    g.appendChild(fld('النسبة البعدية','Dimensional ratio (Fig. 1)',[['','Not selected'],['1:2','1:2'],['1:3','1:3'],['1:4','1:4'],['1:5','1:5']],'ratio',ti));
    g.appendChild(fld('المقاس الاسمي الأقصى (7.2)','Nominal max size (7.2)',[['','Not selected']].concat(MIN.map(function(m,k){return [String(k),m[0]];})),'size',ti));
    var st=document.createElement('div');st.className='text-[11px] cc-mm';st.setAttribute('data-cc-skip','1');
    wrap.parentNode.insertBefore(g,wrap);wrap.parentNode.insertBefore(st,wrap);
    S[ti].st=st;S[ti].g=g;
  }
  function hdr(th,ar,en){th.innerHTML=ar+'<br><span class="font-normal text-muted-foreground font-mono">'+en+'</span>';}
  function calc(){T.forEach(function(t,ti){var k=ti%half,s=S[k],src=T[k];
    var u=s.method==='mass'?'gm':'no.',comb=s.type==='comb';
    var ths=t.querySelectorAll('thead th');
    hdr(ths[1],s.method==='mass'?'الوزن الكلي (A)':'عدد الحبات الكلي (A)','Total '+(s.method==='mass'?'Wt. (gm)':'(no. of particles)'));
    hdr(ths[2],comb?(s.method==='mass'?'وزن المفلطح والمستطيل (B)':'عدد المفلطح والمستطيل (B)'):(s.method==='mass'?'وزن المفلطح (B)':'عدد المفلطح (B)'),(comb?'Flat and Elong. ':'Flat ')+(s.method==='mass'?'Wt. (gm)':'(no.)'));
    hdr(ths[3],comb?'غير مستخدم في 8.4':(s.method==='mass'?'وزن المستطيل (C)':'عدد المستطيل (C)'),comb?'Not used (8.4)':'Elongated '+(s.method==='mass'?'Wt. (gm)':'(no.)'));
    var tr=t.querySelectorAll('tbody tr'),sr=src.querySelectorAll('tbody tr'),sum=[0,0,0];
    for(var r=0;r<sr.length-1;r++){var v=[].map.call(sr[r].querySelectorAll('input'),function(i){return CC.num(i.value);});
      for(var q=0;q<3;q++)if(isFinite(v[q+1]))sum[q]+=v[q+1];
      [2,3].forEach(function(ci,kk){var cell=tr[r].cells[ci],sp=cell.querySelector('.cc-pc');
        if(!sp){sp=document.createElement('div');sp.className='cc-pc text-[10px] text-muted-foreground font-mono';cell.appendChild(sp);}
        var lab=comb?'F&E ':(kk?'EI ':'FI ');
        sp.textContent=((!comb||kk===0)&&isFinite(v[1])&&v[1]>0&&isFinite(v[kk+2]))?lab+Math.round(v[kk+2]/v[1]*100)+'%':'';});}
    var c=tr[tr.length-1].cells;c[1].textContent=CC.fmt(sum[0]);
    c[2].textContent=(comb?'F&E = ':'FI = ')+(sum[0]>0?String(Math.round(sum[1]/sum[0]*100)):'0')+'%';
    c[3].textContent=comb?'—':'EI = '+(sum[0]>0?String(Math.round(sum[2]/sum[0]*100)):'0')+'%';
    if(ti<half){ /* 7.2 minimum mass check, mass method only; shown on screen and in the size field's printed value */
      var sel=s.g.querySelectorAll('select')[4],msg='',ok=null;
      [].forEach.call(sel.options,function(o){o.textContent=o.getAttribute('data-base');});
      if(s.size!==''){var m=MIN[+s.size];
        if(s.method==='mass'&&sum[0]>0){var kg=sum[0]/1000;ok=kg>=m[1];msg='الحد الأدنى لكتلة العينة '+m[1]+' كجم (D4791 7.2). كتلة العينة '+kg.toFixed(2)+' كجم: '+(ok?'مطابقة':'أقل من الحد الأدنى');
          sel.options[sel.selectedIndex].textContent=m[0]+' - min '+m[1]+' kg, sample '+kg.toFixed(2)+' kg: '+(ok?'OK':'below minimum');}
        else if(s.method==='mass')msg='الحد الأدنى لكتلة العينة '+m[1]+' كجم (D4791 7.2).';
        else msg='الطريقة بالعد: لا يُطبّق فحص الكتلة. المطلوب حوالي 100 حبة لكل مقاس (8.2).';}
      s.st.textContent=msg;s.st.className='cc-mm text-[11px] '+(ok===false?'text-destructive':'text-muted-foreground');}
  });}
  T.forEach(function(t,ti){[].forEach.call(t.querySelectorAll('input'),function(el,i){
    var h=function(){var o=T[(ti+half)%T.length];var m=o&&o.querySelectorAll('input')[i];if(m)m.value=el.value;calc();};
    el.addEventListener('input',h);});});
  calc();
})();
