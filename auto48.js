/* Zama OS - batch 48: new unique rows #401-#410 (kheti ka hisaab) */
auto('seed-rate', 'Seed rate', 'Kitne acre aur beej ki dar - kitna beej chahiye, kitne ka.', v => {
  const L = ['Seed rate:'];
  let acres = 0, perAcre = 0, price = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(acre|zameen|rakba)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]); return; }
    const p = t.match(/^(beej|seed)\s*\|?\s*([0-9.]+)/i);
    if (p) { perAcre = Number(p[2]); return; }
    const r = t.match(/^(daam|rate|price)\s*\|?\s*([0-9.]+)/i);
    if (r) { price = Number(r[2]); return; }
  });
  if (!acres || !perAcre) { L.push('  "acre | 2", "beej | 8" (kg per acre) lines do. "daam | 60" (per kg) bhi.'); return L.join('\n'); }
  const need = acres * perAcre;
  L.push('  Zameen: ' + acres + ' acre | beej: ' + perAcre + ' kg/acre');
  L.push('  Beej chahiye: ' + need + ' kg');
  L.push('  Bori (50 kg): ' + (Math.round(need / 50 * 10) / 10));
  if (price) L.push('  Kharcha: Rs ' + Math.round(need * price));
  L.push('');
  L.push('Yaad rakho: 5% extra beej rakho - kuch jagah dobara bona pad sakta hai.');
  return L.join('\n');
});

auto('urea-bags', 'Fertiliser bags', 'Acre aur dose - kitni bori khad chahiye.', v => {
  const L = ['Fertiliser bags:'];
  let acres = 0, dose = 0, bag = 45, price = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]); return; }
    const d = t.match(/^(dose|khad|per\s*acre)\s*\|?\s*([0-9.]+)/i);
    if (d) { dose = Number(d[2]); return; }
    const b = t.match(/^(bori|bag)\s*\|?\s*([0-9.]+)/i);
    if (b) { bag = Number(b[2]) || 45; return; }
    const p = t.match(/^(daam|rate|price)\s*\|?\s*([0-9.]+)/i);
    if (p) { price = Number(p[2]); return; }
  });
  if (!acres || !dose) { L.push('  "acre | 2", "dose | 50" (kg per acre) lines do.'); return L.join('\n'); }
  const need = acres * dose;
  L.push('  Zameen: ' + acres + ' acre | dose: ' + dose + ' kg/acre');
  L.push('  Kul khad: ' + need + ' kg');
  L.push('  Bori (' + bag + ' kg): ' + Math.ceil(need / bag));
  if (price) L.push('  Kharcha: Rs ' + Math.round(Math.ceil(need / bag) * price));
  L.push('');
  L.push('Yaad rakho: khad do baar me do - poori ek baar me dena faydemand nahi hota.');
  return L.join('\n');
});

auto('irrigation-plan', 'Irrigation plan', 'Fasal ke din aur paani ka gap - kitni baar paani dena hai.', v => {
  const L = ['Irrigation plan:'];
  let days = 0, gap = 0, first = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days|fasal)\s*\|?\s*([0-9]+)/i);
    if (d) { days = Number(d[2]); return; }
    const g = t.match(/^(gap|paani|interval)\s*\|?\s*([0-9]+)/i);
    if (g) { gap = Number(g[2]); return; }
    const f = t.match(/^(pehla|first)\s*\|?\s*([0-9]+)/i);
    if (f) { first = Number(f[2]); return; }
  });
  if (!days || !gap) { L.push('  "din | 120" (fasal ke din) aur "gap | 12" (kitne din me paani) do.'); return L.join('\n'); }
  const start = first || gap;
  let count = 0;
  L.push('  Fasal: ' + days + ' din | paani ka gap: ' + gap + ' din');
  for (let d = start; d <= days; d += gap) { count++; if (count <= 12) L.push('  Baar ' + count + ': din ' + d); }
  L.push('  Kul: ' + count + ' baar paani');
  L.push('');
  L.push('Yaad rakho: barish ho jaye to gap badha do - paani dena bhi kharcha hai, aur zyada paani se jad sad jati hai.');
  return L.join('\n');
});

