/* Zama OS - batch 92: new unique rows #841-#850 (mausam ki taiyari) */
auto('monsoon-home-check', 'Barish se pehle ghar', 'Baarish aane se pehle ghar ki jaanch.', v => {
  const L = ['Barish se pehle ghar:'];
  let kahan = '', saal = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kahan|jagah|ghar)\s*\|?\s*(.+)$/i); if (m) { kahan = m[2].trim(); return; }
    m = t.match(/^(saal|umar|purana)\s*\|?\s*(\d+)/i); if (m) { saal = Number(m[2]); return; }
  });
  L.push('  Ghar: ' + (kahan || '________') + (saal ? ' | ' + saal + ' saal purana' : ''));
  L.push('');
  L.push('  8 jaanch (barish se pehle):');
  L.push('  1. Chhat: daraar, tooti tile, ya pump ka paani - ek din pehle dekh lo.');
  L.push('  2. Naali (drain): patton se saaf, warna chhat par paani rukta hai.');
  L.push('  3. Deewar: purane seelan ke nishan - wahi jagah pehle geeli hoti hai.');
  L.push('  4. Khidki-darwaza: jhilmil band hai? Andar paani aata hai?');
  L.push('  5. Bijli: khuli taar, jhoolta switch - barish me khatra.');
  L.push('  6. Zameen se neeche wala kamra: saman uncha rakho.');
  L.push('  7. Bahar ka naala: ghar ke aage paani rukta hai?');
  L.push('  8. Kya kuch rakha hai jo bheeg jaye - kaghaz, kapde, dawa, bijli ka saman?');
  L.push('');
  if (saal > 20) L.push('  ' + saal + ' saal purana ghar - chhat aur naali pehle dekho. Purane ghar me barish me chhat tapakna aam hai.');
  L.push('');
  L.push('  Barish shuru hone se pehle yeh rakho: torch, candle, matchbox, dry cell, ek plastic sheet, aur zaroori kaghaz polythene me.');
  L.push('  Barish ke baad turant naali saaf karo - paani rukne se machhar aur seelan badhti hai.');
  return L.join('\n');
});

auto('monsoon-travel-kit', 'Barish me safar', 'Baarish me bahar nikalne ka saman.', v => {
  const L = ['Barish me safar:'];
  let door = '', sawari = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(doori|km|distance)\s*\|?\s*(\d+)/i); if (m) { door = m[2]; return; }
    m = t.match(/^(sawari|mode|kaise)\s*\|?\s*(.+)$/i); if (m) { sawari = m[2].trim(); return; }
  });
  L.push('  ' + (door ? door + ' km | ' : '') + 'sawari: ' + (sawari || 'paidal/bus'));
  L.push('');
  L.push('  Saath rakho:');
  L.push('  - Chhata (ya raincoat - dono se ek)');
  L.push('  - Phone polythene/zip bag me');
  L.push('  - Ek sookha kapda (rumal) - phone aur chashma pochhne ke liye');
  L.push('  - Chappal ya grip wale jute (barish me phisalne wale jute khatarnak)');
  L.push('  - Thoda nakad - barish me UPI network band ho sakta hai');
  L.push('  - Power bank');
  L.push('');
  L.push('  Dhyan:');
  L.push('  - Bijli ke khambhe, taar aur paani bhari jagah se door raho.');
  L.push('  - Andheri naali/kuaan me pair mat rakho - dhakka hua ho sakta hai.');
  L.push('  - Bike par barish me dheere chalao, brake door se lagao.');
  L.push('  - Bus/auto me chhata band karke chadho - koi nahi sudharta, tum sudhro.');
  L.push('');
  L.push('  Barish ke waqt phone par lambi baat mat karo - bijli gire to khatra.');
  return L.join('\n');
});

auto('rainy-day-plan', 'Barish ka din', 'Barish wale din kaam kaise chalao.', v => {
  const L = ['Barish ka din:'];
  let kaam = '', ghante = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kaam|kya|plan)\s*\|?\s*(.+)$/i); if (m) { kaam = m[2].trim(); return; }
    m = t.match(/^(ghante|hours|time)\s*\|?\s*(\d+)/i); if (m) { ghante = Number(m[2]); return; }
  });
  L.push('  Kaam: ' + (kaam || '________') + (ghante ? ' | ' + ghante + ' ghante ka' : ''));
  L.push('');
  L.push('  Tarteek:');
  L.push('  1. Bahar wala kaam pehle karo jab barish ruki ho - mausam ka intezar mat karo.');
  L.push('  2. Ghar ke andar wala kaam barish ke waqt: kapde ki teh, kitaab, bartan, safai.');
  L.push('  3. Bijli ja sakti hai - phone charge rakho, torch paas rakho.');
  L.push('  4. Internet dheema hoga - bhaari download agle din par.');
  L.push('  5. Bahar jana zaroori ho to 15 minute pehle niklo, dheere chalo.');
  L.push('');
  L.push('  Barish ke din ka fayda: ghar ka kaam jo tal raha tha, wahi karo. ' + (ghante ? ghante + ' ghante' : 'Do-teen ghante') + ' ka kaam aaram se ho jayega.');
  L.push('  Bachche/kitaab: barish me bahar nahi ja sakte - unke liye kitaab ya khel nikalo.');
  return L.join('\n');
});

