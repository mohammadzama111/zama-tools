/* Zama OS - batch 42: new unique rows #341-#350 (safar ka plan) */
auto('trip-budget', 'Trip budget', 'Safar ke kharch ki lines - total aur per din.', v => {
  const L = ['Trip budget:'], rows = [];
  let days = 0, people = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]) || 1; return; }
    const r = t.split('|').map(s => s.trim());
    const n = Number((r[1] || '').replace(/[^0-9.]/g, ''));
    if (!r[0] || isNaN(n)) return;
    rows.push({ n: r[0], c: n });
  });
  if (!rows.length) { L.push('  Format: bus | 400   (aur "din | 3", "log | 2")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Total: Rs ' + tot);
  if (days) L.push('Per din: Rs ' + Math.round(tot / days) + ' | per aadmi: Rs ' + Math.round(tot / people));
  L.push('Sabse bada: ' + rows[0].n + ' (Rs ' + rows[0].c + '). Isi par pehle socho.');
  return L.join('\n');
});

auto('packing-list', 'Packing list', 'Kitne din ka safar aur mausam - kya le jana hai.', v => {
  const L = ['Packing list:'];
  let days = 2;
  let weather = 'aam';
  const raw = lines(v).join(' ').toLowerCase();
  const dm = raw.match(/(\d+)\s*(din|days)/);
  if (dm) days = Number(dm[1]) || 2;
  if (/barish|rain|monsoon/.test(raw)) weather = 'barish';
  else if (/garmi|garm|summer|heat/.test(raw)) weather = 'garmi';
  else if (/sardi|thand|winter|cold/.test(raw)) weather = 'sardi';
  const base = ['Kapde ' + Math.min(4, days) + ' jodi', 'Brush, sabun, towel', 'Paani ki bottle', 'Mobile charger aur power bank', 'Paisa (thoda cash alag jeb me)', 'Zaroori dawai', 'ID card ki copy', 'Kitab ya kaam'];
  const extra = weather === 'barish' ? ['Chhata ya raincoat', 'Jute me jane wali chappal', 'Mobile ke liye plastic bag'] : weather === 'garmi' ? ['Topi ya gamcha', 'Namak-chini ka ghol', 'Halke kapde'] : weather === 'sardi' ? ['Jacket ya shawl', 'Mota moza', 'Kambal'] : ['Ek halka shawl - raat me kaam aata hai'];
  L.push('  ' + days + ' din ka safar | mausam: ' + weather);
  base.concat(extra).forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  L.push('');
  L.push('Jaane se pehle: charger, paisa, ID - teen cheez check karo. Wapas aate waqt bhi.');
  return L.join('\n');
});

auto('trip-days', 'Trip day plan', 'Kitne din, kitni jagah - har din kitni jagah, kitna aaram.', v => {
  const L = ['Trip day plan:'];
  let days = 0;
  const places = [];
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    places.push(t);
  });
  if (!days || !places.length) { L.push('  "din | 3" aur phir ek line me ek jagah.'); return L.join('\n'); }
  const per = Math.ceil(places.length / days);
  L.push('  Din: ' + days + ' | jagah: ' + places.length + ' | roz: ' + per);
  for (let i = 0; i < days; i++) {
    const batch = places.slice(i * per, (i + 1) * per);
    L.push('  Din ' + (i + 1) + ': ' + (batch.length ? batch.join(', ') : 'aaram / ghoomna'));
  }
  L.push('');
  L.push('Yaad rakho: roz 3 se zyada jagah mat rakho - safar me hi din nikal jata hai aur kuch theek se nahi dekha jata.');
  return L.join('\n');
});

auto('fare-split', 'Fare split', 'Kiraya aur log - kis ko kitna dena hai, chhutte paise ke saath.', v => {
  const L = ['Fare split:'];
  let fare = 0, people = 1, extra = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const f = t.match(/^(kiraya|fare|total|bus)\s*\|?\s*([0-9.]+)/i);
    if (f) { fare = Number(f[2]); return; }
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]) || 1; return; }
    const e = t.match(/^(extra|khana|chai)\s*\|?\s*([0-9.]+)/i);
    if (e) { extra = Number(e[2]); return; }
  });
  if (!fare) { L.push('  "kiraya | 400", "log | 3", "extra | 60" lines do.'); return L.join('\n'); }
  const tot = fare + extra;
  const each = Math.floor(tot / people);
  const rem = tot - each * people;
  L.push('  Kiraya: Rs ' + fare + (extra ? ' + Rs ' + extra : '') + ' | total: Rs ' + tot);
  L.push('  Har aadmi: Rs ' + each + (rem ? ' (+ Rs ' + rem + ' kisi ek se)' : ''));
  L.push('  Sabse zyada: Rs ' + (each + rem) + ' | sabse kam: Rs ' + each);
  L.push('');
  L.push('Yaad rakho: chhutte paise ka hisaab pehle likh lo - baad me "maine diye the" wali baat nahi hoti.');
  return L.join('\n');
});

