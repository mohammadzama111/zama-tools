/* Zama OS - batch 73: new unique rows #651-#660 (dukan ka udhaar khata) */
auto('udhaar-khata', 'Udhaar khata', 'Kis par kitna udhaar hai - poora hisaab.', v => {
  const L = ['Udhaar khata:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const amt = Number((p[1] || '').replace(/[^\d.]/g, ''));
    const paid = Number((p[3] || '').replace(/[^\d.]/g, ''));
    if (!amt) return;
    rows.push({ name: p[0], amt: amt, day: p[2] || '', paid: paid || 0 });
  });
  if (!rows.length) { L.push('  "naam | 500 | 10/12 | 200" jaisi lines do (naam | udhaar | tarikh | diya).'); return L.join('\n'); }
  let total = 0, paidTotal = 0;
  L.push('  Naam | udhaar | diya | baaki');
  rows.forEach(r => {
    const left = r.amt - r.paid;
    total += r.amt; paidTotal += r.paid;
    L.push('  ' + r.name + ' | ' + r.amt + ' | ' + r.paid + ' | ' + left + (r.day ? ' (' + r.day + ')' : ''));
  });
  L.push('');
  L.push('  Kul udhaar: ' + total + ' | mila: ' + paidTotal + ' | baaki: ' + (total - paidTotal));
  const biggest = rows.slice().sort((a, b) => (b.amt - b.paid) - (a.amt - a.paid))[0];
  if (biggest.amt - biggest.paid > 0) L.push('  Sabse zyada baaki: ' + biggest.name + ' (' + (biggest.amt - biggest.paid) + ')');
  L.push('');
  L.push('  Har mahine ki 1 tarikh ko yeh khata dekho. Jo 30 din se upar ho, usko pehle yaad dilao.');
  return L.join('\n');
});

auto('udhaar-age', 'Udhaar kitna purana', 'Kis customer ka udhaar kitne din se baaki hai.', v => {
  const L = ['Udhaar kitna purana:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 3) return;
    const m = p[2].match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);
    if (!m) return;
    const y = m[3] ? (Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3])) : new Date().getFullYear();
    const d = new Date(y, Number(m[2]) - 1, Number(m[1]));
    const amt = Number((p[1] || '').replace(/[^\d.]/g, ''));
    if (!amt || isNaN(d.getTime())) return;
    rows.push({ name: p[0], amt: amt, days: Math.round((new Date() - d) / 86400000) });
  });
  if (!rows.length) { L.push('  "naam | 500 | 10/11/2026" jaisi lines do (naam | udhaar | tarikh).'); return L.join('\n'); }
  const b = { '0-15 din': [], '16-30 din': [], '31-60 din': [], '60 din se upar': [] };
  rows.forEach(r => {
    const k = r.days <= 15 ? '0-15 din' : r.days <= 30 ? '16-30 din' : r.days <= 60 ? '31-60 din' : '60 din se upar';
    b[k].push(r);
  });
  Object.keys(b).forEach(k => {
    const list = b[k];
    const sum = list.reduce((a, x) => a + x.amt, 0);
    L.push('  ' + k + ': ' + list.length + ' log, ' + sum + ' rupaye');
    list.forEach(r => L.push('    ' + r.name + ' - ' + r.amt + ' (' + r.days + ' din)'));
  });
  L.push('');
  const old = b['60 din se upar'].concat(b['31-60 din']);
  if (old.length) L.push('  ' + old.length + ' customer 30 din se upar hain - inko is hafte mil ke baat karo, sirf phone par bharosa mat karo.');
  else L.push('  Koi udhaar 30 din se purana nahi - accha hisaab hai.');
  L.push('  Naya udhaar dene se pehle purana baaki wala hisaab dekho.');
  return L.join('\n');
});

