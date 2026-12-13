/* Zama OS - batch 18: new unique rows #117-#126 (rules, no keys, no network) */
auto('password-strength', 'Password strength', 'Password type karo - kitna mazboot hai aur kya kam hai. Password kahin bhejta nahi, sab browser me.', v => {
  const p = String(v).trim(), L = ['Password strength:'];
  if (!p) { L.push('  Kuch likho.'); return L.join('\n'); }
  const len = p.length, kinds = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter(r => r.test(p)).length;
  const common = /^(password|123456|qwerty|admin|iloveyou|welcome|abc123|000000)/i.test(p);
  const repeat = /(.)\1{2,}/.test(p);
  let score = 0;
  if (len >= 8) score++; if (len >= 12) score++; if (len >= 16) score++;
  score += kinds - 1; if (common) score = 0; if (repeat) score--;
  const level = score >= 5 ? 'mazboot' : score >= 3 ? 'theek' : 'kamzor';
  L.push('  Lambai: ' + len + ' | tarah ke akshar: ' + kinds + '/4');
  L.push('  Level: ' + level.toUpperCase());
  if (common) L.push('  Ye password sabse aam list me hai - turant badlo.');
  if (repeat) L.push('  Ek hi akshar teen baar - badlo.');
  if (len < 12) L.push('  Lambai 12 se zyada karo - sabse bada farq yahi deta hai.');
  if (kinds < 3) L.push('  Bade akshar, ank aur ek nishan milao.');
  L.push('');
  L.push('  Password yahan kahin save nahi hota aur kisi ko nahi jata - sirf is page par gina jata hai.');
  return L.join('\n');
});

auto('word-repeat', 'Word repeat check', 'Paragraph paste karo - jo shabd baar baar aaye hain, woh ginti ke saath milenge.', v => {
  const t = String(v), L = ['Word repeat check:'];
  const words = (t.toLowerCase().match(/[a-z\u0600-\u06ff\u0900-\u097f]{3,}/g) || []);
  if (!words.length) { L.push('  Koi shabd nahi mila.'); return L.join('\n'); }
  const stop = new Set(['aur','hai','hain','ki','ka','ke','ko','se','me','mein','par','ye','yeh','wo','woh','tha','thi','the','for','the','and','with','that','this','from','have','has','are','was','were','you','your','not','but']);
  const c = {};
  words.forEach(w => { if (!stop.has(w)) c[w] = (c[w] || 0) + 1; });
  const rep = Object.entries(c).filter(([, n]) => n > 2).sort((a, b) => b[1] - a[1]);
  L.push('  Shabd: ' + words.length + ' | 2 se zyada baar: ' + rep.length);
  rep.slice(0, 10).forEach(([w, n]) => L.push('  - ' + w + ': ' + n + ' baar'));
  if (!rep.length) L.push('  Koi shabd zyada repeat nahi hua.');
  else L.push('  Kya karo: dohrne wale shabd ki jagah doosra shabd ya chhota vakya likho.');
  return L.join('\n');
});

auto('unit-convert', 'Unit convert', 'Number aur unit do (jaise 2500 MB) - KB/MB/GB aur minute/hour me badal jayega.', v => {
  const t = String(v).toLowerCase(), L = ['Unit convert:'];
  const m = t.match(/([\d.]+)\s*(kb|mb|gb|min|minute|minutes|hour|hours|hr|sec|second|seconds|gb)/);
  if (!m) { L.push('  Misal: 2500 MB, ya 95 minute'); return L.join('\n'); }
  const n = Number(m[1]), u = m[2];
  if (/kb|mb|gb/.test(u)) {
    const mb = u === 'kb' ? n / 1024 : u === 'gb' ? n * 1024 : n;
    L.push('  ' + n + ' ' + u.toUpperCase() + ' =');
    L.push('  ' + (mb * 1024).toFixed(0) + ' KB');
    L.push('  ' + mb.toFixed(2) + ' MB');
    L.push('  ' + (mb / 1024).toFixed(3) + ' GB');
    if (mb > 200) L.push('  Dhyan: 200 MB se bada data 3 GB phone par bhaari padta hai.');
  } else {
    const mins = /hour|hr/.test(u) ? n * 60 : /sec|second/.test(u) ? n / 60 : n;
    L.push('  ' + n + ' ' + u + ' =');
    L.push('  ' + Math.round(mins * 60) + ' second');
    L.push('  ' + mins.toFixed(1) + ' minute');
    L.push('  ' + (mins / 60).toFixed(2) + ' ghante');
  }
  L.push('');
  L.push('Yaad rakho: 1 GB = 1024 MB, 1 MB = 1024 KB - yahi rule use hua hai.');
  return L.join('\n');
});

