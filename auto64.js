/* Zama OS - batch 64: new unique rows #561-#570 (school saaman) */
auto('school-supplies', 'School supplies', 'Class likho - kaunsi cheezein chahiye.', v => {
  const L = ['School supplies:'];
  const raw = lines(v).join(' ').toLowerCase();
  const cls = (raw.match(/(class|kaksha|std)\s*(\d+)/) || raw.match(/(\d+)\s*(class|kaksha|std)/) || [])[1];
  const clsNum = (raw.match(/(class|kaksha|std)\s*(\d+)/) || [])[2] || (/^\d+$/.test(cls || '') ? cls : '');
  const n = Number(clsNum || cls) || 0;
  const base = ['Copy - ' + (n >= 9 ? 8 : 5) + ' (har subject ke liye)', 'Pen - 4 (2 neela, 1 kaala, 1 laal)', 'Pencil, eraser, sharpener', 'Scale', 'Geometry box' + (n >= 8 ? ' (zaroori)' : ''), 'School bag', 'Water bottle', 'Lunch box'];
  L.push('  Class: ' + (n || 'aam'));
  base.forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  if (n >= 9) L.push('  Extra: practical copy, file, aur project kaagaz');
  L.push('');
  L.push('Yaad rakho: pehle hafte me sab kuch mat kharido - teacher ki list aane ke baad baaki lo.');
  return L.join('\n');
});

auto('copy-count', 'Copies needed', 'Subject aur page lines - kitni copy chahiye.', v => {
  const L = ['Copies needed:'], rows = [];
  let pages = 100;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const p = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (p) { pages = Number(p[2]) || 100; return; }
    const q = t.split('|').map(s => s.trim());
    const n = Number((q[1] || '1').replace(/[^0-9]/g, '')) || 1;
    if (!q[0]) return;
    rows.push({ n: q[0], c: n });
  });
  if (!rows.length) { L.push('  Subject ki lines likho: Hindi | 1   (kitni copy)'); return L.join('\n'); }
  let tot = 0;
  rows.forEach(r => { tot += r.c; L.push('  - ' + r.n + ': ' + r.c + ' copy'); });
  L.push('');
  L.push('Kul copy: ' + tot + ' | page: ' + pages + ' | kul page: ' + tot * pages);
  L.push('  Ek copy par naam likho - kho jane par mil jati hai.');
  return L.join('\n');
});

auto('book-budget', 'Books budget', 'Kitab | daam lines - kul kharcha aur mahine ka bachat.', v => {
  const L = ['Books budget:'], rows = [];
  let months = 6;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const m = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (m) { months = Number(m[2]) || 6; return; }
    const p = t.split('|').map(s => s.trim());
    const c = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(c)) return;
    rows.push({ n: p[0], c });
  });
  if (!rows.length) { L.push('  Format: Hindi book | 180   (aur "mahine | 6")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Kul: Rs ' + tot + ' | ' + months + ' mahine me: Rs ' + Math.ceil(tot / months) + ' per mahina');
  L.push('Sabse mehnga: ' + rows[0].n + '. Purani copy ya senior se lena dekho.');
  return L.join('\n');
});

auto('bag-weight', 'Bag weight', 'Saaman | gram lines - bag kitna bhaari hai.', v => {
  const L = ['Bag weight:'], rows = [];
  let kg = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(vajan|weight|mera)\s*\|?\s*([0-9.]+)/i);
    if (a) { kg = Number(a[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const g = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(g)) return;
    rows.push({ n: p[0], g });
  });
  if (!rows.length) { L.push('  Format: Hindi book | 400   (gram)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.g, 0);
  rows.sort((a, b) => b.g - a.g).forEach(r => L.push('  - ' + r.n + ': ' + r.g + ' g'));
  const limit = kg ? kg * 10 : 0;
  L.push('');
  L.push('Bag: ' + (Math.round(tot / 100) / 10) + ' kg');
  if (limit) L.push(kg ? '  Seema (vajan ka 10%): ' + (Math.round(limit / 100) / 10) + ' kg' : '');
  if (limit) L.push(tot > limit ? '  Bhaari hai - ' + (Math.round((tot - limit) / 100) / 10) + ' kg kam karo.' : '  Theek hai.');
  L.push('Sabse bhaari: ' + rows[0].n + ' - wahi ghar par chhod sakte ho to chhod do.');
  return L.join('\n');
});

auto('label-books', 'Label copies', 'Kitab-copy aur label per sheet - kitni sheet.', v => {
  const L = ['Label copies:'];
  let items = 0, perSheet = 24;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kitab|copy|items)\s*\|?\s*(\d+)/i);
    if (a) { items = Number(a[2]); return; }
    const b = t.match(/^(per\s*sheet|ek\s*sheet)\s*\|?\s*(\d+)/i);
    if (b) { perSheet = Number(b[2]) || 24; return; }
  });
  if (!items) { L.push('  "kitab | 12" aur "per sheet | 24" likho.'); return L.join('\n'); }
  L.push('  Kitab-copy: ' + items + ' | ek sheet par: ' + perSheet);
  L.push('  Sheet: ' + Math.ceil(items / perSheet) + ' | label: ' + items);
  L.push('  Naam + class + roll number likho - sabse zyada kaam aata hai.');
  L.push('');
  L.push('Yaad rakho: sticker ki jagah tape aur kaagaz bhi chal jata hai - paisa bachta hai.');
  return L.join('\n');
});

