/* Zama OS - batch 78: new unique rows #701-#710 (kapde, dhulai aur silai ka hisaab) */
auto('wash-plan', 'Dhulai ka plan', 'Kapde ki ginti se sabun, paani aur waqt.', v => {
  const L = ['Dhulai ka plan:'];
  let count = 0, mode = 'hath', people = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kapde|clothes|ginti)\s*\|?\s*(\d+)/i); if (m) { count = Number(m[2]); return; }
    m = t.match(/^(tareeka|mode|kaise)\s*\|?\s*(hath|machine|hand)/i); if (m) { mode = m[2].toLowerCase(); return; }
    m = t.match(/^(log|people)\s*\|?\s*(\d+)/i); if (m) { people = Number(m[2]); return; }
  });
  if (!count) { L.push('  "kapde | 20", "tareeka | hath", "log | 4" lines do.'); return L.join('\n'); }
  const machine = /machine/.test(mode);
  const soap = machine ? Math.max(20, Math.round(count * 5)) : Math.max(15, Math.round(count * 3));
  const water = machine ? Math.round(count * 2.5) : Math.round(count * 3);
  const mins = machine ? 45 + Math.round(count * 1) : 10 + Math.round(count * 3);
  L.push('  ' + count + ' kapde, ' + (machine ? 'machine' : 'hath') + ' se, ' + people + ' log');
  L.push('  Sabun: ' + soap + ' gram | Paani: ' + water + ' litre | Waqt: ' + mins + ' minute');
  L.push('');
  L.push('  Tarteek: safed alag, rangeen alag, aur andar ke kapde alag. Pehle halke rang, phir gehre.');
  L.push('  ' + people + ' log hain to roz ' + Math.round(count / 7) + ' kapde dhona padega - hafte me ek baar sab ikattha karna aasan hai.');
  L.push('  Machine me poora bharna chahiye, aadha bharne se paani aur sabun dono zyada lagta hai.');
  return L.join('\n');
});

auto('soap-dose', 'Sabun kitna', 'Machine ya bucket me detergent kitna daalein.', v => {
  const L = ['Sabun kitna:'];
  let load = 0, mode = 'machine', hardness = 'normal';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kapde|load|ginti)\s*\|?\s*(\d+)/i); if (m) { load = Number(m[2]); return; }
    m = t.match(/^(tareeka|mode)\s*\|?\s*(machine|hath|hand|bucket)/i); if (m) { mode = m[2].toLowerCase(); return; }
    m = t.match(/^(paani|water)\s*\|?\s*(normal|kada|hard)/i); if (m) { hardness = m[2].toLowerCase(); return; }
  });
  if (!load) { L.push('  "kapde | 15", "tareeka | machine", "paani | normal" lines do.'); return L.join('\n'); }
  const machine = /machine/.test(mode);
  let powder = machine ? load * 5 : load * 3;
  if (/kada|hard/.test(hardness)) powder = Math.round(powder * 1.3);
  L.push('  ' + load + ' kapde, ' + (machine ? 'machine' : 'hath se') + ', paani ' + hardness);
  L.push('  Powder: ' + Math.round(powder) + ' gram (' + (Math.round(powder / 10) / 10) + ' chammach ke aas-paas)');
  if (!machine) L.push('  Hath se: pehle paani me ghol lo, phir kapde daalo. Seedha kapde par powder se daag reh jata hai.');
  L.push('  Zyada sabun se kapde kadak hote hain aur paani me jhaag reh jata hai.');
  L.push('');
  L.push('  Kada paani ho to sabun jaldi jhaag nahi deta - thoda zyada lo, ya soda (washing soda) mila do.');
  L.push('  Liquid sabun ho to wahi naap lo jo dabbe par likha hai - har brand ka alag hota hai.');
  return L.join('\n');
});

