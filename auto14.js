/* Zama OS - batch 14 automations (rules, no keys, no network) */
auto('roman-spelling', 'Roman spelling line', 'Urdu/Arabic title paste karo - har line ka roman spelling ban jayega, jo letter nahi pata woh batayega.', v => {
  const map = {'ا':'a','آ':'aa','ب':'b','پ':'p','ت':'t','ٹ':'t','ث':'s','ج':'j','چ':'ch','ح':'h','خ':'kh','د':'d','ڈ':'d','ذ':'z','ر':'r','ڑ':'r','ز':'z','ژ':'zh','س':'s','ش':'sh','ص':'s','ض':'z','ط':'t','ظ':'z','ع':'','غ':'gh','ف':'f','ق':'q','ک':'k','ك':'k','گ':'g','ل':'l','م':'m','ن':'n','ں':'n','و':'o','ؤ':'o','ہ':'h','ھ':'h','ء':'','ی':'i','ي':'i','ے':'e','ئ':'i','َ':'a','ُ':'u','ِ':'i','ّ':'','ْ':''};
  const L = ['Roman spelling:'], unknown = {};
  lines(v).forEach((l, i) => {
    let out = '', unk = false;
    for (const ch of l) {
      if (map[ch] !== undefined) { out += map[ch]; continue; }
      if (/[A-Za-z0-9\s.,()\-]/.test(ch)) { out += ch; continue; }
      unknown[ch] = (unknown[ch] || 0) + 1; unk = true;
    }
    L.push('  ' + (i + 1) + '. ' + out.replace(/\s+/g, ' ').trim() + (unk ? '   [kuch letter samajh nahi aaye]' : ''));
  });
  const uk = Object.keys(unknown);
  if (uk.length) L.push('  Samajh nahi aaye: ' + uk.slice(0, 10).join(' ') + ' - inhe haath se theek karo.');
  L.push('');
  L.push('Yaad rakho: ye akshar-badal rule hai, tarjuma nahi. Naam ka sahi spelling aap hi tay karo.');
  return L.join('\n');
});

auto('search-gap', 'Search gap list', 'Search terms aur kitne result mile, do - jin par 0 result aaye woh list ho jayenge.', v => {
  const L = ['Search gap list:'], zero = [], low = [];
  let n = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const c = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (isNaN(c)) return;
    n++;
    if (c === 0) zero.push(p[0]); else if (c <= 2) low.push(p[0] + ' (' + c + ')');
  });
  if (!n) { L.push('  Format: term | results'); return L.join('\n'); }
  L.push('  Terms: ' + n + ' | 0 result: ' + zero.length + ' | 1-2 result: ' + low.length);
  if (zero.length) { L.push('  0 result wale (sabse zaroori):'); zero.slice(0, 15).forEach(z => L.push('  - ' + z)); }
  if (low.length) { L.push('  Kam result wale:'); low.slice(0, 10).forEach(z => L.push('  - ' + z)); }
  if (!zero.length && !low.length) L.push('  Har term par result aa raha hai.');
  L.push('');
  L.push('Kya karo: 0 result wale term ke liye doosra naam (synonym) bhi search me jodo.');
  return L.join('\n');
});

auto('unfinished-readers', 'Unfinished readers', 'Reader | kitab | page | total lines do - kiska padhna adhura hai, percent ke saath.', v => {
  const L = ['Unfinished readers:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 4) return;
    const page = Number(p[2].replace(/[^0-9]/g, '')), total = Number(p[3].replace(/[^0-9]/g, ''));
    if (!total) return;
    rows.push({ r: p[0], b: p[1], pct: Math.round(page / total * 100) });
  });
  if (!rows.length) { L.push('  Format: reader | kitab | page | total'); return L.join('\n'); }
  rows.sort((a, b) => a.pct - b.pct);
  L.push('  Total: ' + rows.length + ' | 100% tak pahunche: ' + rows.filter(x => x.pct >= 100).length);
  rows.filter(x => x.pct < 100).slice(0, 12).forEach(x => L.push('  - ' + x.r + ': ' + x.b + ' - ' + x.pct + '%'));
  L.push('');
  L.push('Kya karo: 20% se neeche wale ko yaad dila do - wahi sabse zyada rukte hain.');
  return L.join('\n');
});

