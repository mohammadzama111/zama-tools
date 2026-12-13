/* Zama OS - batch 17 automations (rules, no keys, no network) */
auto('narration-sync', 'Narration sync', 'Scene | seconds aur narration ke shabd do - kahin awaaz aage-peeche to nahi, woh dikhega.', v => {
  const L = ['Narration sync (130 shabd/mnt):'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const sec = Number((p[1] || '').replace(/[^0-9.]/g, '')), words = Number((p[2] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || !sec || !words) return;
    const need = words / 130 * 60;
    rows.push({ s: p[0], sec, words, need });
  });
  if (!rows.length) { L.push('  Format: Scene 1 | 8 | 24   (scene | second | shabd)'); return L.join('\n'); }
  let off = 0;
  rows.forEach(r => {
    const d = r.need - r.sec;
    off += Math.abs(d);
    L.push('  ' + r.s + ': ' + r.sec + 's scene, ' + r.words + ' shabd = ' + Math.round(r.need) + 's awaaz' + (Math.abs(d) > 1.5 ? '  (' + (d > 0 ? 'awaaz ' + Math.round(d) + 's lambi' : 'awaaz ' + Math.round(-d) + 's chhoti') + ')' : '  theek'));
  });
  L.push('');
  L.push('  Total farq: ' + Math.round(off) + ' second');
  L.push('Kya karo: jahan awaaz lambi hai wahan shabd kaato; jahan chhoti hai wahan scene thoda lamba karo.');
  return L.join('\n');
});

auto('todo-harvest', 'Todo harvest', 'Code ya notes paste karo - TODO/FIXME lines nikal kar ek list ban jayegi.', v => {
  const t = String(v), L = ['Todo harvest:'], found = [];
  t.split('\n').forEach((l, i) => {
    const m = l.match(/\b(TODO|FIXME|HACK|XXX)\b[:\s-]*(.*)$/i);
    if (m) found.push({ i: i + 1, k: m[1].toUpperCase(), t: (m[2] || '').trim().slice(0, 70) });
  });
  if (!found.length) { L.push('  Koi TODO nahi mila.'); return L.join('\n'); }
  L.push('  Mile: ' + found.length);
  const byKind = {};
  found.forEach(f => { byKind[f.k] = (byKind[f.k] || 0) + 1; });
  L.push('  ' + Object.entries(byKind).map(([k, c]) => k + ': ' + c).join(' | '));
  found.slice(0, 20).forEach(f => L.push('  - line ' + f.i + ' [' + f.k + '] ' + (f.t || '(khaali)')));
  if (found.length > 20) L.push('  ...aur ' + (found.length - 20));
  L.push('');
  L.push('Kya karo: FIXME pehle, TODO baad me. Har ek ko dashboard ke note me daal do.');
  return L.join('\n');
});

