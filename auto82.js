/* Zama OS - batch 82: new unique rows #741-#750 (paise ka dhokha aur safety) */
auto('otp-safety-rules', 'OTP ke niyam', 'OTP kisi ko na dene ke niyam.', v => {
  const L = ['OTP ke niyam:'];
  let kisko = '';
  lines(v).forEach(l => { const m = l.match(/^(kisko|kisne|caller)\s*\|?\s*(.+)$/i); if (m) kisko = m[2].trim(); });
  if (kisko) L.push('  Caller ne kaha: ' + kisko);
  L.push('');
  L.push('  Niyam, bina exception:');
  L.push('  1. OTP kisi ko nahi - bank wala, company wala, delivery wala, policia - koi nahi.');
  L.push('  2. Bank kabhi OTP nahi maangta. Jo maange, wo dhokha hai.');
  L.push('  3. OTP bolne ka matlab hai: aapka paisa nikalne ki permission de di.');
  L.push('  4. Screen par jo likha hai padho - OTP kis kaam ke liye aaya hai.');
  L.push('  5. OTP kisi app me type mat karo jise aapne khud nahi khola.');
  L.push('');
  L.push('  Aam dhokha: "main bank se hoon, aapka card band ho jayega, OTP batao." 5 minute me paisa nikal jata hai.');
  L.push('  Dusra: "aapka parcel ruk gaya hai, is link par OTP daalo."');
  L.push('');
  L.push('  Yaad rakho: jaldi ka dabaav dhokhe ki nishani hai. Phone rakh do, bank ke official number par khud call karo.');
  return L.join('\n');
});

auto('scam-lines-pehchan', 'Dhokhe ki line', 'Kaunsi baat sun ke turant rukna hai.', v => {
  const L = ['Dhokhe ki line:'];
  let line = '';
  lines(v).forEach(l => { const m = l.match(/^(baat|line|kya)\s*\|?\s*(.+)$/i); if (m) line = m[2].trim(); else if (!l.includes('|')) line = l.trim(); });
  const SIGNS = [
    { k: /otp|pin|password|code/i, why: 'OTP/pin kabhi koi nahi maangta. Turant phone rakho.', do: 'Bank ke official number par khud call karo.' },
    { k: /lottery|inaam|prize|jeet|winner/i, why: 'Bina kharidne ke inaam nahi milta. Ye fees maangne wala dhokha hai.', do: 'Kuch mat bhejo, message delete karo.' },
    { k: /link|click|kholo|download/i, why: 'Link aapke account ya paise tak le jata hai.', do: 'Link mat kholo. Bank/app khud kholo aur wahan check karo.' },
    { k: /account band|block ho|suspend|freeze/i, why: 'Dara ke jaldi karwana dhokhe ka tareeka hai.', do: 'Bank app kholo ya branch jao. Message wale number par nahi.' },
    { k: /job|naukri|registration fee|deposit/i, why: 'Naukri ke liye paisa maangna galat hai. Asli company nahi maangti.', do: 'Company ki official site par naam dekho, office jaake poocho.' },
    { k: /refund|cashback|paise wapas/i, why: 'Refund ke naam par OTP ya card number maangna dhokha hai.', do: 'Refund khud app me dikhta hai, kisi ke kehne par nahi.' },
    { k: /upi|request|collect|scan/i, why: 'Paisa lene ke liye PIN nahi lagta. PIN lagane ka matlab paisa jaa raha hai.', do: 'Sirf paisa bhejne par PIN lagta hai. Request accept karna = paisa dena.' },
    { k: /army|police|cbi|custom|officer/i, why: 'Officer banki ki jankari phone par nahi maangta.', do: 'Kuch mat bhejo, thane ya office jaake poocho.' }
  ];
  L.push('  Jo baat suni: ' + (line || '________'));
  L.push('');
  const f = SIGNS.find(s => s.k.test(line));
  if (f) {
    L.push('  Yeh dhokha hai.');
    L.push('  Kyun: ' + f.why);
    L.push('  Kya karo: ' + f.do);
  } else if (line) {
    L.push('  Seedha match nahi mila, par teen sawal khud se poocho:');
    L.push('  1. Ye mujhse paisa ya OTP maang raha hai? (haan = dhokha)');
    L.push('  2. Ye jaldi karwa raha hai? (haan = shak)');
    L.push('  3. Main isko khud jaanta hoon, aur number official hai? (nahi = ruk jao)');
  } else {
    L.push('  Baat likho, jaise: "bank se hoon, OTP batao" ya "aapka parcel ruk gaya hai"');
    L.push('');
    L.push('  Aam dhokhe: OTP maangna, inaam, link kholna, account band ki dhamki, naukri ki fees, refund, UPI request, officer banna.');
  }
  L.push('');
  L.push('  Jo bhi ho: ruk jao, phone rakho, aur khud official number par call karo. Jaldi karna hi dhokha hai.');
  return L.join('\n');
});

