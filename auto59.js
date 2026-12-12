/* Zama OS - batch 59: new unique rows #511-#520 (bazaar bhav) */
auto('bhav-log', 'Rate log', 'Saaman | rate lines - average, sabse sasta aur mehnga din.', v => {
  const L = ['Rate log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const r = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    rows.push({ n: p[0], r });
  });
  if (!rows.length) { L.push('  Format: tamatar | 40'); return L.join('\n'); }
  const rates = rows.map(x => x.r);
  const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
  rows.forEach(x => L.push('  - ' + x.n + ': Rs ' + x.r + (x.r > avg ? ' (average se upar)' : x.r < avg ? ' (average se neeche)' : '')));
  L.push('');
  L.push('Average: Rs ' + (Math.round(avg * 100) / 100) + ' | sabse sasta: Rs ' + Math.min.apply(null, rates) + ' | sabse mehnga: Rs ' + Math.max.apply(null, rates));
  L.push('Yaad rakho: average se neeche mile to thoda zyada le lo - thodi der me rate badal jata hai.');
  return L.join('\n');
});

auto('buy-day', 'Cheapest day', 'Din | rate lines - kis din lena sasta padega.', v => {
  const L = ['Cheapest day:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const r = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    rows.push({ n: p[0], r });
  });
  if (!rows.length) { L.push('  Format: Somvar | 40'); return L.join('\n'); }
  rows.sort((a, b) => a.r - b.r);
  rows.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x.n + ': Rs ' + x.r));
  const gap = rows[rows.length - 1].r - rows[0].r;
  L.push('');
  L.push('Sabse sasta: ' + rows[0].n + ' (Rs ' + rows[0].r + ') | mehnga: ' + rows[rows.length - 1].n + ' (Rs ' + rows[rows.length - 1].r + ')');
  L.push('Fark: Rs ' + (Math.round(gap * 100) / 100) + ' - 10 kg par Rs ' + Math.round(gap * 10));
  return L.join('\n');
});

auto('rate-trend', 'Rate trend', 'Rate ki lines - pehle se ab rate badha ya ghata.', v => {
  const L = ['Rate trend:'], rates = [];
  lines(v).forEach(l => {
    const n = Number(l.replace(/[^0-9.]/g, ''));
    if (!isNaN(n) && n > 0) rates.push(n);
  });
  if (rates.length < 2) { L.push('  Rate ki lines likho (ek line me ek rate).'); return L.join('\n'); }
  const half = Math.floor(rates.length / 2);
  const first = rates.slice(0, half || 1), last = rates.slice(half || 1);
  const a1 = first.reduce((a, b) => a + b, 0) / first.length;
  const a2 = last.reduce((a, b) => a + b, 0) / last.length;
  const chg = (a2 - a1) / a1 * 100;
  L.push('  Pehle: average Rs ' + (Math.round(a1 * 100) / 100) + ' | ab: Rs ' + (Math.round(a2 * 100) / 100));
  L.push('  Badlaav: ' + (chg >= 0 ? '+' : '') + (Math.round(chg * 10) / 10) + '%');
  L.push(chg > 10 ? '  Rate tezi se badh raha hai - abhi le lo.' : chg < -10 ? '  Rate gir raha hai - thoda ruk jao.' : '  Rate theek hai.');
  L.push('');
  L.push('Yaad rakho: 2-3 din ka rate dekh kar faisla karo - ek din ka rate galat tasveer deta hai.');
  return L.join('\n');
});

auto('monthly-average', 'Monthly average', 'Mahina | kharch lines - kis mahine zyada gaya.', v => {
  const L = ['Monthly average:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const amt = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(amt)) return;
    rows.push({ n: p[0], a: amt });
  });
  if (!rows.length) { L.push('  Format: January | 4200'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.a, 0), avg = tot / rows.length;
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.a + ' (' + (r.a >= avg ? '+' : '') + Math.round((r.a - avg) / (avg || 1) * 100) + '%)'));
  const sorted = rows.slice().sort((a, b) => b.a - a.a);
  L.push('');
  L.push('Total: Rs ' + tot + ' | average: Rs ' + Math.round(avg));
  L.push('Sabse zyada: ' + sorted[0].n + ' | sabse kam: ' + sorted[sorted.length - 1].n);
  L.push('Yaad rakho: mahine ka average pata ho to agli baar budget banana aasan hota hai.');
  return L.join('\n');
});