auto('reel-safe', 'Reel safe-zone', 'Caption ki lines do - kaunsi line UI ke neeche chhup sakti hai, woh milega.', v => {
  const L = ['Reel safe-zone:'], risky = [], ok = [];
  let y = 0;
  lines(v).forEach((l, i) => {
    const s = l.trim();
    if (!s) return;
    const est = Math.max(1, Math.ceil(s.length / 32));
    y += est;
    const pct = y * 6;
    if (pct > 60) risky.push('  - line ' + (i + 1) + ': "' + s.slice(0, 35) + '" (~' + pct + '% neeche)');
    else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | UI ke neeche ja sakti: ' + risky.length);
  risky.slice(0, 10).forEach(r => L.push(r));
  if (!risky.length && !ok.length) L.push('  Caption ki lines likho, ek line me ek.');
  L.push('');
  L.push('  Reel me neeche ~25% hissa caption aur buttons le lete hain - zaroori baat upar rakho.');
  L.push('Yaad rakho: ye andaza hai (line ki lambai se); asli reel par dekhna zaroori hai.');
  return L.join('\n');
});

auto('vehicle-audit', 'Vehicle audit', 'Store ki list aur game me maujood vehicle do - kaunsa store me hai par game me nahi, woh milega.', v => {
  const t = String(v), parts = t.split(/^\s*={3,}\s*$/m), L = ['Vehicle audit:'];
  const store = lines(parts[0] || '').map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const game = lines(parts[1] || '').map(x => x.replace(/^[-*\d.)\s]+/, '').trim().toLowerCase()).filter(Boolean);
  if (!store.length) { L.push('  Pehle store ki list, phir === line, phir game me maujood vehicle.'); return L.join('\n'); }
  const missing = store.filter(s => !game.some(g => g.includes(s.toLowerCase()) || s.toLowerCase().includes(g)));
  L.push('  Store: ' + store.length + ' | game me: ' + game.length + ' | missing: ' + missing.length);
  missing.slice(0, 15).forEach(m => L.push('  - ' + m));
  if (!missing.length) L.push('  Sab vehicle game me hain.');
  L.push('');
  L.push('Kya karo: missing vehicle pehle banao ya store se hata do - warna kharidne wala dhoka khayega.');
  return L.join('\n');
});

auto('console-cleanup', 'Console log cleanup', 'JS code paste karo - console.log lines line number ke saath mil jayengi.', v => {
  const t = String(v), L = ['Console log cleanup:'], hits = [];
  t.split('\n').forEach((l, i) => { if (/console\.(log|debug|info)\s*\(/.test(l)) hits.push('  - line ' + (i + 1) + ': ' + l.trim().slice(0, 60)); });
  L.push('  console lines: ' + hits.length);
  hits.slice(0, 15).forEach(h => L.push(h));
  if (hits.length > 15) L.push('  ...aur ' + (hits.length - 15));
  if (!hits.length) L.push('  Koi console.log nahi mila.');
  else L.push('  Kya karo: release se pehle hata do; galti se chhoota console se user ko andar ki baat dikhti hai.');
  L.push('');
  L.push('Yaad rakho: console.warn/error jaan-boojh kar rakhe ja sakte hain.');
  return L.join('\n');
});

auto('image-weight', 'Image weight budget', 'Image | KB | width lines do - kaunsi image bhaari hai aur target kya rakho.', v => {
  const L = ['Image weight budget (200 KB):'], rows = [], bad = [];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const kb = Number((p[1] || '').replace(/[^0-9.]/g, '')), w = Number((p[2] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(kb)) { bad.push('  - line ' + (i + 1) + ': KB nahi mila'); return; }
    rows.push({ n: p[0], kb, w });
  });
  if (!rows.length) { L.push('  Format: cover.png | 420 | 1080'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.kb, 0);
  rows.sort((a, b) => b.kb - a.kb);
  L.push('  Images: ' + rows.length + ' | total: ' + Math.round(total) + ' KB');
  rows.slice(0, 10).forEach(r => L.push('  - ' + r.n + ': ' + r.kb + ' KB' + (r.w ? ' (' + r.w + 'px)' : '') + (r.kb > 200 ? '  BHAARI - target 200 KB' : '  theek')));
  bad.slice(0, 4).forEach(b => L.push(b));
  L.push('');
  L.push('Kya karo: 1080 se chaudi image chhoti karo aur WebP me save karo - 3 GB phone par ye seedha farq deta hai.');
  return L.join('\n');
});

auto('error-triage', 'Error log triage', 'Error lines paste karo - page wise group aur count, sabse zyada pehle.', v => {
  const t = String(v), L = ['Error log triage:'], byPage = {};
  let total = 0;
  lines(t).forEach(l => {
    if (!/(error|fail|exception|warn)/i.test(l)) return;
    total++;
    const pg = (l.match(/([\w\/.-]+\.(?:html|js|json))/i) || [])[1] || (l.match(/at\s+([\w.]+)/) || [])[1] || 'pata nahi';
    byPage[pg] = (byPage[pg] || 0) + 1;
  });
  if (!total) { L.push('  Koi error line nahi mili.'); return L.join('\n'); }
  const keys = Object.keys(byPage).sort((a, b) => byPage[b] - byPage[a]);
  L.push('  Error lines: ' + total + ' | jagah: ' + keys.length);
  keys.slice(0, 10).forEach(k => L.push('  - ' + k + ': ' + byPage[k]));
  L.push('');
  L.push('Pehla kaam: ' + keys[0] + ' - sabse zyada error wahin hai.');
  return L.join('\n');
});

auto('traffic-summary', 'Traffic summary', 'Date | visits lines do - hafte ka trend, best din aur average.', v => {
  const L = ['Traffic summary:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    const d = (p[0] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!d || isNaN(n)) return;
    rows.push({ d: d[0], n });
  });
  if (!rows.length) { L.push('  Format: 2026-12-12 | 240'); return L.join('\n'); }
  rows.sort((a, b) => a.d.localeCompare(b.d));
  const total = rows.reduce((a, r) => a + r.n, 0), avg = Math.round(total / rows.length);
  const best = rows.slice().sort((a, b) => b.n - a.n)[0];
  L.push('  Din: ' + rows.length + ' | total visits: ' + total + ' | roz average: ' + avg);
  L.push('  Best din: ' + best.d + ' (' + best.n + ')');
  const half = Math.floor(rows.length / 2);
  const a1 = rows.slice(0, half).reduce((a, r) => a + r.n, 0) / Math.max(1, half);
  const a2 = rows.slice(half).reduce((a, r) => a + r.n, 0) / Math.max(1, rows.length - half);
  L.push('  Trend: ' + (a2 > a1 * 1.1 ? 'badh raha hai' : a2 < a1 * 0.9 ? 'kam ho raha hai' : 'barabar'));
  L.push('');
  L.push('Yaad rakho: ye aapke diye number ka jod hai; asli analytics se mila lo.');
  return L.join('\n');
});

auto('cert-expiry', 'Certificate expiry', 'Naam | expiry date lines do - kitne din baaki hain, sabse pehle wala upar.', v => {
  const L = ['Certificate expiry:'], rows = [];
  const now = Date.now(), day = 86400000;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0] || !d) return;
    rows.push({ n: p[0], left: Math.round((Date.parse(d[0]) - now) / day), d: d[0] });
  });
  if (!rows.length) { L.push('  Format: api.example.com | 2027-03-01'); return L.join('\n'); }
  rows.sort((a, b) => a.left - b.left);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + (r.left < 0 ? 'KHATAM ho gaya (' + (-r.left) + ' din pehle)' : r.left + ' din baaki') + '  [' + r.d + ']'));
  const soon = rows.filter(r => r.left >= 0 && r.left <= 30);
  if (soon.length) L.push('  30 din ke andar: ' + soon.map(r => r.n).join(', ') + ' - abhi renew karo.');
  L.push('');
  L.push('Yaad rakho: ye date aapke diye hisaab se hai; asli certificate browser me dekh sakte ho.');
  return L.join('\n');
});