auto('cost-per-wear', 'Ek baar pehenne ka kharcha', 'Kapde ka daam aur kitni baar pehna - per baar hisaab.', v => {
  const L = ['Ek baar pehenne ka kharcha:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 3) return;
    const price = Number((p[1] || '').replace(/[^\d.]/g, ''));
    const wears = Number((p[2] || '').replace(/[^\d.]/g, ''));
    if (!price || !wears) return;
    rows.push({ name: p[0], price: price, wears: wears });
  });
  if (!rows.length) { L.push('  "kurta | 800 | 100" jaisi lines do (kapda | daam | kitni baar pehna).'); return L.join('\n'); }
  rows.forEach(r => {
    r.per = r.price / r.wears;
    L.push('  ' + r.name + ': ' + r.price + ' rupaye / ' + r.wears + ' baar = ' + (Math.round(r.per * 100) / 100) + ' rupaye per baar');
  });
  rows.sort((a, b) => a.per - b.per);
  L.push('');
  L.push('  Sabse sasta per baar: ' + rows[0].name + ' (' + (Math.round(rows[0].per * 100) / 100) + ' rupaye)');
  L.push('  Mehenga kapda zyada baar pehna jaye to sasta padta hai - daam dekh ke faisla mat karo.');
  L.push('');
  L.push('  Jaldi phatne wale kapde me per-baar kharcha badh jata hai. Silai aur dhulai ka dhyan rakho.');
  return L.join('\n');
});

auto('stitch-cloth-needed', 'Kitna metre kapda', 'Kurta, pant ya kameez ke liye kapda kitna.', v => {
  const L = ['Kitna metre kapda:'];
  let item = '', size = 'M', chaudai = '36';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kapda|item|kya)\s*\|?\s*(.+)$/i); if (m) { item = m[2].trim().toLowerCase(); return; }
    m = t.match(/^(size|naap)\s*\|?\s*(XS|S|M|L|XL|XXL|\d+)/i); if (m) { size = m[2].toUpperCase(); return; }
    m = t.match(/^(chaudai|width)\s*\|?\s*(\d+)/i); if (m) { chaudai = m[2]; return; }
  });
  const SIZES = { XS: 0.85, S: 0.95, M: 1, L: 1.1, XL: 1.2, XXL: 1.3 };
  const f = SIZES[size] || 1;
  const BASE = [
    { k: /kurta|kameez/, m: 2.5, note: 'kurta (poori baah)' },
    { k: /pant|pajama|pajama|trouser/, m: 1.3, note: 'pant' },
    { k: /shirt|kameez/, m: 2.0, note: 'shirt' },
    { k: /saree|blouse/, m: 0.8, note: 'blouse (saree ka fall alag)' },
    { k: /salwar|suit/, m: 2.5, note: 'salwar-suit' },
    { k: /chadar|chaddar|scarf/, m: 1.0, note: 'chadar/dupatta' },
    { k: /frock|dress/, m: 2.2, note: 'frock/dress' }
  ];
  if (!item) {
    L.push('  Kapda likho: kurta, pant, shirt, salwar, frock, chadar, blouse');
    L.push('  Jaise: "kapda | kurta", "size | L", "chaudai | 44"');
    L.push('');
    BASE.forEach(b => L.push('  ' + b.note + ': ' + b.m + ' metre (M size, 36" chaudai)'));
    return L.join('\n');
  }
  const found = BASE.find(b => b.k.test(item));
  if (!found) { L.push('  "' + item + '" ka naap yahan nahi hai. Tailor ko kapde ka naap batao, wo metre bata dega.'); return L.join('\n'); }
  let m = found.m * f;
  if (Number(chaudai) >= 44) m = m * 0.9;
  L.push('  ' + found.note + ', size ' + size + ', chaudai ' + chaudai + ' inch');
  L.push('  Kapda: ' + (Math.round(m * 10) / 10) + ' metre (5% extra ke saath ' + (Math.round(m * 1.05 * 10) / 10) + ')');
  L.push('');
  L.push('  Yeh aam naap hai. Baah zyada lambi ho, ya design me ghair ho to tailor se poochh lo.');
  L.push('  Kapde ki chaudai 44 inch se zyada ho to kam metre lagta hai - dukan par chaudai dekho.');
  return L.join('\n');
});