auto('bhav-alert', 'Rate alert', 'Saaman | rate | limit lines - kya mehnga ho gaya.', v => {
  const L = ['Rate alert:'], high = [], ok = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const r = Number(p[1].replace(/[^0-9.]/g, ''));
    const lim = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    (lim && r > lim ? high : ok).push(p[0] + ': Rs ' + r + (lim ? ' (limit Rs ' + lim + ')' : ''));
  });
  if (!high.length && !ok.length) { L.push('  Format: tamatar | 40 | 35   (rate | limit)'); return L.join('\n'); }
  L.push('  Limit se zyada (' + high.length + '):');
  if (high.length) high.forEach(x => L.push('    ! ' + x)); else L.push('    koi nahi');
  L.push('  Theek (' + ok.length + '):');
  if (ok.length) ok.forEach(x => L.push('    - ' + x)); else L.push('    koi nahi');
  L.push('');
  L.push(high.length ? 'Mehnga saaman aaj mat lo - doosri sabzi ya doosri dukaan dekho.' : 'Sab rate limit ke andar hain.');
  return L.join('\n');
});

auto('rate-diff-shop', 'Which shop cheaper', 'Saaman | dukaan A | dukaan B lines - kahan kitna sasta.', v => {
  const L = ['Which shop cheaper:'], rows = [];
  let a = 0, b = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const pa = Number(p[1].replace(/[^0-9.]/g, ''));
    const pb = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(pa) || isNaN(pb)) return;
    rows.push({ n: p[0], a: pa, b: pb });
    a += pa; b += pb;
  });
  if (!rows.length) { L.push('  Format: tamatar | 40 | 45'); return L.join('\n'); }
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.a + ' vs Rs ' + r.b + (r.a === r.b ? ' (barabar)' : r.a < r.b ? ' (pehli dukaan sasti)' : ' (doosri dukaan sasti)')));
  L.push('');
  L.push('Pehli dukaan: Rs ' + a + ' | doosri: Rs ' + b);
  L.push(Math.abs(a - b) < 1 ? 'Dono barabar hain.' : (a < b ? 'Pehli dukaan' : 'Doosri dukaan') + ' se Rs ' + Math.abs(a - b) + ' bachta hai.');
  return L.join('\n');
});

auto('season-compare', 'Season compare', 'Do mauke ke rate - kis mausam me sasta milta hai.', v => {
  const L = ['Season compare:'];
  let r1 = 0, r2 = 0, n1 = '', n2 = '';
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const r = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    if (!n1) { n1 = p[0]; r1 = r; } else if (!n2) { n2 = p[0]; r2 = r; }
  });
  if (!n2) { L.push('  Do lines: "sardi | 30" aur "garmi | 45"'); return L.join('\n'); }
  const chg = (r2 - r1) / r1 * 100;
  L.push('  ' + n1 + ': Rs ' + r1 + ' | ' + n2 + ': Rs ' + r2);
  L.push('  Fark: ' + (chg >= 0 ? '+' : '') + (Math.round(chg * 10) / 10) + '%');
  L.push('');
  L.push((r1 < r2 ? n1 : n2) + ' me sasta hai. Yaad rakho: saste mausam me sookha ya store karne wala saaman le lo.');
  return L.join('\n');
});

