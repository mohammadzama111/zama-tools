/* Zama OS - batch 10: 10 naye tools (thumb text, voiceover time, reel beats, WhatsApp split,
   invoice total, ISBN check, pincode, IFSC, spine width, hashtag set).
   Sab kuch page ke andar chalta hai - koi server nahi, koi key nahi. */
(function () {
  'use strict';
  var ln = function (v) { return String(v == null ? '' : v).split('\n').map(function (s) { return s.trim(); }).filter(Boolean); };

  /* 1. Thumbnail text fit */
  auto('thumb-text-fit', 'Thumbnail text fit', 'Thumbnail par jo likhna hai woh do - line me kitne akshar hain aur 1280x720 par fit hoga ya nahi.', function (v) {
    var rows = ln(v);
    if (!rows.length) return 'Pehli line me thumbnail ka text likho (har line alag).';
    var out = ['Thumbnail text fit (1280x720):'], bad = 0;
    rows.forEach(function (t, i) {
      var n = t.length, line = '  ' + (i + 1) + '. "' + t + '" - ' + n + ' akshar';
      var verdict;
      if (n <= 18) verdict = 'bada text: theek';
      else if (n <= 28) verdict = 'bada text: tang, chhota karo';
      else if (n <= 40) verdict = 'darmiyana: theek (2 line me todo)';
      else { verdict = 'bahut lamba - thumbnail par nahi padha jayega'; bad++; }
      out.push(line + ' -> ' + verdict);
    });
    out.push('');
    out.push('Yaad rakho: phone par thumbnail chhota dikhta hai - 3-4 shabd sabse behtar.');
    if (bad) out.push(bad + ' line bahut lambi hai - use chhota karo.');
    return out.join('\n');
  });

  /* 2. Voiceover time */
  auto('voiceover-time', 'Voiceover time', 'Script do - 120/150/180 shabd per minute par kitne second lagega, aur target ke liye kitna kaatna.', function (v) {
    var t = String(v || '').trim();
    if (!t) return 'Script ya lines paste karo.';
    var words = t.split(/\s+/).filter(Boolean).length;
    var out = ['Voiceover time:', '  Shabd: ' + words];
    [[120, 'aaram se'], [150, 'theek'], [180, 'tez']].forEach(function (x) {
      var sec = Math.round(words / x[0] * 60);
      out.push('  ' + x[0] + ' shabd/min (' + x[1] + '): ' + sec + ' sec (' + Math.floor(sec / 60) + ' min ' + (sec % 60) + ' sec)');
    });
    out.push('');
    out.push('Target ke liye: 30 sec = ~75 shabd, 60 sec = ~150 shabd, 90 sec = ~225 shabd (150/min par).');
    if (words > 225) out.push('Kaatna padega: ' + (words - 225) + ' shabd, warna 90 sec se lamba ho jayega.');
    return out.join('\n');
  });

  /* 3. Reel beats */
  auto('reel-beats', 'Reel beats', 'Reel ka mudda likho - 15/30/45/60 second ka 3-beat structure second ke saath.', function (v) {
    var topic = String(v || '').trim();
    if (!topic) return 'Pehli line me reel ka mudda likho, jaise: "namaz ka waqt yaad rakhna".';
    var out = ['Reel beats - ' + topic, ''];
    [[15, [0, 3, 11, 15]], [30, [0, 4, 22, 30]], [45, [0, 5, 34, 45]], [60, [0, 6, 45, 60]]].forEach(function (row) {
      var d = row[0], t = row[1];
      out.push('  ' + d + ' sec:');
      out.push('    0-' + t[1] + ' sec  hook - sabse pehle sawal ya dukh');
      out.push('    ' + t[1] + '-' + t[2] + ' sec  mudda - ek hi baat, misal ke saath');
      out.push('    ' + t[2] + '-' + t[3] + ' sec  jawab - ek line me, phir "aage" ka ishara');
    });
    out.push('');
    out.push('Ek reel me ek hi baat rakho. Teen baat = koi yaad nahi rakhega.');
    return out.join('\n');
  });

  /* 4. WhatsApp split */
  auto('wa-split', 'WhatsApp message split', 'Lamba message do - 4000 akshar ke hisson me todega, shabd beech me nahi katega.', function (v) {
    var t = String(v || '').trim();
    if (!t) return 'Message paste karo.';
    var LIMIT = 4000, parts = [], cur = '';
    t.split(/\s+/).forEach(function (w) {
      if ((cur + ' ' + w).trim().length > LIMIT) { parts.push(cur.trim()); cur = w; }
      else cur = (cur ? cur + ' ' : '') + w;
    });
    if (cur.trim()) parts.push(cur.trim());
    var out = ['WhatsApp split: ' + t.length + ' akshar -> ' + parts.length + ' message'];
    parts.forEach(function (p, i) { out.push('  Message ' + (i + 1) + ': ' + p.length + ' akshar, ' + p.split(/\s+/).length + ' shabd'); });
    out.push('');
    out.push('Har hisse me (1/' + parts.length + ') likh do, warna doosra hissa samajh nahi aayega.');
    return out.join('\n');
  });

  /* 5. Invoice total */
  auto('invoice-total', 'Invoice total', 'Lines "qty x rate" do, aakhir me GST% (jaise 18) - total, GST aur round off mil jayega.', function (v) {
    var rows = ln(v);
    if (!rows.length) return 'Lines "2 x 150" jaisi likho, aakhir me GST% (0, 5, 12, 18, 28).';
    var gst = 0, last = rows[rows.length - 1].replace('%', '').trim();
    if (/^\d{1,2}$/.test(last)) { gst = Number(last); rows = rows.slice(0, -1); }
    var sum = 0, bad = [], out = ['Invoice total:'];
    rows.forEach(function (r) {
      var m = r.replace(/\s+/g, '').match(/^(\d+(?:\.\d+)?)[x*](\d+(?:\.\d+)?)$/i);
      if (!m) { bad.push(r); return; }
      var amt = Number(m[1]) * Number(m[2]);
      sum += amt;
      out.push('  ' + m[1] + ' x ' + m[2] + ' = ' + amt.toFixed(2));
    });
    if (bad.length) out.push('  Samajh nahi aaya: ' + bad.join(', ') + ' (format: 2 x 150)');
    var tax = sum * gst / 100;
    var total = sum + tax;
    var rounded = Math.round(total);
    out.push('');
    out.push('  Subtotal: ' + sum.toFixed(2));
    out.push('  GST ' + gst + '%: ' + tax.toFixed(2));
    out.push('  Total: ' + total.toFixed(2));
    out.push('  Round off: ' + rounded + ' (' + (rounded - total >= 0 ? '+' : '') + (rounded - total).toFixed(2) + ')');
    out.push('');
    out.push('GST sirf tab jab tum registered ho. Rate apne CA se confirm karo - yeh sirf hisaab hai.');
    return out.join('\n');
  });

  /* 6. ISBN check */
  auto('isbn-check', 'ISBN check', 'ISBN-10 ya ISBN-13 do - sahi hai ya nahi, aur sahi last digit kya hona chahiye.', function (v) {
    var out = ['ISBN check:'];
    var list = ln(v);
    if (!list.length) return 'ISBN likho (10 ya 13 ank, dash ke saath ya bina).';
    list.forEach(function (raw) {
      var s = raw.replace(/[^0-9Xx]/g, '').toUpperCase();
      if (s.length === 13) {
        var sum = 0;
        for (var i = 0; i < 12; i++) sum += Number(s[i]) * (i % 2 ? 3 : 1);
        var chk = (10 - (sum % 10)) % 10;
        out.push('  ' + raw + ': ISBN-13, sahi digit ' + chk + ' - ' + (Number(s[12]) === chk ? 'SAHI' : 'GALAT (abhi ' + s[12] + ')'));
      } else if (s.length === 10) {
        var t = 0;
        for (var j = 0; j < 9; j++) t += Number(s[j]) * (10 - j);
        var c10 = (11 - (t % 11)) % 11;
        var want = c10 === 10 ? 'X' : String(c10);
        out.push('  ' + raw + ': ISBN-10, sahi digit ' + want + ' - ' + (s[9] === want ? 'SAHI' : 'GALAT (abhi ' + s[9] + ')'));
      } else {
        out.push('  ' + raw + ': ' + s.length + ' ank - ISBN-10 ya 13 hona chahiye');
      }
    });
    out.push('');
    out.push('Yeh sirf ank ka hisaab hai - kitab ka asli record library me dekho.');
    return out.join('\n');
  });

  /* 7. Pincode check */
  auto('pincode-check', 'Pincode check', 'Pincode do - format sahi hai ya nahi, aur pehla ank kis ilaake ka hai.', function (v) {
    var list = ln(v);
    if (!list.length) return '6 ank ka pincode likho.';
    var zone = { 1: 'Delhi, Haryana, Punjab, Himachal, J&K', 2: 'Uttar Pradesh, Uttarakhand', 3: 'Rajasthan, Gujarat', 4: 'Maharashtra, MP, Chhattisgarh', 5: 'Andhra, Telangana, Karnataka', 6: 'Tamil Nadu, Kerala', 7: 'West Bengal, Odisha, NE', 8: 'Bihar, Jharkhand' };
    var out = ['Pincode check:'];
    list.forEach(function (raw) {
      var s = raw.replace(/\D/g, '');
      if (s.length !== 6) { out.push('  ' + raw + ': ' + s.length + ' ank - 6 hone chahiye'); return; }
      if (s[0] === '9') { out.push('  ' + raw + ': 9 se shuru - Army/field post ho sakta hai, aam pata nahi'); return; }
      out.push('  ' + raw + ': format theek. Ilaaka (pehle ank se): ' + (zone[Number(s[0])] || 'pata nahi'));
    });
    out.push('');
    out.push('Ilaaka sirf pehle ank se andaza hai - asli pata India Post par dekho.');
    return out.join('\n');
  });

  /* 8. IFSC check */
  auto('ifsc-check', 'IFSC check', 'IFSC code do - format sahi hai ya nahi, bank code aur branch code alag dikhega.', function (v) {
    var list = ln(v);
    if (!list.length) return 'IFSC code likho, jaise SBIN0001234.';
    var out = ['IFSC check:'];
    list.forEach(function (raw) {
      var s = raw.toUpperCase().replace(/\s/g, '');
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(s)) {
        out.push('  ' + raw + ': format galat. Sahi shakl: 4 akshar + 0 + 6 (jaise SBIN0001234)');
        return;
      }
      out.push('  ' + s + ': format theek. Bank code ' + s.slice(0, 4) + ', branch ' + s.slice(5));
    });
    out.push('');
    out.push('Yeh sirf format ki jaanch hai - paisa bhejne se pehle bank ya UPI app me naam confirm karo.');
    return out.join('\n');
  });

  /* 9. Spine width */
  auto('spine-width', 'Book spine width', 'Pages aur paper type do - kitab ki reedh (spine) kitni moti hogi, mm me.', function (v) {
    var rows = ln(v);
    if (!rows.length) return 'Pehli line me pages, doosri me paper: 60/70/80/90 (gsm). Jaise "240" aur "70".';
    var pages = parseInt(rows[0].replace(/\D/g, ''), 10);
    var gsm = parseInt((rows[1] || '70').replace(/\D/g, ''), 10) || 70;
    if (!pages) return 'Pages ka ank samajh nahi aaya.';
    var perSheet = { 60: 0.055, 70: 0.065, 80: 0.075, 90: 0.085 };
    var mm = (perSheet[gsm] || 0.065) * pages / 2;
    var out = ['Book spine width:', '  Pages: ' + pages + ', paper: ' + gsm + ' gsm'];
    out.push('  Reedh: ~' + mm.toFixed(1) + ' mm (' + (mm / 10).toFixed(2) + ' cm)');
    out.push('');
    out.push('Andaza hai - asli moti printer ke paper aur binding par thoda badalta hai. Pehla proof 5 kitabon par nikaal kar dekh lo.');
    return out.join('\n');
  });

  /* 10. Hashtag set */
  auto('hashtag-set', 'Hashtag set', 'Mudda do - 12 hashtag bana dega (bade + chhote mix), 30 se zyada nahi.', function (v) {
    var t = String(v || '').trim();
    if (!t) return 'Pehli line me mudda likho, jaise: "Karbala ka waqia bachon ke liye".';
    var stop = { ka: 1, ki: 1, ke: 1, aur: 1, me: 1, par: 1, se: 1, ko: 1, hai: 1, liye: 1, the: 1, for: 1, and: 1, of: 1, a: 1 };
    var words = t.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(function (w) { return w && w.length > 2 && !stop[w]; });
    var base = words.slice(0, 3);
    var tags = [];
    function add(x) { if (x && tags.indexOf(x) < 0 && tags.length < 30) tags.push(x); }
    base.forEach(function (w) { add(w); add(w + 'books'); });
    add(base.join(''));
    ['husainilibrary', 'shiabooks', 'urdukitab', 'islamicknowledge', 'ahlulbayt', 'karbala', 'majlis', 'islamicreels'].forEach(add);
    var out = ['Hashtag set (' + tags.length + '):'];
    out.push('  ' + tags.map(function (x) { return '#' + x; }).join(' '));
    out.push('');
    out.push('12-15 hashtag kaafi hain. 30 se zyada Instagram kaam nahi karta.');
    return out.join('\n');
  });
})();
