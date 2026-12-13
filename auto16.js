/* Zama OS - batch 16 automations (rules, no keys, no network) */
auto('cover-text-fit', 'Cover text fit', 'Cover | text lines do - kaunse cover par text bahut lamba hai, 1080x1440 ke hisaab se.', v => {
  const L = ['Cover text fit (1080x1440):'], bad = [], ok = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const text = p[1] || '', n = text.length, words = text.split(/\s+/).filter(Boolean).length;
    if (!n) bad.push('  - ' + p[0] + ': text khaali hai');
    else if (n > 45) bad.push('  - ' + p[0] + ': ' + n + ' akshar, ' + words + ' shabd - chhota karo (45 tak)');
    else ok.push(p[0] + ' (' + n + ')');
  });
  L.push('  Theek: ' + ok.length + ' | chhota karna hai: ' + bad.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: cover1.png | Al-Kafi Jild 2');
  L.push('');
  L.push('  Mobile par cover chhota dikhta hai - 3 se 5 shabd sabse achhe lagte hain.');
  L.push('Yaad rakho: ye akshar ginta hai; asli cover par dekhna zaroori hai.');
  return L.join('\n');
});

auto('copy-mismatch', 'Copy page mismatch', 'Do jagah ka wahi text do (page A | page B) - jahan copy purani reh gayi, woh milega.', v => {
  const L = ['Copy page mismatch:'], bad = [], ok = [];
  const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const words = s => new Set(norm(s).split(' ').filter(Boolean));
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2 || !p[0] || !p[1]) return;
    const a = words(p[0]), b = words(p[1]);
    let same = 0; a.forEach(w => { if (b.has(w)) same++; });
    const sim = same / Math.max(1, Math.max(a.size, b.size));
    if (sim < 0.6) bad.push('  - "' + p[0].slice(0, 30) + '" vs "' + p[1].slice(0, 30) + '" (' + Math.round(sim * 100) + '% milta hai)');
    else ok.push(Math.round(sim * 100) + '%');
  });
  L.push('  Milte hain: ' + ok.length + ' | alag: ' + bad.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: page A ka text | page B ka text');
  L.push('');
  L.push('Yaad rakho: ye shabd milata hai; matlab badla hai ya nahi woh aap hi samjhoge.');
  return L.join('\n');
});

auto('upload-backfill', 'Upload date backfill', 'Kitab | date lines do - jiski date nahi, galat tarteeb me ya aage ki hai, woh milega.', v => {
  const L = ['Upload date backfill:'], rows = [], miss = [], future = [];
  const now = Date.now();
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0]) return;
    if (!d) { miss.push(p[0]); return; }
    const ts = Date.parse(d[0]);
    if (ts > now) future.push(p[0] + ' (' + d[0] + ')');
    rows.push({ b: p[0], d: d[0], ts });
  });
  rows.sort((a, b) => a.ts - b.ts);
  L.push('  Date ke saath: ' + rows.length + ' | bina date: ' + miss.length + ' | aage ki date: ' + future.length);
  if (miss.length) L.push('  Date nahi: ' + miss.slice(0, 10).join(', '));
  if (future.length) L.push('  Aage ki date (galat): ' + future.slice(0, 8).join(', '));
  if (rows.length) { L.push('  Sabse purani: ' + rows[0].b + ' (' + rows[0].d + ')'); L.push('  Sabse nayi: ' + rows[rows.length - 1].b + ' (' + rows[rows.length - 1].d + ')'); }
  L.push('');
  L.push('Kya karo: bina date wali kitabon par asli date daalo, aage ki date theek karo.');
  return L.join('\n');
});

