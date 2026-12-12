/* Zama OS - batch 61: new unique rows #531-#540 (post calendar) */
auto('post-calendar', 'Post calendar', 'Topic ki lines aur kitne din - kis din kya post karna hai.', v => {
  const L = ['Post calendar:'];
  let days = 0; const topics = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const d = t.match(/^(din|days|hafte)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    topics.push(t);
  });
  if (!days || !topics.length) { L.push('  "din | 7" aur phir ek line me ek topic likho.'); return L.join('\n'); }
  const per = Math.ceil(topics.length / days);
  L.push('  Topic: ' + topics.length + ' | din: ' + days + ' | roz: ' + per);
  for (let i = 0; i < days; i++) {
    const b = topics.slice(i * per, (i + 1) * per);
    L.push('  Din ' + (i + 1) + ': ' + (b.length ? b.join(' + ') : 'aaram / purana post dobara'));
  }
  L.push('');
  L.push('Yaad rakho: ek din me 2 se zyada post mat karo - audience thak jati hai aur reach gir jati hai.');
  return L.join('\n');
});

auto('series-plan', 'Series plan', 'Kitne episode aur hafte - kaunse hafte kaun sa part.', v => {
  const L = ['Series plan:'];
  let parts = 0, perWeek = 2, start = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(episode|part|kadi)\s*\|?\s*(\d+)/i);
    if (a) { parts = Number(a[2]); return; }
    const b = t.match(/^(hafte\s*me|per\s*week|weekly)\s*\|?\s*(\d+)/i);
    if (b) { perWeek = Number(b[2]) || 2; return; }
    const c = t.match(/^(shuru|start|number)\s*\|?\s*(\d+)/i);
    if (c) { start = Number(c[2]); return; }
  });
  if (!parts) { L.push('  "episode | 8" aur "hafte me | 2" likho.'); return L.join('\n'); }
  const weeks = Math.ceil(parts / perWeek);
  L.push('  Episode: ' + parts + ' | hafte me: ' + perWeek + ' | hafte: ' + weeks);
  for (let i = 0; i < Math.min(weeks, 10); i++) {
    const eps = [];
    for (let j = 0; j < perWeek; j++) { const n = start + i * perWeek + j; if (n <= start + parts - 1) eps.push('Part ' + n); }
    L.push('  Hafte ' + (i + 1) + ': ' + eps.join(', '));
  }
  if (weeks > 10) L.push('  ...aur ' + (weeks - 10) + ' hafte');
  L.push('');
  L.push('Yaad rakho: series shuru karne se pehle 3-4 episode taiyar rakho - beech me rukna sabse kharab lagta hai.');
  return L.join('\n');
});

auto('monthly-output', 'Monthly output', 'Hafte me kitne post aur kitne hafte - mahine ka hisaab.', v => {
  const L = ['Monthly output:'];
  let perWeek = 0, weeks = 4, buffer = 20;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(hafte\s*me|per\s*week)\s*\|?\s*(\d+)/i);
    if (a) { perWeek = Number(a[2]); return; }
    const b = t.match(/^(hafte|weeks)\s*\|?\s*(\d+)/i);
    if (b) { weeks = Number(b[2]) || 4; return; }
    const c = t.match(/^(buffer|extra)\s*\|?\s*(\d+)/i);
    if (c) { buffer = Number(c[2]); return; }
  });
  if (!perWeek) { L.push('  "hafte me | 3" aur "hafte | 4" likho.'); return L.join('\n'); }
  const total = perWeek * weeks;
  const need = Math.ceil(total * (1 + buffer / 100));
  L.push('  Hafte me: ' + perWeek + ' | hafte: ' + weeks + ' | mahine me: ' + total + ' post');
  L.push('  ' + buffer + '% buffer ke saath taiyar rakho: ' + need);
  L.push('  Roz ka kaam: ' + (Math.round(total / (weeks * 7) * 100) / 100) + ' post');
  L.push('');
  L.push('Yaad rakho: buffer ka matlab hai bimar ho ya net na ho to bhi post ruke na.');
  return L.join('\n');
});

