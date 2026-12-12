/* Zama OS - batch 75: new unique rows #669-#678 (bijli ka meter aur bill) */
auto('meter-units', 'Meter ke unit', 'Do reading se kitne unit lage.', v => {
  const L = ['Meter ke unit:'];
  let prev = 0, now = 0, days = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(pichhli|pehle|prev)\s*\|?\s*(\d+)/i); if (m) { prev = Number(m[2]); return; }
    m = t.match(/^(abhi|now|aaj)\s*\|?\s*(\d+)/i); if (m) { now = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  if (!prev || !now) { L.push('  "pichhli | 4520", "abhi | 4710", "din | 30" lines do.'); return L.join('\n'); }
  const units = now - prev;
  if (units < 0) { L.push('  Reading ulti hai - meter ghum gaya ya reading galat likhi. Meter dobara padho.'); return L.join('\n'); }
  L.push('  Pichhli: ' + prev + ' | abhi: ' + now);
  L.push('  Unit: ' + units + ' (' + days + ' din me)');
  L.push('  Roz ka ausat: ' + (Math.round(units / days * 10) / 10) + ' unit');
  L.push('  Mahine (30 din) ka andaza: ' + Math.round(units / days * 30) + ' unit');
  L.push('');
  L.push('  Meter ki reading har mahine usi tarikh ko lo - tab hisaab milata hai.');
  L.push('  Reading me sirf black ank likho, red ank (decimal) nahi.');
  return L.join('\n');
});

auto('bill-estimate', 'Bill kitna aayega', 'Unit aur rate se bill ka andaza.', v => {
  const L = ['Bill kitna aayega:'];
  let units = 0, rate = 0, fixed = 0, duty = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(unit|units)\s*\|?\s*(\d+)/i); if (m) { units = Number(m[2]); return; }
    m = t.match(/^(rate|per\s*unit)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { rate = Number(m[2]); return; }
    m = t.match(/^(fixed|fix)\s*\|?\s*(\d+)/i); if (m) { fixed = Number(m[2]); return; }
    m = t.match(/^(duty|tax|surcharge)\s*\|?\s*(\d+)/i); if (m) { duty = Number(m[2]); return; }
  });
  if (!units) { L.push('  "unit | 210", "rate | 5.5", "fixed | 60", "duty | 8" lines do (rate apne bill se lo).'); return L.join('\n'); }
  const energy = units * (rate || 5);
  const dutyAmt = energy * duty / 100;
  const total = energy + dutyAmt + fixed;
  L.push('  Unit: ' + units + ' x ' + (rate || 5) + ' = ' + Math.round(energy) + ' rupaye');
  if (duty) L.push('  Duty ' + duty + '%: ' + Math.round(dutyAmt) + ' rupaye');
  if (fixed) L.push('  Fixed charge: ' + fixed + ' rupaye');
  L.push('  Andaza bill: ' + Math.round(total) + ' rupaye');
  L.push('  Ek unit ka asli kharcha: ' + (Math.round(total / units * 100) / 100) + ' rupaye');
  L.push('');
  L.push('  Rate aur fixed charge apne purane bill se lo - har jagah alag hote hain. Slab wale rate me har unit ka daam badalta hai.');
  L.push('  Bill andaze se 10% zyada aa jaye to meter reading aur bill ki tarikh check karo.');
  return L.join('\n');
});

auto('bill-vs-units', 'Bill aur unit milao', 'Bill ka paisa aur unit - per unit rate sahi hai?', v => {
  const L = ['Bill aur unit milao:'];
  let bill = 0, units = 0, prevRate = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(bill|rakam)\s*\|?\s*(\d+)/i); if (m) { bill = Number(m[2]); return; }
    m = t.match(/^(unit|units)\s*\|?\s*(\d+)/i); if (m) { units = Number(m[2]); return; }
    m = t.match(/^(purana|pichhla|old)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { prevRate = Number(m[2]); return; }
  });
  if (!bill || !units) { L.push('  "bill | 1450", "unit | 210", "purana | 6.2" (per unit) lines do.'); return L.join('\n'); }
  const per = bill / units;
  L.push('  Bill: ' + bill + ' | unit: ' + units + ' -> ' + (Math.round(per * 100) / 100) + ' rupaye per unit');
  if (prevRate) {
    const diff = per - prevRate;
    L.push('  Pehle: ' + prevRate + ' per unit | farq: ' + (Math.round(diff * 100) / 100));
    if (diff > 0.5) L.push('  Rate badh gaya hai. Bill ke peeche slab aur duty dekho, ya office me poocho.');
    else L.push('  Rate theek hai - bill zyada aaya to unit zyada lage hain.');
  }
  L.push('');
  L.push('  Bill me yeh teen cheezein dekho: unit kitne, rate/slab, aur fixed + duty. Inme se koi bhi badla ho to bill badhta hai.');
  L.push('  Unit zyada lage hain to ghar me kya chala - ' + (units > 300 ? 'AC/cooler/heater sabse zyada khate hain.' : 'fridge, pump aur light ka hisaab dekho.'));
  return L.join('\n');
});

