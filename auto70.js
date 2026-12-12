/* Zama OS - batch 70: new unique rows #621-#630 (online bechna: listing se order tak) */
auto('listing-title', 'Listing ka title', 'Purani cheez bechne ke liye title aur description.', v => {
  const L = ['Listing ka title:'];
  let item = '', cond = '', age = '', price = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(cheez|item|saman)\s*\|?\s*(.+)$/i); if (m) { item = m[2].trim(); return; }
    m = t.match(/^(halat|condition)\s*\|?\s*(.+)$/i); if (m) { cond = m[2].trim(); return; }
    m = t.match(/^(kitna\s*purana|purana|age)\s*\|?\s*(.+)$/i); if (m) { age = m[2].trim(); return; }
    m = t.match(/^(daam|price|kimat)\s*\|?\s*(\d+)/i); if (m) { price = m[2]; return; }
  });
  if (!item) { L.push('  "cheez | Samsung J7", "halat | theek", "purana | 3 saal", "daam | 3500" lines do.'); return L.join('\n'); }
  const head = [item, cond || 'theek halat', age ? age + ' purana' : '', price ? 'Rs ' + price : ''].filter(Boolean).join(' | ');
  L.push('  Title (60 akshar se kam):');
  L.push('  ' + head.slice(0, 70));
  L.push('');
  L.push('  Description:');
  L.push('  ' + item + ' bech raha hoon. Halat: ' + (cond || 'theek') + (age ? ', ' + age + ' purana' : '') + '.');
  L.push('  Sab kuch chalu hai, jaanch ke liye aa sakte ho. Bill: ' + (age ? 'nahi hai' : 'hai') + '.');
  L.push('  Daam: ' + (price ? price + ' rupaye' : '____ rupaye') + ' (thoda mol ho jayega).');
  L.push('  Jagah: ____________ | Call ya WhatsApp: ____________');
  L.push('');
  L.push('  Achhe title ke 3 niyam: company ka naam, model, aur halat. "Achha phone sasta" jaisa title koi nahi kholta.');
  L.push('  Photo me daam mat likho - log sirf daam dekh ke aage badh jate hain.');
  return L.join('\n');
});

auto('listing-photos', 'Listing ki photo', 'Bechne ke liye kaunsi photo kis tarteeb se.', v => {
  const L = ['Listing ki photo:'];
  let item = 'cheez';
  lines(v).forEach(l => { const m = l.match(/^(cheez|item|saman)\s*\|?\s*(.+)$/i); if (m) item = m[2].trim(); });
  L.push('  Cheez: ' + item);
  L.push('');
  L.push('  Yeh 6 photo, isi tarteeb se (pehli photo sabse zaroori):');
  L.push('  1. Poori cheez, saaf aage se, din ki roshni me.');
  L.push('  2. Peeche ka hissa.');
  L.push('  3. Kami ya kharish jo bhi hai - chhupa mat, dikha do.');
  L.push('  4. Chalu hote hue (screen, button, light - jo bhi ho).');
  L.push('  5. Naap ke liye - phone ya hath ke saath.');
  L.push('  6. Bill, box, ya jo saaman saath hai.');
  L.push('');
  L.push('  Photo ke niyam: din ki roshni, bina flash, saaf background (deewar ya kapda), phone seedha, koi ungli frame me nahi.');
  L.push('  Photo me apna ghar, naam, ya document mat dikhao. Nakli log usi se pehchante hain.');
  return L.join('\n');
});

auto('listing-check', 'Post karne se pehle', 'Listing daalne se pehle 10 cheezein jaanch lo.', v => {
  const L = ['Post karne se pehle:'];
  let item = '', price = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(cheez|item|saman)\s*\|?\s*(.+)$/i); if (m) { item = m[2].trim(); return; }
    m = t.match(/^(daam|price|kimat)\s*\|?\s*(\d+)/i); if (m) { price = m[2]; return; }
  });
  L.push('  Cheez: ' + (item || '________') + (price ? ' | daam: ' + price : ''));
  L.push('');
  L.push('  1. Title me company, model aur halat - teen cheezein hain?');
  L.push('  2. Kam se kam 4 photo, din ki roshni me?');
  L.push('  3. Kami likhi hai? (Chhupane se return hoti hai.)');
  L.push('  4. Daam aas-paas ki listing se dekha hai?');
  L.push('  5. Jagah sirf mohalla likha hai, ghar ka poora pata nahi?');
  L.push('  6. Number WhatsApp par hai, OTP kisi ko nahi dena - yeh yaad hai?');
  L.push('  7. "Pehle paisa, phir cheez" - advance ka wada?');
  L.push('  8. Kharidne wale ko ghar par akele nahi bula rahe?');
  L.push('  9. Bill ya warranty jo hai, saath dikha rahe ho?');
  L.push('  10. Ek hi cheez do jagah post kar rahe ho to daam same hai?');
  L.push('');
  L.push('  Dhyan: koi "army wala hoon, advance bhej raha hoon, yeh link kholo" bole to wo dhokha hai. Link mat kholo, OTP mat do.');
  return L.join('\n');
});

