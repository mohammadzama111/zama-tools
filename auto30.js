/* Zama OS - batch 30: new unique rows #221-#231 */
auto('checksum', 'Checksum', 'Text do - chhota checksum number, do copy same hain ya nahi jaanchne ke liye.', v => {
  const t = String(v), L = ['Checksum:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let sum = 0;
  for (let i = 0; i < t.length; i++) sum = (sum * 31 + t.charCodeAt(i)) % 2147483647;
  L.push('  Akshar: ' + t.length);
  L.push('  Checksum: ' + sum.toString(16).toUpperCase());
  L.push('  Simple jod: ' + [...t].reduce((a, c) => a + c.charCodeAt(0), 0));
  L.push('');
  L.push('Yaad rakho: ye sirf tulna ke liye hai - password ya suraksha ke liye nahi.');
  return L.join('\n');
});

auto('random-range', 'Random number', 'Do number do (1 | 100) - beech ka random number, aur kuch aur nikalne ke liye.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.-]/g, ''))), L = ['Random number:'];
  if (isNaN(p[0]) || isNaN(p[1])) { L.push('  Format: 1 | 100'); return L.join('\n'); }
  const lo = Math.min(p[0], p[1]), hi = Math.max(p[0], p[1]);
  L.push('  Range: ' + lo + ' se ' + hi);
  L.push('  Number: ' + (lo + Math.floor(Math.random() * (hi - lo + 1))));
  L.push('  Teesre: ' + [1, 2, 3].map(() => lo + Math.floor(Math.random() * (hi - lo + 1))).join(', '));
  L.push('');
  L.push('Yaad rakho: ye page ke andar ka random hai, koi data bahar nahi jata.');
  return L.join('\n');
});

auto('dice-roll', 'Dice roll', 'Kitne dice aur kitne side do (2d6) - har roll aur jod.', v => {
  const m = String(v).match(/(\d+)\s*d\s*(\d+)/i), L = ['Dice roll:'];
  if (!m) { L.push('  Misal: 2d6 (do dice, chhah side)'); return L.join('\n'); }
  const n = Math.min(20, +m[1]), sides = Math.min(100, +m[2]);
  const rolls = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides));
  L.push('  ' + n + 'd' + sides + ': ' + rolls.join(', '));
  L.push('  Jod: ' + rolls.reduce((a, b) => a + b, 0));
  L.push('  Sabse bada: ' + Math.max(...rolls) + ' | sabse chhota: ' + Math.min(...rolls));
  L.push('');
  L.push('Yaad rakho: har roll barabar mauka - pichle roll se agla nahi badalta.');
  return L.join('\n');
});

auto('coin-flips', 'Coin flips', 'Kitni baar do (10) - heads aur tails ka hisaab.', v => {
  const n = Math.min(200, Number(String(v).replace(/[^0-9]/g, '')) || 10), L = ['Coin flips:'];
  const flips = Array.from({ length: n }, () => Math.random() < 0.5 ? 'H' : 'T');
  L.push('  Flips: ' + n);
  L.push('  ' + flips.join(' '));
  L.push('  Heads: ' + flips.filter(f => f === 'H').length + ' | Tails: ' + flips.filter(f => f === 'T').length);
  L.push('');
  L.push('Yaad rakho: lambi streak aa sakti hai - 5 baar ek hi taraf aana normal hai.');
  return L.join('\n');
});

auto('pick-random', 'Pick random items', 'Lines do, phir "pick: 3" - 3 random items chune jayenge.', v => {
  const t = String(v), L = ['Pick random items:'];
  const m = t.match(/pick\s*:\s*(\d+)/i), n = m ? +m[1] : 1;
  const items = lines(t).filter(l => !/^pick\s*:/i.test(l)).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  if (!items.length) { L.push('  Lines do, aakhir me "pick: 3".'); return L.join('\n'); }
  const picked = items.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(n, items.length));
  L.push('  Items: ' + items.length + ' | chune: ' + picked.length);
  picked.forEach((p, i) => L.push('  ' + (i + 1) + '. ' + p));
  L.push('');
  L.push('Yaad rakho: bina dohrai, ek item ek baar.');
  return L.join('\n');
});

auto('shuffle-list', 'Shuffle list', 'Lines do - tarteeb random ho jayegi (naam ya kaam ke liye).', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Shuffle list:'];
  if (!items.length) { L.push('  Lines khaali hain.'); return L.join('\n'); }
  const sh = items.slice().sort(() => Math.random() - 0.5);
  L.push('  Items: ' + items.length);
  sh.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x.slice(0, 70)));
  L.push('');
  L.push('Yaad rakho: har baar nayi tarteeb milegi.');
  return L.join('\n');
});

