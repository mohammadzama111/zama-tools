/* Zama OS - batch 58: new unique rows #501-#510 (committee ka hisaab) */
auto('committee-plan', 'Committee plan', 'Kitne log aur kitna mahina - har mahine kitna jama, kul kitna.', v => {
  const L = ['Committee plan:'];
  let members = 0, amount = 0, months = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(log|members|sadasya)\s*\|?\s*(\d+)/i);
    if (a) { members = Number(a[2]); return; }
    const b = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (b) { months = Number(b[2]); return; }
    const c = t.match(/^(paisa|amount|jama)\s*\|?\s*([0-9.]+)/i);
    if (c) { amount = Number(c[2]); return; }
  });
  if (!members) { L.push('  "log | 10", "mahine | 10", "paisa | 1000" lines do.'); return L.join('\n'); }
  const m = months || members;
  const pot = members * amount;
  L.push('  Log: ' + members + ' | mahine: ' + m + ' | har mahine: Rs ' + amount);
  L.push('  Ek mahine ka gol: Rs ' + pot);
  L.push('  Kul jama (poora): Rs ' + pot * m);
  L.push('  Ek aadmi ne diya: Rs ' + amount * m + ' | usko mila: Rs ' + pot);
  L.push('');
  L.push(m !== members ? 'Dhyan do: mahine aur log barabar nahi hain - kuch mahine me gol adhoora ya zyada hoga.' : 'Theek hai: jitne log utne mahine, har mahine ek ko poora gol milega.');
  return L.join('\n');
});

auto('committee-order', 'Payout order', 'Naam ki lines - kis mahine kisko paisa milega.', v => {
  const L = ['Payout order:'], names = [];
  lines(v).forEach(l => { const t = l.trim(); if (t) names.push(t); });
  if (names.length < 2) { L.push('  Ek line me ek naam likho (jitne member).'); return L.join('\n'); }
  L.push('  Member: ' + names.length);
  names.forEach((n, i) => L.push('  Mahina ' + (i + 1) + ': ' + n));
  L.push('');
  L.push('Yaad rakho: jo pehle paisa leta hai use poore mahine dene padte hain - isliye pehla number sabse zaroori hai.');
  return L.join('\n');
});

auto('committee-monthly', 'Monthly collection', 'Member, paisa aur kitne mahine - is mahine kitna jama hoga.', v => {
  const L = ['Monthly collection:'];
  let members = 0, amount = 0, month = 1, missed = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (a) { members = Number(a[2]); return; }
    const b = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (b) { amount = Number(b[2]); return; }
    const c = t.match(/^(mahina|month)\s*\|?\s*(\d+)/i);
    if (c) { month = Number(c[2]) || 1; return; }
    const d = t.match(/^(chhod|miss|nahi\s*diye)\s*\|?\s*(\d+)/i);
    if (d) { missed = Number(d[2]); return; }
  });
  if (!members || !amount) { L.push('  "log | 10", "paisa | 1000" lines do.'); return L.join('\n'); }
  const expected = members * amount;
  const got = (members - missed) * amount;
  L.push('  Mahina ' + month + ': ' + members + ' log x Rs ' + amount + ' = Rs ' + expected);
  if (missed) L.push('  ' + missed + ' ne nahi diya -> mile Rs ' + got + ' | kam Rs ' + (expected - got));
  L.push('  Jisko is mahine paisa milna hai: Rs ' + got);
  L.push('');
  L.push('Yaad rakho: kisne kitna diya likh kar rakho - committee me hisaab saaf rakhe to rishte bache rehte hain.');
  return L.join('\n');
});

auto('committee-missed', 'Missed payments', 'Naam | kitne mahine diye | kitne baaki lines - kaun peeche hai.', v => {
  const L = ['Missed payments:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kul|total|mahine)\s*\|?\s*(\d+)/i);
    if (a) { total = Number(a[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const paid = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(paid)) return;
    rows.push({ n: p[0], p: paid });
  });
  if (!rows.length) { L.push('  "kul | 10" aur phir: Ali | 7   (kitne mahine diye)'); return L.join('\n'); }
  const t2 = total || Math.max.apply(null, rows.map(r => r.p));
  rows.sort((a, b) => a.p - b.p);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.p + '/' + t2 + ' diye' + (t2 - r.p > 0 ? ' | ' + (t2 - r.p) + ' baaki' : ' | poora')));
  const behind = rows.filter(r => r.p < t2);
  L.push('');
  L.push(behind.length ? behind.length + ' member peeche hain. Sabse pehle ' + behind[0].n + ' se baat karo - poochho, taane mat maro.' : 'Sab ka hisaab barabar hai.');
  return L.join('\n');
});

