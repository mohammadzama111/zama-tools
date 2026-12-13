/* Zama OS - batch 12: inch/cm, photo KB, tally, scroll speed, audio MB, voice note,
   namaz gap, zip estimate, watermark place, hashtag check. Sab page ke andar. */
(function () {
  'use strict';
  var ln = function (v) { return String(v == null ? '' : v).split('\n').map(function (s) { return s.trim(); }).filter(Boolean); };

  auto('unit-inch-cm', 'Inch aur cm', 'Inch ya cm me naap do - doosri ikai aur A4/A5 ke saath tulna.', function (v) {
    var r = ln(v);
    if (!r.length) return 'Naap likho, jaise "8.5 inch" ya "21 cm" ya "210 mm".';
    var out = [];
    r.forEach(function (s) {
      var m = String(s).toLowerCase().match(/(\d+(?:\.\d+)?)\s*(inch|in|cm|mm)?/);
      if (!m) { out.push('  "' + s + '": samajh nahi aaya'); return; }
      var n = Number(m[1]), u = m[2] || 'cm';
      var cm = u === 'cm' ? n : u === 'mm' ? n / 10 : n * 2.54;
      out.push('  ' + s + ' -> ' + cm.toFixed(2) + ' cm, ' + (cm / 2.54).toFixed(2) + ' inch, ' + (cm * 10).toFixed(0) + ' mm');
    });
    out.push('');
    out.push('A4: 21.0 x 29.7 cm (8.27 x 11.69 inch). A5: 14.8 x 21.0 cm (5.83 x 8.27 inch).');
    return 'Inch aur cm:\n' + out.join('\n');
  });

  auto('photo-kb-estimate', 'Photo KB estimate', 'Pixel size aur quality do - photo kitne KB ki banegi, aur data kitna khayega.', function (v) {
    var r = ln(v), m = (r[0] || '').replace(/\s/g, '').match(/^(\d+)[x*](\d+)$/i);
    if (!m) return 'Pehli line me pixel size (jaise 3000x2000), doosri line me quality 1-100.';
    var w = Number(m[1]), h = Number(m[2]), q = Math.min(100, Math.max(1, parseInt((r[1] || '80').replace(/\D/g, ''), 10) || 80));
    var mp = w * h / 1e6, bpp = 0.06 + (q / 100) * 0.85;
    var kb = Math.round(mp * bpp * 1024 / 8);
    var out = ['Photo KB estimate:', '  ' + w + 'x' + h + ' = ' + mp.toFixed(1) + ' MP, quality ' + q];
    out.push('  Andaza: ~' + kb + ' KB (' + (kb / 1024).toFixed(2) + ' MB)');
    out.push('  10 photo bhejne par: ~' + (kb * 10 / 1024).toFixed(1) + ' MB data');
    out.push('');
    out.push('Andaza hai - asli size photo ke content par badalta hai (khali aasman = chhoti file).');
    return out.join('\n');
  });

  auto('tally-marks', 'Tally count', 'Tally marks do - ginti karke 5-5 ke group me batayega.', function (v) {
    var t = String(v || '');
    var marks = (t.match(/[|Il1\u2713\u2714]/g) || []).length;
    if (!marks) return 'Tally marks likho, jaise |||| ya tick ke nishan.';
    var byLine = ln(t).map(function (l) { return (l.match(/[|Il1\u2713\u2714]/g) || []).length; });
    var out = ['Tally count:', '  Kul marks: ' + marks, '  5-5 ke group: ' + Math.floor(marks / 5) + ' poore, ' + (marks % 5) + ' bache'];
    if (byLine.length > 1) out.push('  Line ke hisaab se: ' + byLine.join(', '));
    out.push('');
    out.push('Ginti dobara karni ho to 5 ka nishan lagao - galti kam hoti hai.');
    return out.join('\n');
  });

  auto('scroll-marquee', 'Scroll speed', 'Text aur screen ki chaudai do - scroll hone me kitne second, aur padhne ka waqt kitna.', function (v) {
    var r = ln(v);
    var text = r[0] || '', width = parseInt((r[1] || '1280').replace(/\D/g, ''), 10) || 1280;
    if (!text) return 'Pehli line me text, doosri me screen ki chaudai pixel me.';
    var px = text.length * 22, total = px + width, sec = Math.round(total / 120);
    var read = width / 120;
    var out = ['Scroll speed:', '  Text: ' + text.length + ' akshar (~' + px + ' px), screen ' + width + ' px'];
    out.push('  Poora chakkar: ~' + sec + ' sec (120 px/sec par)');
    out.push('  Ek jagah padhne ka waqt: ' + read.toFixed(1) + ' sec - ' + (read < 2.5 ? 'bahut kam, dheema karo' : 'theek'));
    out.push('');
    out.push('Log 2.5 second se kam me ek line nahi padh paate.');
    return out.join('\n');
  });

  auto('audio-length-budget', 'Audio MB', 'Minute aur bitrate do - audio kitne MB ki hogi.', function (v) {
    var r = ln(v);
    var min = parseFloat((r[0] || '').replace(/[^0-9.]/g, ''));
    var kbps = parseInt((r[1] || '64').replace(/\D/g, ''), 10) || 64;
    if (!min) return 'Pehli line me minute, doosri me kbps (32/64/128).';
    var out = ['Audio MB:', '  ' + min + ' minute, ' + kbps + ' kbps -> ~' + (min * 60 * kbps / 8 / 1024).toFixed(1) + ' MB'];
    [[32, 'voice ke liye kaafi'], [64, 'theek'], [128, 'accha']].forEach(function (x) {
      out.push('  ' + x[0] + ' kbps (' + x[1] + '): ' + (min * 60 * x[0] / 8 / 1024).toFixed(1) + ' MB');
    });
    out.push('');
    out.push('Awaz ke liye 64 kbps kaafi hai - 128 par file doguni, sunne me farak kam.');
    return out.join('\n');
  });

  auto('voice-note-limit', 'Voice note limit', 'Voice note ke second do - bhejne layak hai ya nahi.', function (v) {
    var sec = parseInt(String(v || '').replace(/\D/g, ''), 10);
    if (!sec) return 'Second likho, jaise 240.';
    var mb = sec * 16 / 8 / 1024;
    var out = ['Voice note:', '  ' + Math.floor(sec / 60) + ' min ' + (sec % 60) + ' sec, ~' + mb.toFixed(2) + ' MB'];
    out.push('  ' + (sec <= 120 ? 'chhota - log poora sun lete hain' : sec <= 300 ? 'theek, par lamba hai' : 'bahut lamba - 3-4 hisson me todo'));
    out.push('');
    out.push('2 minute se lamba voice note zyada tar log beech me band kar dete hain.');
    return out.join('\n');
  });

  auto('namaz-gap', 'Namaz gap', 'Do waqt ke time do - beech ka gap aur kitna kaam ho sakta hai.', function (v) {
    var r = ln(v);
    function mins(s) { var m = String(s).match(/(\d{1,2})[:.](\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; }
    var a = mins(r[0] || ''), b = mins(r[1] || '');
    if (a == null || b == null) return 'Do time likho, jaise "5:12" aur "12:30".';
    var gap = (b - a + 1440) % 1440;
    var out = ['Namaz gap:', '  Gap: ' + Math.floor(gap / 60) + ' ghante ' + (gap % 60) + ' minute'];
    out.push('  Kaam ke liye: ~' + Math.max(0, gap - 40) + ' minute (namaz aur aaram chhod kar)');
    out.push('  ' + (gap >= 240 ? 'Lamba gap - bada kaam isi me rakho' : 'Chhota gap - sirf ek kaam'));
    out.push('');
    out.push('Waqt tumhare ilaake ka hai - masjid ka timetable dekh kar confirm karo.');
    return out.join('\n');
  });

  auto('zip-size-estimate', 'Zip size estimate', 'Total MB aur kism do - zip ke baad kitna bachega, andaza.', function (v) {
    var r = ln(v);
    var mb = parseFloat((r[0] || '').replace(/[^0-9.]/g, ''));
    var kind = (r[1] || 'text').toLowerCase();
    if (!mb) return 'Pehli line me total MB, doosri me kism: text, photo, video ya pdf.';
    var ratio = /text|txt|doc|csv/.test(kind) ? 0.25 : /pdf/.test(kind) ? 0.85 : /photo|jpg|png/.test(kind) ? 0.97 : /video|mp4/.test(kind) ? 0.99 : 0.6;
    var out = ['Zip size estimate:', '  ' + mb + ' MB ' + kind + ' -> ~' + (mb * ratio).toFixed(1) + ' MB zip ke baad'];
    out.push('  ' + (ratio > 0.95 ? 'Photo/video pehle se daba hua hota hai - zip se kuch nahi bachega' : 'Text/CSV bahut sikudta hai - zip zaroor karo'));
    out.push('');
    out.push('Andaza hai. 100 MB se upar hisson me karo, warna phone garam hota hai.');
    return out.join('\n');
  });

  auto('watermark-place', 'Watermark place', 'Tasveer ka size do - watermark kahan rakho ki crop karne par bhi dikhe.', function (v) {
    var r = ln(v), m = (r[0] || '').replace(/\s/g, '').match(/^(\d+)[x*](\d+)$/i);
    if (!m) return 'Pixel size likho, jaise 1080x1350.';
    var w = Number(m[1]), h = Number(m[2]);
    var out = ['Watermark place (' + w + 'x' + h + '):'];
    out.push('  Neeche ke 18% hisse me, beech me - 1:1 crop me bhi bacha rahega');
    out.push('  y = ' + Math.round(h * 0.82) + ' se ' + Math.round(h * 0.94) + ' px');
    out.push('  Kinare se kam se kam ' + Math.round(w * 0.06) + ' px andar');
    out.push('  Chaudai: ~' + Math.round(w * 0.12) + ' px (chhota rakho)');
    out.push('');
    out.push('Kone me rakha watermark 1:1 crop me kat jata hai.');
    return out.join('\n');
  });

  auto('hashtag-banned-check', 'Hashtag check', 'Hashtags do - spam jaise tag, bahut lambe aur do baar wale nishan lag jayenge.', function (v) {
    var tags = String(v || '').split(/[\s,]+/).map(function (s) { return s.replace(/^#/, '').trim().toLowerCase(); }).filter(Boolean);
    if (!tags.length) return 'Hashtags likho (space ya comma se alag).';
    var risky = ['followforfollow', 'f4f', 'l4l', 'likeforlike', 'follow4follow', 'instagood', 'photooftheday', 'viral', 'trending', 'instadaily', 'bhfyp', 'followme', 'tagsforlikes'];
    var out = ['Hashtag check:', '  Kul: ' + tags.length];
    var bad = tags.filter(function (t) { return risky.indexOf(t) >= 0; });
    var long = tags.filter(function (t) { return t.length > 25; });
    var dup = tags.filter(function (t, i) { return tags.indexOf(t) !== i; });
    out.push('  Spam jaise: ' + (bad.length ? bad.join(', ') : 'koi nahi'));
    if (long.length) out.push('  Bahut lambe: ' + long.join(', '));
    if (dup.length) out.push('  Do baar: ' + Array.from(new Set(dup)).join(', '));
    out.push('');
    out.push('f4f/l4l jaise tag reach ghatate hain - apne mudde ke tag rakho.');
    return out.join('\n');
  });
})();