auto('fraud-ho-gaya-steps', 'Paisa kaat liya', 'Dhokha ho gaya - pehle 30 minute me kya karo.', v => {
  const L = ['Paisa kaat liya:'];
  let kya = '', kab = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kya|kaise|hoga)\s*\|?\s*(.+)$/i); if (m) { kya = m[2].trim(); return; }
    m = t.match(/^(kab|samay)\s*\|?\s*(.+)$/i); if (m) { kab = m[2].trim(); return; }
  });
  L.push('  Hua kya: ' + (kya || '________') + (kab ? ' | kab: ' + kab : ''));
  L.push('');
  L.push('  Tarteeb (jaldi, par shaant):');
  L.push('  1. Bank ka app kholo aur card/UPI turant band karo (freeze/lock option hota hai).');
  L.push('  2. Bank ke official number par call karo (card ke peeche ya passbook par likha). Jo call aaya tha us number par nahi.');
  L.push('  3. Likho: kitna paisa, kab, kis transaction se, kis app se. Screenshot lo.');
  L.push('  4. Cyber crime portal par complaint karo (bank ka staff raasta bata dega). Jitni jaldi, utna chance paisa wapas aane ka.');
  L.push('  5. Bank me likhit shikayat do aur ek copy apne paas rakho.');
  L.push('  6. UPI app me "report fraud" karo - wahan transaction select karke.');
  L.push('  7. Phone me koi anjaan app install kiya tha to use turant hatao aur password badlo.');
  L.push('');
  L.push('  Jo nahi karna: dobara paisa mat bhejo "refund ke liye" - yeh doosra dhokha hota hai. Kisi agent ko apna phone mat do.');
  L.push('  Sab kuch likh ke rakho: number, message, time, transaction id. Bina record complaint aage nahi badhti.');
  return L.join('\n');
});

auto('upi-safety-check', 'UPI se pehle', 'Paisa bhejne se pehle 6 jaanch.', v => {
  const L = ['UPI se pehle:'];
  let to = '', amount = '', why = '', newPayee = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kisko|to|naam)\s*\|?\s*(.+)$/i); if (m) { to = m[2].trim(); return; }
    m = t.match(/^(rakam|amount|paisa)\s*\|?\s*(\d+)/i); if (m) { amount = m[2]; return; }
    m = t.match(/^(kyun|why|kaam)\s*\|?\s*(.+)$/i); if (m) { why = m[2].trim(); return; }
    m = t.match(/^(naya|new)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { newPayee = m[2].toLowerCase(); return; }
  });
  L.push('  Kisko: ' + (to || '________') + (amount ? ' | rakam: ' + amount : '') + (why ? ' | kyun: ' + why : ''));
  L.push('');
  L.push('  1. Naam screen par wahi hai jo aapne socha? UPI par naam dikhta hai - padho.');
  L.push('  2. Rakam dobara padho - ek zero zyada na ho.');
  L.push('  3. "Paise aa rahe hain" keh ke PIN maanga ja raha hai? PIN sirf paisa BHEJNE par lagta hai.');
  L.push('  4. QR code kisi ne bheja hai? QR scan karke paisa dete hain, lete nahi.');
  L.push('  5. Request/collect aa rahi hai? Uska matlab aapse paisa maanga ja raha hai, diya nahi ja raha.');
  L.push('  6. Jaldi ka dabaav hai? Ruk jao. 2 minute me kuch nahi bigadta, dhokhe me sab kuch bigadta hai.');
  L.push('');
  if (/haan|yes/.test(newPayee)) L.push('  Naya payee hai: pehle 1 rupaya bhejo, naam confirm karo, phir poora bhejo.');
  L.push('  Bhejne ke baad screenshot rakho. Galat payee ko bhej diya to bank madad nahi karta - isliye pehle jaanch.');
  return L.join('\n');
});

