/* Zama OS - batch 25: new unique rows #175-#181 */
auto('time-slots', 'Time slots', 'Shuru ka waqt, lambai aur kitne slot do - poori list ban jayegi.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Time slots:'];
  const start = (p[0] || '').match(/(\d{1,2}):(\d{2})/);
  const dur = Number((p[1] || '').replace(/[^0-9]/g, '')), count = Number((p[2] || '').replace(/[^0-9]/g, ''));
  if (!start || !dur || !count) { L.push('  Format: 09:00 | 30 | 6   (shuru | minute | kitne)'); return L.join('\n'); }
  let mins = +start[1] * 60 + +start[2];
  const f = m => String(Math.floor((m % 1440) / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  L.push('  Shuru: ' + f(mins) + ' | har slot ' + dur + ' minute | ' + count + ' slot');
  for (let i = 0; i < Math.min(count, 24); i++) { L.push('  ' + (i + 1) + '. ' + f(mins) + ' - ' + f(mins + dur)); mins += dur; }
  if (count > 24) L.push('  ...aur ' + (count - 24));
  L.push('');
  L.push('Yaad rakho: beech me break chahiye to slot ke beech 5-10 minute jodo.');
  return L.join('\n');
});

auto('weekday-dates', 'Weekday dates', 'Mahina do (2026-12) - us mahine ki har tareekh ka din aur kitne hain.', v => {
  const t = String(v), L = ['Weekday dates:'], m = t.match(/(\d{4})-(\d{2})/);
  if (!m) { L.push('  Misal: 2026-12'); return L.join('\n'); }
  const y = +m[1], mo = +m[2] - 1;
  const days = new Date(y, mo + 1, 0).getDate();
  const wd = ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'];
  const by = {};
  for (let d = 1; d <= days; d++) { const w = wd[new Date(y, mo, d).getDay()]; by[w] = (by[w] || []).concat(d); }
  L.push('  ' + m[1] + '-' + m[2] + ': ' + days + ' din');
  Object.entries(by).forEach(([w, ds]) => L.push('  ' + w + ' (' + ds.length + '): ' + ds.join(', ')));
  L.push('');
  L.push('  Juma ki tareekhein: ' + (by['Juma'] || []).join(', '));
  L.push('Yaad rakho: ye calendar ka hisaab hai; chhutti ka din alag hota hai.');
  return L.join('\n');
});

auto('simple-interest', 'Simple interest', 'Rakam | saalana % | saal lines do - byaaj aur poora (simple, compound nahi).', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Simple interest:'];
  const P = Number((p[0] || '').replace(/[^0-9.]/g, '')), R = Number((p[1] || '').replace(/[^0-9.]/g, '')), T = Number((p[2] || '').replace(/[^0-9.]/g, ''));
  if (!P || !T) { L.push('  Format: 10000 | 12 | 2   (rakam | saalana % | saal)'); return L.join('\n'); }
  const si = P * R * T / 100;
  L.push('  Rakam: ' + P + ' | ' + R + '% | ' + T + ' saal');
  L.push('  Byaaj: ' + si.toFixed(2));
  L.push('  Poora: ' + (P + si).toFixed(2));
  L.push('  Har saal byaaj: ' + (si / T).toFixed(2));
  L.push('');
  L.push('  Ye simple interest hai (byaaj par byaaj nahi). Bank compound lagata hai to number zyada hoga.');
  return L.join('\n');
});

auto('gst-calc', 'GST calculator', 'Rakam | GST % lines do - GST jod kar aur nikaal kar dono.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['GST calculator:'];
  const amt = Number((p[0] || '').replace(/[^0-9.]/g, '')), rate = Number((p[1] || '').replace(/[^0-9.]/g, ''));
  if (!amt || isNaN(rate)) { L.push('  Format: 1000 | 18   (rakam | GST %)'); return L.join('\n'); }
  const gst = amt * rate / 100;
  L.push('  ' + amt.toFixed(2) + ' par ' + rate + '% GST:');
  L.push('  GST: ' + gst.toFixed(2));
  L.push('  GST ke saath: ' + (amt + gst).toFixed(2));
  L.push('  Agar ' + amt.toFixed(2) + ' me GST shamil hai: asli rakam ' + (amt / (1 + rate / 100)).toFixed(2) + ', GST ' + (amt - amt / (1 + rate / 100)).toFixed(2));
  L.push('');
  L.push('Yaad rakho: ye ganit hai; asli bill me rounding aur rules alag ho sakte hain.');
  return L.join('\n');
});