auto('date-gap', 'Date gap', 'Do date do (2026-12-01 | 2026-12-25) - beech ke din, hafte aur mahine.', v => {
  const t = String(v), L = ['Date gap:'];
  const ds = t.match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (ds.length < 2) { L.push('  Do date chahiye: 2026-12-01 | 2026-12-25'); return L.join('\n'); }
  const a = Date.parse(ds[0]), b = Date.parse(ds[1]);
  if (isNaN(a) || isNaN(b)) { L.push('  Date theek nahi hai.'); return L.join('\n'); }
  const days = Math.round(Math.abs(b - a) / 86400000);
  L.push('  ' + ds[0] + ' se ' + ds[1] + ':');
  L.push('  ' + days + ' din');
  L.push('  ' + (days / 7).toFixed(1) + ' hafte');
  L.push('  ' + (days / 30.44).toFixed(1) + ' mahine');
  const wd = ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'];
  L.push('  ' + ds[0] + ' = ' + wd[new Date(a).getDay()] + ', ' + ds[1] + ' = ' + wd[new Date(b).getDay()]);
  L.push('');
  L.push('Yaad rakho: ye tareekh ka hisaab hai; chhutti ya holiday khud dekh lo.');
  return L.join('\n');
});

auto('attendance-percent', 'Attendance percent', 'Hazir | total lines do - percent aur kitne din aur chahiye (75% ke liye).', v => {
  const L = ['Attendance percent:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const a = Number((p[0] || '').replace(/[^0-9]/g, '')), t = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!t || isNaN(a)) return;
    rows.push({ a, t });
  });
  if (!rows.length) { L.push('  Format: 45 | 60  (hazir | total)'); return L.join('\n'); }
  rows.forEach(r => {
    const pct = Math.round(r.a / r.t * 100);
    let need = 0;
    if (pct < 75) { let a = r.a, t = r.t; while (a / t < 0.75 && t < 400) { a++; t++; need++; } }
    L.push('  ' + r.a + '/' + r.t + ' = ' + pct + '%' + (pct >= 75 ? '  theek' : '  kam - ' + need + ' din aur chahiye (75% ke liye)'));
  });
  L.push('');
  L.push('Yaad rakho: 75% ka rule yahan maana gaya hai; apne school ka rule alag ho sakta hai.');
  return L.join('\n');
});

auto('marks-grade', 'Marks and grade', 'Marks | total lines do - percent, grade aur kitne marks se agla grade.', v => {
  const L = ['Marks and grade:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const m = Number((p[0] || '').replace(/[^0-9.]/g, '')), t = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!t || isNaN(m)) return;
    rows.push({ m, t });
  });
  if (!rows.length) { L.push('  Format: 78 | 100'); return L.join('\n'); }
  const grade = p => p >= 90 ? 'A1' : p >= 80 ? 'A2' : p >= 70 ? 'B1' : p >= 60 ? 'B2' : p >= 50 ? 'C1' : p >= 40 ? 'C2' : 'D';
  let tot = 0, totMax = 0;
  rows.forEach(r => {
    const pct = Math.round(r.m / r.t * 100);
    tot += r.m; totMax += r.t;
    const g = grade(pct);
    const nextAt = { 'D': 40, 'C2': 50, 'C1': 60, 'B2': 70, 'B1': 80, 'A2': 90, 'A1': 101 }[g];
    L.push('  ' + r.m + '/' + r.t + ' = ' + pct + '% - grade ' + g + (nextAt <= 100 ? ' (agla grade ' + (Math.ceil(nextAt * r.t / 100) - r.m) + ' marks door)' : ''));
  });
  L.push('');
  L.push('  Total: ' + tot + '/' + totMax + ' = ' + Math.round(tot / totMax * 100) + '% - grade ' + grade(tot / totMax * 100));
  L.push('Yaad rakho: grade ka table yahan rule hai; apne board ka table alag ho sakta hai.');
  return L.join('\n');
});

