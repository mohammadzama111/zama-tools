/* Zama OS - batch 31: new unique rows #231-#240 */
auto('add-days', 'Add days to date', 'Date aur din do (2026-12-12 | 45) - nayi tareekh aur uska din.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Add days to date:'];
  const d = (p[0] || '').match(/\d{4}-\d{2}-\d{2}/), n = Number((p[1] || '').replace(/[^0-9-]/g, ''));
  if (!d || isNaN(n)) { L.push('  Format: 2026-12-12 | 45'); return L.join('\n'); }
  const dt = new Date(d[0] + 'T00:00:00');
  dt.setDate(dt.getDate() + n);
  const wd = ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'];
  L.push('  ' + d[0] + (n >= 0 ? ' + ' : ' ') + n + ' din = ' + dt.toISOString().slice(0, 10));
  L.push('  Din: ' + wd[dt.getDay()]);
  L.push('');
  L.push('Yaad rakho: mahine ka aakhri din apne aap sambhal liya jata hai.');
  return L.join('\n');
});

auto('business-days', 'Business days', 'Do date do - beech ke kaam ke din (Saturday-Chutti chhod kar).', v => {
  const L = ['Business days:'], ds = String(v).match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (ds.length < 2) { L.push('  Do date do: 2026-12-01 | 2026-12-31'); return L.join('\n'); }
  let a = Date.parse(ds[0]), b = Date.parse(ds[1]);
  if (a > b) { const t = a; a = b; b = t; }
  const day = 86400000;
  let total = 0, work = 0;
  for (let t = a; t <= b; t += day) { total++; const w = new Date(t).getDay(); if (w !== 0 && w !== 6) work++; }
  L.push('  ' + ds[0] + ' se ' + ds[1]);
  L.push('  Kul din: ' + total);
  L.push('  Kaam ke din: ' + work + ' | chhutti (Sat/Sun): ' + (total - work));
  L.push('  Hafte: ' + (total / 7).toFixed(1));
  L.push('');
  L.push('Yaad rakho: sirf Saturday-Chutti chhodi gayi hai; tyohar alag hain.');
  return L.join('\n');
});

auto('leap-year', 'Leap year check', 'Saal do - leap year hai ya nahi, aur February me kitne din.', v => {
  const L = ['Leap year check:'], years = (String(v).match(/\d{4}/g) || []);
  if (!years.length) { L.push('  Saal do, jaise 2026'); return L.join('\n'); }
  years.forEach(y => {
    const n = +y, leap = (n % 4 === 0 && n % 100 !== 0) || n % 400 === 0;
    L.push('  ' + n + ': ' + (leap ? 'haan, leap year (366 din, February 29)' : 'nahi (365 din, February 28)'));
  });
  L.push('');
  L.push('Yaad rakho: 4 se divide hone chahiye, par 100 wale saal sirf 400 se divide hone par leap hote hain.');
  return L.join('\n');
});