auto('summer-heat-plan', 'Garmi ka plan', 'Garmi me din kaise bitayein.', v => {
  const L = ['Garmi ka plan:'];
  let bahar = '', kaam = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(bahar|kaam\s*bahar|outdoor)\s*\|?\s*(\d+)/i); if (m) { bahar = m[2]; return; }
    m = t.match(/^(kaam|kya)\s*\|?\s*(.+)$/i); if (m) { kaam = m[2].trim(); return; }
  });
  L.push('  ' + (bahar ? 'Bahar ka kaam: ' + bahar + ' ghante | ' : '') + 'Kaam: ' + (kaam || 'aam din'));
  L.push('');
  L.push('  Din ka batwara (garmi me):');
  L.push('  6:00-10:00  bahar ka bhaari kaam (sabse thanda waqt)');
  L.push('  10:00-16:00 ghar ke andar ka kaam, dhoop se bacho');
  L.push('  16:00-19:00  bahar ka baaki kaam');
  L.push('  19:00 ke baad aaram');
  L.push('');
  L.push('  Garmi ke 6 niyam:');
  L.push('  1. Paani saath rakho, pyaas se pehle piyo.');
  L.push('  2. Dopahar me khali pet bahar mat jao.');
  L.push('  3. Sookhe kapde pehno (kapas), sar dhak lo.');
  L.push('  4. Ghar ki khidkiyan subah band, shaam ko kholo.');
  L.push('  5. Cooler/fan ki hawa seedha sharir par - kamre ki hawa bahar nikalne ka raasta rakho.');
  L.push('  6. Chai/coffee kam, paani aur ghol zyada.');
  L.push('');
  L.push('  Chakar aaye, sar dard ho, ya pasina band ho jaye to turant chhaon me baitho, paani/namak-chini piyo - yeh garmi ka asar hai.');
  L.push('  Bachche aur buzurg dhoop me kam - unhe samay par paani do, khud maangenge nahi.');
  return L.join('\n');
});

auto('winter-layers', 'Sardi me kapde', 'Kitni parat - kitne kapde.', v => {
  const L = ['Sardi me kapde:'];
  let temp = 0, kahan = 'ghar';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(temp|temperature|garmi)\s*\|?\s*(-?\d+)/i); if (m) { temp = Number(m[2]); return; }
    m = t.match(/^(kahan|jagah)\s*\|?\s*(ghar|bahar|school|kaam|raat)/i); if (m) { kahan = m[2].toLowerCase(); return; }
  });
  L.push('  ' + (temp ? temp + '°C | ' : '') + kahan);
  L.push('');
  const layers = temp >= 20 ? 1 : temp >= 15 ? 2 : temp >= 10 ? 3 : temp >= 5 ? 4 : 5;
  L.push('  Parat (layers): ' + layers);
  L.push('  1. Andar: kapas ki baniyan/tee-shirt (pasina sokhti hai).');
  if (layers >= 2) L.push('  2. Upar: sweater ya full shirt.');
  if (layers >= 3) L.push('  3. Uske upar: jacket ya shawl.');
  if (layers >= 4) L.push('  4. Sar par topi, haath me gloves, pair me moze.');
  if (layers >= 5) L.push('  5. Bahar nikalte waqt muh par kapda (hawa seedhi na lage).');
  L.push('');
  if (/raat/.test(kahan)) L.push('  Raat: moze pehen ke so jao, kamre me khidki thodi khuli rakho (band kamre ki hawa kharab hoti hai).');
  if (/bahar|kaam/.test(kahan)) L.push('  Bahar: teen parat se kam nahi, aur sookhe kapde - geele kapde sardi me khatarnak.');
  L.push('  Ek hi mota sweater se behtar hai 2-3 patli parat - hawa rukti hai aur garam rehta hai.');
  L.push('  Sardi me paani kam peete hain - bhool kar bhi piyo, warna sar dard aur kamzori.');
  return L.join('\n');
});

