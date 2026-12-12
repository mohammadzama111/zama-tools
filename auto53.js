/* Zama OS - batch 53: new unique rows #451-#460 (kapde aur silai) */
auto('cloth-needed', 'Cloth needed', 'Kya banana hai aur size - kitna metre kapda chahiye.', v => {
  const L = ['Cloth needed:'];
  const raw = lines(v).join(' ').toLowerCase();
  let items = [];
  const list = [
    { k: /kurti|kameez|shirt/, n: 'kurti/shirt', m: 2.5 },
    { k: /pant|pajama|pyjama/, n: 'pant', m: 1.5 },
    { k: /kurta/, n: 'kurta', m: 2.8 },
    { k: /salwar|payjama/, n: 'salwar', m: 2.2 },
    { k: /dupatta/, n: 'dupatta', m: 2.2 },
    { k: /chadar|chaddar/, n: 'chadar', m: 3 },
    { k: /pillow|takiya/, n: 'takiya ka cover', m: 0.8 },
    { k: /parda|curtain/, n: 'parda', m: 4 }
  ];
  let size = 1;
  if (/\bxl\b|extra large/.test(raw)) size = 1.2;
  else if (/\bl\b|large|bada/.test(raw)) size = 1.1;
  else if (/\bs\b|small|chhota/.test(raw)) size = 0.9;
  list.forEach(x => { if (x.k.test(raw)) items.push(x); });
  if (!items.length) { L.push('  Kya banana hai likho: kurti, pant, salwar, parda. Size bhi: S, L, XL.'); return L.join('\n'); }
  let tot = 0;
  items.forEach(x => { const m = x.m * size; tot += m; L.push('  - ' + x.n + ': ' + (Math.round(m * 10) / 10) + ' metre'); });
  L.push('');
  L.push('Kul kapda: ' + (Math.round(tot * 10) / 10) + ' metre (10% extra ke saath ' + (Math.round(tot * 1.1 * 10) / 10) + ')');
  L.push('Yaad rakho: kapde ki chaudai 36 inch se kam ho to zyada metre lagega - dukaan par chaudai zaroor pooch lo.');
  return L.join('\n');
});

auto('size-chart', 'Size from measurements', 'Seena, kamar aur lambai (inch) - kaunsa size hai.', v => {
  const L = ['Size from measurements:'];
  let chest = 0, waist = 0, hip = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(seena|chest)\s*\|?\s*([0-9.]+)/i);
    if (a) { chest = Number(a[2]); return; }
    const b = t.match(/^(kamar|waist)\s*\|?\s*([0-9.]+)/i);
    if (b) { waist = Number(b[2]); return; }
    const c = t.match(/^(hip|koolha)\s*\|?\s*([0-9.]+)/i);
    if (c) { hip = Number(c[2]); return; }
  });
  if (!chest) { L.push('  "seena | 38", "kamar | 32" (inch) likho.'); return L.join('\n'); }
  const chart = [['S', 34, 28], ['M', 36, 30], ['L', 38, 32], ['XL', 40, 34], ['XXL', 42, 36]];
  let pick = chart[chart.length - 1];
  for (const c of chart) { if (chest <= c[1] + 2) { pick = c; break; } }
  L.push('  Seena: ' + chest + ' | kamar: ' + waist + (hip ? ' | hip: ' + hip : '') + ' inch');
  L.push('  Size: ' + pick[0] + ' (seena ' + pick[1] + ', kamar ' + pick[2] + ')');
  L.push('  Silai me bolne ke liye: seena ' + chest + ', kamar ' + (waist || pick[2]) + ', lambai apne hisaab se');
  L.push('');
  L.push('Yaad rakho: naap kapde pehen kar lo, aur measuring tape dheela na rakho - dheela naap se kapda bada ban jata hai.');
  return L.join('\n');
});

