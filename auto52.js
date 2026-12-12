/* Zama OS - batch 52: new unique rows #441-#450 (chhat ka bageecha) */
auto('watering-schedule', 'Watering schedule', 'Paudhe, mausam aur kitne din - kab paani dena hai.', v => {
  const L = ['Watering schedule:'];
  let plants = 0, days = 30, season = 'aam', gap = 0;
  const raw = lines(v).join(' ').toLowerCase();
  const p = raw.match(/(\d+)\s*(paudh|plant|gamla|pot)/);
  if (p) plants = Number(p[1]);
  const d = raw.match(/(\d+)\s*(din|day)/);
  if (d) days = Number(d[1]);
  if (/garmi|summer|garm/.test(raw)) season = 'garmi';
  else if (/sardi|winter|thand/.test(raw)) season = 'sardi';
  else if (/barish|monsoon/.test(raw)) season = 'barish';
  gap = season === 'garmi' ? 1 : season === 'sardi' ? 4 : season === 'barish' ? 5 : 2;
  if (!plants) { L.push('  "6 paudhe" aur "30 din" likho, aur mausam (garmi/sardi/barish).'); return L.join('\n'); }
  const times = Math.floor(days / gap);
  L.push('  Paudhe: ' + plants + ' | din: ' + days + ' | mausam: ' + season);
  L.push('  Paani: har ' + gap + ' din -> ' + times + ' baar');
  L.push('  Ek baar me: ' + plants + ' gamla, lagbhag ' + (Math.round(plants * 0.5 * 10) / 10) + ' litre');
  L.push('  Kul paani: ' + Math.round(times * plants * 0.5) + ' litre');
  L.push('');
  L.push('Yaad rakho: subah ya shaam me paani do - dopahar me dhoop me paani dene se jad jal jati hai.');
  return L.join('\n');
});

auto('pot-soil-mix', 'Pot soil mix', 'Kitne gamle aur kitna litre mitti - mix ka hisaab.', v => {
  const L = ['Pot soil mix:'];
  let pots = 0, litres = 5;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(gamla|pot|kitne)\s*\|?\s*(\d+)/i);
    if (p) { pots = Number(p[2]); return; }
    const li = t.match(/^(litre|size|naap)\s*\|?\s*([0-9.]+)/i);
    if (li) { litres = Number(li[2]) || 5; return; }
  });
  if (!pots) { L.push('  "gamla | 10" aur "litre | 5" (ek gamle ka naap) likho.'); return L.join('\n'); }
  const total = pots * litres;
  L.push('  Gamle: ' + pots + ' x ' + litres + ' litre = ' + total + ' litre mitti');
  L.push('  Mitti (50%): ' + Math.round(total * 0.5) + ' litre');
  L.push('  Compost (30%): ' + Math.round(total * 0.3) + ' litre');
  L.push('  Ret (20%): ' + Math.round(total * 0.2) + ' litre');
  L.push('  Bori (40 litre): ' + Math.ceil(total / 40));
  L.push('');
  L.push('Yaad rakho: gamle me neeche ched zaroor rakho - paani rukne se jad sad jati hai.');
  return L.join('\n');
});

auto('seed-count', 'Seed count', 'Kitne paudhe chahiye aur kitna ugta hai - kitne beej bone.', v => {
  const L = ['Seed count:'];
  let want = 0, germ = 80, per = 2;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const w = t.match(/^(paudhe|plants|chahiye)\s*\|?\s*(\d+)/i);
    if (w) { want = Number(w[2]); return; }
    const g = t.match(/^(ugta|germination|percent)\s*\|?\s*(\d+)/i);
    if (g) { germ = Number(g[2]) || 80; return; }
    const p = t.match(/^(ek\s*jagah|per\s*hole|beej)\s*\|?\s*(\d+)/i);
    if (p) { per = Number(p[2]) || 2; return; }
  });
  if (!want) { L.push('  "paudhe | 20" likho. "ugta | 80" (%) aur "beej | 2" (ek jagah) bhi.'); return L.join('\n'); }
  const need = Math.ceil(want / (germ / 100));
  L.push('  Chahiye paudhe: ' + want + ' | ugne ka hissa: ' + germ + '%');
  L.push('  Beej bone honge: ' + need);
  L.push('  ' + per + ' beej ek jagah -> ' + need * per + ' beej');
  L.push('  Packet (50 beej): ' + Math.ceil(need * per / 50));
  L.push('');
  L.push('Yaad rakho: thoda extra beejo - sab beej nahi ugte, aur kuch paudhe toot bhi jate hain.');
  return L.join('\n');
});