auto('weekly-ops', 'Weekly ops summary', 'Hafte ki lines paste karo (kaam, upload, dikkat) - ek paragraph me hafta ban jayega.', v => {
  const t = String(v), L = ['Weekly ops summary:'];
  const rows = lines(t);
  if (!rows.length) { L.push('  Ek line me ek kaam likho.'); return L.join('\n'); }
  const done = rows.filter(l => /\b(done|ho gaya|live|complete|publish)/i.test(l));
  const bad = rows.filter(l => /\b(fail|down|error|band|ruk|pending)/i.test(l));
  L.push('  Lines: ' + rows.length + ' | kaam poore: ' + done.length + ' | dikkat: ' + bad.length);
  L.push('');
  L.push('  Hafta: is hafte ' + done.length + ' kaam poore hue' + (bad.length ? ' aur ' + bad.length + ' jagah dikkat aayi' : ' aur koi dikkat nahi aayi') + '.');
  if (done.length) L.push('  Poore hue: ' + done.slice(0, 4).map(x => x.slice(0, 40)).join('; '));
  if (bad.length) L.push('  Dikkat: ' + bad.slice(0, 4).map(x => x.slice(0, 40)).join('; '));
  L.push('');
  L.push('  Agla hafta: ' + (bad.length ? 'pehle upar wali dikkat theek karo, phir naya kaam.' : 'naya kaam shuru karo.'));
  L.push('Yaad rakho: ye aapki lines ko gin kar bana hai, AI se nahi.');
  return L.join('\n');
});
