/* Zama OS - batch 57: new unique rows #491-#500 (bank ka hisaab) */
auto('passbook-check', 'Passbook check', 'Entry | jama | nikala | balance lines - hisaab milta hai ya nahi.', v => {
  const L = ['Passbook check:'], rows = [];
  let bal = 0, start = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    if (/^(shuru|opening|balance)/i.test(p[0])) { start = Number((p[1] || '').replace(/[^0-9.]/g, '')) || 0; bal = start; return; }
    const credit = Number((p[1] || '0').replace(/[^0-9.]/g, '')) || 0;
    const debit = Number((p[2] || '0').replace(/[^0-9.]/g, '')) || 0;
    const shown = p[3] !== undefined ? Number(p[3].replace(/[^0-9.]/g, '')) : null;
    bal = bal + credit - debit;
    rows.push({ n: p[0], c: credit, d: debit, shown, calc: bal });
  });
  if (!rows.length) { L.push('  Format: 5 tarikh | 2000 | 0 | 3500   (jama | nikala | passbook ka balance)'); return L.join('\n'); }
  let bad = 0;
  rows.forEach(r => {
    const ok = r.shown === null || Math.abs(r.shown - r.calc) < 1;
    if (!ok) bad++;
    L.push('  - ' + r.n + ': +' + r.c + ' -' + r.d + ' = Rs ' + Math.round(r.calc) + (r.shown === null ? '' : ok ? ' (mil gaya)' : ' | passbook me Rs ' + r.shown + ' - MIL NAHI'));
  });
  L.push('');
  L.push('Aakhri balance: Rs ' + Math.round(bal) + (bad ? ' | ' + bad + ' entry me farak hai - bank me poochho.' : ' | sab entry mil gayi.'));
  return L.join('\n');
});

auto('min-balance-check', 'Minimum balance', 'Balance aur rule - kitne din ka khatra.', v => {
  const L = ['Minimum balance:'];
  let bal = 0, min = 0, spends = 0, days = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(balance|hai)\s*\|?\s*([0-9.]+)/i);
    if (a) { bal = Number(a[2]); return; }
    const b = t.match(/^(min|kam\s*se\s*kam|rule)\s*\|?\s*([0-9.]+)/i);
    if (b) { min = Number(b[2]); return; }
    const c = t.match(/^(kharch|spend|nikalta)\s*\|?\s*([0-9.]+)/i);
    if (c) { spends = Number(c[2]); return; }
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 30; return; }
  });
  if (!min) { L.push('  "balance | 3000", "min | 1000", "kharch | 2500" lines do.'); return L.join('\n'); }
  const left = bal - spends;
  L.push('  Balance: Rs ' + bal + ' | kam se kam: Rs ' + min);
  L.push('  Kharch: Rs ' + spends + ' -> bachega Rs ' + left);
  if (left < min) L.push('  KAM PADEGA: Rs ' + (min - left) + ' - charge lag sakta hai.');
  else L.push('  Theek hai - Rs ' + (left - min) + ' upar hai.');
  if (spends) L.push('  ' + days + ' din me roz: Rs ' + Math.round(spends / days));
  L.push('');
  L.push('Yaad rakho: minimum balance ka niyam account ke type par badalta hai - bank me ek baar likhwa lo.');
  return L.join('\n');
});

auto('atm-withdraw-plan', 'ATM withdrawal plan', 'Kitna paisa chahiye aur limit - kitni baar nikalna padega.', v => {
  const L = ['ATM withdrawal plan:'];
  let need = 0, limit = 20000, perVisit = 5000, charges = 0, free = 5;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(chahiye|need|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { need = Number(a[2]); return; }
    const b = t.match(/^(limit|din\s*ki\s*limit)\s*\|?\s*([0-9.]+)/i);
    if (b) { limit = Number(b[2]); return; }
    const c = t.match(/^(ek\s*baar|per\s*visit)\s*\|?\s*([0-9.]+)/i);
    if (c) { perVisit = Number(c[2]); return; }
    const d = t.match(/^(charge|fees)\s*\|?\s*([0-9.]+)/i);
    if (d) { charges = Number(d[2]); return; }
    const e = t.match(/^(free|muft)\s*\|?\s*(\d+)/i);
    if (e) { free = Number(e[2]) || 5; return; }
  });
  if (!need) { L.push('  "chahiye | 12000" aur "limit | 20000" lines do.'); return L.join('\n'); }
  const visits = Math.ceil(need / Math.min(perVisit, limit));
  L.push('  Chahiye: Rs ' + need + ' | ek baar: Rs ' + perVisit + ' | din ki limit: Rs ' + limit);
  L.push('  Baar nikalna padega: ' + visits + (visits > free ? ' (' + (visits - free) + ' par charge Rs ' + charges + ' = Rs ' + ((visits - free) * charges) + ')' : ' (free limit ke andar)'));
  L.push('');
  L.push('Yaad rakho: bade kharch (school fees, kharidari) pehle se plan karo - baar baar nikalne se charge aur jokhim dono badhte hain.');
  return L.join('\n');
});

