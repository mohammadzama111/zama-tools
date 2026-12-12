/* Zama OS - batch 39: new unique rows #311-#320 (paisa ka hisaab) */
auto('budget-split', 'Budget split', 'Kamai aur kharch ki lines - kis cheez par kitna ja raha hai, kahan zyada.', v => {
  const L = ['Budget split:'], rows = [];
  let income = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    if (/^(kamai|income|tankha|salary|jebkharch)/i.test(p[0])) { income = n; return; }
    rows.push({ n: p[0], m: n });
  });
  if (!rows.length) { L.push('  Pehli line: kamai | 8000 | phir: khana | 3000'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.m, 0);
  const base = income || tot;
  rows.sort((a, b) => b.m - a.m);
  L.push('  ' + (income ? 'Kamai: Rs ' + income + ' | ' : '') + 'Kharch: Rs ' + tot);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.m + ' (' + Math.round(r.m / base * 100) + '%)'));
  if (income) {
    const left = income - tot;
    L.push('');
    L.push(left >= 0 ? 'Bachta hai: Rs ' + left + ' (' + Math.round(left / income * 100) + '%)' : 'Kharch ' + Math.abs(left) + ' Rs zyada hai kamai se.');
  }
  L.push('Sabse bada kharch: ' + rows[0].n + ' (Rs ' + rows[0].m + '). Yahan se kami karo to sabse jyada fark padega.');
  return L.join('\n');
});

auto('savings-goal', 'Savings goal', 'Kitna chahiye, kitna jama hai, roz/mahine kitna bachata hai - kab poora hoga.', v => {
  const L = ['Savings goal:'];
  let target = 0, saved = 0, perMonth = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(target|chahiye|goal)\s*\|?\s*([0-9.]+)/i);
    if (a) { target = Number(a[2]); return; }
    const b = t.match(/^(jama|saved|hai)\s*\|?\s*([0-9.]+)/i);
    if (b) { saved = Number(b[2]); return; }
    const c = t.match(/^(mahine|month|roz)\s*\|?\s*([0-9.]+)/i);
    if (c) { perMonth = Number(c[2]) * (/roz/i.test(c[1]) ? 30 : 1); return; }
  });
  if (!target || !perMonth) { L.push('  "target | 5000", "jama | 1200", "mahine | 500" lines do.'); return L.join('\n'); }
  const left = Math.max(0, target - saved);
  L.push('  Target: Rs ' + target + ' | jama: Rs ' + saved + ' | bacha: Rs ' + left);
  L.push('  Har mahine: Rs ' + Math.round(perMonth));
  if (!left) { L.push('  Poora ho gaya. Ab agli cheez ke liye bachao.'); return L.join('\n'); }
  const months = Math.ceil(left / perMonth);
  L.push('  Lagega: ' + months + ' mahine (lagbhag ' + (Math.round(months / 12 * 10) / 10) + ' saal)');
  L.push('  Roz: Rs ' + Math.round(perMonth / 30) + ' bachana hoga');
  if (months > 12) L.push('  ' + months + ' mahine lamba hai - mahine ka amount badhao ya target chhota karo.');
  L.push('');
  L.push('Yaad rakho: jo paisa bachaya wo alag jagah rakho, warna kharch ho jata hai.');
  return L.join('\n');
});

auto('udhaar-ledger', 'Udhaar ledger', 'Naam | amount lines - kisko dena hai, kisse lena hai, net kya hai.', v => {
  const L = ['Udhaar ledger:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    let n = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    if (/^-/.test(p[1]) || /(diya|di|de diya|pay kiya)/i.test(p[1])) n = -n;
    map[p[0]] = (map[p[0]] || 0) + n;
  });
  const names = Object.keys(map);
  if (!names.length) { L.push('  Format: Ali | 500  (usne diya) aur Raza | -300 (maine diya)'); return L.join('\n'); }
  let net = 0;
  L.push('  Lene hain (unse):');
  let any = false;
  names.forEach(k => { if (map[k] > 0) { L.push('    - ' + k + ': Rs ' + map[k]); net += map[k]; any = true; } });
  if (!any) L.push('    - koi nahi');
  L.push('  Dene hain (unko):');
  any = false;
  names.forEach(k => { if (map[k] < 0) { L.push('    - ' + k + ': Rs ' + Math.abs(map[k])); net += map[k]; any = true; } });
  if (!any) L.push('    - koi nahi');
  L.push('');
  L.push(net === 0 ? 'Hisaab barabar hai.' : net > 0 ? 'Net: Rs ' + net + ' aapko milne hain.' : 'Net: Rs ' + Math.abs(net) + ' aapko dene hain.');
  L.push('Yaad rakho: har udhaar likh lo - yaad rakhne par bharosa kam hota hai, likhne par hisaab saaf rehta hai.');
  return L.join('\n');
});