auto('iron-time', 'Press ka waqt', 'Kitne kapde - kitna minute.', v => {
  const L = ['Press ka waqt:'];
  const items = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const n = Number((p[1] || '').replace(/[^\d]/g, ''));
    if (n) items.push([p[0].toLowerCase(), n]);
  });
  if (!items.length) { L.push('  "shirt | 5", "pant | 3" jaisi lines do.'); return L.join('\n'); }
  const MIN = { shirt: 4, kameez: 4, kurta: 5, pant: 5, pajama: 3, saree: 6, chadar: 3, dupatta: 2, towel: 2, kapda: 3 };
  let total = 0;
  items.forEach(it => {
    const key = Object.keys(MIN).find(k => it[0].includes(k));
    const per = key ? MIN[key] : 4;
    const t = per * it[1];
    total += t;
    L.push('  ' + it[0] + ': ' + it[1] + ' x ' + per + ' minute = ' + t);
  });
  L.push('');
  L.push('  Kul: ' + total + ' minute (' + (Math.round(total / 60 * 10) / 10) + ' ghanta)');
  L.push('  Istri garam hone ka 3-4 minute alag.');
  L.push('');
  L.push('  Pehle patle kapde, phir mote. Istri ko beech me band karke kapde rakho - bijli bachti hai.');
  L.push('  Ek hafte ka press ek saath karo - roz istri garam karne me zyada bijli jati hai.');
  return L.join('\n');
});

auto('stain-steps', 'Daag chhudane ka tareeka', 'Kaunse daag par kya karna hai.', v => {
  const L = ['Daag chhudane ka tareeka:'];
  let stain = '';
  lines(v).forEach(l => { const m = l.match(/^(daag|stain|kya)\s*\|?\s*(.+)$/i); if (m) stain = m[2].trim().toLowerCase(); else if (!l.includes('|')) stain = l.trim().toLowerCase(); });
  const STEPS = [
    { k: /tel|oil|ghee|butter|masala/, s: ['Daag par seedha paani na daalo.', 'Thoda washing powder ya dish soap seedha laga ke 10 minute chhodo.', 'Halke haath se ragdo, phir saaf paani se dho lo.', 'Sukhne se pehle dekho - daag reh gaya to dobara.'] },
    { k: /chai|coffee|tea/, s: ['Turant thanda paani se dho lo.', 'Thoda baking soda ya namak laga ke 5 minute.', 'Phir sabun se dhulai.'] },
    { k: /syahi|ink|pen/, s: ['Kapde ke neeche kaagaz rakho.', 'Doodh ya spirit (rubbing alcohol) thoda-thoda laga ke ragdo.', 'Har baar saaf rui (cotton) badlo, warna daag phailta hai.'] },
    { k: /khoon|blood/, s: ['Sirf THANDA paani - garam paani se daag pakka ho jata hai.', 'Sabun se halke haath se.', 'Sukhne se pehle check karo.'] },
    { k: /pasina|sweat|deodorant/, s: ['Thoda neebu ya sirka laga ke 10 minute.', 'Phir normal dhulai. Bahut purana daag ek baar me nahi jata.'] },
    { k: /geela|mud|keechad|mitti/, s: ['Pehle sukhne do, phir sookha brush karo.', 'Phir sabun se dhulai.'] },
    { k: /rang|paint/, s: ['Sukhne se pehle turant hatao.', 'Andar se bahar ki taraf saaf karo, phir dhulai.'] }
  ];
  const f = STEPS.find(x => x.k.test(stain));
  L.push('  Daag: ' + (stain || '________'));
  L.push('');
  if (!f) { L.push('  Daag likho: tel, chai, syahi, khoon, pasina, mitti, rang'); L.push('  Koi bhi daag ho: pehle thande paani se, phir sabun, aur sukhne se pehle check.'); return L.join('\n'); }
  f.s.forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s));
  L.push('');
  L.push('  Daag purana ho gaya to mushkil hota hai - pehle din hi dho lo. Bleach sab kapdon par mat daalo, rang jata hai.');
  return L.join('\n');
});