auto('timetable-slots', 'Timetable balance', 'Subject | period lines - kis subject ke kitne period.', v => {
  const L = ['Timetable balance:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: Hindi | 6   (hafte me kitne period)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': ' + r.c + ' period (' + Math.round(r.c / tot * 100) + '%)'));
  L.push('');
  L.push('Kul period: ' + tot);
  L.push('Sabse zyada: ' + rows[0].n + '. Sabse kam: ' + rows[rows.length - 1].n + ' - us par ghar me zyada dhyan do.');
  return L.join('\n');
});

auto('homework-time', 'Homework time', 'Subject | minute lines - roz ka kaam kitna hai.', v => {
  const L = ['Homework time:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], m: n });
  });
  if (!rows.length) { L.push('  Format: Maths | 40   (minute)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.m, 0);
  rows.sort((a, b) => b.m - a.m).forEach(r => L.push('  - ' + r.n + ': ' + r.m + ' minute'));
  L.push('');
  L.push('Kul: ' + tot + ' minute (' + (Math.round(tot / 6) / 10) + ' ghanta)');
  L.push(tot > 120 ? 'Do ghante se zyada - sabse lamba subject (' + rows[0].n + ') pehle karo.' : 'Theek hai - pehle mushkil subject, phir aasan.');
  return L.join('\n');
});

auto('stationery-days', 'Stationery use', 'Roz kitna lagta hai aur kitna hai - kitne din chalega.', v => {
  const L = ['Stationery use:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const have = Number(p[1].replace(/[^0-9.]/g, ''));
    const per = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(have) || !per) return;
    rows.push({ n: p[0], h: have, p: per, d: have / per });
  });
  if (!rows.length) { L.push('  Format: pen | 3 | 0.1   (kitne hain | roz kitna lagta)'); return L.join('\n'); }
  rows.sort((a, b) => a.d - b.d).forEach(r => L.push('  - ' + r.n + ': ' + r.h + ' bache, roz ' + r.p + ' -> ' + Math.floor(r.d) + ' din'));
  L.push('');
  L.push('Sabse pehle khatam: ' + rows[0].n + ' (' + Math.floor(rows[0].d) + ' din) - wahi pehle lena.');
  return L.join('\n');
});

auto('exam-papers', 'Exam papers', 'Subject aur page - kitne sheet chhapne hain.', v => {
  const L = ['Exam papers:'];
  let subjects = 0, pages = 2, copies = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(subject|paper)\s*\|?\s*(\d+)/i);
    if (a) { subjects = Number(a[2]); return; }
    const b = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (b) { pages = Number(b[2]) || 2; return; }
    const c = t.match(/^(copy|nakal|student)\s*\|?\s*(\d+)/i);
    if (c) { copies = Number(c[2]) || 1; return; }
  });
  if (!subjects) { L.push('  "subject | 5", "page | 2", "copy | 30" lines do.'); return L.join('\n'); }
  const sheets = subjects * pages * copies;
  L.push('  Subject: ' + subjects + ' | page per paper: ' + pages + ' | copy: ' + copies);
  L.push('  Sheet: ' + sheets + ' (' + Math.ceil(sheets / 2) + ' kaagaz dono taraf)');
  L.push('  Ream (500): ' + (Math.round(sheets / 500 * 10) / 10));
  L.push('');
  L.push('Yaad rakho: 5% extra print karo - print kharab hota hai aur aakhri student ke liye bhi chahiye.');
  return L.join('\n');
});

auto('fee-instalments', 'Fee instalments', 'Kul fees aur kitne mahine - har mahine kitna.', v => {
  const L = ['Fee instalments:'];
  let total = 0, months = 0, paid = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(fees|total|kul)\s*\|?\s*([0-9.]+)/i);
    if (a) { total = Number(a[2]); return; }
    const b = t.match(/^(mahine|months|kist)\s*\|?\s*(\d+)/i);
    if (b) { months = Number(b[2]); return; }
    const c = t.match(/^(diya|paid|jama)\s*\|?\s*([0-9.]+)/i);
    if (c) { paid = Number(c[2]); return; }
  });
  if (!total || !months) { L.push('  "fees | 12000", "mahine | 6", "diya | 2000" lines do.'); return L.join('\n'); }
  const left = Math.max(0, total - paid);
  L.push('  Fees: Rs ' + total + ' | mahine: ' + months + ' | diya: Rs ' + paid);
  L.push('  Baaki: Rs ' + left + ' | har mahine: Rs ' + Math.ceil(left / months));
  L.push('  Aadha pehle: Rs ' + Math.ceil(left / 2) + ' | baaki baad me');
  L.push('');
  L.push('Yaad rakho: kist ki tareekh likh lo aur 3 din pehle jama karo - late fee nahi lagti.');
  return L.join('\n');
});
