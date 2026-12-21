/* ============================================================
   pq-label.js — thermal label for a cube set (58 mm / 80 mm roll)

   Blind label: the lab technician breaks the cubes without knowing
   which pour, site or client they came from (ISO/IEC 17025). The label
   carries the sample code, its barcode, the required test, the number
   and size of cubes, and one date. No client, project or site.
   ============================================================ */
(function () {
  var MM = { "58": 58, "80": 80 };

  function st() { return (window.__st && typeof window.__st === "object") ? window.__st : {}; }
  function esc2(v) { return (window.PQ && PQ.esc) ? PQ.esc(v) : String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function size() {
    var v = String(st().labelSize || "58");
    return MM[v] ? v : "58";
  }

  /* Code 128 carries ASCII only: the middle dot in the sample code becomes a
     hyphen, so the printed number and the barcode are one text. */
  function bc(raw) {
    return String(raw == null ? "" : raw).replace(/[^\x20-\x7E]/g, "-").replace(/\s+/g, " ").trim();
  }

  function dmy(v) {
    var s = String(v || "").slice(0, 10);
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? (m[3] + "/" + m[2] + "/" + m[1]) : s;
  }
  function fromTs(ts) {
    if (!ts) return "";
    var d = new Date(ts);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  function brand() {
    return String(window.PQ_BRAND || "").trim();
  }

  function barcodeSvg(code, height) {
    try {
      var ns = "http://www.w3.org/2000/svg";
      var el = document.createElementNS(ns, "svg");
      JsBarcode(el, String(code), {
        format: "CODE128", displayValue: false, margin: 0,
        height: height || 40, width: 2, background: "#ffffff", lineColor: "#111111"
      });
      return el.outerHTML;
    } catch (e) {
      return "";
    }
  }

  /* one set record: { sampleCode, age, count, stage, history, _pid, due, date } */
  function data(set, pour) {
    var code = bc(set.sampleCode || set._id || "");
    var hist = set.history || [];
    var recv = null, cast = null;
    hist.forEach(function (h) {
      if (h.stage === "received" && !recv) recv = h.at;
      if (h.stage === "cast" && !cast) cast = h.at;
    });
    var castDate = (pour && pour.date) || fromTs(cast) || fromTs(set.at) || (PQ.today ? PQ.today() : "");
    var recvDate = fromTs(recv);
    var dims = String(st().dims || "150×150×150").trim();
    var n = Number(set.count || 0) || 0;
    return {
      code: code,
      age: String(set.age || "").trim(),
      cubes: n,
      dims: dims,
      date: recvDate || castDate,
      dateLabel: recvDate ? "تاريخ الاستلام" : "التاريخ",
      dateLabelEn: recvDate ? "Received" : "Date"
    };
  }

  function labelCSS(sz) {
    var wide = sz === "80";
    var pad = wide ? "3mm 3.5mm 3.5mm" : "2.2mm 2.5mm 3mm";
    return ""
      + ".lbl{width:" + MM[sz] + "mm;box-sizing:border-box;padding:" + pad + ";background:#fff;color:#000;"
      + "font-family:'Cairo','Segoe UI',Tahoma,Arial,sans-serif;page-break-inside:avoid;"
      + "-webkit-print-color-adjust:exact;print-color-adjust:exact}"
      + ".lbl+.lbl{page-break-before:always}"
      + ".lbl-lab{font-size:" + (wide ? "8pt" : "7pt") + ";font-weight:900;text-align:center;line-height:1.15;"
      + "border-bottom:" + (wide ? "0.8mm" : "0.7mm") + " solid #000;padding-bottom:1mm;letter-spacing:.2px}"
      + ".lbl-id{font-size:" + (wide ? "26pt" : "20pt") + ";font-weight:900;text-align:center;direction:ltr;"
      + "line-height:1.05;margin:1.8mm 0 1mm;word-break:break-all;letter-spacing:.2px;color:#000}"
      + ".lbl-bc{text-align:center;line-height:0;overflow:hidden}"
      + ".lbl-bc svg{width:100%;height:auto;display:block}"
      + ".lbl-sec{border-top:" + (wide ? "0.8mm" : "0.7mm") + " solid #000;margin-top:1.6mm;padding-top:1.2mm}"
      + ".lbl-h{font-size:" + (wide ? "8pt" : "7.2pt") + ";font-weight:900;letter-spacing:.2px;color:#000}"
      + ".lbl-h-en{font-weight:800;font-size:.92em;opacity:.85}"
      + ".lbl-tests{list-style:none;margin:1mm 0 0;padding:0;font-size:" + (wide ? "10.5pt" : "9pt") + ";font-weight:800;line-height:1.25;color:#000}"
      + ".lbl-tests li{border-bottom:0.3mm solid #000;padding:.8mm 0;page-break-inside:avoid}"
      + ".lbl-tests li:last-child{border-bottom:0}"
      + ".lbl-en{display:block;font-size:.82em;font-weight:700;direction:ltr;text-align:right}"
      + ".lbl-rows{border-top:" + (wide ? "0.8mm" : "0.7mm") + " solid #000;margin-top:1.4mm;padding-top:1mm}"
      + ".lbl-row{display:flex;justify-content:space-between;gap:2mm;align-items:baseline;"
      + "font-size:" + (wide ? "10pt" : "9pt") + ";font-weight:800;border-bottom:0.3mm solid #000;padding:.8mm 0;color:#000}"
      + ".lbl-row:last-child{border-bottom:0}"
      + ".lbl-row b{font-weight:900;white-space:nowrap}"
      + ".lbl-row span{text-align:left;direction:rtl;word-break:break-word}"
      + ".lbl-row span.ltr{direction:ltr}"
      + ".ltr{direction:ltr;unicode-bidi:isolate}";
  }

  function ensureScreenCSS() {
    if (document.getElementById("lbl-screen-css")) return;
    var s = document.createElement("style");
    s.id = "lbl-screen-css";
    s.textContent = labelCSS("58") + labelCSS("80");
    (document.head || document.documentElement).appendChild(s);
  }

  function html(set, pour, sz) {
    sz = MM[sz] ? sz : size();
    ensureScreenCSS();
    var d = data(set, pour);
    var wide = sz === "80";
    var h = '<div class="lbl lbl-' + sz + '">';
    if (brand()) h += '<div class="lbl-lab">' + esc2(brand()) + "</div>";
    var idPt = d.code.length > 16 ? (wide ? 18 : 13) : d.code.length > 12 ? (wide ? 21 : 16) : (wide ? 26 : 20);
    h += '<div class="lbl-id" style="font-size:' + idPt + 'pt">' + esc2(d.code || "—") + "</div>";
    h += '<div class="lbl-bc">' + (d.code ? barcodeSvg(d.code, wide ? 52 : 40) : "") + "</div>";
    h += '<div class="lbl-sec"><div class="lbl-h">الاختبارات المطلوبة <span class="lbl-h-en">Tests required</span></div>' +
      '<ul class="lbl-tests"><li>مقاومة الانضغاط' + (d.age ? " — " + esc2(d.age) + " يوم" : "") +
      '<span class="lbl-en">Compressive strength' + (d.age ? " — " + esc2(d.age) + "d" : "") + "</span></li></ul></div>";
    h += '<div class="lbl-rows">';
    h += '<div class="lbl-row"><b>العدد</b><span>' + (d.cubes ? d.cubes + " مكعبات " + esc2(d.dims) + " مم" : "—") + "</span></div>";
    h += '<div class="lbl-row"><b>' + d.dateLabel + ' <span style="font-weight:700">' + d.dateLabelEn + "</span></b>" +
      '<span class="ltr">' + esc2(dmy(d.date)) + "</span></div>";
    h += "</div></div>";
    return h;
  }

  function docHTML(parts, sz) {
    sz = MM[sz] ? sz : size();
    return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>'
      + esc2(bc("label") + " " + sz + "mm") + "</title><style>"
      + "@page{size:" + MM[sz] + "mm auto;margin:0}"
      + "html,body{margin:0;padding:0;background:#fff;color:#000}"
      + "body{width:" + MM[sz] + "mm}"
      + labelCSS(sz)
      + "</style></head><body>" + parts.join("") + "</body></html>";
  }

  /* list: [{ set, pour }] */
  function printList(items, sz) {
    items = (items || []).filter(function (x) { return x && x.set; });
    if (!items.length) return;
    sz = MM[sz] ? sz : size();
    var w = window.open("", "_blank");
    if (!w) { alert("المتصفح منع نافذة الطباعة — اسمح بالنوافذ المنبثقة."); return; }
    w.document.open();
    w.document.write(docHTML(items.map(function (x) { return html(x.set, x.pour, sz); }), sz));
    w.document.close();
    var go = function () { try { w.focus(); w.print(); } catch (e) {} };
    if (w.document.fonts && w.document.fonts.ready) { w.document.fonts.ready.then(go); } else { setTimeout(go, 350); }
  }

  function printOne(set, pour, sz) {
    if (!set) return;
    if (!String(set.sampleCode || "").trim()) { alert("المجموعة لسه من غير كود عينة."); return; }
    printList([{ set: set, pour: pour }], sz);
  }

  /* every cube set registered today */
  function printToday(sets, pours) {
    var t = PQ.today();
    var list = (sets || []).filter(function (s) {
      var h = (s.history || []).filter(function (x) { return x.stage === "cast"; })[0];
      return fromTs(h && h.at) === t || fromTs(s.at) === t;
    });
    if (!list.length) { alert("مفيش مجموعات مكعبات مسجلة النهاردة."); return 0; }
    printList(list.map(function (s) { return { set: s, pour: (pours || {})[s._pid] || null }; }));
    return list.length;
  }

  window.PQLabel = { size: size, html: html, doc: docHTML, printOne: printOne, printList: printList, printToday: printToday, code: bc, data: data };
})();
