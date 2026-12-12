/* Zama OS - batch 77: new unique rows #691-#700 (10th ke baad kya karein) */
auto('career-path-compare', 'Do raste compare', 'Do ya teen course - saal, fees aur kamai ka hisaab.', v => {
  const L = ['Do raste compare:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 4) return;
    const years = Number((p[1] || '').replace(/[^\d.]/g, ''));
    const fee = Number((p[2] || '').replace(/[^\d.]/g, ''));
    const pay = Number((p[3] || '').replace(/[^\d.]/g, ''));
    if (!years || !pay) return;
    rows.push({ name: p[0], years: years, fee: fee, pay: pay });
  });
  if (rows.length < 2) { L.push('  "course | saal | fees | mahine ki kamai" jaisi 2-3 lines do.'); L.push('  Jaise: "ITI electrician | 2 | 20000 | 12000"'); return L.join('\n'); }
  rows.forEach(r => {
    const earn5 = r.pay * 12 * Math.max(0, 5 - r.years);
    const net = earn5 - r.fee;
    r.net5 = net;
    L.push('  ' + r.name + ': ' + r.years + ' saal padhai, fees ' + r.fee + ', kamai ' + r.pay + '/mahina');
    L.push('    5 saal me: padhai ke baad ' + Math.max(0, 5 - r.years) + ' saal kamai = ' + earn5 + ' - fees ' + r.fee + ' = ' + net);
  });
  rows.sort((a, b) => b.net5 - a.net5);
  L.push('');
  L.push('  Sabse aage: ' + rows[0].name + ' (' + rows[0].net5 + ' rupaye 5 saal me)');
  L.push('');
  L.push('  Sirf paisa mat dekho - jo kaam roz karne me bura na lage, wahi chuno. 5 saal me kaam badalna mehnga padta hai.');
  L.push('  Fees me hostel, kitab aur aane-jaane ka kharcha bhi jodo.');
  return L.join('\n');
});

auto('iti-trade-pick', 'ITI trade kya chuno', 'Apni pasand se ITI trade ka mashwara.', v => {
  const L = ['ITI trade kya chuno:'];
  let like = '';
  lines(v).forEach(l => { const m = l.match(/^(pasand|like|kaam)\s*\|?\s*(.+)$/i); if (m) like = m[2].trim().toLowerCase(); else if (!l.includes('|')) like = l.trim().toLowerCase(); });
  const SETS = {
    bijli: ['Electrician', 'Wireman', 'Electronics Mechanic'],
    machine: ['Fitter', 'Turner', 'Machinist', 'Welder'],
    gaadi: ['Motor Mechanic Vehicle', 'Diesel Mechanic', 'Auto Electrician'],
    computer: ['COPA (Computer Operator)', 'Draughtsman (CAD)', 'Information Technology'],
    building: ['Mason', 'Plumber', 'Carpenter', 'Painter'],
    log: ['Welder', 'Fitter', 'Sheet Metal Worker'],
    kapda: ['Sewing Technology', 'Fashion Design Assistant']
  };
  let key = Object.keys(SETS).find(k => like.includes(k));
  if (!key) {
    L.push('  Pasand likho: bijli, machine, gaadi, computer, building, log, kapda');
    L.push('  Jaise: "pasand | gaadi aur machine"');
    L.push('');
    L.push('  Har group ka trade:');
    Object.keys(SETS).forEach(k => L.push('  ' + k + ': ' + SETS[k].join(', ')));
    return L.join('\n');
  }
  L.push('  Pasand: ' + like);
  L.push('');
  L.push('  Trade: ' + SETS[key].join(' | '));
  L.push('');
  L.push('  Aage kya: ITI ke baad apprenticeship, phir factory/shop me kaam, ya apna kaam.');
  L.push('  Trade chunne se pehle: apne zile ke ITI me kaunse trade hain, seat kitni hai, aur purane bachche kahan kaam kar rahe hain - yeh poocho.');
  L.push('  Jo trade me roz hath ganda karna pade, wo pasand ho to hi chuno.');
  return L.join('\n');
});

