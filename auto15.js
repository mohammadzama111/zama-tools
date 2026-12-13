/* Zama OS - batch 15 automations (rules, no keys, no network) */
auto('redirect-chain', 'Redirect chain', 'From | to pairs do - lambi chain aur loop (gol-gol) pakdi jayegi.', v => {
  const L = ['Redirect chain:'], map = {};
  lines(v).forEach(l => { const p = l.split('|').map(s => s.trim()); if (p[0] && p[1]) map[p[0]] = p[1]; });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: /old | /new'); return L.join('\n'); }
  const loops = [], long = [];
  keys.forEach(k => {
    const seen = [k]; let cur = map[k], steps = 1;
    while (cur && map[cur] !== undefined && steps < 12) {
      if (seen.includes(cur)) { loops.push('  - ' + seen.join(' -> ') + ' -> ' + cur); return; }
      seen.push(cur); cur = map[cur]; steps++;
    }
    if (steps > 2) long.push('  - ' + seen.join(' -> '));
  });
  L.push('  Redirects: ' + keys.length);
  const uniqLoops = [...new Set(loops.map(x => x.replace(/^\s*-\s*/, '').split(' -> ').slice(0, -1).sort().join('|')))];
  const loopShown = {};
  const loopLines = [];
  loops.forEach(x => { const k = x.replace(/^\s*-\s*/, '').split(' -> ').slice(0, -1).sort().join('|'); if (!loopShown[k]) { loopShown[k] = 1; loopLines.push(x); } });
  if (loopLines.length) { L.push('  LOOP (page kabhi nahi khulega):'); loopLines.slice(0, 4).forEach(x => L.push(x)); }
  if (long.length) { L.push('  Lambi chain (ek hop me seedha kar do):'); long.slice(0, 6).forEach(x => L.push(x)); }
  if (!loops.length && !long.length) L.push('  Sab seedhe redirect hain.');
  L.push('');
  L.push('Yaad rakho: ye aapke diye pairs par chala hai; asli server ka behaviour khud check karo.');
  return L.join('\n');
});