auto('buyer-replies', 'Kharidne wale ko jawab', 'Buyer ke aam sawalon ke taiyar jawab.', v => {
  const L = ['Kharidne wale ko jawab:'];
  let price = 0, low = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(daam|price|kimat)\s*\|?\s*(\d+)/i); if (m) { price = Number(m[2]); return; }
    m = t.match(/^(kam\s*se\s*kam|low|aakhri)\s*\|?\s*(\d+)/i); if (m) { low = Number(m[2]); return; }
  });
  if (!price) { L.push('  "daam | 3500", "kam se kam | 3000" lines do.'); return L.join('\n'); }
  if (!low) low = Math.round(price * 0.85 / 50) * 50;
  L.push('  Daam: ' + price + ' | kam se kam: ' + low);
  L.push('');
  L.push('  "Available hai?" -> "Haan bhai, hai. Kab dekhna chahoge?"');
  L.push('  "Last price?" -> "' + low + ' se neeche nahi ja sakta. Dekh lo, phir baat karo."');
  L.push('  "Bahut mehnga hai" -> "Aap batao kitne tak. Main ' + low + ' se kam nahi kar sakta."');
  L.push('  "COD milega?" -> "Nakad par ' + low + ' tak kar dunga. Online paisa pehle, phir bhej dunga."');
  L.push('  "Ghar aa sakta hoon?" -> "Haan, shaam ko public jagah par mil lete hain - market ke paas."');
  L.push('  "Aap pehle bhejo" -> "Nahi bhai, pehle paisa phir cheez. Kisi ko bhi advance nahi bhejta."');
  L.push('  "Koi aur bhi le raha hai?" -> sach bolo. Jhooth se deal bigadti hai.');
  L.push('');
  L.push('  Jo 3 din se sirf "last price" poochh raha hai aur kuch nahi, usko chhod do. Wo kharidne wala nahi hai.');
  return L.join('\n');
});

auto('buyer-questions-ask', 'Buyer se poochho', 'Maal bhejne se pehle kharidne wale se 8 sawal.', v => {
  const L = ['Maal bhejne se pehle poochho:'];
  let item = 'cheez', price = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(cheez|item|saman)\s*\|?\s*(.+)$/i); if (m) { item = m[2].trim(); return; }
    m = t.match(/^(daam|price|kimat)\s*\|?\s*(\d+)/i); if (m) { price = m[2]; return; }
  });
  L.push('  Cheez: ' + item + (price ? ' | daam: ' + price : ''));
  L.push('');
  L.push('  1. Poora pata likh ke bhejo - makaan number, gali, landmark, pin code.');
  L.push('  2. Phone number wahi hai jisse baat ho rahi hai?');
  L.push('  3. Paisa kaise de rahe ho - UPI, bank, ya COD?');
  L.push('  4. COD hai to courier wale ko paisa dene ko taiyar ho?');
  L.push('  5. Cheez khol ke dekhna hai ya band dabbe me?');
  L.push('  6. Koi aur cheez bhi chahiye (charger, cover)?');
  L.push('  7. Wapas karna ho to kitne din me karoge?');
  L.push('  8. Apna naam bata do, packet par likhna hai.');
  L.push('');
  L.push('  Address copy-paste lo, apne kaan se mat likho. Ek akshar galat hua to packet wapas aata hai aur courier ka paisa tumhara jata hai.');
  L.push('  Paisa aane se pehle cheez mat bhejo - "screenshot bhej diya hai" ka koi bharosa nahi.');
  return L.join('\n');
});

