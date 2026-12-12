/* Zama OS - batch 90: new unique rows #821-#830 (safar ka plan) */
auto('journey-day-plan', 'Safar ke din ka plan', 'Nikalne se pahunchne tak ka plan.', v => {
  const L = ['Safar ke din ka plan:'];
  let nikal = '', pahunch = '', station = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(nikalna|nikal|depart)\s*\|?\s*(\d{1,2})[:.](\d{2})/i); if (m) { nikal = m[2].padStart(2, '0') + ':' + m[3]; return; }
    m = t.match(/^(pahunch|arrive)\s*\|?\s*(\d{1,2})[:.](\d{2})/i); if (m) { pahunch = m[2].padStart(2, '0') + ':' + m[3]; return; }
    m = t.match(/^(station|bus\s*stand|ghar\s*se)\s*\|?\s*(\d+)/i); if (m) { station = Number(m[2]); return; }
  });
  if (!nikal) { L.push('  "nikalna | 06:30", "pahunch | 14:00", "station | 30" (ghar se station minute) lines do.'); return L.join('\n'); }
  const p = nikal.split(':').map(Number);
  const at = (mins) => { const t = ((p[0] * 60 + p[1] - mins) % 1440 + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  L.push('  Train/bus: ' + nikal + (pahunch ? ' | pahunch: ' + pahunch : ''));
  L.push('');
  const travel = station || 30;
  L.push('  ' + at(30 + travel + 45) + '  uthna, naha-dho ke taiyar');
  L.push('  ' + at(30 + travel + 25) + '  khana, chaai');
  L.push('  ' + at(30 + travel) + '  ghar se nikalna (station ' + travel + ' minute)');
  L.push('  ' + at(30) + '  station par (30 minute pehle)');
  L.push('  ' + at(0) + '  gaadi chalti hai');
  if (pahunch) L.push('  ' + pahunch + '  pahunchna - bahar nikalne me 15 minute aur lagao');
  L.push('');
  L.push('  Ek din pehle: ticket print/screenshot, charger, paani ki bottle, aur kapde ka bag taiyar rakho.');
  L.push('  Station par khane me mehnga padta hai - ghar se sookha khana le jao.');
  return L.join('\n');
});

auto('ticket-booking-steps', 'Ticket booking', 'Ticket book karne ka tarteek.', v => {
  const L = ['Ticket booking:'];
  let kism = 'train', din = '', log = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kism|sawari|type)\s*\|?\s*(train|bus|flight|gaadi)/i); if (m) { kism = m[2].toLowerCase(); return; }
    m = t.match(/^(din|tarikh|date)\s*\|?\s*(.+)$/i); if (m) { din = m[2].trim(); return; }
    m = t.match(/^(log|people|kitne)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
  });
  L.push('  ' + kism + ' | tarikh: ' + (din || '____') + ' | log: ' + log);
  L.push('');
  L.push('  Tarteek:');
  L.push('  1. Official app/site hi use karo (IRCTC, state bus, airline). "Agent" ko extra paisa mat do.');
  L.push('  2. Login karo, passenger ka naam-pata pehle se bhara hona chahiye - galat naam se ticket rad ho jata hai.');
  L.push('  3. Seat/berth chuno: ' + (log > 2 ? 'ek saath seat dekh lo, alag-alag na ho.' : 'khidki wali seat aaram deti hai.'));
  L.push('  4. Paisa bharo, PNR/ticket screenshot lo aur email me bhi.');
  L.push('  5. Booking ke baad 10 minute me ek baar check karo - ticket confirm hai ya waitlist.');
  L.push('');
  if (/train/.test(kism)) {
    L.push('  Train ke liye: waitlist ticket me "booking status" dekho - WL 30 se zyada ho to alternate train dekho.');
    L.push('  Tatkal me paisa zyada lagta hai - jaldi karna ho to hi.');
  }
  L.push('  Ek hi baar me poora group ek PNR par book karo - alag PNR me seat saath nahi milti.');
  L.push('  Ticket ki copy kisi ko WhatsApp par mat bhejo - usme poora naam aur umar hoti hai.');
  return L.join('\n');
});