auto('section-drift', 'Section count drift', 'Section | count do, phir ===, phir naya count - kis section me farq aaya, woh milega.', v => {
  const t = String(v), parts = t.split(/^\s*={3,}\s*$/m), L = ['Section count drift:'];
  const read = s => { const m = {}; lines(s || '').forEach(l => { const p = l.split('|').map(x => x.trim()); const c = Number((p[1] || '').replace(/[^0-9]/g, '')); if (p[0] && !isNaN(c)) m[p[0]] = c; }); return m; };
  const before = read(parts[0]), after = read(parts[1]);
  const keys = [...new Set(Object.keys(before).concat(Object.keys(after)))];
  if (!keys.length) { L.push('  Format: History | 647  (phir === line, phir naya count)'); return L.join('\n'); }
  let drift = 0;
  keys.forEach(k => {
    const a = before[k], b = after[k];
    if (a === undefined) { L.push('  + ' + k + ': naya section (' + b + ')'); drift++; }
    else if (b === undefined) { L.push('  - ' + k + ': gayab ho gaya (tha ' + a + ')'); drift++; }
    else if (a !== b) { L.push('  ~ ' + k + ': ' + a + ' -> ' + b + ' (' + (b - a > 0 ? '+' : '') + (b - a) + ')'); drift++; }
  });
  const totA = Object.values(before).reduce((x, y) => x + y, 0), totB = Object.values(after).reduce((x, y) => x + y, 0);
  L.push('');
  L.push('  Total: ' + totA + ' -> ' + totB + ' | badle section: ' + drift);
  if (!drift) L.push('  Koi farq nahi.');
  else L.push('  Kya karo: har badle section ki wajah likho (kitab add hui, ya category badli).');
  return L.join('\n');
});

auto('description-links', 'Description link check', 'Item | link lines do - khaali, http aur do jagah same link pakde jayenge.', v => {
  const L = ['Description link check:'], empty = [], http = [], seen = {}, dup = [];
  let n = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    n++;
    const link = p[1] || '';
    if (!link) { empty.push(p[0]); return; }
    if (/^http:\/\//i.test(link)) http.push(p[0] + ' -> ' + link.slice(0, 40));
    if (seen[link]) dup.push(p[0] + ' aur ' + seen[link] + ' (same link)');
    else seen[link] = p[0];
  });
  L.push('  Items: ' + n + ' | link nahi: ' + empty.length + ' | http: ' + http.length + ' | same link: ' + dup.length);
  if (empty.length) L.push('  Link nahi: ' + empty.slice(0, 8).join(', '));
  http.slice(0, 6).forEach(x => L.push('  - http (https karo): ' + x));
  dup.slice(0, 6).forEach(x => L.push('  - ' + x));
  if (!empty.length && !http.length && !dup.length) L.push('  Sab link theek lag rahe hain.');
  L.push('');
  L.push('Yaad rakho: ye likhe hue link par chala hai; link khulta hai ya nahi woh alag check hai.');
  return L.join('\n');
});

auto('upload-drift', 'Upload time drift', 'Upload | date lines do - uploads ke beech ka gap aur rukawat dikh jayegi.', v => {
  const L = ['Upload time drift:'], rows = [];
  const day = 86400000;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0] || !d) return;
    rows.push({ n: p[0], ts: Date.parse(d[0]), d: d[0] });
  });
  if (rows.length < 2) { L.push('  Kam se kam 2 upload chahiye (upload | 2026-12-12).'); return L.join('\n'); }
  rows.sort((a, b) => a.ts - b.ts);
  const gaps = [];
  for (let i = 1; i < rows.length; i++) gaps.push({ from: rows[i - 1].n, to: rows[i].n, days: Math.round((rows[i].ts - rows[i - 1].ts) / day) });
  const avg = gaps.reduce((a, g) => a + g.days, 0) / gaps.length;
  L.push('  Upload: ' + rows.length + ' | average gap: ' + avg.toFixed(1) + ' din');
  const stall = gaps.filter(g => g.days > avg * 2 + 1);
  stall.slice(0, 8).forEach(g => L.push('  - rukawat: ' + g.from + ' -> ' + g.to + ' (' + g.days + ' din)'));
  if (!stall.length) L.push('  Upload barabar chal rahe hain.');
  L.push('');
  L.push('Yaad rakho: ye date par chala hai; rukawat ki wajah aap hi bata sakte ho.');
  return L.join('\n');
});