auto('upload-ratio', 'Upload ratio check', 'File | size KB lines do - 0 KB, bahut chhoti aur average se ajeeb file pakdi jayegi.', v => {
  const L = ['Upload ratio check:'], rows = [], bad = [];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const kb = Number((p[1] || p[0] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(kb)) { bad.push('  - line ' + (i + 1) + ': size nahi mila'); return; }
    rows.push({ f: p[1] !== undefined ? p[0] : 'file ' + (i + 1), kb });
  });
  if (!rows.length) { L.push('  Format: kitab.pdf | 4200'); return L.join('\n'); }
  const avg = rows.reduce((a, r) => a + r.kb, 0) / rows.length;
  L.push('  Files: ' + rows.length + ' | average: ' + Math.round(avg) + ' KB');
  const zero = rows.filter(r => r.kb === 0), tiny = rows.filter(r => r.kb > 0 && r.kb < 20), odd = rows.filter(r => avg > 0 && (r.kb > avg * 8 || (r.kb < avg / 8 && r.kb >= 20)));
  if (zero.length) { L.push('  0 KB (upload rok do):'); zero.slice(0, 10).forEach(r => L.push('  - ' + r.f)); }
  if (tiny.length) { L.push('  20 KB se chhoti (shayad khaali file):'); tiny.slice(0, 8).forEach(r => L.push('  - ' + r.f + ' (' + r.kb + ' KB)')); }
  if (odd.length) { L.push('  Average se bahut alag:'); odd.slice(0, 8).forEach(r => L.push('  - ' + r.f + ' (' + r.kb + ' KB)')); }
  if (!zero.length && !tiny.length && !odd.length) L.push('  Sab file theek lag rahi hain.');
  bad.slice(0, 5).forEach(b => L.push(b));
  L.push('');
  L.push('Yaad rakho: ye size dekh kar chala hai; file khol kar dekhna alag cheez hai.');
  return L.join('\n');
});

auto('three-platform', 'Three platform status', 'Har platform ka status do - kaun up hai kaun down, ek line me saaf.', v => {
  const L = ['Three platform status:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    map[p[0]] = /\b(up|ok|live|200|theek)\b/i.test(p[1]);
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: EdgeOne | up / down'); return L.join('\n'); }
  keys.forEach(k => L.push('  ' + k + ': ' + (map[k] ? 'theek' : 'DOWN')));
  const down = keys.filter(k => !map[k]), up = keys.filter(k => map[k]);
  L.push('');
  if (!down.length) L.push('  Sab theek - kuch karne ki zaroorat nahi.');
  else if (up.length) L.push('  ' + down.join(', ') + ' down hai. Abhi ' + up.join(', ') + ' ka link do, phir theek hone par wapas check karo.');
  else L.push('  Sab down hai - pehle apni internet aur phir host ka status page dekho.');
  L.push('');
  L.push('Yaad rakho: ye aapke diye status se bana hai; khud check karna alag hai.');
  return L.join('\n');
});

auto('source-ledger', 'Source ledger', 'Claim | source | date lines do - jis claim ka source nahi ya date purani hai, woh milega.', v => {
  const L = ['Source ledger:'], noSrc = [], old = [], ok = [];
  const now = Date.now(), day = 86400000;
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const src = p[1] || '', dt = p[2] || '';
    const ts = dt ? Date.parse(dt) : NaN;
    if (!src) noSrc.push('  - line ' + (i + 1) + ': ' + p[0].slice(0, 45) + ' (source nahi)');
    else if (!isNaN(ts) && (now - ts) / day > 180) old.push('  - ' + p[0].slice(0, 40) + ' (' + Math.floor((now - ts) / day) + ' din purana)');
    else ok.push(p[0]);
  });
  L.push('  Theek: ' + ok.length + ' | source nahi: ' + noSrc.length + ' | 180 din se purane: ' + old.length);
  noSrc.slice(0, 10).forEach(x => L.push(x));
  old.slice(0, 10).forEach(x => L.push(x));
  if (!noSrc.length && !old.length && ok.length) L.push('  Har claim ke saath source aur taaza date hai.');
  L.push('');
  L.push('Yaad rakho: ye list aapke diye source par chalti hai; source khud jaanchna aapka kaam hai.');
  return L.join('\n');
});