auto('stitch-cost', 'Stitching bill', 'Kaam | rate lines - silai ka kul bill.', v => {
  const L = ['Stitching bill:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const q = Number((p[1] || '1').replace(/[^0-9]/g, '')) || 1;
    const rate = Number((p[2] || p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(rate)) return;
    rows.push({ n: p[0], q, rate, amt: q * rate });
  });
  if (!rows.length) { L.push('  Format: kurti | 2 | 250   (kitne | ek ka rate)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.amt, 0);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' x Rs ' + r.rate + ' = Rs ' + r.amt));
  L.push('');
  L.push('Kul: Rs ' + tot);
  L.push('  Advance (aadha): Rs ' + Math.round(tot / 2) + ' | baaki: Rs ' + (tot - Math.round(tot / 2)));
  L.push('Yaad rakho: rate aur taiyari ki tareekh pehle likhwa lo - kaam ke baad rate badalna aam baat hai.');
  return L.join('\n');
});

auto('cloth-cost', 'Cloth plus stitching', 'Kapda ka kharcha aur silai - kul kitna lagega.', v => {
  const L = ['Cloth plus stitching:'];
  let metres = 0, rate = 0, stitch = 0, items = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(metre|kapda|cloth)\s*\|?\s*([0-9.]+)/i);
    if (a) { metres = Number(a[2]); return; }
    const b = t.match(/^(rate|daam|per\s*metre)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(silai|stitch|stitching)\s*\|?\s*([0-9.]+)/i);
    if (c) { stitch = Number(c[2]); return; }
    const d = t.match(/^(kitne|items)\s*\|?\s*(\d+)/i);
    if (d) { items = Number(d[2]) || 1; return; }
  });
  if (!metres || !rate) { L.push('  "metre | 2.5", "rate | 180", "silai | 250" lines do.'); return L.join('\n'); }
  const cloth = metres * rate;
  const tot = cloth + stitch;
  L.push('  Kapda: ' + metres + ' metre x Rs ' + rate + ' = Rs ' + Math.round(cloth));
  L.push('  Silai: Rs ' + stitch);
  L.push('  Ek kapde ka total: Rs ' + Math.round(tot));
  if (items > 1) L.push('  ' + items + ' kapde: Rs ' + Math.round(tot * items));
  L.push('');
  L.push('Yaad rakho: sasta kapda mehnga pad jata hai agar dhone par rang chhoot jaye - pehle thoda kapda dho kar dekho.');
  return L.join('\n');
});

auto('kapde-rotation', 'Clothes wash cycle', 'Kitne kapde aur roz kitne badalte ho - dhulai kab.', v => {
  const L = ['Clothes wash cycle:'];
  let sets = 0, perDay = 1, people = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(kapde|sets|jodi)\s*\|?\s*(\d+)/i);
    if (a) { sets = Number(a[2]); return; }
    const b = t.match(/^(roz|per\s*day|badalte)\s*\|?\s*([0-9.]+)/i);
    if (b) { perDay = Number(b[2]) || 1; return; }
    const c = t.match(/^(log|people)\s*\|?\s*(\d+)/i);
    if (c) { people = Number(c[2]) || 1; return; }
  });
  if (!sets) { L.push('  "kapde | 4" (kitne jode), "roz | 1", "log | 3" lines do.'); return L.join('\n'); }
  const daily = perDay * people;
  const cycle = Math.floor(sets * people / daily);
  L.push('  Kapde: ' + sets + ' jodi x ' + people + ' log | roz: ' + daily + ' jodi');
  L.push('  Dhulai har: ' + cycle + ' din me ek baar');
  L.push('  Hafte me: ' + Math.ceil(7 / Math.max(1, cycle)) + ' baar dhulai');
  L.push('');
  L.push(cycle <= 2 ? 'Kapde kam hain - 2 jodi aur rakho, warna roz dhona padega.' : 'Theek hai. Yaad rakho: ek din pehne kapde ko dhoop me hang kar do, dobara pehen sakte ho.');
  return L.join('\n');
});

auto('detergent-use', 'Detergent use', 'Packet kitne gram aur ek dhulai me kitna - kitni dhulai chalega.', v => {
  const L = ['Detergent use:'];
  let grams = 0, perWash = 0, price = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(packet|gram|kg)\s*\|?\s*([0-9.]+)/i);
    if (a) { grams = /kg/i.test(t) ? Number(a[2]) * 1000 : Number(a[2]); return; }
    const b = t.match(/^(dhulai|per\s*wash|ek\s*baar)\s*\|?\s*([0-9.]+)/i);
    if (b) { perWash = Number(b[2]); return; }
    const c = t.match(/^(daam|price|rate)\s*\|?\s*([0-9.]+)/i);
    if (c) { price = Number(c[2]); return; }
  });
  if (!grams || !perWash) { L.push('  "packet | 1000" (gram), "dhulai | 40" (gram per wash) lines do.'); return L.join('\n'); }
  const washes = Math.floor(grams / perWash);
  L.push('  Packet: ' + grams + ' gram | ek dhulai: ' + perWash + ' gram');
  L.push('  Kitni dhulai: ' + washes);
  L.push('  Hafte me 2 dhulai -> ' + (Math.round(washes / 2 / 4.3 * 10) / 10) + ' mahine');
  if (price) L.push('  Ek dhulai ka kharcha: Rs ' + (Math.round(price / washes * 100) / 100));
  L.push('');
  L.push('Yaad rakho: zyada powder daalne se kapde saaf zyada nahi hote - jhaag bacha reh jata hai aur kapda jaldi phatta hai.');
  return L.join('\n');
});

