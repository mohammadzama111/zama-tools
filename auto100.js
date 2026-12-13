/* Zama OS - batch 100: new unique rows #921-#930 (sehat aur padhai ki jagah) */
auto('fever-steps', 'Bukhar hai', 'Bukhar me ghar par kya karein, kab doctor ke paas jayein aur kab turant.', v => {
  let temp = 0, days = 0, age = '';
  lines(v).forEach(l => {
    let m = l.match(/^(temp|bukhar|temperature)\s*\|?\s*([\d.]+)/i); if (m) { temp = Number(m[2]); return; }
    m = m || l.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = m || l.match(/^(umar|age)\s*\|?\s*(.+)$/i); if (m) { age = m[2].trim(); return; }
  });
  const L = ['Bukhar' + (temp ? ': ' + temp + ' F' : '') + (days ? ' | ' + days + ' din se' : '') + (age ? ' | umar: ' + age : ''), ''];
  if (temp) {
    L.push('Temperature: ' + temp + ' F');
    if (temp < 99.5) L.push('  Normal ke kareeb - paani piyo aur aaram karo, dawa ki zaroorat nahi.');
    else if (temp < 102) L.push('  Halka bukhar - paani, halka khana, aaram. Paracetamol doctor ke kehne par.');
    else if (temp < 103.5) L.push('  Tez bukhar - Paracetamol doctor se poochh kar, aur kapde dheele karo.');
    else L.push('  Bahut tez bukhar - turant doctor/hospital, khaas kar bachche aur buzurg ke liye.');
    L.push('');
  }
  L.push('Ghar par kya karo:');
  L.push('  1. Paani, ORS, nimbu paani, soup - din me 3-4 litre.');
  L.push('  2. Halka khana: khichdi, daliya, roti-sabzi. Bhookh na lage to zor mat karo, par paani zaroor.');
  L.push('  3. Aaram karo, phone aur TV kam. Kamre me hawa aane do.');
  L.push('  4. Geela kapda maathe par rakho (thanda paani, barf nahi).');
  L.push('  5. Har 4 ghante temperature likho - doctor ko dikhane me kaam aayega.');
  L.push('');
  L.push('TURANT doctor/hospital jao agar:');
  L.push('  - 3 din se zyada bukhar, ya utar kar phir chadh jaye');
  L.push('  - 103 F se zyada, ya bukhar ke saath jhatke (fits) aayein');
  L.push('  - Gardan akad jaye, roshni se aankh chubhe, ulti na ruke');
  L.push('  - Saans phoole, khoon ki khaansi, shareer par laal daane');
  L.push('  - Bachcha 3 mahine se chhota ho, ya sust aur paani na pi raha ho');
  L.push('');
  L.push('Antibiotic apne mann se kabhi nahi - bukhar ka karan doctor batayega. Dawa poore din chalao, thoda theek lage to bhi band na karo.');
  return L.join('\n');
});
auto('cough-cold-steps', 'Sardi aur khansi', 'Zukam, khansi aur gale me kharash - ghar par kya karein.', v => {
  let days = 0, kind = '';
  lines(v).forEach(l => {
    let m = l.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = m || l.match(/^(kism|type|kya)\s*\|?\s*(.+)$/i); if (m) { kind = m[2].toLowerCase(); return; }
  });
  const L = ['Sardi-khansi' + (days ? ' | ' + days + ' din se' : '') + (kind ? ' | ' + kind : ''), ''];
  L.push('Ghar par (3-5 din me theek ho jata hai):');
  L.push('  1. Garam paani ka bhaap (steam) din me 2-3 baar - naak khul jati hai.');
  L.push('  2. Namak-paani se gargle, din me 3-4 baar - gale ki kharash kam hoti hai.');
  L.push('  3. Shahad aur adrak (1 saal se bade bachche ko) - khansi me aaram.');
  L.push('  4. Garam soup, paani, chai - 3 litre tak. Thanda aur fridge ka paani nahi.');
  L.push('  5. Sar dhak kar so jao, kamre me hawa aane do.');
  L.push('  6. Bhaap wale balm se seene aur peeth par halki malish.');
  L.push('');
  L.push('Dawa ke bare me:');
  L.push('  - Zukam viral hota hai - antibiotic asar nahi karta, doctor se poochh kar hi lo.');
  L.push('  - Khansi ki syrup 2 saal se chhote bachche ko nahi.');
  L.push('  - Bukhar ho to paracetamol doctor ke hisaab se.');
  L.push('');
  L.push('TURANT doctor jao agar:');
  L.push('  - 3 hafte se zyada khansi (TB ki jaanch zaroori)');
  L.push('  - Khoon wali khansi ya balgam');
  L.push('  - Saans phoolna, seene me dard, ya bukhar 3 din se zyada');
  L.push('  - Raat me paseena aur wazan kam hona');
  L.push('  - Bachche ki saans tez chale ya seene me gadde pad jayein');
  L.push('');
  L.push('Bachav: khansi karte waqt munh par rumaal, haath dhona, bimaar aadmi se door rehna. Tamaku aur dhuan bilkul nahi.');
  return L.join('\n');
});
auto('dental-care-steps', 'Daant ka dard', 'Daant me dard ya masuda - abhi kya karein aur dentist kab.', v => {
  let where = '', days = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(kahan|jagah)\s*\|?\s*(.+)$/i); if (m) { where = m[2].trim(); return; }
    m = m || l.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  const L = ['Daant' + (where ? ' - ' + where : '') + (days ? ' | ' + days + ' din se' : ''), ''];
  L.push('Abhi aaram ke liye:');
  L.push('  1. Namak-paani (1 glass garam paani me aadha chammach namak) se kulla - din me 3-4 baar.');
  L.push('  2. Dard wali jagah par laung (clove) rakho ya laung ka tel halka lagao.');
  L.push('  3. Dard wali side se khaana band, thanda-garam se bachao.');
  L.push('  4. Cheek par barf ka kapda 10 minute - soojan kam hoti hai.');
  L.push('  5. Dawa: paracetamol doctor/dentist ke kehne par. Dard wali goli khali pet nahi.');
  L.push('');
  L.push('Dentist ke paas turant jao agar:');
  L.push('  - Raat me dard se neend na aaye, ya dard 2 din se zyada');
  L.push('  - Munh ya gaal sooj gaya, bukhar bhi hai (infection phail raha hai)');
  L.push('  - Masude se khoon ya peep aaye');
  L.push('  - Daant toota ya hil gaya');
  L.push('');
  L.push('Dhyan: dard wali goli dard chhupati hai, kida (cavity) nahi hatati. Dentist hi asli ilaaj hai, aur jitni der karoge utna kharcha badhega (filling sasti, root canal mehnga).');
  L.push('');
  L.push('Roz ki aadat (yahi asli bachav hai):');
  L.push('  - Subah aur raat sone se pehle 2 minute brush (upar se neeche, gol-gol nahi).');
  L.push('  - Raat me brush ke baad kuch khaana nahi.');
  L.push('  - Meetha ek saath khao, din bhar thoda-thoda nahi.');
  L.push('  - Saal me ek baar dentist ko dikhao - dard hone se pehle.');
  return L.join('\n');
});
auto('water-filter-maintenance', 'Filter kab badle', 'RO ya water filter - kaunsi cheez kab badalni hai, hisaab se.', v => {
  let type = 'ro', months = 0, family = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(filter|type|kism)\s*\|?\s*(ro|uv|uf|gravity|matka)/i); if (m) { type = m[2].toLowerCase(); return; }
    m = m || l.match(/^(mahine|months|purana)\s*\|?\s*(\d+)/i); if (m) { months = Number(m[2]); return; }
    m = m || l.match(/^(log|family|bande)\s*\|?\s*(\d+)/i); if (m) { family = Number(m[2]); return; }
  });
  const L = ['Filter: ' + type.toUpperCase() + (months ? ' | ' + months + ' mahine purana' : '') + (family ? ' | ' + family + ' log' : ''), ''];
  const sched = type === 'ro' ? [
    ['Sediment filter (pehla)', '6 mahine'],
    ['Carbon filter (doosra)', '6-9 mahine'],
    ['RO membrane', '18-24 mahine'],
    ['UV lamp', '12 mahine (ya jal jaye to)'],
    ['Taste booster / mineral', '12 mahine'],
    ['Tanki ki safai', '3-4 mahine']
  ] : type === 'gravity' || type === 'matka' ? [
    ['Candle / filter element', '6 mahine ya ganda lage to'],
    ['Tanki ki safai', '2-3 mahine'],
    ['Upper tank ka paani', 'roz naya']
  ] : [
    ['Sediment filter', '6 mahine'],
    ['Carbon filter', '6-9 mahine'],
    ['UV lamp', '12 mahine']
  ];
  L.push('Kab badalna hai:');
  sched.forEach(s => L.push('  - ' + s[0] + ': ' + s[1]));
  if (family) L.push('');
  if (family) L.push(family + ' log hain to pehle ke do filter 6 mahine se pehle bhi khatam ho sakte hain.');
  if (months && months > 12) L.push('');
  if (months && months > 12) L.push('Filter ' + months + ' mahine purana hai - membrane aur filters ab tak khatam hone chahiye. Turant servicing karwao.');
  L.push('');
  L.push('Pata kaise chalega ki badalne ka waqt hai:');
  L.push('  - Paani ka taste ya smell badal gaya.');
  L.push('  - Paani ka flow kam ho gaya (filter band).');
  L.push('  - Paani me safed parat (scale) ya peela rang.');
  L.push('  - TDS meter se reading 500 se zyada aa rahi ho (RO ke baad 50-150 theek hai).');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Filter khud na kholo agar warranty ho - company wale se karwao aur bill rakho.');
  L.push('  - Purana filter 6 mahine se zyada mat rakho - usme bacteria palne lagte hain, paani ulta kharab ho jata hai.');
  L.push('  - Filter ka paani bhi ubaal kar peena bachchon ke liye behtar hai.');
  return L.join('\n');
});
auto('phone-slow-fix', 'Phone slow hai', 'Phone dheema chal raha hai - is order me kya karo.', v => {
  let storage = 0, ram = 0, age = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(storage|jagah)\s*\|?\s*(\d+)/i); if (m) { storage = Number(m[2]); return; }
    m = m || l.match(/^(ram)\s*\|?\s*(\d+)/i); if (m) { ram = Number(m[2]); return; }
    m = m || l.match(/^(umar|age|saal)\s*\|?\s*(\d+)/i); if (m) { age = Number(m[2]); return; }
  });
  const L = ['Phone slow' + (storage ? ' | ' + storage + ' GB free' : '') + (ram ? ' | ' + ram + ' GB RAM' : '') + (age ? ' | ' + age + ' saal purana' : ''), ''];
  if (storage && storage < 2) L.push('Jagah ' + storage + ' GB hi bachi hai - phone isi wajah se ruk raha hai. Pehle jagah khaali karo.');
  if (storage && storage < 2) L.push('');
  L.push('Is order me karo (har step ke baad phone chala kar dekho):');
  L.push('  1. Jagah khaali: WhatsApp ke video/photo, Downloads, screenshots, purane video delete karo. 3-4 GB khaali chhodo.');
  L.push('  2. Apps: jo mahine me ek baar bhi nahi khuli, uninstall karo (5-6 app kaafi hote hain).');
  L.push('  3. Cache saaf: Settings > Apps > bade app (WhatsApp, Chrome, Instagram) > Storage > Clear cache. "Clear data" nahi.');
  L.push('  4. Auto-start band: Settings > Apps > Auto-start / Background se un apps ko hatao jinse kaam nahi.');
  L.push('  5. Widgets aur live wallpaper hatao - har second RAM khaate hain.');
  L.push('  6. Animation band: Developer options > Animation scale 0.5x.');
  L.push('  7. Update: system aur apps update karo (purane version me bug hote hain).');
  L.push('  8. Restart karo - hafte me ek baar restart se RAM saaf hoti hai.');
  L.push('');
  L.push('Kabhi mat karo:');
  L.push('  - "Phone cleaner / booster / RAM cleaner" apps - ye khud slow karte hain aur data bhejte hain.');
  L.push('  - Rooting ya "custom ROM" - warranty aur bank apps ka khatra.');
  L.push('  - Anjaan link se APK install.');
  L.push('');
  if (age && age >= 4) L.push(age + ' saal purana phone hai - factory reset (backup ke baad) aakhri option hai, uske baad bhi slow rahe to naya hi upay hai.');
  else L.push('Factory reset aakhri option: pehle photo/contact ka backup lo, phir reset. Iske baad phone naya jaisa chalta hai.');
  L.push('Battery aur charging: original charger use karo, 20-80% ke beech rakho, raat bhar charger par na chhodo.');
  return L.join('\n');
});
auto('study-corner-setup', 'Padhne ki jagah', 'Ghar me padhne ki jagah banao - kya rakhna hai aur kya hatana hai.', v => {
  let space = '', hours = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(jagah|space|kamra)\s*\|?\s*(.+)$/i); if (m) { space = m[2].trim(); return; }
    m = m || l.match(/^(ghante|hours)\s*\|?\s*(\d+)/i); if (m) { hours = Number(m[2]); return; }
  });
  const L = ['Padhne ki jagah' + (space ? ': ' + space : '') + (hours ? ' | roz ' + hours + ' ghante' : ''), ''];
  L.push('Jagah (ek hi jagah roz, dimaag ko aadat pad jati hai):');
  L.push('  - Deewar ki taraf munh, kamre ke kone me - aana-jaana peeth peeche.');
  L.push('  - Mez ki unchai: baith kar kohni 90 degree par, kitaab aankh se 30-40 cm.');
  L.push('  - Kursi ki peeth seedhi, pair zameen par poore.');
  L.push('  - Roshni baayi taraf se (dayen haath wale ke liye), bulb 60W ya LED 9-10W, 3-4 feet door.');
  L.push('  - Hawa: khidki ya pankha, kamra band na ho.');
  L.push('');
  L.push('Mez par sirf yeh:');
  L.push('  - Aaj ki kitaab-copy, pen-pencil, paani ki bottle, ghadi.');
  L.push('  - Ek kaagaz "aaj ka kaam" - 3 line me.');
  L.push('  - Baaki sab (purani copy, extra kitaab) almari me.');
  L.push('');
  L.push('Mez se door:');
  L.push('  - Phone (dusre kamre me ya flight mode, ulta rakh do).');
  L.push('  - Charger ka taar paas na ho - phone uthane ka mann karta hai.');
  L.push('  - TV, chillane wala kamra, ya letne wala bistar.');
  L.push('');
  L.push('Roz ka tareeka:');
  L.push('  - 25-40 minute padho, 5-10 minute khade ho kar chalo.');
  L.push('  - Shuru me sabse mushkil subject.');
  L.push('  - Har session ke baad 2 line likho: kya padha, kya samajh nahi aaya.');
  L.push('  - Padhai khatam par kitaab band karke mez khaali - kal subah ready mile.');
  L.push('Ek hi jagah par roz padhne se dimaag 2 hafte me wahi mode me chala jata hai. Bistar par leta kar padhna sabse bekaar tareeka hai.');
  return L.join('\n');
});
auto('doubt-list-plan', 'Sawal ki list', 'Padhai me jo samajh na aaye - sawal jama karo aur poochhne ka plan banao.', v => {
  const qs = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2) qs.push({ subject: p[0], q: p[1] });
    else if (p[0]) qs.push({ subject: 'any', q: p[0] });
  });
  if (!qs.length) return 'Aise likho:\nMaths | quadratic me sign kaise badalta hai\nScience | Ohm ka law misal ke saath\nEnglish | tense ka farq';
  const bySub = {};
  qs.forEach(q => { (bySub[q.subject] = bySub[q.subject] || []).push(q.q); });
  const L = ['Sawal: ' + qs.length, ''];
  Object.keys(bySub).forEach(s => {
    L.push(s + ' (' + bySub[s].length + '):');
    bySub[s].forEach((q, i) => L.push('  ' + (i + 1) + '. ' + q));
  });
  L.push('');
  L.push('Poochhne se pehle (aadha sawal khud hal ho jata hai):');
  L.push('  1. Kitaab ka woh page dobara padho, jahan tak samajh aaya tha wahan se.');
  L.push('  2. Apne shabdon me sawal likho - "samajh nahi aaya" ki jagah "yahan se yahan kaise aaya".');
  L.push('  3. Ek misal banao khud, phir dekho kahan atakta hai.');
  L.push('');
  L.push('Kisko poochho:');
  L.push('  - Teacher: class ke baad 5 minute, ek-ek sawal (10 sawal ek saath na poochho).');
  L.push('  - Dost jo us subject me tez hai: samjhane se usko bhi fayda hota hai.');
  L.push('  - Ghar me bada bhai/behen, ya tuition wala - par pehle khud koshish karo.');
  L.push('');
  L.push('Sawal poochhte waqt: "Sir, yeh step samajh nahi aaya, maine aise socha tha..." - is tarah poochhne se jawab sahi milta hai.');
  L.push('Jawab milne par usi jagah likh lo, warna 2 din me bhool jaoge. Har hafte list dobara dekho - jo hal ho gaya usse kaat do.');
  return L.join('\n');
});
auto('school-id-lost-steps', 'ID card kho gaya', 'School/college ID ya roll number slip kho jaye to kya karna hai.', v => {
  let where = '', when = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kahan|jagah)\s*\|?\s*(.+)$/i); if (m) { where = m[2].trim(); return; }
    m = m || l.match(/^(kab|when|tareekh)\s*\|?\s*(.+)$/i); if (m) { when = m[2].trim(); return; }
  });
  const L = ['ID card kho gaya' + (where ? ' - ' + where : '') + (when ? ' | ' + when : ''), ''];
  L.push('Is order me karo:');
  L.push('  1. Pehle jahan jaana-aana hua wahan poochho - school office, class, bus, dukaan. 1 din pehle hi pata karo.');
  L.push('  2. School office me likhit application do: "Mera ID card (roll no ____) kho gaya hai, naya banwayein." Tareekh aur jagah likho.');
  L.push('  3. Class teacher ko batao - attendance aur exam form me dikkat na ho.');
  L.push('  4. Naye card ka charge poochho (aam taur par 50-200 rupaye) aur receipt lo.');
  L.push('  5. Photo: naya card ke liye 2 passport photo (school ke rule ke hisaab se).');
  L.push('  6. Purana card mil jaye to naya banwane se pehle office ko batao - do card nahi rakhne chahiye.');
  L.push('');
  L.push('Exam ke paas ho to:');
  L.push('  - Admit card alag hota hai - ID card kho jane par exam rok nahi sakte, par school ko likhit me batao.');
  L.push('  - Exam ke din school ka letter ya fee receipt saath rakho (pehchan ke liye).');
  L.push('  - Exam se 3 din pehle hi application do, ek din pehle nahi.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - ID card ki photo phone me rakho - kho jaye to number aur detail turant mil jaye.');
  L.push('  - Card par apna phone number aur ghar ka number likhwao (school allow kare to).');
  L.push('  - Kisi ko card udhaar na do - uske naam par galti tumhare khate me aayegi.');
  return L.join('\n');
});
auto('back-pain-steps', 'Kamar dard', 'Kamar ya peeth me dard - ghar par kya karein, kab doctor.', v => {
  let days = 0, cause = '';
  lines(v).forEach(l => {
    let m = l.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = m || l.match(/^(karan|cause|kya)\s*\|?\s*(.+)$/i); if (m) { cause = m[2].trim(); return; }
  });
  const L = ['Kamar dard' + (days ? ' | ' + days + ' din se' : '') + (cause ? ' | ' + cause : ''), ''];
  L.push('Pehle 2 din:');
  L.push('  1. Poora aaram bistar par nahi - 1-2 din se zyada letna dard badhata hai. Halka chalna theek hai.');
  L.push('  2. Garam sikai (geela garam kapda ya bottle kapde me lapet kar) 15 minute, din me 2 baar.');
  L.push('  3. Dard ke liye paracetamol doctor ke kehne par.');
  L.push('  4. Jhuk kar bhaari cheez na uthao. Uthana ho to ghutne mod kar, peeth seedhi.');
  L.push('');
  L.push('Aadat jo dard theek karti hai (yahi asli ilaaj):');
  L.push('  - Kursi par kamar se tika lagao, pair zameen par.');
  L.push('  - 40 minute baith kar 5 minute khade ho kar chalo.');
  L.push('  - Roz 10 minute: leta kar ghutne mod kar kamar par haath, phir dheere se ghutne seene ki taraf (5 baar).');
  L.push('  - Sote waqt: kamar ke neeche patla takiya ya ghutne ke neeche takiya.');
  L.push('  - Bhaari bag ek kandhe par nahi - dono kandhon par ya peeche.');
  L.push('');
  L.push('TURANT doctor jao agar:');
  L.push('  - Pair ya haath sunn ho jaye, ya taqat chali jaye');
  L.push('  - peshab/pakhana par control na rahe');
  L.push('  - Bukhar ke saath kamar dard, ya raat me dard badhta ho');
  L.push('  - Kisi chot (girne, accident) ke baad dard shuru hua');
  L.push('  - 2 hafte me aaram na mile');
  L.push('');
  L.push('Dhyan:');
  L.push('  - "Haddi set karne wala" jhatke wala ilaaj (chiropractic) bina doctor ki salah ke na karwao.');
  L.push('  - Bed rest 1-2 din se zyada nahi. Chalna-phirna dard jaldi theek karta hai.');
  return L.join('\n');
});
auto('eye-check-plan', 'Aankh ki jaanch', 'Aankh kam dikh raha ho - jaanch ka plan aur screen ki aadat.', v => {
  let age = '', symptom = '';
  lines(v).forEach(l => {
    let m = l.match(/^(umar|age)\s*\|?\s*(.+)$/i); if (m) { age = m[2].trim(); return; }
    m = m || l.match(/^(taklif|symptom|kya)\s*\|?\s*(.+)$/i); if (m) { symptom = m[2].trim(); return; }
  });
  const L = ['Aankh' + (age ? ' | umar ' + age : '') + (symptom ? ' | ' + symptom : ''), ''];
  L.push('Kab jaanch karwao:');
  L.push('  - Board par likha dhundhla dikhe, ya sir dard ho kar padhna pade.');
  L.push('  - Aankh me dard, laal hona, paani aana ya roshni se chubhna.');
  L.push('  - Ek aankh se kam dikhe, ya doosri cheezein do-dikhne lagein.');
  L.push('  - Saal me ek baar (chashma ho to 6 mahine me).');
  L.push('');
  L.push('Kahan jaanch karwao:');
  L.push('  - Sarkari hospital ka eye OPD (kam kharcha) ya nazdiki eye clinic.');
  L.push('  - "Power check" free milta hai dukaan par, par aankh ki bimari ke liye doctor zaroori.');
  L.push('  - Chashma banwane se pehle doctor ka parcha lo - dukaan wale ka number hamesha sahi nahi hota.');
  L.push('');
  L.push('Screen ki aadat (20-20-20):');
  L.push('  - Har 20 minute me 20 second ke liye 20 feet door dekho.');
  L.push('  - Phone aankh se 30-40 cm door, screen ki roshni kamre jaisi.');
  L.push('  - Raat me light band kar ke phone nahi - aankh par zyada zor.');
  L.push('  - Andhere me leta kar phone dekhna sabse kharab aadat hai.');
  L.push('');
  L.push('Roz ki dekhbhal:');
  L.push('  - Din me 2 baar saaf paani se aankh dhoyo (munh dhone ke saath).');
  L.push('  - Aankh ko ragdo mat, kisi ka rumaal share na karo.');
  L.push('  - Garmi me dhoop me chashma/dhupatta, aur welding/dhool me chashma.');
  L.push('  - Hara saag, gajar, papita, andaa - vitamin A ke liye.');
  L.push('');
  L.push('Kabhi mat karo: kisi aur ka chashma pehanna, aankh me kajal/ink, ya dard me "eye drop" bina doctor ke. Chashma lagane se aankh kharab nahi hoti - na lagane se number badhta hai.');
  return L.join('\n');
});
