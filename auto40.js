/* Zama OS - batch 40: new unique rows #321-#330 (library lending) */
auto('issue-log', 'Issue log', 'Kitab | member | kitne din pehle di - kab lautni hai, late hai ya nahi.', v => {
  const L = ['Issue log:'], rows = [];
  let limit = 14;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const lim = t.match(/^(limit|din\s*ki|chhutti)\s*\|?\s*(\d+)/i);
    if (lim) { limit = Number(lim[2]) || 14; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const days = Number(p[2].replace(/[^0-9]/g, ''));
    if (!p[0] || !p[1] || isNaN(days)) return;
    rows.push({ b: p[0], m: p[1], d: days });
  });
  if (!rows.length) { L.push('  Format: Al-Kafi jild 1 | Ali | 9   (kitne din pehle di)'); return L.join('\n'); }
  L.push('  Limit: ' + limit + ' din');
  rows.sort((a, b) => b.d - a.d);
  rows.forEach(r => {
    const left = limit - r.d;
    L.push('  - ' + r.b + ' -> ' + r.m + ': ' + r.d + ' din, ' + (left >= 0 ? left + ' din bache' : Math.abs(left) + ' din late'));
  });
  const late = rows.filter(r => r.d > limit);
  L.push('');
  L.push(late.length ? late.length + ' kitab late hain. Inko pehle yaad dilao.' : 'Koi kitab late nahi hai.');
  return L.join('\n');
});

auto('fine-calc', 'Library fine', 'Member | late din | rate lines - kis par kitna fine bana.', v => {
  const L = ['Library fine:'], rows = [];
  let rate = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const r = t.match(/^(rate|fine)\s*\|?\s*([0-9.]+)/i);
    if (r) { rate = Number(r[2]) || 1; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const days = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ n: p[0], d: days });
  });
  if (!rows.length) { L.push('  "rate | 1" (Rs per din) aur phir: Ali | 6'); return L.join('\n'); }
  let tot = 0;
  rows.sort((a, b) => b.d - a.d).forEach(r => {
    const f = r.d * rate;
    tot += f;
    L.push('  - ' + r.n + ': ' + r.d + ' din late x Rs ' + rate + ' = Rs ' + f);
  });
  L.push('');
  L.push('Total fine: Rs ' + tot);
  L.push('Yaad rakho: fine ka rule pehle se likh kar laga do - baad me kisi ko bura nahi lagta.');
  return L.join('\n');
});

auto('overdue-list', 'Overdue list', 'Member | kitab | late din lines - sabse pehle kisko yaad dilana hai.', v => {
  const L = ['Overdue list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const days = Number(p[2].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ m: p[0], b: p[1], d: days });
  });
  if (!rows.length) { L.push('  Format: Ali | Al-Kafi | 8   (kitne din late)'); return L.join('\n'); }
  const byMember = {};
  rows.forEach(r => (byMember[r.m] = byMember[r.m] || []).push(r));
  const list = Object.keys(byMember).map(m => ({ m, books: byMember[m], max: Math.max.apply(null, byMember[m].map(x => x.d)) }));
  list.sort((a, b) => b.max - a.max);
  list.forEach(x => {
    L.push('  ' + x.m + ' (' + x.books.length + ' kitab, sabse zyada ' + x.max + ' din late):');
    x.books.forEach(b => L.push('    - ' + b.b + ': ' + b.d + ' din'));
  });
  L.push('');
  L.push('Pehle ' + list[0].m + ' ko message karo - sabse purani late kitab unke paas hai.');
  return L.join('\n');
});

