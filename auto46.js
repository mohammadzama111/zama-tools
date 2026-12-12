/* Zama OS - batch 46: new unique rows #381-#390 (dukaan ka hisaab) */
auto('sale-summary', 'Sale summary', 'Saaman | kitna bika | daam lines - total sale aur sabse zyada bikne wala.', v => {
  const L = ['Sale summary:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    const pr = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q) || isNaN(pr)) return;
    rows.push({ n: p[0], q, pr, amt: q * pr });
  });
  if (!rows.length) { L.push('  Format: sabun | 12 | 35   (kitna | daam)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.amt, 0);
  rows.sort((a, b) => b.amt - a.amt);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' x Rs ' + r.pr + ' = Rs ' + r.amt + ' (' + Math.round(r.amt / tot * 100) + '%)'));
  L.push('');
  L.push('Total sale: Rs ' + tot);
  L.push('Sabse zyada: ' + rows[0].n + ' (Rs ' + rows[0].amt + '). Iski stock poori rakho.');
  return L.join('\n');
});

auto('profit-margin', 'Profit margin', 'Saaman | lagat | bikri lines - kitna munafa, kitna % (markup ke saath).', v => {
  const L = ['Profit margin:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const cost = Number(p[1].replace(/[^0-9.]/g, ''));
    const sell = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost) || isNaN(sell) || !cost) return;
    rows.push({ n: p[0], c: cost, s: sell, p: sell - cost, pct: (sell - cost) / sell * 100, mark: (sell - cost) / cost * 100 });
  });
  if (!rows.length) { L.push('  Format: sabun | 25 | 35   (lagat | bikri)'); return L.join('\n'); }
  rows.sort((a, b) => b.pct - a.pct);
  rows.forEach(r => L.push('  - ' + r.n + ': munafa Rs ' + Math.round(r.p) + ' | margin ' + Math.round(r.pct) + '% | markup ' + Math.round(r.mark) + '%'));
  L.push('');
  const low = rows.filter(r => r.pct < 10);
  L.push(low.length ? low.length + ' saaman par 10% se kam margin - daam badhao ya lagat kam karo.' : 'Sab par theek margin hai.');
  L.push('Yaad rakho: margin bikri ke hisaab se hota hai, lagat ke nahi - dono ko alag mat milao.');
  return L.join('\n');
});

auto('stock-value', 'Stock value', 'Saaman | kitne hain | lagat lines - kitna paisa stock me phansa hai.', v => {
  const L = ['Stock value:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    const c = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q) || isNaN(c)) return;
    rows.push({ n: p[0], q, c, v: q * c });
  });
  if (!rows.length) { L.push('  Format: sabun | 40 | 25   (kitne | lagat)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.v, 0);
  rows.sort((a, b) => b.v - a.v);
  rows.slice(0, 5).forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' x Rs ' + r.c + ' = Rs ' + r.v + ' (' + Math.round(r.v / tot * 100) + '%)'));
  L.push('');
  L.push('Total stock value: Rs ' + tot);
  L.push('Sabse zyada paisa ' + rows[0].n + ' me phansa hai - wahi pehle bikwao.');
  return L.join('\n');
});

auto('reorder-level', 'Reorder level', 'Saaman | stock | roz bikta lines - kitne din chalega, kya mangana hai.', v => {
  const L = ['Reorder level:'], rows = [];
  let lead = 3;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const ld = t.match(/^(mangane|lead|aane)\s*\|?\s*(\d+)/i);
    if (ld) { lead = Number(ld[2]) || 3; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const stock = Number(p[1].replace(/[^0-9.]/g, ''));
    const per = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(stock) || !per) return;
    rows.push({ n: p[0], s: stock, per, days: stock / per });
  });
  if (!rows.length) { L.push('  Format: sabun | 20 | 4   (stock | roz bikta)'); return L.join('\n'); }
  rows.sort((a, b) => a.days - b.days);
  L.push('  Maal aane me: ' + lead + ' din');
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.s + ' bacha, roz ' + r.per + ' -> ' + Math.floor(r.days) + ' din' + (r.days <= lead ? '  <-- ABHI MANGANA HAI' : '')));
  const now = rows.filter(r => r.days <= lead);
  L.push('');
  L.push(now.length ? now.length + ' saaman abhi mangana hai: ' + now.map(x => x.n).join(', ') : 'Kuch mangane ki zaroorat nahi.');
  L.push('Yaad rakho: maal aane me din lagte hain - stock khatam hone se pehle order karo.');
  return L.join('\n');
});

auto('cash-upi-split', 'Cash and UPI split', 'Din | cash | upi lines - total, aur cash ka hisaab milta hai ya nahi.', v => {
  const L = ['Cash and UPI split:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const cash = Number(p[1].replace(/[^0-9.]/g, ''));
    const upi = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cash) || isNaN(upi)) return;
    rows.push({ n: p[0], c: cash, u: upi });
  });
  if (!rows.length) { L.push('  Format: Somvar | 1200 | 800'); return L.join('\n'); }
  let tc = 0, tu = 0;
  rows.forEach(r => { tc += r.c; tu += r.u; L.push('  - ' + r.n + ': cash Rs ' + r.c + ' | UPI Rs ' + r.u + ' | total Rs ' + (r.c + r.u)); });
  L.push('');
  L.push('Cash: Rs ' + tc + ' | UPI: Rs ' + tu + ' | total: Rs ' + (tc + tu));
  L.push('Cash ka hissa: ' + Math.round(tc / (tc + tu || 1) * 100) + '%');
  L.push('Yaad rakho: din ke aakhir me galla gino - cash kam nikla to wahi din pata karo.');
  return L.join('\n');
});

