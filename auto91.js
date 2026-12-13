/* Zama OS - batch 91: new unique rows #831-#840 (library ka kaam) */
auto('book-condition-grade', 'Kitaab ki halat', 'Kitaab ki halat ka grade aur note.', v => {
  const L = ['Kitaab ki halat:'];
  let kitaab = '', saal = 0, kya = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kitaab|book|naam)\s*\|?\s*(.+)$/i); if (m) { kitaab = m[2].trim(); return; }
    m = t.match(/^(saal|umar|year)\s*\|?\s*(\d+)/i); if (m) { saal = Number(m[2]); return; }
    m = t.match(/^(kya|kami|problem)\s*\|?\s*(.+)$/i); if (m) { kya = m[2].trim(); return; }
  });
  L.push('  Kitaab: ' + (kitaab || '________') + (saal ? ' | ' + saal + ' saal purani' : '') + (kya ? ' | kami: ' + kya : ''));
  L.push('');
  L.push('  Grade:');
  L.push('  A - nayi jaisi, koi daag nahi, jild mazboot.');
  L.push('  B - thodi purani, halke daag, sab page maujood.');
  L.push('  C - daag ya phate page, par padhi ja sakti hai.');
  L.push('  D - jild khuli, page gayab, ya panne chipke. Repair ya hatao.');
  L.push('');
  if (/jild|cover/.test(kya)) L.push('  Jild khuli hai - tape se turant band karo, warna page girne lagenge.');
  if (/page|panne|gayab/.test(kya)) L.push('  Page gayab - pehle andar dekho, phir catalogue me note karo. Adhoori kitaab rakhna galat hai.');
  if (/daag|geela/.test(kya)) L.push('  Daag/geela - dhoop me sukhao mat (page mud jate hain), hawa me sookho.');
  if (saal > 15) L.push('  ' + saal + ' saal purani hai - iski copy sambhal ke rakho, dobara nahi milegi.');
  L.push('');
  L.push('  Grade har kitaab par likho (andar pehle page par pencil se) - agla banda bhi jaan jayega.');
  return L.join('\n');
});

auto('donation-log', 'Kitaab ka tohfa', 'Kisne kitni kitaab di - hisaab aur shukriya.', v => {
  const L = ['Kitaab ka tohfa:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const n = Number((p[1] || '').replace(/[^\d]/g, ''));
    if (!n) return;
    rows.push({ name: p[0], n: n, day: p[2] || '' });
  });
  if (!rows.length) { L.push('  "naam | kitni kitaabein | tarikh" jaisi lines do.'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.n, 0);
  L.push('  Donor: ' + rows.length + ' | kitaabein: ' + total);
  L.push('');
  rows.sort((a, b) => b.n - a.n).forEach(r => L.push('  ' + r.name + ': ' + r.n + ' kitaabein' + (r.day ? ' (' + r.day + ')' : '')));
  L.push('');
  L.push('  Shukriya ka message:');
  L.push('  "Assalamu alaikum ' + rows[0].name + ', aapne ' + rows[0].n + ' kitaabein library ko di - bahut shukriya. Aapka naam register me likh diya gaya hai. Allah aapko jazaye khair de."');
  L.push('');
  L.push('  Register me yeh likho: donor ka naam, phone, tarikh, kitaabon ki ginti, aur koi shart (agar donor ne koi rakhi ho).');
  L.push('  Har donation ki photo lo aur naam ke saath rakho - baad me "maine di thi" ka jhagda nahi hota.');
  L.push('  Donor ko ek line ka shukriya zaroor bhejo - wahi dobara donation ka sabab banta hai.');
  return L.join('\n');
});

auto('book-request-queue', 'Maangi hui kitaabein', 'Kaunsi kitaab kitne logon ne maangi.', v => {
  const L = ['Maangi hui kitaabein:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (!p[0]) return;
    rows.push({ book: p[0], by: p[1] || '' });
  });
  if (!rows.length) { L.push('  "kitaab ka naam | kisne maangi" jaisi lines do.'); return L.join('\n'); }
  const count = {};
  rows.forEach(r => { count[r.book] = (count[r.book] || 0) + 1; });
  const order = Object.keys(count).sort((a, b) => count[b] - count[a]);
  L.push('  Kul request: ' + rows.length + ' | alag kitaabein: ' + order.length);
  L.push('');
  order.forEach(k => L.push('  ' + k + ': ' + count[k] + ' log'));
  L.push('');
  L.push('  Pehle le aao: ' + order[0] + ' (' + count[order[0]] + ' log maang rahe hain)');
  L.push('');
  L.push('  Jo kitaab 3 ya zyada log maangein, wo khareedne layak hai. Ek-do logon ki request ke liye intezar karo.');
  L.push('  Kisi ko bol do: "aapki request likh li, mile to bata denge" - request bhoolna sabse bura lagta hai.');
  L.push('  Purani request 3 mahine baad hatao, warna list badhti rehti hai.');
  return L.join('\n');
});

