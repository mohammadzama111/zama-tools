/* Zama OS - batch 107: new unique rows #991-#1000 (ghar, sehat aur kaghaz) */
auto('wedding-dress-hire', 'Kapde kiraye par', 'Shaadi ke kapde kiraye par lene se pehle kya dekhna hai.', v => {
  let date = '', budget = 0;
  lines(v).forEach(l => {
    let m = l.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
    if (m && !date) { date = m[0]; return; }
    m = l.match(/^(budget|paisa)\s*\|?\s*(\d+)/i); if (m) { budget = Number(m[2]); return; }
  });
  const L = ['Kapde kiraye par' + (date ? ' | function ' + date : '') + (budget ? ' | budget ' + budget : '') + ':', ''];
  L.push('Kya poochho dukaan par:');
  L.push('  1. Kapde ka size - apna naap de kar dikhwao (sherwani/lehenga me size matter karta hai).');
  L.push('  2. Dry clean ka charge included hai ya alag? (aam taur par alag, 300-800 rupaye).');
  L.push('  3. Kapde me kharabi ho to - pehnte waqt photo lo, aur dukaan wale ko dikha kar likhwao.');
  L.push('  4. Deposit (security) kitna, aur kab wapas?');
  L.push('  5. Kapde kab tak rakh sakte ho, aur late charge kitna?');
  L.push('  6. Alteration (chhota-bada) free hai? Kitne din lagega?');
  L.push('');
  L.push('Lene se pehle check karo:');
  L.push('  - Silai, button, chain, hook - sab theek ho.');
  L.push('  - Daag, paseena ki line, jale hue nishan - photo lo aur receipt par likhwao.');
  L.push('  - Poore kapde ki photo kheench lo (wapas karte waqt kaam aati hai).');
  L.push('  - Receipt me: kapde ka naam, deposit, kiraya, wapas ki tareekh - sab likha ho.');
  L.push('');
  L.push('Wapas karte waqt:');
  L.push('  - Function ke agle din hi wapas karo (late charge bachta hai).');
  L.push('  - Dukaan wale ke saamne check karwao ki kharabi nahi hui - receipt par "kapde theek mile" likhwao.');
  L.push('  - Deposit cash me do to receipt lo; UPI me do to screenshot rakho.');
  L.push('');
  if (budget) L.push('Budget ' + budget + ' me: kiraya + dry clean + deposit - teeno jodo. Deposit wapas milta hai, par us waqt tak paisa bandh rehta hai.');
  L.push('Bahut mehnga kiraya dene se behtar hai simple kapde khareed lo - ek baar mehnga, par baar-baar kaam aata hai.');
  return L.join('\n');
});
auto('child-vaccine-record', 'Teekakaran ka record', 'Bachche ke teeke ka record - kya likhna hai aur kab dikhana hai.', v => {
  let age = '', given = '';
  lines(v).forEach(l => {
    let m = l.match(/^(umar|age)\s*\|?\s*(.+)$/i); if (m) { age = m[2].trim(); return; }
    m = m || l.match(/^(hua|given|abhi)\s*\|?\s*(.+)$/i); if (m) { given = m[2].trim(); return; }
  });
  const L = ['Teekakaran record' + (age ? ' | bachche ki umar ' + age : '') + (given ? ' | ab tak: ' + given : ''), ''];
  L.push('Record me yeh likho (card par ya copy me):');
  L.push('  - Teeke ka naam aur tareekh.');
  L.push('  - Kisne lagaya (hospital/center ka naam) aur batch number.');
  L.push('  - Agli baar kab aana hai.');
  L.push('  - Teeke ke baad koi bukhar/reaction hua to kya aur kitne din.');
  L.push('');
  L.push('Aam schedule (India, sarkari):');
  L.push('  - Janm par: BCG, OPV-0, Hep B.');
  L.push('  - 6, 10, 14 hafte: pentavalent, OPV, rotavirus, PCV (jo diye jayein).');
  L.push('  - 9 mahine: measles-rubella, vitamin A.');
  L.push('  - 16-24 mahine: booster (DPT, OPV, MR).');
  L.push('  - 5-6 saal: DPT booster.');
  L.push('  - 10 saal: Td (aur 16 saal).');
  L.push('Yeh list aam hai - apne doctor/ANM se apne bachche ka schedule confirm karo, chhoota hua teeka bhi lag jata hai.');
  L.push('');
  L.push('Teeke ke din:');
  L.push('  - Bachcha bhookha na ho, par zyada bhi na khaya ho.');
  L.push('  - Bukhar ho to doctor ko batao - teeka aage badh sakta hai.');
  L.push('  - Card saath le jao, warna naya card banega aur record toot jayega.');
  L.push('  - Teeke ke baad 30 minute center par ruko (reaction ke liye).');
  L.push('  - Halka bukhar aur jagah par soojan aam hai - doctor ka bataya paracetamol do.');
  L.push('');
  L.push('Dhyan: teeka chhoot jaye to shuru se nahi karna padta - jahan chhoota wahan se lagta hai. Card ki photo phone me rakho, aur school me admission ke waqt yeh record maanga jata hai.');
  return L.join('\n');
});
auto('old-age-pension-steps', 'Vridha pension', 'Vridha pension (old age) ke liye apply karne ka process.', v => {
  let age = '', state = '';
  lines(v).forEach(l => {
    let m = l.match(/^(umar|age)\s*\|?\s*(\d+)/i); if (m) { age = m[2]; return; }
    m = m || l.match(/^(rajya|state|zila)\s*\|?\s*(.+)$/i); if (m) { state = m[2].trim(); return; }
  });
  const L = ['Vridha pension' + (age ? ' | umar ' + age : '') + (state ? ' | ' + state : ''), ''];
  L.push('Pehle yeh samajh lo:');
  L.push('  - Har rajya ki apni vridha pension yojana hai (naam aur umar ki hadd alag hoti hai).');
  L.push('  - BPL/ration card wale aur kam aay wale log zyada tar patra hote hain.');
  L.push('  - Umar ki hadd aam taur par 60-65 saal - apne rajya ka niyam block office se confirm karo.');
  L.push('');
  L.push('Kagaz (aam taur par):');
  L.push('  - Aadhaar card aur umar ka praman.');
  L.push('  - Ration card / BPL card.');
  L.push('  - Bank passbook (khata number, IFSC) - DBT ke liye.');
  L.push('  - Nivas praman (address proof).');
  L.push('  - Aay praman patra (tehsil se).');
  L.push('  - 2 photo, aur mobile number.');
  L.push('  - Purani pension ho to uski copy.');
  L.push('');
  L.push('Kahan apply karo:');
  L.push('  1. Gram Panchayat / Block office me form (gramin kshetra).');
  L.push('  2. Nagar palika ke samaj kalyan vibhag (shehri kshetra).');
  L.push('  3. Rajya ke samaj kalyan portal par online (bahut rajyon me available hai).');
  L.push('  4. Form jama karte waqt receipt ya acknowledgment number lo.');
  L.push('');
  L.push('Baad me:');
  L.push('  - Har saal "life certificate"/jeewit praman patra dena padta hai - tareekh yaad rakho, warna pension ruk jati hai.');
  L.push('  - Bank account me DBT chalu ho aur khata Aadhaar se jura ho.');
  L.push('  - Status ke liye office me 15 din baad poochho; na bane to likhit shikayat do.');
  L.push('');
  L.push('Kisi beech ke aadmi ko paisa dene ki zaroorat nahi - form khud bharna aasan hai. Application number, receipt aur ek photo copy apne paas rakho.');
  return L.join('\n');
});
auto('compost-from-waste', 'Khaad banao', 'Ghar ke kachre se khaad (compost) banane ka tareeka.', v => {
  let kg = 0, space = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kachra|waste|kg|din)\s*\|?\s*(\d+)/i); if (m) { kg = Number(m[2]); return; }
    m = m || l.match(/^(jagah|space)\s*\|?\s*(.+)$/i); if (m) { space = m[2].trim(); return; }
  });
  const L = ['Compost' + (kg ? ' | roz ' + kg + ' kg geeela kachra' : '') + (space ? ' | jagah: ' + space : '') + ':', ''];
  L.push('Kya dalna hai (hara + sookha):');
  L.push('  - HARA (nitrogen): sabzi ke chhilke, bachi hui sabzi, phool-patti, chai ki patti.');
  L.push('  - SOOKHA (carbon): sookhi patti, kaagaz, gatte ka bhusa, lakdi ka bura.');
  L.push('  - 3 hissa sookha, 1 hissa hara - yahi sahi anupat hai.');
  L.push('');
  L.push('Kya BILKUL nahi:');
  L.push('  - Tel, ghee, doodh, dahi, machhli, mutton, ande ka chhilka (badboo aur makkhi).');
  L.push('  - Plastic, polythene, battery, dawa, glass.');
  L.push('  - Bimaar ped ka hissa, aur kutta-billi ka pakhana.');
  L.push('');
  L.push('Tareeka (drum/digadhi me):');
  L.push('  1. Neeche 2-3 inch sookha (patti/bhusa).');
  L.push('  2. Uske baad har baar: hara kachra, phir sookha, phir thodi mitti.');
  L.push('  3. Dhak kar rakho par hawa lage (drum me chhed karo).');
  L.push('  4. Har hafte palto (mix karo) - hawa ke bina badboo aati hai.');
  L.push('  5. Nami itni ho ki mutthi me dabane par gudda bane, paani na tapke.');
  L.push('');
  L.push('Kitne din: 45-60 din me taiyar. Pehchan: gehra bhura rang, mitti ki khushboo, garam na ho.');
  L.push('Istemaal: paudhon ke aas-paas 2-3 inch ki parat, ya mitti me mila do. Naye paudhe me 1 hissa compost + 3 hissa mitti.');
  L.push('');
  L.push('Fayda: roz ka geeela kachra aadha ho jata hai, khaad muft, aur kachre wali badboo khatam. Ek drum me 3-4 mahine me 20-30 kg compost banta hai.');
  return L.join('\n');
});
auto('solar-panel-basic', 'Solar lagwana', 'Ghar par solar lagane se pehle ka hisaab aur kya poochhna hai.', v => {
  let units = 0, bill = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(unit|units|bijli)\s*\|?\s*(\d+)/i); if (m) { units = Number(m[2]); return; }
    m = m || l.match(/^(bill|rupaye)\s*\|?\s*(\d+)/i); if (m) { bill = Number(m[2]); return; }
  });
  const L = ['Solar' + (units ? ' | mahine ke ' + units + ' unit' : '') + (bill ? ' | bill ' + bill + ' rupaye' : '') + ':', ''];
  if (units) {
    const kw = Math.max(1, Math.round(units / 120));
    L.push('Rough hisaab: ' + units + ' unit/mahina ke liye lagbhag ' + kw + ' kW ka system.');
    L.push('  (1 kW se aam taur par mahine me 100-130 unit banti hai - chhat, dhoop aur mausam par nirbhar)');
    L.push('  Chhat ki jagah: 1 kW ke liye lagbhag 80-100 sq ft khaali chhat chahiye.');
    L.push('');
  }
  L.push('Kya poochhna hai (vendor se, likhit me):');
  L.push('  1. Kitne kW, kaunse panel (brand, watt), aur kitne saal ki warranty (panel 25 saal, inverter 5-10).');
  L.push('  2. Grid-tied (meter ghuma kar bill kam) ya off-grid (battery ke saath)? Battery me kharcha zyada, maintenance bhi.');
  L.push('  3. Net metering ke liye bijli nigam me application kaun karega? Approval me kitne din?');
  L.push('  4. Total kharcha (panel + inverter + structure + wiring + meter change + GST) - ek hi line me likhwao, chhupe charge nahi.');
  L.push('  5. Subsidy ka kitna hissa, aur kab milega (account me).');
  L.push('  6. Saaf karne ka kaam kaun karega (mahine me ek baar dhona zaroori, warna 20-30% kam bijli).');
  L.push('');
  L.push('Sach (jhooth se bacho):');
  L.push('  - Solar se bijli ka bill "zero" nahi hota - fixed charges aur raat ka istemaal rehta hai.');
  L.push('  - 3-5 saal me paisa wasool hota hai, "6 mahine me" bolne wale se bacho.');
  L.push('  - Loan/EMI ke naam par bhaari byaaj wale offer dhyan se padho.');
  L.push('  - Chhat par chhaon (ped, unchi building) ho to pehle dhoop naapo - 9 baje se 4 baje tak seedhi dhoop chahiye.');
  L.push('');
  L.push('Chhota shuru karo: 1 kW se shuru karke anubhav le lo, phir badhao. Poore ghar ka faisla ek saath na karo.');
  return L.join('\n');
});
auto('stove-clean-steps', 'Chulha saaf karo', 'Gas chulha aur burner ki safai - flame tez aur gas bache.', v => {
  let months = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(mahine|months|purana)\s*\|?\s*(\d+)/i); if (m) { months = Number(m[2]); return; }
  });
  const L = ['Chulha ki safai' + (months ? ' | aakhri safai ' + months + ' mahine pehle' : '') + ':', ''];
  L.push('Kab karo: har hafte halki safai, har mahine poore burner khol kar.');
  L.push('');
  L.push('Hafte me (5 minute):');
  L.push('  1. Gas band karo, chulha thanda hone do.');
  L.push('  2. Grate (jaali) nikaal kar sabun-paani me bhigao, brush se ragdo.');
  L.push('  3. Chulha ke upar soda aur thoda paani ka paste lagao, 10 minute baad geela kapda se ponchho.');
  L.push('  4. Burner ke chhed (holes) sookhe brush ya safety pin se saaf karo - yahi flame peela hone ki wajah hai.');
  L.push('');
  L.push('Mahine me:');
  L.push('  - Burner cap nikaal kar andar ka jala hua hissa saaf karo (tel aur masala jamta hai).');
  L.push('  - Drip tray (neeche wali plate) khali karo - wahan girta tel aag pakadta hai.');
  L.push('  - Gas pipe ko dekho: daraar, kadakpan, ya 2 saal se purana - badal do.');
  L.push('  - Sabun ke jhaag se pipe aur regulator par leak check karo.');
  L.push('');
  L.push('Kabhi mat karo:');
  L.push('  - Burner ke chhed me pin daal kar zor se kholna (chhed bada ho jata hai, flame kharab).');
  L.push('  - Chulha dhona ya paani se bhigo dena (andar paani ja kar jang aur gas block).');
  L.push('  - Tezaab ya bleach se safai.');
  L.push('');
  L.push('Peeli flame ka matlab: burner ganda hai ya hawa ka mixture galat - safai se theek ho jata hai. Peeli flame par bartan kala hota hai aur gas zyada lagta hai.');
  if (months && months > 2) L.push('');
  if (months && months > 2) L.push('Safai ' + months + ' mahine se nahi hui - aaj hi burner khol kar saaf karo, gas ka bill kam hoga.');
  return L.join('\n');
});
auto('water-test-steps', 'Paani ki jaanch', 'Ghar ke paani ki jaanch - kab karwani hai aur kahan.', v => {
  let source = '';
  lines(v).forEach(l => {
    let m = l.match(/^(source|kahan|nal)\s*\|?\s*(.+)$/i); if (m) { source = m[2].trim(); return; }
  });
  const L = ['Paani ki jaanch' + (source ? ' | source: ' + source : '') + ':', ''];
  L.push('Kab jaanch karwao:');
  L.push('  - Naya boring/hand pump lagwaya ho.');
  L.push('  - Paani ka rang, smell ya swaad badla ho.');
  L.push('  - Barish ke baad paani ganda aata ho.');
  L.push('  - Ghar me baar-baar pet kharab, dast ya peeliya ho.');
  L.push('  - Saal me ek baar (borewell/kuan wale paani ke liye).');
  L.push('');
  L.push('Kahan se karwao:');
  L.push('  - Sarkari lab (District/Block jal jaanch lab) - sasta, par report me 1-2 hafte.');
  L.push('  - Nagar palika/gram panchayat ka jal jaanch kendra.');
  L.push('  - Private lab - mehnga par jaldi.');
  L.push('  - Ghar ke liye TDS meter (200-500 rupaye) - sirf namak (TDS) batata hai, bacteria nahi.');
  L.push('');
  L.push('Kya jaanch karwao (kam se kam):');
  L.push('  - TDS (ghulne wale namak) - 500 se kam peene ke liye theek.');
  L.push('  - pH (6.5-8.5 theek).');
  L.push('  - Bacteria (coliform/E. coli) - sabse zaroori, yahi bimari deta hai.');
  L.push('  - Iron (lokhan) - paani me lal rang, pipe me jang.');
  L.push('  - Fluoride/arsenic - jin ilaakon me zameen me zyada hai (block office se pata karo).');
  L.push('');
  L.push('Sample lene ka tareeka (yahi galti hoti hai):');
  L.push('  - Saaf bottle (pehle ubaal kar sookhi), aur nal 1 minute chala kar phir bharna.');
  L.push('  - Bottle munh tak bharo, dhakkan turant band, 24 ghante me lab pahunchao.');
  L.push('  - Boring ka sample lene se pehle pump 5 minute chalao.');
  L.push('');
  L.push('Report aane par: koi cheez zyada ho to doctor/block office se poochho ki kya karna hai. Ubaalna bacteria marta hai, par namak aur fluoride nahi hatate - unke liye filter chahiye.');
  return L.join('\n');
});
auto('school-route-safety', 'School ka raasta', 'Bachche ke school aane-jaane ka raasta safe karo - kya dekhna hai.', v => {
  let mode = '', km = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(kaise|mode|sawari)\s*\|?\s*(.+)$/i); if (m) { mode = m[2].trim(); return; }
    m = m || l.match(/^(km|doori)\s*\|?\s*(\d+)/i); if (m) { km = Number(m[2]); return; }
  });
  const L = ['School ka raasta' + (mode ? ' | ' + mode : '') + (km ? ' | ' + km + ' km' : '') + ':', ''];
  L.push('Ek baar saath chal kar dekho (sabse zaroori kaam):');
  L.push('  - Kaunse mod par sadak cross karni hai, wahan zebra crossing ya pulis hai?');
  L.push('  - Tez gaadi wala mod, andha mod, ya naali/khada - koi khatra?');
  L.push('  - Beech me koi dukaan/school jahan bachcha ruk sakta hai (safe stop)?');
  L.push('  - Raaste me koi sunsaan jagah, kutta, ya nirman ka kaam?');
  L.push('');
  L.push('Bachche ko sikhао (2-3 baar saath chal kar):');
  L.push('  1. Ek hi raasta roz - naya shortcut nahi.');
  L.push('  2. Sadak cross karte waqt pehle baayein, phir daayein, phir baayein dekho; phone jeb me.');
  L.push('  3. Kisi anjaan ki gaadi ya "chalo main chhod deta hoon" par kabhi nahi.');
  L.push('  4. Kisi ne pareshan kiya to turant kisi dukaan wale/bade ko batao, aur ghar phone karo.');
  L.push('  5. Ghar pahunch kar phone karo - "pahunch gaya" (2 minute ka kaam, badi tasalli).');
  L.push('');
  L.push('Gaadi/auto se:');
  L.push('  - Driver ka naam, number aur gaadi ka number ghar par likho.');
  L.push('  - Bachche ko sirf tay driver ke saath bhejo, aur badalne par phone.');
  L.push('  - Bachcha aage driver ke paas na baithe, peeche aur seat belt/helmet.');
  L.push('  - Auto me 2-3 bachche saath ho to behtar.');
  L.push('');
  L.push('Cycle se:');
  L.push('  - Helmet, light aur bell, aur brake check.');
  L.push('  - Raat/dhund me nahi, aur bhaari bag se balance bigadta hai.');
  if (km && km > 3) L.push('');
  if (km && km > 3) L.push(km + ' km door hai - roz paidal/cycle se jana thakata hai. School bus ya paas ka rasta dekho.');
  return L.join('\n');
});
auto('wedding-card-printing', 'Shaadi ka card', 'Shaadi ka card chhapwane se pehle - kitne, kya likhein, kitna kharcha.', v => {
  let guests = 0, perCard = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(mehman|guests|log)\s*\|?\s*(\d+)/i); if (m) { guests = Number(m[2]); return; }
    m = m || l.match(/^(rate|per card|daam)\s*\|?\s*(\d+)/i); if (m) { perCard = Number(m[2]); return; }
  });
  const L = ['Shaadi ka card' + (guests ? ' | ' + guests + ' mehman' : '') + (perCard ? ' | ' + perCard + ' rupaye per card' : '') + ':', ''];
  if (guests) {
    const cards = Math.ceil(guests / 2) + 20;
    L.push('Card chahiye: lagbhag ' + cards + ' (ek card par 2 log, plus 20 extra).');
    if (perCard) L.push('Chhapai ka kharcha: lagbhag ' + (cards * perCard) + ' rupaye.');
    L.push('');
  }
  L.push('Card par kya hona chahiye:');
  L.push('  - Dulha/dulhan ke naam, aur mata-pita ke naam.');
  L.push('  - Tareekh, din (somwar/mangalwar) aur waqt - teeno.');
  L.push('  - Nikah/rasm ka pata, aur reception ka pata (alag ho to dono saaf likho).');
  L.push('  - Mobile number 2 (ghar ka aur paas ka) - log poochhte hain.');
  L.push('  - Naksha (map) chhota sa - bahar se aane wale ke liye.');
  L.push('  - Kapde ka rang/theme ho to likho.');
  L.push('');
  L.push('Chhapwane se pehle:');
  L.push('  1. Naam ki spelling sabse pehle check karo - galat card phenkna padta hai.');
  L.push('  2. Din aur tareekh milao (calendar se) - "18 December, somwar" galat ho to sharmindagi.');
  L.push('  3. Proof (PDF/print) mangwao, 1 din rakho, ghar walon ko dikhao, phir print karwao.');
  L.push('  4. 20-30 extra card chhapwao - kam padne par dobara chhapai mehnga padta hai.');
  L.push('  5. Rate poochho: card, envelope, printing aur delivery - alag-alag.');
  L.push('');
  L.push('Bachat:');
  L.push('  - Simple card + accha design, chamak-dhamak wale card se sasta aur sundar lagta hai.');
  L.push('  - Jitne ghar me khud de sakte ho, utne hi card chhapwao; baaki WhatsApp par invitation (photo bhejo).');
  L.push('  - Chhapai shaadi se 3-4 hafte pehle karwao - aakhri hafte me rate badhta hai.');
  return L.join('\n');
});
auto('exam-anxiety-steps', 'Exam me ghabrahat', 'Paper se pehle ya beech me ghabrahat - kya karna hai.', v => {
  let when = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kab|when|kya)\s*\|?\s*(.+)$/i); if (m) { when = m[2].trim(); return; }
  });
  const L = ['Exam ki ghabrahat' + (when ? ' | ' + when : '') + ':', ''];
  L.push('Paper se pehle (ghar par):');
  L.push('  1. 4-7-8 saans: 4 ginti tak naak se saans lo, 7 tak roko, 8 tak munh se chhodo. 5 baar.');
  L.push('  2. 10 minute tez chalо - dimaag ki ghabrahat shareer se nikalti hai.');
  L.push('  3. Apne aap se bolo: "maine taiyari ki hai, jo aata hai wo likh dunga." Lambi soch band karo.');
  L.push('  4. Phone door rakho - doosron ka "kitna padha" sunna ghabrahat badhata hai.');
  L.push('  5. Raat ko 7-8 ghante sona - neend ki kami hi sabse badi wajah hoti hai.');
  L.push('');
  L.push('Exam hall me (paper milte hi):');
  L.push('  1. Pehle 2 minute sirf padho, likhna shuru na karo - haath kaanpta hai to 10 second ki gehri saans.');
  L.push('  2. Jis sawal me aata ho wo pehle karo - atka sawal chhod kar aage badho, baad me aana.');
  L.push('  3. Ghadi dekh kar har section ka waqt tay karo - "sab khatam nahi hoga" ki ghabrahat isse rukti hai.');
  L.push('  4. Haath kaanpe to pen neeche rakho, mutthi 5 second kaso, phir kholo - 3 baar.');
  L.push('  5. Kisi ko dekh kar compare na karo - wo bhi utna hi ghabraya hai.');
  L.push('');
  L.push('Paper ke baad:');
  L.push('  - Doosron se answer match na karo - agla paper kharab hota hai.');
  L.push('  - Ghar ja kar 30 minute aaram, phir agle paper ki taiyari.');
  L.push('');
  L.push('Kab madad lena hai:');
  L.push('  - Roz 2 hafte se zyada neend na aaye, khaana band ho jaye, ya padhai kholte hi rona aaye.');
  L.push('  - Ghabrahat ke saath dhadkan tez, paseena, saans phoolna - doctor/psychologist se milna aam baat hai, kamzori nahi.');
  L.push('  - Ghar walon ko batao. "Kuch nahi hoga" kehne se behtar hai "main saath hoon, bata kya dikkat hai".');
  return L.join('\n');
});