auto('two-month-compare', 'Do mahine ka bill', 'Pichhle aur is mahine ke bill me farq kyun.', v => {
  const L = ['Do mahine ka bill:'];
  let a = 0, b = 0, ua = 0, ub = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(purana|pichhla|a)\s*\|?\s*(\d+)/i); if (m) { a = Number(m[2]); return; }
    m = t.match(/^(naya|is|b)\s*\|?\s*(\d+)/i); if (m) { b = Number(m[2]); return; }
    m = t.match(/^(unit\s*purana|ua)\s*\|?\s*(\d+)/i); if (m) { ua = Number(m[2]); return; }
    m = t.match(/^(unit\s*naya|ub)\s*\|?\s*(\d+)/i); if (m) { ub = Number(m[2]); return; }
  });
  if (!a || !b) { L.push('  "purana | 1200", "naya | 1580" lines do. Unit bhi ho to: "unit purana | 180", "unit naya | 240".'); return L.join('\n'); }
  const diff = b - a;
  L.push('  Purana: ' + a + ' | naya: ' + b + ' | farq: ' + (diff >= 0 ? '+' : '') + diff + ' rupaye (' + Math.round(diff / a * 100) + '%)');
  if (ua && ub) {
    L.push('  Unit: ' + ua + ' -> ' + ub + ' (' + (ub - ua >= 0 ? '+' : '') + (ub - ua) + ')');
    const rateA = a / ua, rateB = b / ub;
    L.push('  Per unit: ' + (Math.round(rateA * 100) / 100) + ' -> ' + (Math.round(rateB * 100) / 100));
    if (Math.abs(rateB - rateA) > 0.4) L.push('  Farq rate me hai, unit me nahi - slab badla ya duty badhi.');
    else L.push('  Farq unit me hai - kisi cheez ka istemal badha.');
  }
  L.push('');
  if (diff > a * 0.25) L.push('  Bill 25% se zyada badha hai. Ghar me naya appliance, mausam (garmi/sardi), ya meter ki galti - teenon dekho.');
  else L.push('  Farq theek hadd me hai.');
  L.push('  Do mahine ke bill saath rakho - farq ka karan wahin se pakad me aata hai.');
  return L.join('\n');
});

