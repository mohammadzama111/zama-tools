/* Zama OS - batch 102: new unique rows #941-#950 (ghar ki marammat aur kaghaz) */
auto('phone-water-damage', 'Phone geela ho gaya', 'Phone paani me gir gaya - pehle 1 ghante me kya karo, kya nahi.', v => {
  let what = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kya|kahan|kaise)\s*\|?\s*(.+)$/i); if (m) { what = m[2].trim(); return; }
  });
  const L = ['Phone geela' + (what ? ' (' + what + ')' : '') + ' - TURANT:', ''];
  L.push('1. Phone BAND karo (agar band ho gaya hai to band hi rakho).');
  L.push('2. SIM aur memory card nikaal do.');
  L.push('3. Cover aur screen guard utaar do.');
  L.push('4. Charger lagane ki koshish bilkul mat karo - paani ke saath bijli se short hota hai aur phone pakka mar jata hai.');
  L.push('5. Phone ko sookhe kapde se halka ponchho, hilao mat (paani andar phailta hai).');
  L.push('6. 48 ghante chhaon me sookhne do - pankhe ke saamne ya dhoop me nahi (garmi se board kharab hota hai).');
  L.push('7. Sookha hone ke baad hi ON karo. Pehle SIM daal kar 10 minute chalao, phir charge karo.');
  L.push('');
  L.push('BILKUL MAT KARO:');
  L.push('  - Chawal ke dabbe me rakhna (yeh kaam nahi karta, dhool aur mitti ghus jati hai).');
  L.push('  - Hair dryer ya heater se sookhna - board jal jata hai.');
  L.push('  - Hilana ya zor se jhatka dena.');
  L.push('  - Khud kholna (warranty khatam, aur andar ka hissa kharab).');
  L.push('');
  L.push('Sookhne ke baad:');
  L.push('  - Camera, speaker, mic aur charging check karo.');
  L.push('  - Paani wale phone me charging slow ya garam hota hai - turant repair shop dikhao.');
  L.push('  - Service centre jao agar warranty hai (par paani warranty me nahi aata - sach batao, chhupao mat).');
  L.push('');
  L.push('Bachav: bathroom aur rasoi me phone jeb se nikaal kar rakho. Barish me zip wale pouch me. Bachche ke haath me paani ke paas phone na do.');
  return L.join('\n');
});
auto('sim-not-working-steps', 'SIM band ho gaya', 'SIM nahi chal rahi - no service, na network - is order me check karo.', v => {
  let what = '';
  lines(v).forEach(l => {
    let m = l.match(/^(taklif|kya|problem)\s*\|?\s*(.+)$/i); if (m) { what = m[2].trim(); return; }
  });
  const L = ['SIM ki dikkat' + (what ? ': ' + what : '') + '', ''];
  L.push('1. Phone restart karo - aadhi dikkat isi se theek ho jati hai.');
  L.push('2. Airplane mode 10 second on, phir off karo.');
  L.push('3. SIM nikaal kar saaf karo (rubber se contact saaf), phir theek se lagao. Dusre slot me bhi try karo.');
  L.push('4. Doosre phone me SIM daal kar dekho:');
  L.push('   - Wahan chali -> tumhara phone ka problem hai.');
  L.push('   - Wahan bhi nahi chali -> SIM ya network ka problem hai.');
  L.push('5. Network settings reset karo (Settings > System > Reset > Reset network settings). Isse WiFi password dobara daalna padega.');
  L.push('6. SIM purani hai (5 saal se zyada) to nayi SIM lo - 4G/5G ke liye purani SIM dikkat karti hai.');
  L.push('7. Recharge/plan check karo - plan khatam hone par bhi data aur call band ho jate hain.');
  L.push('');
  L.push('SIM kho gayi ya kharab ho gayi:');
  L.push('  - Operator ki dukaan par jao, apne naam par SIM (KYC) hai to nayi SIM milti hai.');
  L.push('  - Aadhaar, purani SIM ka number, aur 2 photo saath le jao.');
  L.push('  - Naya number lene se pehle purana band karwao - warna do number chalu reh jate hain.');
  L.push('');
  L.push('Dhyan: kisi ke kehne par SIM kisi ko na do (SIM ke naam par fraud hota hai), aur KYC ke liye OTP kisi ko na batao.');
  return L.join('\n');
});
auto('fan-not-working', 'Pankha nahi chal raha', 'Fan band hai - ghar par kya check karo, kab mistri bulao.', v => {
  let what = 'band';
  lines(v).forEach(l => {
    let m = l.match(/^(kya|taklif|problem)\s*\|?\s*(.+)$/i); if (m) { what = m[2].toLowerCase(); return; }
  });
  const L = ['Pankha: ' + what, ''];
  L.push('Pehle yeh (bina kuch khole):');
  L.push('  1. Main switch aur MCB dekho - kis kamre ka switch off hai?');
  L.push('  2. Regulator (speed knob) ghumao - kabhi regulator hi kharab hota hai, fan theek.');
  L.push('  3. Doosre kamre ke socket me plug karo (extension board hatao).');
  L.push('  4. Kapda aur dhool blade se saaf karo - bahut dhool se fan garam ho kar band ho jata hai.');
  L.push('');
  L.push('Kya dikh raha hai:');
  L.push('  - Bilkul nahi ghumta, awaaz bhi nahi: bijli ya capacitor ka problem.');
  L.push('  - Hum karta hai par ghumta nahi: capacitor sabse aam wajah (sasta, 100-200 rupaye).');
  L.push('  - Dheere ghumta hai aur garam hota hai: bearing ya winding. Fan ko turant band karo, jal sakta hai.');
  L.push('  - Chaunk (shock) lagta hai: turant switch band karo aur mistri bulao - earthing ka problem hai, khatarnak.');
  L.push('');
  L.push('Kab mistri bulao:');
  L.push('  - Capacitor khud badalna ho to main switch band karo, plug nikaalo, aur 5 minute ruk jao (capacitor me charge rehta hai).');
  L.push('  - Winding, bearing ya chaunk wali dikkat me khud mat kholo.');
  L.push('  - Repair ka kharcha naye fan ke aadhe se zyada bole to naya lena behtar (5 saal purana fan ho to khaas kar).');
  L.push('');
  L.push('Bachav: saal me ek baar blade aur motor ke paas ki dhool saaf, regulator 3 se upar lambe waqt na chalao, aur fan ko hilte hue chaunk lage to turant band karo.');
  return L.join('\n');
});
auto('fridge-not-cooling', 'Fridge thanda nahi', 'Fridge me thand nahi aa rahi - ghar par kya check karo.', v => {
  let what = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kya|taklif|problem)\s*\|?\s*(.+)$/i); if (m) { what = m[2].trim(); return; }
  });
  const L = ['Fridge: thand nahi' + (what ? ' | ' + what : ''), ''];
  L.push('Pehle yeh check karo (kai baar yahi wajah hoti hai):');
  L.push('  1. Fridge ka temperature knob (1-7) dekho - galti se 1 par na ho. Normal 3-4.');
  L.push('  2. Peeche ki coil (fridge ke peeche ya neeche) par dhool ki moti parat - saal me ek baar saaf karo, thand 30% badh jati hai.');
  L.push('  3. Fridge ke aas-paas 10 cm khaali chhodo - hawa nikalne ki jagah.');
  L.push('  4. Darwaza ka rubber seal check karo: ek kaagaz beech me rakho, band karo, kheencho - aasaani se nikal jaye to seal kharab hai.');
  L.push('  5. Andar zyada saman thosa hua ho to hawa nahi chalti - thoda khaali chhodo.');
  L.push('  6. Garam khana seedha mat rakho, pehle thanda karo.');
  L.push('  7. Barish me bijli jaati rehti hai - 2-3 baar cut ke baad fridge ka thermostat atak jata hai: plug nikaal kar 10 minute baad lagao.');
  L.push('');
  L.push('Fridge chalu hai par thand nahi (compressor chal raha hai):');
  L.push('  - Freezer me barf jami hai to defrost karo (gas nahi, barf ki wajah se thand nahi aati).');
  L.push('  - Peeche ki taraf barf jami ho to 24 ghante band rakh kar pighlao.');
  L.push('');
  L.push('Compressor bilkul nahi chal raha (awaaz nahi):');
  L.push('  - Doosre socket me try karo, stabilizer hatao.');
  L.push('  - Phir bhi nahi to mistri - gas, relay ya compressor ka kaam hai, ghar par nahi hota.');
  L.push('');
  L.push('Dhyan: fridge ko leta kar na chalao, aur gas bharwate waqt purana gas nikalne ka proof maango. Khane ki cheez 4 ghante se zyada garam fridge me na rakho.');
  return L.join('\n');
});
auto('inverter-battery-care', 'Inverter ki dekhbhal', 'Inverter aur battery ki umar badhane ke liye mahine ka kaam.', v => {
  let months = 0, water = 'nahi';
  lines(v).forEach(l => {
    let m = l.match(/^(mahine|months|purani)\s*\|?\s*(\d+)/i); if (m) { months = Number(m[2]); return; }
    m = m || l.match(/^(paani|water|distil)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { water = m[2].toLowerCase(); return; }
  });
  const L = ['Inverter/battery' + (months ? ': ' + months + ' mahine purani' : '') + ' | paani check: ' + water, ''];
  L.push('Har mahine:');
  L.push('  1. Battery ke upar ka paani level dekho - plate paani me doobi honi chahiye.');
  L.push('  2. Paani kam ho to sirf DISTILLED paani daalo (nal ka paani nahi), plate se 1 cm upar tak.');
  L.push('  3. Terminal (sirre) par safed/jang lag raha ho to garam paani me soda/sabun se saaf karo, phir sookha kar ke vaseline lagao.');
  L.push('  4. Terminal screw theek se kasa hua ho - dheela screw garam hota hai aur battery kharab karta hai.');
  L.push('  5. Inverter ke aas-paas hawa aane do, upar kapda na rakho.');
  L.push('');
  L.push('Har 3 mahine:');
  L.push('  - Battery ko poora discharge karke (light chala kar) phir poora charge karo. Isse battery ki yaad (memory) theek rehti hai.');
  L.push('  - Backup ka waqt likho - pehle 4 ghante tha, ab 2 ghante hai to battery kamzor ho rahi hai.');
  L.push('');
  L.push('Bachav:');
  L.push('  - Inverter ko namī wali jagah par na rakho, aur bachchon ki pahunch se door.');
  L.push('  - Battery ke paas match, aag ya chingari nahi - gas banti hai.');
  L.push('  - Battery ghuma kar (upside down) na rakho.');
  L.push('  - Tez garmi me battery jaldi kharab hoti hai - chhaon wali jagah chuno.');
  if (months && months >= 36) L.push('');
  if (months && months >= 36) L.push('Battery ' + months + ' mahine purani hai - aam taur par 3-4 saal chalti hai. Backup pehle se aadha ho gaya ho to badalne ka waqt hai.');
  L.push('Nayi battery lete waqt purani ka wazan aur ampere check karwao, aur bill/warranty card rakho (18-24 mahine ki warranty aam hai).');
  return L.join('\n');
});
auto('pump-not-starting', 'Motor nahi chal raha', 'Paani ka motor/pump band hai - kya check karo, kab mistri.', v => {
  let what = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kya|taklif|problem)\s*\|?\s*(.+)$/i); if (m) { what = m[2].trim(); return; }
  });
  const L = ['Motor/pump' + (what ? ': ' + what : '') + '', ''];
  L.push('Pehle (bina kuch khole):');
  L.push('  1. Main switch aur MCB dekho - motor ka switch trip to nahi hua?');
  L.push('  2. Starter ka button daba kar dekho - "hum" awaaz aati hai par ghumta nahi? (capacitor)');
  L.push('  3. Voltage check karo - low voltage par motor garam ho kar trip karta hai (shaam ke waqt aam).');
  L.push('  4. Suction pipe me hawa bhari ho to motor chal kar paani nahi deta - priming karo (paani bharke chalao).');
  L.push('  5. Foot valve (neeche wala valve) kharab ho to paani wapas girta hai - har baar priming karni padti hai.');
  L.push('');
  L.push('KHATRA - turant switch band karo agar:');
  L.push('  - Motor se dhuaan ya jalan ki boo aaye');
  L.push('  - Chaunk (shock) lage ya taar garam ho');
  L.push('  - Motor garam ho kar bhaari awaaz kare');
  L.push('  - Paani ke saath bijli ka taar geela ho');
  L.push('');
  L.push('Kab mistri bulao:');
  L.push('  - Winding, bearing, capacitor badalna pade (khud mat kholo, bijli khatarnak hai).');
  L.push('  - Submersible pump ho to nikalna hi mistri ka kaam hai.');
  L.push('  - Motor bar-bar trip kare to dobara start mat karo - winding jal jayegi.');
  L.push('');
  L.push('Bachav:');
  L.push('  - Motor ke liye alag MCB aur earthing zaroori hai.');
  L.push('  - Sukha (bina paani) motor kabhi na chalao - 30 second me jal jata hai.');
  L.push('  - Barish me motor ka connection dhak kar rakho.');
  L.push('  - Saal me ek baar servicing: bearing me tel, terminal saaf, foot valve check.');
  return L.join('\n');
});
auto('school-transfer-certificate', 'TC lena hai', 'School se Transfer Certificate (TC) lene ka process aur kya rakho.', v => {
  let from = '', to = '';
  lines(v).forEach(l => {
    let m = l.match(/^(se|from|purana)\s*\|?\s*(.+)$/i); if (m) { from = m[2].trim(); return; }
    m = m || l.match(/^(naya|to|naye)\s*\|?\s*(.+)$/i); if (m) { to = m[2].trim(); return; }
  });
  const L = ['TC' + (from ? ': ' + from : '') + (to ? ' -> ' + to : ''), ''];
  L.push('Pehle yeh clear karo:');
  L.push('  1. Fees ka koi baaki nahi hona chahiye - TC tabhi milta hai.');
  L.push('  2. Library ki kitab, ID card aur school ka saman wapas karo.');
  L.push('');
  L.push('Application (likhit, school office me do aur receipt/copy lo):');
  L.push('  "Pranam, main ____ (class ____, roll no ____) ka student hoon. Mere pita/mata ____ ke saath parivar shift ho raha hai, isliye mujhe ' + (to || 'doosre school') + ' me admission lena hai. Kripya mera Transfer Certificate aur marksheet jari karein. Dhanyavaad. Tareekh ____"');
  L.push('');
  L.push('Saath me yeh rakho:');
  L.push('  - Parent ka Aadhaar copy aur ek photo.');
  L.push('  - Purani marksheet/report card ki copy.');
  L.push('  - Fees receipt ki copy (baaki nahi hai iska proof).');
  L.push('  - Naye school ka admission letter (ho to TC jaldi milta hai).');
  L.push('');
  L.push('TC milne par turant check karo:');
  L.push('  - Naam, pita ka naam, jati (category), date of birth - Aadhaar se milta hai?');
  L.push('  - Class, roll number, admission date aur leaving date.');
  L.push('  - "Character" aur "conduct" ki line.');
  L.push('  - School ka stamp aur principal ka signature.');
  L.push('  - Galti ho to wahin theek karwao - baad me school wale "ab nahi ho sakta" kehte hain.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - TC ki 2-3 photocopy karo aur scan phone me rakho - school wale original le lete hain.');
  L.push('  - Naye school me admission ke waqt original TC aur marksheet dono maangte hain.');
  L.push('  - Kuch schools TC ke naam par donation/fees maangte hain - jo receipt me nahi hai wo na do, aur receipt lo.');
  return L.join('\n');
});
auto('birth-certificate-steps', 'Janm praman patra', 'Birth certificate banwana ya theek karwana - kya chahiye aur kahan.', v => {
  let years = 0, place = '';
  lines(v).forEach(l => {
    let m = l.match(/^(saal|years|umar)\s*\|?\s*(\d+)/i); if (m) { years = Number(m[2]); return; }
    m = m || l.match(/^(jagah|place|gaon|hospital)\s*\|?\s*(.+)$/i); if (m) { place = m[2].trim(); return; }
  });
  const L = ['Birth certificate' + (years ? ' | ' + years + ' saal purana case' : '') + (place ? ' | jagah: ' + place : ''), ''];
  L.push('Naya janm (21 din ke andar):');
  L.push('  1. Hospital se discharge slip aur birth report lo.');
  L.push('  2. Nagar palika / gram panchayat ke office me form bharo (21 din ke andar free hota hai).');
  L.push('  3. Saath: hospital slip, mata-pita ka Aadhaar, marriage certificate (ho to), address proof.');
  L.push('  4. 21 din baad late fee lagti hai, aur 1 saal baad affidavit aur zyada kagaz lagte hain.');
  L.push('');
  L.push('Purana case (1 saal se zyada) - zyada kagaz lagte hain:');
  L.push('  - Hospital ka record ya chikitsak ka praman patra.');
  L.push('  - Gaon me janm hua ho to panchayat ka record, ya padosi/rishtedaar ka affidavit (2 gawah).');
  L.push('  - School ka record (pehli baar admission ki tareekh aur DOB).');
  L.push('  - Mata-pita ka Aadhaar, ration card, aur DOB proof.');
  L.push('  - Affidavit notary se, aur late fee.');
  L.push('  - Registrar ke paas jaanch ke baad certificate jari hota hai (kai jagah 15-30 din).');
  L.push('');
  L.push('Naam ya DOB galat ho to (correction):');
  L.push('  - Correction form + proof (school record, Aadhaar, hospital record) - sab me ek hi DOB hona chahiye.');
  L.push('  - Pehle Aadhaar me DOB theek karwao, phir birth certificate - warna dono me farq reh jata hai.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Ek hi naam spelling har kagaz me rakho (school, Aadhaar, birth certificate) - baad me har jagah correction karana padta hai.');
  L.push('  - Original certificate ko laminate mat karo agar aage correction karana ho.');
  L.push('  - 2-3 photocopy aur ek scan phone me rakho.');
  L.push('  - Fees ka receipt lo; dalali karne wale se bachke raho - form khud bharna aasan hai.');
  return L.join('\n');
});
auto('land-record-copy-steps', 'Zameen ka kaghaz', 'Khatauni/khasra ki nakal nikalne ka tareeka aur usme kya dekhna hai.', v => {
  let what = '', district = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kaghaz|what|kya)\s*\|?\s*(.+)$/i); if (m) { what = m[2].trim(); return; }
    m = m || l.match(/^(zila|district|jila)\s*\|?\s*(.+)$/i); if (m) { district = m[2].trim(); return; }
  });
  const L = ['Zameen ke kaghaz' + (what ? ': ' + what : '') + (district ? ' | zila: ' + district : ''), ''];
  L.push('Kaunse kaghaz kaam ke hain:');
  L.push('  - Khatauni (Record of Rights): kis ke naam zameen hai, kitni aur kaisi (sinchit/asinchit).');
  L.push('  - Khasra: plot ka number aur rakba.');
  L.push('  - Naksha (shajra): plot kahan hai, seema kahan hai.');
  L.push('  - Fard: upar wale ka ek page ka summary - sabse zyada kaam aata hai.');
  L.push('');
  L.push('Nakal kaise nikale:');
  L.push('  1. Rajya ke Bhulekh/land record portal par online (UP me upbhulekh, Bihar me bhulekh, aadi). Gaon/zila/tehsil chuno.');
  L.push('  2. Khatauni khojne ke liye khata number ya khasra number chahiye - purani nakal ya ghar ke kagaz me milta hai.');
  L.push('  3. Online fard download karke print karo - usme QR/digital signature hota hai.');
  L.push('  4. Online na mile to Tehsil/Registrar office ke counter se - application do, fees bharo, receipt lo.');
  L.push('  5. Lehran (mutation) ki copy alag hoti hai - zameen kharidne/bechne par yeh dekhna zaroori hai.');
  L.push('');
  L.push('Nakal me kya check karo:');
  L.push('  - Naam ki spelling aur pita ka naam sahi hai?');
  L.push('  - Rakba (area) wahi hai jo baat hui thi?');
  L.push('  - Zameen par koi bank ka charge, court ka order ya "namaish" to nahi likhi?');
  L.push('  - Khasra number se naksha milao - seema (boundary) sahi jagah hai?');
  L.push('  - Mutation (dakhil kharij) ho chuki hai? Naam purane maalik ka ho to khareedna khatre se khaali nahi.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Zameen kharidne se pehle 30 saal ka record aur 7/12 jaisi nakal dekho, aur doosre waris (bhai-behen) ka koi dawa nahi hai yeh confirm karo.');
  L.push('  - Sirf zubani ya kaagaz ke photo par bharosa na karo - original record office se milao.');
  L.push('  - Registration ke baad mutation turant karwao, warna record purane naam par reh jata hai.');
  return L.join('\n');
});
auto('sewer-blockage-steps', 'Naali band hai', 'Naali ya drain band ho jaye to ghar par kya karo, kab mistri.', v => {
  let where = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kahan|jagah)\s*\|?\s*(.+)$/i); if (m) { where = m[2].trim(); return; }
  });
  const L = ['Naali band' + (where ? ' - ' + where : ''), ''];
  L.push('Pehle yeh (paani dalna band karo):');
  L.push('  1. Nal band karo, aur paani ka istemaal kam karo - warna ghar me bhar jayega.');
  L.push('  2. Naali ke upar wala jali (trap) kholo, baal, sabun aur kachra haath se nikaalo.');
  L.push('  3. Garam paani me soda aur thoda sabun ghol kar dheere se dalo (15 minute ruko).');
  L.push('  4. Plunger (ya mug ka rubber) se 5-6 baar zor se dabao - chhota blockage isi se khulta hai.');
  L.push('  5. Na khule to spring/taar (drain snake) se dheere se ghumao - zor mat lagao, pipe phat jati hai.');
  L.push('');
  L.push('BILKUL MAT KARO:');
  L.push('  - Acid (tezaab) dalna - pipe aur hath jal sakte hain, aur gas banti hai. Sabse aam galti.');
  L.push('  - Naali me tel, ghee, baal, sanitary pad, plastic dalna.');
  L.push('  - Baahar ki line (manhole) khud kholna - gas aur infection ka khatra.');
  L.push('');
  L.push('Mistri kab:');
  L.push('  - Paani ulta upar aa raha ho (overflow), ya padosi ki line se aa raha ho.');
  L.push('  - Badboo tez ho aur safai ke baad bhi wapas aaye.');
  L.push('  - Do baar plunger se bhi na khule.');
  L.push('');
  L.push('Baad me (yahi asli bachav):');
  L.push('  - Naali ke munh par jali lagao - baal aur kachra rukta hai.');
  L.push('  - Hafte me ek baar garam paani dalo.');
  L.push('  - Rasoi ki naali me tel na dalo - thanda hokar jam jata hai.');
  L.push('  - Chhat ka paani naali me na bhejo, alag se pipe rakho.');
  L.push('Naali ki safai saal me ek baar (barish se pehle) karwa lo - tab sasta padta hai.');
  return L.join('\n');
});