auto('stream-pick', '11th me kya lena', 'Marks aur pasand se stream ka mashwara.', v => {
  const L = ['11th me kya lena:'];
  let math = 0, sci = 0, eng = 0, like = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(maths?|ganit)\s*\|?\s*(\d+)/i); if (m) { math = Number(m[2]); return; }
    m = t.match(/^(science|vigyan)\s*\|?\s*(\d+)/i); if (m) { sci = Number(m[2]); return; }
    m = t.match(/^(english|angrezi)\s*\|?\s*(\d+)/i); if (m) { eng = Number(m[2]); return; }
    m = t.match(/^(pasand|like)\s*\|?\s*(.+)$/i); if (m) { like = m[2].trim().toLowerCase(); return; }
  });
  if (!math && !sci) { L.push('  "maths | 65", "science | 70", "english | 55", "pasand | computer" lines do (100 me marks).'); return L.join('\n'); }
  L.push('  Maths: ' + math + ' | Science: ' + sci + ' | English: ' + eng + (like ? ' | pasand: ' + like : ''));
  L.push('');
  const opts = [];
  if (math >= 60 && sci >= 60) opts.push('Science (PCM/PCB) - engineering, medical, technical line khulti hai. Mehnat sabse zyada.');
  if (math >= 45) opts.push('Commerce with Maths - B.Com, CA, bank, computer kaam.');
  opts.push('Commerce (bina maths) - dukan, account, sales ka kaam.');
  if (eng >= 45) opts.push('Arts with English - teaching, police, sarkari kaam, language line.');
  else opts.push('Arts - sarkari naukri ki taiyari, teaching, aur aage BA.');
  opts.push('ITI / Polytechnic - 10th ke baad seedha hath ka kaam, jaldi kamai.');
  L.push('  Aapke liye theek:');
  opts.forEach(o => L.push('  - ' + o));
  L.push('');
  if (like) L.push('  Pasand "' + like + '" hai to usse jude stream ko pehle rakho - jo pasand hai wahi 2 saal nibhta hai.');
  L.push('  Stream se zindagi band nahi hoti. 11th ke baad course badal sakte ho, par 2 saal barbaad na karo.');
  L.push('  Apne school ke teacher se poocho: is school me kaunse stream hain aur kis me seat khaali rehti hai.');
  return L.join('\n');
});

auto('course-eligibility', 'Course ki shart', 'Aap us course ke liye eligible ho ya nahi.', v => {
  const L = ['Course ki shart:'];
  let course = '', marks = 0, stream = '', age = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(course|kaam)\s*\|?\s*(.+)$/i); if (m) { course = m[2].trim().toLowerCase(); return; }
    m = t.match(/^(marks|percent|%)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { marks = Number(m[2]); return; }
    m = t.match(/^(stream|vishay)\s*\|?\s*(.+)$/i); if (m) { stream = m[2].trim().toLowerCase(); return; }
    m = t.match(/^(umar|age)\s*\|?\s*(\d+)/i); if (m) { age = Number(m[2]); return; }
  });
  if (!course) { L.push('  "course | iti electrician", "marks | 62", "stream | 10th", "umar | 18" lines do.'); return L.join('\n'); }
  const RULES = [
    { k: /iti/, need: '10th pass', marks: 35 },
    { k: /polytechnic|diploma/, need: '10th pass (maths-science)', marks: 45 },
    { k: /b\.?tech|engineering/, need: '12th PCM', marks: 50 },
    { k: /b\.?sc|nursing|bmlt/, need: '12th science', marks: 50 },
    { k: /b\.?com|bba/, need: '12th (kisi bhi stream se)', marks: 45 },
    { k: /ba\b|b\.?a\./, need: '12th (kisi bhi stream se)', marks: 40 },
    { k: /computer|copa|dca|adca/, need: '10th pass', marks: 35 }
  ];
  const rule = RULES.find(r => r.k.test(course));
  L.push('  Course: ' + course + ' | marks: ' + (marks || '?') + (stream ? ' | stream: ' + stream : '') + (age ? ' | umar: ' + age : ''));
  L.push('');
  if (!rule) { L.push('  Is course ka rule yahan nahi hai. Course ki official site par "eligibility" dekho, ya college office me poocho.'); L.push('  Har jagah cutoff alag hota hai - yahan sirf aam shart hai.'); return L.join('\n'); }
  L.push('  Aam shart: ' + rule.need + ', kam se kam ' + rule.marks + '%');
  const ok = !marks || marks >= rule.marks;
  L.push('  ' + (ok ? 'Eligible ho (marks ke hisaab se).' : 'Marks kam hain (' + marks + '% < ' + rule.marks + '%) - improvement exam ya doosra course dekho.'));
  if (/pcm|science/.test(rule.need) && stream && !/science|pcm|pcb/.test(stream)) L.push('  Dhyan: stream "' + stream + '" hai, par is course ke liye science chahiye.');
  L.push('');
  L.push('  Yeh aam shart hai - asli cutoff, seat aur tarikh official website ya college office se confirm karo.');
  return L.join('\n');
});

