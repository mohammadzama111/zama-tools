/* Zama OS - batch 63: new unique rows #551-#560 (kiraaya ka hisaab) */
auto('rent-share', 'Rent share', 'Kiraaya aur log - kis ko kitna dena hai (kamre ke hisaab se).', v => {
  const L = ['Rent share:'];
  let rent = 0; const rows = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kiraaya|rent)\s*\|?\s*([0-9.]+)/i);
    if (a) { rent = Number(a[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const share = Number((p[1] || '1').replace(/[^0-9.]/g, '')) || 1;
    if (!p[0]) return;
    rows.push({ n: p[0], s: share });
  });
  if (!rent || !rows.length) { L.push('  "kiraaya | 6000" aur phir: Ali | 1   (share)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.s, 0);
  const per = rent / tot;
  L.push('  Kiraaya: Rs ' + rent + ' | share: ' + tot);
  rows.forEach(r => L.push('  - ' + r.n + ' (' + r.s + ' share): Rs ' + Math.round(r.s * per)));
  L.push('');
  L.push('Ek share: Rs ' + Math.round(per) + '. Yaad rakho: bade kamre wala zyada de - warna baad me shikayat hoti hai.');
  return L.join('\n');
});

auto('deposit-return', 'Deposit return', 'Deposit, katauti aur kitna wapas milega.', v => {
  const L = ['Deposit return:'];
  let deposit = 0, rent = 0, damage = 0, unpaid = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(deposit|advance)\s*\|?\s*([0-9.]+)/i);
    if (a) { deposit = Number(a[2]); return; }
    const b = t.match(/^(kiraaya|rent)\s*\|?\s*([0-9.]+)/i);
    if (b) { rent = Number(b[2]); return; }
    const c = t.match(/^(nuksan|damage)\s*\|?\s*([0-9.]+)/i);
    if (c) { damage = Number(c[2]); return; }
    const d = t.match(/^(baaki|unpaid|baki)\s*\|?\s*([0-9.]+)/i);
    if (d) { unpaid = Number(d[2]); return; }
  });
  if (!deposit) { L.push('  "deposit | 12000", "kiraaya | 6000", "nuksan | 500", "baaki | 0" lines do.'); return L.join('\n'); }
  const cuts = damage + unpaid;
  const back = deposit - cuts;
  L.push('  Deposit: Rs ' + deposit + (rent ? ' (kiraaya Rs ' + rent + ' = ' + (Math.round(deposit / rent * 10) / 10) + ' mahine)' : ''));
  L.push('  Katauti: nuksan Rs ' + damage + ' + baaki kiraaya Rs ' + unpaid + ' = Rs ' + cuts);
  L.push('  Wapas milega: Rs ' + back);
  L.push('');
  L.push(back < deposit * 0.7 ? 'Aadhe se zyada katauti ho rahi hai - likh kar lo ki kaun sa nuksan hai.' : 'Theek hai.');
  L.push('Yaad rakho: ghar chhodne se pehle photo lo - deewar, bartan aur meter ki.');
  return L.join('\n');
});

auto('rent-per-sqft', 'Rent per sq ft', 'Kiraaya aur jagah - per sq ft ka rate.', v => {
  const L = ['Rent per sq ft:'];
  let rent = 0, len = 0, wid = 0, area = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kiraaya|rent)\s*\|?\s*([0-9.]+)/i);
    if (a) { rent = Number(a[2]); return; }
    const b = t.match(/^(area|jagah)\s*\|?\s*([0-9.]+)/i);
    if (b) { area = Number(b[2]); return; }
    const c = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (c) { len = Number(c[2]); return; }
    const d = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (d) { wid = Number(d[2]); return; }
  });
  if (!area && len && wid) area = len * wid;
  if (!rent || !area) { L.push('  "kiraaya | 6000" aur "area | 300" (sq ft) likho, ya lambi/chaudi.'); return L.join('\n'); }
  L.push('  Kiraaya: Rs ' + rent + ' | jagah: ' + area + ' sq ft');
  L.push('  Per sq ft: Rs ' + (Math.round(rent / area * 100) / 100));
  L.push('  Per 100 sq ft: Rs ' + Math.round(rent / area * 100));
  L.push('');
  L.push('Yaad rakho: doosre ghar se tulna karo - per sq ft rate se pata chalta hai mahnga hai ya nahi.');
  return L.join('\n');
});