auto('cod-vs-prepaid', 'COD ya pehle paisa', 'Cash on delivery aur pehle paise me kya farq.', v => {
  const L = ['COD ya pehle paisa:'];
  let price = 0, courier = 0, orders = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(daam|price|kimat)\s*\|?\s*(\d+)/i); if (m) { price = Number(m[2]); return; }
    m = t.match(/^(courier|bhejne|shipping)\s*\|?\s*(\d+)/i); if (m) { courier = Number(m[2]); return; }
    m = t.match(/^(order|kitne)\s*\|?\s*(\d+)/i); if (m) { orders = Number(m[2]); return; }
  });
  if (!price) { L.push('  "daam | 800", "courier | 60", "order | 5" lines do.'); return L.join('\n'); }
  const prepaidIn = price * orders - courier * orders;
  const codIn = price * (orders - 1) - courier * orders;
  L.push('  Daam ' + price + ' | courier ' + courier + ' | ' + orders + ' order');
  L.push('');
  L.push('  Pehle paisa: ' + orders + ' order x ' + price + ' - ' + (courier * orders) + ' courier = ' + prepaidIn + ' rupaye pakka.');
  L.push('  COD: agar 1 order wapas aa gaya to ' + codIn + ' rupaye (aur cheez doosri baar bhejne ka kharcha alag).');
  L.push('');
  L.push('  Seedhi baat: COD me wapas aane ka khatra sabse bada hai. Naye buyer ko COD de sakte ho, par pehle:');
  L.push('  1. Phone par baat karo, address confirm karo.');
  L.push('  2. Advance kam se kam courier ke barabar lo.');
  L.push('  3. Mehnge order me COD mat do.');
  L.push('');
  L.push('  Purane, baat kar chuke buyer ko pehle paisa hi theek hai. Paisa aane ke baad hi packet bhejo.');
  return L.join('\n');
});

auto('packing-check', 'Packing ki jaanch', 'Cheez bhejne se pehle packing kaise karni hai.', v => {
  const L = ['Packing ki jaanch:'];
  let item = '', type = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(cheez|item|saman)\s*\|?\s*(.+)$/i); if (m) { item = m[2].trim(); return; }
    m = t.match(/^(kism|type|kaisaa)\s*\|?\s*(.+)$/i); if (m) { type = m[2].trim().toLowerCase(); return; }
  });
  L.push('  Cheez: ' + (item || '________') + (type ? ' | kism: ' + type : ''));
  L.push('');
  L.push('  Har packet me:');
  L.push('  1. Cheez par bubble wrap ya kapda - 2 layer.');
  L.push('  2. Khali jagah me kagaz bharo, andar hilna nahi chahiye.');
  L.push('  3. Dabba tape se chaaron taraf se band.');
  L.push('  4. Upar naam, poora pata, pin code, phone - bade akshar me.');
  L.push('  5. Andar ek parchi: apna naam, phone, aur order ki cheez.');
  L.push('  6. Bhejne se pehle packet ki photo - saboot rehta hai.');
  L.push('');
  if (/mobile|phone|glass|laptop|tv|screen/.test(type + ' ' + item)) L.push('  Nazuk cheez: dabbe me thermocol, aur "FRAGILE" likho. Courier wale fenkte hain.');
  else if (/kapda|cloth|shirt|saree/.test(type + ' ' + item)) L.push('  Kapde: polythene me daal ke hawa nikaal do, phir dabbe me. Gili se bachao.');
  else if (/book|kitab|paper/.test(type + ' ' + item)) L.push('  Kitab: plastic me lapeto, kone me gatta, phir dabba. Barish me kharab hoti hai.');
  L.push('  Bhejne ke baad tracking number likh lo aur buyer ko bhejo - dono ko chain milti hai.');
  return L.join('\n');
});

auto('shipping-cost-split', 'Courier ka paisa kaun de', 'Daam me courier jodna hai ya alag lena.', v => {
  const L = ['Courier ka paisa kaun de:'];
  let price = 0, courier = 0, cost = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(daam|price|kimat)\s*\|?\s*(\d+)/i); if (m) { price = Number(m[2]); return; }
    m = t.match(/^(courier|shipping)\s*\|?\s*(\d+)/i); if (m) { courier = Number(m[2]); return; }
    m = t.match(/^(lagat|cost|kharcha)\s*\|?\s*(\d+)/i); if (m) { cost = Number(m[2]); return; }
  });
  if (!price) { L.push('  "daam | 800", "courier | 60", "lagat | 500" lines do.'); return L.join('\n'); }
  L.push('  Daam: ' + price + ' | courier: ' + courier + (cost ? ' | cheez ki lagat: ' + cost : ''));
  L.push('');
  L.push('  Aapke haath me: ' + (price - courier - cost) + ' rupaye (daam - courier' + (cost ? ' - lagat' : '') + ')');
  L.push('');
  L.push('  Do tareeke:');
  L.push('  1. Daam me courier jod do: "' + (price + courier) + ' rupaye, courier saath". Buyer ko mehnga lagta hai par jhagda nahi.');
  L.push('  2. Courier alag: "' + price + ' + ' + courier + ' courier". Buyer ko sasta lagta hai.');
  L.push('');
  L.push('  Listing me pehle se likh do kaun dega. Baad me bologe to buyer bura maanta hai aur order cancel kar deta hai.');
  L.push('  Bhaari cheez me courier badh jata hai - bhejne se pehle courier ki dukan par wazan karwa lo.');
  return L.join('\n');
});