auto('shelf-inventory-count', 'Almari ki ginti', 'Kaunsi shelf me kitni kitaabein hain.', v => {
  const L = ['Almari ki ginti:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const expected = Number((p[1] || '').replace(/[^\d]/g, ''));
    const found = Number((p[2] || '').replace(/[^\d]/g, ''));
    if (!expected) return;
    rows.push({ shelf: p[0], expected: expected, found: isNaN(found) ? expected : found });
  });
  if (!rows.length) { L.push('  "shelf | honi chahiye | mili" jaisi lines do. Jaise: "A1 | 40 | 38"'); return L.join('\n'); }
  let e = 0, f = 0;
  rows.forEach(r => { e += r.expected; f += r.found; });
  L.push('  Almariyaan: ' + rows.length + ' | honi chahiye: ' + e + ' | mili: ' + f);
  L.push('  Farq: ' + (f - e) + (f === e ? ' (poora hisaab barabar)' : ''));
  L.push('');
  const short = rows.filter(r => r.found < r.expected);
  const extra = rows.filter(r => r.found > r.expected);
  if (short.length) {
    L.push('  Kam mili:');
    short.forEach(r => L.push('  ' + r.shelf + ': ' + (r.expected - r.found) + ' kam'));
  }
  if (extra.length) {
    L.push('  Zyada mili (kahin aur ki kitaab):');
    extra.forEach(r => L.push('  ' + r.shelf + ': ' + (r.found - r.expected) + ' zyada'));
  }
  if (!short.length && !extra.length) L.push('  Sab theek - koi kitaab idhar-udhar nahi.');
  L.push('');
  L.push('  Mahine me ek baar ek almari ki ginti karo - poora ek saath karne me 3 ghante lagte hain, ek almari 15 minute.');
  L.push('  Jo kitaab kam mile, use "gayab" list me daalo aur member register se milao.');
  return L.join('\n');
});

auto('missing-book-search', 'Kitaab nahi mili', 'Kho gayi kitaab dhoondhne ka tareeka.', v => {
  const L = ['Kitaab nahi mili:'];
  let kitaab = '', kab = '', kiske = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kitaab|book|naam)\s*\|?\s*(.+)$/i); if (m) { kitaab = m[2].trim(); return; }
    m = t.match(/^(kab|kab\s*se|tarikh)\s*\|?\s*(.+)$/i); if (m) { kab = m[2].trim(); return; }
    m = t.match(/^(kiske|member|kisne)\s*\|?\s*(.+)$/i); if (m) { kiske = m[2].trim(); return; }
  });
  L.push('  Kitaab: ' + (kitaab || '________') + (kab ? ' | gayab kab se: ' + kab : '') + (kiske ? ' | aakhri member: ' + kiske : ''));
  L.push('');
  L.push('  Tarteek:');
  L.push('  1. Register me dekho - aakhri baar kis member ko di thi.');
  L.push('  2. Us member ko phone karo, izzat se: "kitaab mil gayi kya?"');
  L.push('  3. Apni almari dobara dekho - ghalat shelf me reh jati hai (isi topic ki bagal me).');
  L.push('  4. Doosre member ke ghar? (kabhi kisi ne aage de di hoti hai)');
  L.push('  5. Do hafte baad bhi na mile to register me "gayab" likho aur usi ki doosri copy order karo.');
  L.push('');
  L.push('  Niyam: member se jhagda mat karo. Kitaab ki keemat se zyada member ka bharosa mehnga hai.');
  L.push('  Aage se: har kitaab dene se pehle member ka naam aur tarikh likho - bina iske dhoondhna mushkil hota hai.');
  L.push('  Mehnge/nayi kitaab ke liye chhoti security rakho - wapas karne par lautao.');
  return L.join('\n');
});