auto('udhaar-limit', 'Kitna udhaar dena', 'Mahine ki bikri se udhaar ki hadd nikaalo.', v => {
  const L = ['Kitna udhaar dena:'];
  let sale = 0, given = 0, pct = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(bikri|sale|mahina)\s*\|?\s*(\d+)/i); if (m) { sale = Number(m[2]); return; }
    m = t.match(/^(udhaar|diya|baaki)\s*\|?\s*(\d+)/i); if (m) { given = Number(m[2]); return; }
    m = t.match(/^(hadd|limit|percent)\s*\|?\s*(\d+)/i); if (m) { pct = Number(m[2]); return; }
  });
  if (!sale) { L.push('  "bikri | 40000" (mahine ki), "udhaar | 12000" lines do. "hadd | 30" (percent) bhi.'); return L.join('\n'); }
  const limit = Math.round(sale * pct / 100);
  L.push('  Mahine ki bikri: ' + sale + ' | udhaar ki hadd: ' + limit + ' (' + pct + '%)');
  if (given) {
    L.push('  Abhi udhaar: ' + given + ' (' + Math.round(given / sale * 100) + '%)');
    if (given > limit) L.push('  Hadd se ' + (given - limit) + ' zyada. Naya udhaar band karo, purana vasool karo.');
    else L.push('  Hadd ke andar hai. Aur ' + (limit - given) + ' tak de sakte ho.');
  }
  L.push('');
  L.push('  Niyam: udhaar me kabhi bhi mahine ki bikri ka 30% se zyada mat lagao.');
  L.push('  Udhaar ka paisa tumhara nahi hai jab tak wapas na aaye. Dukan chalane ke liye nakad chahiye.');
  L.push('  Ek hi customer ko 2 baar se zyada udhaar mat do jab tak pehla wapas na ho.');
  return L.join('\n');
});

auto('udhaar-reminder-lines', 'Udhaar yaad dilane ki line', 'Customer ko udhaar wapas mangne ke liye.', v => {
  const L = ['Udhaar yaad dilane ki line:'];
  let name = '', amt = 0, days = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(naam|name)\s*\|?\s*(.+)$/i); if (m) { name = m[2].trim(); return; }
    m = t.match(/^(rakam|amount|udhaar)\s*\|?\s*(\d+)/i); if (m) { amt = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  if (!amt) { L.push('  "naam | Salim", "rakam | 500", "din | 20" lines do.'); return L.join('\n'); }
  L.push('  ' + (name || 'Customer') + ' - ' + amt + ' rupaye' + (days ? ', ' + days + ' din se' : ''));
  L.push('');
  if (days && days <= 7) {
    L.push('  Pehla message (halka):');
    L.push('  "Namaste ' + (name || 'ji') + ', ' + amt + ' rupaye ka hisaab baaki hai. Jab aasani ho tab de dijiye, koi jaldi nahi."');
  } else if (days && days <= 30) {
    L.push('  Doosra message (seedha par izzat se):');
    L.push('  "Namaste ' + (name || 'ji') + ', ' + amt + ' rupaye ' + days + ' din se baaki hai. Is hafte de denge to badi meharbani."');
  } else {
    L.push('  Teesra message (saaf baat):');
    L.push('  "Namaste ' + (name || 'ji') + ', ' + amt + ' rupaye ' + (days || 40) + ' din se baaki hain. Aaj mil ke tay kar lein - poori ya thodi-thodi."');
  }
  L.push('');
  L.push('  Niyam: gaali nahi, dhamki nahi. Kisi ke saamne mat bolo - akela bulao. Do log gawah rakho.');
  L.push('  Message ka screenshot rakho. Zubani baat ke baad "aaj itna diya" likh ke bhejo.');
  return L.join('\n');
});

auto('udhaar-recovery-plan', 'Udhaar vasooli ka plan', 'Kis se kab paisa lena hai - hafte ka plan.', v => {
  const L = ['Udhaar vasooli ka plan:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const amt = Number((p[1] || '').replace(/[^\d.]/g, ''));
    if (!amt) return;
    rows.push({ name: p[0], amt: amt, days: Number((p[2] || '0').replace(/[^\d]/g, '')) || 0 });
  });
  if (!rows.length) { L.push('  "naam | 500 | 45" jaisi lines do (naam | udhaar | kitne din purana).'); return L.join('\n'); }
  rows.sort((a, b) => b.days - a.days || b.amt - a.amt);
  const total = rows.reduce((a, x) => a + x.amt, 0);
  L.push('  Kul udhaar: ' + total + ' | customer: ' + rows.length);
  L.push('');
  L.push('  Hafta 1 (sabse purane):');
  rows.slice(0, 3).forEach(r => L.push('    ' + r.name + ' - ' + r.amt + ' (' + r.days + ' din)'));
  L.push('  Hafta 2:');
  rows.slice(3, 6).forEach(r => L.push('    ' + r.name + ' - ' + r.amt + ' (' + r.days + ' din)'));
  if (rows.length > 6) {
    L.push('  Hafta 3-4:');
    rows.slice(6).forEach(r => L.push('    ' + r.name + ' - ' + r.amt + ' (' + r.days + ' din)'));
  }
  L.push('');
  L.push('  Tareeka: pehle phone, phir ghar par milna, phir likhit yaad-dihani. Har baat ke baad ek line likho.');
  L.push('  Poora paisa na ho to thoda-thoda lo - ' + Math.round(total / rows.length) + ' rupaye ka ausat har customer se.');
  L.push('  Ek mahine me ' + total + ' ka aadha bhi aa jaye to dukan ka nakad theek ho jata hai.');
  return L.join('\n');
});

