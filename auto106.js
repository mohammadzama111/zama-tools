/* Zama OS - batch 106: new unique rows #981-#990 (ghar, sehat aur school) */
auto('helmet-fit-check', 'Helmet sahi hai', 'Helmet ka size aur safety check - sar bachane wala helmet.', v => {
  let size = '', age = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(size|naap|sar)\s*\|?\s*(\d+)/i); if (m) { size = m[2]; return; }
    m = m || l.match(/^(saal|age|purana)\s*\|?\s*(\d+)/i); if (m) { age = Number(m[2]); return; }
  });
  const L = ['Helmet' + (size ? ' | sar ka naap ' + size + ' cm' : '') + (age ? ' | ' + age + ' saal purana' : ''), ''];
  L.push('Size kaise naapo: bhaun se 2 cm upar, sar ke chaaron taraf naap lo (cm me).');
  L.push('  - 55-56 cm: S | 57-58: M | 59-60: L | 61+: XL');
  L.push('  - Size ke beech me ho to bada lo, aur andar ki lining se adjust karo.');
  L.push('');
  L.push('Fit test (5 second):');
  L.push('  1. Helmet pehno, strap band karo. Sir hilao aage-peeche - helmet na hile.');
  L.push('  2. Sar ke aage jhuko - helmet aankh par na aaye.');
  L.push('  3. Strap ki do ungli gale aur strap ke beech aani chahiye - dheela nahi, ghutan bhi nahi.');
  L.push('  4. Poore sar ko dhakna chahiye - maatha, kaan aur sir ka peeche ka hissa.');
  L.push('');
  L.push('Safety check:');
  L.push('  - ISI mark (BIS) dekho - bina ISI ka helmet sirf challan se bachata hai, sar nahi.');
  L.push('  - Ek baar gir jaye (accident me) to helmet badal do - andar ka foam toot jata hai, bahar se theek dikhta hai.');
  L.push('  - 5 saal se purana helmet bhi badal do - plastic kamzor ho jata hai.');
  L.push('  - Full-face helmet sabse safe, par jo pehnoge wahi sabse achha hai.');
  L.push('');
  if (age && age >= 5) L.push('Tumhara helmet ' + age + ' saal purana hai - ab badalne ka waqt hai.');
  L.push('Bachche ka helmet alag hota hai - bade ka helmet bachche ko na pehnao. Aur helmet ke saath chainguard/gloves bhi rakho.');
  return L.join('\n');
});
auto('rain-water-harvest', 'Barish ka paani', 'Chhat ka paani bachana - kitna paani milega aur kahan jama karein.', v => {
  let area = 0, rain = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(chhat|area|chhat ka area)\s*\|?\s*(\d+)/i); if (m) { area = Number(m[2]); return; }
    m = m || l.match(/^(barish|rain|mm)\s*\|?\s*(\d+)/i); if (m) { rain = Number(m[2]); return; }
  });
  const L = ['Barish ka paani' + (area ? ' | chhat ' + area + ' sq ft' : '') + (rain ? ' | barish ' + rain + ' mm' : ''), ''];
  if (area) {
    const sqm = area * 0.0929;
    const litres = Math.round(sqm * (rain || 100) * 0.8);
    L.push('Ek baar ' + (rain || 100) + ' mm barish me: lagbhag ' + litres + ' litre paani');
    L.push('(chhat ke area x barish x 0.8 - kuch paani beh jata hai)');
    L.push('');
  }
  L.push('Kahan jama karein (sasta se mehnga):');
  L.push('  1. Sabse aasan: chhat ki naali ko tanki me mod do (pehla paani chhod kar).');
  L.push('  2. 200-500 litre ka drum chhat ke neeche, aur pipe se ghar ke nal tak.');
  L.push('  3. Ghar ke aas-paas gadda (soak pit) - zameen ka paani badhta hai, boring ka fayda.');
  L.push('  4. Purani tanki use karo - nayi khareedne ki zaroorat nahi.');
  L.push('');
  L.push('Sabse zaroori - pehla paani chhodo:');
  L.push('  - Barish shuru hone ke pehle 10-15 minute ka paani naali me jaane do (chhat ki dhool, pakshi ki dirt, paate ka zeher usme hota hai).');
  L.push('  - Ek chhota "first flush" pipe ya valve lagao jo pehle paani ko bahar bhej de.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Jama paani peene ke liye ubaalna/filter karna zaroori hai.');
  L.push('  - Tanki dhak kar rakho, warna machhar paida honge (dengue ka khatra).');
  L.push('  - Chhat par purana paint/asbestos ho to paani dhone ke kaam me hi lo.');
  L.push('Barish ka paani sabse sasta paani hai - ek baar setup kar lo to saal bhar kaam aata hai.');
  return L.join('\n');
});
auto('dengue-signs-steps', 'Dengue ke lakshan', 'Bukhar ke saath dengue ka shak ho - kya dekhna hai aur kab hospital.', v => {
  let temp = 0, days = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(temp|bukhar|temperature)\s*\|?\s*([\d.]+)/i); if (m) { temp = Number(m[2]); return; }
    m = m || l.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  const L = ['Dengue check' + (temp ? ' | bukhar ' + temp + ' F' : '') + (days ? ' | ' + days + ' din se' : ''), ''];
  L.push('Lakshan jo dengue ki taraf ishara karte hain:');
  L.push('  - Tez bukhar (102-104) jo 3-7 din chalta hai, sar aur aankhon ke peeche dard.');
  L.push('  - Jorhon aur muscles me dard, bahut thakan.');
  L.push('  - Shareer par laal daane, kuch jagah chakatte.');
  L.push('  - Ji michlana, bhookh na lagna.');
  L.push('  - Naak ya masude se khoon, ya shareer par neele nishan.');
  L.push('');
  L.push('KHATRE ke lakshan - turant hospital:');
  L.push('  - Pet me tez dard, lagatar ulti, munh sookha, peshab band');
  L.push('  - Khoon behna (naak, masuda), kaala pakhana');
  L.push('  - Bahut susti, behoshi, ya bachche ka ro-ro kar rona');
  L.push('  - Bukhar utarne ke baad bhi halat bigadna (yeh sabse khatarnak waqt hota hai)');
  L.push('');
  L.push('Kya karo:');
  L.push('  1. Doctor ko dikhao aur blood test (NS1/CBC) karwao - pehle 5 din me test pakadta hai.');
  L.push('  2. Paani aur ORS bahut - 3-4 litre. Papita ke patte ka juice dawa nahi, doctor ka ilaaj zaroori.');
  L.push('  3. Paracetamol (doctor ke kehne par). ASPIRIN aur IBUPROFEN bilkul nahi - khoon behne ka khatra badhta hai.');
  L.push('  4. Poora aaram, 5-7 din.');
  L.push('  5. Platelet girne ki afwah se ghabrao mat - doctor ki salah par chalo.');
  L.push('');
  L.push('Bachav (ghar me machhar paida na ho):');
  L.push('  - Gamle, tyre, balti, cooler ka paani hafte me ek baar khali.');
  L.push('  - Tanki dhak kar rakho, pankhe ke neeche paani na rakho.');
  L.push('  - Din me bhi machhardani, full-sleeve kapde, aur machhar-bhare paani se door.');
  return L.join('\n');
});
auto('jaundice-steps', 'Peeliya (jaundice)', 'Aankh ya peshab ka rang peela - kya check karo aur kab doctor.', v => {
  let days = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  const L = ['Peeliya' + (days ? ' | ' + days + ' din se' : ''), ''];
  L.push('Pehchan: aankh ka safed hissa peela, peshab gehra peela, thakan aur bhookh na lagna. Baad me twacha peeli.');
  L.push('');
  L.push('Pehle doctor ko dikhao - ilaaj ke bina ghar par ilaaj khatarnak hai. Blood test (bilirubin, liver) karwao.');
  L.push('');
  L.push('Doctor ke saath ghar par:');
  L.push('  1. Paani aur liquid zyada - 3-4 litre, ganne ka ras, nariyal paani, chhachh.');
  L.push('  2. Halka khana: dalia, khichdi, sookhi roti, sabzi, kelaa, papita. Tel-masala, ghee, fried cheez band.');
  L.push('  3. Bilkul band: sharaab (sabse zaroori), bhaang, aur bina doctor ke koi dawa ya desi nuskha.');
  L.push('  4. Aaram karo - liver ko theek hone ka waqt chahiye.');
  L.push('  5. Har hafte bilirubin test - number gir raha hai ya nahi, doctor dekhega.');
  L.push('');
  L.push('TURANT hospital jao agar:');
  L.push('  - Ulti band na ho, behoshi, ya bahut susti');
  L.push('  - Pet me tez dard, ya peshab bilkul band');
  L.push('  - Khoon ki ulti ya kaala pakhana');
  L.push('  - Bukhar ke saath peeliya (infection ho sakta hai)');
  L.push('  - Bachche aur buzurg me peeliya - jaldi dikhao');
  L.push('');
  L.push('Bachav: paani ubaal kar piyo, bahar ka khana aur kachcha salad na khao, haath sabun se dhoo. Hepatitis ka teeka doctor se poochho (A aur B dono ke liye).');
  L.push('Peeliya 4-6 hafte me theek hota hai, par ilaaj aur aaram se. Kaam par turant na jao.');
  return L.join('\n');
});
auto('bank-account-18', '18 saal ka bank account', '18 saal ke baad account ko apne naam par chalana - kya karna hai.', v => {
  let age = '';
  lines(v).forEach(l => {
    let m = l.match(/^(umar|age)\s*\|?\s*(.+)$/i); if (m) { age = m[2].trim(); return; }
  });
  const L = ['Bank account' + (age ? ' | umar ' + age : '') + '', ''];
  L.push('18 se pehle (minor account):');
  L.push('  - Account mata-pita ke saath chalta hai, ATM/debit card aam taur par nahi milta.');
  L.push('  - 10 saal ke baad bachche khud account khol sakte hain, par operation guardian ke saath.');
  L.push('');
  L.push('18 saal poore hone par kya karo:');
  L.push('  1. Bank jao aur account ko "major" me convert karwao - branch me form milta hai.');
  L.push('  2. Saath le jao: Aadhaar, 2-3 photo, pan card (ho to), address proof, purani passbook.');
  L.push('  3. Naya KYC update karo (mobile number aur email apna daalo).');
  L.push('  4. Debit card mangwao, aur UPI apne number par register karo.');
  L.push('  5. Nominee add karwao (mata-pita ya bhai-behen) - zaroori hota hai.');
  L.push('  6. Internet banking ka password khud set karo, kisi ko na batao.');
  L.push('');
  L.push('Pehli baar account khulwana ho to:');
  L.push('  - Zero balance wala savings account (basic savings bank deposit) - koi minimum balance nahi.');
  L.push('  - Aadhaar + photo + address proof kaafi hota hai.');
  L.push('  - Passbook, debit card aur mobile banking turant maango.');
  L.push('');
  L.push('Dhyan (naye khatedar ke liye sabse zaroori):');
  L.push('  - ATM PIN kisi ko na batao, aur card par likho bhi nahi.');
  L.push('  - OTP kisi ko nahi - bank wala bhi nahi maangta.');
  L.push('  - Kisi ke kehne par apna account kisi aur ke paise ke liye na do (money mule ka case ban jata hai).');
  L.push('  - Har mahine passbook/statement check karo - chhoti kati hui rakam bhi batao.');
  L.push('  - Bank ka number aur customer care sirf passbook/card se lo, Google se nahi.');
  return L.join('\n');
});
auto('exam-sleep-plan', 'Exam se pehle neend', 'Paper se pehle raat - kitna sona hai aur kya na karein.', v => {
  let examTime = '', subjects = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(exam|paper|samay)\s*\|?\s*(.+)$/i); if (m) { examTime = m[2].trim(); return; }
    m = m || l.match(/^(subject|vishay)\s*\|?\s*(\d+)/i); if (m) { subjects = Number(m[2]); return; }
  });
  const L = ['Exam se pehle' + (examTime ? ' | paper: ' + examTime : '') + (subjects ? ' | ' + subjects + ' subject' : ''), ''];
  L.push('Neend ka niyam:');
  L.push('  - 7-8 ghante sona zaroori hai. Raat bhar jaag kar padhne se yaad kam hota hai - 2 ghante ki neend me dimaag padha hua yaad karta hai.');
  L.push('  - Paper se pehle raat 11 baje tak so jao, subah 5:30-6 baje utho.');
  L.push('  - Din me 20-30 minute ki chhoti neend theek hai, shaam 5 baje ke baad nahi.');
  L.push('');
  L.push('Raat ka plan (paper se ek din pehle):');
  L.push('  - Shaam 6-9: sirf revision (naya topic nahi).');
  L.push('  - 9-10: halka khana, phone band.');
  L.push('  - 10-10:30: kal ka paper ka pattern, formula sheet ek baar.');
  L.push('  - 10:30: bag pack karo (admit card, pen, ID), kapde tayyar.');
  L.push('  - 11: so jao. Alarm 2 baar set karo.');
  L.push('');
  L.push('Kya na karo:');
  L.push('  - Raat bhar jaag kar naya chapter - dimaag thak kar bhool jata hai.');
  L.push('  - Chai/coffee raat me - neend udti hai.');
  L.push('  - Subah bhookhe exam dena - halka nashta zaroor (kevala, biscuit, kelaa).');
  L.push('  - Dost se "kitna padha" poochhna - ghabrahat badhti hai.');
  L.push('  - Exam se 30 minute pehle naya topic kholna.');
  L.push('');
  L.push('Subah: uth kar 10 minute khula paani/geela kapda, halka nashta, aur 15 minute me sirf apni short notes dekho. Paper par pehle 2 minute poora padho, jis sawal me aata ho wo pehle karo.');
  return L.join('\n');
});
auto('house-painting-plan', 'Ghar paint karwana', 'Ghar paint karane ka plan - kab, kitna kharcha aur kya dekhna.', v => {
  let rooms = 0, type = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kamre|rooms|kamra)\s*\|?\s*(\d+)/i); if (m) { rooms = Number(m[2]); return; }
    m = m || l.match(/^(kism|type|andar|bahar)\s*\|?\s*(.+)$/i); if (m) { type = m[2].trim(); return; }
  });
  const L = ['Paint' + (rooms ? ' | ' + rooms + ' kamre' : '') + (type ? ' | ' + type : ''), ''];
  L.push('Kab karwana:');
  L.push('  - Barish khatam hone ke baad (Oct-Nov) ya garmi shuru hone se pehle (Feb-Mar).');
  L.push('  - Deewar par daraar, nirman (seelan) ya paint chhalka ho to turant - andar se plaster kharab hota hai.');
  L.push('');
  L.push('Kaam ka order (mistri ko yahi poochho):');
  L.push('  1. Purana paint kuraidna, dhool saaf karna.');
  L.push('  2. Daraar aur chhed bharna (putty), sookhne dena.');
  L.push('  3. Primer (ek parat) - yeh chhodne wale mistri se bachke raho.');
  L.push('  4. Putty 2 parat, halka sandpaper.');
  L.push('  5. Paint 2 parat (emulsion andar, weather-proof bahar).');
  L.push('  6. Darwaze-khidki ka enamel alag.');
  L.push('');
  L.push('Kharcha kam karne ke tareeke:');
  L.push('  - Material ka bill apne naam par lo, dukaan se seedha - mistri ke bill se 15-20% bachta hai.');
  L.push('  - Paint ki ginti pehle nikal lo (paint-litres tool) - zyada na khareedo, na kam.');
  L.push('  - Putty aur primer me kanjoosi mat karo - paint 2 saal me utar jayega.');
  L.push('  - Ek hi mistri se poora ghar karwao, rate kam hota hai.');
  L.push('');
  L.push('Rate tay karte waqt likhit me lo:');
  L.push('  - Per square feet labour rate, kitni parat, kaunsa paint, kitne din, aur kachra saaf karne ka kaam.');
  L.push('  - Advance kam do, kaam ke hisaab se do.');
  L.push('  - Saman (furniture) dhakne ka kaam mistri ka hai ya nahi - pehle poochho.');
  L.push('Kamre khaali karke karwao, aur paint ke din bachche-buzurg doosre kamre me rakho (paint ki boo se sar dard hota hai).');
  return L.join('\n');
});
auto('gas-booking-steps', 'Gas book karna', 'Naya cylinder book karne ka tareeka aur kab book karein.', v => {
  let last = null, days = 0;
  lines(v).forEach(l => {
    let m = l.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
    if (m && !last) { let y = Number(m[3]); if (y < 100) y += 2000; last = new Date(y, Number(m[2]) - 1, Number(m[1])); return; }
    m = l.match(/^(din|days|chalta)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  const L = ['Gas booking' + (days ? ' | cylinder ' + days + ' din chalta hai' : ''), ''];
  if (last) {
    const used = Math.ceil((Date.now() - last.getTime()) / 86400000);
    L.push('Aakhri booking ' + used + ' din pehle. Agli booking: ' + (days ? Math.max(0, days - 8) + ' din me (8 din pehle book karo)' : 'aadha khatam hone par'));
  }
  L.push('');
  L.push('Book karne ke tareeke:');
  L.push('  1. Gas agency ko phone - consumer number bolo (bill par hota hai).');
  L.push('  2. WhatsApp par agency ke number par consumer number bhejo.');
  L.push('  3. Online: Indian Oil (XTRAPOWER), HP (HP Gas), Bharat (Bharatgas) app/site - consumer number se booking.');
  L.push('  4. Ujjwala/DBT wale bhi yahi tareeka use karte hain.');
  L.push('');
  L.push('Delivery par check karo:');
  L.push('  - Cylinder ka wazan (khali cylinder ka wazan bill par likha hota hai).');
  L.push('  - Seal aur safety cap theek ho.');
  L.push('  - Bill lo, aur delivery boy ko OTP/UPI payment ka receipt.');
  L.push('  - Purana cylinder wapas do - uski receipt/bill me likhwao.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Mahine me ek hi cylinder ka haq hota hai - dobara book karne par system rok deta hai.');
  L.push('  - Rate ki janch: agency ka bill aur app ka rate milao, extra paisa mat do.');
  L.push('  - 15 din me delivery na aaye to agency se likhit shikayat, phir distributor/company ko.');
  L.push('  - Cylinder khada rakho, leta kar nahi; regulator ka pipe 2 saal me badlo.');
  return L.join('\n');
});
auto('first-aid-kit-list', 'First aid dabba', 'Ghar ke liye first aid kit - kya rakhna hai aur kab badalna.', v => {
  let people = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(log|family|bande)\s*\|?\s*(\d+)/i); if (m) { people = Number(m[2]); return; }
  });
  const L = ['Ghar ka first aid kit' + (people ? ' | ' + people + ' log' : '') + ':', ''];
  L.push('Zakham aur kata-cut:');
  L.push('  - Band-aid (chhote), gauze pad, roller bandage, micropore tape.');
  L.push('  - Antiseptic (betadine/savlon), cotton, safed kapda.');
  L.push('  - Dettol/sabun chhota, aur ek chhoti scissors (gol sire wali), tweezers.');
  L.push('');
  L.push('Dawa (doctor ki salah se):');
  L.push('  - Paracetamol (bukhar/dard), ORS packet 4-5, antacid, motion sickness ki goli.');
  L.push('  - Kisi ko allergy hai to doctor ka bataaya anti-allergic.');
  L.push('  - Jala hua: burn cream (doctor se poochho).');
  L.push('  - Buzurg ki dawa alag dabbe me, naam likh kar.');
  L.push('');
  L.push('Aur:');
  L.push('  - Thermometer, torch, gloves (2 jodi), face mask.');
  L.push('  - Ek list: blood group, allergy, doctor ka number, 108, zeher ka center.');
  L.push('  - Saanp/heat stroke wale steps ka print - net band ho to bhi kaam aaye.');
  L.push('');
  L.push('Rakhne ka tareeka:');
  L.push('  - Ek saaf dabba/bag, dhool aur paani se door, bachchon ki pahunch se upar par ghar walon ko pata ho.');
  L.push('  - Har 6 mahine me check: expiry date dekho, khatam dawa badlo.');
  L.push('  - Jo cheez use ho jaye, wahi cheez wapas rakho - kit adhuri reh jati hai.');
  L.push('  - Gaadi me alag chhota kit (band-aid, ORS, torch).');
  L.push('');
  L.push('Yeh kit chhoti taklif ke liye hai. Saans, behoshi, tez khoon aur jalne ke bade case me 108 aur hospital - kit par bharosa mat karo.');
  return L.join('\n');
});
auto('homework-help-plan', 'Homework me madad', 'Bachche ko homework me madad karni hai - kaise karein, jawab dekar nahi.', v => {
  let cls = '', subject = '';
  lines(v).forEach(l => {
    let m = l.match(/^(class|kaksha)\s*\|?\s*(.+)$/i); if (m) { cls = m[2].trim(); return; }
    m = m || l.match(/^(subject|vishay)\s*\|?\s*(.+)$/i); if (m) { subject = m[2].trim(); return; }
  });
  const L = ['Homework me madad' + (cls ? ' | class ' + cls : '') + (subject ? ' | ' + subject : ''), ''];
  L.push('Sabse zaroori niyam: jawab mat do, raasta dikhao. Jawab dene se kal bachcha phir nahi kar payega.');
  L.push('');
  L.push('20 minute ka tareeka:');
  L.push('  1. Pehle bachche se poochho: "Is sawal me kya poochha hai?" - wo khud bataye.');
  L.push('  2. "Kitaab me kahan se shuru karein?" - page kholwao, khud padhne do.');
  L.push('  3. Atke to ek chhota sawal poochho, jawab nahi do ("pehle wala step kya tha?").');
  L.push('  4. Galat jawab par "phir se soch" kaho, "galat hai" nahi - aur kyun galat hai yeh poochho.');
  L.push('  5. Sahi kare to usko bolo: "khud kiya, isliye aaya" - mehnat ki tareef karo, akal ki nahi.');
  L.push('');
  L.push('Kya na karo:');
  L.push('  - Poora homework khud likhna - teacher ko pata chal jata hai aur bachcha seekhta nahi.');
  L.push('  - "Tumse nahi hota" jaisi baat - dar se padhai chhut jati hai.');
  L.push('  - Do ghante tak lagatar baithana - 25 minute padho, 5 minute break.');
  L.push('  - Phone saamne rakh kar padhana.');
  L.push('  - Har baat par daant - ek galti par ek sawal poochho.');
  L.push('');
  L.push('Jab khud ko nahi aata:');
  L.push('  - "Mujhe yaad nahi, kal teacher se poochho" bolna theek hai - jhooth se bachcha bhi jhooth bolta hai.');
  L.push('  - Dost/bada bhai-behen se poochhne do, par likh kar samajhna zaroori.');
  L.push('  - Roj 15 minute saath baithna, hafte me 3 ghante se behtar hai.');
  L.push('');
  L.push('Roz ka routine: ek hi waqt (jaise 7-8 baje), ek hi jagah, pehle mushkil subject, phir aasan. Bachche ko khud timetable banane do - apna banaya hua kaam wo nibhata hai.');
  return L.join('\n');
});