auto('upi-limit-plan', 'UPI payments plan', 'Kitna dena hai aur din ki limit - kitne din lagega.', v => {
  const L = ['UPI payments plan:'];
  let total = 0, limit = 100000, days = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(dena|total|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { total = Number(a[2]); return; }
    const b = t.match(/^(limit|din\s*ki)\s*\|?\s*([0-9.]+)/i);
    if (b) { limit = Number(b[2]); return; }
    const c = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (c) { days = Number(c[2]) || 1; return; }
  });
  if (!total) { L.push('  "dena | 45000" aur "limit | 25000" lines do.'); return L.join('\n'); }
  const need = Math.ceil(total / limit);
  L.push('  Dena: Rs ' + total + ' | din ki limit: Rs ' + limit);
  L.push('  Din chahiye: ' + need + ' (har din Rs ' + Math.round(total / need) + ')');
  if (need > days) L.push('  ' + days + ' din me poora nahi hoga - ' + (need - days) + ' din aur chahiye ya bank se karo.');
  else L.push('  ' + days + ' din me ho jayega.');
  L.push('');
  L.push('Yaad rakho: bade payment se pehle limit check karo - beech me ruk jane par saamne wale ko shak hota hai.');
  return L.join('\n');
});

auto('bank-charges-total', 'Bank charges total', 'Charge ki lines - saal ka kitna kat raha hai.', v => {
  const L = ['Bank charges total:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const amt = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(amt)) return;
    const per = /mahina|month/i.test(p[2] || '') ? 12 : /saal|year/i.test(p[2] || '') ? 1 : 12;
    rows.push({ n: p[0], m: amt * per });
  });
  if (!rows.length) { L.push('  Format: SMS charge | 15 | mahina'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.m, 0);
  rows.sort((a, b) => b.m - a.m).forEach(r => L.push('  - ' + r.n + ': Rs ' + Math.round(r.m) + ' saal'));
  L.push('');
  L.push('Saal ka total: Rs ' + Math.round(tot));
  L.push('Sabse bada: ' + rows[0].n + '. Band karwa sakte ho to bank me likhwa do.');
  L.push('Yaad rakho: chhote charge saal me jod kar bade ban jate hain - ek baar poora hisaab dekho.');
  return L.join('\n');
});

auto('nominee-check', 'Nominee check', 'Account | nominee hai ya nahi lines - kahan karna baaki hai.', v => {
  const L = ['Nominee check:'], missing = [], done = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    if (/^(haan|hai|yes|ho gaya)/i.test(p[1] || '')) done.push(p[0]);
    else missing.push(p[0]);
  });
  if (!done.length && !missing.length) { L.push('  Format: bachat khata | nahi'); return L.join('\n'); }
  L.push('  Nominee hai (' + done.length + '):');
  if (done.length) done.forEach(x => L.push('    [x] ' + x)); else L.push('    koi nahi');
  L.push('  Nominee nahi (' + missing.length + '):');
  if (missing.length) missing.forEach(x => L.push('    [ ] ' + x)); else L.push('    sab me hai');
  L.push('');
  L.push(missing.length ? 'Pehle ' + missing[0] + ' me nominee dalwao - bina nominee ke paisa nikalne me saal lag jate hain.' : 'Sab me nominee hai - ek baar naam aur rishta check karwa lo.');
  return L.join('\n');
});