auto('cash-vs-udhaar', 'Nakad aur udhaar', 'Din ki bikri me nakad kitna, udhaar kitna.', v => {
  const L = ['Nakad aur udhaar:'];
  let cash = 0, credit = 0, upi = 0, kharch = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(nakad|cash)\s*\|?\s*(\d+)/i); if (m) { cash = Number(m[2]); return; }
    m = t.match(/^(udhaar|credit)\s*\|?\s*(\d+)/i); if (m) { credit = Number(m[2]); return; }
    m = t.match(/^(upi|online)\s*\|?\s*(\d+)/i); if (m) { upi = Number(m[2]); return; }
    m = t.match(/^(kharch|kharcha|expense)\s*\|?\s*(\d+)/i); if (m) { kharch = Number(m[2]); return; }
  });
  const sale = cash + credit + upi;
  if (!sale) { L.push('  "nakad | 3000", "udhaar | 1200", "upi | 800", "kharch | 500" lines do.'); return L.join('\n'); }
  L.push('  Bikri: ' + sale + ' | nakad: ' + cash + ' | UPI: ' + upi + ' | udhaar: ' + credit);
  L.push('  Haath me aaya: ' + (cash + upi) + ' (' + Math.round((cash + upi) / sale * 100) + '%)');
  L.push('  Udhaar gaya: ' + credit + ' (' + Math.round(credit / sale * 100) + '%)');
  if (kharch) {
    L.push('  Kharcha: ' + kharch + ' | din ka bacha: ' + (cash + upi - kharch));
    if (cash + upi - kharch < 0) L.push('  Aaj nakad kam pad gaya - kal udhaar band rakho.');
  }
  L.push('');
  if (credit > sale * 0.3) L.push('  Udhaar 30% se zyada hai - dukan ka nakad sookh raha hai. Kal se udhaar kam karo.');
  else L.push('  Udhaar theek hadd me hai.');
  L.push('  Roz shaam ko yeh 4 ank likho - mahine ke aakhir me sab samajh aa jayega.');
  return L.join('\n');
});

auto('khata-page-format', 'Khata page ka format', 'Notebook me udhaar ka page kaise banaye.', v => {
  const L = ['Khata page ka format:'];
  let shop = '';
  lines(v).forEach(l => { const m = l.match(/^(dukan|shop|naam)\s*\|?\s*(.+)$/i); if (m) shop = m[2].trim(); });
  L.push('  Dukan: ' + (shop || '________'));
  L.push('');
  L.push('  Ek customer ka ek page. Upar yeh likho:');
  L.push('  Naam: ____________ | Phone: ____________ | Ghar/mohalla: ____________');
  L.push('  Shuru ka baaki: ______ rupaye');
  L.push('');
  L.push('  Phir 5 khane wali table:');
  L.push('  Tarikh | Saman | Udhaar (+) | Jama (-) | Baaki');
  L.push('  ______ | ______ | ______ | ______ | ______');
  L.push('');
  L.push('  Niyam:');
  L.push('  1. Udhaar aur jama dono likho, sirf udhaar nahi.');
  L.push('  2. Har line ke baad "baaki" nikaal ke likho - jodne ki galti pakdi jayegi.');
  L.push('  3. Customer se sign karwao jab 500 se zyada ho.');
  L.push('  4. Paisa milne par line kaat do, mitana nahi.');
  L.push('  5. Har mahine ki 1 tarikh ko sab page dekho aur total nikalo.');
  L.push('');
  L.push('  Page par phone number zaroor likho - naam yaad nahi rehta, phone se mil jata hai.');
  return L.join('\n');
});