auto('bill-budget-plan', 'Bill ka budget', 'Bill itna hi aaye - roz kitne unit chal sakte hain.', v => {
  const L = ['Bill ka budget:'];
  let budget = 0, rate = 0, days = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(budget|bill|rakam)\s*\|?\s*(\d+)/i); if (m) { budget = Number(m[2]); return; }
    m = t.match(/^(rate|per\s*unit)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { rate = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  if (!budget) { L.push('  "budget | 1000", "rate | 6.5", "din | 30" lines do.'); return L.join('\n'); }
  const r = rate || 6;
  const units = Math.floor(budget / r);
  L.push('  Budget: ' + budget + ' rupaye | rate: ' + r + ' per unit');
  L.push('  Unit ki chhoot: ' + units + ' unit mahine me');
  L.push('  Roz: ' + (Math.round(units / days * 10) / 10) + ' unit');
  L.push('');
  L.push('  Roz ke ' + (Math.round(units / days * 10) / 10) + ' unit me kya chal sakta hai:');
  L.push('  - LED bulb 9W, 5 ghante = 0.045 unit (ek din)');
  L.push('  - Fan 75W, 8 ghante = 0.6 unit');
  L.push('  - Fridge 24 ghante = 1 unit ke aas-paas');
  L.push('  - Cooler 200W, 6 ghante = 1.2 unit');
  L.push('');
  L.push('  Roz ke unit likho - mahine ke aakhir me pata chalega kahan se bill badh raha hai.');
  L.push('  Budget se upar ja rahe ho to pehle fan/pump ki ghadiyan kam karo, naya appliance sabse aakhir me.');
  return L.join('\n');
});

auto('reading-days', 'Reading ki tarikh', 'Do reading ke beech kitne din - hisaab sahi hai?', v => {
  const L = ['Reading ki tarikh:'];
  let d1 = null, d2 = null, u1 = 0, u2 = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(pichhli|pehle)\s*\|?\s*(.+)$/i);
    if (m) { const g = m[2].match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/); if (g) { const y = g[3] ? (Number(g[3]) < 100 ? 2000 + Number(g[3]) : Number(g[3])) : new Date().getFullYear(); d1 = new Date(y, Number(g[2]) - 1, Number(g[1])); } u1 = Number((m[2].match(/(\d{3,6})\s*$/) || [0, 0])[1]) || u1; return; }
    m = t.match(/^(abhi|aaj)\s*\|?\s*(.+)$/i);
    if (m) { const g = m[2].match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/); if (g) { const y = g[3] ? (Number(g[3]) < 100 ? 2000 + Number(g[3]) : Number(g[3])) : new Date().getFullYear(); d2 = new Date(y, Number(g[2]) - 1, Number(g[1])); } u2 = Number((m[2].match(/(\d{3,6})\s*$/) || [0, 0])[1]) || u2; return; }
    m = t.match(/^(unit\s*pichhli|u1)\s*\|?\s*(\d+)/i); if (m) { u1 = Number(m[2]); return; }
    m = t.match(/^(unit\s*abhi|u2)\s*\|?\s*(\d+)/i); if (m) { u2 = Number(m[2]); return; }
  });
  if (!d1 || !d2) { L.push('  "pichhli | 10/11", "abhi | 10/12" lines do, ya saath me "unit pichhli | 4520", "unit abhi | 4710".'); return L.join('\n'); }
  const days = Math.round((d2 - d1) / 86400000);
  L.push('  Pichhli reading: ' + d1.getDate() + '/' + (d1.getMonth() + 1) + ' | abhi: ' + d2.getDate() + '/' + (d2.getMonth() + 1));
  L.push('  Din: ' + days);
  if (u1 && u2) {
    const units = u2 - u1;
    L.push('  Unit: ' + units + ' | roz: ' + (Math.round(units / days * 10) / 10));
    L.push('  Poora mahina (30 din): ' + Math.round(units / days * 30) + ' unit');
  }
  L.push('');
  if (days < 25) L.push('  Reading 25 din se kam ka hai - bill ka andaza kam aayega, par agla bill bada aayega.');
  else if (days > 35) L.push('  Reading 35 din se zyada ka hai - is mahine bill zyada dikhega, ghabrao mat.');
  else L.push('  Reading ka gap theek hai.');
  L.push('  Meter wale ko reading lene aaye to saamne se dekho aur apni copy me likh lo.');
  return L.join('\n');
});

auto('pay-bill-checklist', 'Bill bharne ka tareeka', 'Bijli ka bill bharne se pehle 6 cheezein.', v => {
  const L = ['Bill bharne ka tareeka:'];
  let bill = 0, lastDay = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(bill|rakam)\s*\|?\s*(\d+)/i); if (m) { bill = Number(m[2]); return; }
    m = t.match(/^(aakhri|due|tarikh)\s*\|?\s*(.+)$/i); if (m) { lastDay = m[2].trim(); return; }
  });
  L.push('  Bill: ' + (bill || '______') + (lastDay ? ' | aakhri tarikh: ' + lastDay : ''));
  L.push('');
  L.push('  1. Bill par consumer number, naam aur pata milao - padosi ka bill bhar dena aam galti hai.');
  L.push('  2. Unit aur amount dekho, aur pichhle mahine se milao.');
  L.push('  3. Purana baaki (arrear) hai kya - wo alag se judta hai.');
  L.push('  4. Aakhri tarikh se pehle bharo - late fee lagti hai.');
  L.push('  5. UPI/app se bharo to receipt screenshot rakho; counter par bharo to pakki raseed lo.');
  L.push('  6. Bharne ke 2 din baad bill dekho - "paid" dikh raha hai kya.');
  L.push('');
  L.push('  Dhyan: "bijli vibhag se hoon, bill kat raha hai, is number par paisa bhejo" - yeh dhokha hai. Sirf official app, site, ya bijli office ke counter se bharo.');
  L.push('  Kisi ko OTP ya ATM pin mat batao, chahe wo khud ko officer bole.');
  return L.join('\n');
});

