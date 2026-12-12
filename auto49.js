/* Zama OS - batch 49: new unique rows #411-#420 (ghar banane ka hisaab) */
auto('paint-litres', 'Paint litres', 'Kamre ka naap aur coat - kitna paint chahiye.', v => {
  const L = ['Paint litres:'];
  let len = 0, wid = 0, hgt = 10, coats = 2, area = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(unchai|height)\s*\|?\s*([0-9.]+)/i);
    if (c) { hgt = Number(c[2]); return; }
    const d = t.match(/^(coat|coats)\s*\|?\s*(\d+)/i);
    if (d) { coats = Number(d[2]) || 2; return; }
    const e = t.match(/^(area|jagah)\s*\|?\s*([0-9.]+)/i);
    if (e) { area = Number(e[2]); return; }
  });
  if (len && wid) {
    const wall = 2 * (len + wid) * hgt;
    area = wall + (len * wid);
    L.push('  Kamra: ' + len + ' x ' + wid + ' x ' + hgt + ' feet');
    L.push('  Deewar: ' + Math.round(wall) + ' sq ft | chhat: ' + Math.round(len * wid) + ' sq ft');
  }
  if (!area) { L.push('  Kamre ka naap do (lambi | 12, chaudi | 10, unchai | 10) ya seedha "area | 500" (sq ft).'); return L.join('\n'); }
  const paintable = area * 0.85;
  const litres = paintable * coats / 120;
  L.push('  Paint hone wali jagah: ' + Math.round(paintable) + ' sq ft (khidki-darwaza chhod kar)');
  L.push('  ' + coats + ' coat ke liye: ' + (Math.round(litres * 10) / 10) + ' litre');
  L.push('  Botal (4 litre): ' + Math.ceil(litres / 4) + ' | (10 litre): ' + Math.ceil(litres / 10));
  L.push('');
  L.push('Yaad rakho: putty aur primer alag se lagta hai - sirf paint ka hisaab kaafi nahi hota.');
  return L.join('\n');
});

auto('tile-count', 'Tile count', 'Jagah ka naap aur tile ka size - kitni tile chahiye.', v => {
  const L = ['Tile count:'];
  let area = 0, len = 0, wid = 0, tw = 0, th = 0, waste = 8;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(area|jagah|floor)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const b = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (b) { len = Number(b[2]); return; }
    const c = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (c) { wid = Number(c[2]); return; }
    const d = t.match(/^(tile)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (d) { tw = Number(d[2]); th = Number(d[3]); return; }
    const e = t.match(/^(waste|extra)\s*\|?\s*(\d+)/i);
    if (e) { waste = Number(e[2]); return; }
  });
  if (!area && len && wid) area = len * wid;
  if (!area || !tw || !th) { L.push('  "lambi | 10", "chaudi | 8", "tile | 2 x 2" (feet) lines do.'); return L.join('\n'); }
  const per = tw * th;
  const base = area / per;
  const total = Math.ceil(base * (1 + waste / 100));
  L.push('  Jagah: ' + area + ' sq ft | tile: ' + tw + ' x ' + th + ' feet (' + per + ' sq ft)');
  L.push('  Bina waste: ' + Math.ceil(base) + ' tile');
  L.push('  ' + waste + '% waste ke saath: ' + total + ' tile');
  L.push('  Box (4 tile): ' + Math.ceil(total / 4));
  L.push('');
  L.push('Yaad rakho: katai aur tootne ke liye 8-10% extra lo - baad me wahi tile milna mushkil hota hai.');
  return L.join('\n');
});

auto('cement-bags', 'Cement bags', 'Kaam ka naap aur mix - kitni bori cement aur kitni ret.', v => {
  const L = ['Cement bags:'];
  let vol = 0, ratio = '1:4', area = 0, thick = 4;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const vv = t.match(/^(volume|ghana)\s*\|?\s*([0-9.]+)/i);
    if (vv) { vol = Number(vv[2]); return; }
    const r = t.match(/^(mix|ratio)\s*\|?\s*([0-9:.]+)/i);
    if (r) { ratio = r[2]; return; }
    const a = t.match(/^(area|jagah)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const th = t.match(/^(motai|thickness)\s*\|?\s*([0-9.]+)/i);
    if (th) { thick = Number(th[2]); return; }
  });
  if (area && !vol) vol = area * (thick / 12) / 35.3;
  if (!vol) { L.push('  "volume | 100" (cubic feet) ya "area | 200" + "motai | 4" (inch) do.'); return L.join('\n'); }
  const parts = ratio.split(':').map(Number);
  const cementPart = parts[0] || 1, sandPart = parts[1] || 4;
  const dry = vol * 1.54;
  const cementVol = dry * cementPart / (cementPart + sandPart + (parts[2] || 0));
  const bags = cementVol / 1.226;
  L.push('  Kaam: ' + (Math.round(vol * 100) / 100) + ' cubic feet | mix ' + ratio);
  L.push('  Cement: ' + Math.ceil(bags) + ' bori (50 kg)');
  L.push('  Ret: ' + (Math.round(vol * sandPart / (cementPart + sandPart) * 10) / 10) + ' cubic feet');
  L.push('');
  L.push('Yaad rakho: bori ki ginti se zyada mix ka naap maayne rakhta hai - mistri se ratio confirm kar lo.');
  return L.join('\n');
});

