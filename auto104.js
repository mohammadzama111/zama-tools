/* Zama OS - batch 104: new unique rows #961-#970 (rasoi, ghar aur school) */
auto('kitchen-fire-steps', 'Rasoi me aag', 'Tel ki aag ya chulha se aag - turant kya karna hai, kya bilkul nahi.', v => {
  let what = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kya|kaise|aag)\s*\|?\s*(.+)$/i); if (m) { what = m[2].trim(); return; }
  });
  const L = ['Rasoi me aag' + (what ? ': ' + what : '') + ' - TURANT:', ''];
  L.push('1. Gas ka knob aur regulator band karo (agar haath pahunch me ho).');
  L.push('2. KADAHI/KARAHI par DHAPPAN (plate, thali, dhakkan) rakho - hawa band hone se aag bujh jati hai.');
  L.push('3. Bijli ka main switch band karo.');
  L.push('4. Aag na bujhe to ghar se bahar niklo, darwaza band karo, 101 par call karo.');
  L.push('');
  L.push('TEL KI AAG ME BILKUL MAT KARO:');
  L.push('  - PAANI DAALNA - tel ki aag paani par aur bhadakti hai, aur jalata hua tel chhitak kar shareer par girta hai.');
  L.push('  - Geela kapda dalna - bhaap se aag phailti hai.');
  L.push('  - Kadahi ko bahar uthana - jalata tel haath par gir jata hai.');
  L.push('');
  L.push('Agar aag kapde ya parde par lagi ho:');
  L.push('  - Bande ko zameen par leta do aur kambal/chadar se dhak do (roll karo).');
  L.push('  - Bhaagne mat do - hawa se aag badhti hai.');
  L.push('  - Jalne par 20 minute thanda paani (burn tool dekho), phir hospital.');
  L.push('');
  L.push('Bachav:');
  L.push('  - Kadahi me tel garam karte waqt paas se na jao, dhakkan paas rakho.');
  L.push('  - Geela haath aur geele kapde se bartan na pakdo.');
  L.push('  - Chulha jalati hal hi me na chhodo; bachche aur parde door.');
  L.push('  - Gas pipe par 2 saal me badlo, regulator ke paas sabun se leak check karo.');
  L.push('  - Ghar me ek chhota fire extinguisher ya balti ret rakhna bura nahi.');
  return L.join('\n');
});
auto('water-tank-overflow', 'Tanki overflow', 'Tanki upar se beh rahi hai - paani aur bijli dono bachao.', v => {
  let litres = 0, motor = '';
  lines(v).forEach(l => {
    let m = l.match(/^(tanki|litre|size)\s*\|?\s*(\d+)/i); if (m) { litres = Number(m[2]); return; }
    m = m || l.match(/^(motor|pump|auto)\s*\|?\s*(.+)$/i); if (m) { motor = m[2].trim(); return; }
  });
  const L = ['Tanki overflow' + (litres ? ' | ' + litres + ' litre' : '') + (motor ? ' | motor: ' + motor : ''), ''];
  L.push('Turant:');
  L.push('  1. Motor band karo, aur 5 minute baad dobara dekh lo ki band hai.');
  L.push('  2. Overflow pipe (upar wali nal) dekh kar pata chalta hai ki tanki bhar gayi hai.');
  L.push('  3. Ghar ke nal band karo taaki paani bache.');
  L.push('');
  L.push('Pakka ilaaj (is order me):');
  L.push('  1. Float valve (ball cock) lagwao - tanki bharne par khud band kar deta hai. Sabse sasta aur pakka.');
  L.push('  2. Motor par auto-cut (water level controller) - 800-1500 rupaye, bijli bhi bachti hai.');
  L.push('  3. Motor ka timer - roz ek hi waqt par chale, bhoolne par bhi band ho.');
  L.push('  4. Overflow pipe ko aise mod do ki paani dikhe - andar chhup kar behta paani kisi ko pata nahi chalta.');
  L.push('');
  L.push('Kitna paani jata hai (andaaza):');
  L.push('  - Motor 1 ghanta chale to 1000-3000 litre tak bhar sakta hai. Overflow me yeh poora bekar.');
  L.push('  - Mahine me 2-3 baar bhoolne se 5,000-10,000 litre paani barbaad - aur bijli ka bill bhi badhta hai.');
  L.push('  - Motor sukha chale to jal jata hai - auto-cut se yeh khatra bhi rukta hai.');
  L.push('');
  L.push('Ghar walon ke liye: motor chalane ka ek hi banda tay karo, ya auto-cut lagwao. "Kisi ne band kar diya hoga" par bharosa mat karo.');
  return L.join('\n');
});
auto('cycle-maintenance', 'Cycle ki dekhbhal', 'Cycle theek rahe - hafte aur mahine ka kaam aur kya check karna hai.', v => {
  let km = 0, issue = '';
  lines(v).forEach(l => {
    let m = l.match(/^(km|doori|roz)\s*\|?\s*(\d+)/i); if (m) { km = Number(m[2]); return; }
    m = m || l.match(/^(taklif|problem|kya)\s*\|?\s*(.+)$/i); if (m) { issue = m[2].trim(); return; }
  });
  const L = ['Cycle' + (km ? ' | roz ' + km + ' km' : '') + (issue ? ' | dikkat: ' + issue : ''), ''];
  L.push('Har hafte (5 minute):');
  L.push('  1. Tyre me hawa - ungli se dabao, bilkul naram ho to pump karo. Kam hawa me chalane se tyre aur rim kharab hote hain.');
  L.push('  2. Chain par tel (2-3 boond saaf tel, khane wala tel nahi) aur kapde se extra ponchho.');
  L.push('  3. Brake check: cycle aage dhakel kar brake dabao - pahiya rukna chahiye, aur brake shoe rim par lag rahi ho.');
  L.push('  4. Nut-bolt kasa hua ho - pahiya, handle, seat.');
  L.push('');
  L.push('Har mahine:');
  L.push('  - Tyre ka pressure cycle ki side par likha hota hai, utna hi rakho.');
  L.push('  - Chain ko saaf karke dobara tel - zang lage chain pedal mushkil karti hai.');
  L.push('  - Spoke (tilli) dheeli ho to kasa lo, warna rim tedha hoga.');
  L.push('  - Brake wire aur gear cable par tel ki 2 boond.');
  L.push('');
  L.push('Saal me ek baar:');
  L.push('  - Bearing (pahiya aur handle) me grease.');
  L.push('  - Purane tyre/brake shoe badalna.');
  L.push('  - Poore cycle ki safai aur zang hatao, phir paint/wax.');
  L.push('');
  if (km && km > 10) L.push('Roz ' + km + ' km chala rahe ho - mahine me ek baar servicing zaroori hai, warna chain aur bearing jaldi ghiste hain.');
  L.push('');
  L.push('Bachav: cycle dhoop aur barish me khuli na chhodo (zang sabse bada dushman), aur raat me light/reflector lagao - accident se bachne ke liye.');
  return L.join('\n');
});
auto('shoe-care-steps', 'Joota-chappal sambhalo', 'Joota, chappal aur school shoe ko saal bhar chalane ke tareeke.', v => {
  let kind = '', issue = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kism|type|joota)\s*\|?\s*(.+)$/i); if (m) { kind = m[2].trim(); return; }
    m = m || l.match(/^(taklif|problem|kya)\s*\|?\s*(.+)$/i); if (m) { issue = m[2].trim(); return; }
  });
  const L = ['Joota-chappal' + (kind ? ': ' + kind : '') + (issue ? ' | dikkat: ' + issue : ''), ''];
  L.push('Roz:');
  L.push('  1. Utarne ke baad joote ka dhool brush ya kapde se saaf karo (raat bhar dhool rehne se leather sukh jata hai).');
  L.push('  2. Geela joota akhbaar bhar kar chhaon me sookho - dhoop me nahi (leather phatta hai).');
  L.push('  3. Do jodi baari-baari pehno - ek jodi roz pehnne se 3 mahine me kharab hoti hai, do jodi se saal chal jati hai.');
  L.push('  4. Ghar ke andar alag chappal - bahar ka joota andar na pehno (farsh aur joota dono bachte hain).');
  L.push('');
  L.push('Mahine me ek baar:');
  L.push('  - Leather/school shoe par polish - patli parat, aur 10 minute baad kapde se chamkao.');
  L.push('  - Chappal ke sole aur stitch check karo - dheeli silai turant silwa lo (baad me poora sole ukhad jata hai).');
  L.push('  - Badboo: akhbaar ya baking soda raat bhar andar rakho, phir jhaad do.');
  L.push('  - Sports shoe ko dhona ho to sirf haath se, halke sabun se, aur chhaon me sookho (machine me sole bigadta hai).');
  L.push('');
  L.push('Marammat:');
  L.push('  - Sole ukhad raha ho to cobler se 30-50 rupaye me chipak jata hai - naya joota 800 ka hai.');
  L.push('  - Heel ghis gaya to rubber ka naya cap lagwao (chhota kharcha, joota naya jaisa).');
  L.push('  - Chain/patti toot jaye to mochi hi theek karta hai, glue se nahi tikta.');
  L.push('');
  L.push('Bachav: joota utarte waqt lace kholo (lace kheenchna heel todta hai), aur gile joote ko heater ya sigri ke paas na rakho.');
  return L.join('\n');
});
auto('heater-safety-steps', 'Sardi me heater', 'Angithi, heater ya blower - garmi ke saath khatra aur bachav.', v => {
  let kind = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kism|type|kya)\s*\|?\s*(.+)$/i); if (m) { kind = m[2].trim(); return; }
  });
  const L = ['Sardi me garmi' + (kind ? ' - ' + kind : '') + ':', ''];
  L.push('SABSE BADA KHATRA - angithi/coal:');
  L.push('  - Band kamre me koyla jalta hai to zeherli gas (carbon monoxide) banti hai - boo nahi aati, neend me jaan ja sakti hai.');
  L.push('  - Angithi kamre me bilkul na jalao. Agar jalana hi ho to khidki-darwaza khula rakho aur sone se pehle bahar nikaal do.');
  L.push('  - Sar dard, chakkar, ulti ya sust ho jana iske lakshan hain - turant khuli hawa me jao, 108 bulao.');
  L.push('');
  L.push('Bijli ka heater/blower:');
  L.push('  - Original plug aur socket, extension board par bhaari heater na chalao (taar garam ho kar aag lagti hai).');
  L.push('  - Parde, chadar aur bachchon se 1 metre door.');
  L.push('  - Sote waqt band karo - raat bhar chalta heater aag ka sabse aam karan hai.');
  L.push('  - Kapde sookhne ke liye heater par nahi rakho.');
  L.push('  - Purana heater ho to taar aur plug check karo, kate taar par tape nahi.');
  L.push('');
  L.push('Garmi bina khatre ke:');
  L.push('  - Kapde ki parat (sweater + shawl) - sabse sasta aur safe.');
  L.push('  - Raat me garam paani ki bottle kapde me lapet kar - bachche ke paas nahi (jal jayega).');
  L.push('  - Din me khidki khol kar dhoop aur hawa andar aane do.');
  L.push('  - Garam khana, soup, aur pair dhak kar sona.');
  L.push('');
  L.push('Bachche aur buzurg: heater ke paas unhe akele na chhodo, aur angithi wale kamre me sone ki aadat turant band karo. Yeh ek hi niyam jaan bacha sakta hai.');
  return L.join('\n');
});
auto('tuition-class-check', 'Tuition lene se pehle', 'Tuition lene se pehle kya dekhna chahiye - paisa aur waqt bachao.', v => {
  let fee = 0, subject = '', km = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(fees|fee|paisa)\s*\|?\s*(\d+)/i); if (m) { fee = Number(m[2]); return; }
    m = m || l.match(/^(subject|vishay)\s*\|?\s*(.+)$/i); if (m) { subject = m[2].trim(); return; }
    m = m || l.match(/^(km|doori)\s*\|?\s*(\d+)/i); if (m) { km = Number(m[2]); return; }
  });
  const L = ['Tuition' + (subject ? ': ' + subject : '') + (fee ? ' | fees: ' + fee + '/mahina' : '') + (km ? ' | ' + km + ' km' : ''), ''];
  L.push('Pehle yeh socho (tuition se pehle khud try karo):');
  L.push('  1. Kya main ghar par roz 1 ghanta khud padh raha hoon? Tuition uski jagah nahi leta.');
  L.push('  2. School ke teacher se class ke baad 5 minute poochh lo - muft hai.');
  L.push('  3. Dost mil kar ek subject har ek padhaye - muft aur behtar samajh aata hai.');
  L.push('');
  L.push('Tuition chunne ke liye check karo:');
  L.push('  - Padhane wala khud us subject me aage hai? (marksheet ya test le lo - 2 din free demo).');
  L.push('  - Batch me kitne bachche? 20 se zyada ho to koi dhyan nahi deta.');
  L.push('  - Padhane ka tareeka: sirf notes likhwata hai ya samjhata bhi hai?');
  L.push('  - Har hafte test hota hai? Result ghar walon ko batate hain?');
  L.push('  - Padhne ki jagah, roshni aur shaant mahol hai?');
  L.push('  - Fees mahine ke shuru me ya baad me, aur chhutti me fees kam hoti hai? - likhit me lo.');
  if (km) L.push('  - ' + km + ' km door hai: roz ' + (km * 2) + ' km safar, iska waqt aur kiraya bhi jodo. Paas wala behtar.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - "100% guarantee" ya "paper aa jayega" bolne wale se door raho.');
  L.push('  - Advance me 3 mahine ki fees na do - mahine-mahine do, aur receipt lo.');
  L.push('  - Tuition roz ho to homework ka waqt bachta hai - timetable me jod kar dekho.');
  L.push('  - 3 hafte me fayda na dikhe to badal do. Fees ka paisa dikhawa nahi, result dekh kar do.');
  return L.join('\n');
});
auto('family-health-record', 'Ghar ka health record', 'Ghar walon ki sehat ka record - kya likhna hai aur kitni der me.', v => {
  const people = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2) people.push({ name: p[0], issue: p[1], meds: p[2] || '' });
  });
  if (!people.length) return 'Aise likho:\nAbbu | BP, sugar | Amlodipine, Metformin\nAmmi | thyroid | Thyronorm\nZama | koi nahi | -';
  const L = ['Ghar ka health record:', ''];
  people.forEach(p => {
    L.push(p.name);
    L.push('  Bimari: ' + (p.issue || '-'));
    L.push('  Dawa: ' + (p.meds || '-'));
    L.push('  Blood group: ______   Allergy: ______');
    L.push('  Doctor: ______  Phone: ______');
    L.push('  Last checkup: ______');
    L.push('');
  });
  L.push('Har mahine likho (ek kaagaz/notebook, fridge par chipka do):');
  L.push('  - BP reading (subah, dawa se pehle) aur pulse.');
  L.push('  - Sugar (khali pet) - jisko sugar hai.');
  L.push('  - Wazan - achanak 2-3 kg ghata to doctor ko batao.');
  L.push('  - Dawa kitne din ki bachi hai (medicine-stock-days tool se nikal lo).');
  L.push('');
  L.push('Kaam ki baat:');
  L.push('  - Doctor ko dikhate waqt yeh record dikhao - dawa badalne me kaam aata hai.');
  L.push('  - Purani patti (prescription) photo kheench kar phone me album banao.');
  L.push('  - Har 6 mahine me ek baar sabki basic jaanch (BP, sugar, wazan).');
  L.push('  - Buzurg ki dawa ek dabbe me, subah-raat ke hisaab se alag - bhoolna sabse aam dikkat hai.');
  L.push('Yeh record kisi ko dikhane ke liye nahi, apne kaam ka hai - isliye saaf aur chhota rakho.');
  return L.join('\n');
});
auto('food-storage-heat', 'Garmi me khana', 'Garmi me khana jaldi kharab hota hai - kya kaise rakhein.', v => {
  let what = '', hours = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(khana|what|kya)\s*\|?\s*(.+)$/i); if (m) { what = m[2].trim(); return; }
    m = m || l.match(/^(ghante|hours|kitni der)\s*\|?\s*(\d+)/i); if (m) { hours = Number(m[2]); return; }
  });
  const L = ['Garmi me khana' + (what ? ': ' + what : '') + (hours ? ' | ' + hours + ' ghante bahar' : ''), ''];
  L.push('Niyam:');
  L.push('  1. Pakaya khana 2 ghante se zyada bahar na rakho (garmi me 1 ghante me hi kharab hone lagta hai).');
  L.push('  2. Thanda karke fridge me rakho - garam bartan fridge me na rakho (baaki khana kharab hota hai).');
  L.push('  3. Doodh, dahi, paneer, kachcha kheera-tamatar - sabse jaldi kharab.');
  L.push('  4. Dhak kar rakho - makkhi sabse bada dushman hai.');
  L.push('');
  L.push('Kya kaise:');
  L.push('  - Roti: sookhi roti kapde me lapet kar dibbe me 1 din. 2 din chahiye to fridge me, phir tawa par garam karo.');
  L.push('  - Chawal/dal: fridge me 1 din tak theek, phir garam karke khao (ek baar garam, dobara nahi).');
  L.push('  - Sabzi: fridge me 2 din. Bacha hua dobara garam karo, thanda na khao.');
  L.push('  - Dahi: fridge me 3-4 din, dhakkan band.');
  L.push('  - Kheera-tamatar-dhaniya: fridge ke sabzi khaane me, dhone ke baad sookha kar ke.');
  L.push('  - Aam: paka hua fridge me 2-3 din, kachcha bahar kapde me.');
  L.push('  - Tel/masala: sookhi jagah, dhoop me nahi.');
  L.push('');
  L.push('Kharab hone ke nishan: khatti boo, jhaag, chikna pan, rang badalna, dabane par paani nikalna. Shak ho to phenk do - ek thali ka khana hospital ka kharcha nahi banta.');
  if (hours && hours > 3) L.push('');
  if (hours && hours > 3) L.push('Khana ' + hours + ' ghante bahar tha - garmi me ise khaane se pehle boo aur swaad dekho, shak ho to phenko.');
  L.push('Bachav: khana thanda karne ke liye balti me thande paani me rakho (dhak kar), aur bina dhak kar pankhe ke neeche na rakho.');
  return L.join('\n');
});
auto('neighbour-complaint-talk', 'Padosi se baat', 'Padosi ki shikayat karni ho to kaise bolein - jhagda na ho.', v => {
  let what = '';
  lines(v).forEach(l => {
    let m = l.match(/^(shikayat|kya|problem)\s*\|?\s*(.+)$/i); if (m) { what = m[2].trim(); return; }
  });
  const L = ['Padosi se baat' + (what ? ': ' + what : '') + '', ''];
  L.push('Pehle khud dekho:');
  L.push('  1. Kya yeh roz hota hai ya ek baar? Ek baar ki baat chhod do.');
  L.push('  2. Kya galti meri taraf se bhi hai? (shor, kachra, paani)');
  L.push('  3. Shaant waqt chuno - subah ya dopahar, raat ko thakne ke baad nahi.');
  L.push('');
  L.push('Kaise bolo (3 line ka formula):');
  L.push('  1. "Aap se ek chhoti baat karni hai, bura mat maaniye." (shuru me narmi)');
  L.push('  2. "Kal raat 11 baje tak awaaz aa rahi thi, mujhe neend nahi aayi." (sirf apni baat, ilzaam nahi)');
  L.push('  3. "Ho sake to 10 baje ke baad awaaz kam kar dijiye, main bhi dhyaan rakhunga." (saath ka wada)');
  L.push('');
  L.push('Kya na karo:');
  L.push('  - "Aap log hamesha..." - hamesha/ kabhi bhi wale shabd jhagda shuru karte hain.');
  L.push('  - Doosre padosiyon ke saamne baat - izzat chali jati hai, baat nahi banti.');
  L.push('  - Shikayat police/mohalla me le jaane ki dhamki se shuru karna.');
  L.push('  - Awaaz badhana - wo bhi awaaz badha dega.');
  L.push('');
  L.push('Agar baat na bane:');
  L.push('  - Ek baar phir likhit me (WhatsApp) narmi se likho - record rah jata hai.');
  L.push('  - Mohalla/mohalla committee ya kisi samajhdar buzurg ko beech me rakho.');
  L.push('  - Shor ya kachre ki shikayat ho to nagar palika me likhit complaint do (unko dekhna hota hai).');
  L.push('  - Kisi se maar-peet ya dhamki mile to police me likhit complaint - apni suraksha pehle.');
  L.push('');
  L.push('Yaad rakho: padosi roz kaam aata hai - bijli, paani, bimaari me. Ek chhoti baat ko bada karne se nuksan apna hi hota hai.');
  return L.join('\n');
});
auto('school-fee-concession-letter', 'Fees kam karwane ki application', 'School me fees kam karne ke liye application ka draft aur kya rakho.', v => {
  let student = '', cls = '', reason = '';
  lines(v).forEach(l => {
    let m = l.match(/^(naam|student)\s*\|?\s*(.+)$/i); if (m) { student = m[2].trim(); return; }
    m = m || l.match(/^(class|kaksha)\s*\|?\s*(.+)$/i); if (m) { cls = m[2].trim(); return; }
    m = m || l.match(/^(wajah|reason|kyun)\s*\|?\s*(.+)$/i); if (m) { reason = m[2].trim(); return; }
  });
  const L = ['Fees kam karwane ki application' + (student ? ' - ' + student : '') + (cls ? ' (' + cls + ')' : ''), ''];
  L.push('Draft (copy karke likho, haath se behtar):');
  L.push('---');
  L.push('Seva me,');
  L.push('Pradhanacharya, ' + (student ? student : '____') + ' ke school');
  L.push('');
  L.push('Vishay: Fees me chhoot dene ke liye prarthana.');
  L.push('');
  L.push('Mahodaya,');
  L.push('Main ' + (student || '____') + ', kaksha ' + (cls || '____') + ' ka chhatra hoon. ' + (reason || 'ghar ki aarthik stithi theek nahi hai') + '. Ghar me aay kam hai aur kharch badh gaya hai, isliye poore fees dena mushkil ho raha hai.');
  L.push('Kripya meri fees me chhoot ya kisht me bharne ki suvidha dein. Main padhai me mann laga kar school ka naam rakhoonga.');
  L.push('');
  L.push('Aapka chhatra,');
  L.push((student || '____') + ' | kaksha ' + (cls || '____') + ' | tareekh ____');
  L.push('---');
  L.push('');
  L.push('Saath me yeh laga kar do (proof ke bina application adhura hai):');
  L.push('  - Aay praman patra ya ration card ki copy.');
  L.push('  - Pita/mata ka Aadhaar copy aur ek photo.');
  L.push('  - Pichhle saal ki marksheet (achhe number ho to isse fayda hota hai).');
  L.push('  - Koi medical ya khaas halat ho to doctor ka parcha / death certificate.');
  L.push('  - Ek copy office me jama karke receipt ya stamp lo.');
  L.push('');
  L.push('Kya karo:');
  L.push('  1. Application principal ko khud do, aur 2-3 din baad mil kar poochho.');
  L.push('  2. Chhoot na mile to kisht (installment) ki baat karo - yeh aam taur par mil jati hai.');
  L.push('  3. Sarkari scholarship/chatravriti ke form bhi poochho - school ko bhejna hota hai.');
  L.push('  4. Har baat likhit me - zubani wada bhool jata hai.');
  L.push('Kabhi fees na dene par bachche ko school se nikalne ki dhamki mile to District Education Officer ko likhit complaint do.');
  return L.join('\n');
});
