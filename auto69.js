/* Zama OS - batch 69: new unique rows #611-#620 (purani cheez kharidna / mol-tol) */
function zdate69(s) {
  const m = String(s).match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);
  if (!m) return null;
  const y = m[3] ? (Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3])) : new Date().getFullYear();
  const d = new Date(y, Number(m[2]) - 1, Number(m[1]));
  return isNaN(d.getTime()) ? null : d;
}
function zdmy69(d) { return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }

auto('bargain-lines', 'Mol-tol ke line', 'Dukandar se daam kam karane ki baatein.', v => {
  const L = ['Mol-tol ke line:'];
  let item = 'cheez';
  lines(v).forEach(l => { const m = l.match(/^(cheez|item|saman)\s*\|?\s*(.+)$/i); if (m) item = m[2].trim(); });
  L.push('  Cheez: ' + item);
  L.push('');
  L.push('  Yeh 6 line bolo, tarteeb se:');
  L.push('  1. "Iska aakhri daam kya hoga?" - pehla daam kabhi nahi do.');
  L.push('  2. "Nakad de raha hoon, thoda kam karo."');
  L.push('  3. "Bahar wale dukan par itna hai" - sach ho to hi bolo.');
  L.push('  4. "Chhoti kami hai" - koi ek asli kami batao.');
  L.push('  5. "Itne me de do, warna main aage dekh loon." - keh ke ruk jao, chale jao.');
  L.push('  6. Chale jao. Aadhe case me peeche se awaaz aati hai.');
  L.push('');
  L.push('  Yaad rakho: 10% se zyada mol-tol dukandar ko bura lagta hai. Pehle poocho, phir bolo. Bill zaroor lo.');
  return L.join('\n');
});

auto('used-phone-check', 'Purana phone check', 'Second-hand phone kharidne se pehle 10 test.', v => {
  const L = ['Purana phone check:'];
  let price = 0;
  lines(v).forEach(l => { const m = l.match(/^(daam|price|kimat)\s*\|?\s*(\d+)/i); if (m) price = Number(m[2]); });
  L.push('  Yeh 10 cheezein khud check karo, 5 minute lagenge:');
  L.push('  1. Battery: 100% karke 20 minute chalao - 5% se zyada gire to battery kharab.');
  L.push('  2. Screen: safed photo kholo, kone-kone dekho - line ya daag?');
  L.push('  3. Charging: charger lagao, % badh raha hai? Cable hilao.');
  L.push('  4. Camera: aage-peeche dono se photo, dhuaan ya daag?');
  L.push('  5. Speaker aur mic: call karo, awaaz dono taraf.');
  L.push('  6. Wi-Fi aur SIM: dono chalao, net chal raha hai?');
  L.push('  7. Buttons: power, volume, sab dabao.');
  L.push('  8. Settings > About: IMEI, RAM, storage - jo bola tha wahi hai?');
  L.push('  9. Reset: "Factory reset" karke dekho - account lock (FRP) laga hai kya? Lagaa ho to mat lo.');
  L.push('  10. Bill aur box: kharidne ka bill maango, warranty card dekho.');
  L.push('');
  if (price) L.push('  Daam: ' + price + ' rupaye - bill ke bina aadha hi dena chahiye. Naya sasta model kitne ka hai, wo bhi dekh lo.');
  L.push('  Paisa dene se pehle phone apne naam par chalu karke dekho, phir paisa do. Kisi ajnabi ke ghar par akela mat jao.');
  return L.join('\n');
});