auto('meter-fault-signs', 'Meter kharab hai kya', 'Meter ki galti kab samajh aati hai.', v => {
  const L = ['Meter kharab hai kya:'];
  let units = 0, ghar = 'band';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(unit|units)\s*\|?\s*(\d+)/i); if (m) { units = Number(m[2]); return; }
    m = t.match(/^(sab\s*band|ghar)\s*\|?\s*(band|chalu|off|on)/i); if (m) { ghar = m[2].toLowerCase(); return; }
  });
  L.push('  Unit: ' + (units || '______') + ' | ghar ka sab saman: ' + ghar);
  L.push('');
  L.push('  Meter ki galti ke 5 sanket:');
  L.push('  1. Sab band hone par bhi meter ghumta hai - meter ya wiring ki galti.');
  L.push('  2. Reading pehle se kam ho gayi (meter ulta ghum gaya).');
  L.push('  3. Unit pichhle mahine se achanak 2 guna - jabki istemal wahi hai.');
  L.push('  4. Meter par daraar, jalne ki badbu, ya awaaz.');
  L.push('  5. Kisi aur ke ghar ka connection aapke meter se juda ho (wiring check karwao).');
  L.push('');
  if (units && units > 500) L.push('  ' + units + ' unit bahut zyada hai - pehle apne appliance ka hisaab dekho, phir meter check karwao.');
  L.push('  Sab band karke meter dekho: 1 ghante me ek unit bhi na ghume to meter theek hai.');
  L.push('  Shikayat bijli office me likh ke do aur ek copy apne paas rakho. Meter test karwane ki fees lagti hai - poochh lo.');
  return L.join('\n');
});

auto('bill-complaint-text', 'Bill ki shikayat', 'Bijli office ko shikayat ka text.', v => {
  const L = ['Bill ki shikayat:'];
  let name = '', cno = '', bill = '', problem = 'zyada bill', day = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(naam|name)\s*\|?\s*(.+)$/i); if (m) { name = m[2].trim(); return; }
    m = t.match(/^(consumer|kramank|cno)\s*\|?\s*(.+)$/i); if (m) { cno = m[2].trim(); return; }
    m = t.match(/^(bill|rakam)\s*\|?\s*(.+)$/i); if (m) { bill = m[2].trim(); return; }
    m = t.match(/^(samasya|problem|kya)\s*\|?\s*(.+)$/i); if (m) { problem = m[2].trim(); return; }
    m = t.match(/^(din|tarikh)\s*\|?\s*(.+)$/i); if (m) { day = m[2].trim(); return; }
  });
  L.push('  Sevak,\n  Adhyaksh / Abhiyanta,\n  Vidyut Vitran Khand, ____________\n');
  L.push('  Vishay: ' + problem + ' ke baare me shikayat.\n');
  L.push('  Mahoday,');
  L.push('  Main ' + (name || '____________') + ', consumer number ' + (cno || '____________') + ', ka nivasi hoon. ' +
    (bill ? 'Mujhe ' + bill + ' rupaye ka bill aaya hai' : 'Mera bill') + ' jo mere pichhle mahine ke istemal se mel nahi khata. ' +
    'Ghar me istemal pehle jaisa hi hai.');
  if (day) L.push('  Yeh baat maine ' + day + ' ko office me batai thi, ab tak koi jawab nahi aaya.');
  L.push('  Kripya meter ki jaanch karwa ke bill sudharne ki kripa karein. Meter reading ki copy aur pichhle 3 bill saath lagaye hain.\n');
  L.push('  Dhanyavaad,\n  ' + (name || '____________') + '\n  Tarikh: ____________   Mobile: ____________');
  L.push('');
  L.push('  Do copy banao. Office me jama karke receipt ya "mil gaya" likhi copy le lo - bina receipt shikayat aage nahi badhti.');
  L.push('  Online portal par bhi shikayat daal sakte ho - wahan complaint number milta hai, usse follow-up aasan hota hai.');
  return L.join('\n');
});

auto('load-calculation', 'Kitna load hai', 'Ghar ke appliance ka total load (kW).', v => {
  const L = ['Kitna load hai:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const w = Number((p[1] || '').replace(/[^\d.]/g, ''));
    const n = Number((p[2] || '1').replace(/[^\d]/g, '')) || 1;
    if (!w) return;
    rows.push({ name: p[0], w: w, n: n });
  });
  if (!rows.length) { L.push('  "fan | 75 | 3" jaisi lines do (cheez | watt | kitne).'); return L.join('\n'); }
  let total = 0;
  rows.forEach(r => { const t = r.w * r.n; total += t; L.push('  ' + r.name + ': ' + r.n + ' x ' + r.w + 'W = ' + t + 'W'); });
  L.push('');
  L.push('  Kul load: ' + (Math.round(total / 100) / 10) + ' kW');
  L.push('  Sanctioned load chahiye: ' + (Math.ceil(total / 1000 * 10) / 10) + ' kW se thoda zyada');
  L.push('');
  L.push('  Sab ek saath mat chalao - mota appliance (press, pump, AC) alag-alag waqt par chalao.');
  L.push('  Purana ghar ho to wire aur MCB ki capacity electrician se check karwao. Zyada load se taar garam hoti hai.');
  L.push('  Sanctioned load badhwane ke liye bijli office me form dete hain, fees lagti hai. Pehle apna asli load jaan lo.');
  return L.join('\n');
});
