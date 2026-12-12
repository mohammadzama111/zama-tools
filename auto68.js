/* Zama OS - batch 68: new unique rows #601-#610 (pehli naukri / interview) */
auto('interview-questions', 'Interview sawal', 'Fresher ke liye 10 sawal aur har ek ka chalu jawab.', v => {
  const L = ['Interview sawal:'];
  let role = 'kaam';
  lines(v).forEach(l => { const m = l.match(/^(kaam|role|post|job)\s*\|?\s*(.+)$/i); if (m) role = m[2].trim(); });
  const qs = [
    ['Apne baare me bataiye', 'Naam, padhai, ek line me jo kaam aata hai, aur kyun yahan aaye ho. 40 second se zyada nahi.'],
    ['Is kaam me interest kyun hai', '"Main ' + role + ' ka kaam roz apne liye karta hoon, isliye seekhna aasan lagega." Ek asli misal do.'],
    ['Aapki sabse badi kamzori kya hai', 'Ek sach, aur usko sudharne ka tareeka. "Mujhe Angrezi bolne me jhijhak hai, isliye roz 10 minute bolke practice karta hoon."'],
    ['Aapki taqat kya hai', 'Do hi bolo, aur dono ke saath kaam ki misal.'],
    ['5 saal baad kahan dikhte ho', 'Bade sapne nahi, seedha jawab: is kaam me aage badhna hai, yahin tik ke.'],
    ['Pichhli jagah kyun chhodi', 'Kuch negative na bolo. "Wahan seekhne ka mauka kam tha, yahan zyada hai."'],
    ['Pressure me kaam kar sakte ho', 'Ek misal: exam ke din, ya kisi ka kaam last minute par.'],
    ['Tankhwah kitni chahiye', '"Pehle kaam seekhna hai. Company jo fresher ko deti hai, wahi theek hai. In-hand kitna hoga?"'],
    ['Aapko kya nahi pata', 'Seedha bolo jo nahi aata, aur saath me "seekh lunga, kitne din me" bolo.'],
    ['Aap kuch poochna chahte ho', 'Do sawal taiyar rakho: kaam kya hoga, aur pehle mahine me kya seekhna hoga.']
  ];
  qs.forEach((q, i) => { L.push('  ' + (i + 1) + '. ' + q[0]); L.push('     Jawab: ' + q[1]); });
  L.push('');
  L.push('Role: ' + role + ' - har jawab me ek asli misal daalo, 40-60 second me khatam karo.');
  return L.join('\n');
});

auto('answer-timer', 'Jawab ka time', 'Har jawab kitne second ka ho, yeh hisaab.', v => {
  const L = ['Jawab ka time:'];
  let round = 0, qs = 0; const long = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(round|total|minute)\s*\|?\s*(\d+)/i);
    if (a) { round = Number(a[2]); return; }
    const b = t.match(/^(sawal|question|qs)\s*\|?\s*(\d+)/i);
    if (b) { qs = Number(b[2]); return; }
    const c = t.match(/^(.+?)\s*\|\s*(\d+)\s*(?:sec|second)?$/i);
    if (c) long.push([c[1].trim(), Number(c[2])]);
  });
  if (!round || !qs) { L.push('  "round | 20", "sawal | 10" lines do. Har jawab ka time bhi: "apne baare me | 45"'); return L.join('\n'); }
  const totalSec = round * 60;
  L.push('  Round ' + round + ' minute = ' + totalSec + ' second, ' + qs + ' sawal');
  L.push('  Har jawab: ' + Math.round(totalSec / qs) + ' second (bolne ka ' + Math.round(totalSec / qs * 0.7) + 's, sochne ka ' + Math.round(totalSec / qs * 0.3) + 's)');
  if (long.length) {
    L.push('');
    long.forEach(p => {
      const over = p[1] - Math.round(totalSec / qs);
      L.push('  ' + p[0] + ': ' + p[1] + 's -> ' + (over > 0 ? over + 's zyada, katauti karo' : Math.abs(over) + 's kam, ek misal jodo'));
    });
  }
  L.push('');
  L.push('Practice: phone me timer laga ke 3 baar bolo. 2 minute se lamba jawab koi nahi sunta.');
  return L.join('\n');
});

