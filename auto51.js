/* Zama OS - batch 51: new unique rows #431-#440 (bachat aur byaaj) */
auto('rd-maturity', 'RD maturity', 'Roz/mahine kitna jama aur kitne mahine - byaaj ke saath kitna milega.', v => {
  const L = ['RD maturity:'];
  let monthly = 0, months = 0, rate = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(jama|monthly|mahina\s*paisa|rd)\s*\|?\s*([0-9.]+)/i);
    if (a) { monthly = Number(a[2]); return; }
    const b = t.match(/^(mahine|months|kitne)\s*\|?\s*(\d+)/i);
    if (b) { months = Number(b[2]); return; }
    const c = t.match(/^(byaaj|rate|interest)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
  });
  if (!monthly || !months) { L.push('  "jama | 500" (mahine ka), "mahine | 24", "byaaj | 6.5" (%) lines do.'); return L.join('\n'); }
  const r = rate / 1200;
  let total = 0;
  for (let i = 0; i < months; i++) total += monthly * Math.pow(1 + r, months - i);
  const invested = monthly * months;
  L.push('  Har mahine: Rs ' + monthly + ' x ' + months + ' mahine = Rs ' + invested);
  L.push('  Byaaj ' + rate + '% par maturity: Rs ' + Math.round(total));
  L.push('  Munafa: Rs ' + Math.round(total - invested));
  L.push('');
  L.push('Yaad rakho: RD me byaaj chhota lagta hai par paisa bachta hai - ghante me nikaalne ki aadat chhoot jati hai.');
  return L.join('\n');
});

auto('compound-growth', 'Compound growth', 'Paisa, byaaj aur saal - chakravridhi se kitna banega.', v => {
  const L = ['Compound growth:'];
  let amount = 0, rate = 0, years = 0, times = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(paisa|amount|rakam)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate|interest)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (c) { years = Number(c[2]); return; }
    const d = t.match(/^(baar|times|kitni\s*baar)\s*\|?\s*(\d+)/i);
    if (d) { times = Number(d[2]) || 1; return; }
  });
  if (!amount || !rate || !years) { L.push('  "paisa | 10000", "byaaj | 8", "saal | 5" lines do. "baar | 4" (saal me kitni baar byaaj judta hai) bhi.'); return L.join('\n'); }
  const final = amount * Math.pow(1 + rate / (100 * times), times * years);
  const simple = amount * (1 + rate * years / 100);
  L.push('  Paisa: Rs ' + amount + ' | byaaj: ' + rate + '% | saal: ' + years);
  L.push('  Chakravridhi se: Rs ' + Math.round(final));
  L.push('  Sadharan byaaj se: Rs ' + Math.round(simple));
  L.push('  Fark: Rs ' + Math.round(final - simple));
  L.push('');
  L.push('Yaad rakho: jitna lamba samay, utna bada fark - 10 saal me chakravridhi sadharan se kaafi aage nikal jata hai.');
  return L.join('\n');
});

auto('sip-estimate', 'Monthly investment growth', 'Har mahine kitna lagana hai aur kitne saal - anumanit paisa.', v => {
  const L = ['Monthly investment growth:'];
  let monthly = 0, years = 0, rate = 12;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(mahine|monthly|sip)\s*\|?\s*([0-9.]+)/i);
    if (a) { monthly = Number(a[2]); return; }
    const b = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (b) { years = Number(b[2]); return; }
    const c = t.match(/^(byaaj|return|rate)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
  });
  if (!monthly || !years) { L.push('  "mahine | 500", "saal | 10", "byaaj | 12" lines do.'); return L.join('\n'); }
  const r = rate / 1200, n = years * 12;
  const fv = monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  const invested = monthly * n;
  L.push('  Har mahine: Rs ' + monthly + ' | saal: ' + years + ' | byaaj: ' + rate + '%');
  L.push('  Lagaya: Rs ' + invested);
  L.push('  Ban sakta hai: Rs ' + Math.round(fv));
  L.push('  Munafa: Rs ' + Math.round(fv - invested));
  L.push('');
  L.push('Ye anuman hai - byaaj ka rate badalta rehta hai. Yaad rakho: jo paisa 5 saal se kam ke liye chahiye, wo yahan mat lagao.');
  return L.join('\n');
});