auto('link-safety-check', 'Link kholne se pehle', 'Link asli hai ya nakli - kaise dekho.', v => {
  const L = ['Link kholne se pehle:'];
  let url = '';
  lines(v).forEach(l => { const m = t2(l); if (m) url = m; });
  function t2(s) { const m = String(s).match(/(https?:\/\/[^\s]+|\b[a-z0-9-]+\.[a-z]{2,}(\/[^\s]*)?)/i); return m ? m[0] : ''; }
  if (!url) { L.push('  Link paste karo (ya uska hissa) - jaanch kar dunga.'); return L.join('\n'); }
  const clean = url.replace(/^https?:\/\//i, '').split('/')[0].toLowerCase();
  const parts = clean.split('.');
  const main = parts.slice(-2).join('.');
  L.push('  Link: ' + url);
  L.push('  Asli domain: ' + main);
  L.push('');
  L.push('  Yeh 5 cheezein dekho:');
  L.push('  1. Domain ke aage-peeche extra shabd: "sbi-kyc.com" asli nahi, "onlinesbi.sbi" asli hai.');
  L.push('  2. Spelling: "arnazon", "fiipkart", "gov.in.xyz" - ek akshar ka farq dhokha hai.');
  L.push('  3. ".xyz", ".top", ".click" jaise domain bank/company ke liye aam nahi hote.');
  L.push('  4. Link me @ ya bahut se dash (-) ho to shak karo.');
  L.push('  5. Link kholne se pehle: paisa/OTP/password maanga ja raha hai? Wahi dhokhe ki nishani hai.');
  L.push('');
  L.push('  Sabse safe: link kholo hi nahi. App ya site khud kholo aur wahan login karke dekho.');
  L.push('  Bank ka link SMS me aaye to bhi khud app me jaake check karo, link par bharosa mat karo.');
  return L.join('\n');
});

auto('atm-card-safety', 'ATM aur card safety', 'Card use karte waqt kya dhyan rakho.', v => {
  const L = ['ATM aur card safety:'];
  let jagah = '';
  lines(v).forEach(l => { const m = l.match(/^(jagah|kahan|atm)\s*\|?\s*(.+)$/i); if (m) jagah = m[2].trim(); });
  L.push('  Jagah: ' + (jagah || 'ATM / dukan / online'));
  L.push('');
  L.push('  ATM par:');
  L.push('  - Machine ka card slot aur keypad hilta hai? Haath lagao. Dheela ho to mat use karo.');
  L.push('  - PIN daalte waqt dusre haath se keypad dhako. Kisi ko door khada mat rehne do.');
  L.push('  - Paisa nikalne ke baad raseed (receipt) saath le jao - wahan card ke ank hote hain.');
  L.push('  - Koi "madad" karne aaye to mana kar do. ATM me madad karne wale hi dhokha karte hain.');
  L.push('');
  L.push('  Dukan par:');
  L.push('  - Card aapki nazar ke saamne swipe/insert ho. Le jaake "machine me lagaya" mat karwao.');
  L.push('  - PIN khud daalo, kabhi dukandar ko mat batao.');
  L.push('');
  L.push('  Online:');
  L.push('  - CVV kisi ko mat batao, kisi site par "confirm karne ke liye" mat daalo.');
  L.push('  - OTP ka matlab paisa katega - bina padhe mat daalo.');
  L.push('');
  L.push('  Card kho gaya to turant app se block karo aur bank ko batao. Card ka number kisi ko WhatsApp par mat bhejo.');
  return L.join('\n');
});

auto('loan-app-check', 'Loan app ka khatra', 'App se paisa lene se pehle 8 jaanch.', v => {
  const L = ['Loan app ka khatra:'];
  let app = '', amount = '', repay = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(app|naam)\s*\|?\s*(.+)$/i); if (m) { app = m[2].trim(); return; }
    m = t.match(/^(rakam|amount|paisa)\s*\|?\s*(\d+)/i); if (m) { amount = m[2]; return; }
    m = t.match(/^(wapas|repay|kist)\s*\|?\s*(\d+)/i); if (m) { repay = m[2]; return; }
  });
  L.push('  App: ' + (app || '________') + (amount ? ' | mila: ' + amount : '') + (repay ? ' | wapas: ' + repay : ''));
  L.push('');
  L.push('  Khatre ki 8 nishani:');
  L.push('  1. Contacts, photo aur SMS ki permission maangta hai - asli loan app ko zaroorat nahi.');
  L.push('  2. Company ka naam, pata aur RBI registration app me nahi likha.');
  L.push('  3. 5 minute me paisa - bina kaghaz. Aisa loan sasta nahi hota.');
  L.push('  4. Wapas kam din me zyada - jaise 10,000 ka 15 din me 13,000. Yeh saalana 700% se zyada ban jata hai.');
  L.push('  5. App install hote hi contacts me message bhejne ki dhamki.');
  L.push('  6. Fees pehle maange ("processing fee") - asli lender loan se kaat leta hai, pehle nahi maangta.');
  L.push('  7. WhatsApp/Telegram par hi baat - koi office nahi.');
  L.push('  8. Kisi aur ke naam par app - aapke naam par kuch nahi.');
  L.push('');
  if (amount && repay) {
    const fee = repay - Number(amount);
    L.push('  Is offer me extra: ' + fee + ' rupaye. Yeh ' + Math.round(fee / Number(amount) * 100) + '% hai.');
    L.push('  ' + (fee / Number(amount) > 0.1 ? 'Yeh bahut zyada hai - mat lo.' : 'Phir bhi kaghaz aur company ka naam check karo.'));
  }
  L.push('');
  L.push('  Behtar: bank ya post office se loan, ya ghar walon se. Loan app ka 50,000 ka loan 2 lakh ka ban jata hai.');
  L.push('  Koi app dhamka raha hai to phone band karo, screenshot rakho, aur police/bank me shikayat karo.');
  return L.join('\n');
});