auto('og-preview', 'OG preview check', 'Page ka HTML paste karo - WhatsApp/social preview ke tags maujood hain ya nahi.', v => {
  const t = String(v), L = ['OG preview check:'], miss = [];
  const has = re => re.test(t);
  if (!has(/property\s*=\s*["']og:title["']/i)) miss.push('og:title');
  if (!has(/property\s*=\s*["']og:description["']/i)) miss.push('og:description');
  if (!has(/property\s*=\s*["']og:image["']/i)) miss.push('og:image');
  if (!has(/property\s*=\s*["']og:url["']/i)) miss.push('og:url');
  if (!has(/<title>[^<]+<\/title>/i)) miss.push('<title>');
  L.push('  Kami: ' + miss.length);
  if (miss.length) { L.push('  Chhoot rahe:'); miss.forEach(m => L.push('  - ' + m)); L.push('  Iske bina WhatsApp par link khaali box jaisa dikhta hai.'); }
  else L.push('  Sab preview tags maujood hain.');
  const img = (t.match(/og:image["']\s*content\s*=\s*["']([^"']+)/i) || [])[1];
  if (img) L.push('  Image: ' + img.slice(0, 60) + ' (1200x630 theek rehta hai)');
  L.push('');
  L.push('Yaad rakho: ye tag dekh kar chala hai; asli preview WhatsApp me link bhej kar dekho.');
  return L.join('\n');
});

auto('mixed-content', 'Mixed content check', 'Page ka HTML paste karo - http:// wali cheezein https page par block ho jati hain.', v => {
  const t = String(v), L = ['Mixed content check:'], bad = [];
  const re = /(?:src|href|action)\s*=\s*["'](http:\/\/[^"']+)["']/gi;
  let m;
  while ((m = re.exec(t))) bad.push('  - ' + m[1].slice(0, 70));
  const uniq = [...new Set(bad)];
  L.push('  http:// resources: ' + uniq.length);
  uniq.slice(0, 12).forEach(b => L.push(b));
  if (uniq.length) L.push('  Kya karo: har http:// ko https:// karo (agar site https par hai).');
  else L.push('  Koi http:// resource nahi mila.');
  if (/<form[^>]+action\s*=\s*["']http:/i.test(t)) L.push('  Dhyan: form http par ja raha hai - data safar me khula rehta hai.');
  L.push('');
  L.push('Yaad rakho: ye HTML padh kar chala hai, AI se nahi.');
  return L.join('\n');
});

auto('paper-blueprint', 'Paper blueprint', 'Subject | marks lines do - paper ka blueprint bane aur total marks jud jaye.', v => {
  const L = ['Paper blueprint:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const marks = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || !marks) return;
    rows.push({ s: p[0], m: marks }); total += marks;
  });
  if (!rows.length) { L.push('  Format: Algebra | 12'); return L.join('\n'); }
  rows.sort((a, b) => b.m - a.m);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.s + ': ' + r.m + ' marks (' + Math.round(r.m / total * 100) + '%)'));
  L.push('');
  L.push('  Total: ' + total + ' marks');
  L.push('  Sabse zyada marks: ' + rows[0].s + ' - ise pehle padho.');
  L.push('');
  L.push('Yaad rakho: ye aapke diye marks ka jod hai; asli paper ka pattern school se lo.');
  return L.join('\n');
});

auto('night-revision', 'Night revision list', 'Topic | kitna aata hai (1-5) do - raat ke liye tarteeb me list ban jayegi.', v => {
  const L = ['Night revision list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const c = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || !c) return;
    rows.push({ t: p[0], c });
  });
  if (!rows.length) { L.push('  Format: Trigonometry | 2  (1 = bilkul nahi aata, 5 = achha aata hai)'); return L.join('\n'); }
  rows.sort((a, b) => a.c - b.c);
  const weak = rows.filter(r => r.c <= 2), mid = rows.filter(r => r.c === 3);
  L.push('  Pehle (kamzor):');
  weak.slice(0, 5).forEach(r => L.push('  - ' + r.t + ' (' + r.c + '/5) - 15 minute'));
  if (mid.length) { L.push('  Phir (theek-theek):'); mid.slice(0, 3).forEach(r => L.push('  - ' + r.t + ' (' + r.c + '/5) - 10 minute')); }
  if (!weak.length) L.push('  Koi kamzor topic nahi - seedha test paper lagao.');
  L.push('');
  L.push('  Raat me naya topic nahi, sirf dohrana - neend bhi zaroori hai.');
  return L.join('\n');
});

auto('speed-budget', 'Speed budget', 'Page | load ms lines do - budget (2000 ms) se slow page alag dikhega.', v => {
  const L = ['Speed budget (2000 ms):'], rows = [], bad = [];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const ms = Number((p[1] || p[0] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || !ms) { bad.push('  - line ' + (i + 1) + ': time nahi mila'); return; }
    rows.push({ p: p[1] !== undefined ? p[0] : 'page ' + (i + 1), ms });
  });
  if (!rows.length) { L.push('  Format: /index.html | 850'); return L.join('\n'); }
  rows.sort((a, b) => b.ms - a.ms);
  L.push('  Pages: ' + rows.length + ' | budget ke andar: ' + rows.filter(r => r.ms <= 2000).length);
  rows.forEach(r => L.push('  - ' + r.p + ': ' + r.ms + ' ms' + (r.ms > 2000 ? '  SLOW (+' + (r.ms - 2000) + ')' : '  theek')));
  bad.slice(0, 4).forEach(b => L.push(b));
  L.push('');
  L.push('Yaad rakho: 2000 ms budget rule hai; 3G par asli waqt isse zyada hota hai.');
  return L.join('\n');
});

auto('freshness-check', 'Content freshness', 'Page | date lines do - 90 din se purane page alag dikh jayenge.', v => {
  const L = ['Content freshness:'], old = [], fresh = [];
  const now = Date.now(), day = 86400000;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0] || !d) return;
    const days = Math.floor((now - Date.parse(d[0])) / day);
    if (days > 90) old.push('  - ' + p[0] + ': ' + days + ' din purana');
    else fresh.push('  - ' + p[0] + ': ' + days + ' din');
  });
  L.push('  90 din se purane: ' + old.length + ' | taaza: ' + fresh.length);
  old.slice(0, 12).forEach(x => L.push(x));
  if (!old.length && !fresh.length) L.push('  Format: /books.html | 2026-12-12');
  else if (old.length) L.push('  Kya karo: in page par date ya naya content update karo.');
  L.push('');
  L.push('Yaad rakho: ye date aapke diye hisaab se hai, AI se nahi.');
  return L.join('\n');
});

auto('restore-drill', 'Restore drill', 'Backup | date | size lines do - kaunsa backup test karna hai aur kaise, plan mil jayega.', v => {
  const L = ['Restore drill:'], rows = [];
  const now = Date.now(), day = 86400000;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0]) return;
    rows.push({ n: p[0], days: d ? Math.floor((now - Date.parse(d[0])) / day) : null, size: p[2] || '' });
  });
  if (!rows.length) { L.push('  Format: backup-2026-12-12.zip | 2026-12-12 | 40 MB'); return L.join('\n'); }
  const dated = rows.filter(r => r.days !== null).sort((a, b) => a.days - b.days);
  const newest = dated[0], oldest = dated[dated.length - 1];
  L.push('  Backup: ' + rows.length);
  if (newest) L.push('  Sabse naya: ' + newest.n + ' (' + newest.days + ' din purana)');
  if (oldest && dated.length > 1) L.push('  Sabse purana: ' + oldest.n + ' (' + oldest.days + ' din purana)');
  L.push('  Test kaise karo:');
  L.push('  1. ' + (newest ? newest.n : 'naya backup') + ' kholo - file khulti hai ya nahi');
  L.push('  2. Andar ki main file kholo (data.json ya index.html)');
  L.push('  3. Ek page local me chalao - dikhta hai ya nahi');
  L.push('  4. Jo na chale, woh likh lo');
  L.push('');
  L.push('Yaad rakho: backup ka hona kaafi nahi - khol kar dekhna zaroori hai. Ye plan rule se bana hai.');
  return L.join('\n');
});