auto('mock-round-plan', 'Mock practice plan', 'Kitne din me kitne sawal - practice ka plan.', v => {
  const L = ['Mock practice plan:'];
  let days = 7, qs = 10, perDay = 20;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = t.match(/^(sawal|questions)\s*\|?\s*(\d+)/i); if (m) { qs = Number(m[2]); return; }
    m = t.match(/^(minute|roz|daily)\s*\|?\s*(\d+)/i); if (m) { perDay = Number(m[2]); return; }
  });
  const perRound = Math.max(1, Math.ceil(qs / 2));
  L.push('  ' + days + ' din, ' + qs + ' sawal, roz ' + perDay + ' minute');
  L.push('  Har din ' + perRound + ' sawal bolke practice karo -> ' + days + ' din me ' + (perRound * days) + ' baar bol chuke honge.');
  L.push('');
  for (let d = 1; d <= days; d++) {
    const from = ((d - 1) * perRound) % qs + 1;
    const to = Math.min(qs, from + perRound - 1);
    let step;
    if (d === 1) step = 'Sawal ' + from + '-' + to + ': likh ke jawab taiyar karo.';
    else if (d === days) step = 'Poora round: sab ' + qs + ' sawal ek saath, timer ke saath, khade hoke.';
    else if (d % 3 === 0) step = 'Sawal ' + from + '-' + to + ': phone par record karo aur suno.';
    else step = 'Sawal ' + from + '-' + to + ': bina dekhe zor se bolo.';
    L.push('  Din ' + d + ': ' + step);
  }
  L.push('');
  L.push('Aakhri din kapde pehen ke, darwaza band karke poora round karo - asli jaisa.');
  return L.join('\n');
});

auto('company-research', 'Company ki jankari', 'Interview se pehle company ke baare me kya note karna hai.', v => {
  const L = ['Company ki jankari:'];
  let name = '';
  lines(v).forEach(l => { const m = l.match(/^(company|naam|firm)\s*\|?\s*(.+)$/i); if (m) name = m[2].trim(); if (!name && l.trim() && !l.includes('|')) name = l.trim(); });
  L.push('  Company: ' + (name || '________'));
  L.push('');
  L.push('  Yeh 6 cheezein likh ke jao:');
  L.push('  1. Kaam kya karti hai - ek line me.');
  L.push('  2. Kitne log - 5, 50, ya 500?');
  L.push('  3. Office kahan hai, aur wahan kaise jaoge.');
  L.push('  4. Tumhara kaam kya hoga - post ka naam aur roz ka kaam.');
  L.push('  5. Kaun interview lega - naam aur pad.');
  L.push('  6. Tankhwah / timing ke baare me kuch pata hai?');
  L.push('');
  L.push('  Kahan se pata karo: company ki website, Google par naam, Google Maps par office, aur jisne bheja usko phone.');
  L.push('  Interview me 2 sawal poocho: "Mera roz ka kaam kya hoga?" aur "Pehle mahine me kya seekhna hoga?"');
  L.push('');
  L.push('  Jhooth mat bolo - jo nahi pata, bolo "pata nahi, seekh lunga".');
  return L.join('\n');
});

auto('interview-travel', 'Interview ka nikalna', 'Ghar se interview tak - kitne baje nikalna hai.', v => {
  const L = ['Interview ka nikalna:'];
  let km = 0, mode = 'bus', report = '', buffer = 20;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(doori|km|distance)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { km = Number(m[2]); return; }
    m = t.match(/^(sawari|mode|kaise)\s*\|?\s*(.+)$/i); if (m) { mode = m[2].trim().toLowerCase(); return; }
    m = t.match(/^(pahunch|report|time)\s*\|?\s*(\d{1,2})[:.](\d{2})/i); if (m) { report = m[2].padStart(2, '0') + ':' + m[3]; return; }
    m = t.match(/^(buffer|extra)\s*\|?\s*(\d+)/i); if (m) { buffer = Number(m[2]); return; }
  });
  if (!km || !report) { L.push('  "doori | 12", "sawari | bus", "pahunch | 10:30" lines do. "buffer | 20" bhi.'); return L.join('\n'); }
  const speed = /bike|scooty|cycle/.test(mode) ? 25 : /auto|rickshaw/.test(mode) ? 20 : /paidal|walk/.test(mode) ? 5 : /train/.test(mode) ? 40 : 18;
  const wait = /bus|train/.test(mode) ? 15 : 5;
  const travel = Math.round(km / speed * 60) + wait;
  const total = travel + buffer;
  const p = report.split(':').map(Number);
  const leaveMin = p[0] * 60 + p[1] - total;
  const lh = Math.floor(((leaveMin % 1440) + 1440) % 1440 / 60), lm = ((leaveMin % 60) + 60) % 60;
  L.push('  Doori ' + km + ' km, sawari: ' + mode + ' -> raaste me ' + travel + ' minute (sawari ka intezar bhi)');
  L.push('  Pahunchna hai: ' + report + ' | buffer ' + buffer + ' minute');
  L.push('  Nikalna: ' + String(lh).padStart(2, '0') + ':' + String(lm).padStart(2, '0') + ' (total ' + total + ' minute pehle)');
  L.push('');
  L.push('  Ek din pehle wahi raasta ek baar dekh lo. Paisa chhote note me rakho, phone charge karke rakho.');
  L.push('  Late lagne par office ko phone karo - chup rehne se bura lagta hai.');
  return L.join('\n');
});

