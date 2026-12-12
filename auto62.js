/* Zama OS - batch 62: new unique rows #541-#550 (typing aur computer kaam) */
auto('typing-speed', 'Typing speed', 'Kitne shabd aur kitne minute - WPM aur galti.', v => {
  const L = ['Typing speed:'];
  let words = 0, minutes = 0, errors = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(shabd|words)\s*\|?\s*(\d+)/i);
    if (a) { words = Number(a[2]); return; }
    const b = t.match(/^(minute|samay|time)\s*\|?\s*([0-9.]+)/i);
    if (b) { minutes = Number(b[2]); return; }
    const c = t.match(/^(galti|error)\s*\|?\s*(\d+)/i);
    if (c) { errors = Number(c[2]); return; }
  });
  if (!words || !minutes) { L.push('  "shabd | 300", "minute | 5", "galti | 6" lines do.'); return L.join('\n'); }
  const wpm = words / minutes, net = (words - errors) / minutes;
  L.push('  Shabd: ' + words + ' | minute: ' + minutes + ' | galti: ' + errors);
  L.push('  Speed: ' + Math.round(wpm) + ' WPM | galti hata kar: ' + Math.round(net) + ' WPM');
  L.push('  Sahi: ' + Math.round((words - errors) / words * 100) + '%');
  L.push('');
  L.push(net < 20 ? 'Shuru me 15-20 WPM normal hai - roz 15 minute practice karo.' : net < 35 ? 'Theek chal raha hai - 35-40 WPM par data entry ka kaam mil jata hai.' : 'Achhi speed hai - accuracy par dhyan do.');
  return L.join('\n');
});

auto('typing-target', 'Typing target plan', 'Abhi ki speed, target aur roz ka waqt - kitne din lagega.', v => {
  const L = ['Typing target plan:'];
  let now = 0, target = 0, perDay = 15;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(abhi|now|speed)\s*\|?\s*(\d+)/i);
    if (a) { now = Number(a[2]); return; }
    const b = t.match(/^(target|chahiye)\s*\|?\s*(\d+)/i);
    if (b) { target = Number(b[2]); return; }
    const c = t.match(/^(roz|daily|minute)\s*\|?\s*(\d+)/i);
    if (c) { perDay = Number(c[2]) || 15; return; }
  });
  if (!now || !target) { L.push('  "abhi | 18", "target | 40", "roz | 15" (minute) lines do.'); return L.join('\n'); }
  const gain = Math.max(0, target - now), weeks = Math.ceil(gain / 2.5);
  L.push('  Abhi: ' + now + ' WPM | target: ' + target + ' | roz: ' + perDay + ' minute');
  L.push('  Badhna hai: ' + gain + ' WPM | lagbhag: ' + weeks + ' hafte');
  L.push('  Kul practice: ' + weeks * 7 * perDay + ' minute');
  L.push('');
  L.push('Yaad rakho: galti ke saath tez likhne se faayda nahi - pehle 95% accuracy, phir speed.');
  return L.join('\n');
});

auto('accuracy-check', 'Typing accuracy', 'Kul shabd aur galtiyan - accuracy kitni hai.', v => {
  const L = ['Typing accuracy:'];
  let total = 0, wrong = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kul|total|shabd)\s*\|?\s*(\d+)/i);
    if (a) { total = Number(a[2]); return; }
    const b = t.match(/^(galti|wrong|error)\s*\|?\s*(\d+)/i);
    if (b) { wrong = Number(b[2]); return; }
  });
  if (!total) { L.push('  "kul | 500" aur "galti | 12" lines do.'); return L.join('\n'); }
  const acc = (total - wrong) / total * 100;
  L.push('  Kul: ' + total + ' | galti: ' + wrong);
  L.push('  Accuracy: ' + (Math.round(acc * 10) / 10) + '%');
  L.push(acc >= 98 ? '  Bahut achha - ab speed badhao.' : acc >= 95 ? '  Theek hai, 98% tak lao.' : '  Pehle accuracy - dheere likho, galti kam karo.');
  L.push('');
  L.push('Yaad rakho: galti wala document dobara likhna padta hai.');
  return L.join('\n');
});