auto('yield-estimate', 'Yield estimate', 'Acre aur paidawar - kitna anaj, kitna paisa.', v => {
  const L = ['Yield estimate:'];
  let acres = 0, perAcre = 0, price = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]); return; }
    const p = t.match(/^(paidawar|yield|per\s*acre)\s*\|?\s*([0-9.]+)/i);
    if (p) { perAcre = Number(p[2]); return; }
    const r = t.match(/^(daam|rate|price)\s*\|?\s*([0-9.]+)/i);
    if (r) { price = Number(r[2]); return; }
  });
  if (!acres || !perAcre) { L.push('  "acre | 2", "paidawar | 18" (quintal per acre) lines do.'); return L.join('\n'); }
  const tot = acres * perAcre;
  L.push('  Zameen: ' + acres + ' acre | paidawar: ' + perAcre + ' quintal/acre');
  L.push('  Kul: ' + (Math.round(tot * 10) / 10) + ' quintal (' + Math.round(tot * 100) + ' kg)');
  if (price) {
    L.push('  Rate Rs ' + price + '/quintal -> Rs ' + Math.round(tot * price));
    L.push('  Ghar ke liye 2 quintal nikaal lo to: Rs ' + Math.round(Math.max(0, tot - 2) * price));
  }
  L.push('');
  L.push('Yaad rakho: bori ka vajan khud tolo - mandi me vajan par hi sabse zyada jhagda hota hai.');
  return L.join('\n');
});

auto('crop-cost', 'Crop cost', 'Kharch ki lines aur acre - per acre lagat aur breakeven rate.', v => {
  const L = ['Crop cost:'], rows = [];
  let acres = 1, yieldQ = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]) || 1; return; }
    const y = t.match(/^(paidawar|yield)\s*\|?\s*([0-9.]+)/i);
    if (y) { yieldQ = Number(y[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: beej | 1200   (aur "acre | 2", "paidawar | 18")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Kul kharcha: Rs ' + tot + ' | per acre: Rs ' + Math.round(tot / acres));
  if (yieldQ) L.push('  Breakeven rate: Rs ' + Math.round(tot / (yieldQ * acres)) + ' per quintal (isse kam bika to nuksan)');
  L.push('Sabse bada kharch: ' + rows[0].n + '. Yahan bachat dekho.');
  return L.join('\n');
});

auto('mandi-compare', 'Mandi compare', 'Mandi | rate | doori | kharcha lines - kahan bechna faydemand.', v => {
  const L = ['Mandi compare:'], rows = [];
  let quintal = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const q = t.match(/^(quintal|kitna)\s*\|?\s*([0-9.]+)/i);
    if (q) { quintal = Number(q[2]) || 1; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const rate = Number(p[1].replace(/[^0-9.]/g, ''));
    const cost = Number((p[3] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(rate)) return;
    rows.push({ n: p[0], rate, km: p[2] || '-', cost: isNaN(cost) ? 0 : cost, net: rate * quintal - (isNaN(cost) ? 0 : cost) });
  });
  if (!rows.length) { L.push('  Format: Akbarpur | 2100 | 12 km | 400   (rate | doori | aane-jaane ka kharcha)'); return L.join('\n'); }
  rows.sort((a, b) => b.net - a.net);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.rate + '/quintal, ' + r.km + ', kharcha Rs ' + r.cost + ' -> net Rs ' + Math.round(r.net)));
  L.push('');
  L.push(quintal + ' quintal par sabse faydemand: ' + rows[0].n + ' (net Rs ' + Math.round(rows[0].net) + ').');
  L.push('Yaad rakho: door mandi ka zyada rate aane-jaane ke kharch se kam pad sakta hai - hisaab karke jao.');
  return L.join('\n');
});

auto('spray-mix', 'Spray mix', 'Tank kitne litre aur dose - kitna dawai daalna hai, kitne tank.', v => {
  const L = ['Spray mix:'];
  let tank = 0, dose = 0, area = 0, perAcre = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const tk = t.match(/^(tank|pichkari)\s*\|?\s*([0-9.]+)/i);
    if (tk) { tank = Number(tk[2]); return; }
    const d = t.match(/^(dose|dawai)\s*\|?\s*([0-9.]+)/i);
    if (d) { dose = Number(d[2]); return; }
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const pa = t.match(/^(per\s*acre|tank\s*per\s*acre)\s*\|?\s*([0-9.]+)/i);
    if (pa) { perAcre = Number(pa[2]); return; }
  });
  if (!tank || !dose) { L.push('  "tank | 15" (litre), "dose | 2" (ml per litre) lines do.'); return L.join('\n'); }
  const ml = tank * dose;
  L.push('  Tank: ' + tank + ' litre | dose: ' + dose + ' ml per litre');
  L.push('  Ek tank me dawai: ' + (Math.round(ml * 10) / 10) + ' ml');
  if (area && perAcre) {
    const tanks = Math.ceil(area * perAcre);
    L.push('  ' + area + ' acre ke liye ' + tanks + ' tank | kul dawai: ' + (Math.round(tanks * ml / 100) / 10) + ' litre');
  }
  L.push('');
  L.push('Yaad rakho: dawai napne ke liye naapne wala cup rakho - andaze se dawai zyada dalne se fasal jal sakti hai.');
  return L.join('\n');
});