auto('salary-talk', 'Tankhwah ki baat', 'Fresher hoke tankhwah poochhe to kya bolna hai.', v => {
  const L = ['Tankhwah ki baat:'];
  let offer = 0;
  lines(v).forEach(l => { const m = l.match(/^(offer|tankhwah|salary)\s*\|?\s*(\d+)/i); if (m) offer = Number(m[2]); });
  L.push('  Poochhe "kitni chahiye" to:');
  L.push('  1. "Main fresher hoon, pehle kaam seekhna hai."');
  L.push('  2. "Company fresher ko jo deti hai wahi theek hai."');
  L.push('  3. "In-hand kitna aayega?" - yeh zaroor poocho.');
  L.push('  4. "Salary kab milti hai, aur kya kya katta hai?"');
  L.push('');
  if (offer) {
    L.push('  Offer: ' + offer + ' rupaye mahina');
    L.push('  Saal ka: ' + (offer * 12) + ' rupaye (13 mahine milte hain to ' + (offer * 13) + ')');
    L.push('  Roz ka: ' + Math.round(offer / 26) + ' rupaye (mahine ke 26 kaam ke din)');
    L.push('  Ghante ka: ' + Math.round(offer / 26 / 8) + ' rupaye (8 ghante)');
    L.push('  In-hand samajhne ke liye poocho: PF, ESI, aur professional tax katta hai kya. Likh ke lo.');
  } else {
    L.push('  "offer | 12000" likho to mahina, saal, din aur ghante ka hisaab bhi dikhega.');
  }
  L.push('');
  L.push('  Jo bhi tay ho, appointment letter par likha hona chahiye. Zubani wada kaam nahi aata.');
  return L.join('\n');
});

auto('interview-followup', 'Interview ke baad message', 'Interview ke baad bhejne ke liye chhota message.', v => {
  const L = ['Interview ke baad message:'];
  let name = '', role = '', day = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(naam|name)\s*\|?\s*(.+)$/i); if (m) { name = m[2].trim(); return; }
    m = t.match(/^(post|role|kaam)\s*\|?\s*(.+)$/i); if (m) { role = m[2].trim(); return; }
    m = t.match(/^(din|date)\s*\|?\s*(.+)$/i); if (m) { day = m[2].trim(); return; }
  });
  L.push('  Namaste sir/ma\'am,');
  L.push('  Main ' + (name || '[aapka naam]') + '. Aaj ' + (role || '[post]') + ' ke interview ke liye aaya tha' + (day ? ' (' + day + ')' : '') + '.');
  L.push('  Aapke sawalon ke jawab dene ka mauka dene ke liye shukriya. Kaam seekhne ka poora mann hai.');
  L.push('  Agar koi kami lagi ho to bata dijiye, sudhar lunga. Intezar rahega.');
  L.push('  - ' + (name || '[aapka naam]'));
  L.push('');
  L.push('  Usi din shaam tak bhejo, 4-5 line se zyada nahi. WhatsApp par bhejo to bhi theek - jis number se bulaya ho.');
  L.push('  Ek hafta baad kuch na aaye to ek hi baar phone karo: "Koi update hai kya?"');
  return L.join('\n');
});

auto('interview-day-plan', 'Interview ke din ka plan', 'Subah se interview tak ghante ke hisaab se plan.', v => {
  const L = ['Interview ke din ka plan:'];
  let report = '', travel = 45;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(pahunch|report|time)\s*\|?\s*(\d{1,2})[:.](\d{2})/i); if (m) { report = m[2].padStart(2, '0') + ':' + m[3]; return; }
    m = t.match(/^(safar|travel|raasta)\s*\|?\s*(\d+)/i); if (m) { travel = Number(m[2]); return; }
  });
  if (!report) { L.push('  "pahunch | 10:30", "safar | 45" lines do (safar = ghar se minute).'); return L.join('\n'); }
  const p = report.split(':').map(Number);
  const base = p[0] * 60 + p[1];
  const at = (mins) => { const t = ((base - mins) % 1440 + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  L.push('  Interview: ' + report);
  L.push('  ' + at(travel + 15) + '  ghar se niklo (raasta ' + travel + ' minute + 15 minute bachat)');
  L.push('  ' + at(45) + '  kapde pehen lo, documents ek folder me');
  L.push('  ' + at(60) + '  halka khana, paani');
  L.push('  ' + at(75) + '  phone charge, silencer, chashma');
  L.push('  ' + at(90) + '  10 sawal ek baar padho');
  L.push('  ' + at(5) + '  office ke bahar, saans theek karo');
  L.push('  ' + report + '  andar, muskura ke "Namaste sir"');
  L.push('');
  L.push('  15 minute pehle pahuncho, na zyada pehle na late. Saath me: resume, documents, pen, aur ek copy.');
  return L.join('\n');
});

