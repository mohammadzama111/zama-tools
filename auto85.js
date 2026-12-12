/* Zama OS - batch 85: new unique rows #771-#780 (rasoi ka hisaab) */
auto('cook-for-guests', 'Mehman ke liye khana', 'Kitne log - kitna chawal, dal aur sabzi.', v => {
  const L = ['Mehman ke liye khana:'];
  let guests = 0, type = 'aam';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(mehman|log|guests|ginti)\s*\|?\s*(\d+)/i); if (m) { guests = Number(m[2]); return; }
    m = t.match(/^(kism|type|khana)\s*\|?\s*(aam|bada|chhota|dawat|simple)/i); if (m) { type = m[2].toLowerCase(); return; }
  });
  if (!guests) { L.push('  "mehman | 12", "kism | aam" lines do.'); return L.join('\n'); }
  const factor = /dawat|bada/.test(type) ? 1.2 : /simple|chhota/.test(type) ? 0.9 : 1;
  const rice = Math.round(guests * 80 * factor);
  const dal = Math.round(guests * 50 * factor);
  const veg = Math.round(guests * 150 * factor);
  const oil = Math.round(guests * 10 * factor);
  L.push('  ' + guests + ' log, ' + type + ' khana');
  L.push('  Chawal: ' + rice + ' gram (' + (Math.round(rice / 100) / 10) + ' kg)');
  L.push('  Dal: ' + dal + ' gram');
  L.push('  Sabzi: ' + veg + ' gram');
  L.push('  Tel: ' + oil + ' gram | masala: ' + Math.round(guests * 3) + ' chammach');
  L.push('  Roti: ' + (guests * 4) + ' roti (aadha kilo atta ~ 8-10 roti)');
  L.push('');
  L.push('  Hamesha 10% zyada banao - mehman kabhi kam nahi padne chahiye. Bach jaye to kal ka khana.');
  L.push('  ' + guests + ' logon ke liye bartan: ' + guests + ' plate, ' + guests + ' glass, ' + (guests + 4) + ' chammach.');
  return L.join('\n');
});

auto('rice-water-ratio', 'Chawal me paani', 'Kitne chawal me kitna paani.', v => {
  const L = ['Chawal me paani:'];
  let rice = 0, kism = 'aam', mode = 'gas';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(chawal|rice)\s*\|?\s*(\d+)/i); if (m) { rice = Number(m[2]); return; }
    m = t.match(/^(kism|type)\s*\|?\s*(aam|basmati|mota|sella|patla)/i); if (m) { kism = m[2].toLowerCase(); return; }
    m = t.match(/^(chulha|mode)\s*\|?\s*(gas|cooker|induction|pressure)/i); if (m) { mode = m[2].toLowerCase(); return; }
  });
  if (!rice) { L.push('  "chawal | 250" (gram), "kism | aam", "chulha | gas" lines do.'); return L.join('\n'); }
  let ratio = /basmati/.test(kism) ? 1.5 : /sella/.test(kism) ? 2.5 : 2;
  if (/cooker|pressure/.test(mode)) ratio = ratio * 0.9;
  const water = Math.round(rice * ratio);
  L.push('  Chawal: ' + rice + ' gram (' + (Math.round(rice / 250 * 10) / 10) + ' katori)');
  L.push('  Kism: ' + kism + ' | ' + mode);
  L.push('  Paani: ' + water + ' ml (' + (Math.round(water / 240 * 10) / 10) + ' glass)');
  L.push('  Namak: ' + (Math.round(rice / 100) / 2) + ' chhoti chammach');
  L.push('');
  L.push('  Tareeka: paani ubalne ke baad chawal daalo, dhakkan dhak ke dheemi aanch par 10-12 minute.');
  L.push('  Paani poora sookh jaye aur chawal alag-alag dikhe - bas ho gaya. Upar ka paani dekh ke andaza mat lagao.');
  L.push('  Pehli baar me paani thoda kam rakho - kam paani theek ho sakta hai, zyada se chawal chipak jata hai.');
  return L.join('\n');
});

