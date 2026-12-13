/* Zama OS - batch 11: typing speed, QR capacity, crop loss, sher count, Roman-Urdu mix,
   A5 page budget, booklet pages, description hook budget, tag budget, print margins.
   Sab page ke andar - koi server nahi. */
(function () {
  'use strict';
  var ln = function (v) { return String(v == null ? '' : v).split('\n').map(function (s) { return s.trim(); }).filter(Boolean); };
  var words = function (t) { return String(t || '').split(/\s+/).filter(Boolean); };

  /* 1. Typing speed */
  auto('typing-wpm', 'Typing speed', 'Shabd aur second do - shabd per minute (WPM) aur kitne galat the.', function (v) {
    var r = ln(v);
    if (r.length < 2) return 'Pehli line me shabd, doosri line me second. Jaise "240" aur "120".';
    var w = parseInt(r[0].replace(/\D/g, ''), 10), s = parseInt(r[1].replace(/\D/g, ''), 10);
    if (!w || !s) return 'Shabd aur second dono ank me chahiye.';
    var wpm = Math.round(w / s * 60);
    var out = ['Typing speed:', '  ' + w + ' shabd, ' + s + ' sec -> ' + wpm + ' WPM'];
    out.push('  ' + (wpm < 20 ? 'dheema - roz 10 minute practice' : wpm < 35 ? 'theek chal raha hai' : wpm < 55 ? 'accha' : 'tez'));
    if (r[2]) { var bad = parseInt(r[2].replace(/\D/g, ''), 10) || 0; out.push('  Galat shabd: ' + bad + ' -> accuracy ' + (w ? Math.round((w - bad) / w * 100) : 0) + '%'); }
    out.push('');
    out.push('Mobile par 25-30 WPM aam hai. Keyboard par 40+ ka target rakho.');
    return out.join('\n');
  });

  /* 2. QR capacity */
  auto('qr-capacity', 'QR capacity', 'Kitna text QR me aayega - akshar likho, version aur error level ke hisaab se fit batayega.', function (v) {
    var t = String(v || '').trim();
    if (!t) return 'Jo text QR me daalna hai woh likho.';
    var n = t.length;
    var caps = [['L', 2953], ['M', 2331], ['Q', 1663], ['H', 1273]];
    var out = ['QR capacity:', '  Text: ' + n + ' akshar (byte mode)'];
    caps.forEach(function (c) {
      out.push('  Error level ' + c[0] + ' (max ' + c[1] + '): ' + (n <= c[1] ? 'fit - ' + (c[1] - n) + ' akshar bache' : 'NAHI aayega, ' + (n - c[1]) + ' kaato'));
    });
    out.push('');
    out.push('Bada text = QR me zyada box = phone se scan karna mushkil. 300 akshar se kam rakho to sabse aasan.');
    return out.join('\n');
  });

  /* 3. Crop loss */
  auto('crop-loss', 'Image crop loss', 'Photo ka pixel size do - 1:1, 4:5 aur 9:16 crop me kitne pixel katenge, sabse kam nuksan kaunsa.', function (v) {
    var r = ln(v), m = (r[0] || '').replace(/\s/g, '').match(/^(\d+)[x*](\d+)$/i);
    if (!m) return 'Size aise likho: 1080x1350 ya 4000x3000.';
    var W = Number(m[1]), H = Number(m[2]);
    var out = ['Image crop loss (' + W + 'x' + H + '):'];
    var best = null;
    [[1, 1, 'Instagram 1:1'], [4, 5, 'Instagram 4:5'], [9, 16, 'Reel/Story 9:16'], [16, 9, 'YouTube 16:9']].forEach(function (f) {
      var want = f[0] / f[1], have = W / H;
      var cw = W, ch = H;
      if (have > want) cw = Math.round(H * want); else ch = Math.round(W / want);
      var keep = cw * ch, total = W * H;
      var lost = Math.round((1 - keep / total) * 100);
      out.push('  ' + f[2] + ': ' + cw + 'x' + ch + ' rehta hai, ' + lost + '% kat jata hai');
      if (!best || lost < best[1]) best = [f[2], lost];
    });
    out.push('');
    out.push('Sabse kam nuksan: ' + best[0] + ' (' + best[1] + '% katna). Photo usi ratio me kheencho to kuch nahi katega.');
    return out.join('\n');
  });

  /* 4. Sher count */
  auto('sher-count', 'Sher count', 'Urdu shayari paste karo - kitne sher (do misre ka joda) aur kitni lines.', function (v) {
    var rows = ln(v);
    if (!rows.length) return 'Shayari paste karo - ek line ek misra.';
    var sher = Math.floor(rows.length / 2);
    var out = ['Sher count:', '  Lines (misre): ' + rows.length, '  Sher: ' + sher];
    if (rows.length % 2) out.push('  Ek misra akela hai - sher poora karne ke liye ek line aur chahiye.');
    var longest = rows.reduce(function (a, b) { return b.length > a.length ? b : a; }, '');
    out.push('  Sabse lambi line: ' + longest.length + ' akshar');
    out.push('');
    out.push('Reel me 2-3 sher hi rakho, warna sunne wala ruk jata hai.');
    return out.join('\n');
  });

  /* 5. Roman Urdu mix */
  auto('roman-urdu-mix', 'Roman Urdu mix', 'Roman Urdu likha hua do - kitne percent shabd angrezi hain, aur kaunse.', function (v) {
    var t = String(v || '').trim();
    if (!t) return 'Roman Urdu text paste karo.';
    var w = words(t.toLowerCase().replace(/[^a-z\s']/g, ' '));
    if (!w.length) return 'Text me shabd nahi mile.';
    var en = { the: 1, and: 1, is: 1, are: 1, was: 1, you: 1, your: 1, this: 1, that: 1, for: 1, with: 1, from: 1, about: 1, very: 1, please: 1, today: 1, video: 1, like: 1, share: 1, subscribe: 1, comment: 1, best: 1, new: 1, all: 1, how: 1, what: 1, why: 1, when: 1, book: 1, books: 1, library: 1 };
    var hits = w.filter(function (x) { return en[x]; });
    var pct = Math.round(hits.length / w.length * 100);
    var out = ['Roman Urdu mix:', '  Shabd: ' + w.length + ', angrezi: ' + hits.length + ' (' + pct + '%)'];
    if (hits.length) out.push('  Angrezi shabd: ' + Array.from(new Set(hits)).slice(0, 12).join(', '));
    out.push('');
    out.push(pct <= 10 ? 'Theek - zyada tar Roman Urdu hai, aam log samajh lenge.' : pct <= 25 ? 'Chalega, par kuch angrezi shabd Roman Urdu me badal do.' : 'Bahut angrezi hai - jo phone par padhta hai woh ruk jayega.');
    return out.join('\n');
  });

  /* 6. A5 page budget */
  auto('a5-page-budget', 'A5 page budget', 'Kitne shabd hain - A5, 12pt, normal margin par kitne page banenge, aur ek page par kitne shabd.', function (v) {
    var r = ln(v);
    var n = parseInt((r[0] || '').replace(/\D/g, ''), 10);
    if (!n) return 'Pehli line me kul shabd likho, jaise "8500". Doosri line me 12 (font size, optional).';
    var pt = parseInt((r[1] || '12').replace(/\D/g, ''), 10) || 12;
    var linesPerPage = Math.round(30 * 12 / pt), wordsPerLine = Math.round(9 * 12 / pt), perPage = linesPerPage * wordsPerLine;
    var pages = Math.ceil(n / perPage);
    var out = ['A5 page budget (' + pt + 'pt):', '  Ek page: ~' + linesPerPage + ' line, ~' + wordsPerLine + ' shabd per line = ~' + perPage + ' shabd', '  ' + n + ' shabd -> ~' + pages + ' page'];
    out.push('');
    out.push('Andaza hai (heading, tasveer aur khaali jagah chhod kar). Chhapne se pehle ek dafa asli PDF nikaal kar gino.');
    return out.join('\n');
  });

  /* 7. Booklet pages */
  auto('booklet-pages', 'Booklet pages', 'Kitne page ki kitab hai - booklet (saddle stitch) ke liye kitne page chahiye aur kitni A4 sheet lagegi.', function (v) {
    var n = parseInt(String(v || '').replace(/\D/g, ''), 10);
    if (!n) return 'Pages ka ank likho, jaise 37.';
    var need = Math.ceil(n / 4) * 4;
    var sheets = need / 4;
    var out = ['Booklet pages:', '  Aapke page: ' + n, '  Booklet ke liye: ' + need + ' page (' + (need - n) + ' khaali)', '  A4 sheet: ' + sheets + ' (dono taraf chhap kar)'];
    out.push('');
    out.push('Saddle stitch me page 4 ke gunjaif me hone chahiye, warna beech ki sheet khali chhodni padti hai.');
    return out.join('\n');
  });

  /* 8. Description hook budget */
  auto('desc-hook-budget', 'YouTube description hook', 'Description ki pehli lines do - 100 akshar ke andar kya dikhega (uske baad "more" aata hai).', function (v) {
    var t = String(v || '').trim();
    if (!t) return 'Description ki shuruaati lines paste karo.';
    var head = t.slice(0, 100), rest = t.length - head.length;
    var out = ['Description hook:', '  Pehle 100 akshar (yahi dikhta hai):', '  "' + head + '"'];
    out.push('  Uske baad: ' + Math.max(0, rest) + ' akshar chhup jate hain');
    out.push('');
    out.push(head.length < 100 ? 'Pehle 100 akshar poore nahi bhare - kitab ka naam ya fayda daal do, jagah khali mat chhodo.' : 'Pehle 100 akshar bhar gaye - sabse zaroori baat shuru me rakho.');
    return out.join('\n');
  });

  /* 9. Tag budget */
  auto('tag-chars-budget', 'YouTube tag budget', 'Tags ek line me comma se alag karke do - 500 akshar me kitne aayenge, kaunse chhoot rahe hain.', function (v) {
    var tags = String(v || '').split(/[,\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!tags.length) return 'Tags comma se alag karke likho.';
    var total = 0, kept = [], dropped = [];
    tags.forEach(function (t) {
      var add = t.length + (kept.length ? 2 : 0);
      if (total + add <= 500) { total += add; kept.push(t); } else dropped.push(t);
    });
    var out = ['YouTube tag budget:', '  Kul tags: ' + tags.length + ', 500 akshar me: ' + kept.length + ' (' + total + ' akshar)'];
    if (dropped.length) out.push('  Nahi aaye: ' + dropped.join(', '));
    out.push('  Sabse pehle wale tag zyada kaam karte hain - ek naam, ek mudda, ek ilaaka.');
    return out.join('\n');
  });

  /* 10. Print safe margin */
  auto('print-safe-margin', 'Print safe margin', 'Kagaz ka size aur kitab ke page do - chhapne ke liye kitna margin chhodo, bleed ke saath.', function (v) {
    var r = ln(v);
    var size = (r[0] || '').toUpperCase().replace(/\s/g, '');
    var pages = parseInt((r[1] || '0').replace(/\D/g, ''), 10) || 0;
    var known = { A4: [210, 297], A5: [148, 210], A6: [105, 148] };
    var d = known[size] || known.A5;
    var inner = pages > 200 ? 20 : pages > 100 ? 17 : 12;
    var out = ['Print safe margin (' + (known[size] ? size : 'A5 (default)') + ' ' + d[0] + 'x' + d[1] + ' mm):'];
    out.push('  Bahar ka margin: 12 mm, andar (reedh taraf): ' + inner + ' mm');
    out.push('  Upar: 12 mm, neeche: 15 mm');
    out.push('  Bleed: 3 mm har taraf (tasveer kinare tak ho to)');
    out.push('');
    out.push('Kitab moti ho to andar ka margin badhta hai - ' + pages + ' page par ' + inner + ' mm.');
    out.push('Yeh hisaab hai, printer ka apna rule ho sakta hai - unse ek dafa confirm kar lo.');
    return out.join('\n');
  });
})();
