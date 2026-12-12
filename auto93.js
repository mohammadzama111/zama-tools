/* Zama OS - batch 93: new unique rows #851-#860 (developer kaam) */
auto('git-undo-plan', 'Git undo plan', 'Kya galat hua batao - kaunsa git command se theek hoga, safe order me.', v => {
  let stage = 'staged', pushed = 'nahi', shared = 'nahi', file = '', branch = '';
  lines(v).forEach(l => {
    let m = l.match(/^(stage|halat|kya)\s*\|?\s*(.+)$/i); if (m) { stage = m[2].toLowerCase(); return; }
    m = l.match(/^(push|pushed|bheja)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { pushed = m[2].toLowerCase(); return; }
    m = l.match(/^(shared|team|dusre)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { shared = m[2].toLowerCase(); return; }
    m = l.match(/^(file|path)\s*\|?\s*(.+)$/i); if (m) { file = m[2].trim(); return; }
    m = l.match(/^(branch)\s*\|?\s*(.+)$/i); if (m) { branch = m[2].trim(); return; }
  });
  const isPush = /haan|yes/.test(pushed), isShared = /haan|yes/.test(shared);
  const st = /push/.test(stage) ? 'pushed' : /commit/.test(stage) ? 'committed' : /stage|add/.test(stage) ? 'staged' : 'edit';
  const f = file || 'file.js';
  const L = ['Halat: ' + st + ' | push: ' + (isPush ? 'haan' : 'nahi') + ' | shared branch: ' + (isShared ? 'haan' : 'nahi'), ''];
  if (st === 'edit') {
    L.push('Sirf file me badlav hua hai, git ko pata nahi:');
    L.push('  git diff ' + f + '        # dekh lo kya badla');
    L.push('  git restore ' + f + '      # galti hui to wapas');
    L.push('  git stash push -m "kaam adhura"   # abhi chhod kar aage kaam karna ho');
    L.push('  git stash pop             # baad me wapas');
  } else if (st === 'staged') {
    L.push('File stage ho gayi hai, commit nahi hui:');
    L.push('  git restore --staged ' + f + '   # stage se nikaalo, badlav file me rahega');
    L.push('  git restore ' + f + '            # badlav bhi mita do (dhyan se, wapas nahi aayega)');
    L.push('  git diff --cached ' + f + '      # commit hone wala badlav dekho');
  } else if (st === 'committed' && !isPush) {
    L.push('Commit ho gaya, push nahi hua - sabse aasan jagah:');
    L.push('  git log --oneline -3            # dekho kaunsa commit hai');
    L.push('  git commit --amend              # message ya aakhri badlav theek karo');
    L.push('  git reset --soft HEAD~1         # commit hatao, badlav stage me rahe');
    L.push('  git reset --mixed HEAD~1        # commit hatao, badlav file me rahe (unstage)');
    L.push('  git revert HEAD                 # badlav ko naye commit se undo (safe, history rehti hai)');
  } else {
    L.push('Commit push ho chuka hai - reset se doosron ka kaam bigadta hai:');
    L.push('  git revert ' + (branch ? 'HEAD' : 'HEAD') + '        # badlav ko ulta karne wala naya commit (yehi sahi tareeka)');
    L.push('  git push                        # revert push karo');
    if (isShared) L.push('  --force push bilkul mat karo: ' + 'shared branch par doosron ka commit ud jayega.');
    else L.push('  Sirf apni branch ho to: git push --force-with-lease  (--force se behtar, kisi ka naya commit nahi udta)');
  }
  L.push('');
  L.push('Galti se commit me secret chala gaya? Reset se kaam nahi chalega - key turant badal do (rotate), kyunki git history me purani copy reh jaati hai.');
  L.push('Kabhi bhi "git reset --hard" chalane se pehle "git stash" ya ek backup branch bana lo: git branch backup-1');
  return L.join('\n');
});
auto('regex-test', 'Regex test', 'Pehli line pattern, baaki lines sample - kya match hua, kahan se kahan tak.', v => {
  const all = String(v).split('\n');
  const first = (all.shift() || '').trim();
  if (!first) return 'Pehli line me pattern likho (jaise: \\d{4}-\\d{2}).';
  let pat = first, flags = 'g';
  const sl = first.match(/^\/(.*)\/([gimsuy]*)$/);
  if (sl) { pat = sl[1]; flags = sl[2] || 'g'; }
  if (flags.indexOf('g') < 0) flags += 'g';
  let re;
  try { re = new RegExp(pat, flags); } catch (e) { return 'Pattern galat hai: ' + e.message; }
  const samples = all.map(s => s.trim()).filter(Boolean);
  if (!samples.length) return 'Pattern ban gaya, par test ke liye sample lines neeche likho.';
  const L = ['Pattern: /' + pat + '/' + flags, ''];
  let hit = 0;
  samples.forEach((s, i) => {
    re.lastIndex = 0;
    const m = s.match(re);
    if (!m) { L.push((i + 1) + '. NAHI mila: ' + s); return; }
    hit++;
    const parts = [];
    let mm;
    re.lastIndex = 0;
    while ((mm = re.exec(s)) && parts.length < 6) { parts.push('"' + mm[0] + '"'); if (!mm[0].length) re.lastIndex++; }
    L.push((i + 1) + '. MILA: ' + parts.join(' , ') + '  <- ' + s);
  });
  L.push('');
  L.push(hit + '/' + samples.length + ' lines match hui.');
  if (hit === samples.length && samples.length > 2) L.push('Sab match ho raha hai - pattern zyada dheela ho sakta hai. Ek galat line daal ke dekho.');
  if (hit === 0) L.push('Kuch nahi mila - escaping dekho (\\d, \\. , \\s) aur capital chhote akshar ka farq.');
  return L.join('\n');
});
auto('curl-to-fetch', 'cURL se fetch()', 'curl command paste karo - chalne wala JavaScript fetch() code mil jayega.', v => {
  const src = String(v).replace(/\\\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  if (!src) return 'curl command paste karo.';
  const method = ((src.match(/-X\s*([A-Za-z]+)/) || [])[1] || '').toUpperCase();
  const url = (src.match(/(https?:\/\/[^\s'"]+)/) || [])[1] || (src.match(/curl\s+(?:'|")?([^'"\s]+)/) || [])[1] || '';
  const heads = [];
  const hre = /-H\s+(['"])(.*?)\1/g; let h;
  while ((h = hre.exec(src))) heads.push(h[2]);
  let body = (src.match(/--data-raw\s+(['"])([\s\S]*?)\1/) || src.match(/(?:-d|--data)\s+(['"])([\s\S]*?)\1/) || [])[2] || '';
  if (!url) return 'URL nahi mila - curl ke baad URL hona chahiye.';
  const L = ['// ' + (method || (body ? 'POST' : 'GET')) + ' ' + url, 'const res = await fetch(' + JSON.stringify(url) + ', {'];
  L.push('  method: ' + JSON.stringify(method || (body ? 'POST' : 'GET')) + ',');
  if (heads.length) {
    L.push('  headers: {');
    heads.forEach(x => {
      const i = x.indexOf(':');
      const k = i > 0 ? x.slice(0, i).trim() : x, val = i > 0 ? x.slice(i + 1).trim() : '';
      L.push('    ' + JSON.stringify(k) + ': ' + JSON.stringify(val) + ',');
    });
    L.push('  },');
  }
  if (body) {
    let pretty = body;
    try { pretty = JSON.stringify(JSON.parse(body), null, 2); } catch (e) { }
    L.push('  body: ' + JSON.stringify(pretty) + ',');
  }
  L.push('});');
  L.push('if (!res.ok) throw new Error("HTTP " + res.status);');
  L.push('const data = await res.json();');
  L.push('console.log(data);');
  const warn = [];
  if (/-k\b|--insecure/.test(src)) warn.push('-k (certificate check band) hata do - warna MITM ka khatra rehta hai.');
  if (/-u\s/.test(src)) warn.push('-u user:pass seedha code me mat rakho, header ya env se lo.');
  if (heads.some(x => /authorization/i.test(x))) warn.push('Authorization header code me hardcode na karo - .env ya server se aaye.');
  return L.join('\n') + (warn.length ? '\n\nDhyan:\n- ' + warn.join('\n- ') : '');
});
auto('json-to-types', 'JSON se TypeScript', 'JSON sample paste karo - TypeScript interface ban jayega (nested bhi).', v => {
  const txt = String(v).trim();
  if (!txt) return 'JSON sample paste karo.';
  let data;
  try { data = JSON.parse(txt); } catch (e) { return 'JSON galat hai: ' + e.message; }
  const seen = {};
  function tname(k) { return k.replace(/[^A-Za-z0-9]/g, ' ').split(' ').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('') || 'Item'; }
  function t(v, name, depth) {
    if (v === null) return 'null';
    if (Array.isArray(v)) {
      if (!v.length) return 'unknown[]';
      const inner = t(v[0], name, depth + 1);
      return inner.indexOf('|') >= 0 ? '(' + inner + ')[]' : inner + '[]';
    }
    if (typeof v === 'object') { build(v, name, depth + 1); return name; }
    return typeof v;
  }
  function build(obj, name, depth) {
    if (seen[name]) return;
    seen[name] = 1;
    const rows = Object.keys(obj).map(k => {
      const key = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
      return '  ' + key + ': ' + t(obj[k], tname(k), depth) + ';';
    });
    out.push('export interface ' + name + ' {\n' + rows.join('\n') + '\n}');
  }
  const out = [];
  if (Array.isArray(data)) { t(data, 'Root', 0); }
  else if (data && typeof data === 'object') { build(data, 'Root', 0); }
  else return 'Ek object ya array chahiye, sirf ' + typeof data + ' mila.';
  const extra = [];
  if (Array.isArray(data) && data.length) extra.push('Array ke sirf pehle item se type banaya - doosre item me naya field ho to wo chhoot jayega.');
  if (/":\s*null/.test(txt) || /:\s*null/.test(txt)) extra.push('null values ko "null" likha hai - shayad "string | null" chahiye.');
  return out.join('\n\n') + (extra.length ? '\n\nDhyan:\n- ' + extra.join('\n- ') : '');
});
auto('mock-rows', 'Test data banao', 'Field aur type do - test ke liye nakli rows (CSV) ban jayengi.', v => {
  let n = 5, seed = 7;
  const fields = [];
  lines(v).forEach(l => {
    let m = l.match(/^(rows|ginti|kitni)\s*\|?\s*(\d+)/i); if (m) { n = Math.min(50, Math.max(1, Number(m[2]))); return; }
    m = l.match(/^(seed)\s*\|?\s*(\d+)/i); if (m) { seed = Number(m[2]); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2 && p[0]) fields.push({ name: p[0], type: (p[1] || 'text').toLowerCase() });
  });
  if (!fields.length) return 'Aise likho:\nrows | 5\nname | name\nemail | email\namount | price\njoined | date';
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const first = ['Aarav', 'Zoya', 'Imran', 'Neha', 'Kabir', 'Sana', 'Rahul', 'Fatima', 'Dev', 'Ayesha'];
  const last = ['Khan', 'Sharma', 'Ali', 'Verma', 'Sheikh', 'Gupta', 'Ansari', 'Rao'];
  const city = ['Lucknow', 'Delhi', 'Mumbai', 'Jaipur', 'Kanpur', 'Akbarpur', 'Bhopal'];
  const stat = ['active', 'pending', 'paid', 'failed'];
  const gen = t => {
    if (/name/.test(t)) return pick(first) + ' ' + pick(last);
    if (/email|mail/.test(t)) return pick(first).toLowerCase() + '.' + Math.floor(rnd() * 900 + 10) + '@example.com';
    if (/phone|mobile|number/.test(t) && !/price|amount/.test(t)) return '9' + String(Math.floor(rnd() * 900000000) + 100000000);
    if (/city|place|address/.test(t)) return pick(city);
    if (/date|time|joined|created/.test(t)) { const d = new Date(2026, Math.floor(rnd() * 12), Math.floor(rnd() * 27) + 1); return d.toISOString().slice(0, 10); }
    if (/price|amount|total|cost|fee/.test(t)) return (Math.floor(rnd() * 500000) / 100).toFixed(2);
    if (/qty|count|num|int|age|id$/.test(t)) return String(Math.floor(rnd() * 900) + 1);
    if (/bool|active\?|flag/.test(t)) return rnd() > 0.5 ? 'true' : 'false';
    if (/status|state/.test(t)) return pick(stat);
    if (/uuid|guid/.test(t)) return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.floor(rnd() * 16); return (c === 'x' ? r : (r % 4 + 8)).toString(16); });
    if (/url|link/.test(t)) return 'https://example.com/' + Math.floor(rnd() * 9000 + 1000);
    return 'text-' + Math.floor(rnd() * 900 + 100);
  };
  const rows = [fields.map(f => f.name).join(',')];
  for (let i = 0; i < n; i++) rows.push(fields.map(f => gen(f.type)).join(','));
  const L = [rows.join('\n'), ''];
  L.push(n + ' rows, ' + fields.length + ' columns. Yeh sirf test ka data hai - asli naam/phone kabhi test me na daalo.');
  L.push('Nakli email example.com par hi rakha hai (asli domain par mail na jaye).');
  return L.join('\n');
});
auto('sql-where', 'SQL WHERE banao', 'Column | op | value lines do - safe WHERE clause (placeholder ke saath) ban jayega.', v => {
  const parts = [], vals = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2 || !p[0]) return;
    const col = p[0].replace(/[^A-Za-z0-9_.]/g, '');
    const op = (p[1] || '=').toLowerCase();
    const val = p.length > 2 ? p.slice(2).join(' | ').trim() : '';
    if (!col) return;
    if (/^(is null|is not null|null|not null)$/.test(op)) { parts.push(col + ' IS ' + (/not/.test(op) ? 'NOT ' : '') + 'NULL'); return; }
    if (/^(in|not in)$/.test(op)) {
      const items = val.split(',').map(s => s.trim()).filter(Boolean);
      parts.push(col + ' ' + op.toUpperCase() + ' (' + items.map(() => '?').join(', ') + ')');
      items.forEach(x => vals.push(x)); return;
    }
    if (/^(between)$/.test(op)) {
      const it = val.split(',').map(s => s.trim());
      parts.push(col + ' BETWEEN ? AND ?'); vals.push(it[0] || '', it[1] || ''); return;
    }
    const ops = { '=': '=', '==': '=', 'eq': '=', '!=': '<>', '<>': '<>', 'ne': '<>', '>': '>', '<': '<', '>=': '>=', '<=': '<=', 'like': 'LIKE', 'ilike': 'ILIKE', 'starts': 'LIKE' };
    const o = ops[op] || '=';
    parts.push(col + ' ' + o + ' ?');
    vals.push(op === 'starts' ? val + '%' : val);
  });
  if (!parts.length) return 'Har line aise likho: column | op | value\nMisal:\n  status | = | paid\n  created_at | >= | 2026-01-01\n  city | in | Delhi, Mumbai';
  const L = ['WHERE ' + parts.join('\n  AND '), '', '-- values (is order me bhejo):'];
  vals.forEach((x, i) => L.push('-- $' + (i + 1) + ' = ' + x));
  L.push('');
  L.push('SELECT *\nFROM table_name\n' + 'WHERE ' + parts.join('\n  AND ') + '\nLIMIT 50;');
  L.push('');
  L.push('Placeholder (?) hi rakho - value ko string me jodne se SQL injection hota hai.');
  return L.join('\n');
});
auto('jwt-inspect', 'JWT dekho', 'Token paste karo - header aur payload khul jayega (verify nahi hota).', v => {
  const tok = String(v).trim().split(/\s+/).filter(x => x.split('.').length === 3).pop() || '';
  if (!tok) return 'JWT token paste karo (teen hisse, dot se alag).';
  function dec(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let bin = '', buf = 0, bits = 0;
    for (let i = 0; i < s.length; i++) {
      const c = A.indexOf(s[i]);
      if (c < 0) continue;
      buf = (buf << 6) | c; bits += 6;
      if (bits >= 8) { bits -= 8; bin += String.fromCharCode((buf >> bits) & 255); }
    }
    let txt = '';
    for (let i = 0; i < bin.length; i++) txt += '%' + ('00' + bin.charCodeAt(i).toString(16)).slice(-2);
    return JSON.parse(decodeURIComponent(txt));
  }
  let h, p;
  try { h = dec(tok.split('.')[0]); p = dec(tok.split('.')[1]); }
  catch (e) { return 'Token padha nahi ja saka - poora token copy hua? (' + e.message + ')'; }
  const L = ['Header:', JSON.stringify(h, null, 2), '', 'Payload:', JSON.stringify(p, null, 2), ''];
  if (p.exp) {
    const d = new Date(p.exp * 1000);
    const mins = Math.round((d.getTime() - Date.now()) / 60000);
    L.push('exp: ' + d.toString().slice(0, 24) + (mins < 0 ? '  - EXPIRE ho chuka (' + Math.abs(mins) + ' minute pehle)' : '  - ' + mins + ' minute baaki'));
  }
  if (p.iat) L.push('iat: ' + new Date(p.iat * 1000).toString().slice(0, 24));
  if (p.nbf) L.push('nbf: ' + new Date(p.nbf * 1000).toString().slice(0, 24));
  const aud = p.aud || p.iss;
  if (aud) L.push('aud/iss: ' + JSON.stringify(aud));
  L.push('');
  L.push('Yeh sirf padhta hai - signature verify nahi karta. Token ko server par hi verify karo (secret kabhi browser me na rakho).');
  if (h.alg === 'none') L.push('KHATRA: alg "none" hai - aisa token kabhi accept na karo.');
  return L.join('\n');
});
auto('retry-backoff', 'Retry ka waqt', 'Attempts, base aur factor do - har retry ka intezar aur total waqt.', v => {
  let n = 5, base = 500, factor = 2, max = 30000, jitter = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(attempts?|koshish)\s*\|?\s*(\d+)/i); if (m) { n = Number(m[2]); return; }
    m = l.match(/^(base|shuru)\s*\|?\s*(\d+)/i); if (m) { base = Number(m[2]); return; }
    m = l.match(/^(factor|guna)\s*\|?\s*([\d.]+)/i); if (m) { factor = Number(m[2]); return; }
    m = l.match(/^(max|zyada)\s*\|?\s*(\d+)/i); if (m) { max = Number(m[2]); return; }
    m = l.match(/^(jitter)\s*\|?\s*(\d+)/i); if (m) { jitter = Number(m[2]); return; }
  });
  n = Math.max(1, Math.min(20, n));
  const L = ['Retry plan: ' + n + ' koshish, base ' + base + 'ms, factor ' + factor + ', max ' + max + 'ms' + (jitter ? ', jitter +-' + jitter + 'ms' : ''), ''];
  let d = base, total = 0;
  for (let i = 1; i <= n; i++) {
    const wait = Math.min(max, Math.round(d));
    if (i > 1) total += wait;
    L.push('Koshish ' + i + (i === 1 ? ': turant' : ': ' + wait + 'ms pehle (' + (wait / 1000).toFixed(wait < 1000 ? 2 : 1) + 's)') + (wait >= max ? '  <- max par ruk gaya' : ''));
    d = d * factor;
  }
  L.push('');
  L.push('Sab fail ho jaye to ' + (total / 1000).toFixed(1) + ' second tak intezar hoga, phir error dikhao.');
  if (total > 60000) L.push('Yeh 1 minute se zyada hai - mobile user wait nahi karega. Max 5-10 second rakho.');
  L.push('Jitter kyun: sab clients ek saath retry karte hain to server gir jata hai. 0-20% random add karo.');
  L.push('Sirf un error par retry karo jo waqt se theek ho sakte hain (timeout, 429, 5xx). 400/401/404 par retry bekar hai.');
  return L.join('\n');
});
auto('test-case-list', 'Test cases banao', 'Feature aur uske field likho - test cases ki list (sahi, khali, galat, limit).', v => {
  const L = [];
  let feature = '', fields = [];
  lines(v).forEach(l => {
    let m = l.match(/^(feature|kaam|naam)\s*\|?\s*(.+)$/i); if (m) { feature = m[2].trim(); return; }
    m = l.match(/^(field|fields|input)\s*\|?\s*(.+)$/i); if (m) { fields = m[2].split(',').map(s => s.trim()).filter(Boolean); return; }
    if (!feature) feature = l;
  });
  if (!feature) return 'Aise likho:\nfeature | login form\nfield | email, password';
  L.push('Feature: ' + feature);
  if (fields.length) L.push('Fields: ' + fields.join(', '));
  L.push('');
  let n = 0;
  const add = (title, steps, expect) => { n++; L.push(n + '. ' + title); L.push('   Karo: ' + steps); L.push('   Milega: ' + expect); };
  add('Sahi raasta (happy path)', 'sab field sahi bharo aur submit karo', 'kaam ho jaye, success message aaye');
  if (fields.length) {
    fields.forEach(f => add(f + ' khali chhodo', 'baaki sab sahi, sirf ' + f + ' khali', 'saaf error "' + f + ' zaroori hai", form submit na ho'));
    fields.forEach(f => add(f + ' me galat type', f + ' me galat format daalo (jaise email me "abc")', 'error dikhe, data save na ho'));
    fields.forEach(f => add(f + ' ki hadd (limit)', f + ' me sabse lamba allowed text daalo, phir ek akshar zyada', 'limit tak chale, uske baad error ya ruk jaye'));
  }
  add('Do baar submit', 'submit button ko do baar jaldi dabao', 'ek hi entry bane (button disable ya server duplicate rok de)');
  add('Net band', 'internet band karke submit karo', 'saaf message "internet nahi hai", data na kho jaye');
  add('Slow net', 'net slow karke submit karo', 'loading dikhe, button dobara na dab sake');
  add('Mobile screen', 'chhoti screen (360px) par kholo', 'sab button dikhe, text kate nahi');
  add('Refresh ke baad', 'submit ke baad page refresh karo', 'dobl ho na jaye, data wahi rahe');
  add('Galat permission', 'doosre user ka data kholne ki koshish karo (URL badal ke)', 'access denied, data na dikhe');
  L.push('');
  L.push(n + ' test cases. Har ek ka result note karo (pass/fail) - fail wale pehle theek karo.');
  return L.join('\n');
});
auto('prompt-fill', 'Prompt template bharo', 'Template aur values do - bhara hua prompt, aur kaunsi value chhoot gayi.', v => {
  const rows = String(v).split('\n');
  let tpl = [];
  const vars = {};
  let started = false;
  rows.forEach(l => {
    const m = l.match(/^([A-Za-z0-9_\-]+)\s*=\s*([\s\S]*)$/);
    if (!started && m) { vars[m[1]] = m[2].trim(); return; }
    if (!m) started = true;
    if (started) tpl.push(l);
  });
  if (!tpl.length) {
    tpl = rows.filter(l => !/^[A-Za-z0-9_\-]+\s*=/.test(l));
  }
  const text = tpl.join('\n').trim();
  if (!text) return 'Aise likho:\nkaam = purane emails ka jawab\nbhasha = Hindi\n\nAap ek assistant ho. Kaam: {{kaam}}. Bhasha: {{bhasha}}.';
  const missing = [];
  const out = text.replace(/\{\{\s*([A-Za-z0-9_\-]+)\s*\}\}/g, (all, k) => {
    if (vars[k] === undefined || vars[k] === '') { missing.push(k); return all; }
    return vars[k];
  });
  const unused = Object.keys(vars).filter(k => text.indexOf('{{' + k + '}}') < 0 && text.indexOf('{{ ' + k + ' }}') < 0);
  const L = ['Bhara hua prompt:', '---', out, '---', ''];
  if (missing.length) L.push('Yeh value chhoot gayi: ' + missing.join(', ') + ' - bharo warna model khud andaaza lagayega.');
  if (unused.length) L.push('Yeh value template me kahin use nahi hui: ' + unused.join(', '));
  if (!missing.length && !unused.length) L.push('Sab value bhar gayi.');
  const words = out.split(/\s+/).filter(Boolean).length;
  L.push('Lambai: ' + words + ' shabd' + (words > 500 ? ' - bahut lamba, model pehla hissa zyada dhyan se padhta hai. Zaroori baat shuru me rakho.' : ''));
  L.push('Tip: "kaam" aur "misal" dono do - sirf kaam dene se jawab dhundhla aata hai.');
  return L.join('\n');
});