auto('seat-choice', 'Seat ka faisla', 'Train/bus me kaunsi seat theek.', v => {
  const L = ['Seat ka faisla:'];
  let kism = 'train', safar = 'din', saath = 1, umar = 25;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kism|sawari)\s*\|?\s*(train|bus)/i); if (m) { kism = m[2].toLowerCase(); return; }
    m = t.match(/^(safar|waqt|time)\s*\|?\s*(din|raat|night|day)/i); if (m) { safar = m[2].toLowerCase(); return; }
    m = t.match(/^(saath|log|people)\s*\|?\s*(\d+)/i); if (m) { saath = Number(m[2]); return; }
    m = t.match(/^(umar|age)\s*\|?\s*(\d+)/i); if (m) { umar = Number(m[2]); return; }
  });
  L.push('  ' + kism + ' | safar: ' + safar + ' | saath: ' + saath + ' | umar: ' + umar);
  L.push('');
  if (/train/.test(kism)) {
    L.push('  Train me:');
    L.push('  - Lower berth: ' + (/raat|night/.test(safar) ? 'raat ke liye sabse aaram, par sab baithne aa jate hain.' : 'din me theek, bachche/buzurg ke saath behtar.'));
    L.push('  - Side lower: ' + (saath === 1 ? 'akela safar ho to sabse aaram.' : 'do logon ke liye tang.'));
    L.push('  - Upper: ' + (/raat|night/.test(safar) ? 'chain se neend, par chadhna-utarna mushkil.' : 'din me dhoop garam.'));
    L.push('  - Khidki: hawa aur nazara, par dhool aur dhoop.');
  } else {
    L.push('  Bus me:');
    L.push('  - Aage ki seat: jhatke kam, par driver ke saamne.');
    L.push('  - Khidki: ' + (/raat|night/.test(safar) ? 'raat me theek.' : 'din me dhoop garam.'));
    L.push('  - Peeche ki seat: jhatke zyada, ulti aane wale log bachein.');
  }
  if (umar >= 60 || umar <= 5) L.push('  ' + umar + ' saal - lower berth/aage ki seat lo, aur booking me likhwao.');
  L.push('  ' + (saath > 1 ? saath + ' log hain - seat saath wali chuno, alag-alag berth me safar lamba lagta hai.' : 'Akela safar hai - side lower ya khidki lo.'));
  L.push('');
  L.push('  Kisi se seat badalne ko kahen to izzat se - mana karne me koi burai nahi.');
  return L.join('\n');
});

auto('journey-food-list', 'Safar ka khana', 'Raste ke liye kya khana le jayein.', v => {
  const L = ['Safar ka khana:'];
  let ghante = 0, log = 1, mausam = 'normal';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(ghante|hours|safar)\s*\|?\s*(\d+)/i); if (m) { ghante = Number(m[2]); return; }
    m = t.match(/^(log|people)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
    m = t.match(/^(mausam|weather)\s*\|?\s*(garmi|sardi|barish|normal)/i); if (m) { mausam = m[2].toLowerCase(); return; }
  });
  if (!ghante) { L.push('  "ghante | 8", "log | 2", "mausam | garmi" lines do.'); return L.join('\n'); }
  L.push('  ' + ghante + ' ghante ka safar, ' + log + ' log, mausam: ' + mausam);
  L.push('');
  L.push('  Khana (kharaab na ho):');
  L.push('  - Puri / paratha (2 din chalte hain)');
  L.push('  - Thepla ya namkeen paratha');
  L.push('  - Sukha aloo ya achar (alag dabbe me)');
  L.push('  - Biscuit, bhuna chana, makhana');
  L.push('  - Kele, seb, santra');
  L.push('');
  L.push('  Mat le jao: doodh, dahi, pakka chawal-dal, kheera-tamatar kaat ke, koi bhi geeza khana.');
  L.push('');
  if (/garmi/.test(mausam)) L.push('  Garmi: paani 2 bottle (kam se kam ' + (log * 2) + ' litre), namak-chini ka ghol, aur khana dhoop me mat rakho.');
  if (/sardi/.test(mausam)) L.push('  Sardi: garam paani ki bottle, thanda khana kam - sardi me thanda khana bura lagta hai.');
  if (/barish/.test(mausam)) L.push('  Barish: sab kuch polythene me, geele haath se khana mat kholo.');
  L.push('');
  L.push('  ' + ghante + ' ghante me ' + Math.ceil(ghante / 4) + ' baar kuch khana padega - chhota-chhota le jao, ek saath zyada nahi.');
  L.push('  Station ka khana mehnga aur bahar ka hota hai - pet kharab hone ka khatra.');
  return L.join('\n');
});