auto('warranty-check', 'Warranty kab tak', 'Bill ki tarikh aur warranty mahine - kab tak chalu hai.', v => {
  const L = ['Warranty kab tak:'];
  let bought = null, months = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kharida|bill|tarikh|date)\s*\|?\s*(.+)$/i);
    if (m) { bought = zdate69(m[2]); return; }
    m = t.match(/^(warranty|guarantee)\s*\|?\s*(\d+)/i);
    if (m) { months = Number(m[2]); return; }
  });
  if (!bought || !months) { L.push('  "kharida | 10/06/2026", "warranty | 12" lines do (mahine me).'); return L.join('\n'); }
  const end = new Date(bought.getTime());
  end.setMonth(end.getMonth() + months);
  const now = new Date();
  const days = Math.round((end - now) / 86400000);
  L.push('  Kharida: ' + zdmy69(bought) + ' | warranty: ' + months + ' mahine');
  L.push('  Warranty khatam: ' + zdmy69(end));
  if (days > 0) {
    L.push('  Bache: ' + days + ' din (' + (Math.round(days / 30 * 10) / 10) + ' mahine)');
    L.push('  Abhi kharabi hai to isi mahine theek karwa lo - warranty me free hota hai.');
  } else {
    L.push('  Warranty ' + Math.abs(days) + ' din pehle khatam ho gayi.');
    L.push('  Repair ka kharcha khud ka lagega - naya lene se pehle repair ka daam poochh lo.');
  }
  L.push('');
  L.push('  Bill aur warranty card sambhal ke rakho. Bill ke bina company kaam nahi karti.');
  return L.join('\n');
});

auto('deposit-advance', 'Advance ka hisaab', 'Kiraya ya advance - kitna dena hai aur receipt par kya likhna.', v => {
  const L = ['Advance ka hisaab:'];
  let rent = 0, adv = 0, months = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kiraya|rent|mahina)\s*\|?\s*(\d+)/i); if (m) { rent = Number(m[2]); return; }
    m = t.match(/^(advance|deposit)\s*\|?\s*(\d+)/i); if (m) { adv = Number(m[2]); return; }
    m = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i); if (m) { months = Number(m[2]); return; }
  });
  if (!rent) { L.push('  "kiraya | 5000", "advance | 10000" ya "mahine | 2" lines do.'); return L.join('\n'); }
  if (!adv && months) adv = rent * months;
  if (!adv) { L.push('  "kiraya | 5000" ke saath "advance | 10000" ya "mahine | 2" bhi do.'); return L.join('\n'); }
  L.push('  Kiraya: ' + rent + ' rupaye mahina | advance: ' + adv + ' (' + (Math.round(adv / rent * 10) / 10) + ' mahine ka)');
  L.push('  Pehli baar dena: ' + (adv + rent) + ' rupaye (advance + pehla mahina)');
  L.push('');
  L.push('  Receipt par yeh likhwao:');
  L.push('  1. Kitna paisa mila - ank aur shabdon me.');
  L.push('  2. Kis mahine ka kiraya, aur advance kitna.');
  L.push('  3. Makaan ka poora pata.');
  L.push('  4. Advance kab wapas milega (khali karne par, kitne din me).');
  L.push('  5. Malik ka naam, phone, aur aaj ki tarikh.');
  L.push('  6. Dono ke sign.');
  L.push('');
  L.push('  Advance hamesha bank/UPI se do - record rehta hai. Cash ho to receipt zaroori hai.');
  return L.join('\n');
});

auto('price-compare', 'Teen dukan ka daam', 'Ek hi cheez ka daam teen jagah - kahan sasta.', v => {
  const L = ['Teen dukan ka daam:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^\d.]/g, ''));
    if (!n) return;
    rows.push([p[0], n]);
  });
  if (rows.length < 2) { L.push('  "dukan A | 1200" jaisi 2-3 lines do.'); return L.join('\n'); }
  rows.sort((a, b) => a[1] - b[1]);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r[0] + ': ' + r[1] + ' rupaye'));
  const low = rows[0], high = rows[rows.length - 1];
  L.push('');
  L.push('  Sabse sasta: ' + low[0] + ' (' + low[1] + ') | sabse mehnga: ' + high[0] + ' (' + high[1] + ')');
  L.push('  Farq: ' + (high[1] - low[1]) + ' rupaye (' + Math.round((high[1] - low[1]) / high[1] * 100) + '%)');
  L.push('');
  L.push('  Mehnge wale se poocho: "' + low[0] + ' par itna hai, aap itne me de denge?" - bahut baar daam gir jata hai.');
  L.push('  Sirf daam mat dekho - bill, warranty aur dukan ka bharosa bhi dekho.');
  return L.join('\n');
});