auto('power-cut-plan', 'Bijli jaye to', 'Bijli jaane ki taiyari.', v => {
  const L = ['Bijli jaye to:'];
  let ghante = 0, kaun = 'aam';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(ghante|hours|kitni\s*der)\s*\|?\s*(\d+)/i); if (m) { ghante = Number(m[2]); return; }
    m = t.match(/^(kaun|kiske|zaroori)\s*\|?\s*(aam|patient|dukan|bachche|dawa)/i); if (m) { kaun = m[2].toLowerCase(); return; }
  });
  L.push('  ' + (ghante ? ghante + ' ghante ki cut | ' : '') + 'zaroorat: ' + kaun);
  L.push('');
  L.push('  Taiyar rakho:');
  L.push('  - Torch (mobile ki battery bachao), candle, matchbox');
  L.push('  - Power bank poora charge');
  L.push('  - Inverter/battery ho to paani ka level check');
  L.push('  - Thanda paani aur khana jo bina bijli kaam chale');
  L.push('');
  L.push('  Cut ke waqt:');
  L.push('  1. Fridge mat kholo - band rakhne par 4 ghante thanda rehta hai.');
  L.push('  2. Bhaari appliance (press, pump, AC) ke switch band kar do - bijli aane par ek saath chalne se MCB girta hai.');
  L.push('  3. Phone ko charge par mat chhodo jab bijli aaye - voltage utar-chad sakta hai.');
  L.push('');
  if (/patient|dawa/.test(kaun)) L.push('  Dawa/fridge wali dawa - 4 ghante se zyada cut ho to dawa ka intezam karo (padosi/mohalla).');
  if (/dukan/.test(kaun)) L.push('  Dukan: hisaab haath se likho, computer band rakho, aur customer ko batado ki kitna waqt lagega.');
  if (ghante >= 6) L.push('  ' + ghante + ' ghante ki cut hai - paani ka intezam karo (pump nahi chalega) aur phone ko zaroori kaam ke liye bachao.');
  L.push('  Bijli aane ke baad 5 minute ruk ke appliance chalu karo - voltage theek hone do.');
  return L.join('\n');
});

auto('monsoon-electricity-safety', 'Barish me bijli', 'Barish me bijli ke khatre.', v => {
  const L = ['Barish me bijli:'];
  let kya = '';
  lines(v).forEach(l => { const m = l.match(/^(kya|problem|halat)\s*\|?\s*(.+)$/i); if (m) kya = m[2].trim(); else if (!l.includes('|')) kya = l.trim(); });
  L.push('  Halat: ' + (kya || 'barish aur bijli'));
  L.push('');
  L.push('  Niyam:');
  L.push('  1. Geele haath se switch/plug mat chhuo - sookha kapda pehle haath par.');
  L.push('  2. Khuli taar, jhoolta switch, ya jala hua socket - turant electrician, khud mat chhedo.');
  L.push('  3. Paani tapak raha ho to us kamre ka MCB band karo, phir kaam karo.');
  L.push('  4. Barish me lambi extension cord bahar mat bichhao.');
  L.push('  5. Phone charging ke waqt bijli jaaye-aaye to plug nikaal do.');
  L.push('  6. Bijli ka khambha/taar gire ho to door raho aur bijli office ko batao - photo le lo, paas mat jao.');
  L.push('');
  L.push('  Ghar me ek MCB/RCCB ho to bade khatre se bachav hota hai - electrician se poochho.');
  L.push('  Bijli ki taar paani me giri ho to us paani me pair mat rakho - 5-10 meter door raho.');
  L.push('  Kisi ko current lage to switch band karo pehle, phir sookhe lakdi/kapde se chhudao - haath se mat pakdo.');
  return L.join('\n');
});