auto('fees-vs-income', 'Fees kab niklegi', 'Course ki fees aur kamai se hisaab.', v => {
  const L = ['Fees kab niklegi:'];
  let fee = 0, years = 1, pay = 0, monthCost = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(fees|kharcha)\s*\|?\s*(\d+)/i); if (m) { fee = Number(m[2]); return; }
    m = t.match(/^(saal|years)\s*\|?\s*(\d+)/i); if (m) { years = Number(m[2]); return; }
    m = t.match(/^(kamai|salary|pay)\s*\|?\s*(\d+)/i); if (m) { pay = Number(m[2]); return; }
    m = t.match(/^(kharch|monthly)\s*\|?\s*(\d+)/i); if (m) { monthCost = Number(m[2]); return; }
  });
  if (!fee || !pay) { L.push('  "fees | 60000", "saal | 2", "kamai | 12000", "kharch | 5000" lines do.'); return L.join('\n'); }
  const totalFee = fee * years;
  const save = Math.max(1, pay - monthCost);
  const months = Math.ceil(totalFee / save);
  L.push('  Fees: ' + fee + ' x ' + years + ' saal = ' + totalFee + ' rupaye');
  L.push('  Kamai ' + pay + ' - mahine ka kharcha ' + monthCost + ' = ' + (pay - monthCost) + ' bachta hai');
  L.push('  Fees wapas: ' + months + ' mahine (' + (Math.round(months / 12 * 10) / 10) + ' saal)');
  L.push('');
  L.push('  Padhai ke ' + years + ' saal me kamai nahi hoti - woh alag nuksan hai.');
  L.push('  Loan le rahe ho to byaaj jodo: 10% par ' + totalFee + ' ka byaaj ' + Math.round(totalFee * 0.1 * years) + ' rupaye ke aas-paas.');
  L.push('  Fees ek saath nahi deni padti - kist aur scholarship ka pata karo, phir hisaab lagao.');
  return L.join('\n');
});

auto('study-hours-needed', 'Padhai ke ghante', 'Lakshya ke liye roz kitne ghante chahiye.', v => {
  const L = ['Padhai ke ghante:'];
  let now = 0, target = 0, days = 0, subjects = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(abhi|now)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { now = Number(m[2]); return; }
    m = t.match(/^(chahiye|target|goal)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { target = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = t.match(/^(subject|vishay|paper)\s*\|?\s*(\d+)/i); if (m) { subjects = Number(m[2]); return; }
  });
  if (!target) { L.push('  "abhi | 2", "chahiye | 4", "din | 60", "subject | 5" lines do (ghante roz).'); return L.join('\n'); }
  const gap = target - now;
  L.push('  Abhi: ' + (now || 0) + ' ghante roz | chahiye: ' + target + ' ghante');
  L.push('  ' + (gap > 0 ? 'Roz ' + (Math.round(gap * 10) / 10) + ' ghante badhane hain.' : 'Aap target par ho.'));
  L.push('');
  if (days) {
    L.push('  ' + days + ' din me: ' + Math.round(target * days) + ' ghante padhai');
    L.push('  Bache hue din ' + days + ' - koi din chhoota to uske ghante baaki dinon me baant do.');
    L.push('  Har hafte 1 din halka rakho (' + (Math.round(target * 0.5 * 10) / 10) + ' ghante) - warna 2 hafte me thak jaaoge.');
  }
  if (subjects) L.push('  ' + subjects + ' subject me: roz ' + (Math.round(target / subjects * 60)) + ' minute har ek ko.');
  L.push('');
  L.push('  Ghante se zyada "kaise" matter karta hai: phone door rakho, 25 minute padho, 5 minute break.');
  L.push('  Roz 4 ghante 30 din = 120 ghante. Roz 1 ghanta 120 din = 120 ghante. Waqt ka hisaab aisa hi hai.');
  return L.join('\n');
});