auto('luggage-weight', 'Bag ka wazan', 'Kitna saman le jayein.', v => {
  const L = ['Bag ka wazan:'];
  let din = 0, log = 1, limit = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { din = Number(m[2]); return; }
    m = t.match(/^(log|people)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
    m = t.match(/^(limit|hadd|kg)\s*\|?\s*(\d+)/i); if (m) { limit = Number(m[2]); return; }
  });
  if (!din) { L.push('  "din | 3", "log | 2", "limit | 15" (kg) lines do.'); return L.join('\n'); }
  const kapde = Math.min(din + 1, 7);
  L.push('  ' + din + ' din, ' + log + ' log' + (limit ? ' | limit: ' + limit + ' kg' : ''));
  L.push('  Kapde: ' + kapde + ' jodi (din + 1) - dhulai ka intezam rakh lo');
  L.push('  Har banda: 1 bag + 1 chhota bag (phone, paisa, kaghaz)');
  L.push('');
  L.push('  Halka rakhne ke 5 tareeke:');
  L.push('  1. "Kya kaam aayega" nahi, "kal kya pehnunga" soch ke rakho.');
  L.push('  2. Jute ek jodi - doosri jagah nahi.');
  L.push('  3. Toilet kit chhota: brush, paste, sabun, tel - bade dabbe ghar par.');
  L.push('  4. Kitab ek, charger ek.');
  L.push('  5. Bhaari cheez bag ke neeche, kapde lapet ke.');
  L.push('');
  if (limit) L.push('  ' + limit + ' kg me: ' + log + ' logon ke liye ' + Math.round(limit / log * 10) / 10 + ' kg per banda. ' + (kapde > 4 ? 'Kapde kam karo ya dhulai ka plan banao.' : 'Theek hai.'));
  L.push('  Zaroori saman (dawa, kaghaz, paisa) hamesha chhote bag me - bada bag kho jaye to bhi kaam chale.');
  return L.join('\n');
});

auto('station-plan', 'Station par kya karo', 'Station pahunchne ke baad ka plan.', v => {
  const L = ['Station par kya karo:'];
  let station = '', platform = '', time = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(station|jagah)\s*\|?\s*(.+)$/i); if (m) { station = m[2].trim(); return; }
    m = t.match(/^(platform)\s*\|?\s*(.+)$/i); if (m) { platform = m[2].trim(); return; }
    m = t.match(/^(time|samay)\s*\|?\s*(\d{1,2})[:.](\d{2})/i); if (m) { time = m[2].padStart(2, '0') + ':' + m[3]; return; }
  });
  L.push('  Station: ' + (station || '________') + (platform ? ' | platform: ' + platform : '') + (time ? ' | gaadi: ' + time : ''));
  L.push('');
  L.push('  1. Pahunch ke pehle display board dekho - platform badal sakta hai. Announcement suno.');
  L.push('  2. Ticket/PNR phone me khol lo (net na ho to screenshot).');
  L.push('  3. Bag apne pair ke paas rakho, kisi ke bharose nahi.');
  L.push('  4. Paani aur khana pehle le lo - gaadi me mehnga milta hai.');
  L.push('  5. Charging point wali jagah dekho, par phone chori se bachao.');
  L.push('  6. Gaadi aane par pehle utarne wale, phir chadhna.');
  L.push('');
  L.push('  Dhyan:');
  L.push('  - "Aapka bag idhar rakho" kehne wale ajnabi se mat milo.');
  L.push('  - Kisi ka saman apne haath me mat lo, chahe wo madad maange.');
  L.push('  - Chai-wala ho ya safai karmchari - paisa chhote note me rakho, jeb me alag.');
  if (platform) L.push('  Platform ' + platform + ' par pahunch ke ek baar board se confirm karo - badalna aam baat hai.');
  return L.join('\n');
});