auto('bus-timing', 'Bus timing plan', 'Bus ka waqt aur pahunchne ka waqt - kitna pehle nikalna hai.', v => {
  const L = ['Bus timing plan:'], trips = [];
  let before = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const b = t.match(/^(pehle|before)\s*\|?\s*(\d+)/i);
    if (b) { before = Number(b[2]); return; }
    const m = t.match(/([0-9]{1,2})[:.]([0-9]{2})/);
    if (m) {
      const mins = Number(m[1]) * 60 + Number(m[2]);
      trips.push({ txt: t, mins });
    }
  });
  if (!trips.length) { L.push('  Bus ke waqt likho, jaise: 14:30 bus | "pehle | 40" bhi likh sakte ho.'); return L.join('\n'); }
  trips.sort((a, b) => a.mins - b.mins);
  trips.forEach(x => {
    const leave = x.mins - before;
    const h = Math.floor(((leave % 1440) + 1440) % 1440 / 60), mi = ((leave % 60) + 60) % 60;
    L.push('  ' + x.txt + ' -> ghar se ' + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + ' niklo');
  });
  L.push('');
  L.push('  Bus se ' + before + ' minute pehle pahuncho - seat aur sans lene ka waqt milta hai.');
  L.push('Yaad rakho: bus late bhi ho sakti hai - paani aur ek kitab saath rakho.');
  return L.join('\n');
});

auto('night-count', 'Nights and rooms', 'Kitne log, kitni raat, ek room me kitne - kitne room chahiye.', v => {
  const L = ['Nights and rooms:'];
  let people = 0, nights = 1, perRoom = 3, rate = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]); return; }
    const n = t.match(/^(raat|night|nights)\s*\|?\s*(\d+)/i);
    if (n) { nights = Number(n[2]) || 1; return; }
    const r = t.match(/^(room\s*me|per\s*room)\s*\|?\s*(\d+)/i);
    if (r) { perRoom = Number(r[2]) || 3; return; }
    const rt = t.match(/^(rate|kiraya)\s*\|?\s*([0-9.]+)/i);
    if (rt) { rate = Number(rt[2]); return; }
  });
  if (!people) { L.push('  "log | 8", "raat | 2", "room me | 3", "rate | 800" lines do.'); return L.join('\n'); }
  const rooms = Math.ceil(people / perRoom);
  L.push('  Log: ' + people + ' | raat: ' + nights + ' | ek room me: ' + perRoom);
  L.push('  Room chahiye: ' + rooms + ' | room-nights: ' + rooms * nights);
  if (rate) L.push('  Kharcha: Rs ' + rooms * nights * rate + ' (Rs ' + rate + ' per room per raat)');
  L.push('');
  L.push('Yaad rakho: room book karne se pehle pooch lo ki ek room me extra bed milegi ya nahi - warna floor par sona padta hai.');
  return L.join('\n');
});