auto('typing-time', 'Time to type', 'Kitne shabd aur speed - kitna samay lagega.', v => {
  const L = ['Time to type:'];
  let words = 0, wpm = 0, brk = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(shabd|words|page)\s*\|?\s*(\d+)/i);
    if (a) { words = /page/i.test(t) ? Number(a[2]) * 300 : Number(a[2]); return; }
    const b = t.match(/^(speed|wpm)\s*\|?\s*(\d+)/i);
    if (b) { wpm = Number(b[2]); return; }
    const c = t.match(/^(break|aaram)\s*\|?\s*(\d+)/i);
    if (c) { brk = Number(c[2]); return; }
  });
  if (!words || !wpm) { L.push('  "shabd | 1200", "speed | 30" lines do. "page | 4" bhi.'); return L.join('\n'); }
  const mins = words / wpm;
  L.push('  Shabd: ' + words + ' | speed: ' + wpm + ' WPM');
  L.push('  Samay: ' + Math.round(mins) + ' minute' + (brk ? ' | break ke saath: ' + Math.round(mins + brk) : ''));
  L.push('  Har ghante: ' + Math.round(wpm * 60) + ' shabd');
  L.push('');
  L.push('Yaad rakho: har 45 minute par 5 minute ka break lo.');
  return L.join('\n');
});

auto('shortcut-list', 'Shortcut list', 'Kaam ki lines - kaunse keyboard shortcut yaad rakhne hain.', v => {
  const L = ['Shortcut list:'];
  const raw = lines(v).join(' ').toLowerCase();
  const base = [['Copy', 'Ctrl + C'], ['Paste', 'Ctrl + V'], ['Cut', 'Ctrl + X'], ['Undo', 'Ctrl + Z'], ['Save', 'Ctrl + S'], ['Select all', 'Ctrl + A'], ['Find', 'Ctrl + F']];
  const extra = [];
  if (/excel|sheet|hisaab|table/.test(raw)) extra.push(['Cell edit', 'F2'], ['Sum', 'Alt + ='], ['Column width', 'Alt + H + O + W']);
  if (/word|likhna|document|resume/.test(raw)) extra.push(['Bold', 'Ctrl + B'], ['Line break', 'Shift + Enter'], ['Heading', 'Ctrl + Alt + 1']);
  if (/browser|internet|web/.test(raw)) extra.push(['Naya tab', 'Ctrl + T'], ['Tab band', 'Ctrl + W'], ['Address bar', 'Ctrl + L']);
  const list = base.concat(extra);
  L.push('  Kaam: ' + (raw || 'aam computer kaam'));
  list.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x[0] + ' - ' + x[1]));
  L.push('');
  L.push('Yaad rakho: roz 3 shortcut yaad karo aur use karo - mahine me 30 yaad ho jayenge.');
  return L.join('\n');
});

auto('data-entry-rate', 'Data entry rate', 'Kitni entry aur kitna samay - ghante ka rate aur kul samay.', v => {
  const L = ['Data entry rate:'];
  let entries = 0, minutes = 0, total = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(entry|likhi|kitni)\s*\|?\s*(\d+)/i);
    if (a) { entries = Number(a[2]); return; }
    const b = t.match(/^(minute|samay|time)\s*\|?\s*(\d+)/i);
    if (b) { minutes = Number(b[2]); return; }
    const c = t.match(/^(kul|total|baaki)\s*\|?\s*(\d+)/i);
    if (c) { total = Number(c[2]); return; }
  });
  if (!entries || !minutes) { L.push('  "entry | 60", "minute | 30" lines do. "kul | 500" bhi.'); return L.join('\n'); }
  const perMin = entries / minutes;
  L.push('  ' + entries + ' entry / ' + minutes + ' minute = ' + (Math.round(perMin * 10) / 10) + ' per minute');
  L.push('  Ghante ka: ' + Math.round(perMin * 60) + ' entry');
  if (total) L.push('  ' + total + ' entry me: ' + Math.round(total / perMin) + ' minute');
  L.push('');
  L.push('Yaad rakho: har 20 entry ke baad check karo - aakhir me 500 entry sudharna mushkil hota hai.');
  return L.join('\n');
});

