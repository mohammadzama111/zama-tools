/* Zama OS - batch 43: new unique rows #351-#360 (ghar ka hisaab) */
auto('power-bill', 'Bijli bill by slab', 'Kitne unit lage - slab ke hisaab se bill.', v => {
  const L = ['Bijli bill by slab:'], units = [];
  let used = 0, fixed = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const u = t.match(/^(unit|units|lage)\s*\|?\s*([0-9.]+)/i);
    if (u) { used = Number(u[2]); return; }
    const f = t.match(/^(fixed|meter|rent)\s*\|?\s*([0-9.]+)/i);
    if (f) { fixed = Number(f[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const a = Number((p[0] || '').replace(/[^0-9.]/g, ''));
    const b = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!isNaN(a) && !isNaN(b) && b) units.push({ up: a, rate: b });
  });
  if (!used) { L.push('  "unit | 120" do, aur slab lines: 100 | 3.5'); return L.join('\n'); }
  if (!units.length) units = [{ up: 100, rate: 3.5 }, { up: 300, rate: 5 }, { up: 99999, rate: 6.5 }];
  units.sort((a, b) => a.up - b.up);
  let left = used, prev = 0, tot = 0;
  L.push('  Unit: ' + used);
  units.forEach(s => {
    if (left <= 0) return;
    const band = Math.min(left, s.up - prev);
    if (band <= 0) return;
    const cost = band * s.rate;
    tot += cost;
    L.push('  ' + band + ' unit x Rs ' + s.rate + ' = Rs ' + Math.round(cost));
    left -= band;
    prev = s.up;
  });
  if (left > 0) { const c = left * units[units.length - 1].rate; tot += c; L.push('  ' + left + ' unit x Rs ' + units[units.length - 1].rate + ' = Rs ' + Math.round(c)); }
  L.push('');
  L.push('Total: Rs ' + Math.round(tot + fixed) + (fixed ? ' (fixed Rs ' + fixed + ' ke saath)' : ''));
  L.push('Yaad rakho: har extra unit mehnga padta hai - pankha chalne se pehle light band karo.');
  return L.join('\n');
});

auto('appliance-cost', 'Appliance running cost', 'Kitna watt, roz kitne ghante - mahine ka unit aur paisa.', v => {
  const L = ['Appliance running cost:'], rows = [];
  let rate = 7, days = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const r = t.match(/^(rate|unit\s*ka)\s*\|?\s*([0-9.]+)/i);
    if (r) { rate = Number(r[2]) || 7; return; }
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 30; return; }
    const p = t.split('|').map(s => s.trim());
    const w = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const h = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(w) || isNaN(h)) return;
    rows.push({ n: p[0], w, h });
  });
  if (!rows.length) { L.push('  Format: pankha | 75 | 8   (watt | ghante roz)'); return L.join('\n'); }
  let tu = 0, tc = 0;
  rows.forEach(r => {
    const u = r.w * r.h * days / 1000;
    tu += u; tc += u * rate;
    L.push('  - ' + r.n + ': ' + r.w + 'W x ' + r.h + ' ghanta = ' + (Math.round(u * 10) / 10) + ' unit = Rs ' + Math.round(u * rate));
  });
  L.push('');
  L.push('Mahine ke ' + days + ' din me: ' + (Math.round(tu * 10) / 10) + ' unit | Rs ' + Math.round(tc));
  L.push('Sabse bhaari: ' + rows.sort((a, b) => (b.w * b.h) - (a.w * a.h))[0].n + '. Iska ghanta kam karo to sabse jyada bachega.');
  return L.join('\n');
});

auto('inverter-backup', 'Inverter backup', 'Battery Ah, volt aur load watt - kitni der chalega.', v => {
  const L = ['Inverter backup:'];
  let ah = 0, volt = 12, load = 0, eff = 0.8;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(battery|ah)\s*\|?\s*([0-9.]+)/i);
    if (a) { ah = Number(a[2]); return; }
    const vv = t.match(/^(volt|v)\s*\|?\s*([0-9.]+)/i);
    if (vv) { volt = Number(vv[2]) || 12; return; }
    const lo = t.match(/^(load|bhara|watt)\s*\|?\s*([0-9.]+)/i);
    if (lo) { load = Number(lo[2]); return; }
  });
  if (!ah || !load) { L.push('  "battery | 100" (Ah), "volt | 12", "load | 200" (watt) lines do.'); return L.join('\n'); }
  const wh = ah * volt * eff;
  const hours = wh / load;
  L.push('  Battery: ' + ah + 'Ah x ' + volt + 'V = ' + Math.round(wh) + 'Wh (80% asli)');
  L.push('  Load: ' + load + 'W');
  L.push('  Chalega: ' + (Math.round(hours * 10) / 10) + ' ghanta');
  L.push('  Kam load par: 100W -> ' + (Math.round(wh / 100 * 10) / 10) + ' ghanta | 300W -> ' + (Math.round(wh / 300 * 10) / 10) + ' ghanta');
  L.push('');
  L.push('Yaad rakho: bijli jaate hi pankha aur light rakho, fridge aur press baad me - warna battery jaldi khatam hoti hai.');
  return L.join('\n');
});