auto('job-scam-check', 'Naukri ka dhokha', 'Job offer asli hai ya nakli - jaanch.', v => {
  const L = ['Naukri ka dhokha:'];
  let offer = '', fee = '', contact = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(offer|kaam|post)\s*\|?\s*(.+)$/i); if (m) { offer = m[2].trim(); return; }
    m = t.match(/^(fees|paisa|deposit)\s*\|?\s*(\d+)/i); if (m) { fee = m[2]; return; }
    m = t.match(/^(contact|number|kaun)\s*\|?\s*(.+)$/i); if (m) { contact = m[2].trim(); return; }
  });
  L.push('  Offer: ' + (offer || '________') + (fee ? ' | fees maangi: ' + fee : '') + (contact ? ' | contact: ' + contact : ''));
  L.push('');
  L.push('  Dhokhe ki nishani:');
  L.push('  1. Naukri ke liye paisa maangna (registration, training, uniform, ID card).');
  L.push('  2. Bina interview "select ho gaye" ka message.');
  L.push('  3. Sirf WhatsApp se baat, company ka office ya website nahi.');
  L.push('  4. Bahut zyada salary, kisi kaam ke bina ("ghar se 30,000 mahina").');
  L.push('  5. Aadhaar/panch card ki photo pehle maangna, bina offer letter ke.');
  L.push('  6. "Agent" banna - doosre bachche bhejo, commission milega. Yeh chain dhokha hai.');
  L.push('');
  if (fee) L.push('  ' + fee + ' rupaye maange ja rahe hain - asli company naukri ke liye paisa nahi leti. Mat do.');
  L.push('');
  L.push('  Jaanch ka tareeka:');
  L.push('  - Company ka naam Google par dekho, official website par careers page.');
  L.push('  - Company ke official number par call karo (jo message me aaya us par nahi) aur poocho ki vacancy hai kya.');
  L.push('  - Office ka pata le ke khud jao. Ghar par akele kisi agent se mat milo.');
  L.push('  - Offer letter likhit me lo, usme salary, kaam aur company ka naam ho.');
  return L.join('\n');
});