auto('topic-bank', 'Topic bank', 'Topic ki lines - kitne hain, kaunse type ke.', v => {
  const L = ['Topic bank:'], rows = [];
  lines(v).forEach(l => { const t = l.trim(); if (t) rows.push(t); });
  if (!rows.length) { L.push('  Ek line me ek topic likho.'); return L.join('\n'); }
  const groups = {};
  rows.forEach(t => {
    const k = /kaise|tarika|steps|method/i.test(t) ? 'Kaise karein' : /kya|kyun|matlab|why/i.test(t) ? 'Samjhao' : /misal|example|kahani|story/i.test(t) ? 'Kahani/misal' : /list|top|best/i.test(t) ? 'List' : 'Baaki';
    groups[k] = (groups[k] || 0) + 1;
  });
  L.push('  Kul topic: ' + rows.length);
  Object.keys(groups).forEach(k => L.push('  - ' + k + ': ' + groups[k]));
  const thin = Object.keys(groups).filter(k => groups[k] < 2);
  L.push('');
  L.push(thin.length ? 'Kam type ke topic: ' + thin.join(', ') + ' - inme aur socho, warna feed ek jaisa lagega.' : 'Sab type theek hain.');
  return L.join('\n');
});

auto('repeat-check', 'Topic repeat check', 'Topic ki lines - koi topic dobara to nahi.', v => {
  const L = ['Topic repeat check:'], seen = {}, dup = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const k = t.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
    if (seen[k]) dup.push(t); else seen[k] = 1;
  });
  const total = Object.keys(seen).length + dup.length;
  if (!total) { L.push('  Ek line me ek topic likho.'); return L.join('\n'); }
  L.push('  Kul: ' + total + ' | alag: ' + Object.keys(seen).length + ' | repeat: ' + dup.length);
  if (dup.length) { L.push('  Repeat:'); dup.forEach(d => L.push('    - ' + d)); }
  L.push('');
  L.push(dup.length ? 'Repeat wale topic hatao ya naya angle do - wahi baat dobara sunne se log chhod dete hain.' : 'Koi topic repeat nahi - achha.');
  return L.join('\n');
});

auto('caption-slot', 'Caption length fit', 'Caption ka limit aur aapka text - andar hai ya nahi.', v => {
  const L = ['Caption length fit:'];
  let limit = 125, text = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(limit|limit\s*\||pahli\s*line)\s*\|?\s*(\d+)/i);
    if (a) { limit = Number(a[2]) || 125; return; }
    text += (text ? ' ' : '') + t;
  });
  if (!text) { L.push('  Caption likho. "limit | 125" se limit badal sakte ho.'); return L.join('\n'); }
  const words = text.split(/\s+/).filter(Boolean).length;
  const first = text.slice(0, limit);
  L.push('  Caption: ' + text.length + ' akshar | ' + words + ' shabd');
  L.push('  Limit: ' + limit + ' akshar (isse aage "aur padho" aa jata hai)');
  L.push(text.length <= limit ? '  Poora dikhega.' : '  ' + (text.length - limit) + ' akshar chhup jayenge.');
  L.push('  Pahli line: "' + first + (text.length > limit ? '...' : '') + '"');
  L.push('');
  L.push('Yaad rakho: pahle ' + limit + ' akshar me hi hook daalo - wahi log padhte hain.');
  return L.join('\n');
});