auto('committee-vs-bank', 'Committee vs bank', 'Committee ka fayda aur bank ka byaaj - kaun sahi.', v => {
  const L = ['Committee vs bank:'];
  let amount = 0, members = 0, rate = 6, month = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(paisa|amount|jama)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (b) { members = Number(b[2]); return; }
    const c = t.match(/^(byaaj|rate|bank)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
    const d = t.match(/^(mahina|number)\s*\|?\s*(\d+)/i);
    if (d) { month = Number(d[2]) || 1; return; }
  });
  if (!amount || !members) { L.push('  "paisa | 1000", "log | 10", "byaaj | 6" (bank ka %) lines do. "mahina | 3" bhi.'); return L.join('\n'); }
  const pot = amount * members;
  const paidTill = amount * month;
  const bankWould = paidTill * Math.pow(1 + rate / 100, month / 12);
  L.push('  Committee: ' + members + ' log x Rs ' + amount + ' | gol: Rs ' + pot);
  L.push('  ' + month + ' mahine me diya: Rs ' + paidTill);
  L.push('  Bank me wahi paisa (' + rate + '%): Rs ' + Math.round(bankWould));
  L.push('');
  if (month <= members) L.push('  Committee me ' + month + ' mahine me poora gol milta hai - bank me itna jaldi nahi milta, par aage dene padte hain.');
  L.push('Yaad rakho: committee me jokhim hota hai - jisko pehle paisa mila wo bhaag jaye to baaki ka nuksan. Bharose wale logon ke saath hi karo.');
  return L.join('\n');
});

auto('committee-share', 'Share per member', 'Gol ka paisa aur log - har hisse me kitna.', v => {
  const L = ['Share per member:'];
  let pot = 0, members = 0, extra = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(gol|pot|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { pot = Number(a[2]); return; }
    const b = t.match(/^(log|members|hisse)\s*\|?\s*(\d+)/i);
    if (b) { members = Number(b[2]); return; }
    const c = t.match(/^(kharcha|extra|committee\s*ka)\s*\|?\s*([0-9.]+)/i);
    if (c) { extra = Number(c[2]); return; }
  });
  if (!pot || !members) { L.push('  "gol | 10000" aur "log | 10" lines do.'); return L.join('\n'); }
  const net = pot - extra;
  L.push('  Gol: Rs ' + pot + (extra ? ' | kharcha: Rs ' + extra : ''));
  L.push('  Har member ko: Rs ' + Math.round(net / members));
  L.push('  Har member ne diya: Rs ' + Math.round(pot / members));
  L.push('');
  L.push('Yaad rakho: committee ka kharcha (kitab, chai, aane-jaane) pehle tay karo - baad me "kitna bacha" par jhagda hota hai.');
  return L.join('\n');
});

auto('committee-calendar', 'Committee calendar', 'Shuru ka mahina aur member - kis mahine ki tareekh.', v => {
  const L = ['Committee calendar:'];
  let members = 0, start = '', day = 5;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (a) { members = Number(a[2]); return; }
    const b = t.match(/^(shuru|start)\s*\|?\s*([a-zA-Z]+)/i);
    if (b) { start = b[2]; return; }
    const c = t.match(/^(tareekh|din|day)\s*\|?\s*(\d+)/i);
    if (c) { day = Number(c[2]) || 5; return; }
  });
  if (!members) { L.push('  "log | 10" aur "shuru | January" lines do.'); return L.join('\n'); }
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  let idx = Math.max(0, months.findIndex(m => m.toLowerCase().startsWith((start || 'january').slice(0, 3).toLowerCase())));
  L.push('  Member: ' + members + ' | tareekh: ' + day + ' tarikh');
  for (let i = 0; i < Math.min(members, 12); i++) L.push('  Mahina ' + (i + 1) + ': ' + months[(idx + i) % 12] + ' ' + day + ' tarikh');
  if (members > 12) L.push('  ...aur ' + (members - 12) + ' mahine (agle saal)');
  L.push('');
  L.push('Yaad rakho: tareekh yaad dilane ka alarm laga lo - ek mahina chhoota to poora hisaab bigadta hai.');
  return L.join('\n');
});