auto('subscription-total', 'Subscription total', 'Service | price | mahine lines - saal ka total aur sabse bhaari.', v => {
  const L = ['Subscription total:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    const per = Number((p[2] || '1').replace(/[^0-9.]/g, '')) || 1;
    const yearly = /saal|year/i.test(p[2] || '') ? price : price * (12 / per);
    if (!p[0] || isNaN(price)) return;
    rows.push({ n: p[0], price, per, yearly });
  });
  if (!rows.length) { L.push('  Format: Netflix | 199 | 1   (mahine me)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.yearly, 0);
  rows.sort((a, b) => b.yearly - a.yearly);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.price + ' per ' + r.per + ' mahina = Rs ' + Math.round(r.yearly) + '/saal'));
  L.push('');
  L.push('Saal ka total: Rs ' + Math.round(tot) + ' (mahine ka ' + Math.round(tot / 12) + ')');
  L.push('Sabse bhaari: ' + rows[0].n + ' - band karo to saal ke Rs ' + Math.round(rows[0].yearly) + ' bach jayenge.');
  L.push('Yaad rakho: chhoti chhoti fees milkar badi ban jati hain. Jo mahine me ek baar bhi na chala, wo band kar do.');
  return L.join('\n');
});

auto('daily-limit', 'Daily spending limit', 'Mahine ka paisa, kitne din bache, kitna kharch ho gaya - roz kitna chala sakte ho.', v => {
  const L = ['Daily spending limit:'];
  let total = 0, daysLeft = 0, spent = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(kul|total|mahine|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { total = Number(a[2]); return; }
    const b = t.match(/^(din|days)\s*\|?\s*([0-9.]+)/i);
    if (b) { daysLeft = Number(b[2]); return; }
    const c = t.match(/^(kharch|spent|gaya)\s*\|?\s*([0-9.]+)/i);
    if (c) { spent = Number(c[2]); return; }
  });
  if (!total || !daysLeft) { L.push('  "total | 3000", "din | 12", "kharch | 1800" lines do.'); return L.join('\n'); }
  const left = total - spent;
  L.push('  Paisa: Rs ' + total + ' | kharch: Rs ' + spent + ' | bacha: Rs ' + left);
  L.push('  Din bache: ' + daysLeft);
  if (left <= 0) { L.push('  Paisa khatam. ' + daysLeft + ' din nikalna hai bina kharch ke - ghar ka khana, paani, aur paidal.'); return L.join('\n'); }
  const perDay = left / daysLeft;
  L.push('  Roz chala sakte ho: Rs ' + Math.floor(perDay));
  L.push('  Ek hafte me: Rs ' + Math.floor(perDay * 7));
  if (perDay < 50) L.push('  Bahut kam hai - sirf zaroori cheez par kharch karo.');
  L.push('');
  L.push('Yaad rakho: roz ka hisaab rakho to mahine ke aakhir me paisa nahi phasta.');
  return L.join('\n');
});

auto('bill-split-uneven', 'Bill split by share', 'Bill aur log with share (adult 2, bachcha 1) - kis ko kitna dena hai.', v => {
  const L = ['Bill split by share:'], rows = [];
  let bill = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const b = t.match(/^(bill|total|kharch)\s*\|?\s*([0-9.]+)/i);
    if (b) { bill = Number(b[2]); return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const share = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(share) || !share) return;
    rows.push({ n: p[0], s: share });
  });
  if (!bill || !rows.length) { L.push('  "bill | 1200" aur phir: Ali | 2   (share)'); return L.join('\n'); }
  const totShare = rows.reduce((a, b) => a + b.s, 0);
  const per = bill / totShare;
  L.push('  Bill: Rs ' + bill + ' | share total: ' + totShare);
  L.push('  Ek share: Rs ' + (Math.round(per * 100) / 100));
  rows.forEach(r => L.push('  - ' + r.n + ' (' + r.s + ' share): Rs ' + Math.round(r.s * per)));
  L.push('');
  L.push('Yaad rakho: bachche ka share aadha rakho to hisaab sabko theek lagta hai - baad me shikayat nahi hoti.');
  return L.join('\n');
});