auto('repair-or-buy', 'Theek karwao ya naya', 'Repair ka kharcha aur naye ka daam - kya theek hai.', v => {
  const L = ['Theek karwao ya naya:'];
  let rep = 0, neu = 0, age = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(repair|theek)\s*\|?\s*(\d+)/i); if (m) { rep = Number(m[2]); return; }
    m = t.match(/^(naya|new)\s*\|?\s*(\d+)/i); if (m) { neu = Number(m[2]); return; }
    m = t.match(/^(purana|age|mahina)\s*\|?\s*(\d+)/i); if (m) { age = Number(m[2]); return; }
  });
  if (!rep || !neu) { L.push('  "repair | 1200", "naya | 4500" lines do. "purana | 18" (mahine) bhi.'); return L.join('\n'); }
  const pct = Math.round(rep / neu * 100);
  L.push('  Repair: ' + rep + ' | naya: ' + neu + ' -> repair naye ka ' + pct + '%');
  if (age) L.push('  Purani cheez: ' + age + ' mahine');
  L.push('');
  if (pct <= 30) L.push('  Theek karwao. ' + pct + '% me kaam chal jayega, naya lene ki zaroorat nahi.');
  else if (pct <= 55) L.push('  Soch lo. ' + pct + '% kharcha hai' + (age >= 24 ? ' aur cheez bhi purani hai' : '') + ' - do jagah se repair ka daam poochho.');
  else L.push('  Naya lena behtar. Repair me hi ' + pct + '% nikal raha hai, phir bhi purani cheez rahegi.');
  L.push('  Repair karane se pehle poocho: kitne din ki guarantee, aur kitne din lagega.');
  return L.join('\n');
});

auto('bill-total-check', 'Bill ka hisaab', 'Dukan ke bill me kitna jyada laga - jaanch.', v => {
  const L = ['Bill ka hisaab:'];
  let charged = 0; const items = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(billa|bill|total)\s*\|?\s*(\d+)/i);
    if (m) { charged = Number(m[2]); return; }
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 3) {
      const q = Number(p[1].replace(/[^\d.]/g, '')), r = Number(p[2].replace(/[^\d.]/g, ''));
      if (q && r) items.push([p[0], q, r, q * r]);
    }
  });
  if (!items.length) { L.push('  "cheeni | 2 | 45" jaisi lines do (cheez | kitna | ek ka daam). "billa | 500" bhi.'); return L.join('\n'); }
  let sum = 0;
  items.forEach(i => { sum += i[3]; L.push('  ' + i[0] + ': ' + i[1] + ' x ' + i[2] + ' = ' + i[3]); });
  L.push('');
  L.push('  Khud ka jod: ' + sum + ' rupaye');
  if (charged) {
    L.push('  Bill par: ' + charged + ' rupaye');
    const diff = charged - sum;
    if (diff > 0) L.push('  ' + diff + ' rupaye ZYADA laga hai - dukandar se poocho.');
    else if (diff < 0) L.push('  ' + Math.abs(diff) + ' rupaye kam laga hai - check karo, koi cheez chhoot gayi ho.');
    else L.push('  Hisaab sahi hai. Bilkul barabar.');
  } else {
    L.push('  Bill par jo total hai wo "billa | 500" likh do - phir farq dikhega.');
  }
  L.push('');
  L.push('  Dukan par khade khade jodo, ghar aake nahi. Bill me har cheez ki line honi chahiye.');
  return L.join('\n');
});

auto('seller-questions', 'Seller se sawal', 'Purani cheez bechne wale se 10 sawal.', v => {
  const L = ['Seller se sawal:'];
  let item = 'cheez';
  lines(v).forEach(l => { const m = l.match(/^(cheez|item|saman)\s*\|?\s*(.+)$/i); if (m) item = m[2].trim(); });
  L.push('  Cheez: ' + item);
  L.push('');
  L.push('  1. Kitne saal purani hai? Bill hai?');
  L.push('  2. Koi repair karwaya? Kya-kya badla?');
  L.push('  3. Aap kyun bech rahe ho?');
  L.push('  4. Warranty bachi hai? Card hai?');
  L.push('  5. Koi kami hai jo aap bata dena chahenge?');
  L.push('  6. Aapke paas kitne din se hai? Roz chalti hai?');
  L.push('  7. Daam kya aakhri hai, nakad par?');
  L.push('  8. Main apne mechanic/chhote bhai ko dikha sakta hoon?');
  L.push('  9. Paisa dene par receipt likh denge? Aapka naam aur phone?');
  L.push('  10. Do-teen din me koi dikkat aayi to wapas/repair karwa denge?');
  L.push('');
  L.push('  Jo sawal ka jawab nahi de, usse mat lo. Jaldi mat karo - purani cheez roz milti hai.');
  L.push('  Akela ajnabi se milne mat jao, din ki roshni me public jagah par milo.');
  return L.join('\n');
});

