/* Zama OS - batch 54: new unique rows #461-#470 (doodh aur pashu ka hisaab) */
auto('milk-income', 'Milk income', 'Kitne litre roz aur rate - mahine ki kamai.', v => {
  const L = ['Milk income:'];
  let litres = 0, rate = 0, days = 30, animals = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(litre|doodh)\s*\|?\s*([0-9.]+)/i);
    if (a) { litres = Number(a[2]); return; }
    const b = t.match(/^(rate|daam|bhav)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (c) { days = Number(c[2]) || 30; return; }
    const d = t.match(/^(pashu|animal|gai|bhains)\s*\|?\s*(\d+)/i);
    if (d) { animals = Number(d[2]) || 1; return; }
  });
  if (!litres || !rate) { L.push('  "litre | 8" (roz) aur "rate | 45" lines do. "pashu | 2" bhi.'); return L.join('\n'); }
  const day = litres * rate;
  L.push('  Roz: ' + litres + ' litre x Rs ' + rate + ' = Rs ' + Math.round(day));
  L.push('  ' + days + ' din me: Rs ' + Math.round(day * days));
  if (animals > 1) L.push('  Ek pashu par: ' + (Math.round(litres / animals * 10) / 10) + ' litre roz');
  L.push('');
  L.push('Yaad rakho: jo doodh ghar me lagta hai use alag likho - warna hisaab me kamai zyada dikhti hai.');
  return L.join('\n');
});

auto('feed-cost', 'Feed cost', 'Chara ki lines - mahine ka kharcha aur sabse bhaari.', v => {
  const L = ['Feed cost:'], rows = [];
  let days = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 30; return; }
    const p = t.split('|').map(s => s.trim());
    const cost = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const per = /din|day/i.test(p[2] || '') ? 'din' : 'mahina';
    if (!p[0] || isNaN(cost)) return;
    rows.push({ n: p[0], c: per === 'din' ? cost * days : cost });
  });
  if (!rows.length) { L.push('  Format: chara | 6000   (mahine ka) ya: doodh | 200 | din'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + Math.round(r.c) + ' (' + Math.round(r.c / tot * 100) + '%)'));
  L.push('');
  L.push(days + ' din ka kul: Rs ' + Math.round(tot) + ' | roz: Rs ' + Math.round(tot / days));
  L.push('Sabse bada kharch: ' + rows[0].n + '. Yahan bachat ka mauka hai.');
  return L.join('\n');
});

auto('milk-cost-per-litre', 'Cost per litre', 'Kharcha aur doodh - ek litre doodh kitne me padta hai.', v => {
  const L = ['Cost per litre:'];
  let cost = 0, litres = 0, rate = 0, days = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(kharcha|cost|kharch)\s*\|?\s*([0-9.]+)/i);
    if (a) { cost = Number(a[2]); return; }
    const b = t.match(/^(litre|doodh)\s*\|?\s*([0-9.]+)/i);
    if (b) { litres = Number(b[2]); return; }
    const c = t.match(/^(rate|bhav|daam)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 30; return; }
  });
  if (!cost || !litres) { L.push('  "kharcha | 6000" (mahine ka) aur "litre | 8" (roz) lines do.'); return L.join('\n'); }
  const monthLitres = litres * days;
  const perLitre = cost / monthLitres;
  L.push('  Kharcha: Rs ' + cost + ' | doodh: ' + litres + ' litre roz = ' + monthLitres + ' litre mahine');
  L.push('  Ek litre ki lagat: Rs ' + (Math.round(perLitre * 100) / 100));
  if (rate) {
    L.push('  Bikri ka rate: Rs ' + rate + ' -> munafa Rs ' + (Math.round((rate - perLitre) * 100) / 100) + ' per litre');
    L.push('  Mahine ka munafa: Rs ' + Math.round((rate - perLitre) * monthLitres));
  }
  L.push('');
  L.push('Yaad rakho: pashu ka apna kharcha (dawai, chara) bhool mat jao - warna lagat kam dikhti hai.');
  return L.join('\n');
});