auto('dal-quantity', 'Dal ka hisaab', 'Kitne log - kitni dal aur paani.', v => {
  const L = ['Dal ka hisaab:'];
  let people = 0, kism = 'toor', soak = 'nahi';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(log|people|ginti)\s*\|?\s*(\d+)/i); if (m) { people = Number(m[2]); return; }
    m = t.match(/^(dal|kism|type)\s*\|?\s*(toor|arhar|moong|masoor|chana|rajma|urad)/i); if (m) { kism = m[2].toLowerCase(); return; }
    m = t.match(/^(bhigo|soak)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { soak = m[2].toLowerCase(); return; }
  });
  if (!people) { L.push('  "log | 5", "dal | toor", "bhigo | nahi" lines do.'); return L.join('\n'); }
  const gram = Math.round(people * 45);
  const heavy = /rajma|chana|urad/.test(kism);
  const water = Math.round(gram * (heavy ? 4 : 3));
  L.push('  ' + people + ' log | dal: ' + kism);
  L.push('  Dal: ' + gram + ' gram (' + (Math.round(gram / 100) / 10) + ' kg)');
  L.push('  Paani: ' + water + ' ml');
  L.push('  Namak: ' + (Math.round(people / 2)) + ' chhoti chammach | haldi: ' + (Math.round(people / 3)) + ' chutki');
  L.push('');
  if (heavy) L.push('  Rajma/chana: 6-8 ghante bhigona zaroori, warna pakne me der lagti hai.');
  else if (!/haan|yes/.test(soak)) L.push('  30 minute bhigo do to jaldi pakti hai aur gas bachti hai.');
  L.push('  Cooker me 2-3 whistle, khuli degchi me 25-30 minute. Namak aakhir me - pehle daalne se dal sakht rehti hai.');
  return L.join('\n');
});

auto('chai-quantity', 'Chai ka naap', 'Kitne cup - kitna paani, patti aur doodh.', v => {
  const L = ['Chai ka naap:'];
  let cups = 0, doodh = 'haan', sugar = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(cup|chai|cups|log)\s*\|?\s*(\d+)/i); if (m) { cups = Number(m[2]); return; }
    m = t.match(/^(doodh|milk)\s*\|?\s*(haan|nahi|yes|no|kam|zyada)/i); if (m) { doodh = m[2].toLowerCase(); return; }
    m = t.match(/^(chini|sugar|shakkar)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { sugar = m[2].toLowerCase(); return; }
  });
  if (!cups) { L.push('  "cup | 4", "doodh | haan", "chini | haan" lines do.'); return L.join('\n'); }
  const water = cups * 100;
  const patti = Math.round(cups * 1.2 * 10) / 10;
  L.push('  ' + cups + ' cup chai');
  L.push('  Paani: ' + water + ' ml');
  L.push('  Patti: ' + patti + ' chammach (ek cup par 1.2)');
  if (/haan|yes|kam|zyada/.test(doodh)) L.push('  Doodh: ' + Math.round(cups * (doodh === 'zyada' ? 80 : doodh === 'kam' ? 30 : 50)) + ' ml');
  if (/haan|yes/.test(sugar)) L.push('  Chini: ' + (Math.round(cups * 1.5 * 10) / 10) + ' chammach');
  L.push('');
  L.push('  Tareeka: paani ubalo, patti daalo, 2 minute ubalne do, phir doodh. Ubal ke 3 baar upar aaye to utaar do.');
  L.push('  Patti zyada daalne se kadwi hoti hai - kam se badhana aasan hai.');
  L.push('  Mehmaan aayein to 10% zyada banao.');
  return L.join('\n');
});