auto('salary-days-plan', 'Days to salary', 'Salary kab aayegi aur kharch - kaise nikalega.', v => {
  const L = ['Days to salary:'];
  let days = 0, balance = 0, daily = 0, bills = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (a) { days = Number(a[2]); return; }
    const b = t.match(/^(balance|hai)\s*\|?\s*([0-9.]+)/i);
    if (b) { balance = Number(b[2]); return; }
    const c = t.match(/^(roz|daily|kharcha)\s*\|?\s*([0-9.]+)/i);
    if (c) { daily = Number(c[2]); return; }
    const d = t.match(/^(bill|bills|zaroori)\s*\|?\s*([0-9.]+)/i);
    if (d) { bills = Number(d[2]); return; }
  });
  if (!days || !balance) { L.push('  "din | 12" (salary me) aur "balance | 3000" lines do.'); return L.join('\n'); }
  const usable = balance - bills;
  L.push('  Salary me: ' + days + ' din | balance: Rs ' + balance + (bills ? ' | bill: Rs ' + bills : ''));
  L.push('  Kharch ke liye bacha: Rs ' + usable);
  L.push('  Roz chala sakte ho: Rs ' + Math.floor(usable / days));
  if (daily) {
    L.push('  Aapka roz ka kharcha: Rs ' + daily + ' -> ' + days + ' din me Rs ' + daily * days);
    L.push(usable >= daily * days ? '  Poora ho jayega - Rs ' + (usable - daily * days) + ' bachega.' : '  Rs ' + (daily * days - usable) + ' kam padega - kharcha kam karo.');
  }
  L.push('');
  L.push('Yaad rakho: bill pehle nikaal lo, phir roz ka hisaab - warna aakhir me udhaar lena padta hai.');
  return L.join('\n');
});

auto('cheque-book-use', 'Cheque book use', 'Kitne cheque nikale aur kitne bache - kab naya mangana.', v => {
  const L = ['Cheque book use:'];
  let total = 25, used = 0, perMonth = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(total|book|cheque)\s*\|?\s*(\d+)/i);
    if (a) { total = Number(a[2]) || 25; return; }
    const b = t.match(/^(nikale|used|gaye)\s*\|?\s*(\d+)/i);
    if (b) { used = Number(b[2]); return; }
    const c = t.match(/^(mahine|month)\s*\|?\s*(\d+)/i);
    if (c) { perMonth = Number(c[2]); return; }
  });
  const left = total - used;
  L.push('  Book: ' + total + ' | nikale: ' + used + ' | bache: ' + left);
  if (perMonth) L.push('  Mahine me ' + perMonth + ' use -> ' + Math.floor(left / perMonth) + ' mahine chalega');
  L.push(left <= 5 ? '  Naya book mangana chahiye.' : '  Abhi theek hai.');
  L.push('');
  L.push('Yaad rakho: cancel ya kharab cheque ko phaad do aur "cancel" likh kar rakh lo - wapas bank me nahi jata.');
  return L.join('\n');
});

auto('interest-earned', 'Savings interest', 'Balance, rate aur mahine - kitna byaaj milega.', v => {
  const L = ['Savings interest:'];
  let balance = 0, rate = 3.5, months = 12;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(balance|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { balance = Number(a[2]); return; }
    const b = t.match(/^(rate|byaaj)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (c) { months = Number(c[2]) || 12; return; }
  });
  if (!balance) { L.push('  "balance | 20000", "rate | 3.5", "mahine | 12" lines do.'); return L.join('\n'); }
  const yearly = balance * rate / 100;
  L.push('  Balance: Rs ' + balance + ' | rate: ' + rate + '% saal');
  L.push('  ' + months + ' mahine ka byaaj: Rs ' + Math.round(yearly * months / 12));
  L.push('  Mahine ka: Rs ' + (Math.round(yearly / 12 * 100) / 100));
  L.push('  Din ka: Rs ' + (Math.round(yearly / 365 * 100) / 100));
  L.push('');
  L.push('Yaad rakho: bachat khate ka byaaj bahut kam hota hai - lambi bachat ke liye FD ya RD dekho.');
  return L.join('\n');
});

auto('account-fee-compare', 'Two accounts compare', 'Do account ke charge aur fayde - kaunsa theek.', v => {
  const L = ['Two accounts compare:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const fee = Number((p[1] || '0').replace(/[^0-9.]/g, ''));
    const benefit = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(fee)) return;
    rows.push({ n: p[0], f: fee, b: isNaN(benefit) ? 0 : benefit, net: (isNaN(benefit) ? 0 : benefit) - fee });
  });
  if (!rows.length) { L.push('  Format: SBI | 300 | 400   (saal ka charge | byaaj ya fayda)'); return L.join('\n'); }
  rows.sort((a, b) => b.net - a.net);
  rows.forEach(r => L.push('  - ' + r.n + ': charge Rs ' + r.f + ' | fayda Rs ' + r.b + ' -> net Rs ' + r.net));
  L.push('');
  L.push('Behtar: ' + rows[0].n + '. Yaad rakho: fayde se zyada minimum balance ka niyam dekho - warna charge kha jata hai.');
  return L.join('\n');
});

/* loader */
(function () { try { document.write('<script src="next.js?t=' + Date.now() + '"><\/script>'); } catch (e) {} })();