auto('comment-backlog', 'Comment backlog', 'Date | comments lines do - kahan backlog badh raha hai, trend ke saath.', v => {
  const L = ['Comment backlog:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const c = Number((p[1] || '').replace(/[^0-9]/g, ''));
    const d = (p[0] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!d || isNaN(c)) return;
    rows.push({ d: d[0], c });
  });
  if (!rows.length) { L.push('  Format: 2026-12-12 | 14'); return L.join('\n'); }
  rows.sort((a, b) => a.d.localeCompare(b.d));
  const total = rows.reduce((a, r) => a + r.c, 0);
  L.push('  Din: ' + rows.length + ' | total comments: ' + total + ' | roz average: ' + Math.round(total / rows.length));
  const high = rows.filter(r => r.c > total / rows.length * 1.5);
  if (high.length) { L.push('  Zyada wale din:'); high.slice(0, 6).forEach(r => L.push('  - ' + r.d + ': ' + r.c)); }
  const first = rows[0].c, last = rows[rows.length - 1].c;
  L.push('  Trend: ' + (last > first ? 'badh raha hai' : last < first ? 'kam ho raha hai' : 'barabar'));
  L.push('');
  L.push('Kya karo: zyada comments wale din ka video dobara share karo - wahi log pasand kar rahe hain.');
  return L.join('\n');
});

auto('script-read-time', 'Script read time', 'Script paste karo - kitne shabd aur bolne me kitna waqt, reel ke hisaab se.', v => {
  const t = String(v).trim(), L = ['Script read time:'];
  const words = t.split(/\s+/).filter(Boolean).length;
  if (!words) { L.push('  Script khaali hai.'); return L.join('\n'); }
  const sec = Math.round(words / 130 * 60);
  L.push('  Shabd: ' + words);
  L.push('  Bolne ka waqt: ~' + sec + ' second (' + (sec / 60).toFixed(1) + ' minute, 130 shabd/mnt)');
  if (sec > 60) L.push('  Reel ke liye lamba hai (' + (sec - 60) + ' second zyada) - kaato ya do hisson me karo.');
  else if (sec < 10) L.push('  Bahut chhota hai - ek line aur jodo.');
  else L.push('  Reel ke liye theek lambai.');
  L.push('  Lines: ' + t.split('\n').filter(Boolean).length);
  L.push('');
  L.push('Yaad rakho: ye 130 shabd/mnt ka rule hai; aapki raftaar se farq aayega.');
  return L.join('\n');
});

auto('length-budget', 'Length budget', 'Hissa | shabd lines do - kaunsa hissa budget se lamba hai, list mil jayegi.', v => {
  const L = ['Length budget:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const w = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(w)) return;
    rows.push({ s: p[0], w });
  });
  if (!rows.length) { L.push('  Format: Hissa 1 | 120 shabd'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.w, 0), avg = total / rows.length;
  L.push('  Hissa: ' + rows.length + ' | total shabd: ' + total + ' | average: ' + Math.round(avg));
  rows.forEach(r => L.push('  - ' + r.s + ': ' + r.w + (r.w > avg * 1.5 ? '  (budget se lamba)' : r.w < avg * 0.5 ? '  (bahut chhota)' : '')));
  L.push('');
  L.push('Kya karo: lamba hissa kaato, uska hissa chhote hisse me jodo.');
  return L.join('\n');
});

auto('build-sort', 'Build sort', 'Build ke naam do - sahi tarteeb (purana se naya) aur ajeeb naam pakde jayenge.', v => {
  const L = ['Build sort:'], rows = [], odd = [];
  lines(v).forEach(l => {
    const s = l.replace(/^[-*\s]+/, '').trim();
    if (!s) return;
    const m = s.match(/v?(\d+)\.(\d+)\.(\d+)/i);
    if (!m) { odd.push(s); return; }
    rows.push({ s, key: [+m[1], +m[2], +m[3]] });
  });
  rows.sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.key[2] - b.key[2]);
  L.push('  Version wale: ' + rows.length + ' | bina number: ' + odd.length);
  rows.slice(-8).forEach(r => L.push('  - ' + r.s));
  if (rows.length) L.push('  Sabse naya: ' + rows[rows.length - 1].s);
  if (odd.length) L.push('  Naam theek karo (v0.1.x jaisa rakho): ' + odd.slice(0, 8).join(', '));
  L.push('');
  L.push('Yaad rakho: ye number se sort karta hai; naam ke aage ka text nahi dekhta.');
  return L.join('\n');
});