auto('copy-typing-plan', 'Copy typing plan', 'Kitne page aur roz kitne - kitne din lagega.', v => {
  const L = ['Copy typing plan:'];
  let pages = 0, perDay = 0, perPage = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(roz|daily|din\s*me)\s*\|?\s*(\d+)/i);
    if (b) { perDay = Number(b[2]); return; }
    const c = t.match(/^(per\s*page|ek\s*page)\s*\|?\s*(\d+)/i);
    if (c) { perPage = Number(c[2]) || 30; return; }
  });
  if (!pages) { L.push('  "page | 40" aur "roz | 3" (page) likho.'); return L.join('\n'); }
  const pd = perDay || 3, days = Math.ceil(pages / pd);
  L.push('  Page: ' + pages + ' | roz: ' + pd + ' page');
  L.push('  Din: ' + days + ' | ek page: ' + perPage + ' minute | roz ka kaam: ' + pd * perPage + ' minute');
  L.push('');
  L.push('Yaad rakho: roz thoda karo to galti kam hoti hai.');
  return L.join('\n');
});

auto('computer-syllabus', 'Computer learning order', 'Kya seekhna hai lines - kis tarteeb se.', v => {
  const L = ['Computer learning order:'], items = [];
  lines(v).forEach(l => { const t = l.trim(); if (t) items.push(t); });
  if (!items.length) { L.push('  Jo seekhna hai wo lines me likho (typing, excel, email...).'); return L.join('\n'); }
  const rank = t => {
    const s = t.toLowerCase();
    if (/typing|keyboard/.test(s)) return 1;
    if (/word|likhna|document/.test(s)) return 2;
    if (/excel|sheet|hisaab/.test(s)) return 3;
    if (/email|mail/.test(s)) return 4;
    if (/internet|browser|search/.test(s)) return 5;
    if (/photo|video|design|canva/.test(s)) return 6;
    return 7;
  };
  items.sort((a, b) => rank(a) - rank(b));
  items.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x));
  L.push('');
  L.push('Yaad rakho: pehle typing - baaki sab kaam usi par tika hai. Roz 20 minute, 3 hafte.');
  return L.join('\n');
});

auto('backup-habit', 'Backup habit', 'Kitni file aur kitne din - kab backup karna hai.', v => {
  const L = ['Backup habit:'];
  let files = 0, days = 7, size = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(file|files|kitab)\s*\|?\s*(\d+)/i);
    if (a) { files = Number(a[2]); return; }
    const b = t.match(/^(din|days|gap)\s*\|?\s*(\d+)/i);
    if (b) { days = Number(b[2]) || 7; return; }
    const c = t.match(/^(size|mb|naap)\s*\|?\s*([0-9.]+)/i);
    if (c) { size = Number(c[2]); return; }
  });
  if (!files) { L.push('  "file | 120" aur "din | 7" lines do. "size | 300" (MB) bhi.'); return L.join('\n'); }
  L.push('  File: ' + files + ' | backup har: ' + days + ' din');
  L.push('  Mahine me: ' + Math.ceil(30 / days) + ' baar');
  if (size) L.push('  Ek backup: ' + size + ' MB | mahine ka data: ' + Math.round(size * Math.ceil(30 / days)) + ' MB');
  L.push('  Do jagah rakho: phone + Google Drive (ya pen drive)');
  L.push('');
  L.push('Yaad rakho: backup wahi hai jo doosri jagah hai - sirf phone me rakhna backup nahi hai.');
  return L.join('\n');
});

auto('net-speed-check', 'Net speed check', 'Kitna MB utra aur kitne second - speed kitni hai.', v => {
  const L = ['Net speed check:'];
  let mb = 0, seconds = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(mb|size|file)\s*\|?\s*([0-9.]+)/i);
    if (a) { mb = Number(a[2]); return; }
    const b = t.match(/^(second|sec|samay)\s*\|?\s*([0-9.]+)/i);
    if (b) { seconds = Number(b[2]); return; }
  });
  if (!mb || !seconds) { L.push('  "mb | 50" aur "second | 40" lines do.'); return L.join('\n'); }
  const mbs = mb / seconds, mbps = mbs * 8;
  L.push('  ' + mb + ' MB / ' + seconds + ' second');
  L.push('  Speed: ' + (Math.round(mbs * 100) / 100) + ' MB/s = ' + (Math.round(mbps * 10) / 10) + ' Mbps');
  L.push('  Ghante me: ' + (Math.round(mbs * 3600 / 102.4) / 10) + ' GB');
  L.push('');
  L.push(mbps < 2 ? 'Bahut dheemi - router ke paas jao ya data use karo.' : mbps < 10 ? 'Theek hai - video 480p par chalega.' : 'Achhi speed hai.');
  return L.join('\n');
});