auto('arrival-plan', 'Pahunchne ke baad', 'Nayi jagah pahunchne par kya karo.', v => {
  const L = ['Pahunchne ke baad:'];
  let jagah = '', kis = '', time = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(jagah|kahan)\s*\|?\s*(.+)$/i); if (m) { jagah = m[2].trim(); return; }
    m = t.match(/^(kisse|kis|milna)\s*\|?\s*(.+)$/i); if (m) { kis = m[2].trim(); return; }
    m = t.match(/^(time|samay)\s*\|?\s*(\d{1,2})[:.](\d{2})/i); if (m) { time = m[2].padStart(2, '0') + ':' + m[3]; return; }
  });
  L.push('  Jagah: ' + (jagah || '________') + (kis ? ' | milna hai: ' + kis : '') + (time ? ' | ' + time : ''));
  L.push('');
  L.push('  Tarteek:');
  L.push('  1. Station se bahar nikal ke ek jagah ruk jao, bheed se hat ke.');
  L.push('  2. Ghar walon ko message: "pahunch gaya, " + jagah ka naam.');
  L.push('  3. Pata confirm karo - kisi dukan wale se ya map se. Ajnabi ke kehne par mat chalo.');
  L.push('  4. Auto/rickshaw ka kiraya pehle tay karo, phir baitho.');
  L.push('  5. Raaste ka naam ya landmark note kar lo - wapas aane me kaam aayega.');
  L.push('  6. Pahunch ke phir message karo.');
  L.push('');
  L.push('  Safety:');
  L.push('  - Raat me akela naye raste se mat jao.');
  L.push('  - Jo "main chhod dunga, sasta padega" bole, usse pehle rate tay karo.');
  L.push('  - Phone charge 30% se kam ho to pehle charge ka intezam karo.');
  if (kis) L.push('  ' + kis + ' ko pahunchne se 15 minute pehle phone karo - intezar na karwana pade.');
  return L.join('\n');
});

auto('travel-docs-check', 'Safar ke kaghaz', 'Safar me kaunse kaghaz chahiye.', v => {
  const L = ['Safar ke kaghaz:'];
  let kahan = 'ghar', kism = 'aam', log = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kahan|destination|jagah)\s*\|?\s*(.+)$/i); if (m) { kahan = m[2].trim(); return; }
    m = t.match(/^(kism|type|kyun)\s*\|?\s*(aam|kaam|hospital|exam|interview|foreign)/i); if (m) { kism = m[2].toLowerCase(); return; }
    m = t.match(/^(log|people)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
  });
  L.push('  Jagah: ' + kahan + ' | kism: ' + kism + ' | log: ' + log);
  L.push('');
  L.push('  Har safar me:');
  L.push('  - Ticket (phone me + ek print)');
  L.push('  - Aadhaar / koi photo id (original)');
  L.push('  - Paisa: thoda nakad + card/UPI');
  L.push('  - Ghar ke kisi ka number likha hua (phone kho jaye to kaam aaye)');
  if (/hospital|exam|interview/.test(kism)) L.push('  - Purane kaghaz: ' + (/hospital/.test(kism) ? 'purani report, dawa ki parchi' : /exam/.test(kism) ? 'hall ticket, admit card, pen' : 'resume ki copy, documents'));
  if (/kaam/.test(kism)) L.push('  - Kaam ke kaghaz: offer letter, id card, bank detail ki copy');
  if (/foreign/.test(kism)) L.push('  - Passport, visa, insurance, ticket - aur inki 2 photocopy (alag bag me)');
  L.push('');
  L.push('  ' + log + ' log hain to kaghaz do hisson me baanto - ek bag me, ek jeb me. Ek kho jaye to doosra bacha.');
  L.push('  Sab kaghaz ki photo phone me rakho (net ke bina bhi khule - offline copy).');
  L.push('  Documents kisi ko dikhane ke liye dene pad jayein to apne haath me rakho, jaane mat do.');
  return L.join('\n');
});