auto('scholarship-checklist', 'Scholarship ka kaghaz', 'Scholarship form ke liye kya-kya chahiye.', v => {
  const L = ['Scholarship ka kaghaz:'];
  let kind = '';
  lines(v).forEach(l => { const m = l.match(/^(kism|type|scheme)\s*\|?\s*(.+)$/i); if (m) kind = m[2].trim().toLowerCase(); else if (!l.includes('|')) kind = l.trim().toLowerCase(); });
  L.push('  Scheme: ' + (kind || 'aam (state scholarship)'));
  L.push('');
  L.push('  Har scholarship me lagbhag yeh chahiye:');
  L.push('  1. Aadhaar card (student ka)');
  L.push('  2. Bank passbook - student ke apne naam ki, Aadhaar se juda hua');
  L.push('  3. Pichhli class ki marksheet');
  L.push('  4. School/college ka bonafide ya admission receipt');
  L.push('  5. Fee receipt');
  L.push('  6. Jati praman patra (agar lagu ho)');
  L.push('  7. Aay praman patra (family income) - tehsil se');
  L.push('  8. Nivas praman patra / domicile (agar maanga ho)');
  L.push('  9. Photo aur signature (scan ki hui, chhoti size)');
  L.push('  10. Mobile number jo student ke naam par ho');
  L.push('');
  L.push('  Sabse zyada form isliye rad hote hain: bank account Aadhaar se juda nahi hota, naam ki spelling alag hoti hai, aur aay praman patra purana hota hai.');
  L.push('  Ek folder me sab ki scan copy rakho: PDF, 200 KB se kam, naam saaf padhne layak.');
  L.push('  Tarikhein official portal par hi dekho - yahan koi tarikh nahi batayi ja rahi.');
  return L.join('\n');
});

auto('apprenticeship-steps', 'Apprenticeship kaise', 'ITI ke baad training ka tareeka.', v => {
  const L = ['Apprenticeship kaise:'];
  let trade = '', year = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(trade|kaam)\s*\|?\s*(.+)$/i); if (m) { trade = m[2].trim(); return; }
    m = t.match(/^(saal|year|pass)\s*\|?\s*(.+)$/i); if (m) { year = m[2].trim(); return; }
  });
  L.push('  Trade: ' + (trade || '______') + (year ? ' | pass: ' + year : ''));
  L.push('');
  L.push('  Tarteeb:');
  L.push('  1. Apprenticeship portal par register karo (student ke roop me). Aadhaar aur bank detail chahiye.');
  L.push('  2. Apne trade ke liye "establishment" me seat dhoondo - factory, workshop, ya sarkari office.');
  L.push('  3. Jo seat pasand aaye us par apply karo. Company khud chunti hai.');
  L.push('  4. Chun liye jao to contract hota hai - usme kitne saal aur kitna stipend likha hota hai.');
  L.push('  5. Training ke baad certificate milta hai, jo naukri me kaam aata hai.');
  L.push('');
  L.push('  Yaad rakho:');
  L.push('  - Apprenticeship me stipend milta hai, fees nahi lagti. Koi paisa maange to dhokha hai.');
  L.push('  - Contract par sign karne se pehle stipend, ghante aur kaam likha dekho.');
  L.push('  - ITI ka certificate aur marksheet saath rakho.');
  L.push('');
  L.push('  Seat aur tarikh official portal par hi dekho - har mahine nayi seat aati hain.');
  return L.join('\n');
});