auto('inflation-value', 'Money value later', 'Aaj ka paisa, mahngai aur saal - baad me kitne ke barabar.', v => {
  const L = ['Money value later:'];
  let amount = 0, infl = 6, years = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(paisa|amount|aaj)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(mahngai|inflation)\s*\|?\s*([0-9.]+)/i);
    if (b) { infl = Number(b[2]); return; }
    const c = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (c) { years = Number(c[2]); return; }
  });
  if (!amount || !years) { L.push('  "paisa | 1000" aur "saal | 10" lines do. "mahngai | 6" (%) bhi.'); return L.join('\n'); }
  const value = amount / Math.pow(1 + infl / 100, years);
  const needed = amount * Math.pow(1 + infl / 100, years);
  L.push('  Aaj Rs ' + amount + ' | mahngai: ' + infl + '% | saal: ' + years);
  L.push('  ' + years + ' saal baad us paisa ki value: Rs ' + Math.round(value) + ' ke barabar');
  L.push('  Aaj ka Rs ' + amount + ' ka saaman ' + years + ' saal baad: Rs ' + Math.round(needed) + ' ka hoga');
  L.push('');
  L.push('Yaad rakho: paisa godown me rakhne se ghatta hai - bachat ka byaaj mahngai se zyada hona chahiye.');
  return L.join('\n');
});

auto('goal-monthly', 'Monthly saving for a goal', 'Target, saal aur byaaj - har mahine kitna bachana hai.', v => {
  const L = ['Monthly saving for a goal:'];
  let target = 0, years = 0, rate = 7, have = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(target|chahiye|goal)\s*\|?\s*([0-9.]+)/i);
    if (a) { target = Number(a[2]); return; }
    const b = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (b) { years = Number(b[2]); return; }
    const c = t.match(/^(byaaj|rate|interest)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
    const d = t.match(/^(jama|hai|saved)\s*\|?\s*([0-9.]+)/i);
    if (d) { have = Number(d[2]); return; }
  });
  if (!target || !years) { L.push('  "target | 50000", "saal | 5", "byaaj | 7" lines do. "jama | 5000" bhi.'); return L.join('\n'); }
  const r = rate / 1200, n = years * 12;
  const fvHave = have * Math.pow(1 + r, n);
  const need = Math.max(0, target - fvHave);
  const monthly = need / (((Math.pow(1 + r, n) - 1) / r) * (1 + r));
  L.push('  Target: Rs ' + target + ' | saal: ' + years + ' | byaaj: ' + rate + '%');
  if (have) L.push('  Jama Rs ' + have + ' badh kar: Rs ' + Math.round(fvHave));
  L.push('  Har mahine bachana hoga: Rs ' + Math.ceil(monthly));
  L.push('  Bina byaaj: Rs ' + Math.ceil(need / n) + ' per mahina');
  L.push('');
  L.push('Yaad rakho: pehle mahine ka paisa sabse zyada kaam karta hai - jitni jaldi shuru, utna aasan.');
  return L.join('\n');
});

auto('loan-total', 'Loan total cost', 'Kitna liya, byaaj aur saal - wapas kitna dena hai.', v => {
  const L = ['Loan total cost:'];
  let amount = 0, rate = 0, years = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(loan|liya|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate|interest)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (c) { years = Number(c[2]); return; }
  });
  if (!amount || !rate || !years) { L.push('  "loan | 50000", "byaaj | 12", "saal | 2" lines do.'); return L.join('\n'); }
  const r = rate / 1200, n = years * 12;
  const emi = amount * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  L.push('  Loan: Rs ' + amount + ' | byaaj: ' + rate + '% | saal: ' + years);
  L.push('  Mahine ki kist: Rs ' + Math.round(emi));
  L.push('  Kul wapas: Rs ' + Math.round(total));
  L.push('  Sirf byaaj: Rs ' + Math.round(total - amount) + ' (' + Math.round((total - amount) / amount * 100) + '%)');
  L.push('');
  L.push('Yaad rakho: jitni lambi avadhi, utna zyada byaaj - chhoti avadhi me kist bhaari lagti hai par kul kam hota hai.');
  return L.join('\n');
});