auto('return-window', 'Wapas karne ki tarikh', 'Kharida hua maal kab tak wapas ho sakta hai.', v => {
  const L = ['Wapas karne ki tarikh:'];
  let bought = null, days = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kharida|bill|tarikh|date)\s*\|?\s*(.+)$/i);
    if (m) { bought = zdate69(m[2]); return; }
    m = t.match(/^(din|days|wapas)\s*\|?\s*(\d+)/i);
    if (m) { days = Number(m[2]); return; }
  });
  if (!bought || !days) { L.push('  "kharida | 10/12/2026", "din | 7" lines do.'); return L.join('\n'); }
  const end = new Date(bought.getTime()); end.setDate(end.getDate() + days);
  const now = new Date();
  const left = Math.round((end - now) / 86400000);
  L.push('  Kharida: ' + zdmy69(bought) + ' | ' + days + ' din ki chhoot');
  L.push('  Aakhri din: ' + zdmy69(end));
  if (left > 0) L.push('  Bache: ' + left + ' din. Test karo aur zaroorat ho to abhi le jao.');
  else if (left === 0) L.push('  Aaj aakhri din hai - aaj hi le jao, kal nahi manenge.');
  else L.push('  ' + Math.abs(left) + ' din pehle khatam ho gaya. Ab sirf dukandar ki marzi hai.');
  L.push('');
  L.push('  Shart: bill, packing aur cheez ka saaman sahi hona chahiye. Cheez ka dabba phenko mat.');
  return L.join('\n');
});

auto('receipt-write', 'Receipt likhwao', 'Purani cheez kharidne-bechne par receipt ka text.', v => {
  const L = ['Receipt likhwao:'];
  let seller = '', buyer = '', item = '', price = '', day = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(bechne|seller|bechnewala)\s*\|?\s*(.+)$/i); if (m) { seller = m[2].trim(); return; }
    m = t.match(/^(kharidne|buyer|kharidnewala)\s*\|?\s*(.+)$/i); if (m) { buyer = m[2].trim(); return; }
    m = t.match(/^(cheez|item|saman)\s*\|?\s*(.+)$/i); if (m) { item = m[2].trim(); return; }
    m = t.match(/^(daam|price|rakam)\s*\|?\s*(\d+)/i); if (m) { price = m[2]; return; }
    m = t.match(/^(din|tarikh|date)\s*\|?\s*(.+)$/i); if (m) { day = m[2].trim(); return; }
  });
  const today = day || zdmy69(new Date());
  L.push('  ----------------------------------');
  L.push('  BIKRI KI PARCHI');
  L.push('  Tarikh: ' + today);
  L.push('  Bechne wala: ' + (seller || '______________') + '  (phone: ____________)');
  L.push('  Kharidne wala: ' + (buyer || '______________') + '  (phone: ____________)');
  L.push('  Cheez: ' + (item || '______________'));
  L.push('  Daam: ' + (price ? price + ' rupaye' : '______ rupaye') + ' nakad mile.');
  L.push('  Halat: jaisi hai waisi dikhayi gayi, jaanch ke liye li gayi.');
  L.push('  Wapas: ______ din ke andar isi halat me. (dono ki marzi)');
  L.push('  Bechne wala ka sign: __________');
  L.push('  Kharidne wala ka sign: ________');
  L.push('  ----------------------------------');
  L.push('');
  L.push('  Do copy banao, dono par sign. Cheez le jaane se pehle hi likhwao - baad me koi nahi likhta.');
  L.push('  Ye purani cheez ke liye hai. Naye maal ka dukan ka pakka bill hi kaam aata hai.');
  return L.join('\n');
});