auto('feed-days', 'Feed stock days', 'Chara kitna bacha aur roz kitna lagta hai - kab lena hai.', v => {
  const L = ['Feed stock days:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const left = Number(p[1].replace(/[^0-9.]/g, ''));
    const per = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(left) || !per) return;
    rows.push({ n: p[0], l: left, p: per, d: left / per });
  });
  if (!rows.length) { L.push('  Format: chara | 80 | 6   (kitna bacha kg | roz kg)'); return L.join('\n'); }
  rows.sort((a, b) => a.d - b.d);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.l + ' bacha, roz ' + r.p + ' -> ' + Math.floor(r.d) + ' din'));
  L.push('');
  L.push('Sabse pehle khatam: ' + rows[0].n + ' (' + Math.floor(rows[0].d) + ' din). Wahi pehle lena hai.');
  return L.join('\n');
});

auto('milk-log', 'Milk log', 'Din | litre lines - hafte ka total aur average.', v => {
  const L = ['Milk log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q)) return;
    rows.push({ n: p[0], q });
  });
  if (!rows.length) { L.push('  Format: Somvar | 8.5'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.q, 0), avg = tot / rows.length;
  const sorted = rows.slice().sort((a, b) => b.q - a.q);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' litre'));
  L.push('');
  L.push('Kul: ' + (Math.round(tot * 10) / 10) + ' litre | roz average: ' + (Math.round(avg * 10) / 10));
  L.push('Sabse zyada: ' + sorted[0].n + ' (' + sorted[0].q + ') | sabse kam: ' + sorted[sorted.length - 1].n + ' (' + sorted[sorted.length - 1].q + ')');
  L.push('Yaad rakho: doodh kam hone par pashu ka chara aur paani pehle dekho - dawai aakhri rasta hai.');
  return L.join('\n');
});

auto('animal-expense', 'Animal expenses', 'Kharch ki lines - mahine ka total aur per pashu.', v => {
  const L = ['Animal expenses:'], rows = [];
  let animals = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(pashu|animal|gai|bhains)\s*\|?\s*(\d+)/i);
    if (a) { animals = Number(a[2]) || 1; return; }
    const p = t.split('|').map(s => s.trim());
    const cost = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost)) return;
    rows.push({ n: p[0], c: cost });
  });
  if (!rows.length) { L.push('  Format: chara | 6000   (aur "pashu | 2")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Mahine ka kul: Rs ' + tot + ' | per pashu: Rs ' + Math.round(tot / animals));
  L.push('Sabse bada: ' + rows[0].n + '. Yaad rakho: dawai ka kharcha saal me kam hota hai par ek baar aane par bhaari padta hai.');
  return L.join('\n');
});

auto('profit-per-animal', 'Profit per animal', 'Kamai aur kharch - ek pashu se kitna bachta hai.', v => {
  const L = ['Profit per animal:'];
  let animals = 1, litres = 0, rate = 0, feed = 0, other = 0, days = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(pashu|animal|gai|bhains)\s*\|?\s*(\d+)/i);
    if (a) { animals = Number(a[2]) || 1; return; }
    const b = t.match(/^(litre|doodh)\s*\|?\s*([0-9.]+)/i);
    if (b) { litres = Number(b[2]); return; }
    const c = t.match(/^(rate|bhav|daam)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
    const d = t.match(/^(chara|feed)\s*\|?\s*([0-9.]+)/i);
    if (d) { feed = Number(d[2]); return; }
    const e = t.match(/^(baaki|other|dawai)\s*\|?\s*([0-9.]+)/i);
    if (e) { other = Number(e[2]); return; }
    const f = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (f) { days = Number(f[2]) || 30; return; }
  });
  if (!litres || !rate) { L.push('  "litre | 8", "rate | 45", "chara | 6000" lines do. "pashu | 2" bhi.'); return L.join('\n'); }
  const income = litres * rate * days;
  const cost = feed + other;
  const profit = income - cost;
  L.push('  Doodh: ' + litres + ' litre x Rs ' + rate + ' x ' + days + ' din = Rs ' + Math.round(income));
  L.push('  Kharcha: chara Rs ' + feed + ' + baaki Rs ' + other + ' = Rs ' + Math.round(cost));
  L.push('  Munafa: Rs ' + Math.round(profit) + ' | per pashu: Rs ' + Math.round(profit / animals));
  L.push('');
  L.push(profit > 0 ? 'Munafa hai. Yaad rakho: pashu ki sehat par kharch kam mat karo - ek bimari mahine ka munafa kha jati hai.' : 'Nuksan ho raha hai - chara ka kharcha ya doodh ka rate dobara dekho.');
  return L.join('\n');
});