auto('reel-batch', 'Reel batch time', 'Hafte me kitne reel aur ek reel me kitna waqt - mahine ka kaam.', v => {
  const L = ['Reel batch time:'];
  let perWeek = 0, minutes = 0, edit = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(reel|video)\s*\|?\s*(\d+)/i);
    if (a) { perWeek = Number(a[2]); return; }
    const b = t.match(/^(minute|banane\s*me)\s*\|?\s*(\d+)/i);
    if (b) { minutes = Number(b[2]) || 0; return; }
    const c = t.match(/^(edit|editing)\s*\|?\s*(\d+)/i);
    if (c) { edit = Number(c[2]) || 0; return; }
  });
  if (!perWeek) { L.push('  "reel | 3" (hafte me), "minute | 20" (banane me), "edit | 15" lines do.'); return L.join('\n'); }
  const one = minutes + edit;
  L.push('  Hafte me reel: ' + perWeek + ' | ek reel: ' + one + ' minute');
  L.push('  Hafte ka kaam: ' + (Math.round(one * perWeek / 6) / 10) + ' ghanta');
  L.push('  Mahine ka: ' + (Math.round(one * perWeek * 4 / 6) / 10) + ' ghanta');
  L.push('  Ek baithak me 2-3 reel banao: ' + Math.ceil(perWeek / 3) + ' baithak hafte me');
  L.push('');
  L.push('Yaad rakho: ek hi baithak me 2-3 reel banao - har din camera lagaana mushkil hota hai.');
  return L.join('\n');
});

auto('holiday-slots', 'Post on dates', 'Topic | din (1-31) lines - kis tareekh par kya.', v => {
  const L = ['Post on dates:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const d = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || !d) return;
    rows.push({ t: p[0], d });
  });
  if (!rows.length) { L.push('  Format: naya saal | 1'); return L.join('\n'); }
  rows.sort((a, b) => a.d - b.d);
  rows.forEach(r => L.push('  ' + r.d + ' tareekh: ' + r.t));
  L.push('');
  L.push('Kul: ' + rows.length + ' post | ' + (rows[0].d) + ' se ' + (rows[rows.length - 1].d) + ' tareekh tak');
  L.push('Yaad rakho: bade din ke post 2 din pehle banao - us din net aur waqt dono kam milte hain.');
  return L.join('\n');
});

auto('content-mix', 'Content mix', 'Type | kitne post lines - mix theek hai ya nahi.', v => {
  const L = ['Content mix:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: padhai | 6'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => {
    const pct = Math.round(r.c / tot * 100);
    L.push('  - ' + r.n + ': ' + r.c + ' (' + pct + '%) ' + '#'.repeat(Math.max(1, Math.round(pct / 5))));
  });
  L.push('');
  L.push('Kul: ' + tot + ' post | sabse zyada: ' + rows[0].n + ' (' + Math.round(rows[0].c / tot * 100) + '%)');
  L.push(rows[0].c / tot > 0.6 ? 'Ek hi type zyada hai - thoda badlo, warna naye log nahi judenge.' : 'Mix theek hai.');
  return L.join('\n');
});

auto('posting-budget', 'Posting data cost', 'Ek post ka data aur mahine ke post - kitna data lagega.', v => {
  const L = ['Posting data cost:'];
  let mbPerPost = 0, posts = 0, limitGB = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(ek\s*post|per\s*post|mb)\s*\|?\s*([0-9.]+)/i);
    if (a) { mbPerPost = Number(a[2]); return; }
    const b = t.match(/^(post|mahine)\s*\|?\s*(\d+)/i);
    if (b) { posts = Number(b[2]); return; }
    const c = t.match(/^(limit|data)\s*\|?\s*([0-9.]+)\s*(gb)?/i);
    if (c) { limitGB = Number(c[2]) * (/gb/i.test(c[3] || '') ? 1 : 1 / 1024); return; }
  });
  if (!mbPerPost || !posts) { L.push('  "ek post | 40" (MB) aur "post | 30" (mahine me) likho.'); return L.join('\n'); }
  const total = mbPerPost * posts;
  L.push('  Ek post: ' + mbPerPost + ' MB | mahine ke post: ' + posts);
  L.push('  Data: ' + (Math.round(total / 102.4) / 10) + ' GB');
  if (limitGB) L.push(limitGB >= total / 1024 ? '  Plan me aa jayega (limit ' + limitGB + ' GB).' : '  Plan se zyada - ' + (Math.round((total / 1024 - limitGB) * 10) / 10) + ' GB zyada.');
  L.push('');
  L.push('Yaad rakho: upload se pehle Wi-Fi par video taiyar karo - mobile data me upload mehnga padta hai.');
  return L.join('\n');
});