auto('phone-kho-gaya-steps', 'Phone kho gaya', 'Phone chori ho jaye to pehle kya karo.', v => {
  const L = ['Phone kho gaya:'];
  let sim = '', bank = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(sim|company)\s*\|?\s*(.+)$/i); if (m) { sim = m[2].trim(); return; }
    m = t.match(/^(bank|account)\s*\|?\s*(.+)$/i); if (m) { bank = m[2].trim(); return; }
  });
  L.push('  SIM: ' + (sim || '________') + ' | bank: ' + (bank || '________'));
  L.push('');
  L.push('  Tarteek (pehle 1 ghanta sabse zaroori):');
  L.push('  1. Doosre phone se apna number milao - band hai to chori ka shak.');
  L.push('  2. SIM block karwao: ' + (sim ? sim + ' ke customer care' : 'apni company ke customer care') + ' par, ya app/site se.');
  L.push('  3. Bank ko batao aur UPI/card band karwao. Net banking ka password badlo.');
  L.push('  4. Google/Apple account me jaake "find my device" se phone locate/lock/erase karo.');
  L.push('  5. WhatsApp dobara kholne se pehle SIM wapas lo - warna aapke naam se message jaate rahenge.');
  L.push('  6. Police me likhit complaint do (IMEI number ke saath, bill se milega).');
  L.push('  7. Sabse aakhir me: jis-jis app me login tha, unke password badlo (email, bank, social).');
  L.push('');
  L.push('  Phone mil jaye to bhi: SIM naya lo, password badlo, aur bank ko batao.');
  L.push('  Dhyan: "aapka phone mil gaya, paisa bhejo" - yeh doosra dhokha hai. Sirf police/company se lo.');
  return L.join('\n');
});

auto('kyc-request-check', 'KYC ka bahana', 'Bank KYC ke naam par kya maanga ja raha hai.', v => {
  const L = ['KYC ka bahana:'];
  let kya = '';
  lines(v).forEach(l => { const m = l.match(/^(kya|maanga|baat)\s*\|?\s*(.+)$/i); if (m) kya = m[2].trim(); else if (!l.includes('|')) kya = l.trim(); });
  L.push('  Maanga ja raha hai: ' + (kya || '________'));
  L.push('');
  L.push('  Bank KYC me phone par kabhi nahi maangta:');
  L.push('  - OTP');
  L.push('  - ATM PIN ya card ka CVV');
  L.push('  - Net banking ka password');
  L.push('  - Poore card ka number (aakhri 4 ank kaafi hote hain)');
  L.push('  - Kisi app ko install karne ke liye');
  L.push('  - Kisi link par jaake form bharne ke liye');
  L.push('');
  L.push('  KYC ke liye bank kya karta hai: branch me bulata hai, ya apne official app me khud karvata hai. Bas.');
  L.push('');
  L.push('  Safe raasta: phone rakho, bank ki official app kholo ya branch jao. Wahan pata chal jayega ki KYC ki zaroorat hai kya.');
  L.push('  "Aaj hi karna hoga warna account band" - yeh daraane wali line hai, dhokhe ki nishani.');
  return L.join('\n');
});