auto('order-tracker', 'Order ka hisaab', 'Bheje hue order kahan atke hain.', v => {
  const L = ['Order ka hisaab:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    rows.push({ item: p[0], buyer: p[1] || '', day: p[2] || '', st: (p[3] || 'bheja').toLowerCase() });
  });
  if (!rows.length) { L.push('  "cheez | buyer | 10/12 | bheja" jaisi lines do.'); L.push('  Status: bheja, raste me, pahuncha, paisa mila, wapas.'); return L.join('\n'); }
  const count = {};
  rows.forEach(r => { count[r.st] = (count[r.st] || 0) + 1; });
  L.push('  Total ' + rows.length + ' order');
  Object.keys(count).forEach(k => L.push('  ' + k + ': ' + count[k]));
  L.push('');
  const open = rows.filter(r => !/paisa mila|wapas/.test(r.st));
  if (open.length) {
    L.push('  Khula (' + open.length + '):');
    open.slice(0, 12).forEach(r => L.push('    ' + r.item + ' - ' + (r.buyer || '?') + (r.day ? ' - ' + r.day : '') + ' - ' + r.st));
    L.push('');
    L.push('  Har khule order ka tracking number courier ki site par daal ke dekho. 7 din se zyada atka ho to courier ko phone karo.');
    L.push('  Paisa mila par status purana hai to "paisa mila" likh do - warna hisaab galat rahega.');
  } else L.push('  Koi order khula nahi - sab ka paisa aa gaya.');
  L.push('');
  L.push('  Ek hi jagah likho: cheez, buyer, tarikh, status. Yaad par bharosa mat karo.');
  return L.join('\n');
});

auto('return-loss', 'Return ka nuksan', 'Order wapas aaya to kitna paisa jata hai.', v => {
  const L = ['Return ka nuksan:'];
  let price = 0, courier = 0, cost = 0, pack = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(daam|price|kimat)\s*\|?\s*(\d+)/i); if (m) { price = Number(m[2]); return; }
    m = t.match(/^(courier|shipping)\s*\|?\s*(\d+)/i); if (m) { courier = Number(m[2]); return; }
    m = t.match(/^(lagat|cost|kharcha)\s*\|?\s*(\d+)/i); if (m) { cost = Number(m[2]); return; }
    m = t.match(/^(packing|dabba|pack)\s*\|?\s*(\d+)/i); if (m) { pack = Number(m[2]); return; }
  });
  if (!price) { L.push('  "daam | 800", "courier | 60", "lagat | 500", "packing | 20" lines do.'); return L.join('\n'); }
  const out = courier + pack, back = courier;
  const loss = out + back;
  const perOrder = Math.max(1, price - cost - courier - pack);
  L.push('  Daam ' + price + ' | courier ' + courier + ' | packing ' + pack + (cost ? ' | lagat ' + cost : ''));
  L.push('');
  L.push('  Ek return par kharcha: bhejne ka ' + out + ' + wapas aane ka ' + back + ' = ' + loss + ' rupaye');
  if (cost) L.push('  Aur cheez purani ho gayi - ' + cost + ' ki lagat wahi ki wahi.');
  L.push('  ' + loss + ' rupaye ka nuksan poora karne ke liye ' + Math.ceil(loss / perOrder) + ' order aur chahiye.');
  L.push('');
  L.push('  Return kam karne ke 4 tareeke:');
  L.push('  1. Photo me kami saaf dikhao - baad me shikayat kam.');
  L.push('  2. Naap likho (inch/cm), andaza mat lagwao.');
  L.push('  3. Bhejne se pehle buyer se address aur cheez confirm karo.');
  L.push('  4. Nazuk cheez me extra packing - tootne par return pakka.');
  return L.join('\n');
});