auto('distance-time', 'Distance and time', 'Kitne km aur speed - kitna waqt lagega, nikalne ka waqt.', v => {
  const L = ['Distance and time:'];
  let km = 0, speed = 0, at = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const k = t.match(/^(km|doori|distance)\s*\|?\s*([0-9.]+)/i);
    if (k) { km = Number(k[2]); return; }
    const s = t.match(/^(speed|raftar)\s*\|?\s*([0-9.]+)/i);
    if (s) { speed = Number(s[2]); return; }
    const a = t.match(/([0-9]{1,2})[:.]([0-9]{2})/);
    if (a) at = a[1].padStart(2, '0') + ':' + a[2];
  });
  if (!km || !speed) { L.push('  "km | 45", "speed | 30" (km per ghanta) aur waqt bhi likh sakte ho: 09:30'); return L.join('\n'); }
  const hours = km / speed;
  const mins = Math.round(hours * 60);
  L.push('  Doori: ' + km + ' km | raftar: ' + speed + ' km/h');
  L.push('  Waqt: ' + (mins >= 60 ? Math.floor(mins / 60) + ' ghanta ' + (mins % 60) + ' minute' : mins + ' minute'));
  L.push('  Aaram ke saath: ' + Math.round(mins * 1.25) + ' minute (25% extra)');
  if (at) {
    const [h, m] = at.split(':').map(Number);
    const arr = h * 60 + m + Math.round(mins * 1.25);
    L.push('  ' + at + ' nikle to pahunchoge: ' + String(Math.floor(((arr % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((arr % 60) + 60) % 60).padStart(2, '0'));
  }
  L.push('');
  L.push('Yaad rakho: gaon ke raste aur traffic ke liye 25% extra waqt lo - late hone se behtar jaldi nikalna hai.');
  return L.join('\n');
});

auto('trip-checklist', 'Trip checklist', 'Jaane se pehle aur wapas aane par - kya check karna hai.', v => {
  const L = ['Trip checklist:'];
  let days = 1;
  const raw = lines(v).join(' ').toLowerCase();
  const dm = raw.match(/(\d+)\s*(din|days)/);
  if (dm) days = Number(dm[1]) || 1;
  const before = ['Ghar ki chaabi kisi ko do', 'Mobile charge 100%', 'Paisa aur ID', 'Ticket confirm hai?', 'Ghar walon ko waqt batao', 'Battery aur charger'];
  const after = ['Ghar pahunch kar message karo', 'Saaman gin lo - kuch chhoota nahi?', 'Kharcha likh lo', 'Kapde dho lo', 'Agli baar ke liye note banao'];
  L.push('  Safar: ' + days + ' din');
  L.push('  Jaane se pehle:');
  before.forEach(x => L.push('  [ ] ' + x));
  L.push('  Wapas aakar:');
  after.forEach(x => L.push('  [ ] ' + x));
  L.push('');
  L.push('Sabse zaroori: ghar walon ko pahunchne ki khabar do - unhe intezaar rahta hai.');
  return L.join('\n');
});

auto('cost-per-day', 'Cost per day', 'Do safar ke kharch aur din - kaun sasta padta hai roz ke hisaab se.', v => {
  const L = ['Cost per day:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const cost = Number(p[1].replace(/[^0-9.]/g, ''));
    const days = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost) || !days) return;
    rows.push({ n: p[0], cost, days, per: cost / days });
  });
  if (!rows.length) { L.push('  Format: Manali | 8000 | 4   (kharch | din)'); return L.join('\n'); }
  rows.sort((a, b) => a.per - b.per);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': Rs ' + r.cost + ' / ' + r.days + ' din = Rs ' + Math.round(r.per) + ' per din'));
  L.push('');
  L.push('Roz ke hisaab se sasta: ' + rows[0].n + '. Lekin din bhi dekho - kam din me ghoomne ka mauka bhi kam hota hai.');
  return L.join('\n');
});

auto('fuel-cost', 'Fuel cost', 'Km, mileage aur petrol ka daam - kitna tel lagega, kitna paisa.', v => {
  const L = ['Fuel cost:'];
  let km = 0, mileage = 0, price = 0, people = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const k = t.match(/^(km|doori)\s*\|?\s*([0-9.]+)/i);
    if (k) { km = Number(k[2]); return; }
    const m = t.match(/^(mileage|average)\s*\|?\s*([0-9.]+)/i);
    if (m) { mileage = Number(m[2]); return; }
    const p = t.match(/^(daam|price|petrol)\s*\|?\s*([0-9.]+)/i);
    if (p) { price = Number(p[2]); return; }
    const n = t.match(/^(log|people)\s*\|?\s*(\d+)/i);
    if (n) { people = Number(n[2]) || 1; return; }
  });
  if (!km || !mileage || !price) { L.push('  "km | 80", "mileage | 45", "daam | 105" lines do.'); return L.join('\n'); }
  const litres = km / mileage;
  const cost = litres * price;
  L.push('  ' + km + ' km | mileage ' + mileage + ' km/l | petrol Rs ' + price + '/l');
  L.push('  Tel: ' + (Math.round(litres * 100) / 100) + ' litre');
  L.push('  Kharcha: Rs ' + Math.round(cost));
  L.push('  Per aadmi: Rs ' + Math.round(cost / people) + ' (' + people + ' log)');
  L.push('');
  L.push('Yaad rakho: aane-jaane ka hisaab double karo, aur 10% extra tel rakho - raste me pump door milta hai.');
  return L.join('\n');
});