auto('gas-days', 'Gas cylinder days', 'Cylinder kab aaya aur kitna laga - kitne din aur chalega.', v => {
  const L = ['Gas cylinder days:'];
  let days = 0, used = 0, cost = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    const u = t.match(/^(laga|used|kharch)\s*\|?\s*([0-9.]+)/i);
    if (u) { used = Number(u[2]); return; }
    const c = t.match(/^(daam|cost|price)\s*\|?\s*([0-9.]+)/i);
    if (c) { cost = Number(c[2]); return; }
  });
  if (!days || !used) { L.push('  "din | 18" (kitne din pehle aaya) aur "laga | 40" (% khatam) do.'); return L.join('\n'); }
  const perDay = used / days;
  const leftPct = 100 - used;
  const more = leftPct / perDay;
  L.push('  ' + days + ' din me ' + used + '% gaya (roz ' + (Math.round(perDay * 100) / 100) + '%)');
  L.push('  Bacha: ' + Math.round(leftPct) + '% | chalega: ' + Math.round(more) + ' din aur');
  if (cost) L.push('  Roz ka kharcha: Rs ' + (Math.round(cost / (days + more) * 100) / 100));
  L.push('');
  L.push(more < 7 ? 'Ek hafte se kam - booking kar do.' : 'Theek hai. Yaad rakho: dheemi aanch aur dhak kar pakane se gas bachta hai.');
  return L.join('\n');
});

auto('ration-days', 'Ration days', 'Kitna bacha aur roz kitna lagta hai - kitne din chalega.', v => {
  const L = ['Ration days:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const left = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const per = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(left) || isNaN(per) || !per) return;
    rows.push({ n: p[0], left, per, days: left / per });
  });
  if (!rows.length) { L.push('  Format: chawal | 8 | 0.5   (8 kg bacha, roz 0.5 kg)'); return L.join('\n'); }
  rows.sort((a, b) => a.days - b.days);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.left + ' bacha, roz ' + r.per + ' -> ' + Math.floor(r.days) + ' din'));
  L.push('');
  L.push('Sabse pehle khatam: ' + rows[0].n + ' (' + Math.floor(rows[0].days) + ' din). Wahi list me pehle likho.');
  return L.join('\n');
});

auto('water-tank', 'Water tank days', 'Tank kitne litre, kitne log, roz kitna - kitne din chalega.', v => {
  const L = ['Water tank days:'];
  let litres = 0, people = 0, perPerson = 40;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const li = t.match(/^(tank|litre|capacity)\s*\|?\s*([0-9.]+)/i);
    if (li) { litres = Number(li[2]); return; }
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]); return; }
    const pp = t.match(/^(per\s*log|roz\s*per)\s*\|?\s*([0-9.]+)/i);
    if (pp) { perPerson = Number(pp[2]) || 40; return; }
  });
  if (!litres || !people) { L.push('  "tank | 1000" (litre) aur "log | 6" do. "per log | 40" bhi likh sakte ho.'); return L.join('\n'); }
  const daily = people * perPerson;
  const days = litres / daily;
  L.push('  Tank: ' + litres + ' litre | log: ' + people + ' | roz: ' + daily + ' litre');
  L.push('  Chalega: ' + (Math.round(days * 10) / 10) + ' din');
  L.push('  Ek hafte me chahiye: ' + daily * 7 + ' litre');
  L.push('');
  L.push(days < 2 ? 'Do din se kam - tank bharwa lo. Nahane ka paani kam karo.' : 'Theek hai. Yaad rakho: nal band karna aur bucket se nahana sabse zyada paani bachata hai.');
  return L.join('\n');
});

auto('repair-log', 'Repair log', 'Cheez | kitne din pehle toota | kharcha - kya pehle theek karana hai.', v => {
  const L = ['Repair log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const days = Number(p[1].replace(/[^0-9]/g, ''));
    const cost = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ n: p[0], d: days, c: isNaN(cost) ? 0 : cost });
  });
  if (!rows.length) { L.push('  Format: pankha | 12 | 0   (kitne din se kharab, kharcha)'); return L.join('\n'); }
  rows.sort((a, b) => b.d - a.d);
  L.push('  Sabse purana kharab:');
  rows.slice(0, 5).forEach(r => L.push('    - ' + r.n + ': ' + r.d + ' din se' + (r.c ? ' (Rs ' + r.c + ' laga)' : '')));
  const tot = rows.reduce((a, b) => a + b.c, 0);
  const old = rows.filter(r => r.d >= 30);
  L.push('');
  L.push('Kul kharcha: Rs ' + tot + (old.length ? ' | ' + old.length + ' cheez 1 mahine se kharab - naya lena behtar ho sakta hai' : ''));
  L.push('Yaad rakho: chhoti kharabi ko chhodo to badi ban jati hai - 1 mahine se zyada mat chhodo.');
  return L.join('\n');
});