auto('plant-spacing', 'Plant spacing', 'Jagah ka naap aur paudhon ke beech doori - kitne paudhe aayenge.', v => {
  const L = ['Plant spacing:'];
  let len = 0, wid = 0, space = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(doori|space|gap)\s*\|?\s*([0-9.]+)/i);
    if (c) { space = Number(c[2]) || 1; return; }
  });
  if (!len || !wid) { L.push('  "lambi | 6", "chaudi | 3" (feet) aur "doori | 1" (feet) likho.'); return L.join('\n'); }
  const rows = Math.floor(len / space), cols = Math.floor(wid / space);
  L.push('  Jagah: ' + len + ' x ' + wid + ' feet | doori: ' + space + ' feet');
  L.push('  Ek line me: ' + cols + ' paudhe | line: ' + rows);
  L.push('  Kul paudhe: ' + rows * cols);
  L.push('  Beeji/seedling: ' + Math.ceil(rows * cols * 1.2) + ' (20% extra)');
  L.push('');
  L.push('Yaad rakho: doori kam rakhne se paudhe ek doosre ki roshni aur khaad cheen lete hain - kam paudhe, achhi fasal.');
  return L.join('\n');
});

auto('compost-mix', 'Compost batch', 'Kitna kachra aur kitne hafte - compost kab taiyar.', v => {
  const L = ['Compost batch:'];
  let kg = 0, weeks = 8, wet = 60;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const k = t.match(/^(kachra|waste|kg)\s*\|?\s*([0-9.]+)/i);
    if (k) { kg = Number(k[2]); return; }
    const w = t.match(/^(hafte|weeks)\s*\|?\s*(\d+)/i);
    if (w) { weeks = Number(w[2]) || 8; return; }
    const p = t.match(/^(gila|wet)\s*\|?\s*(\d+)/i);
    if (p) { wet = Number(p[2]) || 60; return; }
  });
  if (!kg) { L.push('  "kachra | 20" (kg) likho. "hafte | 8" aur "gila | 60" (%) bhi.'); return L.join('\n'); }
  L.push('  Kachra: ' + kg + ' kg | samay: ' + weeks + ' hafte');
  L.push('  Gila kachra (sabzi chhilka): ' + Math.round(kg * wet / 100) + ' kg');
  L.push('  Sookha kachra (patti, gobar): ' + Math.round(kg * (100 - wet) / 100) + ' kg');
  L.push('  Taiyar compost: lagbhag ' + (Math.round(kg * 0.3 * 10) / 10) + ' kg');
  L.push('  Palto: hafte me ek baar, kul ' + Math.ceil(weeks) + ' baar');
  L.push('');
  L.push('Yaad rakho: gila aur sookha barabar milao - zyada gila ho to badbu aati hai, zyada sookha ho to kuch banta nahi.');
  return L.join('\n');
});

auto('harvest-days', 'Harvest date', 'Bone ki tareekh aur fasal ke din - kab todna hai.', v => {
  const L = ['Harvest date:'];
  let days = 0, date = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days|fasal)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    const m = t.match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);
    if (m) date = m[0];
  });
  if (!days || !date) { L.push('  "din | 45" aur bone ki tareekh (jaise 10/01/2027) likho.'); return L.join('\n'); }
  const parts = date.split(/[\/.-]/).map(Number);
  const y = parts[2] ? (parts[2] < 100 ? 2000 + parts[2] : parts[2]) : new Date().getFullYear();
  const start = new Date(y, parts[1] - 1, parts[0]);
  const end = new Date(start.getTime() + days * 86400000);
  const fmt = x => x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear();
  L.push('  Bona: ' + fmt(start) + ' | din: ' + days);
  L.push('  Todne ka waqt: ' + fmt(end) + ' ke aas-paas');
  L.push('  Paani/khaad ka aakhri waqt: ' + fmt(new Date(start.getTime() + Math.round(days * 0.7) * 86400000)));
  L.push('');
  L.push('Yaad rakho: sabzi jaldi tod lo - zyada pakne se phool aur fasal kharab ho jati hai.');
  return L.join('\n');
});

auto('pot-count', 'Pots that fit', 'Chhat ka naap aur gamle ka size - kitne gamle aayenge.', v => {
  const L = ['Pots that fit:'];
  let len = 0, wid = 0, pot = 1, gap = 0.5;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(gamla|pot)\s*\|?\s*([0-9.]+)/i);
    if (c) { pot = Number(c[2]) || 1; return; }
    const d = t.match(/^(doori|gap)\s*\|?\s*([0-9.]+)/i);
    if (d) { gap = Number(d[2]); return; }
  });
  if (!len || !wid) { L.push('  "lambi | 10", "chaudi | 4" (feet), "gamla | 1" (feet) likho.'); return L.join('\n'); }
  const step = pot + gap;
  const rows = Math.max(1, Math.floor(len / step)), cols = Math.max(1, Math.floor(wid / step));
  L.push('  Chhat: ' + len + ' x ' + wid + ' feet | gamla: ' + pot + ' feet + ' + gap + ' doori');
  L.push('  Ek line me: ' + cols + ' | line: ' + rows);
  L.push('  Kul gamle: ' + rows * cols);
  L.push('  Wazan (mitti ke saath, 8 kg per gamla): ' + rows * cols * 8 + ' kg');
  L.push('');
  L.push('Yaad rakho: chhat par wazan ki seema hoti hai - 10 gamle se zyada ho to ek jagah par mat rakho.');
  return L.join('\n');
});