auto('control-map', 'Control map', 'Action | key lines do - do baar wahi key, khaali key, aur bina key wala action pakda jayega.', v => {
  const L = ['Control map:'], keys = {}, rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const k = (p[1] || '').toUpperCase();
    rows.push({ a: p[0], k });
    if (k) keys[k] = (keys[k] || []).concat(p[0]);
  });
  if (!rows.length) { L.push('  Format: Forward | W'); return L.join('\n'); }
  L.push('  Actions: ' + rows.length + ' | keys: ' + Object.keys(keys).length);
  const dup = Object.entries(keys).filter(([, a]) => a.length > 1);
  if (dup.length) { L.push('  Ek key do kaam par:'); dup.forEach(([k, a]) => L.push('  - ' + k + ': ' + a.join(', '))); }
  const none = rows.filter(r => !r.k);
  if (none.length) L.push('  Bina key: ' + none.map(r => r.a).join(', '));
  const std = ['forward', 'back', 'left', 'right', 'jump', 'pause'];
  const miss = std.filter(s => !rows.some(r => r.a.toLowerCase().includes(s)));
  if (miss.length) L.push('  Standard action jo list me nahi: ' + miss.join(', '));
  L.push('');
  L.push('Yaad rakho: ye likhi hui list par chalta hai; phone par khel kar dekhna zaroori hai.');
  return L.join('\n');
});

auto('cover-size', 'Cover size check', 'Cover | 1080x1440 lines do - chhoti ya galat ratio wali cover pakdi jayegi.', v => {
  const L = ['Cover size check:'], bad = [], ok = [];
  lines(v).forEach(l => {
    const m = l.match(/(\d{2,5})\s*[x×]\s*(\d{2,5})/);
    const name = l.split('|')[0].trim().slice(0, 35);
    if (!m) { bad.push('  - ' + name + ': size nahi mila'); return; }
    const w = +m[1], h = +m[2], ratio = h / w, probs = [];
    if (w < 1080) probs.push('chaudi ' + w + ' (1080 chahiye)');
    if (Math.abs(ratio - 1.333) > 0.02) probs.push('ratio ' + ratio.toFixed(2) + ' (3:4 = 1.33 chahiye)');
    if (probs.length) bad.push('  - ' + name + ': ' + probs.join(', ')); else ok.push(name);
  });
  L.push('  Theek: ' + ok.length + ' | theek karni hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: cover1.png | 1080x1440');
  L.push('');
  L.push('Yaad rakho: 1080x1440 (3:4) rule hai; app khud crop karti hai to text kat jata hai.');
  return L.join('\n');
});

auto('scene-budget', 'Scene budget', 'Script ke scene aur maujood art do - kitne scene banane padenge, list ban jayegi.', v => {
  const t = String(v), parts = t.split(/^\s*={3,}\s*$/m);
  const need = lines(parts[0] || '').map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const have = lines(parts[1] || '').map(x => x.replace(/^[-*\d.)\s]+/, '').trim().toLowerCase()).filter(Boolean);
  const L = ['Scene budget:'];
  if (!need.length) { L.push('  Pehle script ke scene likho, phir === line, phir maujood art.'); return L.join('\n'); }
  const missing = need.filter(n => !have.some(h => h.includes(n.toLowerCase()) || n.toLowerCase().includes(h)));
  L.push('  Scene chahiye: ' + need.length + ' | art maujood: ' + have.length + ' | banane padenge: ' + missing.length);
  if (missing.length) { L.push('  Banane wale scene:'); missing.slice(0, 15).forEach(m => L.push('  - ' + m)); }
  else L.push('  Sab scene ka art maujood hai.');
  L.push('');
  L.push('Kya karo: ' + (missing.length ? 'sabse aasan 2 scene pehle banao, phir shoot karo.' : 'ab shooting ka time hai.'));
  return L.join('\n');
});

auto('slot-clash', 'Slot clash', 'Video | date time lines do - ek hi time par do video ho to clash dikh jayega.', v => {
  const L = ['Slot clash:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const dt = (p[1] || '').match(/(\d{4}-\d{2}-\d{2})?\s*(\d{1,2}:\d{2})/);
    if (!p[0] || !dt) return;
    rows.push({ v: p[0], d: dt[1] || '', t: dt[2] });
  });
  if (!rows.length) { L.push('  Format: video-1 | 2026-12-12 19:00'); return L.join('\n'); }
  const byTime = {};
  rows.forEach(r => { const k = (r.d + ' ' + r.t).trim(); byTime[k] = (byTime[k] || []).concat(r.v); });
  const clash = Object.entries(byTime).filter(([, v]) => v.length > 1);
  L.push('  Slots: ' + Object.keys(byTime).length + ' | clash: ' + clash.length);
  if (clash.length) clash.forEach(([k, v]) => L.push('  - ' + k + ': ' + v.join(' aur ')));
  else L.push('  Koi clash nahi.');
  L.push('');
  L.push('Yaad rakho: ye time text se milaya hai; alag timezone ho to khud dekh lo.');
  return L.join('\n');
});