auto('round-number', 'Round number', 'Number do - 10, 50, 100 par gol karke dikhaya jayega.', v => {
  const n = Number(String(v).replace(/[^0-9.-]/g, '')), L = ['Round number:'];
  if (isNaN(n)) { L.push('  Number do, jaise 1247'); return L.join('\n'); }
  L.push('  Number: ' + n);
  [10, 50, 100, 500].forEach(s => L.push('  ' + s + ' par: ' + (Math.round(n / s) * s) + '  (upar ' + (Math.ceil(n / s) * s) + ', neeche ' + (Math.floor(n / s) * s) + ')'));
  L.push('');
  L.push('Yaad rakho: paise me upar wala gol karna mehnga padta hai - dhyaan se.');
  return L.join('\n');
});

auto('ratio-simplify', 'Ratio simplify', 'Do number do (1920 | 1080) - sabse chhota ratio aur percent.', v => {
  const p = String(v).split('|').map(s => Number(s.trim())), L = ['Ratio simplify:'];
  if (!p[0] || !p[1]) { L.push('  Format: 1920 | 1080'); return L.join('\n'); }
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const g = gcd(Math.round(p[0]), Math.round(p[1]));
  L.push('  ' + p[0] + ' : ' + p[1]);
  L.push('  Sabse chhota: ' + (p[0] / g) + ' : ' + (p[1] / g));
  L.push('  Decimal: ' + (p[0] / p[1]).toFixed(3));
  L.push('  Percent: ' + (p[0] / (p[0] + p[1]) * 100).toFixed(1) + '% : ' + (p[1] / (p[0] + p[1]) * 100).toFixed(1) + '%');
  L.push('');
  L.push('Yaad rakho: screen ratio ke liye 16:9 aur 3:4 sabse aam hain.');
  return L.join('\n');
});

auto('compare-lists', 'Compare lists', 'Do list do ("===" se alag) - kya sirf pehli me hai aur kya sirf doosri me.', v => {
  const parts = String(v).split(/^\s*={3,}\s*$/m), L = ['Compare lists:'];
  if (parts.length < 2) { L.push('  Pehli list, phir === line, phir doosri list.'); return L.join('\n'); }
  const A = lines(parts[0]).map(x => x.trim()).filter(Boolean);
  const B = lines(parts[1]).map(x => x.trim()).filter(Boolean);
  const sa = new Set(A.map(x => x.toLowerCase())), sb = new Set(B.map(x => x.toLowerCase()));
  const onlyA = A.filter(x => !sb.has(x.toLowerCase())), onlyB = B.filter(x => !sa.has(x.toLowerCase()));
  const both = A.filter(x => sb.has(x.toLowerCase()));
  L.push('  Pehli: ' + A.length + ' | doosri: ' + B.length + ' | dono me: ' + both.length);
  if (onlyA.length) { L.push('  Sirf pehli me (' + onlyA.length + '):'); onlyA.slice(0, 10).forEach(x => L.push('  - ' + x.slice(0, 50))); }
  if (onlyB.length) { L.push('  Sirf doosri me (' + onlyB.length + '):'); onlyB.slice(0, 10).forEach(x => L.push('  - ' + x.slice(0, 50))); }
  if (!onlyA.length && !onlyB.length) L.push('  Dono list bilkul same hain.');
  L.push('');
  L.push('Yaad rakho: bade-chhote akshar ek maane gaye hain.');
  return L.join('\n');
});