auto('membership-expiry', 'Membership expiry', 'Member | shuru se kitne mahine pehle | kitne mahine ka - kab khatam.', v => {
  const L = ['Membership expiry:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const months = Number((p[2] || '12').replace(/[^0-9]/g, '')) || 12;
    const started = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(started)) return;
    rows.push({ n: p[0], left: months - started, months });
  });
  if (!rows.length) { L.push('  Format: Ali | 11 | 12   (11 mahine pehle shuru, 12 mahine ka)'); return L.join('\n'); }
  rows.sort((a, b) => a.left - b.left);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + (r.left > 0 ? r.left + ' mahine bache' : r.left === 0 ? 'is mahine khatam' : Math.abs(r.left) + ' mahine pehle khatam ho gaya')));
  const done = rows.filter(r => r.left <= 1);
  L.push('');
  L.push(done.length ? done.length + ' member ka renewal is mahine karna hai.' : 'Sab ki membership theek hai.');
  return L.join('\n');
});

auto('catalog-gaps', 'Catalogue number gaps', 'Accession numbers ki lines - kaunse number chhoot gaye.', v => {
  const L = ['Catalogue number gaps:'], nums = [];
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const rng = t.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rng) {
      const a = Number(rng[1]), b = Number(rng[2]);
      for (let i = Math.min(a, b); i <= Math.max(a, b) && i - Math.min(a, b) < 500; i++) nums.push(i);
      return;
    }
    const parts = t.split(/[^0-9]+/).filter(Boolean);
    parts.forEach(p => { const n = Number(p); if (!isNaN(n)) nums.push(n); });
  });
  if (!nums.length) { L.push('  Ek line me ek number, ya range: 1-50'); return L.join('\n'); }
  const uniq = Array.from(new Set(nums)).sort((a, b) => a - b);
  const missing = [];
  for (let i = uniq[0]; i <= uniq[uniq.length - 1]; i++) if (!uniq.includes(i)) missing.push(i);
  L.push('  Number: ' + uniq.length + ' | sabse chhota: ' + uniq[0] + ' | sabse bada: ' + uniq[uniq.length - 1]);
  L.push('  Chhoote hue: ' + missing.length);
  if (missing.length) {
    const show = missing.slice(0, 20);
    L.push('  ' + show.join(', ') + (missing.length > 20 ? ' ...aur ' + (missing.length - 20) + ' aur' : ''));
  } else L.push('  Ek bhi number nahi chhoota - register poora hai.');
  L.push('');
  L.push('Yaad rakho: chhoota number ya to kitab register me nahi likhi, ya kitab gayab hai. Dono check karo.');
  return L.join('\n');
});

auto('shelf-plan', 'Shelf plan', 'Category | kitab | per shelf lines - kis almari me kitni shelf chahiye.', v => {
  const L = ['Shelf plan:'], rows = [];
  let cap = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const c = t.match(/^(per\s*shelf|shelf\s*me|capacity)\s*\|?\s*(\d+)/i);
    if (c) { cap = Number(c[2]) || 30; return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], b: n });
  });
  if (!rows.length) { L.push('  "per shelf | 30" aur phir: Urdu | 420'); return L.join('\n'); }
  let tot = 0, shelves = 0;
  rows.sort((a, b) => b.b - a.b).forEach(r => {
    const s = Math.ceil(r.b / cap);
    tot += r.b; shelves += s;
    L.push('  - ' + r.n + ': ' + r.b + ' kitab -> ' + s + ' shelf (' + (r.b % cap || cap) + ' aakhri shelf me)');
  });
  L.push('');
  L.push('Total: ' + tot + ' kitab | ' + shelves + ' shelf | ek shelf me ' + cap);
  L.push('Yaad rakho: 10% jagah khaali rakho - nayi kitab ke liye. Poori shelf bharne par nayi kitab rakhne ki jagah nahi bachti.');
  return L.join('\n');
});