auto('plot-area', 'Plot area', 'Lambi aur chaudi (feet me) - kitna area, acre me kitna.', v => {
  const L = ['Plot area:'];
  let len = 0, wid = 0, sides = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(kitni\s*jagah|plots|sides)\s*\|?\s*(\d+)/i);
    if (c) { sides = Number(c[2]); return; }
  });
  if (!len || !wid) { L.push('  "lambi | 60" aur "chaudi | 40" (feet me) likho.'); return L.join('\n'); }
  const sqft = len * wid, sqm = sqft * 0.0929;
  const plots = sides || 1;
  L.push('  ' + len + ' x ' + wid + ' feet = ' + sqft + ' sq feet');
  L.push('  Sq metre: ' + (Math.round(sqm * 10) / 10) + ' | acre: ' + (Math.round(sqft / 43560 * 1000) / 1000));
  if (plots > 1) L.push('  ' + plots + ' barabar hisse: har hissa ' + Math.round(sqft / plots) + ' sq feet');
  L.push('');
  L.push('Yaad rakho: gaon me bigha ka naap jagah-jagah alag hota hai - kharid-bikri me patwari se likha naap hi maano.');
  return L.join('\n');
});

auto('sowing-window', 'Sowing to harvest', 'Bone ki tareekh aur fasal ke din - katai kab.', v => {
  const L = ['Sowing to harvest:'];
  let days = 0, date = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days|fasal)\s*\|?\s*([0-9]+)/i);
    if (d) { days = Number(d[2]); return; }
    const m = t.match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);
    if (m) { date = m[0]; return; }
  });
  if (!days || !date) { L.push('  "din | 120" aur bone ki tareekh likho, jaise: 15/11/2026'); return L.join('\n'); }
  const parts = date.split(/[\/.-]/).map(Number);
  let d = parts[0], mo = parts[1] - 1;
  let y = parts[2] ? (parts[2] < 100 ? 2000 + parts[2] : parts[2]) : new Date().getFullYear();
  const start = new Date(y, mo, d);
  const end = new Date(start.getTime() + days * 86400000);
  const mid = new Date(start.getTime() + Math.round(days / 2) * 86400000);
  const fmt = x => x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear();
  L.push('  Bona: ' + fmt(start) + ' | fasal: ' + days + ' din');
  L.push('  Katai lagbhag: ' + fmt(end));
  L.push('  Beech ka paani/khad ka waqt: ' + fmt(mid) + ' ke aas-paas');
  L.push('');
  L.push('Yaad rakho: mausam ke hisaab se 7-10 din aage-peeche ho sakta hai - fasal dekh kar faisla karo, sirf tareekh par nahi.');
  return L.join('\n');
});

auto('labour-cost', 'Labour cost', 'Kitne mazdoor, din ka kiraya, kitne din - total aur per acre.', v => {
  const L = ['Labour cost:'];
  let workers = 0, wage = 0, days = 0, acres = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const w = t.match(/^(mazdoor|labour|log)\s*\|?\s*(\d+)/i);
    if (w) { workers = Number(w[2]); return; }
    const g = t.match(/^(kiraya|wage|din\s*ka)\s*\|?\s*([0-9.]+)/i);
    if (g) { wage = Number(g[2]); return; }
    const d = t.match(/^(din|days)\s*\|?\s*([0-9.]+)/i);
    if (d) { days = Number(d[2]); return; }
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]); return; }
  });
  if (!workers || !wage || !days) { L.push('  "mazdoor | 6", "kiraya | 400", "din | 2" lines do.'); return L.join('\n'); }
  const tot = workers * wage * days;
  L.push('  ' + workers + ' mazdoor x Rs ' + wage + ' x ' + days + ' din');
  L.push('  Total: Rs ' + tot);
  if (acres) L.push('  Per acre: Rs ' + Math.round(tot / acres));
  L.push('  Ek mazdoor ka hissa: Rs ' + Math.round(tot / workers));
  L.push('');
  L.push('Yaad rakho: kaam ke baad turant paisa do aur khana-paani ka intezaam rakho - agali baar wahi log aate hain.');
  return L.join('\n');
});