auto('journey-budget-split', 'Safar ka kharcha', 'Safar ka paisa kaise baanto.', v => {
  const L = ['Safar ka kharcha:'];
  let total = 0, din = 1, log = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(paisa|budget|total)\s*\|?\s*(\d+)/i); if (m) { total = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { din = Number(m[2]); return; }
    m = t.match(/^(log|people)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
  });
  if (!total) { L.push('  "paisa | 5000", "din | 3", "log | 2" lines do.'); return L.join('\n'); }
  const ticket = Math.round(total * 0.4), khana = Math.round(total * 0.25), rehna = Math.round(total * 0.2), bacha = total - ticket - khana - rehna;
  L.push('  Kul: ' + total + ' | ' + din + ' din | ' + log + ' log');
  L.push('');
  L.push('  Ticket (aana-jaana): ' + ticket + ' (' + Math.round(ticket / total * 100) + '%)');
  L.push('  Khana: ' + khana + ' (' + Math.round(khana / din / log) + ' rupaye per banda per din)');
  L.push('  Rehna: ' + rehna);
  L.push('  Bacha/emergency: ' + bacha);
  L.push('');
  L.push('  Niyam:');
  L.push('  1. Ticket pehle book karo - baad me mehnga milta hai.');
  L.push('  2. Emergency ka paisa alag jeb me - chhuo mat.');
  L.push('  3. Khane me station ka khana sabse mehnga - ghar se le jao.');
  L.push('  4. Roz shaam ko hisaab: kitna kharch hua, kitna bacha.');
  L.push('');
  L.push('  Paisa 3 jagah rakho: jeb me thoda, bag me thoda, aur online. Ek jagah se gaya to poora nahi jayega.');
  return L.join('\n');
});

auto('return-plan', 'Wapas aane ka plan', 'Lautte waqt kya dhyan rakhein.', v => {
  const L = ['Wapas aane ka plan:'];
  let din = '', time = '', kis = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(din|tarikh|date)\s*\|?\s*(.+)$/i); if (m) { din = m[2].trim(); return; }
    m = t.match(/^(time|samay|gaadi)\s*\|?\s*(\d{1,2})[:.](\d{2})/i); if (m) { time = m[2].padStart(2, '0') + ':' + m[3]; return; }
    m = t.match(/^(kisse|milna|kaam)\s*\|?\s*(.+)$/i); if (m) { kis = m[2].trim(); return; }
  });
  L.push('  Wapsi: ' + (din || '____') + (time ? ' | gaadi ' + time : '') + (kis ? ' | ' + kis : ''));
  L.push('');
  L.push('  Ek din pehle:');
  L.push('  1. Wapsi ka ticket confirm karo (waitlist ho to alternate dekho).');
  L.push('  2. Saman ki ginti karo - jo laaye the wahi wapas ja raha hai?');
  L.push('  3. Jo udhaar liya (paisa, saman) wo wapas kar do.');
  L.push('  4. Phone charge, aur ghar walon ko wapsi ka time bata do.');
  L.push('');
  L.push('  Nikalne se pehle:');
  L.push('  - Kamre/almari ek baar dekh lo - charger, kaghaz, dawa wahin reh jate hain.');
  L.push('  - Bistar ki chadar utaar do, kachra bahar.');
  L.push('  - Host/ghar wale ko bata ke niklo, chupke nahi.');
  L.push('  - Station ke liye 30 minute pehle nikal jao.');
  L.push('');
  L.push('  Ghar pahunch ke ek message: "pahunch gaya". Chhota kaam, badi chain.');
  return L.join('\n');
});