auto('brick-count', 'Brick count', 'Deewar ka naap - kitni eent chahiye.', v => {
  const L = ['Brick count:'];
  let area = 0, len = 0, hgt = 0, thick = 9, waste = 5;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(area|jagah)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const b = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (b) { len = Number(b[2]); return; }
    const c = t.match(/^(unchai|height)\s*\|?\s*([0-9.]+)/i);
    if (c) { hgt = Number(c[2]); return; }
    const d = t.match(/^(motai|thickness|deewar)\s*\|?\s*([0-9.]+)/i);
    if (d) { thick = Number(d[2]); return; }
    const e = t.match(/^(waste|extra)\s*\|?\s*(\d+)/i);
    if (e) { waste = Number(e[2]); return; }
  });
  if (!area && len && hgt) area = len * hgt;
  if (!area) { L.push('  "lambi | 20", "unchai | 10" (feet) aur "motai | 9" (inch) do.'); return L.join('\n'); }
  const perSqft = thick >= 9 ? 13.5 : 6.75;
  const bricks = Math.ceil(area * perSqft * (1 + waste / 100));
  L.push('  Deewar: ' + area + ' sq ft | motai: ' + thick + ' inch');
  L.push('  Eent: ' + bricks + ' (' + waste + '% extra ke saath)');
  L.push('  1000 eent ke hisaab se: ' + (Math.round(bricks / 100) / 10) + ' hazaar');
  L.push('  Cement (lagbhag): ' + Math.ceil(area * 0.03) + ' bori');
  L.push('');
  L.push('Yaad rakho: eent ka naap jagah-jagah alag hota hai - mangane se pehle 10 eent naap kar dekho.');
  return L.join('\n');
});

auto('wall-area', 'Wall area', 'Kamre ka naap aur darwaze-khidki - paint karne wali deewar.', v => {
  const L = ['Wall area:'];
  let len = 0, wid = 0, hgt = 10, doors = 1, windows = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(unchai|height)\s*\|?\s*([0-9.]+)/i);
    if (c) { hgt = Number(c[2]); return; }
    const d = t.match(/^(darwaza|door)\s*\|?\s*(\d+)/i);
    if (d) { doors = Number(d[2]); return; }
    const e = t.match(/^(khidki|window)\s*\|?\s*(\d+)/i);
    if (e) { windows = Number(e[2]); return; }
  });
  if (!len || !wid) { L.push('  "lambi | 12", "chaudi | 10", "unchai | 10" (feet) lines do.'); return L.join('\n'); }
  const gross = 2 * (len + wid) * hgt;
  const cuts = doors * 21 + windows * 12;
  L.push('  Kamra: ' + len + ' x ' + wid + ' x ' + hgt + ' feet');
  L.push('  Chaaron deewar: ' + Math.round(gross) + ' sq ft');
  L.push('  Darwaza (' + doors + ') aur khidki (' + windows + ') ghata kar: ' + Math.round(gross - cuts) + ' sq ft');
  L.push('  Chhat alag: ' + Math.round(len * wid) + ' sq ft');
  L.push('');
  L.push('Yaad rakho: deewar ka naap lete waqt almari ke peeche ki jagah bhi ginti me lo - paint wahan bhi lagta hai.');
  return L.join('\n');
});

auto('plaster-sand', 'Plaster material', 'Plaster ka area aur motai - cement aur ret.', v => {
  const L = ['Plaster material:'];
  let area = 0, thick = 12, ratio = 6;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(area|jagah)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const b = t.match(/^(motai|thickness)\s*\|?\s*([0-9.]+)/i);
    if (b) { thick = Number(b[2]); return; }
    const c = t.match(/^(ratio|mix)\s*\|?\s*(\d+)/i);
    if (c) { ratio = Number(c[2]) || 6; return; }
  });
  if (!area) { L.push('  "area | 500" (sq ft), "motai | 12" (mm) aur "ratio | 6" (1:6) do.'); return L.join('\n'); }
  const vol = area * (thick / 1000) * 0.0929 * 35.3 * 1.3;
  const cementVol = vol / (1 + ratio);
  const bags = cementVol / 1.226;
  L.push('  Area: ' + area + ' sq ft | motai: ' + thick + ' mm | mix 1:' + ratio);
  L.push('  Cement: ' + Math.ceil(bags) + ' bori');
  L.push('  Ret: ' + (Math.round(vol * ratio / (1 + ratio) * 10) / 10) + ' cubic feet (' + Math.ceil(vol * ratio / (1 + ratio) / 100 * 10) / 10 + ' trolley)');
  L.push('');
  L.push('Yaad rakho: plaster se pehle deewar par paani chhidko - sukhi deewar par plaster tod deta hai.');
  return L.join('\n');
});