auto('book-age', 'Book age', 'Kitab | kitne saal pehle aayi lines - purani kitab aur kitni badalni chahiye.', v => {
  const L = ['Book age:'], rows = [];
  let old = 10;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const o = t.match(/^(purani|old|se\s*zyada)\s*\|?\s*(\d+)/i);
    if (o) { old = Number(o[2]) || 10; return; }
    const p = t.split('|').map(s => s.trim());
    const y = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(y)) return;
    rows.push({ n: p[0], y });
  });
  if (!rows.length) { L.push('  Format: Al-Kafi | 12   (12 saal pehle aayi)'); return L.join('\n'); }
  rows.sort((a, b) => b.y - a.y);
  const oldOnes = rows.filter(r => r.y >= old);
  L.push('  Kitab: ' + rows.length + ' | ' + old + ' saal se purani: ' + oldOnes.length);
  L.push('  Sabse purani:');
  rows.slice(0, 5).forEach(r => L.push('    - ' + r.n + ': ' + r.y + ' saal'));
  const avg = Math.round(rows.reduce((a, b) => a + b.y, 0) / rows.length);
  L.push('  Aausat umar: ' + avg + ' saal');
  L.push('');
  L.push(oldOnes.length ? 'Purani kitabon ki jild check karo - 10 saal se zyada par kaagaz kamzor ho jata hai.' : 'Sab kitab theek umar ki hain.');
  return L.join('\n');
});

auto('demand-list', 'Demand list', 'Kitab | kitni baar di lines - sabse zyada maangi gayi aur jo kabhi nahi gayi.', v => {
  const L = ['Demand list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: Al-Kafi | 14   (14 baar di gayi)'); return L.join('\n'); }
  rows.sort((a, b) => b.c - a.c);
  const tot = rows.reduce((a, b) => a + b.c, 0) || 1;
  L.push('  Sabse zyada maangi:');
  rows.slice(0, 5).forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': ' + r.c + ' baar (' + Math.round(r.c / tot * 100) + '%)'));
  const dead = rows.filter(r => r.c === 0);
  L.push('');
  if (dead.length) L.push(dead.length + ' kitab kabhi nahi gayi: ' + dead.slice(0, 6).map(x => x.n).join(', ') + (dead.length > 6 ? ' ...' : ''));
  L.push('Yaad rakho: jo kitab maangi jati hai uski 2 copy rakho; jo kabhi nahi jati use display par rakho taaki log dekhein.');
  return L.join('\n');
});

auto('return-reminder', 'Return reminder draft', 'Member | kitab | late din lines - bhejne ke liye message ka draft.', v => {
  const L = ['Return reminder draft:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const days = Number(p[2].replace(/[^0-9]/g, ''));
    if (!p[0] || !p[1] || isNaN(days)) return;
    rows.push({ m: p[0], b: p[1], d: days });
  });
  if (!rows.length) { L.push('  Format: Ali | Al-Kafi | 6'); return L.join('\n'); }
  rows.forEach(r => {
    L.push('--- ' + r.m + ' ke liye ---');
    L.push('Assalamu alaikum ' + r.m + ',');
    L.push('Aapke paas "' + r.b + '" hai, jo ' + r.d + ' din late ho gayi hai.');
    L.push('Library ke liye wapas kar dein taaki doosre bhai padh sakein. Shukriya.');
    L.push('');
  });
  L.push('Ye draft hai - bhejne se pehle naam aur kitab check karo. Bhejna aapka kaam hai.');
  return L.join('\n');
});

auto('member-dues', 'Member dues', 'Member | kitab bahar | fine lines - kiske paas kitna baaki hai.', v => {
  const L = ['Member dues:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const books = Number(p[1].replace(/[^0-9]/g, ''));
    const fine = Number((p[2] || '0').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(books)) return;
    rows.push({ n: p[0], b: books, f: isNaN(fine) ? 0 : fine });
  });
  if (!rows.length) { L.push('  Format: Ali | 2 | 30   (2 kitab bahar, Rs 30 fine)'); return L.join('\n'); }
  let tb = 0, tf = 0;
  rows.sort((a, b) => b.f - a.f || b.b - a.b).forEach(r => {
    tb += r.b; tf += r.f;
    L.push('  - ' + r.n + ': ' + r.b + ' kitab | fine Rs ' + r.f);
  });
  L.push('');
  L.push('Total: ' + tb + ' kitab bahar | fine Rs ' + tf);
  L.push('Yaad rakho: fine lene se pehle ek baar member se baat karo - kabhi kitab wapas kar di hoti hai aur entry nahi hui.');
  return L.join('\n');
});