auto('tailor-note', 'Tailor ko note', 'Tailor ko dene ke liye naap aur style ka note.', v => {
  const L = ['Tailor ko note:'];
  let item = 'kurta', size = '', style = '';
  const meas = {};
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kapda|item)\s*\|?\s*(.+)$/i); if (m) { item = m[2].trim(); return; }
    m = t.match(/^(size)\s*\|?\s*(.+)$/i); if (m) { size = m[2].trim(); return; }
    m = t.match(/^(style|design)\s*\|?\s*(.+)$/i); if (m) { style = m[2].trim(); return; }
    m = t.match(/^(chhati|chest|kamar|waist|kandha|shoulder|lambai|length|baah|sleeve|gala|neck)\s*\|?\s*(\d+(?:\.\d+)?)/i);
    if (m) meas[m[1].toLowerCase()] = m[2];
  });
  L.push('  Kapda: ' + item + (size ? ' | size: ' + size : '') + (style ? ' | style: ' + style : ''));
  L.push('  Kapde ki metre: ______ | Tarikh dena: ______ | Lene ki tarikh: ______');
  L.push('');
  L.push('  Naap (inch me):');
  const KEYS = ['chhati', 'kamar', 'kandha', 'lambai', 'baah', 'gala'];
  KEYS.forEach(k => L.push('  ' + k + ': ' + (meas[k] || '______')));
  L.push('');
  L.push('  Style me likho: gala ka shape, baah ki lambai, jeb (haan/nahi), aur fitting (tight/normal/dhila).');
  L.push('');
  L.push('  Naap kaise lo: chhati sabse chaudi jagah par, kamar pet ke neeche, baah kandhe se kuhni tak.');
  L.push('  Kapda dene se pehle rate aur tarikh tay karo. Purana kurta saath le jao - wo naap ka sabse acha tareeka hai.');
  return L.join('\n');
});

auto('cloth-life', 'Kapda kitna chalega', 'Dhulai ki ginti se kapde ki umar.', v => {
  const L = ['Kapda kitna chalega:'];
  let washes = 0, quality = 'theek', count = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(dhulai|wash|hafte)\s*\|?\s*(\d+)/i); if (m) { washes = Number(m[2]); return; }
    m = t.match(/^(ginti|kapde|count)\s*\|?\s*(\d+)/i); if (m) { count = Number(m[2]); return; }
    m = t.match(/^(quality|kism|kapda)\s*\|?\s*(achha|theek|ghatiya|good|average|bad)/i); if (m) { quality = m[2].toLowerCase(); return; }
  });
  if (!washes) { L.push('  "dhulai | 2" (hafte me), "kapde | 5", "quality | theek" lines do.'); return L.join('\n'); }
  const life = /achha|good/.test(quality) ? 120 : /ghatiya|bad/.test(quality) ? 50 : 80;
  const months = Math.round(life / (washes * 4.3));
  L.push('  Hafte me ' + washes + ' dhulai | quality: ' + quality);
  L.push('  Kapde ki umar: lagbhag ' + life + ' dhulai = ' + months + ' mahine');
  if (count) L.push('  ' + count + ' kapde hain to ek kapda mahine me ' + Math.round(washes * 4.3 / count) + ' baar dhulta hai.');
  L.push('');
  L.push('  Umar badhane ke 4 tareeke: ulta karke dhona, dhoop me zyada na sukhana, istri me seedha na lagana, aur halka sabun.');
  L.push('  Kapde pehle se phatne lagte hain to silai ki jagah dekh lo - ek chhoti silai kapde ko mahina bacha leti hai.');
  return L.join('\n');
});