auto('masala-ratio', 'Masala ka naap', 'Sabzi ke liye masala kitna.', v => {
  const L = ['Masala ka naap:'];
  let sabzi = 0, log = 0, teekha = 'theek';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(sabzi|gram|kitna)\s*\|?\s*(\d+)/i); if (m) { sabzi = Number(m[2]); return; }
    m = t.match(/^(log|people)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
    m = t.match(/^(teekha|mirch|spice)\s*\|?\s*(kam|theek|zyada)/i); if (m) { teekha = m[2].toLowerCase(); return; }
  });
  if (!sabzi && log) sabzi = log * 150;
  if (!sabzi) { L.push('  "sabzi | 500" (gram) ya "log | 4" lines do. "teekha | theek" bhi.'); return L.join('\n'); }
  const f = sabzi / 500;
  const mirchF = teekha === 'zyada' ? 1.5 : teekha === 'kam' ? 0.5 : 1;
  L.push('  Sabzi: ' + sabzi + ' gram | teekha: ' + teekha);
  L.push('  Tel: ' + Math.round(20 * f) + ' ml');
  L.push('  Jeera/rai: ' + (Math.round(0.5 * f * 10) / 10) + ' chhoti chammach');
  L.push('  Haldi: ' + (Math.round(0.5 * f * 10) / 10) + ' chhoti chammach');
  L.push('  Dhaniya powder: ' + (Math.round(1 * f * 10) / 10) + ' chammach');
  L.push('  Lal mirch: ' + (Math.round(0.5 * f * mirchF * 10) / 10) + ' chammach');
  L.push('  Namak: ' + (Math.round(0.6 * f * 10) / 10) + ' chhoti chammach (aakhir me chakh ke)');
  L.push('  Adrak-lehsun: ' + (Math.round(1 * f * 10) / 10) + ' chammach');
  L.push('');
  L.push('  Namak hamesha aakhir me - sabzi pakne ke baad chakh ke daalo. Pehle zyada dalne se bachcha nahi jata.');
  L.push('  Masala tel me bhunna zaroori hai - kaccha masala swaad nahi deta.');
  return L.join('\n');
});

auto('utensil-count', 'Bartan ki ginti', 'Kitne log - kitne bartan chahiye.', v => {
  const L = ['Bartan ki ginti:'];
  let guests = 0, khana = 'aam';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(mehman|log|ginti)\s*\|?\s*(\d+)/i); if (m) { guests = Number(m[2]); return; }
    m = t.match(/^(khana|kism|type)\s*\|?\s*(aam|dawat|chai|poora)/i); if (m) { khana = m[2].toLowerCase(); return; }
  });
  if (!guests) { L.push('  "mehman | 12", "khana | dawat" lines do.'); return L.join('\n'); }
  L.push('  ' + guests + ' log | ' + khana);
  L.push('');
  L.push('  Plate: ' + guests + ' | Glass: ' + guests + ' | Chammach: ' + (guests + 4));
  if (/dawat|poora/.test(khana)) {
    L.push('  Katori (dal/sabzi): ' + (guests * 2));
    L.push('  Badi plate (serving): 2 | Serving chammach: 2');
    L.push('  Paani ka jug: ' + Math.max(1, Math.ceil(guests / 6)));
  }
  if (/chai/.test(khana)) L.push('  Chai ke liye cup aur chhoti plate: ' + guests);
  L.push('');
  L.push('  ' + (guests > 10 ? guests - 10 : 0) + ' extra plate rakho - koi toot jaye ya koi aur aa jaye.');
  L.push('  Khane se pehle ginti karke rakh lo, baad me dhoondhna nahi padega.');
  L.push('  Bartan dhone ka hisaab: ' + guests + ' log = lagbhag ' + (guests * 15) + ' minute ka kaam, do logon me aadha.');
  return L.join('\n');
});