auto('price-rise-impact', 'Price rise impact', 'Purana rate, naya rate aur kitna lagta hai - mahine par asar.', v => {
  const L = ['Price rise impact:'];
  let old = 0, now = 0, qty = 0, unit = 'kg';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(purana|old)\s*\|?\s*([0-9.]+)/i);
    if (a) { old = Number(a[2]); return; }
    const b = t.match(/^(naya|new|ab)\s*\|?\s*([0-9.]+)/i);
    if (b) { now = Number(b[2]); return; }
    const c = t.match(/^(kitna|qty|lagta)\s*\|?\s*([0-9.]+)\s*(kg|litre)?/i);
    if (c) { qty = Number(c[2]); if (c[3]) unit = c[3]; return; }
  });
  if (!old || !now || !qty) { L.push('  "purana | 40", "naya | 48", "kitna | 30" lines do.'); return L.join('\n'); }
  const diff = now - old;
  L.push('  Purana: Rs ' + old + ' | naya: Rs ' + now + ' | mahine me: ' + qty + ' ' + unit);
  L.push('  Fark: Rs ' + (Math.round(diff * 100) / 100) + ' per ' + unit + ' (' + Math.round(diff / old * 100) + '%)');
  L.push('  Mahine ka extra: Rs ' + Math.round(diff * qty));
  L.push('  Saal ka extra: Rs ' + Math.round(diff * qty * 12));
  L.push('');
  L.push('Yaad rakho: ' + (diff > 0 ? 'rate badhne par kharcha kam karo ya sasta badal dekho.' : 'rate girne par stock bhar lo agar saaman kharab na ho.'));
  return L.join('\n');
});

auto('budget-list', 'Budget list', 'Saaman | rate lines aur budget - kya aa sakta hai.', v => {
  const L = ['Budget list:'];
  let budget = 0; const rows = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const b = t.match(/^(budget|paisa)\s*\|?\s*([0-9.]+)/i);
    if (b) { budget = Number(b[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const r = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    rows.push({ n: p[0], r });
  });
  if (!budget || !rows.length) { L.push('  "budget | 500" aur phir: sabun | 35'); return L.join('\n'); }
  rows.sort((a, b) => a.r - b.r);
  let spent = 0; const take = [], left = [];
  rows.forEach(x => { if (spent + x.r <= budget) { spent += x.r; take.push(x); } else left.push(x); });
  L.push('  Budget: Rs ' + budget);
  L.push('  Le sakte ho (' + take.length + '):');
  take.forEach(x => L.push('    [x] ' + x.n + ' - Rs ' + x.r));
  if (left.length) { L.push('  Nahi aa raha (' + left.length + '):'); left.forEach(x => L.push('    [ ] ' + x.n + ' - Rs ' + x.r)); }
  L.push('');
  L.push('Kharch: Rs ' + spent + ' | bacha: Rs ' + (budget - spent));
  L.push('Yaad rakho: pehle zaroori saaman lo - jo bacha usse baaki.');
  return L.join('\n');
});

auto('cheapest-basket', 'Cheapest basket', 'Saaman | dukaan A | dukaan B - poora jhola kahan sasta.', v => {
  const L = ['Cheapest basket:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 4) return;
    const q = Number((p[1] || '1').replace(/[^0-9.]/g, '')) || 1;
    const a = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    const b = Number((p[3] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(a) || isNaN(b)) return;
    rows.push({ n: p[0], q, a, b, ta: q * a, tb: q * b });
  });
  if (!rows.length) { L.push('  Format: tamatar | 2 kg | 40 | 45   (kitna | dukaan A | dukaan B)'); return L.join('\n'); }
  let ta = 0, tb = 0;
  rows.forEach(r => { ta += r.ta; tb += r.tb; L.push('  - ' + r.n + ' (' + r.q + '): A Rs ' + r.ta + ' | B Rs ' + r.tb); });
  L.push('');
  L.push('Jhola A: Rs ' + Math.round(ta) + ' | Jhola B: Rs ' + Math.round(tb));
  L.push(Math.abs(ta - tb) < 1 ? 'Dono barabar.' : (ta < tb ? 'Dukaan A' : 'Dukaan B') + ' se Rs ' + Math.round(Math.abs(ta - tb)) + ' bachta hai.');
  L.push('Yaad rakho: sirf sasta dekh kar mat jao - aane-jaane ka kharcha bhi jodo.');
  return L.join('\n');
});