auto('seasonal-clothes-store', 'Kapde rakhna', 'Mausam ke baad kapde kaise rakhein.', v => {
  const L = ['Kapde rakhna:'];
  let kya = '', mahine = 0, jagah = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kya|kapde|kism)\s*\|?\s*(sardi|garmi|barish|winter|summer|monsoon|kambal|rajai)/i); if (m) { kya = m[2].toLowerCase(); return; }
    m = t.match(/^(mahine|kitne)\s*\|?\s*(\d+)/i); if (m) { mahine = Number(m[2]); return; }
    m = t.match(/^(jagah|kahan|almari)\s*\|?\s*(.+)$/i); if (m) { jagah = m[2].trim(); return; }
  });
  L.push('  Kapde: ' + (kya || '________') + (mahine ? ' | ' + mahine + ' mahine ke liye' : '') + (jagah ? ' | jagah: ' + jagah : ''));
  L.push('');
  L.push('  Tarteek:');
  L.push('  1. Sirf saaf kapde rakho - pasina lage kapde me keede lagte hain.');
  L.push('  2. Poori tarah sookhne do - adhoore sookhe kapde se badbu aur fungus.');
  L.push('  3. Teh laga ke rakho, tangne se shape bigadti hai.');
  L.push('  4. Almari me neem ki patti, ya kapde ka tukda jisme lobhan/keeda-nashak - seedha kapde par nahi.');
  L.push('  5. Polythene bag me band mat karo - hawa nahi lagti aur badbu aati hai. Kapde ka thaila behtar.');
  L.push('  6. Har 2-3 mahine me ek baar khol ke dekho - geela/keeda laga to turant dhoop.');
  L.push('');
  if (/kambal|rajai|sardi|winter/.test(kya)) L.push('  Kambal/rajai garmi me: dhoop me 2-3 ghante, phir thanda hone par teh laga ke - theek se sookha.');
  if (/garmi|summer/.test(kya)) L.push('  Garmi ke kapde sardi me: dhone ke baad sookha ke, almari ke upar wale hisse me.');
  L.push('');
  L.push('  ' + (mahine >= 6 ? mahine + ' mahine ke liye rakh rahe ho - ek polythene me thoda keeda-nashak zaroor.' : 'Chhote waqt ke liye theek hai.'));
  L.push('  Jo kapde pichhle saal pehne hi nahi, wo kisi ko de do - almari ki jagah bachti hai.');
  return L.join('\n');
});

auto('rain-goods-list', 'Barish ka saman', 'Ghar me barish ka kya rakhein.', v => {
  const L = ['Barish ka saman:'];
  let log = 1, budget = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(log|people|ghar)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
    m = t.match(/^(budget|kharcha|paisa)\s*\|?\s*(\d+)/i); if (m) { budget = Number(m[2]); return; }
  });
  L.push('  Ghar: ' + log + ' log' + (budget ? ' | budget: ' + budget : ''));
  L.push('');
  L.push('  Zaroori:');
  L.push('  - Chhata: ' + Math.max(1, Math.ceil(log / 3)) + ' (ek chhata 2-3 logon ka)');
  L.push('  - Raincoat: ' + Math.max(0, log - 2) + ' (bahar kaam karne wale ke liye behtar)');
  L.push('  - Chappal/grip wale jute: 1 jodi per banda');
  L.push('  - Polythene sheet: 1 badi (saman dhakne ke liye)');
  L.push('  - Torch + battery');
  L.push('  - Mop/pochha aur ek purana kapda');
  L.push('');
  if (budget) L.push('  ' + budget + ' rupaye me: chhata aur chappal pehle, raincoat baad me (mehnga hota hai).');
  L.push('');
  L.push('  Chhata kharidte waqt: 2 parat wala lo (hawa me ulta nahi hota), aur handle mazboot ho.');
  L.push('  Barish ke baad chhata khol ke sookho - band rakha chhata agle saal se boo aata hai.');
  L.push('  Ghar ke bahar ek jodi chappal rakho - andar geele jute se farsh kharab hota hai.');
  return L.join('\n');
});

auto('mosquito-prevention-steps', 'Machhar se bachao', 'Ghar me machhar kam karne ke tareeke.', v => {
  const L = ['Machhar se bachao:'];
  let kahan = '', paani = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kahan|jagah)\s*\|?\s*(.+)$/i); if (m) { kahan = m[2].trim(); return; }
    m = t.match(/^(paani|rukna|standing)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { paani = m[2].toLowerCase(); return; }
  });
  L.push('  Jagah: ' + (kahan || 'ghar') + ' | paani rukta hai: ' + paani);
  L.push('');
  L.push('  Machhar paani me paida hote hain - 7 din me ek chhoti jagah se bhi. Isliye:');
  L.push('  1. Gamle, tyre, nariyal ke khol, tooti balti - paani na rukne do. Ulte kar do ya khali karo.');
  L.push('  2. Tanki ka dhakkan band, aur cooler ka paani hafte me ek baar badlo.');
  L.push('  3. Fridge ke peeche ki tray saaf karo.');
  L.push('  4. Naali ka paani bahne do - ruka paani machhar ka ghar.');
  L.push('  5. Khidki-darwaza par jali lagao (mahina bhar me sabse bada fayda).');
  L.push('  6. Raat me machhardani ya cream - khaas kar bachchon ke liye.');
  L.push('');
  if (/haan|yes/.test(paani)) L.push('  Ghar ke aas-paas paani rukta hai - hafte me ek baar sab jagah dekh ke paani khali karo. Yeh dawa se zyada asar karta hai.');
  L.push('  Dawa (fogging) sirf bade machhar marta hai, ande nahi - paani hatana zaroori hai.');
  L.push('  Bukhar aaye to doctor ko dikhao - khud dawa shuru mat karo.');
  return L.join('\n');
});