auto('uniform-count', 'Uniform count', 'School ke din aur dhulai - kitni uniform chahiye.', v => {
  const L = ['Uniform count:'];
  let days = 6, washGap = 2, sets = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (a) { days = Number(a[2]) || 6; return; }
    const b = t.match(/^(dhulai|wash|gap)\s*\|?\s*(\d+)/i);
    if (b) { washGap = Number(b[2]) || 2; return; }
    const c = t.match(/^(kapde|sets|hai)\s*\|?\s*(\d+)/i);
    if (c) { sets = Number(c[2]); return; }
  });
  const need = Math.ceil(days / washGap) + 1;
  L.push('  School ke din: ' + days + ' | dhulai har: ' + washGap + ' din');
  L.push('  Uniform chahiye: ' + need + ' jodi (ek extra ke saath)');
  if (sets) L.push(sets >= need ? '  Aapke paas ' + sets + ' jodi hain - poora hafta chal jayega.' : '  ' + (need - sets) + ' jodi aur chahiye.');
  L.push('  Yaad rakho: 2 jodi se kaam chal jata hai agar roz dhulai ho - par barish me sukhega nahi, isliye 3 rakho.');
  return L.join('\n');
});

auto('fabric-shrink', 'Shrink after wash', 'Kapde ki lambai aur sikudan - dhone ke baad kitna bachega.', v => {
  const L = ['Shrink after wash:'];
  let length = 0, shrink = 5, washes = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambai|length|metre)\s*\|?\s*([0-9.]+)/i);
    if (a) { length = Number(a[2]); return; }
    const b = t.match(/^(sikudan|shrink)\s*\|?\s*([0-9.]+)/i);
    if (b) { shrink = Number(b[2]); return; }
    const c = t.match(/^(dhulai|wash)\s*\|?\s*(\d+)/i);
    if (c) { washes = Number(c[2]) || 1; return; }
  });
  if (!length) { L.push('  "lambai | 2.5" (metre) aur "sikudan | 5" (%) lines do.'); return L.join('\n'); }
  const first = length * (1 - shrink / 100);
  const after = length * (1 - shrink / 100) * (1 - shrink / 200);
  L.push('  Lambai: ' + length + ' metre | sikudan: ' + shrink + '%');
  L.push('  Pehli dhulai ke baad: ' + (Math.round(first * 100) / 100) + ' metre');
  L.push('  3-4 dhulai ke baad: ' + (Math.round(after * 100) / 100) + ' metre');
  L.push('  Isliye kapda lena: ' + (Math.round(length * 1.08 * 100) / 100) + ' metre (8% extra)');
  L.push('');
  L.push('Yaad rakho: silai se pehle kapda dho lo - pehle dhome se kapda sikud jata hai aur sila kapda chhota ho jata hai.');
  return L.join('\n');
});

auto('alteration-list', 'Alteration list', 'Cheez | kya karna hai lines - tailor ko dene wali list.', v => {
  const L = ['Alteration list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    rows.push({ n: p[0], w: p[1], when: p[2] || '' });
  });
  if (!rows.length) { L.push('  Format: kurti | lambai kam 2 inch | 3 din'); return L.join('\n'); }
  L.push('  ' + rows.length + ' kaam:');
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': ' + r.w + (r.when ? ' (' + r.when + ')' : '')));
  const urgent = rows.filter(r => /kal|aaj|jaldi|1 din|2 din/i.test(r.when));
  L.push('');
  L.push(urgent.length ? urgent.length + ' kaam jaldi wale hain - pehle wahi do.' : 'Sab kaam normal tareeke se.');
  L.push('Yaad rakho: naap ke waqt kapda pehen kar jao - zubaani "thoda chhota" karne se kapda kharab hota hai.');
  return L.join('\n');
});

auto('pattern-pieces', 'Pieces from cloth', 'Kapde ki lambai aur tukdon ka naap - kitne tukde aayenge, kitna bachega.', v => {
  const L = ['Pieces from cloth:'];
  let cloth = 0, piece = 0, count = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(kapda|cloth|lambai)\s*\|?\s*([0-9.]+)/i);
    if (a) { cloth = Number(a[2]); return; }
    const b = t.match(/^(tukda|piece|naap)\s*\|?\s*([0-9.]+)/i);
    if (b) { piece = Number(b[2]); return; }
    const c = t.match(/^(kitne|count)\s*\|?\s*(\d+)/i);
    if (c) { count = Number(c[2]); return; }
  });
  if (!cloth || !piece) { L.push('  "kapda | 3" (metre) aur "tukda | 0.8" (ek tukde ka naap) likho.'); return L.join('\n'); }
  const fits = Math.floor(cloth / piece);
  L.push('  Kapda: ' + cloth + ' metre | ek tukda: ' + piece + ' metre');
  L.push('  Aayenge: ' + fits + ' tukde');
  L.push('  Bachega: ' + (Math.round((cloth - fits * piece) * 100) / 100) + ' metre');
  if (count) L.push(count <= fits ? '  ' + count + ' tukde chahiye - poore aayenge.' : '  ' + count + ' tukde chahiye - ' + (count - fits) + ' ke liye aur kapda lagega (' + (Math.round((count * piece - cloth) * 100) / 100) + ' metre).');
  L.push('');
  L.push('Yaad rakho: har tukde me silai ke liye 2 inch extra chhodo - warna jodne ki jagah nahi bachti.');
  return L.join('\n');
});