auto('member-welcome', 'Naye member ka swagat', 'Naye member ko kya batana hai.', v => {
  const L = ['Naye member ka swagat:'];
  let naam = '', mahina = '6', fees = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(naam|member)\s*\|?\s*(.+)$/i); if (m) { naam = m[2].trim(); return; }
    m = t.match(/^(mahina|period)\s*\|?\s*(\d+)/i); if (m) { mahina = m[2]; return; }
    m = t.match(/^(fees|rakam)\s*\|?\s*(\d+)/i); if (m) { fees = m[2]; return; }
  });
  L.push('  Member: ' + (naam || '________') + ' | ' + mahina + ' mahine' + (fees ? ' | fees: ' + fees : ''));
  L.push('');
  L.push('  Message:');
  L.push('  "Assalamu alaikum ' + (naam || 'ji') + ', Husaini Library me aapka swagat hai.');
  L.push('  Aap ' + mahina + ' mahine ke liye member ban gaye hain' + (fees ? ', fees ' + fees + ' rupaye' : '') + '.');
  L.push('  Niyam chhote hain: kitaab 14 din ke liye milegi, waqt par wapas karna hai; kitaab par likhna nahi;');
  L.push('  der hone par 1 rupaye roz late fees hai. Koi kitaab chahiye ho to bata dijiye, mangwa denge.');
  L.push('  Padhne ka shauq barqarar rahe. Shukriya."');
  L.push('');
  L.push('  Saath me yeh do:');
  L.push('  - Member card (naam, number, valid tarikh)');
  L.push('  - Library ka time aur jagah likhi parchi');
  L.push('  - Register me entry: naam, phone, pata, fees, tarikh');
  L.push('');
  L.push('  Pehli kitaab chunne me madad karo - jo pasand aaye wahi padhega. Pehli kitaab lambi/ mushkil mat do.');
  return L.join('\n');
});

auto('library-timing-plan', 'Library ka time', 'Kab khuli rahe - bheed ke hisaab se.', v => {
  const L = ['Library ka time:'];
  const rows = [];
  let members = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length >= 2 && /\d/.test(p[1])) {
      const n = Number(p[1].replace(/[^\d]/g, ''));
      if (/subah|dopahar|shaam|raat|morning|afternoon|evening/i.test(p[0])) rows.push({ time: p[0], n: n });
      else members = n;
      return;
    }
    const m = l.match(/^(member|members|log)\s*\|?\s*(\d+)/i);
    if (m) members = Number(m[2]);
  });
  L.push('  Members: ' + (members || '?'));
  if (rows.length) {
    L.push('');
    L.push('  Bheed:');
    rows.sort((a, b) => b.n - a.n).forEach(r => L.push('  ' + r.time + ': ' + r.n + ' log'));
    L.push('');
    L.push('  Sabse zyada bheed: ' + rows[0].time + ' - is waqt kam se kam 2 log rakho (ek register, ek almari).');
    L.push('  Sabse kam: ' + rows[rows.length - 1].time + ' - is waqt kitaab lagane (shelving) ka kaam karo.');
  } else {
    L.push('  Bheed ka waqt bhi likho: "shaam | 15"');
  }
  L.push('');
  L.push('  Aam tarteek: school ke baad (4-7) sabse zyada bheed, subah (10-12) kam.');
  L.push('  Har din ka time ek jaisa rakho - log aadat banate hain. Roz badalne se koi nahi aata.');
  L.push('  Ek din hafte me band rakho (jaise Juma ki dopahar) - safai aur hisaab ke liye.');
  return L.join('\n');
});

auto('reading-challenge', 'Padhne ka challenge', 'Members ke liye challenge ka plan.', v => {
  const L = ['Padhne ka challenge:'];
  let members = 0, mahina = 1, kitaabein = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(member|log|members)\s*\|?\s*(\d+)/i); if (m) { members = Number(m[2]); return; }
    m = t.match(/^(mahina|months)\s*\|?\s*(\d+)/i); if (m) { mahina = Number(m[2]); return; }
    m = t.match(/^(kitaab|books|target)\s*\|?\s*(\d+)/i); if (m) { kitaabein = Number(m[2]); return; }
  });
  if (!members) { L.push('  "member | 30", "mahina | 1", "kitaab | 2" lines do.'); return L.join('\n'); }
  const target = kitaabein || 2;
  L.push('  ' + members + ' member | ' + mahina + ' mahina | lakshya: ' + target + ' kitaab per banda');
  L.push('');
  L.push('  Plan:');
  L.push('  1. Register me ek alag page: member ka naam aur kitni kitaabein padhi.');
  L.push('  2. Har kitaab wapas karne par ginti me ek jod.');
  L.push('  3. Mahine ke aakhir me list lagao - sabse zyada padhne wale ka naam.');
  L.push('  4. Inaam chhota rakho: kitaab, pen, ya certificate - mehnga inaam baad me bojh banta hai.');
  L.push('');
  L.push('  ' + members + ' member x ' + target + ' kitaab = ' + (members * target) + ' kitaabein ' + mahina + ' mahine me.');
  L.push('  Jo member target se kam padhe, usse poocho kya dikkat hai - kitaab pasand nahi aayi to doosri do.');
  L.push('');
  L.push('  Challenge ka maqsad padhna badhana hai, muqabla nahi - chhote padhne walon ko bhi shabashi do.');
  return L.join('\n');
});