auto('water-cattle', 'Water for animals', 'Kitne pashu aur garmi - roz kitna paani.', v => {
  const L = ['Water for animals:'];
  let animals = 0, litres = 40, hot = false;
  const raw = lines(v).join(' ').toLowerCase();
  const a = raw.match(/(\d+)\s*(pashu|animal|gai|bhains)/);
  if (a) animals = Number(a[1]);
  if (/garmi|summer/.test(raw)) hot = true;
  if (!animals) { L.push('  "2 pashu" likho, aur garmi ho to "garmi" bhi.'); return L.join('\n'); }
  const per = litres * (hot ? 1.4 : 1);
  L.push('  Pashu: ' + animals + ' | ek pashu roz: ' + Math.round(per) + ' litre' + (hot ? ' (garmi me zyada)' : ''));
  L.push('  Roz kul: ' + Math.round(per * animals) + ' litre');
  L.push('  Mahine me: ' + Math.round(per * animals * 30 / 100) / 10 + ' hazaar litre');
  L.push('');
  L.push('Yaad rakho: paani saaf rakho aur din me 2-3 baar do - gande bartan se pashu beemar hota hai.');
  return L.join('\n');
});

auto('shed-space', 'Shed space', 'Pashu aur ek ka naap - kitni jagah chahiye.', v => {
  const L = ['Shed space:'];
  let animals = 0, per = 40, rowsWide = 10;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(pashu|animal|gai|bhains)\s*\|?\s*(\d+)/i);
    if (a) { animals = Number(a[2]); return; }
    const b = t.match(/^(per\s*pashu|ek\s*ka|space)\s*\|?\s*([0-9.]+)/i);
    if (b) { per = Number(b[2]) || 40; return; }
    const c = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (c) { rowsWide = Number(c[2]) || 10; return; }
  });
  if (!animals) { L.push('  "pashu | 3" likho. "per pashu | 40" (sq ft) aur "chaudi | 10" (feet) bhi.'); return L.join('\n'); }
  const total = animals * per;
  L.push('  Pashu: ' + animals + ' x ' + per + ' sq ft = ' + total + ' sq ft');
  L.push('  ' + rowsWide + ' feet chaudi jagah me lambai: ' + (Math.round(total / rowsWide * 10) / 10) + ' feet');
  L.push('  Chara rakhne ki jagah: ' + Math.round(total * 0.3) + ' sq ft alag');
  L.push('');
  L.push('Yaad rakho: hawa aane-dhaan aane ka rasta rakho - bandh shed me pashu jaldi beemar hota hai.');
  return L.join('\n');
});

auto('chara-mix', 'Feed mix', 'Hara aur sookha chara - roz ka mix.', v => {
  const L = ['Feed mix:'];
  let animals = 1, green = 25, dry = 5;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(pashu|animal)\s*\|?\s*(\d+)/i);
    if (a) { animals = Number(a[2]) || 1; return; }
    const g = t.match(/^(hara|green)\s*\|?\s*([0-9.]+)/i);
    if (g) { green = Number(g[2]); return; }
    const d = t.match(/^(sookha|dry)\s*\|?\s*([0-9.]+)/i);
    if (d) { dry = Number(d[2]); return; }
  });
  const gDay = green * animals, dDay = dry * animals;
  L.push('  Pashu: ' + animals + ' | hara: ' + green + ' kg | sookha: ' + dry + ' kg (per pashu roz)');
  L.push('  Roz: hara ' + gDay + ' kg + sookha ' + dDay + ' kg = ' + (gDay + dDay) + ' kg');
  L.push('  Mahine me: hara ' + gDay * 30 + ' kg | sookha ' + dDay * 30 + ' kg');
  L.push('  Khaliya (40 kg sookha): ' + Math.ceil(dDay * 30 / 40) + ' mahine me');
  L.push('');
  L.push('Yaad rakho: hara chara dheere-dheere badhao - ek dam zyada dene se pashu ka pet kharab hota hai.');
  return L.join('\n');
});