auto('skill-to-job-map', 'Skill se kaam', 'Aapki skill se kaunse kaam milte hain.', v => {
  const L = ['Skill se kaam:'];
  const have = [];
  lines(v).forEach(l => {
    const m = l.match(/^(skill|hai|aata)\s*\|?\s*(.+)$/i);
    const src = m ? m[2] : (l.includes('|') ? l.split('|')[1] : l);
    String(src || '').split(/[,;]/).map(s => s.trim().toLowerCase()).filter(Boolean).forEach(s => have.push(s));
  });
  if (!have.length) { L.push('  "skill | typing, mobile repair, bolna" jaisi line do.'); return L.join('\n'); }
  const MAP = [
    { k: /typ|typing|data entry/, jobs: ['Data entry operator', 'Computer operator', 'Back office assistant'] },
    { k: /mobile|phone repair|repair/, jobs: ['Mobile repair shop assistant', 'Service centre technician'] },
    { k: /bolna|speaking|sales|baat/, jobs: ['Shop salesperson', 'Field agent', 'Calling work'] },
    { k: /driv|bike|car/, jobs: ['Delivery partner', 'Driver', 'Courier'] },
    { k: /cook|khana|rasoi/, jobs: ['Hotel/restaurant helper', 'Tiffin service', 'Canteen cook'] },
    { k: /bijli|electric|wiring/, jobs: ['Electrician helper', 'Maintenance trainee'] },
    { k: /computer|excel|word/, jobs: ['Office assistant', 'Billing operator', 'Computer teacher (tuition)'] },
    { k: /design|photo|video|edit/, jobs: ['Photo studio assistant', 'Reels/video editing', 'Banner printing shop'] },
    { k: /padha|teach|tuition/, jobs: ['Home tuition', 'Coaching assistant'] },
    { k: /likh|writing|content/, jobs: ['Content writing (small pages)', 'Social media handling'] }
  ];
  L.push('  Skills: ' + have.join(', '));
  L.push('');
  let found = 0;
  have.forEach(s => {
    const m = MAP.find(x => x.k.test(s));
    if (m) { found++; L.push('  ' + s + ' -> ' + m.jobs.join(' | ')); }
    else L.push('  ' + s + ' -> seedha kaam ka naam nahi pata, par isse juda shop/factory me poocho.');
  });
  L.push('');
  if (found) L.push('  ' + found + ' skill se seedha kaam mil raha hai. Ab in dukano/factories me jaake poocho - "kaam chahiye" kehne se better hai "yeh kaam aata hai".');
  L.push('  Ek skill par 3 mahine kaam karke doosri skill jodo - kamai badhti hai.');
  return L.join('\n');
});

auto('career-question-list', 'Counsellor se sawal', 'Career counselling me kya poochhna hai.', v => {
  const L = ['Counsellor se sawal:'];
  let interest = '';
  lines(v).forEach(l => { const m = l.match(/^(pasand|interest|kaam)\s*\|?\s*(.+)$/i); if (m) interest = m[2].trim(); });
  L.push('  Pasand: ' + (interest || '________'));
  L.push('');
  L.push('  Yeh 10 sawal poocho (jawab likh lo):');
  L.push('  1. Mere marks aur pasand ke hisaab se kaunse 3 course theek hain?');
  L.push('  2. Har course ki fees, saal aur admission ki shart kya hai?');
  L.push('  3. Is course ke baad log kahan kaam karte hain - 2 asli misal?');
  L.push('  4. Shuru me salary kitni milti hai?');
  L.push('  5. Kis cheez ki taiyari abhi se karni chahiye?');
  L.push('  6. Koi scholarship ya free seat mil sakti hai?');
  L.push('  7. Hostel chahiye ya ghar se aa-jaa sakta hoon?');
  L.push('  8. Is course me kitne bachche padhte hain, kitne chhod dete hain?');
  L.push('  9. Agar 1 saal me mann badal jaye to kya kar sakta hoon?');
  L.push('  10. Aap mujhe kis se baat karne ko kahoge jo yeh kaam karta ho?');
  L.push('');
  L.push('  Counsellor ka kaam course bechna nahi, raasta dikhana hai. Jo sirf apne college ka naam le, usse doosri jagah bhi poocho.');
  L.push('  Jawab likh ke lao - ghar par baat karne me kaam aayenge.');
  return L.join('\n');
});