auto('random-date', 'Random date', 'Do date do (2026-01-01 | 2026-12-31) - beech ki random tareekh.', v => {
  const L = ['Random date:'], ds = String(v).match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (ds.length < 2) { L.push('  Do date do: 2026-01-01 | 2026-12-31'); return L.join('\n'); }
  const a = Date.parse(ds[0]), b = Date.parse(ds[1]);
  const lo = Math.min(a, b), hi = Math.max(a, b), day = 86400000;
  const pick = () => new Date(lo + Math.floor(Math.random() * ((hi - lo) / day + 1)) * day).toISOString().slice(0, 10);
  L.push('  Range: ' + ds[0] + ' se ' + ds[1]);
  L.push('  Tareekh: ' + pick());
  L.push('  Teen aur: ' + [1, 2, 3].map(pick).join(', '));
  L.push('');
  L.push('Yaad rakho: ye random hai - koi chhutti ya waqt dekh kar nahi chunta.');
  return L.join('\n');
});

auto('minutes-to-time', 'Minutes to time', 'Minutes do (135) - ghante:minute:second me badal jayega.', v => {
  const n = Number(String(v).replace(/[^0-9.]/g, '')), L = ['Minutes to time:'];
  if (isNaN(n)) { L.push('  Minutes do, jaise 135'); return L.join('\n'); }
  const total = Math.round(n * 60);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  L.push('  ' + n + ' minute = ' + h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  L.push('  Bina second: ' + h + ' ghante ' + m + ' minute');
  if (n >= 60) L.push('  Dhyan: ' + Math.floor(n / 60) + ' ghante - beech me break rakho.');
  L.push('');
  L.push('Yaad rakho: ye 60 minute = 1 ghanta ka rule hai.');
  return L.join('\n');
});

auto('lap-splits', 'Lap splits', 'Timestamp list do (00:00, 02:30, 05:10) - har lap ka waqt.', v => {
  const L = ['Lap splits:'], ts = String(v).match(/\d{1,2}:\d{2}(:\d{2})?/g) || [];
  if (ts.length < 2) { L.push('  Kam se kam 2 timestamp do: 00:00, 02:30'); return L.join('\n'); }
  const sec = t => { const p = t.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  let prev = sec(ts[0]);
  L.push('  Start: ' + ts[0]);
  ts.slice(1).forEach((t, i) => {
    const now = sec(t);
    L.push('  Lap ' + (i + 1) + ': ' + fmt(now - prev) + '  (kul ' + fmt(now) + ')');
    prev = now;
  });
  L.push('');
  L.push('  Total: ' + fmt(prev - sec(ts[0])) + ' | lap: ' + (ts.length - 1));
  return L.join('\n');
});

auto('avg-lap', 'Average lap time', 'Lap ke waqt do (1:45, 1:50) - average, sabse tez aur sabse slow.', v => {
  const L = ['Average lap time:'], ts = String(v).match(/\d{1,2}:\d{2}(:\d{2})?/g) || [];
  if (!ts.length) { L.push('  Lap ke waqt do: 1:45, 1:50'); return L.join('\n'); }
  const sec = t => { const p = t.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const arr = ts.map(sec);
  const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
  L.push('  Lap: ' + arr.length + ' | average: ' + fmt(avg));
  L.push('  Sabse tez: ' + fmt(Math.min(...arr)) + ' | sabse slow: ' + fmt(Math.max(...arr)));
  L.push('  Farq: ' + fmt(Math.max(...arr) - Math.min(...arr)));
  const steady = (Math.max(...arr) - Math.min(...arr)) <= avg * 0.1;
  L.push('  ' + (steady ? 'Lap barabar hain - achi baat.' : 'Lap me farq zyada hai - pehla lap slow tha ya thakaan.'));
  L.push('');
  L.push('Yaad rakho: pehla lap hamesha thoda slow hota hai.');
  return L.join('\n');
});

auto('streak-count', 'Streak count', 'Date lines do - lagatar din ka sabse lamba streak.', v => {
  const L = ['Streak count:'];
  const ds = [...new Set((String(v).match(/\d{4}-\d{2}-\d{2}/g) || []))].sort();
  if (!ds.length) { L.push('  Date lines do (YYYY-MM-DD), ek line me ek.'); return L.join('\n'); }
  const day = 86400000;
  let best = 1, cur = 1, bestEnd = ds[0];
  for (let i = 1; i < ds.length; i++) {
    const gap = Math.round((Date.parse(ds[i]) - Date.parse(ds[i - 1])) / day);
    if (gap === 1) { cur++; if (cur > best) { best = cur; bestEnd = ds[i]; } }
    else cur = 1;
  }
  L.push('  Din: ' + ds.length + ' | sabse lamba streak: ' + best + ' din');
  L.push('  Khatam hua: ' + bestEnd);
  const gaps = [];
  for (let i = 1; i < ds.length; i++) { const g = Math.round((Date.parse(ds[i]) - Date.parse(ds[i - 1])) / day); if (g > 1) gaps.push(g - 1); }
  if (gaps.length) L.push('  Chhoote din: ' + gaps.reduce((a, b) => a + b, 0) + ' (' + gaps.length + ' jagah)');
  L.push('');
  L.push('Yaad rakho: ek din chhoota to streak toot jata hai.');
  return L.join('\n');
});