auto('water-amount', 'Water per pot', 'Gamle ka size aur mausam - ek baar me kitna paani.', v => {
  const L = ['Water per pot:'];
  let litres = 0, pots = 1, season = 'aam';
  const raw = lines(v).join(' ').toLowerCase();
  const l = raw.match(/([0-9.]+)\s*(litre|ltr)/);
  if (l) litres = Number(l[1]);
  const p = raw.match(/(\d+)\s*(gamla|pot|paudh)/);
  if (p) pots = Number(p[1]);
  if (/garmi|summer/.test(raw)) season = 'garmi';
  else if (/sardi|winter/.test(raw)) season = 'sardi';
  if (!litres) { L.push('  Gamle ka naap likho, jaise: "5 litre", aur kitne gamle: "10 gamla". Mausam bhi.'); return L.join('\n'); }
  const base = litres * 0.1;
  const factor = season === 'garmi' ? 1.3 : season === 'sardi' ? 0.7 : 1;
  const per = base * factor;
  L.push('  Gamla: ' + litres + ' litre | gamle: ' + pots + ' | mausam: ' + season);
  L.push('  Ek gamle ko: ' + (Math.round(per * 100) / 100) + ' litre');
  L.push('  Sabko ek baar me: ' + (Math.round(per * pots * 100) / 100) + ' litre');
  L.push('  Mahine me (har 2 din): ' + (Math.round(per * pots * 15 * 10) / 10) + ' litre');
  L.push('');
  L.push('Yaad rakho: paani dene se pehle mitti ungli se check karo - gili ho to aaj mat do.');
  return L.join('\n');
});

auto('plant-cost', 'Plant cost', 'Gamla, mitti, beej, paudha - shuru me kitna kharch.', v => {
  const L = ['Plant cost:'], rows = [];
  let pots = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(gamle|pots)\s*\|?\s*(\d+)/i);
    if (p) { pots = Number(p[2]) || 1; return; }
    const a = t.split('|').map(s => s.trim());
    const cost = Number((a[1] || '').replace(/[^0-9.]/g, ''));
    if (!a[0] || isNaN(cost)) return;
    rows.push({ n: a[0], c: cost });
  });
  if (!rows.length) { L.push('  Format: gamla | 40   (aur "gamle | 10")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Shuru ka kharcha: Rs ' + tot + ' | per gamla: Rs ' + Math.round(tot / pots));
  L.push('Sabse bhaari: ' + rows[0].n + '. Gamle purane bartan se bhi kaam chal jate hain - ched kar lo.');
  L.push('');
  L.push('Yaad rakho: pehle 5-6 paudhe se shuru karo - jo chal jaye to badhao.');
  return L.join('\n');
});

auto('season-list', 'What to plant now', 'Mausam aur jagah - kaunse paudhe lagane chahiye.', v => {
  const L = ['What to plant now:'];
  const raw = lines(v).join(' ').toLowerCase();
  const season = /garmi|summer|garm/.test(raw) ? 'garmi' : /sardi|winter|thand/.test(raw) ? 'sardi' : /barish|monsoon/.test(raw) ? 'barish' : '';
  const space = /chhat|terrace|balcony|gamla/.test(raw) ? 'gamla' : /zameen|khet|ground/.test(raw) ? 'zameen' : 'gamla';
  const lists = {
    garmi: ['tulsi', 'pudina', 'mirch', 'baingan', 'bhindi', 'kheera', 'lauki'],
    sardi: ['palak', 'dhania', 'methi', 'mooli', 'gajar', 'matar', 'tomatar'],
    barish: ['bhindi', 'lauki', 'kaddu', 'arbi', 'mirch', 'tulsi'],
    '': ['tulsi', 'pudina', 'dhania', 'mirch', 'tomatar', 'gudhal']
  };
  const list = lists[season] || lists[''];
  L.push('  Mausam: ' + (season || 'koi nahi bataya') + ' | jagah: ' + space);
  list.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x));
  L.push('');
  L.push(space === 'gamla' ? 'Gamle me: 8-10 inch ka gamla lo, aur roz 4-5 ghante dhoop wali jagah rakho.' : 'Zameen me: paani nikalne ka rasta rakho - geeli mitti me jad sad jati hai.');
  L.push('Yaad rakho: jo mausam ka nahi hota, wo ugta nahi - beej ka paisa barbaad hota hai.');
  return L.join('\n');
});