auto('emi-estimate', 'EMI estimate', 'Rakam | saalana % | mahine lines do - mahine ka qist aur poora byaaj (andaza).', v => {
  const L = ['EMI estimate (andaza):'];
  const p = String(v).split('|').map(s => s.trim());
  const P = Number((p[0] || '').replace(/[^0-9.]/g, '')), r = Number((p[1] || '').replace(/[^0-9.]/g, '')), n = Number((p[2] || '').replace(/[^0-9]/g, ''));
  if (!P || !n) { L.push('  Format: 50000 | 12 | 24   (rakam | saalana % | mahine)'); return L.join('\n'); }
  const m = r / 1200;
  const emi = m > 0 ? P * m * Math.pow(1 + m, n) / (Math.pow(1 + m, n) - 1) : P / n;
  const total = emi * n, interest = total - P;
  L.push('  Rakam: ' + P.toFixed(0) + ' | saalana: ' + r + '% | mahine: ' + n);
  L.push('  Har mahine qist: ' + emi.toFixed(0));
  L.push('  Poora wapas: ' + total.toFixed(0) + ' (byaaj ' + interest.toFixed(0) + ')');
  L.push('  Byaaj ka hissa: ' + Math.round(interest / total * 100) + '%');
  L.push('');
  L.push('  Ye sirf ganit ka andaza hai - asli qist me processing fee aur rules jud sakte hain. Koi paisa yahan nahi jata.');
  return L.join('\n');
});

auto('word-count', 'Word and line count', 'Text paste karo - shabd, akshar, line aur padhne ka waqt.', v => {
  const t = String(v), L = ['Word and line count:'];
  const words = t.split(/\s+/).filter(Boolean).length;
  const chars = t.replace(/\s/g, '').length, lines = t.split('\n').filter(l => l.trim()).length;
  L.push('  Shabd: ' + words);
  L.push('  Akshar (space ke bina): ' + chars);
  L.push('  Line: ' + lines);
  L.push('  Padhne ka waqt: ~' + Math.max(1, Math.round(words / 200)) + ' minute');
  L.push('  Bolne ka waqt: ~' + Math.max(1, Math.round(words / 130)) + ' minute');
  const sentences = (t.match(/[.!?।]/g) || []).length || 1;
  L.push('  Ek vakya me average: ' + Math.round(words / sentences) + ' shabd' + (words / sentences > 25 ? ' (lamba - tod do)' : ' (theek)'));
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('duplicate-lines', 'Duplicate line finder', 'Lines paste karo - jo line do baar aayi hai, woh ginti ke saath milegi.', v => {
  const L = ['Duplicate line finder:'], map = {}, order = [];
  lines(v).forEach(l => {
    const k = l.toLowerCase().replace(/\s+/g, ' ').trim();
    if (!k) return;
    if (!map[k]) { map[k] = { n: 0, raw: l }; order.push(k); }
    map[k].n++;
  });
  const dup = order.filter(k => map[k].n > 1);
  L.push('  Lines: ' + order.length + ' | duplicate: ' + dup.length);
  dup.slice(0, 15).forEach(k => L.push('  - x' + map[k].n + ' ' + map[k].raw.slice(0, 55)));
  if (!dup.length) L.push('  Koi duplicate line nahi.');
  else L.push('  Kya karo: ek rakho, baaki hata do - warna ginti galat aayegi.');
  return L.join('\n');
});

auto('number-format', 'Number format check', 'Number lines do - Indian style (1,23,456) hai ya nahi, aur sahi roop.', v => {
  const L = ['Number format check (Indian):'], bad = [], ok = [];
  const fmt = n => { const s = String(Math.round(n)); if (s.length <= 3) return s; const last3 = s.slice(-3), rest = s.slice(0, -3); return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3; };
  lines(v).forEach(l => {
    const digits = l.replace(/[^0-9]/g, '');
    if (!digits) return;
    const n = Number(digits);
    const right = fmt(n);
    const given = (l.match(/[\d,]+/) || [''])[0];
    if (given.replace(/,/g, '') !== String(n)) { bad.push('  - ' + l.slice(0, 30) + ' -> ' + right); return; }
    if (given === right) ok.push(right);
    else bad.push('  - ' + given + ' -> ' + right);
  });
  L.push('  Theek: ' + ok.length + ' | badalna hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: 1234567 (ek line me ek number)');
  L.push('');
  L.push('Yaad rakho: Indian style me aakhri 3 ank, phir 2-2 ka group hota hai: 12,34,567.');
  return L.join('\n');
});