auto('gas-vs-induction', 'Gas ya bijli', 'Kaunse se khana banana sasta.', v => {
  const L = ['Gas ya bijli:'];
  let cylinder = 0, gasDays = 0, unitRate = 0, watt = 2000, hours = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(cylinder|gas)\s*\|?\s*(\d+)/i); if (m) { cylinder = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { gasDays = Number(m[2]); return; }
    m = t.match(/^(unit|rate|bijli)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { unitRate = Number(m[2]); return; }
    m = t.match(/^(watt|power)\s*\|?\s*(\d+)/i); if (m) { watt = Number(m[2]); return; }
    m = t.match(/^(ghante|hours)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { hours = Number(m[2]); return; }
  });
  if (!cylinder || !gasDays) { L.push('  "cylinder | 900" (daam), "din | 30" (kitne din chala), "unit | 7" (per unit bijli) lines do.'); return L.join('\n'); }
  const gasPerDay = Math.round(cylinder / gasDays * 100) / 100;
  const unitsPerDay = (watt / 1000) * hours;
  const elecPerDay = Math.round(unitsPerDay * (unitRate || 7) * 100) / 100;
  L.push('  Gas: ' + cylinder + ' rupaye / ' + gasDays + ' din = ' + gasPerDay + ' rupaye roz');
  L.push('  Induction: ' + watt + 'W x ' + hours + ' ghanta = ' + unitsPerDay + ' unit = ' + elecPerDay + ' rupaye roz');
  L.push('');
  L.push('  ' + (gasPerDay < elecPerDay ? 'Gas sasta hai (' + (Math.round((elecPerDay - gasPerDay) * 100) / 100) + ' rupaye roz bachta hai).' : 'Bijli sasta hai (' + (Math.round((gasPerDay - elecPerDay) * 100) / 100) + ' rupaye roz bachta hai).'));
  L.push('  Mahine ka farq: ' + Math.abs(Math.round((gasPerDay - elecPerDay) * 30)) + ' rupaye.');
  L.push('');
  L.push('  Yaad rakho: gas ka cylinder ek saath bhaari paisa mangta hai, bijli mahine me thoda-thoda. Roti gas par achi banti hai, chai-paani induction par tez.');
  L.push('  Rate apne bill aur cylinder ke daam se badal ke dekho - yahan andaza hai.');
  return L.join('\n');
});

auto('tiffin-plan', 'Tiffin ka plan', 'Hafte ka tiffin - kya-kya rakhein.', v => {
  const L = ['Tiffin ka plan:'];
  let din = 6, kism = 'school', subzi = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { din = Number(m[2]); return; }
    m = t.match(/^(kism|type)\s*\|?\s*(school|office|safar|travel)/i); if (m) { kism = m[2].toLowerCase(); return; }
    m = t.match(/^(sabzi|veg)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { subzi = m[2].toLowerCase(); return; }
  });
  const OPT = [
    ['Roti + sabzi + achar', 'roti subah banao, sabzi raat ki bachi hui'],
    ['Poha / upma', '15 minute me taiyar'],
    ['Paratha + dahi', 'paratha jam ke rakho'],
    ['Chawal + dal', 'dal alag dabbe me'],
    ['Idli / dosa', 'batter raat ko taiyar'],
    ['Puri + aloo', 'safar ke liye behtar'],
    ['Sandwich / bun', 'jaldi ban jata hai'],
    ['Khichdi', 'pet ke liye halka']
  ];
  L.push('  ' + kism + ' tiffin | ' + din + ' din');
  L.push('');
  for (let i = 0; i < din; i++) {
    const o = OPT[i % OPT.length];
    L.push('  Din ' + (i + 1) + ': ' + o[0] + ' - ' + o[1]);
  }
  L.push('');
  if (/travel|safar/.test(kism)) L.push('  Safar me: geele tiffin se bachao, sukha khana (puri, paratha, thepla) le jao.');
  else L.push('  Tiffin me sabzi ka paani alag rakho - roti geele se kharab hoti hai.');
  L.push('  ' + (subzi === 'nahi' ? 'Sabzi nahi chahiye to dahi, achar aur salad se kaam chalao.' : 'Har tiffin me ek sabzi/fruit rakho - bhookh control me rehti hai.'));
  L.push('  Raat ko taiyari: agle din ka sookha saman nikaal lo, subah 10 minute bachte hain.');
  return L.join('\n');
});