auto('room-fit', 'Room fit check', 'Kamre ka naap aur saaman - andar aayega ya nahi.', v => {
  const L = ['Room fit check:'];
  let len = 0, wid = 0;
  const items = [];
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const l2 = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const w2 = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(l2) || isNaN(w2)) return;
    items.push({ n: p[0], l: l2, w: w2 });
  });
  if (!len || !wid || !items.length) { L.push('  "lambi | 10", "chaudi | 8" aur phir: palang | 6 | 4'); return L.join('\n'); }
  const area = len * wid;
  let used = 0;
  L.push('  Kamra: ' + len + ' x ' + wid + ' feet (' + area + ' sq ft)');
  items.forEach(it => {
    const a = it.l * it.w;
    used += a;
    const fits = it.l <= Math.max(len, wid) && it.w <= Math.min(len, wid);
    L.push('  - ' + it.n + ' (' + it.l + ' x ' + it.w + '): ' + (fits ? 'deewar ke saath aayega' : 'seedha nahi aayega - ghumana padega ya bahar'));
  });
  L.push('');
  L.push('Saaman ka area: ' + used + ' sq ft (' + Math.round(used / area * 100) + '% kamre ka)');
  L.push(used / area > 0.6 ? 'Bahut bhara hoga - chalne ki jagah kam bachegi. Ek cheez hatao.' : 'Chalne ki jagah bachegi.');
  return L.join('\n');
});

auto('pipe-length', 'Pipe length', 'Kitni doori aur fittings - kitni pipe chahiye.', v => {
  const L = ['Pipe length:'];
  let run = 0, fittings = 0, perPiece = 10, waste = 10;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(doori|run|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { run = Number(a[2]); return; }
    const b = t.match(/^(fittings|mod|joint)\s*\|?\s*(\d+)/i);
    if (b) { fittings = Number(b[2]); return; }
    const c = t.match(/^(piece|pipe)\s*\|?\s*([0-9.]+)/i);
    if (c) { perPiece = Number(c[2]) || 10; return; }
    const d = t.match(/^(waste|extra)\s*\|?\s*(\d+)/i);
    if (d) { waste = Number(d[2]); return; }
  });
  if (!run) { L.push('  "doori | 40" (feet) aur "fittings | 6" lines do.'); return L.join('\n'); }
  const total = run * (1 + waste / 100);
  L.push('  Doori: ' + run + ' feet | fittings: ' + fittings + ' | ' + waste + '% extra');
  L.push('  Pipe chahiye: ' + (Math.round(total * 10) / 10) + ' feet');
  L.push('  ' + perPiece + ' feet ki pipe: ' + Math.ceil(total / perPiece) + ' piece');
  L.push('  Mod/joint: ' + (fittings || Math.ceil(run / 8)) + ' (aur 2 extra)');
  L.push('');
  L.push('Yaad rakho: har mod par pipe thoda kam padta hai - naap ke waqt mod ki jagah bhi ginti me lo.');
  return L.join('\n');
});

auto('wiring-points', 'Wiring points', 'Kamre aur har kamre me kitne point - kul point aur wire.', v => {
  const L = ['Wiring points:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: kamra | 4   (kitne point)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.c + ' point'));
  L.push('');
  L.push('Kul point: ' + tot);
  L.push('Wire lagbhag: ' + Math.round(tot * 8) + ' metre (ek point par 8 metre hisaab se)');
  L.push('Switch board: ' + Math.ceil(tot / 3) + ' | switch: ' + tot);
  L.push('');
  L.push('Yaad rakho: har kamre me ek extra point chhod do - baad me cooler ya charger ke liye kaam aata hai.');
  return L.join('\n');
});

auto('labour-days', 'Labour days', 'Kaam ka naap aur ek din me kitna hota hai - kitne din lagega.', v => {
  const L = ['Labour days:'], rows = [];
  const rates = { 'paint': 120, 'plaster': 100, 'tile': 60, 'eent': 40, 'brick': 40, 'cement': 30 };
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q)) return;
    const key = Object.keys(rates).find(k => p[0].toLowerCase().includes(k));
    const perDay = Number((p[2] || '').replace(/[^0-9.]/g, '')) || (key ? rates[key] : 80);
    rows.push({ n: p[0], q, per: perDay, days: q / perDay });
  });
  if (!rows.length) { L.push('  Format: paint 500 sq ft | 500 | 120   (kaam | naap | ek din me kitna)'); return L.join('\n'); }
  let tot = 0;
  rows.forEach(r => { tot += r.days; L.push('  - ' + r.n + ': ' + r.q + ' / ' + r.per + ' per din = ' + Math.ceil(r.days) + ' din'); });
  L.push('');
  L.push('Kul: ' + Math.ceil(tot) + ' din (ek mazdoor)');
  L.push('2 mazdoor: ' + Math.ceil(tot / 2) + ' din | 3 mazdoor: ' + Math.ceil(tot / 3) + ' din');
  L.push('Yaad rakho: mazdoor jitne zyada, kaam utna hi tez nahi hota - chhoti jagah me 2 se zyada nahi lagao.');
  return L.join('\n');
});