auto('wastage-log', 'Wastage log', 'Saaman | kitna kharab | lagat lines - kitna paisa barbaad hua.', v => {
  const L = ['Wastage log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    const c = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q) || isNaN(c)) return;
    rows.push({ n: p[0], q, c, v: q * c });
  });
  if (!rows.length) { L.push('  Format: doodh | 2 | 50   (kitna kharab | lagat)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.v, 0);
  rows.sort((a, b) => b.v - a.v);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' x Rs ' + r.c + ' = Rs ' + r.v));
  L.push('');
  L.push('Total barbaad: Rs ' + tot);
  L.push('Sabse zyada: ' + rows[0].n + '. Iska order kam karo ya jaldi bikwao.');
  L.push('Yaad rakho: kharab hone wala saaman din ke aakhir me sasta bech do - poora doobne se aadha nuksan bhala hai.');
  return L.join('\n');
});

auto('price-list', 'Selling price list', 'Saaman | lagat | margin % lines - bikri ka daam nikaalo.', v => {
  const L = ['Selling price list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const cost = Number(p[1].replace(/[^0-9.]/g, ''));
    const m = Number((p[2] || '20').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost) || !cost) return;
    const margin = isNaN(m) || !m ? 20 : m;
    rows.push({ n: p[0], c: cost, m: margin, s: Math.ceil(cost / (1 - margin / 100)) });
  });
  if (!rows.length) { L.push('  Format: sabun | 25 | 25   (lagat | margin %)'); return L.join('\n'); }
  rows.forEach(r => L.push('  - ' + r.n + ': lagat Rs ' + r.c + ' -> bikri Rs ' + r.s + ' (margin ' + r.m + '%, munafa Rs ' + (r.s - r.c) + ')'));
  L.push('');
  L.push('Yaad rakho: daam poore ank me rakho - chhutte paise ka hisaab rakhna mushkil hota hai.');
  return L.join('\n');
});

auto('daily-total', 'Daily sales total', 'Din | sale lines - best din, average aur kamzori ka din.', v => {
  const L = ['Daily sales total:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const amt = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(amt)) return;
    rows.push({ n: p[0], a: amt });
  });
  if (!rows.length) { L.push('  Format: Somvar | 1800'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.a, 0), avg = tot / rows.length;
  const sorted = rows.slice().sort((a, b) => b.a - a.a);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.a + ' (' + (r.a >= avg ? '+' : '') + Math.round((r.a - avg) / (avg || 1) * 100) + '% average se)'));
  L.push('');
  L.push('Total: Rs ' + tot + ' | roz ka average: Rs ' + Math.round(avg));
  L.push('Best: ' + sorted[0].n + ' (Rs ' + sorted[0].a + ') | sabse kam: ' + sorted[sorted.length - 1].n + ' (Rs ' + sorted[sorted.length - 1].a + ')');
  L.push('Yaad rakho: kam wale din ka kaaran dhoondho - bazaar band tha, barish thi, ya maal khatam?');
  return L.join('\n');
});

auto('discount-impact', 'Discount impact', 'Daam | discount % | kitna bikta lines - kam daam par kitna munafa.', v => {
  const L = ['Discount impact:'], rows = [];
  let cost = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const c = t.match(/^(lagat|cost)\s*\|?\s*([0-9.]+)/i);
    if (c) { cost = Number(c[2]); return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    const disc = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(price) || isNaN(disc)) return;
    rows.push({ n: p[0], price, disc, qty: Number((p[3] || '0').replace(/[^0-9]/g, '')) || 0 });
  });
  if (!rows.length) { L.push('  "lagat | 25" aur phir: plan A | 35 | 10 | 40   (daam | discount % | kitna bikta)'); return L.join('\n'); }
  rows.forEach(r => {
    const newPrice = r.price * (1 - r.disc / 100);
    const perUnit = cost ? newPrice - cost : 0;
    L.push('  - ' + r.n + ': Rs ' + Math.round(newPrice) + ' par ' + r.qty + ' bikta' + (cost ? ' | munafa Rs ' + Math.round(perUnit * r.qty) : ' | total Rs ' + Math.round(newPrice * r.qty)));
  });
  if (cost) {
    const best = rows.slice().sort((a, b) => (b.price * (1 - b.disc / 100) - cost) * b.qty - (a.price * (1 - a.disc / 100) - cost) * a.qty)[0];
    L.push('');
    L.push('Sabse zyada munafa: ' + best.n + '. Discount dene se pehle lagat dekho - kam daam par zyada bikri se nuksan bhi ho sakta hai.');
  }
  return L.join('\n');
});

auto('stock-variance', 'Stock variance', 'Saaman | kitaab me | ginti me lines - kitna farak hai.', v => {
  const L = ['Stock variance:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const book = Number(p[1].replace(/[^0-9.]/g, ''));
    const count = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(book) || isNaN(count)) return;
    rows.push({ n: p[0], b: book, c: count, d: count - book });
  });
  if (!rows.length) { L.push('  Format: sabun | 40 | 37   (kitaab me | ginti me)'); return L.join('\n'); }
  const short = rows.filter(r => r.d < 0), extra = rows.filter(r => r.d > 0);
  rows.forEach(r => L.push('  - ' + r.n + ': kitaab ' + r.b + ', ginti ' + r.c + (r.d === 0 ? ' - barabar' : r.d < 0 ? ' - ' + Math.abs(r.d) + ' KAM' : ' - ' + r.d + ' zyada')));
  L.push('');
  L.push('Kam: ' + short.length + ' | zyada: ' + extra.length + ' | barabar: ' + (rows.length - short.length - extra.length));
  L.push(short.length ? 'Kam wale saaman ki jaanch karo - chori, galat entry ya adhoora bill ho sakta hai.' : 'Koi kami nahi mili.');
  return L.join('\n');
});