auto('rent-vs-income', 'Rent vs income', 'Kiraaya aur kamai - kitna hissa kiraaye me ja raha hai.', v => {
  const L = ['Rent vs income:'];
  let rent = 0, income = 0, bills = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kiraaya|rent)\s*\|?\s*([0-9.]+)/i);
    if (a) { rent = Number(a[2]); return; }
    const b = t.match(/^(kamai|income|tankha|salary)\s*\|?\s*([0-9.]+)/i);
    if (b) { income = Number(b[2]); return; }
    const c = t.match(/^(bill|bijli|paani)\s*\|?\s*([0-9.]+)/i);
    if (c) { bills = Number(c[2]); return; }
  });
  if (!rent || !income) { L.push('  "kiraaya | 6000" aur "kamai | 20000" lines do.'); return L.join('\n'); }
  const pct = rent / income * 100;
  const withBills = (rent + bills) / income * 100;
  L.push('  Kiraaya: Rs ' + rent + ' | kamai: Rs ' + income);
  L.push('  Kiraaya: ' + Math.round(pct) + '% kamai ka');
  if (bills) L.push('  Bill ke saath: ' + Math.round(withBills) + '%');
  L.push('  Bachta: Rs ' + Math.round(income - rent - bills));
  L.push('');
  L.push(pct > 40 ? 'Kiraaya bahut zyada hai - 30% se kam rakho to bacha paisa bachta hai.' : pct > 30 ? 'Thoda zyada hai - 30% target rakho.' : 'Theek hai.');
  return L.join('\n');
});

auto('rent-increase', 'Rent increase', 'Purana kiraaya aur badhotri - naya kiraaya aur saal ka asar.', v => {
  const L = ['Rent increase:'];
  let rent = 0, pct = 0, months = 12;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kiraaya|rent|purana)\s*\|?\s*([0-9.]+)/i);
    if (a) { rent = Number(a[2]); return; }
    const b = t.match(/^(badhotri|increase|percent)\s*\|?\s*([0-9.]+)/i);
    if (b) { pct = Number(b[2]); return; }
    const c = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (c) { months = Number(c[2]) || 12; return; }
  });
  if (!rent || !pct) { L.push('  "kiraaya | 6000" aur "badhotri | 10" (%) lines do.'); return L.join('\n'); }
  const diff = rent * pct / 100;
  L.push('  Purana: Rs ' + rent + ' | badhotri: ' + pct + '%');
  L.push('  Naya: Rs ' + Math.round(rent + diff) + ' (+Rs ' + Math.round(diff) + ')');
  L.push('  ' + months + ' mahine me extra: Rs ' + Math.round(diff * months));
  L.push('');
  L.push('Yaad rakho: badhotri par baat karo aur likhwao - zubaani tay hui cheez agle saal badal jati hai.');
  return L.join('\n');
});

auto('notice-period', 'Notice period', 'Kiraaya, notice ke mahine aur kitne din pehle batana hai.', v => {
  const L = ['Notice period:'];
  let rent = 0, months = 1, day = 1, today = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kiraaya|rent)\s*\|?\s*([0-9.]+)/i);
    if (a) { rent = Number(a[2]); return; }
    const b = t.match(/^(notice|mahine)\s*\|?\s*(\d+)/i);
    if (b) { months = Number(b[2]) || 1; return; }
    const c = t.match(/^(tareekh|day)\s*\|?\s*(\d+)/i);
    if (c) { day = Number(c[2]) || 1; return; }
    const d = t.match(/^(aaj|today)\s*\|?\s*(\d+)/i);
    if (d) { today = Number(d[2]); return; }
  });
  if (!rent) { L.push('  "kiraaya | 6000", "notice | 1" (mahina), "tareekh | 1" (kiraya kis tareekh) lines do.'); return L.join('\n'); }
  L.push('  Kiraaya: Rs ' + rent + ' | notice: ' + months + ' mahina');
  L.push('  Batana hai: kiraaya ki tareekh se ' + months * 30 + ' din pehle');
  if (today) {
    const last = day - months * 30;
    L.push('  Aaj ' + today + ' tareekh hai -> ' + (last <= today ? 'abhi bata do, der ho gayi' : (last - today) + ' din bache'));
  }
  L.push('');
  L.push('Yaad rakho: notice likh kar do aur copy rakho - zubaani batane par kiraaya katne ka jhagda hota hai.');
  return L.join('\n');
});