auto('prepay-saving', 'Prepayment saving', 'Loan, kist aur jaldi dene se kitna byaaj bachega (anuman).', v => {
  const L = ['Prepayment saving:'];
  let amount = 0, rate = 0, months = 0, extra = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(loan|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (c) { months = Number(c[2]); return; }
    const d = t.match(/^(jaldi|prepay|extra)\s*\|?\s*([0-9.]+)/i);
    if (d) { extra = Number(d[2]); return; }
  });
  if (!amount || !rate || !months || !extra) { L.push('  "loan | 50000", "byaaj | 12", "mahine | 24", "jaldi | 5000" lines do.'); return L.join('\n'); }
  const r = rate / 1200;
  const emi = amount * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
  const baseTotal = emi * months;
  let bal = amount, paid = 0, m = 0;
  while (bal > 0 && m < 600) {
    const interest = bal * r;
    let pay = emi + (m === 0 ? extra : 0);
    if (pay > bal + interest) pay = bal + interest;
    bal = bal + interest - pay;
    paid += pay;
    m++;
  }
  L.push('  Loan: Rs ' + amount + ' | byaaj ' + rate + '% | kist: Rs ' + Math.round(emi));
  L.push('  Bina jaldi: Rs ' + Math.round(baseTotal) + ' (' + months + ' mahine)');
  L.push('  Pehle mahine Rs ' + extra + ' jaldi dene se: Rs ' + Math.round(paid) + ' (' + m + ' mahine)');
  L.push('  Bachat: Rs ' + Math.round(baseTotal - paid) + ' | ' + (months - m) + ' mahine pehle khatam');
  L.push('');
  L.push('Ye anuman hai - bank ka niyam alag ho sakta hai. Yaad rakho: jaldi dena sabse pehle byaaj par lagta hai, isliye fayda hota hai.');
  return L.join('\n');
});

auto('interest-compare', 'Compare two rates', 'Do jagah ka byaaj aur saal - kahan kitna zyada milega.', v => {
  const L = ['Compare two rates:'], rows = [];
  let amount = 0, years = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(paisa|amount|rakam)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const y = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (y) { years = Number(y[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const rate = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(rate)) return;
    rows.push({ n: p[0], rate });
  });
  if (!amount || !rows.length) { L.push('  "paisa | 10000", "saal | 3" aur phir: bank | 7'); return L.join('\n'); }
  rows.forEach(r => { r.final = amount * Math.pow(1 + r.rate / 100, years); });
  rows.sort((a, b) => b.final - a.final);
  rows.forEach(r => L.push('  - ' + r.n + ' (' + r.rate + '%): Rs ' + Math.round(r.final)));
  L.push('');
  L.push('Sabse behtar: ' + rows[0].n + '. Doosre se Rs ' + Math.round(rows[0].final - (rows[1] ? rows[1].final : rows[0].final)) + ' zyada.');
  L.push('Yaad rakho: 1-2% ka fark chhota lagta hai par saalon me bada ban jata hai - aur jokhim bhi dekhna zaroori hai.');
  return L.join('\n');
});

auto('monthly-interest', 'Monthly interest cost', 'Udhaar, byaaj aur mahine - har mahine kitna byaaj banta hai.', v => {
  const L = ['Monthly interest cost:'];
  let amount = 0, rate = 0, months = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(udhaar|loan|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate|per\s*mahina)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (c) { months = Number(c[2]) || 1; return; }
  });
  if (!amount || !rate) { L.push('  "udhaar | 10000", "byaaj | 2" (mahine ka %) lines do.'); return L.join('\n'); }
  const perMonth = amount * rate / 100;
  L.push('  Udhaar: Rs ' + amount + ' | byaaj: ' + rate + '% per mahina');
  L.push('  Har mahine byaaj: Rs ' + Math.round(perMonth));
  L.push('  ' + months + ' mahine me: Rs ' + Math.round(perMonth * months) + ' (asal alag)');
  L.push('  Saal ka byaaj: Rs ' + Math.round(perMonth * 12) + ' (' + Math.round(rate * 12) + '% saal ka)');
  L.push('');
  L.push('Yaad rakho: mahine ka byaaj sunne me chhota lagta hai - saal me jod kar dekho, tab asli bojh pata chalta hai.');
  return L.join('\n');
});

auto('yearly-growth', 'Year by year growth', 'Paisa, byaaj aur saal - har saal kitna banega.', v => {
  const L = ['Year by year growth:'];
  let amount = 0, rate = 0, years = 0, add = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(saal|years)\s*\|?\s*(\d+)/i);
    if (c) { years = Number(c[2]); return; }
    const d = t.match(/^(saal\s*me|add|aur)\s*\|?\s*([0-9.]+)/i);
    if (d) { add = Number(d[2]); return; }
  });
  if (!amount || !rate || !years) { L.push('  "paisa | 10000", "byaaj | 8", "saal | 5" lines do. "saal me | 5000" (har saal aur jama) bhi.'); return L.join('\n'); }
  let bal = amount;
  for (let y = 1; y <= Math.min(years, 20); y++) {
    bal = bal * (1 + rate / 100) + add;
    L.push('  Saal ' + y + ': Rs ' + Math.round(bal));
  }
  L.push('');
  L.push('Kul jama: Rs ' + (amount + add * years) + ' | ' + years + ' saal baad: Rs ' + Math.round(bal));
  L.push('Yaad rakho: har saal thoda aur jama karne se byaaj bhi badhta hai - ye chhoti aadat sabse badi madad karti hai.');
  return L.join('\n');
});