auto('cleaning-rotation', 'Cleaning rotation', 'Kaam aur log - kis hafte kaun karega.', v => {
  const L = ['Cleaning rotation:'];
  const tasks = [], people = [];
  let weeks = 4;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const w = t.match(/^(hafte|weeks)\s*\|?\s*(\d+)/i);
    if (w) { weeks = Number(w[2]) || 4; return; }
    if (/^(log|naam|people)\s*\|/i.test(t)) { t.split('|').slice(1).forEach(x => { if (x.trim()) people.push(x.trim()); }); return; }
    tasks.push(t);
  });
  if (!tasks.length) { L.push('  Kaam ki lines likho (jhadu, bartan, safai) aur "log | Ali | Raza" bhi.'); return L.join('\n'); }
  if (!people.length) people.push('Aap');
  L.push('  Kaam: ' + tasks.length + ' | log: ' + people.length + ' | hafte: ' + weeks);
  for (let w = 0; w < weeks; w++) {
    L.push('  Hafte ' + (w + 1) + ':');
    tasks.forEach((t, i) => L.push('    - ' + t + ': ' + people[(i + w) % people.length]));
  }
  L.push('');
  L.push('Yaad rakho: badal-badal kar kaam karne se kisi ko lagta nahi ki sab unhi par hai.');
  return L.join('\n');
});

auto('bill-due', 'Bill due reminder', 'Bill | kitne din baaki lines - kaunsa bill pehle bharna hai.', v => {
  const L = ['Bill due reminder:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const days = Number(p[1].replace(/[^0-9.-]/g, ''));
    const amt = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ n: p[0], d: days, a: isNaN(amt) ? 0 : amt });
  });
  if (!rows.length) { L.push('  Format: bijli | 5 | 640   (kitne din baaki, amount)'); return L.join('\n'); }
  rows.sort((a, b) => a.d - b.d);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + (r.d < 0 ? Math.abs(r.d) + ' din late' : r.d + ' din baaki') + (r.a ? ' | Rs ' + r.a : '')));
  const tot = rows.reduce((a, b) => a + b.a, 0);
  const late = rows.filter(r => r.d < 0);
  L.push('');
  L.push('Total: Rs ' + tot + (late.length ? ' | ' + late.length + ' bill late - late fee lag sakti hai' : ''));
  L.push('Yaad rakho: late fee aur connection katne ka khatra hai - jo sabse pehle due hai wahi pehle bharo.');
  return L.join('\n');
});

auto('pump-time', 'Pump fill time', 'Tank kitne litre aur pump kitna deta hai - kitne minute chalana hai.', v => {
  const L = ['Pump fill time:'];
  let litres = 0, rate = 0, watt = 0, unitRate = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const li = t.match(/^(tank|litre)\s*\|?\s*([0-9.]+)/i);
    if (li) { litres = Number(li[2]); return; }
    const r = t.match(/^(pump|rate|per\s*minute)\s*\|?\s*([0-9.]+)/i);
    if (r) { rate = Number(r[2]); return; }
    const w = t.match(/^(watt|motor)\s*\|?\s*([0-9.]+)/i);
    if (w) { watt = Number(w[2]); return; }
    const u = t.match(/^(unit|bijli)\s*\|?\s*([0-9.]+)/i);
    if (u) { unitRate = Number(u[2]); return; }
  });
  if (!litres || !rate) { L.push('  "tank | 1000" (litre) aur "pump | 40" (litre per minute) do.'); return L.join('\n'); }
  const mins = litres / rate;
  L.push('  Tank: ' + litres + ' litre | pump: ' + rate + ' litre/minute');
  L.push('  Chalana hai: ' + Math.ceil(mins) + ' minute');
  if (watt) {
    const units = watt * (mins / 60) / 1000;
    L.push('  Bijli: ' + (Math.round(units * 100) / 100) + ' unit' + (unitRate ? ' = Rs ' + (Math.round(units * unitRate * 100) / 100) : ''));
  }
  L.push('');
  L.push('Yaad rakho: pump chalte waqt koi nal khula na ho - warna paani aur bijli dono barbaad.');
  return L.join('\n');
});