auto('cash-vs-online', 'Cash vs online', 'Cash par discount aur online par extra fee - kaun sasta padta hai.', v => {
  const L = ['Cash vs online:'];
  let price = 0, disc = 0, fee = 0, cashback = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(price|daam|rate)\s*\|?\s*([0-9.]+)/i);
    if (a) { price = Number(a[2]); return; }
    const b = t.match(/^(discount|cash\s*discount|chhoot)\s*\|?\s*([0-9.]+)/i);
    if (b) { disc = Number(b[2]); return; }
    const c = t.match(/^(fee|extra|charge)\s*\|?\s*([0-9.]+)/i);
    if (c) { fee = Number(c[2]); return; }
    const d = t.match(/^(cashback|wapas)\s*\|?\s*([0-9.]+)/i);
    if (d) { cashback = Number(d[2]); return; }
  });
  if (!price) { L.push('  "price | 1000", "discount | 5" (%), "fee | 2" (%), "cashback | 30" (Rs)'); return L.join('\n'); }
  const cash = price - price * disc / 100;
  const online = price + price * fee / 100 - cashback;
  L.push('  Daam: Rs ' + price);
  L.push('  Cash: Rs ' + Math.round(cash) + (disc ? ' (' + disc + '% discount)' : ''));
  L.push('  Online: Rs ' + Math.round(online) + (fee ? ' (+' + fee + '% fee)' : '') + (cashback ? ' (-Rs ' + cashback + ' cashback)' : ''));
  const gap = Math.abs(cash - online);
  L.push('');
  L.push(gap < 1 ? 'Dono barabar hain.' : (cash < online ? 'Cash sasta hai' : 'Online sasta hai') + ' - Rs ' + Math.round(gap) + ' ka fark.');
  L.push('Yaad rakho: cashback mahine baad milta hai, discount turant - turant bacha paisa behtar hai.');
  return L.join('\n');
});

auto('refund-check', 'Refund check', 'Kitna diya, kitna wapas mila, kab tak - kitna baaki hai.', v => {
  const L = ['Refund check:'], rows = [];
  let pending = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const paid = Number(p[1].replace(/[^0-9.]/g, ''));
    const got = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(paid)) return;
    const left = paid - (isNaN(got) ? 0 : got);
    rows.push({ n: p[0], paid, got: isNaN(got) ? 0 : got, left });
    if (left > 0) pending += left;
  });
  if (!rows.length) { L.push('  Format: order 12 | 500 | 0   (diya | wapas mila)'); return L.join('\n'); }
  rows.forEach(r => L.push('  - ' + r.n + ': diya Rs ' + r.paid + ', mila Rs ' + r.got + (r.left > 0 ? ', baaki Rs ' + r.left : ' - poora mil gaya')));
  L.push('');
  L.push(pending > 0 ? 'Total baaki: Rs ' + pending + '. 7 din se zyada ho gaya to likhkar shikayat bhejo.' : 'Sab refund mil gaya.');
  L.push('Yaad rakho: refund ka message aur order number sambhal ke rakho - bina uske shikayat nahi banti.');
  return L.join('\n');
});

auto('wage-days', 'Wage by days', 'Roz ka paisa aur kitne din kaam - total, hafte ka, mahine ka.', v => {
  const L = ['Wage by days:'];
  let rate = 0, days = 0, extra = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(roz|rate|din\s*ka|wage)\s*\|?\s*([0-9.]+)/i);
    if (a) { rate = Number(a[2]); return; }
    const b = t.match(/^(din|days)\s*\|?\s*([0-9.]+)/i);
    if (b) { days = Number(b[2]); return; }
    const c = t.match(/^(extra|upar|bonus)\s*\|?\s*([0-9.]+)/i);
    if (c) { extra = Number(c[2]); return; }
  });
  if (!rate || !days) { L.push('  "roz | 400" aur "din | 22" lines do.'); return L.join('\n'); }
  const tot = rate * days + extra;
  L.push('  Roz: Rs ' + rate + ' x ' + days + ' din' + (extra ? ' + Rs ' + extra + ' extra' : ''));
  L.push('  Total: Rs ' + tot);
  L.push('  Hafte ka (6 din): Rs ' + rate * 6);
  L.push('  Mahine ka (26 din): Rs ' + rate * 26);
  L.push('');
  L.push('Din ke hisaab se ' + Math.round(tot / days) + ' Rs roz. Yaad rakho: bina kaam ke din bhi likho - pata chalta hai mahina kitna chhota hai.');
  return L.join('\n');
});

auto('goal-priority', 'Goal priority', 'Cheez | cost | zaroorat (1-5) lines - kis cheez ke liye pehle bachao.', v => {
  const L = ['Goal priority:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const cost = Number(p[1].replace(/[^0-9.]/g, ''));
    const imp = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost) || !cost) return;
    rows.push({ n: p[0], cost, imp: isNaN(imp) ? 3 : Math.min(5, Math.max(1, imp)) });
  });
  if (!rows.length) { L.push('  Format: naya phone | 12000 | 4'); return L.join('\n'); }
  rows.forEach(r => r.score = r.imp / r.cost * 1000);
  rows.sort((a, b) => b.score - a.score);
  L.push('  Tarteeb (zaroorat pehle, phir sasta):');
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': Rs ' + r.cost + ' | zaroorat ' + r.imp + '/5'));
  const tot = rows.reduce((a, b) => a + b.cost, 0);
  L.push('');
  L.push('Sab milakar: Rs ' + tot + '. Pehle ' + rows[0].n + ' ke liye bachao - ek waqt me ek cheez.');
  return L.join('\n');
});