auto('committee-risk', 'Committee risk check', 'Log, paisa aur bharosa - jokhim kitna hai.', v => {
  const L = ['Committee risk check:'];
  let members = 0, amount = 0, known = 0, firstTake = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (a) { members = Number(a[2]); return; }
    const b = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (b) { amount = Number(b[2]); return; }
    const c = t.match(/^(jaanta|known|bharosa)\s*\|?\s*(\d+)/i);
    if (c) { known = Number(c[2]); return; }
    const d = t.match(/^(pehle|first)\s*\|?\s*(.+)/i);
    if (d) { firstTake = d[2]; return; }
  });
  if (!members || !amount) { L.push('  "log | 10", "paisa | 1000", "jaanta | 6" (kitne logon ko theek se jaante ho) lines do.'); return L.join('\n'); }
  const pot = members * amount;
  const risk = (members - known) * amount;
  L.push('  Log: ' + members + ' | paisa: Rs ' + amount + ' | gol: Rs ' + pot);
  L.push('  Theek se jaante ho: ' + known + ' | jokhim: Rs ' + risk);
  if (firstTake) L.push('  Pehla number: ' + firstTake + ' - uske paas jokhim sabse zyada');
  L.push('');
  L.push(risk > pot * 0.3 ? 'Jokhim zyada hai - kam paisa ya kam log karo, ya anjaan logon ko hatao.' : 'Jokhim theek hai, par likh kar rakho: kis mahine kisko kitna.');
  return L.join('\n');
});

auto('committee-close', 'Committee closing', 'Kitne mahine chale aur kisne kitna diya - hisaab barabar hai?', v => {
  const L = ['Committee closing:'], rows = [];
  let amount = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const paid = Number((p[1] || '').replace(/[^0-9]/g, ''));
    const got = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(paid)) return;
    rows.push({ n: p[0], paid, got: isNaN(got) ? 0 : got });
  });
  if (!rows.length) { L.push('  Format: Ali | 10 | 10000   (kitne mahine diye | kitna mila)'); return L.join('\n'); }
  let totPaid = 0, totGot = 0;
  rows.forEach(r => {
    totPaid += r.paid; totGot += r.got;
    L.push('  - ' + r.n + ': diye ' + r.paid + ' mahine, mila Rs ' + r.got);
  });
  L.push('');
  L.push('Kul diya: ' + totPaid + ' mahine | kul mila: Rs ' + totGot);
  if (amount) L.push('  Har mahine Rs ' + amount + ' ke hisaab se: Rs ' + totPaid * amount + ' jama hua');
  L.push('Yaad rakho: aakhri mahine me sabka hisaab likh kar sabke saamne padho - committee tabhi theek chalti hai.');
  return L.join('\n');
});

auto('committee-early-exit', 'Early exit', 'Member ne kitne mahine diye aur kitna mila - hisaab kaise karein.', v => {
  const L = ['Early exit:'];
  let paid = 0, got = 0, amount = 0, members = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(diye|paid|mahine)\s*\|?\s*(\d+)/i);
    if (a) { paid = Number(a[2]); return; }
    const b = t.match(/^(mila|got|liya)\s*\|?\s*([0-9.]+)/i);
    if (b) { got = Number(b[2]); return; }
    const c = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (c) { amount = Number(c[2]); return; }
    const d = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (d) { members = Number(d[2]); return; }
  });
  if (!paid || !amount) { L.push('  "diye | 4" (mahine), "paisa | 1000", "mila | 0" lines do.'); return L.join('\n'); }
  const gave = paid * amount;
  const diff = gave - got;
  L.push('  Diya: ' + paid + ' mahine x Rs ' + amount + ' = Rs ' + gave);
  L.push('  Mila: Rs ' + got);
  L.push(diff > 0 ? '  Wapas lena hai: Rs ' + diff : diff < 0 ? '  Wapas dena hai: Rs ' + Math.abs(diff) : '  Hisaab barabar.');
  if (members) L.push('  Baaki ' + (members - 1) + ' member par asar: Rs ' + Math.round(Math.abs(diff) / Math.max(1, members - 1)) + ' per member');
  L.push('');
  L.push('Yaad rakho: committee shuru hone se pehle hi likh lo ki beech me nikalne par kya hoga - baad me baat karna mushkil hota hai.');
  return L.join('\n');
});