auto('access-review', 'Access review', 'Person | kya access lines do - jyada access wale aur bina wajah wale milega.', v => {
  const L = ['Access review:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    rows.push({ who: p[0], what: (p[1] || '').toLowerCase() });
  });
  if (!rows.length) { L.push('  Format: Ali | admin'); return L.join('\n'); }
  const admin = rows.filter(r => /admin|owner|full|write|edit/.test(r.what));
  const none = rows.filter(r => !r.what);
  L.push('  Log: ' + rows.length + ' | admin/write: ' + admin.length);
  if (admin.length) { L.push('  Poora access wale (inhe har mahine dekho):'); admin.slice(0, 10).forEach(r => L.push('  - ' + r.who + ': ' + (r.what || 'pata nahi'))); }
  if (none.length) { L.push('  Jinka access likha hi nahi: ' + none.map(r => r.who).join(', ')); }
  L.push('');
  L.push('Kya karo: jo kaam chhod chuka hai uska access hata do; jo sirf padhna chahiye use read-only karo.');
  L.push('Yaad rakho: ye list aapke diye naam par chalti hai; access hatana aapka kaam hai, ye khud nahi karta.');
  return L.join('\n');
});

auto('broken-link-report', 'Broken link report', 'Page | link | status lines do - kaunse page par kitne dead link hain, page ke hisaab se.', v => {
  const L = ['Broken link report:'], byPage = {};
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    if (/^(200|ok|theek|up)$/i.test(p[2])) return;
    total++;
    byPage[p[0]] = (byPage[p[0]] || []).concat(p[1]);
  });
  const pages = Object.keys(byPage);
  if (!pages.length) { L.push('  Koi dead link nahi mila (format: page | link | 404).'); return L.join('\n'); }
  L.push('  Dead links: ' + total + ' | page: ' + pages.length);
  pages.sort((a, b) => byPage[b].length - byPage[a].length).slice(0, 10).forEach(p => {
    L.push('  ' + p + ' - ' + byPage[p].length + ' dead');
    byPage[p].slice(0, 3).forEach(l2 => L.push('    - ' + l2.slice(0, 60)));
  });
  L.push('');
  L.push('Yaad rakho: ye aapke diye status par chala hai. Ek URL khulna alag cheez hai; site ke andar ke page dhoondhna alag.');
  return L.join('\n');
});