auto('sewing-kit-list', 'Silai ka saman', 'Ghar ke silai kit me kya hona chahiye.', v => {
  const L = ['Silai ka saman:'];
  let kaam = '';
  lines(v).forEach(l => { const m = l.match(/^(kaam|kya)\s*\|?\s*(.+)$/i); if (m) kaam = m[2].trim(); });
  L.push('  Kaam: ' + (kaam || 'ghar ki chhoti-moti silai'));
  L.push('');
  L.push('  Zaroori:');
  L.push('  - Sui (badi aur chhoti, dono) - 10');
  L.push('  - Dhaga: safed, kala, aur 2 rangeen');
  L.push('  - Kataichi (kapda katne wali)');
  L.push('  - Button 6-8 (alag size)');
  L.push('  - Hook aur press button (5-5)');
  L.push('  - Rang ke dhaage (chhota dabba)');
  L.push('  - Naapne ka tape');
  L.push('  - Chalk (kapde par nishan lagane ke liye)');
  L.push('  - Khula (khone wala) - 1 chhota, 1 bada');
  L.push('  - Pin cushion ya pin ka dabba');
  L.push('');
  L.push('  Rakho ek dabbe me, dhakkan band. Sui khuli jagah mat chhodo - pair me lagti hai.');
  L.push('  Machine ho to: oil, brush aur spare needle bhi rakho.');
  L.push('  Har mahine ek baar dabba khol ke dekho - dhaga khatam ho to samay par le lo.');
  return L.join('\n');
});

auto('dhulai-sukhai-plan', 'Dhulai aur sukhai', 'Mausam dekh ke dhulai ka plan.', v => {
  const L = ['Dhulai aur sukhai:'];
  let mausam = 'dhoop', count = 0, bahar = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(mausam|weather)\s*\|?\s*(dhoop|dhup|barish|rain|badal|cloud|sardi|winter)/i); if (m) { mausam = m[2].toLowerCase(); return; }
    m = t.match(/^(kapde|ginti)\s*\|?\s*(\d+)/i); if (m) { count = Number(m[2]); return; }
    m = t.match(/^(bahar|outside)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { bahar = m[2].toLowerCase(); return; }
  });
  L.push('  Mausam: ' + mausam + (count ? ' | kapde: ' + count : '') + ' | bahar sukhana: ' + bahar);
  L.push('');
  if (/barish|rain|badal|cloud/.test(mausam)) {
    L.push('  Barish/badal: dhulai aaj mat karo. Ghar ke andar parde par ya fan ke neeche sukhayo.');
    L.push('  Geela kapda 2 din me badbu pakad leta hai - andar sukhate waqt fan chalu rakho.');
    L.push('  ' + (count ? count + ' kapde' : 'Kapde') + ' ikatthe rakh lo, kal dhoop nikalne par dho lena.');
  } else if (/sardi|winter/.test(mausam)) {
    L.push('  Sardi: dhoop me dhulai karo, 11 baje se 3 baje ke beech. Dopahar ki dhoop sabse achi.');
    L.push('  Mote kapde (kambal, jacket) 2 din lagenge - sookhne ke liye jagah pehle se dekho.');
  } else {
    L.push('  Dhoop: dhulai ke liye sabse acha din. Subah dhulai, dopahar me sookh jayega.');
    L.push('  Ulti taraf se sukhayo - rang nahi jaata. Seedhi dhoop me 3 ghante se zyada mat rakho.');
  }
  L.push('');
  if (/haan|yes/.test(bahar)) L.push('  Bahar sukhane se pehle: kide/makdi ke liye jhaad do, aur dhool wali jagah par seedha mat rakho.');
  L.push('  Sukhne ke baad turant utaaro aur teh lo - bahar rehne se dhool aur dhoop dono lagti hai.');
  return L.join('\n');
});