auto('food-waste-check', 'Khana kharab hone se bachao', 'Kya pehle khatam karna hai.', v => {
  const L = ['Khana kharab hone se bachao:'];
  const items = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const days = Number((p[1] || '').replace(/[^\d]/g, ''));
    items.push({ name: p[0], days: isNaN(days) ? 0 : days });
  });
  if (!items.length) { L.push('  "doodh | 2" jaisi lines do (cheez | kitne din purani).'); return L.join('\n'); }
  const LIFE = [
    { k: /doodh|milk|dahi|curd|paneer/, d: 2 },
    { k: /sabzi|tamatar|palak|dhaniya|bhindi/, d: 3 },
    { k: /khana|dal|sabzi pakki|chawal pakka|roti/, d: 2 },
    { k: /murgi|chicken|mutton|fish|ande/, d: 1 },
    { k: /achar|papad|namkeen/, d: 60 },
    { k: /atta|chawal|dal sookhi|masala/, d: 90 }
  ];
  items.forEach(it => {
    const f = LIFE.find(x => x.k.test(it.name.toLowerCase()));
    it.life = f ? f.d : 5;
  });
  items.sort((a, b) => (b.days / b.life) - (a.days / a.life));
  L.push('  Pehle khatam karo (purana/risk wala upar):');
  items.forEach(it => {
    const left = it.life - it.days;
    L.push('  ' + it.name + ': ' + it.days + ' din purana, umar ' + it.life + ' din -> ' + (left > 0 ? left + ' din bache' : 'KHATAM karo ya phenko'));
  });
  L.push('');
  const bad = items.filter(it => it.days >= it.life);
  if (bad.length) L.push('  ' + bad.length + ' cheez umar se zyada - phenk do. Bimar hone ka kharcha khane se mehnga hai.');
  L.push('  Doodh/sabzi/pakka khana 2-3 din me khatam karo. Sookhi cheez lambi chalti hai.');
  L.push('  Hafta me ek baar fridge check karo aur bachi hui cheez se pehle khana banao.');
  return L.join('\n');
});

auto('kitchen-stock-list', 'Rasoi ka stock', 'Kaunsi cheez khatam ho rahi hai.', v => {
  const L = ['Rasoi ka stock:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 3) return;
    const left = Number((p[1] || '').replace(/[^\d.]/g, ''));
    const perDay = Number((p[2] || '').replace(/[^\d.]/g, ''));
    if (!perDay) return;
    rows.push({ name: p[0], left: left || 0, perDay: perDay });
  });
  if (!rows.length) { L.push('  "cheeni | 1.5 | 0.1" jaisi lines do (cheez | kitna bacha (kg) | roz kitna lagta hai).'); return L.join('\n'); }
  rows.forEach(r => { r.days = Math.floor(r.left / r.perDay); });
  rows.sort((a, b) => a.days - b.days);
  L.push('  Pehle khatam hone wala upar:');
  rows.forEach(r => L.push('  ' + r.name + ': ' + r.left + ' bacha, roz ' + r.perDay + ' -> ' + r.days + ' din'));
  L.push('');
  const soon = rows.filter(r => r.days <= 7);
  if (soon.length) {
    L.push('  Is hafte lena hai (' + soon.length + '):');
    soon.forEach(r => L.push('  - ' + r.name));
  } else L.push('  Is hafte kuch khatam nahi ho raha.');
  L.push('');
  L.push('  Ek list banao aur mahine me ek baar saath kharido - baar-baar dukan jane se zyada kharcha hota hai.');
  L.push('  Cheez ke khatam hone se 5 din pehle le lo - "kal lenge" me mehnga pad jata hai.');
  return L.join('\n');
});