auto('job-apply-tracker', 'Kaam ke form ka hisaab', 'Kitni jagah apply kiya, kahan jawab nahi aaya.', v => {
  const L = ['Kaam ke form ka hisaab:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    rows.push({ name: p[0], role: p[1] || '', day: p[2] || '', st: (p[3] || 'bheja').toLowerCase() });
  });
  if (!rows.length) { L.push('  "company | post | 10/12 | bheja" jaisi lines do.'); L.push('  Status: bheja, baat hui, interview, chhoot gaya, mila.'); return L.join('\n'); }
  const count = {};
  rows.forEach(r => { count[r.st] = (count[r.st] || 0) + 1; });
  L.push('  Total ' + rows.length + ' jagah');
  Object.keys(count).forEach(k => L.push('  ' + k + ': ' + count[k]));
  const waiting = rows.filter(r => /bheja|baat|wait/.test(r.st));
  L.push('');
  if (waiting.length) {
    L.push('  Jawab ka intezar (' + waiting.length + '):');
    waiting.slice(0, 12).forEach(r => L.push('    ' + r.name + ' - ' + (r.role || 'post?') + (r.day ? ' - ' + r.day : '')));
    L.push('  Ek hafta se zyada ho gaya ho to ek baar phone karo, ya nayi jagah dekho.');
  } else L.push('  Koi jawab ka intezar nahi - nayi jagah apply karo.');
  const got = rows.filter(r => /mila|haan|select/.test(r.st)).length;
  const no = rows.filter(r => /chhoot|na|reject/.test(r.st)).length;
  L.push('');
  L.push('  Hisaab: ' + got + ' mila, ' + no + ' nahi mila, ' + waiting.length + ' baaki');
  L.push('  Har hafte 5 jagah bhejo. 20 me se 1 jagah milti hai - yeh normal hai, haar nahi.');
  return L.join('\n');
});

auto('first-day-plan', 'Pehle din ka plan', 'Nayi naukri ke pehle din kya karna hai.', v => {
  const L = ['Pehle din ka plan:'];
  let time = '', place = '', boss = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(time|samay|pahunch)\s*\|?\s*(\d{1,2})[:.](\d{2})/i); if (m) { time = m[2].padStart(2, '0') + ':' + m[3]; return; }
    m = t.match(/^(jagah|office|place)\s*\|?\s*(.+)$/i); if (m) { place = m[2].trim(); return; }
    m = t.match(/^(boss|sir|madam|senior)\s*\|?\s*(.+)$/i); if (m) { boss = m[2].trim(); return; }
  });
  L.push('  Office: ' + (place || '________') + (time ? ' | samay: ' + time : ''));
  if (boss) L.push('  Senior: ' + boss);
  L.push('');
  L.push('  Saath le jao: appointment letter, 4 photo, Aadhaar copy, bank passbook copy, pen, notebook, phone charger.');
  L.push('');
  L.push('  Din ka tareeka:');
  L.push('  1. 15 minute pehle pahuncho. Gate par bolo: "Aaj mera pehla din hai, HR se milna hai."');
  L.push('  2. Sabse pehle poocho: paani kahan, toilet kahan, khana kahan, aur kisse kaam lena hai.');
  L.push('  3. Apne table par ek kaagaz rakho - jo bhi sikhaya jaye, turant likho. Baad me poochhna sharm nahi, bhoolna sharm hai.');
  L.push('  4. Har kaam se pehle ek baar dohra ke confirm karo: "Yeh karna hai, sahi?"');
  L.push('  5. Kisi ki cheez mat chhedo, kisi ka kaam apne haath me mat lo.');
  L.push('  6. Shaam ko ghar aake 5 line likho: kya kiya, kya samajh nahi aaya, kal kya poochna hai.');
  L.push('');
  L.push('  Pehle hafte me 3 sawal zaroor poocho: kaam ka poora tareeka, salary kis din, aur chhutti kaise milti hai.');
  return L.join('\n');
});