auto('month-grid', 'Month calendar', 'Mahina do (2026-12) - poora calendar, hafte ke hisaab se.', v => {
  const t = String(v), L = ['Month calendar:'], m = t.match(/(\d{4})-(\d{2})/);
  if (!m) { L.push('  Misal: 2026-12'); return L.join('\n'); }
  const y = +m[1], mo = +m[2] - 1, days = new Date(y, mo + 1, 0).getDate();
  const first = new Date(y, mo, 1).getDay();
  L.push('  ' + m[1] + '-' + m[2]);
  L.push('  It  So  Ma  Bu  Ju  Ju  Ha');
  let row = '  ' + '    '.repeat(first);
  for (let d = 1; d <= days; d++) {
    row += String(d).padStart(2, ' ') + '  ';
    if ((first + d) % 7 === 0) { L.push(row.trimEnd()); row = '  '; }
  }
  if (row.trim()) L.push(row.trimEnd());
  L.push('');
  L.push('  Din: ' + days + ' | 1 tareekh: ' + ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'][first]);
  return L.join('\n');
});

auto('time-difference', 'Time difference', 'Do waqt do (09:15 | 17:45) - beech ke ghante aur minute.', v => {
  const L = ['Time difference:'], ts = String(v).match(/\d{1,2}:\d{2}/g) || [];
  if (ts.length < 2) { L.push('  Do waqt do: 09:15 | 17:45'); return L.join('\n'); }
  const mins = t => { const p = t.split(':').map(Number); return p[0] * 60 + p[1]; };
  let a = mins(ts[0]), b = mins(ts[1]);
  if (b < a) b += 1440;
  const diff = b - a;
  L.push('  ' + ts[0] + ' se ' + ts[1]);
  L.push('  ' + Math.floor(diff / 60) + ' ghante ' + (diff % 60) + ' minute (' + diff + ' minute)');
  if (b >= 1440) L.push('  (agle din khatam hua)');
  L.push('  Aadha waqt: ' + Math.floor(diff / 2 / 60) + 'h ' + (Math.floor(diff / 2) % 60) + 'm');
  L.push('');
  L.push('Yaad rakho: ye ghadi ka hisaab hai, tareekh nahi badalti.');
  return L.join('\n');
});

auto('ordinal', 'Ordinal numbers', 'Number do (21) - 21st jaisa roop, list ke liye.', v => {
  const L = ['Ordinal numbers:'], nums = (String(v).match(/\d+/g) || []).slice(0, 20).map(Number);
  if (!nums.length) { L.push('  Number do, jaise 1, 2, 3, 21'); return L.join('\n'); }
  const ord = n => { const s = ['th', 'st', 'nd', 'rd'], v2 = n % 100; return n + (s[(v2 - 20) % 10] || s[v2] || s[0]); };
  nums.forEach(n => L.push('  ' + n + ' -> ' + ord(n)));
  L.push('');
  L.push('Yaad rakho: 11, 12, 13 me "th" lagta hai (11th, 12th, 13th).');
  return L.join('\n');
});

auto('number-words-en', 'Number words English', 'Number do - English shabdon me (invoice aur cheque ke liye).', v => {
  const t = String(v).replace(/[^0-9]/g, ''), L = ['Number words English:'];
  if (!t || t.length > 9) { L.push('  Number do (9 ank tak), jaise 12500'); return L.join('\n'); }
  const one = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const two = n => n < 20 ? one[n] : tens[Math.floor(n / 10)] + (n % 10 ? '-' + one[n % 10] : '');
  const three = n => { const h = Math.floor(n / 100), r = n % 100; return (h ? one[h] + ' hundred' : '') + (r ? ' ' + two(r) : ''); };
  const num = Number(t);
  let out = '';
  if (num >= 10000000) out += three(Math.floor(num / 10000000)) + ' crore ';
  if (num >= 100000) out += three(Math.floor((num % 10000000) / 100000)) + ' lakh ';
  if (num >= 1000) out += three(Math.floor((num % 100000) / 1000)) + ' thousand ';
  if (num % 1000) out += three(num % 1000);
  L.push('  ' + num + ' = ' + out.replace(/\s+/g, ' ').trim());
  L.push('  Rupees me: ' + out.replace(/\s+/g, ' ').trim() + ' rupees only');
  L.push('');
  L.push('Yaad rakho: Indian system (lakh, crore) use hua hai.');
  return L.join('\n');
});

auto('date-validate', 'Date validate', 'Date lines do - asli tareekh hai ya nahi (31 Feb jaisi galat).', v => {
  const L = ['Date validate:'], ds = String(v).match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (!ds.length) { L.push('  Date lines do (YYYY-MM-DD).'); return L.join('\n'); }
  ds.forEach(d => {
    const [y, m, day] = d.split('-').map(Number);
    const dim = new Date(y, m, 0).getDate();
    if (m < 1 || m > 12) L.push('  - ' + d + ': mahina galat (' + m + ')');
    else if (day < 1 || day > dim) L.push('  - ' + d + ': din galat (' + m + ' mahine me ' + dim + ' din hain)');
    else L.push('  - ' + d + ': theek');
  });
  L.push('');
  L.push('Yaad rakho: ye calendar ka niyam hai; format YYYY-MM-DD hona chahiye.');
  return L.join('\n');
});

auto('month-name', 'Month name', 'Mahina number do (12) - naam, kitne din aur kaunsa season.', v => {
  const L = ['Month name:'], nums = (String(v).match(/\d{1,2}/g) || []).map(Number);
  if (!nums.length) { L.push('  Mahina number do, jaise 12'); return L.join('\n'); }
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  nums.forEach(n => {
    if (n < 1 || n > 12) { L.push('  ' + n + ': galat mahina (1-12)'); return; }
    L.push('  ' + n + ' -> ' + names[n - 1] + ' (' + days[n - 1] + ' din)');
  });
  L.push('');
  L.push('Yaad rakho: February leap year me 29 din ka hota hai.');
  return L.join('\n');
});

auto('time-add', 'Add time', 'Waqt aur minute do (09:30 | 95) - naya waqt aur agla din.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Add time:'];
  const t = (p[0] || '').match(/(\d{1,2}):(\d{2})/), add = Number((p[1] || '').replace(/[^0-9-]/g, ''));
  if (!t || isNaN(add)) { L.push('  Format: 09:30 | 95'); return L.join('\n'); }
  let total = +t[1] * 60 + +t[2] + add;
  const days = Math.floor(total / 1440);
  total = ((total % 1440) + 1440) % 1440;
  L.push('  ' + t[0] + ' + ' + add + ' minute = ' + String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0'));
  if (days) L.push('  (' + days + ' din aage)');
  L.push('');
  L.push('Yaad rakho: 24 ghante poore hone par agla din shuru hota hai.');
  return L.join('\n');
});
