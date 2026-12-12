/* Zama OS - batch 95: new unique rows #871-#880 (safety aur paisa) */
auto('snake-bite-steps', 'Saanp kat gaya', 'Saanp katne par kya karna hai aur kya bilkul nahi - turant padho.', v => {
  const L = ['SAANP KAT GAYA - TURANT KARO:', ''];
  L.push('1. Jahan kaata wahan ko hilao mat. Haath-pair neeche latka kar shaant baitho - zeher chalne se rukta hai.');
  L.push('2. Ungli ki angoothi, kangan, chudi, tight kapde - turant utaar do (soojan aati hai).');
  L.push('3. Ghav ko saaf paani se dho lo, upar saaf kapda dhak do.');
  L.push('4. Ambulance 108 bulao ya gaadi se nazdiki sarkari hospital jao - jahan anti-venom ho.');
  L.push('5. Jo waqt kaata wo yaad rakho (ya phone me note karo) - doctor poochhta hai.');
  L.push('6. Ho sake to saanp ko door se dekho (rang, nishan), pakadne ki koshish bilkul mat karo.');
  L.push('');
  L.push('BILKUL MAT KARO:');
  L.push('  - Ghav ko chira mat, munh se zeher chusna bilkul galat hai.');
  L.push('  - Rassi se kaskar bandhna (tourniquet) nahi - ang mar sakta hai.');
  L.push('  - Barf, garam lohe, haldi, jhaad-phook - kuch nahi lagao.');
  L.push('  - Daur-bhaag, sharaab, chai-coffee nahi.');
  L.push('  - "Jhaad-phook wala theek kar dega" soch kar waqt mat barbaad karo. Anti-venom hi ilaaj hai.');
  L.push('');
  L.push('Raste me:'),
  L.push('  - Bande ko leta kar le jao, chalne mat do.');
  L.push('  - Saans band ho jaye to hospital wale ko batao, turant.');
  L.push('  - Kisi ne 2-3 ghante me hospital pahuncha diya to zyadatar log bach jate hain.');
  L.push('');
  L.push('Bachav: raat me torch ke bina bahar na niklo, joote pehno, sofe par soyein - saanp chhupe hue hote hain.');
  return L.join('\n');
});
auto('heat-stroke-steps', 'Loo lag gayi', 'Garmi me behoshi ya hadd se zyada garmi - kya karna hai.', v => {
  const L = ['Loo / heat stroke - turant karo:', ''];
  L.push('Pehchan: bahut garmi, sukh garmi, dard, chakkar, ulti, behoshi, paseena ruk gaya.');
  L.push('');
  L.push('1. Bande ko turant chhaya me ya andar le jao, ped ke neeche ya kamre me.');
  L.push('2. Kapde dheele karo, ho sake to utaar do.');
  L.push('3. Geela kapda ya chadar poore shareer par rakho, pankha chalao, pani ke chheente maro.');
  L.push('4. Hosh me hai to thoda-thoda paani/ORS pilao (ek glass me ek chutki namak-cheeni bhi kaam karta hai).');
  L.push('5. Hosh nahi hai to kuch mat pilao - turant 108 bulao ya hospital le jao.');
  L.push('6. Buzurg, bachche aur mazdoor sabse jaldi girte hain - unhe 10 minute me thanda karna zaroori hai.');
  L.push('');
  L.push('MAT KARO:');
  L.push('  - Barf me nahi dalna, thande paani me dubona nahi (ek dam se thanda karna khatarnak hai).');
  L.push('  - Sharaab, chai, coffee, cold drink nahi.');
  L.push('  - Behosh bande ko zor se hilana nahi.');
  L.push('');
  L.push('Bachav (garmi ke din):');
  L.push('  - Dopahar 12 se 4 baje tak bahar kaam na karo.');
  L.push('  - Din me 3-4 litre paani, ghar par bani chhachh/lemon-namak-cheeni.');
  L.push('  - Sir par kapda, halke rang ke kapde.');
  L.push('  - Bachche aur buzurg ko pyaas ka intezar na karao - khud paani pilao.');
  L.push('Loo lagna ek emergency hai - 30 minute me theek na lage to hospital, ghar par ilaaj ka intezar mat karo.');
  return L.join('\n');
});
auto('burn-first-aid', 'Jal gaya', 'Jalne par pehle 20 minute kya karna hai - aur kya bilkul nahi.', v => {
  const L = ['Jal gaya - turant:', ''];
  L.push('1. Jalne wali jagah par 20 minute tak dheere behta thanda (baraf nahi) paani daalo. Yeh sabse zaroori step hai.');
  L.push('2. Us jagah se angoothi, kangan, chudi, tight kapde hata do - soojan aayegi.');
  L.push('3. Jalne par chipke kapde ko kheencho mat - kaat do aas-paas se.');
  L.push('4. Saaf sookha kapda ya patti se dhak do. Chhala na phodo.');
  L.push('5. Dard ke liye paracetamol - dawa doctor se poochho.');
  L.push('');
  L.push('BILKUL MAT LAGAO: toothpaste, tel, ghee, haldi, ink, barf, cotton, ya koi gharelu malham.');
  L.push('Yeh infection aur nishan dono badhate hain.');
  L.push('');
  L.push('Turant hospital jao agar:');
  L.push('  - Jalan chehre, haath, jodh, ya sharmgah par ho');
  L.push('  - Bahut bada area jal gaya (hatheli se bada)');
  L.push('  - Chhala foot gaya ya safed/kala dikh raha hai');
  L.push('  - Bijli ya keemikal se jala ho');
  L.push('  - Saans me dhuaan gaya ho, khansi ya aawaz badli ho');
  L.push('  - Bachcha ya buzurg ho');
  L.push('');
  L.push('Ghar par bachav: gas par bartan ka handle bahar ki taraf, chhote bachchon ko chulha se door, garam paani ki balti neeche nahi.');
  L.push('Bijli ka taar jala ho to pehle main switch band karo, phir paani.');
  return L.join('\n');
});
auto('electric-shock-steps', 'Bijli ka jhatka', 'Kisi ko bijli lag jaye to pehle kya - bina khud ko khatre me daale.', v => {
  const L = ['Bijli ka jhatka - pehle yeh:', ''];
  L.push('1. SABSE PEHLE main switch / MCB band karo. Hath se bande ko chhuo mat - bijli tumhe bhi lag jayegi.');
  L.push('2. Switch door hai to lakdi, sookhi rassi ya plastic jaisi cheez se taar hatao - sookhi lakdi par khade ho kar.');
  L.push('3. Bande ko taar se door karo, phir dekho ki saans chal rahi hai ya nahi.');
  L.push('4. Saans nahi chal rahi to 108 bulao aur CPR shuru karo (agar seekha hai): seena 5-6 cm dabao, minute me 100-120 baar, beech me rukna nahi.');
  L.push('5. Saans chal rahi hai to leta do, pair thode unche, kambal se dhak do.');
  L.push('6. Jalan ki jagah (hath, pair) saaf kapde se dhak do - jalne ka ilaaj upar wala tool dekho.');
  L.push('7. Hamesha hospital le jao - jhatka andar ke ang (dil, kidney) ko chupke se nuksan karta hai. Bahar se theek dikhna kaafi nahi.');
  L.push('');
  L.push('MAT KARO:');
  L.push('  - Bande ko nange haath se chhuna jab tak switch band na ho.');
  L.push('  - Paani daalna (bijli paani se aur failti hai).');
  L.push('  - Zameen par khade ho kar taar hatao - rubber chappal bhi poori suraksha nahi deti.');
  L.push('  - Jhatka lagne ke baad ghar par rehna - dil ki jaanch karani zaroori hai.');
  L.push('');
  L.push('Ghar me bachav: MCB aur earth zaroor, taar jode tap karke, geela haath switch par nahi, extension board bina load ke, aur bachchon ke liye socket cover.');
  return L.join('\n');
});
auto('upi-fraud-steps', 'UPI se paisa gaya', 'Galat transfer ya fraud - paisa wapas lane ke liye kis ko kab call karna hai.', v => {
  let amount = 0, when = '';
  lines(v).forEach(l => {
    let m = l.match(/^(paisa|amount|rakam)\s*\|?\s*(\d+)/i); if (m) { amount = Number(m[2]); return; }
    m = l.match(/^(kab|when|time)\s*\|?\s*(.+)$/i); if (m) { when = m[2].trim(); return; }
  });
  const L = [(amount ? 'Paisa gaya: ' + amount + ' rupaye' : 'Paisa gaya') + (when ? ' | kab: ' + when : ''), ''];
  L.push('Pehle 1 ghante me (jaldi = paisa wapas milne ka chance zyada):');
  L.push('1. 1930 par call karo (national cyber helpline, 24 ghante chalti hai). Transaction ID aur bank ka naam batao.');
  L.push('2. Online complaint: cybercrime.gov.in - "Report Financial Fraud" chuno, screenshot aur transaction ID lagao.');
  L.push('3. Bank ka helpline call karo aur likhwao ki fraud complaint darj hui. App me "Report fraud / dispute" bhi karo.');
  L.push('4. UPI app (PhonePe/GPay/Paytm) me transaction kholo, "Help" -> "Fraud" -> report karo.');
  L.push('5. Nazdiki thana me likhit complaint (FIR) do - bank baad me maangta hai.');
  L.push('');
  L.push('Yeh kabhi mat karo:');
  L.push('  - Kisi ko OTP, UPI PIN, CVV, ya screen share mat do - bank kabhi nahi maangta.');
  L.push('  - "Paisa wapas kar dunga" bolne wale ko dobara paisa mat bhejo (recovery scam).');
  L.push('  - WhatsApp/Telegram par "cyber agent" se madad ka wada - wo doosra thagi hai.');
  L.push('  - Remote access app (AnyDesk, TeamViewer) install mat karo.');
  L.push('');
  L.push('Ghar par rakho: har transaction ka screenshot, bank ka helpline number, aur 1930 ka number phone me save.');
  L.push('Galat number par paisa chala gaya ho to bank 48 ghante me hold lagane ki koshish karta hai - isliye turant bolo, agle din nahi.');
  return L.join('\n');
});
auto('atm-card-block-steps', 'Card kho gaya', 'ATM/UPI card kho jaye to kis order me kya karna hai.', v => {
  const L = ['Card kho gaya - is order me karo:', ''];
  L.push('1. Card block karo (turant, app se ya helpline se):');
  L.push('   - Bank app me "Card controls" -> "Block card"');
  L.push('   - Ya bank ke customer care par call (number card ke peeche hota hai)');
  L.push('   - Block karne par bhi purane transactions dikhte rehte hain - statement check karo.');
  L.push('2. UPI aur net banking ka password/PIN badal do.');
  L.push('3. Last 10 transactions dekho - koi anjaan entry ho to bank ko likho aur dispute darj karo.');
  L.push('4. Sim bhi saath kho gaya ho to sim block karwao (operator ki app ya dukaan) - warna OTP par card chalta rahega.');
  L.push('5. Nazdiki thana me likhit complaint (FIR/NCR) karo - bank naya card aur dispute ke liye maangta hai.');
  L.push('6. Naya card mangwao (app se "Request new card") - 7-10 din me ghar aa jata hai.');
  L.push('7. Naye card ka PIN bank ki ATM se hi set karo, kisi ko na batao.');
  L.push('');
  L.push('Bachav:');
  L.push('  - PIN kabhi card ke saath na rakho, kisi ko na batao (bank wala bhi nahi poochhta).');
  L.push('  - Online payment ke liye alag limit rakho, ATM limit kam karo.');
  L.push('  - Card ka number, expiry aur CVV kisi ko WhatsApp par na bhejo.');
  L.push('  - Dukaan par card apne saamne swipe karwao.');
  return L.join('\n');
});
auto('elder-care-checklist', 'Buzurg ki dekhbhal', 'Ghar ke buzurg ke liye mahine ka check - kya dekhna hai aur kya ready rakhna hai.', v => {
  let age = 0, issue = '';
  lines(v).forEach(l => {
    let m = l.match(/^(umar|age)\s*\|?\s*(\d+)/i); if (m) { age = Number(m[2]); return; }
    m = l.match(/^(taklif|bimari|issue)\s*\|?\s*(.+)$/i); if (m) { issue = m[2].trim(); return; }
  });
  const L = ['Buzurg' + (age ? ': ' + age + ' saal' : '') + (issue ? ' | taklif: ' + issue : ''), ''];
  L.push('Har mahine yeh check karo:');
  L.push('  1. Dawa ki list update karo - kaunsi dawa, kitni, kab. Purani dawa ki patti hata do.');
  L.push('  2. BP/sugar ka reading likho (ek kaagaz par, tareekh ke saath).');
  L.push('  3. Wazan - achanak ghata to doctor ko dikhao.');
  L.push('  4. Aankh, kaan aur daant - saal me ek baar jaanch.');
  L.push('  5. Paani - buzurg ko pyaas kam lagti hai, din me 6-8 glass yaad se pilao.');
  L.push('');
  L.push('Ghar me girne se bachav (sabse bada khatra):');
  L.push('  - Bathroom me pakadne wala handle aur anti-slip mat.');
  L.push('  - Raat ke liye halki light, taar aur bikhri cheezein raste se hatao.');
  L.push('  - Chappal non-slip, seedhi par railing.');
  L.push('  - Zaroori cheezein (paani, dawa, chashma, phone) haath ke paas rakho - uncha nahi chadhna pade.');
  L.push('');
  L.push('Hamesha ready rakho:');
  L.push('  - Dawa ka ek hafta extra stock aur patti list.');
  L.push('  - Doctor ka number, hospital ka naam, blood group, allergy ki list.');
  L.push('  - Ek card jeb me: naam, pata, ghar ka number, blood group, khaas bimari.');
  L.push('  - Aadhaar, insurance/ayushman card ki copy.');
  L.push('');
  L.push('Baat karne ki baat: roz 10 minute baith kar sunna - akela pan dawa se zyada asar karta hai. Buzurg ko faislon me shaamil rakho.');
  L.push('Koi bhi nayi dawa doctor se poochh kar shuru karo - padosi ka tajurba dawa nahi hota.');
  return L.join('\n');
});
auto('mandi-net-hisaab', 'Mandi ka hisaab', 'Wazan aur rate do - commission, hamali aur kiraya nikal kar haath me kitna aayega.', v => {
  let qtl = 0, rate = 0, comm = 0, hamali = 0, bags = 0, transport = 0, other = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(wazan|quintal|qtl|mann)\s*\|?\s*([\d.]+)/i); if (m) { qtl = Number(m[2]); return; }
    m = l.match(/^(rate|bhav)\s*\|?\s*(\d+)/i); if (m) { rate = Number(m[2]); return; }
    m = l.match(/^(commission|dalali|arhat)\s*\|?\s*([\d.]+)/i); if (m) { comm = Number(m[2]); return; }
    m = l.match(/^(hamali|labour)\s*\|?\s*(\d+)/i); if (m) { hamali = Number(m[2]); return; }
    m = l.match(/^(bora|bags|baste)\s*\|?\s*(\d+)/i); if (m) { bags = Number(m[2]); return; }
    m = l.match(/^(kiraya|transport|truck)\s*\|?\s*(\d+)/i); if (m) { transport = Number(m[2]); return; }
    m = l.match(/^(kharch|other|anye)\s*\|?\s*(\d+)/i); if (m) { other = Number(m[2]); return; }
  });
  if (!qtl || !rate) return 'Aise likho:\nwazan | 12\nrate | 2100\ncommission | 2\nhamali | 200\nbora | 24\nkiraya | 800';
  const gross = qtl * rate;
  const L = ['Wazan: ' + qtl + ' quintal | rate: ' + rate + ' rupaye/quintal', ''];
  L.push('Anaj ki keemat: ' + gross + ' rupaye');
  const c = comm ? Math.round(gross * comm / 100) : 0;
  if (comm) L.push('  Commission ' + comm + '%: -' + c);
  if (hamali) L.push('  Hamali/majdoori: -' + hamali);
  if (bags) L.push('  Bora: -' + bags);
  if (transport) L.push('  Kiraya: -' + transport);
  if (other) L.push('  Anya kharch: -' + other);
  const net = gross - c - hamali - bags - transport - other;
  L.push('');
  L.push('HAATH ME: ' + Math.round(net) + ' rupaye');
  L.push('Har quintal ka asli rate: ' + Math.round(net / qtl) + ' rupaye (market rate ' + rate + ' tha)');
  const cut = gross ? Math.round((gross - net) / gross * 100) : 0;
  L.push('Kharche ne ' + cut + '% kha liya.');
  L.push('');
  L.push('Mandi jaane se pehle:');
  L.push('  - 2-3 dukaan ka rate poochho, sirf ek par bharosa nahi.');
  L.push('  - Wazan apne saamne karwao, parchi par likhwao.');
  L.push('  - Commission aur hamali pehle poochh lo - baad me "kapas" nahi hota.');
  L.push('  - Poori rakam ka receipt lo, aur UPI ho to screenshot rakho.');
  return L.join('\n');
});
auto('salary-slip-check', 'Salary slip check', 'Slip aayi hai - kya kya check karna hai, aur PF-ESI ka hisaab sahi hai ya nahi.', v => {
  let basic = 0, gross = 0, net = 0, pf = 0, esi = 0, other = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(basic|buniyaadi)\s*\|?\s*(\d+)/i); if (m) { basic = Number(m[2]); return; }
    m = l.match(/^(gross|total)\s*\|?\s*(\d+)/i); if (m) { gross = Number(m[2]); return; }
    m = l.match(/^(net|haath)\s*\|?\s*(\d+)/i); if (m) { net = Number(m[2]); return; }
    m = l.match(/^(pf)\s*\|?\s*(\d+)/i); if (m) { pf = Number(m[2]); return; }
    m = l.match(/^(esi)\s*\|?\s*(\d+)/i); if (m) { esi = Number(m[2]); return; }
    m = l.match(/^(other|anya|deduct)\s*\|?\s*(\d+)/i); if (m) { other = Number(m[2]); return; }
  });
  if (!gross && !net) return 'Aise likho:\nbasic | 12000\ngross | 18000\nnet | 16200\npf | 1440\nesi | 135';
  const L = [];
  if (gross) L.push('Gross: ' + gross + ' | Net: ' + net + ' | Deductions: ' + (gross - net));
  else L.push('Net: ' + net);
  L.push('');
  L.push('Check karo:');
  L.push('  1. Naam, UAN/PF number, bank account number - galat ho to turant batao.');
  L.push('  2. Working days aur paid leave - kam dikha kar paisa kata jaata hai.');
  L.push('  3. Overtime ka rate: ghante ka rate = (basic x 12) / (365 x 8), OT me 2 guna.');
  if (basic) L.push('     Tumhara basic ' + basic + ' hai -> ghante ka rate lagbhag ' + Math.round(basic * 12 / 365 / 8) + ' rupaye, OT ' + Math.round(2 * basic * 12 / 365 / 8) + ' rupaye/ghanta.');
  if (basic) {
    const pfExp = Math.round(basic * 0.12);
    L.push('  4. PF: basic ka 12% = ' + pfExp + ' rupaye' + (pf ? ' (slip me ' + pf + ')' : '') + ' - kam kaata ho to poochho.');
    L.push('     PF me company bhi 12% daalti hai - total ' + pfExp * 2 + ' rupaye jama hota hai.');
  } else L.push('  4. PF: basic ka 12% kaata jata hai, company bhi 12% daalti hai.');
  L.push('  5. ESI: gross 21,000 se kam ho to 0.75% kaata jata hai' + (esi ? ' (slip me ' + esi + ')' : '') + '.');
  L.push('  6. Professional tax, canteen, advance - har katauti ki wajah poochho.');
  L.push('  7. Bonus, increment, arrears - jo mila hai wo slip me likha hona chahiye.');
  L.push('');
  L.push('Kya karo:');
  L.push('  - Har mahine ki slip save karo (photo/PDF) - loan, visa aur naye kaam me maangi jaati hai.');
  L.push('  - Gale me katauti samajh na aaye to HR se likhit me poochho, muh se nahi.');
  L.push('  - PF passbook me har mahine jama check karo (EPFO site/app).');
  if (gross && net && (gross - net) > gross * 0.35) L.push('  - Deduction 35% se zyada hai - wajah zaroor poochho, itna aam nahi hota.');
  return L.join('\n');
});
auto('school-fee-installment', 'Fees ki kisht', 'Saal ki fees ko mahine me baant kar bachat ka plan banao.', v => {
  let total = 0, months = 12, saved = 0, other = 0, dueMonth = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(fees|total|saal)\s*\|?\s*(\d+)/i); if (m) { total = Number(m[2]); return; }
    m = l.match(/^(mahine|months)\s*\|?\s*(\d+)/i); if (m) { months = Number(m[2]); return; }
    m = l.match(/^(jama|saved|abhi)\s*\|?\s*(\d+)/i); if (m) { saved = Number(m[2]); return; }
    m = l.match(/^(anya|other|extra)\s*\|?\s*(\d+)/i); if (m) { other = Number(m[2]); return; }
    m = l.match(/^(kisht|installment)\s*\|?\s*(\d+)/i); if (m) { dueMonth = Number(m[2]); return; }
  });
  if (!total) return 'Aise likho:\nfees | 24000\nmahine | 10\njama | 5000\nanya | 3000  (kitab, uniform, bus)';
  const need = total + other - saved;
  const per = Math.ceil(need / Math.max(1, months) / 10) * 10;
  const L = ['Fees: ' + total + (other ? ' + anya kharch ' + other : '') + ' | bacha ' + need + ' rupaye | ' + months + ' mahine', ''];
  L.push('Har mahine bachana hoga: ' + per + ' rupaye');
  L.push('(thoda upar rakha hai taaki mahine ke 10-20 rupaye bach jayein)');
  L.push('');
  L.push('Yeh paisa kahan se:');
  L.push('  1. Mahine ki shuruat me hi alag rakho - "bacha hua" kabhi bachta nahi.');
  L.push('  2. Har hafta chhota hissa (hafta = ' + Math.ceil(per / 4) + ' rupaye) - mahine ke aakhir me bhaari nahi lagta.');
  L.push('  3. Fees wale mahine se pehle ek mahina extra - tab koi tension nahi.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - School ki receipt har baar lo, photo bhi.');
  L.push('  - Late fee ka rule poochh lo - 1 din late par 100 rupaye bhi lag sakta hai.');
  L.push('  - Kisht (installment) ki suvidha hai to likhit me lo, muh par bharosa nahi.');
  L.push('  - Fees ka paisa kabhi karze par nahi - byaaj fees se mehnga pad jata hai.');
  if (dueMonth) L.push('  - ' + dueMonth + ' mahine me fees hai - us mahine extra kharch na rakho.');
  return L.join('\n');
});