auto('book-cover-brief', 'Cover ka brief', 'Kitaab ke cover ke liye designer ko kya dena.', v => {
  const L = ['Cover ka brief:'];
  let title = '', author = '', type = '', size = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(title|naam|kitaab)\s*\|?\s*(.+)$/i); if (m) { title = m[2].trim(); return; }
    m = t.match(/^(author|musannif|lekhak)\s*\|?\s*(.+)$/i); if (m) { author = m[2].trim(); return; }
    m = t.match(/^(kism|type|genre)\s*\|?\s*(.+)$/i); if (m) { type = m[2].trim(); return; }
    m = t.match(/^(size|naap)\s*\|?\s*(.+)$/i); if (m) { size = m[2].trim(); return; }
  });
  L.push('  Kitaab: ' + (title || '________') + (author ? ' | ' + author : '') + (type ? ' | ' + type : '') + (size ? ' | size: ' + size : ''));
  L.push('');
  L.push('  Designer ko yeh do:');
  L.push('  1. Title (jitna chhota, utna bada dikhega) aur author ka naam.');
  L.push('  2. Kitaab kis baare me hai - 2 line me.');
  L.push('  3. Kis umar ke liye hai (bachche, bade, sab).');
  L.push('  4. Cover ka size (jaise A5: 148 x 210 mm) aur spine ki motai (page count se).');
  L.push('  5. Rang: 2-3 pasand, aur jo bilkul nahi chahiye.');
  L.push('  6. Koi photo ya design jo pasand ho (misal ke liye).');
  L.push('  7. Kitne version chahiye (2-3 rakho).');
  L.push('');
  L.push('  Cover par dhyan: chhote phone par bhi title padhna chahiye. Door se dekho - 3 second me samajh aana chahiye.');
  L.push('  Spine par title aur author - almari me sirf spine dikhti hai.');
  L.push('  Print se pehle proof dekho: rang screen se alag aate hain.');
  return L.join('\n');
});

auto('library-event-plan', 'Library ka program', 'Kitaab mela ya program ka plan.', v => {
  const L = ['Library ka program:'];
  let kism = 'kitaab mela', din = '', log = 0, jagah = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kism|program|type)\s*\|?\s*(.+)$/i); if (m) { kism = m[2].trim(); return; }
    m = t.match(/^(din|tarikh|date)\s*\|?\s*(.+)$/i); if (m) { din = m[2].trim(); return; }
    m = t.match(/^(log|members|kitne)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
    m = t.match(/^(jagah|kahan|venue)\s*\|?\s*(.+)$/i); if (m) { jagah = m[2].trim(); return; }
  });
  L.push('  Program: ' + kism + (din ? ' | ' + din : '') + (log ? ' | ' + log + ' log' : '') + (jagah ? ' | ' + jagah : ''));
  L.push('');
  L.push('  Do hafte pehle:');
  L.push('  - Tarikh, jagah aur time tay karo, members ko bata do (message/card).');
  L.push('  - Jagah ki ijazat le lo (masjid/committee/school).');
  L.push('  - Kaun kya karega - 3 naam likh lo.');
  L.push('');
  L.push('  Ek hafte pehle:');
  L.push('  - Kitaabein chun ke almari me lagao (kis section me kya).');
  L.push('  - Kursi/plastic ki chadar/bistar ka intezam.');
  L.push('  - Parchi, register, pen, tape.');
  L.push('');
  L.push('  Us din:');
  L.push('  - Ek banda register par, ek banda kitaab dhoondhne me.');
  L.push('  - Jo kitaab le jaye, uska naam aur tarikh likho.');
  L.push('  - Khane-peene ka intezam (paani zaroor).');
  L.push('');
  if (log > 50) L.push('  ' + log + ' log aa rahe hain - 2 alag table rakho (ek register, ek kitaab), warna line lambi hogi.');
  L.push('  Program ke baad: photo lo, shukriya bhejo, aur agle program ki tarikh bata do.');
  return L.join('\n');
});
