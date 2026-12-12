/* Zama OS - batch 97: new unique rows #891-#900 (sehat, ghar aur school) */
auto('dog-bite-steps', 'Kutte ne kata', 'Kutte ya bandar ne kaata ho to pehle 15 minute kya karna hai.', v => {
  const L = ['Kutte ne kaata - TURANT:', ''];
  L.push('1. Ghav ko 15 minute tak behte paani aur SABUN se dho lo. Yahi sabse zaroori step hai - rabies ka khatra bahut kam ho jata hai.');
  L.push('2. Sabun na ho to saaf paani se hi 15 minute dho lo, phir antiseptic (betadine) lagao.');
  L.push('3. Khoon beh raha ho to saaf kapde se dabao - 10 minute dabaye rakho.');
  L.push('4. Patti lagao, par tight nahi.');
  L.push('5. Turant sarkari hospital jao - anti-rabies vaccine 0, 3, 7, 28 din me lagti hai (doctor ka schedule maano).');
  L.push('6. Doctor se poochho ki immunoglobulin (Ig) lagani hai ya nahi - gehre ghav, munh ya haath par kaata ho to zaroori hota hai.');
  L.push('7. Kutta pata ho to use 10 din tak bandh kar dekhna - pagal ho jaye to doctor ko batao.');
  L.push('');
  L.push('BILKUL MAT KARO:');
  L.push('  - Ghav par mirch, haldi, tel, ya gobar nahi.');
  L.push('  - Tanka (stitch) khud nahi, aur vaccine agle din par nahi - usi din.');
  L.push('  - "Chhota ghav hai" soch kar vaccine na chhodo - rabies ka ilaaj shuru hone ke baad nahi hota.');
  L.push('  - Jhaad-phook me waqt mat barbaad karo.');
  L.push('');
  L.push('Bachav: anjaan kutte ke paas na jao, khaana khate waqt chhedo mat, bachchon ko samjhao. Ghar ke kutte ka vaccine saal me ek baar zaroor.');
  return L.join('\n');
});
auto('loose-motion-steps', 'Dast lag gaye', 'Loose motion me ORS kaise banayein, kya khayein, kab hospital jayein.', v => {
  let age = '', days = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(umar|age)\s*\|?\s*(.+)$/i); if (m) { age = m[2].trim(); return; }
    m = l.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  const L = ['Dast' + (age ? ' - umar ' + age : '') + (days ? ' | ' + days + ' din se' : ''), ''];
  L.push('Sabse pehla kaam - paani:');
  L.push('  1. ORS ka packet 1 litre saaf paani me gholo (aadha packet aadhe litre me).');
  L.push('  2. Har dast ke baad thoda-thoda pilao - ek baar me zyada nahi.');
  L.push('  3. Ghar par ORS na ho: 1 litre paani + 6 chammach cheeni + aadha chammach namak.');
  L.push('  4. Bachche ko har 10 minute me 2-3 chammach - jab tak peshab aata rahe.');
  L.push('');
  L.push('Khana:');
  L.push('  - Chawal ka maand, khichdi, dahi-chawal, kelaa, roti-bhaji (halka).');
  L.push('  - Nimbu paani namak ke saath, nariyal paani.');
  L.push('  - MAT do: doodh (bade log), tel-masala, chai, cold drink, kachcha phal, bahar ka khana.');
  L.push('');
  L.push('Turant hospital jao agar:');
  L.push('  - 2 din se zyada dast, ya din me 8-10 baar se zyada');
  L.push('  - Khoon ya keechad (mucus) dast me');
  L.push('  - Bahut kam peshab, munh sookha, aankh dhansi - yani paani ki kami');
  L.push('  - Bukhar 38.5 se zyada, ulti band na ho');
  L.push('  - Bachcha 6 mahine se chhota ho, ya sust ho gaya ho');
  L.push('');
  L.push('Dawa: apne mann se antibiotic ya loperamide (rokne wali goli) mat lo - infection andar ruk jata hai. Doctor se poochho.');
  L.push('Bachav: khana dhak kar rakho, haath sabun se dhoo, paani ubaal kar ya filter karke piyo.');
  return L.join('\n');
});
auto('choking-steps', 'Gala ghut gaya', 'Kisi ke gale me kuch atak jaye to kya karna hai (bachcha aur bada).', v => {
  const L = ['Gala ghut gaya - turant:', ''];
  L.push('Pehchan: bol nahi pa raha, khansi nahi aa rahi, chehra neela, gale par haath.');
  L.push('Khansi aa rahi ho to kuch mat karo - khud nikal jata hai, peeth thapkna galat hai.');
  L.push('');
  L.push('BADA (bade insaan):');
  L.push('  1. Peeche se kandhe ke beech hatheli se 5 zor ke thap lagao.');
  L.push('  2. Na nikle to pet par pakad (Heimlich): peeche khade ho kar naabhi se thoda upar mutthi rakho, andar-upar 5 jhatke.');
  L.push('  3. 5 thap + 5 jhatke, jab tak cheez na nikle ya banda behosh na ho.');
  L.push('  4. Behosh ho jaye to leta do, 108 bulao, aur CPR shuru karo (seekha ho to).');
  L.push('');
  L.push('CHHOTA BACHCHA (1 saal se kam):');
  L.push('  1. Haath ki hatheli par ulta leta do, sar thoda neeche.');
  L.push('  2. Kandhon ke beech 5 dheere thap - hatheli se, ungli se nahi.');
  L.push('  3. Na nikle to ulta kar ke seene par 5 dabav (2 ungli se).');
  L.push('  4. Munh me ungli daal kar cheez nikalne ki koshish mat karo - aur andar dhak jata hai.');
  L.push('');
  L.push('MAT KARO: paani pilana (aur atak jata hai), ungli se andar jhaankna, ulta latkana.');
  L.push('');
  L.push('Bachav: bachchon ke paas coin, goli, phali, button na chhodo; khilate waqt hasaao mat; doodh ki bottle munh me chhod kar sulaao mat.');
  return L.join('\n');
});
auto('library-issue-slip', 'Kitab dene ki parchi', 'Kitab, naam aur tareekh do - register ki line aur parchi ban jayegi.', v => {
  let days = 14, lib = '';
  const rows = [];
  lines(v).forEach(l => {
    let m = l.match(/^(din|days|due)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = l.match(/^(librarian|mutawalli)\s*\|?\s*(.+)$/i); if (m) { lib = m[2].trim(); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2 && p[0]) rows.push({ book: p[0], who: p[1], date: p[2] || '' });
  });
  if (!rows.length) return 'Aise likho:\nkitab | Kisne li | tareekh\nNahjul Balagha | Zama | 13/12/2026\nKafi Jild 1 | Sana | 13/12/2026';
  const L = ['REGISTER (copy karke khata me chipka do):', 'Kitab | Kisne li | Tareekh | Wapas by | Signature'];
  const slips = [];
  rows.forEach(r => {
    let d = new Date();
    const m = String(r.date).match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
    if (m) { let y = Number(m[3]); if (y < 100) y += 2000; d = new Date(y, Number(m[2]) - 1, Number(m[1])); }
    const due = new Date(d.getTime() + days * 86400000);
    const ds = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    const dueS = due.getDate() + '/' + (due.getMonth() + 1) + '/' + due.getFullYear();
    L.push(r.book + ' | ' + r.who + ' | ' + ds + ' | ' + dueS + ' |');
    slips.push('---- PARCHI ----\nKitab: ' + r.book + '\nDi gayi: ' + ds + '\nWapas karni hai: ' + dueS + ' (' + days + ' din)\nNaam: ' + r.who + '\nSignature: ____________' + (lib ? '\nParchi dene wala: ' + lib : ''));
  });
  L.push('');
  L.push('Wapas ki tareekh se 2 din pehle yaad dila do - kitaab wapas na aana sabse badi dikkat hai.');
  L.push('Kitab wapas aane par: halat dekho (page phata ho to note karo), register me "wapas" likho, parchi par signature.');
  L.push('');
  L.push('PARCHIYAN (kaat kar kitab ke saath rakho):');
  slips.forEach(s => L.push(s));
  return L.join('\n');
});
auto('house-shift-plan', 'Ghar badalna', 'Ghar badal rahe ho - notice se deposit wapas lene tak ka plan.', v => {
  let notice = 0, rent = 0, deposit = 0, date = '';
  lines(v).forEach(l => {
    let m = l.match(/^(notice|mahina)\s*\|?\s*(\d+)/i); if (m) { notice = Number(m[2]); return; }
    m = l.match(/^(kiraya|rent)\s*\|?\s*(\d+)/i); if (m) { rent = Number(m[2]); return; }
    m = l.match(/^(deposit|advance|jama)\s*\|?\s*(\d+)/i); if (m) { deposit = Number(m[2]); return; }
    m = l.match(/^(tareekh|date|kab)\s*\|?\s*(.+)$/i); if (m) { date = m[2].trim(); return; }
  });
  const L = ['Ghar badalna' + (date ? ' - ' + date : '') + (rent ? ' | kiraya ' + rent : '') + (deposit ? ' | deposit ' + deposit : ''), ''];
  L.push('Pehle yeh (tareekh se ' + (notice || 1) + ' mahina pehle):');
  L.push('  1. Landlord ko likhit me notice do (WhatsApp bhi chalega, par "notice de raha hoon" likho). Zubani notice ka koi proof nahi hota.');
  L.push('  2. Notice period ' + (notice || 1) + ' mahina - beech me nikalne par ek mahina kiraya kata jaata hai.');
  L.push('  3. Deposit (' + (deposit || 0) + ' rupaye) wapas lene ki baat likhit me - bijli-paani bill katne ke baad wapas milta hai.');
  L.push('');
  L.push('Nikaltime checklist:');
  L.push('  - Bijli ka meter reading photo lo, bill clear karo, receipt rakho.');
  L.push('  - Paani ka bill aur society ka charge clear karo.');
  L.push('  - Ghar ki video banao (kharab cheezon ki bhi) - deposit ka jhagda isse rukta hai.');
  L.push('  - Purana pata bank, school, Aadhaar, ration card, gas, UPI me badlo.');
  L.push('  - Saman ki list banao aur ek bora/baks me "pehle zaroori" wala saman rakho.');
  L.push('  - Chabhi lautate waqt receipt likhwao: "ghar khali mila, chabhi mili, deposit baaki hai".');
  L.push('');
  L.push('Saman uthane ka order:');
  L.push('  1. Kaghaz (documents) ek bag me - sabse pehle apne paas.');
  L.push('  2. Bartan aur dawa - dhak kar pack karo.');
  L.push('  3. Kapde - bora/suitcase.');
  L.push('  4. Bhaari saman (palang, almari) - kiraye ki gaadi se, majdoor alag.');
  L.push('  5. Bache hue ko aakhri din - safai ka saman alag.');
  L.push('');
  L.push('Naye ghar me pehle din: meter reading photo, lock badlo, paani ka nal aur switch check karo.');
  return L.join('\n');
});
auto('wedding-attendance-plan', 'Shaadi me jaana', 'Kai shaadiyan ek mahine me - kaunsi chhodo, chhutti aur safar ka plan.', v => {
  const list = [];
  let leave = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(chhutti|leave)\s*\|?\s*(\d+)/i); if (m) { leave = Number(m[2]); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2) list.push({ name: p[0], date: p[1], rel: p[2] || '', km: Number((p[3] || '0').replace(/[^\d]/g, '')) || 0 });
  });
  if (!list.length) return 'Aise likho:\nchhutti | 2\nRaza bhai | 18/12 | dost | 40\nSana didi | 21/12 | cousin | 120';
  const L = ['Shaadiyan: ' + list.length + ' | chhutti: ' + (leave || 0) + ' din', ''];
  list.forEach(x => {
    const parts = [];
    if (x.km) parts.push(x.km + ' km');
    if (x.km > 100) parts.push('raat rukna padega');
    if (x.rel) parts.push(x.rel);
    L.push('  ' + x.date + ' - ' + x.name + (parts.length ? '  (' + parts.join(', ') + ')' : ''));
  });
  L.push('');
  const far = list.filter(x => x.km > 100);
  L.push('Faisla:');
  L.push('  - Ghar ke kareeb aur rishtedaar wali shaadiyan pehle - yeh chhoot nahi sakti.');
  L.push('  - Jaan-pehchan wali, door ki, ek hi din - ek chuno, doosri par phone kar do.');
  if (far.length) L.push('  - ' + far.length + ' shaadiyan 100 km se door hain - ek hi safar me jod lo (ek hi route).');
  L.push('  - Jisme ja nahi sakte: pehle hi phone karo aur "nahi aa paunga" bolo. Aakhri din batana bura lagta hai.');
  L.push('');
  L.push('Safar aur kharch:');
  L.push('  - Bus/train ka ticket pehle book karo, shaadi ke din nahi.');
  L.push('  - Aane-jaane ka kiraya + tohfa + kapde - pehle se jod lo.');
  L.push('  - Raat rukna ho to rukne ki jagah pehle tay karo (rishtedaar ka ghar ya sasta hotel).');
  L.push('  - Chhutti ki application 10 din pehle do, ek din pehle nahi.');
  L.push('');
  L.push('Kapde: ek hi achha jodi se 2-3 shaadi me kaam chal jata hai - har shaadi ke liye naya nahi.');
  return L.join('\n');
});
auto('exam-form-filling', 'Form bharne se pehle', 'Exam ya naukri ka form bhar rahe ho - common galtiyan aur checklist.', v => {
  let form = '', last = '';
  lines(v).forEach(l => {
    let m = l.match(/^(form|naam)\s*\|?\s*(.+)$/i); if (m) { form = m[2].trim(); return; }
    m = l.match(/^(last date|aakhri|deadline)\s*\|?\s*(.+)$/i); if (m) { last = m[2].trim(); return; }
  });
  const L = ['Form: ' + (form || '____') + (last ? ' | last date: ' + last : ''), ''];
  L.push('Form bharne se pehle ready rakho:');
  L.push('  1. Aadhaar (naam spelling bilkul wahi), 10th/12th marksheet, photo, signature.');
  L.push('  2. Photo: safed background, 6 mahine se purani nahi, 3.5x4.5 cm (photo-print-size tool se size check karo).');
  L.push('  3. Signature safed kaagaz par nili/kaali pen se, phir scan - form ke andar wala signature alag hota hai.');
  L.push('  4. Bank passbook (fee refund ke liye), jati/category certificate, income certificate (agar lagta hai).');
  L.push('  5. Ek email jo roz kholein, aur ek mobile number jo chalu rahe.');
  L.push('');
  L.push('Sabse aam galtiyan (inse form rad hota hai):');
  L.push('  - Naam ki spelling Aadhaar se alag - "Mohd" vs "Mohammad". Aadhaar jaisa hi likho.');
  L.push('  - Photo purani ya dhundhli, ya signature photo ke upar.');
  L.push('  - Fee ka payment ho gaya par form submit nahi hua - dono karna hota hai.');
  L.push('  - Category ka column khali - "General" bhi likhna padta hai.');
  L.push('  - Aakhri din raat 11 baje bharna - site slow ho jati hai. 2 din pehle bhar do.');
  L.push('');
  L.push('Bharne ke baad:');
  L.push('  - Preview poora dekho, phir submit - submit ke baad badlav nahi hota.');
  L.push('  - Application number aur confirmation page ka screenshot + print rakho.');
  L.push('  - Payment ka receipt alag folder me.');
  L.push('  - Admit card kab aayega, yeh site par note kar lo - khud check karte raho.');
  L.push('');
  L.push('Cyber cafe se bharna ho to: wahan se nikalne se pehle apna password badal lo, aur logout zaroor karo.');
  return L.join('\n');
});
auto('book-repair-steps', 'Kitab ki marammat', 'Phate-purane kitab ko sambhalna - page, cover aur spine ka ilaaj.', v => {
  let problem = '', count = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(problem|taklif|kya)\s*\|?\s*(.+)$/i); if (m) { problem = m[2].toLowerCase(); return; }
    m = l.match(/^(kitab|ginti|count)\s*\|?\s*(\d+)/i); if (m) { count = Number(m[2]); return; }
    if (!problem) problem = l.toLowerCase();
  });
  const L = ['Kitab ki marammat' + (count ? ' (' + count + ' kitabein)' : '') + (problem ? ' | dikkat: ' + problem : ''), ''];
  L.push('1. Page dhile (spine se nikal rahe):');
  L.push('   - Book ko ulta kholo, spine ko seedha rakho.');
  L.push('   - White glue (PVA) ya fabric glue spine par patli line lagao, 10 minute dabaye rakho.');
  L.push('   - 24 ghante khuli chhod do (kapde ka clip laga kar).');
  L.push('2. Cover phat gaya:');
  L.push('   - Andar se transparent tape lagao, bahar se nahi (bahar chamakta hai aur phir phatta hai).');
  L.push('   - Cover nikal gaya ho to naya cover: mota kaagaz + tape, ya plastic sheet se.');
  L.push('3. Kona muda hua:');
  L.push('   - Geela kapda halka dabao, phir bhaari kitab neeche 1 raat.');
  L.push('4. Daag (paani/keechad):');
  L.push('   - Sookha ho to pehle brush se jhaado. Geela daag: halka geela kapda, phir sookha kaagaz beech me rakh kar band karo.');
  L.push('   - Tel ka daag: thoda cornflour/atta daag par 1 ghanta, phir brush.');
  L.push('5. Keede (silverfish):');
  L.push('   - Kitab dhoop me 1-2 ghante (tez dhoop me nahi), phir neem ki patti ya silica gel pouch saath rakho.');
  L.push('6. Seelan:');
  L.push('   - Almari me silica gel rakho, mahine me ek baar dhoop dikhao.');
  L.push('');
  L.push('Rakhne ka tareeka:');
  L.push('  - Seedhi khadi rakho (leta hua rakha kitab ka spine bigadta hai), zyada dabav na do.');
  L.push('  - Farsh par seedha na rakho, deewar se 2 inch door.');
  L.push('  - Khaana-peena padhte waqt door rakho - daag sabse bada dushman.');
  L.push('  - Purani aur kimti kitab ka ek photo/scan rakh lo.');
  return L.join('\n');
});
auto('parent-teacher-meeting', 'PTM me kya poochho', 'Parent-teacher meeting me kaunse sawal poochhein aur kya note karein.', v => {
  let name = '', cls = '';
  lines(v).forEach(l => {
    let m = l.match(/^(naam|bachcha|student)\s*\|?\s*(.+)$/i); if (m) { name = m[2].trim(); return; }
    m = l.match(/^(class|kaksha)\s*\|?\s*(.+)$/i); if (m) { cls = m[2].trim(); return; }
  });
  const L = ['PTM' + (name ? ' - ' + name : '') + (cls ? ' (' + cls + ')' : ''), ''];
  L.push('Poochhne wale sawal (teacher se, marks se pehle):');
  L.push('  1. Meri bachche ki sabse badi kamzori kaunsi hai - padhai me ya aadat me?');
  L.push('  2. Kaunse subject me sabse zyada mehnat chahiye, aur kya tareeka apnaayein?');
  L.push('  3. Class me dhyan lagata hai ya nahi? Shor machata hai?');
  L.push('  4. Homework time par karta hai? Kya aapko kabhi adhura mila?');
  L.push('  5. Ghar par hum kya kar sakte hain - roz 1 ghanta padhana kaafi hai?');
  L.push('  6. Koi aisi baat jo aap kehna chahein par class me keh nahi paaye?');
  L.push('');
  L.push('Teacher ko batana:');
  L.push('  - Ghar ka mahol (kisi ki bimaari, kaam, jagah ki dikkat) - jo padhai par asar daal raha ho.');
  L.push('  - Bachche ne kya khud bataya, aur kya aap dekh rahe hain.');
  L.push('  - Aap kya karne ko taiyaar hain (roz check karna, tuition, phone ka time).');
  L.push('');
  L.push('Meeting me note karo (wahan likh lo):');
  L.push('  Kamzori: ____________________');
  L.push('  Ghar par kya karna: ____________________');
  L.push('  Agli baar kab dekhna: ____________________');
  L.push('');
  L.push('Baad me:');
  L.push('  - Bachche ko daant kar na sunao - jo teacher ne kaha wo shaant ho kar batao, aur saath me baith kar ek chhota plan banao.');
  L.push('  - "Tum padhte nahi" kehne se kuch nahi hota - "roz 8 baje 40 minute" jaisa ek kaam tay karo.');
  L.push('  - 3 mahine baad phir milo ya phone karo.');
  return L.join('\n');
});
auto('ration-shop-complaint', 'Ration ki shikayat', 'Ration kam mila ya kaat liya - kis se, kaise aur kya proof chahiye.', v => {
  let shop = '', month = '', qty = '';
  lines(v).forEach(l => {
    let m = l.match(/^(dukaan|shop|dealer)\s*\|?\s*(.+)$/i); if (m) { shop = m[2].trim(); return; }
    m = l.match(/^(mahina|month)\s*\|?\s*(.+)$/i); if (m) { month = m[2].trim(); return; }
    m = l.match(/^(kitna|qty|matra)\s*\|?\s*(.+)$/i); if (m) { qty = m[2].trim(); return; }
  });
  const L = ['Shikayat' + (shop ? ' - ' + shop : '') + (month ? ' | mahina: ' + month : '') + (qty ? ' | mila: ' + qty : ''), ''];
  L.push('Pehle proof jodo:');
  L.push('  1. Ration card ki copy, aur jo ration mila uski photo (wazan ke saath).');
  L.push('  2. Machine ki parchi - usme kitna katta, kitna mila likha hota hai. Parchi na de to maango, dena uski duty hai.');
  L.push('  3. Tarikh aur dukaan ka naam note karo.');
  L.push('  4. Doosre logon ki gawahi - 2 naam aur number.');
  L.push('');
  L.push('Shikayat kahan (is order me):');
  L.push('  1. Pehle dukaan par likhit parchi maango aur apni baat bolo (log saath le jao).');
  L.push('  2. Block/District Supply Office (Khadyan Vibhag) me likhit shikayat do - receipt lo.');
  L.push('  3. Block Development Officer (BDO) ko bhi copy do.');
  L.push('  4. Rajya ke ration helpline par call karo (number supply office se confirm karo).');
  L.push('  5. CM helpline / Jan Sunwai portal par online shikayat - application number save karo.');
  L.push('  6. Gram Panchayat me baat rakho - panchayat ka record banta hai.');
  L.push('');
  L.push('Shikayat me yeh likho (chhota aur saaf):');
  L.push('  "Mera ration card number ____. ' + (month || '____') + ' mahine me ____ kilo mila jabki haq ____ kilo hai. Machine ki parchi nahi di gayi. Kripya jaanch karke baaki ration dilwayein."');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Zubani shikayat bhool jati hai - likhit do aur receipt lo.');
  L.push('  - Shikayat karte waqt dhamki mat do, sirf record maango.');
  L.push('  - Ration card par likha naam aur parivar ki ginti check karwao - ginti kam likhi ho to kam ration milta hai.');
  return L.join('\n');
});
