/* Zama OS - batch 94: new unique rows #861-#870 (ghar aur sehat ka hisaab) */
auto('debt-payoff-order', 'Karza pehle kaunsa', 'Karze aur mahine ka paisa do - kis karze ko pehle band karna hai, saaf order.', v => {
  const debts = [];
  let monthly = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(mahina|monthly|paisa)\s*\|?\s*(\d+)/i); if (m) { monthly = Number(m[2]); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const amt = Number((p[1] || '').replace(/[^\d.]/g, ''));
    if (!amt) return;
    debts.push({ name: p[0], amt: amt, rate: Number((p[2] || '0').replace(/[^\d.]/g, '')) || 0 });
  });
  if (!debts.length) return 'Aise likho:\nmonthly | 3000\nBike loan | 40000 | 18\nDost ka udhaar | 5000 | 0';
  if (!monthly) return 'Ek line me mahine ka kitna paisa de sakte ho likho: monthly | 3000';
  const total = debts.reduce((a, b) => a + b.amt, 0);
  const L = ['Total karza: ' + total + ' rupaye | mahine ka paisa: ' + monthly + ' rupaye', ''];
  function sim(list) {
    let left = list.map(d => ({ name: d.name, amt: d.amt, rate: d.rate }));
    let m = 0, log = [];
    while (left.length && m < 600) {
      m++;
      let pot = monthly;
      left = left.filter(d => { d.amt = d.amt + (d.amt * d.rate / 100 / 12); return d.amt > 0; });
      for (const d of left) {
        if (pot <= 0) break;
        const pay = Math.min(pot, d.amt);
        d.amt -= pay; pot -= pay;
        if (d.amt < 1) { log.push(d.name + ' - mahina ' + m + ' me band'); d.amt = 0; }
      }
      left = left.filter(d => d.amt > 0);
      if (m > 599) break;
    }
    return { months: m, log: log };
  }
  const byRate = debts.slice().sort((a, b) => b.rate - a.rate);
  const bySize = debts.slice().sort((a, b) => a.amt - b.amt);
  const s1 = sim(byRate), s2 = sim(bySize);
  L.push('Sabse pehle zyada byaaj wala (avalanche) - paisa sabse kam lagega:');
  byRate.forEach((d, i) => L.push('  ' + (i + 1) + '. ' + d.name + ' (' + d.amt + ' rupaye, ' + d.rate + '% saalana)'));
  s1.log.forEach(x => L.push('     ' + x));
  L.push('  Poore ' + s1.months + ' mahine.');
  L.push('');
  L.push('Sabse chhota pehle (snowball) - jaldi khushi milti hai:');
  bySize.forEach((d, i) => L.push('  ' + (i + 1) + '. ' + d.name + ' (' + d.amt + ' rupaye)'));
  s2.log.forEach(x => L.push('     ' + x));
  L.push('  Poore ' + s2.months + ' mahine.');
  L.push('');
  L.push('Fark ' + Math.max(0, s2.months - s1.months) + ' mahine ka - byaaj bachana hai to upar wala order lo, himmat chahiye to neeche wala.');
  L.push('Har karze par kam se kam itna zaroor do ki byaaj se zyada ghate, warna karza kabhi khatam nahi hoga.');
  L.push('Sabse mehnga karza (credit card, sahukaar) sabse pehle - 24-36% byaaj sab kha jata hai.');
  return L.join('\n');
});
auto('medicine-stock-days', 'Dawa kab khatam', 'Kitni goliyaan bachi hain - kab khatam hongi aur kab nayi lani hai.', v => {
  const rows = [];
  let start = new Date();
  lines(v).forEach(l => {
    let m = l.match(/^(aaj|start|shuru)\s*\|?\s*(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/i);
    if (m) { let y = Number(m[4]); if (y < 100) y += 2000; start = new Date(y, Number(m[3]) - 1, Number(m[2])); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const tabs = Number((p[1] || '').replace(/[^\d.]/g, ''));
    const per = Number((p[2] || '').replace(/[^\d.]/g, ''));
    if (!tabs || !per) return;
    rows.push({ name: p[0], tabs: tabs, per: per });
  });
  if (!rows.length) return 'Aise likho:\naaj | 13/12/2026\nBP ki dawa | 20 | 1\nVitamin | 10 | 2';
  const L = ['Aaj: ' + start.getDate() + '/' + (start.getMonth() + 1) + '/' + start.getFullYear(), ''];
  const soon = [];
  rows.forEach(r => {
    const days = Math.floor(r.tabs / r.per);
    const end = new Date(start.getTime() + days * 86400000);
    const refill = new Date(end.getTime() - 5 * 86400000);
    L.push(r.name + ': ' + r.tabs + ' goli, roz ' + r.per + ' -> ' + days + ' din');
    L.push('  Khatam: ' + end.getDate() + '/' + (end.getMonth() + 1) + '/' + end.getFullYear());
    L.push('  Nayi lani hai: ' + refill.getDate() + '/' + (refill.getMonth() + 1) + '/' + refill.getFullYear() + ' se pehle');
    if (days <= 7) soon.push(r.name + ' (' + days + ' din)');
  });
  L.push('');
  if (soon.length) L.push('Turant lani hai: ' + soon.join(', ') + '.');
  else L.push('Sab theek hai - koi dawa 7 din me khatam nahi ho rahi.');
  L.push('Dawa beech me band na karo, khaas kar BP, sugar aur TB ki - doctor se poochho.');
  L.push('Ghar me 5 din ka extra stock rakho (barish aur bimaari me dukaan band milti hai).');
  return L.join('\n');
});
auto('doctor-visit-notes', 'Doctor ko kya batao', 'Taklif, kab se aur dawa likho - doctor ko dikhane wala ek page ban jayega.', v => {
  const sym = [], meds = [], qs = [];
  let name = '', age = '';
  lines(v).forEach(l => {
    let m = l.match(/^(naam)\s*\|?\s*(.+)$/i); if (m) { name = m[2].trim(); return; }
    m = l.match(/^(umar|age)\s*\|?\s*(.+)$/i); if (m) { age = m[2].trim(); return; }
    m = l.match(/^(taklif|symptom|dard)\s*\|?\s*(.+)$/i); if (m) { sym.push(m[2].trim()); return; }
    m = l.match(/^(dawa|medicine)\s*\|?\s*(.+)$/i); if (m) { meds.push(m[2].trim()); return; }
    m = l.match(/^(sawal|question)\s*\|?\s*(.+)$/i); if (m) { qs.push(m[2].trim()); return; }
  });
  if (!sym.length && !meds.length) return 'Aise likho:\ntaklif | sar dard 3 din se, subah zyada\n taklif | chakkar aata hai\ndawa | Paracetamol 500, 2 din se\nsawal | kya khoon ki jaanch karani hai?';
  const L = ['DOCTOR KE LIYE NOTE', (name ? 'Naam: ' + name : 'Naam: ________') + (age ? ' | Umar: ' + age : ''), ''];
  L.push('Taklif:');
  if (sym.length) sym.forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s));
  else L.push('  (kuch nahi likha)');
  L.push('');
  L.push('Abhi chal rahi dawa:');
  if (meds.length) meds.forEach(m => L.push('  - ' + m));
  else L.push('  - koi nahi');
  L.push('');
  L.push('Sawal:');
  const q = qs.length ? qs : ['Kya jaanch karani hai?', 'Dawa kitne din leni hai?', 'Kya parhez rakhna hai?', 'Kab dobara dikhana hai?'];
  q.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x));
  L.push('');
  L.push('Doctor ke jawab (wahan likh lo):');
  L.push('  Bimari: ______________________');
  L.push('  Dawa aur time: ______________________');
  L.push('  Agli visit: ______________________');
  L.push('Photo kheencho - parchi kho jati hai.');
  return L.join('\n');
});
auto('blood-donation-gap', 'Khoon kab de sakte ho', 'Pichli baar khoon diya tha - agli baar kab de sakte ho aur kya dekhna hai.', v => {
  let last = null, type = 'whole', weight = 0, hb = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(last|pichli|aakhri)\s*\|?\s*(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/i);
    if (m) { let y = Number(m[4]); if (y < 100) y += 2000; last = new Date(y, Number(m[3]) - 1, Number(m[2])); return; }
    m = l.match(/^(type|kism)\s*\|?\s*(\w+)/i); if (m) { type = m[2].toLowerCase(); return; }
    m = l.match(/^(weight|wazan)\s*\|?\s*(\d+)/i); if (m) { weight = Number(m[2]); return; }
    m = l.match(/^(hb|hemoglobin)\s*\|?\s*([\d.]+)/i); if (m) { hb = Number(m[2]); return; }
  });
  const L = [];
  const gap = /plate|platelet/.test(type) ? 14 : 90;
  if (last) {
    const next = new Date(last.getTime() + gap * 86400000);
    const days = Math.ceil((next.getTime() - Date.now()) / 86400000);
    L.push('Pichli baar: ' + last.getDate() + '/' + (last.getMonth() + 1) + '/' + last.getFullYear() + ' (' + (gap === 14 ? 'platelets' : 'poora khoon') + ')');
    L.push('Agli baar se pehle: ' + next.getDate() + '/' + (next.getMonth() + 1) + '/' + next.getFullYear());
    L.push(days > 0 ? '  Abhi ' + days + ' din baaki hain.' : '  Ab de sakte ho.');
  } else {
    L.push('Pichli baar ki tareekh nahi di - poore khoon me 3 mahine (90 din) ka gap rakha jata hai.');
  }
  L.push('');
  L.push('Yeh bhi dekh lo:');
  L.push('  - Wazan kam se kam 45 kg (tumhara: ' + (weight ? weight + ' kg' : '____') + ')');
  L.push('  - Hemoglobin 12.5 se zyada (tumhara: ' + (hb ? hb : '____') + ')');
  L.push('  - Bukhar, zukam, khansi ho to 1 hafte ruk jao');
  L.push('  - Khoon dene se pehle khana khaya ho, khali pet nahi');
  L.push('  - Khoon dene ke baad 24 ghante bhaari kaam aur 2 ghante driving nahi');
  L.push('  - Usi din paani aur thoda meetha zaroor lo');
  if (weight && weight < 45) L.push('');
  if (weight && weight < 45) L.push('Wazan 45 kg se kam hai - blood bank doctor se poochho, khud decide na karo.');
  L.push('');
  L.push('Rules jagah-jagah thode badalte hain - blood bank me call karke confirm karo.');
  return L.join('\n');
});
auto('khums-zakat-calc', 'Khums aur zakat', 'Bachat aur sona likho - khums (20%) aur zakat (2.5%) ka hisaab.', v => {
  let savings = 0, gold = 0, rate = 0, debt = 0, expense = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(bachat|savings|paisa)\s*\|?\s*(\d+)/i); if (m) { savings = Number(m[2]); return; }
    m = l.match(/^(sona|gold)\s*\|?\s*([\d.]+)/i); if (m) { gold = Number(m[2]); return; }
    m = l.match(/^(rate|bhav)\s*\|?\s*(\d+)/i); if (m) { rate = Number(m[2]); return; }
    m = l.match(/^(karza|debt|udhaar)\s*\|?\s*(\d+)/i); if (m) { debt = Number(m[2]); return; }
    m = l.match(/^(kharch|expense|saalana)\s*\|?\s*(\d+)/i); if (m) { expense = Number(m[2]); return; }
  });
  if (!savings && !gold) return 'Aise likho:\nbachat | 50000\nkarza | 10000\nkharch | 120000\nsona | 10\nrate | 7500';
  const goldVal = gold * rate;
  const base = savings + goldVal - debt - expense;
  const L = ['Bachat: ' + savings + ' | sona: ' + gold + 'g' + (rate ? ' (bhav ' + rate + '/g = ' + goldVal + ')' : '') + ' | karza: ' + debt + ' | saalana kharch: ' + expense, ''];
  L.push('Khums (20%): saal ke kharch aur karze nikalne ke baad jo bacha us par.');
  L.push('  Bacha: ' + Math.max(0, base) + ' rupaye');
  L.push('  Khums: ' + Math.round(Math.max(0, base) * 0.2) + ' rupaye');
  L.push('');
  const nisabGold = 87.48 * (rate || 0);
  const nisabSilver = 612.36 * 0; // silver rate alag hota hai, isliye sirf sona dikhate hain
  L.push('Zakat (2.5%): zakat ka nisab sona 87.48 g ya chandi 612.36 g ke barabar hota hai.');
  if (rate) {
    L.push('  Sone ka nisab aaj ke bhav se: ' + Math.round(nisabGold) + ' rupaye (87.48 g x ' + rate + ')');
    const zbase = savings + goldVal - debt;
    if (zbase >= nisabGold) L.push('  Aapka paisa nisab se zyada hai -> zakat: ' + Math.round(zbase * 0.025) + ' rupaye');
    else L.push('  Aapka paisa nisab se kam hai -> is saal zakat nahi banti (' + Math.round(zbase) + ' rupaye).');
  } else {
    L.push('  Rate likho (rate | 7500) to nisab aur zakat ka hisaab ho jayega.');
  }
  if (!nisabSilver) { }
  L.push('');
  L.push('Dhyan:');
  L.push('  - Khums saal ke kharche nikalne ke baad bachne wale paise par - ghar ka saman aur zaroori kharch chhoot jate hai.');
  L.push('  - Zakat halal maal par, aur poori saal nisab se zyada rehne par.');
  L.push('  - Kitabon, ghar aur gaadi jaise istemaal ki cheezon par zakat nahi, sona-chandi aur cash par hai.');
  L.push('  - Apne marja ka tareeka alag ho sakta hai - Ahkam Seekho ya apne alim se ek baar confirm kar lo.');
  return L.join('\n');
});
auto('family-emergency-card', 'Emergency card', 'Ghar walon ki zaroori jaankari - ek card jo purse me ya fridge par rakh sako.', v => {
  const people = [], card = [];
  let hospital = '', address = '';
  lines(v).forEach(l => {
    let m = l.match(/^(hospital|aspatal)\s*\|?\s*(.+)$/i); if (m) { hospital = m[2].trim(); return; }
    m = l.match(/^(pata|address)\s*\|?\s*(.+)$/i); if (m) { address = m[2].trim(); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2 && p[0]) people.push({ name: p[0], phone: p[1], extra: p[2] || '' });
  });
  if (!people.length) return 'Aise likho:\nAbbu | 9876543210 | blood B+\nAmmi | 9876500000 | sugar hai\nhospital | District Hospital\npata | Mohalla, Akbarpur';
  const L = ['EMERGENCY CARD (photo kheench kar phone me rakho)', ''];
  people.forEach(p => L.push(p.name + ': ' + p.phone + (p.extra ? '  (' + p.extra + ')' : '')));
  L.push('');
  if (address) L.push('Ghar ka pata: ' + address);
  if (hospital) L.push('Nazdiki hospital: ' + hospital);
  L.push('Doctor: ______________  |  Ambulance: 108');
  L.push('');
  L.push('Kya karna hai (emergency me):');
  L.push('  1. 108 par call karo (ambulance free hai) ya nazdiki hospital le jao.');
  L.push('  2. Us insaan ko ulta na karo agar girda ho - sirf kareeb raho, saans check karo.');
  L.push('  3. Khoon beh raha ho to saaf kapde se dabao, 10 minute dabaye rakho.');
  L.push('  4. Hospital me yeh card dikhao - blood group aur dawa ki jaankari mil jayegi.');
  L.push('  5. Khaali pet koi dawa na do, bekhoshi me kuch na pilao.');
  L.push('');
  L.push('Is card me yeh bhi likh lo: har banda ka blood group, kis ko kaunsi dawa se allergy hai, aur kis ka insurance hai.');
  L.push('Ek copy fridge ke darwaze par chipka do - bachche aur padosi bhi dekh lein.');
  return L.join('\n');
});
auto('tank-cleaning-steps', 'Tanki ki safai', 'Paani ki tanki kab aur kaise saaf karni hai, step by step.', v => {
  let litres = 0, last = null, log = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(tanki|litre|size)\s*\|?\s*(\d+)/i); if (m) { litres = Number(m[2]); return; }
    m = l.match(/^(last|aakhri|saaf)\s*\|?\s*(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/i);
    if (m) { let y = Number(m[4]); if (y < 100) y += 2000; last = new Date(y, Number(m[3]) - 1, Number(m[2])); return; }
    m = l.match(/^(log|family|bande)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
  });
  const L = ['Tanki: ' + (litres ? litres + ' litre' : '____ litre') + (log ? ' | ghar me ' + log + ' log' : ''), ''];
  if (last) {
    const next = new Date(last.getTime() + 182 * 86400000);
    const days = Math.ceil((next.getTime() - Date.now()) / 86400000);
    L.push('Aakhri safai: ' + last.getDate() + '/' + (last.getMonth() + 1) + '/' + last.getFullYear());
    L.push(days > 0 ? 'Agli safai ' + days + ' din baad (har 6 mahine).' : 'Safai ka waqt ho gaya (' + Math.abs(days) + ' din late).');
    L.push('');
  }
  L.push('Kaise saaf karein:');
  L.push('  1. Paani band karo, tanki khali karo (neeche ki nal se, ghar ke nal se nahi).');
  L.push('  2. Tanki ka dhakkan kholo, andar ki deewar aur farsh ko naye brush se ragdo - tel/baal/keechad neeche jama hota hai.');
  L.push('  3. Keechad wala paani nikalo, saaf paani se 2 baar dhoyo.');
  L.push('  4. Disinfect karne ke liye paani bharo aur bleach daalo - maatra bleach ki bottle par likhe % ke hisaab se, ya nal/health worker se poochho.');
  L.push('  5. 30-60 minute chhod do, phir paani nikalo (yeh paani peene ke liye nahi).');
  L.push('  6. Dhakkan theek band karo - khula dhakkan machhar, chuhhe aur dhoop ka raasta hai.');
  L.push('  7. Nal ki outlet aur pipe bhi check karo - purani pipe me rust aata hai.');
  L.push('');
  L.push('Kab karni hai:');
  L.push('  - Har 6 mahine me ek baar (barish ke baad zaroor).');
  L.push('  - Barish ke paani ke baad, ya paani ka rang/smell badle to turant.');
  L.push('  - Safai wale din ghar ke sab nal 2 minute kholo - purana paani nikal jayega.');
  L.push('Paani me keechad, smell ya bachche ko baar-baar pet kharab ho to pehle tanki check karo - dawa se pehle.');
  return L.join('\n');
});
auto('wedding-gift-budget', 'Shaadi ka tohfa', 'Kitni shaadiyan aur kitna paisa - har shaadi ke liye tohfa kitna, pehle se tay.', v => {
  let total = 0;
  const list = [];
  lines(v).forEach(l => {
    let m = l.match(/^(total|budget|paisa)\s*\|?\s*(\d+)/i); if (m) { total = Number(m[2]); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2) { list.push({ name: p[0], rel: p[1], weight: Number((p[2] || '2').replace(/[^\d]/g, '')) || 2 }); return; }
    if (p.length === 1 && p[0]) list.push({ name: p[0], rel: '', weight: 2 });
  });
  if (!list.length) return 'Aise likho:\ntotal | 12000\nRaza bhai | dost | 3\nSana didi | cousin | 2\nOffice wala | jaan-pehchan | 1';
  if (!total) return 'Pehle poora budget likho: total | 12000';
  const wsum = list.reduce((a, b) => a + b.weight, 0);
  const L = ['Budget: ' + total + ' rupaye | ' + list.length + ' shaadiyan', ''];
  let used = 0;
  list.forEach(x => {
    const amt = Math.round((total * x.weight / wsum) / 50) * 50;
    used += amt;
    L.push(x.name + (x.rel ? ' (' + x.rel + ')' : '') + ': ' + amt + ' rupaye');
  });
  L.push('');
  L.push('Total: ' + used + ' rupaye, bachta hai ' + (total - used) + '.');
  L.push('');
  L.push('Kaam ki baat:');
  L.push('  - Shaadi ke din se 10 din pehle cash nikaal lo - ATM me line lagti hai.');
  L.push('  - Lifafa par naam likho - ghar wale hisaab rakhte hain, bhool na jayein.');
  L.push('  - Kapde ka kharch alag rakho, warna tohfe ka paisa usi me chala jata hai.');
  L.push('  - Saath ja rahe ho to aane-jaane ka kiraya bhi jod lo.');
  L.push('  - Nazar-nazar ke liye mehnga tohfa nahi - tumhari haalat dekh kar log nahi poochhte, aur karza tum bharte ho.');
  return L.join('\n');
});
auto('exam-day-checklist', 'Exam ke din ki list', 'Exam, center aur doori do - din bhar ki taiyari aur nikalne ka waqt.', v => {
  let exam = 'Exam', center = '', dist = 0, time = '';
  lines(v).forEach(l => {
    let m = l.match(/^(exam|paper|naam)\s*\|?\s*(.+)$/i); if (m) { exam = m[2].trim(); return; }
    m = l.match(/^(center|centre|kendra)\s*\|?\s*(.+)$/i); if (m) { center = m[2].trim(); return; }
    m = l.match(/^(doori|km|distance)\s*\|?\s*(\d+)/i); if (m) { dist = Number(m[2]); return; }
    m = l.match(/^(time|samay|baje)\s*\|?\s*(.+)$/i); if (m) { time = m[2].trim(); return; }
  });
  const L = ['Exam: ' + exam + (center ? ' | center: ' + center : '') + (time ? ' | time: ' + time : ''), ''];
  if (dist) {
    const minutes = Math.round(dist / 20 * 60) + 30;
    L.push('Doori ' + dist + ' km - bus/bike se lagbhag ' + minutes + ' minute (30 minute buffer ke saath).');
    L.push('Center par exam se 45 minute pehle pahuncho. Nikalne ka waqt: exam time se ' + (minutes + 45) + ' minute pehle.');
    L.push('');
  }
  L.push('Raat pehle:');
  L.push('  1. Admit card 2 copy (ek bag me, ek alag).');
  L.push('  2. Photo ID - Aadhaar/ration card jaisa jo admit card par likha ho.');
  L.push('  3. 2-2 pen (blue/black, jo allowed ho), pencil, eraser, sharpener.');
  L.push('  4. Bag me paani ki bottle, thoda khana (biscuit/banana).');
  L.push('  5. Kapde, chashma, dawa - sab raat me hi bag me rakho.');
  L.push('  6. Phone charger aur paisa - alag jeb me.');
  L.push('  7. Subah ka alarm 2 baar set karo, aur ghar walon ko bhi bata do.');
  L.push('  8. 7 ghante ki neend - raat bhar padhna paper kharab karta hai.');
  L.push('');
  L.push('Exam hall me:');
  L.push('  - Pehle 2 minute paper poora padho, jis sawal me aata ho wo pehle karo.');
  L.push('  - Ghadi dekh kar har section ka waqt tay karo.');
  L.push('  - Khaali jagah na chhodo - kuch likhne se kuch number mil jate hain.');
  L.push('  - Paper chhode se pehle roll number aur page number check karo.');
  return L.join('\n');
});
auto('hostel-first-week', 'Hostel ke pehle hafta', 'Hostel ja rahe ho - pehle hafte ka saman, kaghaz aur kaam ki baatein.', v => {
  let dur = 0, khana = 'haan', dist = '';
  lines(v).forEach(l => {
    let m = l.match(/^(mahine|months|kitne)\s*\|?\s*(\d+)/i); if (m) { dur = Number(m[2]); return; }
    m = l.match(/^(khana|mess|food)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { khana = m[2].toLowerCase(); return; }
    m = l.match(/^(jagah|city|sheher)\s*\|?\s*(.+)$/i); if (m) { dist = m[2].trim(); return; }
  });
  const L = ['Hostel' + (dist ? ': ' + dist : '') + (dur ? ' | ' + dur + ' mahine' : '') + ' | mess: ' + (/haan|yes/.test(khana) ? 'haan' : 'nahi'), ''];
  L.push('Kaghaz (pehle din hi jama karne padte hain):');
  L.push('  - Admission/fee receipt, 4 photo, Aadhaar copy, school/college ID');
  L.push('  - Address proof aur parent ka phone number likha hua');
  L.push('  - Medical: blood group, allergy, dawa ki list');
  L.push('  - Hostel rules ki copy aur warden ka number');
  L.push('');
  L.push('Saman (pehle hafte ka):');
  L.push('  - 2 chadar, 1 takiya, 1 kambal (hostel ki chadar patli hoti hai)');
  L.push('  - 3-4 jodi kapde, 1 towel, chappal + ek joota');
  L.push('  - Soap, shampoo, brush, toothpaste, detergent, mug-balti');
  L.push('  - Plate, glass, chammach (mess me apna rakhna padta hai)');
  L.push('  - Torch, charger, extension board (socket kam hote hain)');
  L.push('  - 1 lock (almari ke liye) - hostel wala nahi, apna');
  L.push('  - Dawa: bukhar, pet, band-aid, ORS');
  L.push('  - 1 chhota bartan set' + (/haan|yes/.test(khana) ? ' (mess ho to kam)' : ' (khud khana banega to chulha-bartan alag)'));
  L.push('');
  L.push('Pehle hafte me yeh kar lo:');
  L.push('  1. Almari ka lock lagao, keemti cheez wahan rakho.');
  L.push('  2. Paani ka source aur timings poochho (nal kab aata hai).');
  L.push('  3. Warden, mess incharge aur guard ka number save karo.');
  L.push('  4. Ghar ka ek fixed waqt tay karo - roz phone, par lambi baat nahi.');
  L.push('  5. Roommate ke saath safai aur kharch ka batwara pehle din tay karo.');
  L.push('  6. Nazdiki medical store, hospital aur bus stop dekh lo.');
  L.push('  7. Mahine ka kharcha likhna shuru karo - pehla mahina sabse mehnga jaata hai.');
  L.push('');
  L.push('Ghar ki yaad aana normal hai - pehle 2 hafte sabse mushkil hote hain, phir dost ban jaate hain.');
  L.push('Paisa ek jagah na rakho - thoda almari me, thoda bank/UPI me.');
  return L.join('\n');
});