auto('udhaar-part-payment', 'Thoda-thoda paisa', 'Customer thoda de raha hai - kitna baaki, kitne mahine.', v => {
  const L = ['Thoda-thoda paisa:'];
  let amt = 0, pay = 0, every = 'mahina';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(udhaar|rakam|amount)\s*\|?\s*(\d+)/i); if (m) { amt = Number(m[2]); return; }
    m = t.match(/^(har\s*baar|pay|kist|instalment)\s*\|?\s*(\d+)/i); if (m) { pay = Number(m[2]); return; }
    m = t.match(/^(kab|every)\s*\|?\s*(hafte|hafta|mahine|mahina|roz|din)/i); if (m) { every = m[2].toLowerCase(); return; }
  });
  if (!amt || !pay) { L.push('  "udhaar | 3000", "har baar | 500", "kab | mahina" lines do.'); return L.join('\n'); }
  const times = Math.ceil(amt / pay);
  L.push('  Udhaar: ' + amt + ' | har ' + every + ': ' + pay);
  L.push('  Kist: ' + times + ' (' + (times - 1) + ' x ' + pay + ' + aakhri ' + (amt - (times - 1) * pay) + ')');
  const days = /hafte|hafta/.test(every) ? times * 7 : /roz|din/.test(every) ? times : times * 30;
  L.push('  Poora paisa: ' + days + ' din me');
  L.push('');
  L.push('  Receipt par likho: "aaj ' + pay + ' rupaye jama hue, baaki ' + (amt - pay) + ' rupaye. Agli kist ' + every + ' ki."');
  L.push('  Har kist ke baad likho - zubani hisaab me jhagda hota hai.');
  L.push('  Do kist chhoot jaye to nayi kist mat banao, pehle purani baat karo.');
  return L.join('\n');
});

auto('bad-debt-note', 'Kab hisaab band karo', 'Jo udhaar wapas nahi aa raha - kab chhodna hai.', v => {
  const L = ['Kab hisaab band karo:'];
  let amt = 0, days = 0, tries = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(rakam|udhaar|amount)\s*\|?\s*(\d+)/i); if (m) { amt = Number(m[2]); return; }
    m = t.match(/^(din|days|purana)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = t.match(/^(koshish|try|baar)\s*\|?\s*(\d+)/i); if (m) { tries = Number(m[2]); return; }
  });
  if (!amt) { L.push('  "rakam | 500", "din | 120", "koshish | 4" lines do.'); return L.join('\n'); }
  L.push('  Rakam: ' + amt + ' | ' + days + ' din purana | ' + tries + ' baar baat hui');
  L.push('');
  if (days >= 90 && tries >= 3) {
    L.push('  Ab chhod do - par likh ke chhodo:');
    L.push('  "Tarikh: ______. ' + amt + ' rupaye ka udhaar wapas nahi aaya. ' + tries + ' baar baat ki. Aage udhaar band."');
    L.push('  Us customer ko dobara udhaar mat do, nakad par saman do.');
  } else if (days >= 60) {
    L.push('  Aakhri koshish: ghar par milo, ya kisi samajhdar aadmi ko saath le jao.');
    L.push('  Uske baad likh ke band karo.');
  } else {
    L.push('  Abhi waqt hai. Ek baar phone, ek baar ghar, aur ek likhit yaad-dihani.');
  }
  L.push('');
  L.push('  Chhoda hua udhaar dukan ka kharcha hai - mahine ke hisaab me "doobta paisa" likho.');
  L.push('  Dhamki, gaali, ya zabardasti mat karo - case ban jata hai aur izzat jati hai.');
  return L.join('\n');
});

auto('credit-check-questions', 'Udhaar dene se pehle', 'Naye customer ko udhaar dene se pehle 6 sawal.', v => {
  const L = ['Udhaar dene se pehle:'];
  let name = '', amt = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(naam|name)\s*\|?\s*(.+)$/i); if (m) { name = m[2].trim(); return; }
    m = t.match(/^(rakam|amount|udhaar)\s*\|?\s*(\d+)/i); if (m) { amt = Number(m[2]); return; }
  });
  L.push('  Customer: ' + (name || '________') + (amt ? ' | udhaar: ' + amt : ''));
  L.push('');
  L.push('  1. Yeh aadmi mohalle me kitne din se rehta hai? Naya hai to udhaar nahi.');
  L.push('  2. Pehle kabhi nakad par saman liya hai?');
  L.push('  3. Kisi aur dukandar ne isko udhaar diya hai? Kya kehte hain?');
  L.push('  4. Phone number aur ghar ka pata de raha hai?');
  L.push('  5. Kaam kya karta hai - mahine me paisa kab aata hai?');
  L.push('  6. Udhaar kab tak wapas karega - tarikh bata raha hai ya "baad me"?');
  L.push('');
  L.push('  Tarikh nahi bata raha, pata nahi de raha, ya naya aadmi hai - to udhaar mat do. Nakad par saman do, bura mat mano.');
  L.push('  Udhaar dene par: rakam, tarikh aur phone khate me likho, aur usse ek line likhwao.');
  L.push('  Pehli baar me chhoti rakam do. Wapas kar de to agli baar thoda zyada.');
  return L.join('\n');
});