auto('rent-receipt', 'Rent receipts', 'Kitne mahine ka kiraaya diya - receipt ki list.', v => {
  const L = ['Rent receipts:'];
  let rent = 0; const rows = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kiraaya|rent)\s*\|?\s*([0-9.]+)/i);
    if (a) { rent = Number(a[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const amt = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(amt)) return;
    rows.push({ n: p[0], a: amt });
  });
  if (!rows.length) { L.push('  Format: January | 6000   (aur "kiraaya | 6000")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.a, 0);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.a + (rent && r.a !== rent ? ' (alag)' : '')));
  L.push('');
  L.push('Kul diya: Rs ' + tot + ' | ' + rows.length + ' mahine');
  if (rent) L.push('  Poora kiraaya hota to: Rs ' + rent * rows.length + ' | fark: Rs ' + (tot - rent * rows.length));
  L.push('Yaad rakho: har mahine receipt lo - kiraaya katne ya jhagde me yahi kaam aata hai.');
  return L.join('\n');
});

auto('utility-share', 'Utility share', 'Bijli-paani ka bill aur log - kaise baantna hai.', v => {
  const L = ['Utility share:'];
  let bill = 0, people = 0, extra = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(bill|bijli|paani)\s*\|?\s*([0-9.]+)/i);
    if (a) { bill = Number(a[2]); return; }
    const b = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (b) { people = Number(b[2]); return; }
    const c = t.match(/^(extra|AC|cooler)\s*\|?\s*([0-9.]+)/i);
    if (c) { extra = Number(c[2]); return; }
  });
  if (!bill || !people) { L.push('  "bill | 1800" aur "log | 4" lines do.'); return L.join('\n'); }
  const base = bill - extra;
  const each = base / people;
  L.push('  Bill: Rs ' + bill + ' | log: ' + people + (extra ? ' | AC/cooler wala hissa: Rs ' + extra : ''));
  L.push('  Barabar: Rs ' + Math.round(each) + ' per aadmi');
  if (extra) L.push('  AC wale ko: Rs ' + Math.round(each + extra) + ' | baaki ko: Rs ' + Math.round(each));
  L.push('');
  L.push('Yaad rakho: mahine ke shuru me hi tay karo ki AC ka extra kaun dega.');
  return L.join('\n');
});

auto('moving-cost', 'Moving cost', 'Naye ghar me jaane ka kharcha - total.', v => {
  const L = ['Moving cost:'], rows = [];
  let deposit = 0, rent = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(deposit|advance)\s*\|?\s*([0-9.]+)/i);
    if (a) { deposit = Number(a[2]); return; }
    const b = t.match(/^(kiraaya|rent)\s*\|?\s*([0-9.]+)/i);
    if (b) { rent = Number(b[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const c = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(c)) return;
    rows.push({ n: p[0], c });
  });
  if (!rows.length && !deposit) { L.push('  "deposit | 12000" aur phir: tempo | 1500'); return L.join('\n'); }
  let tot = deposit + rent;
  if (deposit) L.push('  Deposit: Rs ' + deposit);
  if (rent) L.push('  Pehla kiraaya: Rs ' + rent);
  rows.forEach(r => { tot += r.c; L.push('  ' + r.n + ': Rs ' + r.c); });
  L.push('');
  L.push('Shuru ka kharcha: Rs ' + tot);
  L.push('Yaad rakho: deposit + 2 mahine ka kiraaya jitna paisa haath me rakho - warna beech me dikkat hoti hai.');
  return L.join('\n');
});

auto('rent-checklist', 'Rent agreement check', 'Ghar lene se pehle kya check karo.', v => {
  const L = ['Rent agreement check:'];
  const items = ['Kiraaya aur deposit likha hai', 'Badhotri kab aur kitni hogi', 'Notice ka time dono taraf', 'Bijli-paani ka bill kaun bharega', 'Meter ka reading aaj ka likha', 'Marammat ka kaam kaun karega', 'Ghar chhodne par deposit kab milega', 'Makan malik ka naam aur number', 'Do gawah ke sign', 'Receipt har mahine milegi'];
  L.push('  Ghar lene se pehle:');
  items.forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  L.push('');
  L.push('Yaad rakho: agreement ki copy dono ke paas rahe - bina copy ke baat manne par bharosa nahi tikta.');
  return L.join('\n');
});
