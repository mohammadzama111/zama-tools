/* Zama OS - batch 76: new unique rows #679-#688 (developer kaam: git, API, logs, prompt) */
auto('git-branch-name', 'Branch ka naam', 'Ticket aur title se branch ka naam banao.', v => {
  const L = ['Branch ka naam:'];
  let ticket = '', title = '', kind = 'feat';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(ticket|issue|task)\s*\|?\s*(.+)$/i); if (m) { ticket = m[2].trim(); return; }
    m = t.match(/^(title|kaam|naam)\s*\|?\s*(.+)$/i); if (m) { title = m[2].trim(); return; }
    m = t.match(/^(kism|type)\s*\|?\s*(feat|fix|chore|docs|refactor|test|hotfix)/i); if (m) { kind = m[2].toLowerCase(); return; }
  });
  if (!title) { L.push('  "ticket | 142", "title | Fix login crash", "kism | fix" lines do.'); return L.join('\n'); }
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50);
  const id = ticket.replace(/[^A-Za-z0-9]/g, '').toLowerCase();
  L.push('  ' + kind + '/' + (id ? id + '-' : '') + slug);
  L.push('');
  L.push('  Niram: chhote akshar, shabd ke beech dash, 50 akshar se kam, ticket number saath.');
  L.push('  "fix-login" nahi, "' + (id ? id + '-' : '') + slug + '" - jo ticket se juda ho.');
  L.push('  Branch bana ke turant push karo: git push -u origin ' + kind + '/' + (id ? id + '-' : '') + slug);
  return L.join('\n');
});

auto('pr-description', 'PR ka description', 'Badlav ki lines se pull request ka text.', v => {
  const L = ['PR ka description:'];
  const items = [];
  let title = '', ticket = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(title|pr)\s*\|?\s*(.+)$/i); if (m) { title = m[2].trim(); return; }
    m = t.match(/^(ticket|issue)\s*\|?\s*(.+)$/i); if (m) { ticket = m[2].trim(); return; }
    if (t.includes('|')) { const p = t.split('|').map(x => x.trim()); items.push([p[0], p[1] || '']); }
    else items.push([t, '']);
  });
  if (!items.length) { L.push('  "file ya badlav | kya kiya" jaisi lines do, aur "title | ..." bhi.'); return L.join('\n'); }
  L.push('  ## ' + (title || items[0][0]));
  if (ticket) L.push('  Ticket: ' + ticket);
  L.push('');
  L.push('  ### Kya badla');
  items.forEach(i => L.push('  - ' + i[0] + (i[1] ? ': ' + i[1] : '')));
  L.push('');
  L.push('  ### Kaise test kiya');
  L.push('  - [ ] local par chala ke dekha');
  L.push('  - [ ] ' + items[0][0] + ' ka case check kiya');
  L.push('');
  L.push('  ### Risk');
  L.push('  - ' + (items.length > 5 ? 'Bada badlav hai - do log review karein.' : 'Chhota badlav, risk kam.'));
  L.push('  - Rollback: pichhla version wapas deploy karna.');
  L.push('');
  L.push('  Chhote PR achhe PR: 400 line se zyada ho to tod do.');
  return L.join('\n');
});

auto('commit-split-plan', 'Commit ka batwara', 'Badli hui files ko commits me baanto.', v => {
  const L = ['Commit ka batwara:'];
  const files = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const p = t.split('|').map(x => x.trim());
    files.push({ path: p[0], what: p[1] || '' });
  });
  if (!files.length) { L.push('  "src/auth.js | login fix" jaisi lines do (file | kya kiya).'); return L.join('\n'); }
  const groups = {};
  files.forEach(f => {
    let g = 'other';
    if (/test|spec/i.test(f.path)) g = 'test';
    else if (/readme|docs?\//i.test(f.path)) g = 'docs';
    else if (/package|lock|config|\.json$|\.ya?ml$/i.test(f.path)) g = 'config';
    else if (/\.(js|ts|py|go|java|rb|php|jsx|tsx)$/i.test(f.path)) g = 'code';
    (groups[g] = groups[g] || []).push(f);
  });
  const prefix = { config: 'chore', docs: 'docs', test: 'test', code: 'feat', other: 'chore' };
  L.push('  Kul files: ' + files.length + ' -> ' + Object.keys(groups).length + ' commit');
  L.push('');
  Object.keys(groups).forEach((g, i) => {
    L.push('  Commit ' + (i + 1) + ': ' + prefix[g] + ': ' + (g === 'code' ? 'badlav ka logic' : g === 'test' ? 'test jode' : g === 'docs' ? 'docs update' : 'config update'));
    groups[g].forEach(f => L.push('    ' + f.path + (f.what ? ' - ' + f.what : '')));
  });
  L.push('');
  L.push('  Tarteeb: config -> code -> test -> docs. Har commit ke baad code chalta hona chahiye.');
  L.push('  Ek commit me ek hi kism ka kaam - review aasan, rollback aasan.');
  return L.join('\n');
});

auto('env-key-gap', 'Env key ki kami', 'Do env list milao - kaunsi key chhoot rahi hai.', v => {
  const L = ['Env key ki kami:'];
  const sets = { A: [], B: [] };
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const side = /^(b|doosra|prod|production|server)$/i.test(p[0]) ? 'B' : 'A';
    p.slice(1).join('|').split(/[,\s]+/).forEach(k => { if (k) sets[side].push(k); });
  });
  if (!sets.A.length && !sets.B.length) { L.push('  "a | DB_URL API_KEY PORT" aur "b | DB_URL PORT" jaisi lines do.'); L.push('  Pehla = .env.example, doosra = asli server (ya ulta).'); return L.join('\n'); }
  const A = [...new Set(sets.A)], B = [...new Set(sets.B)];
  const missing = A.filter(k => !B.includes(k));
  const extra = B.filter(k => !A.includes(k));
  L.push('  Pehli list: ' + A.length + ' key | doosri: ' + B.length + ' key');
  L.push('');
  L.push('  Doosri list me nahi (' + missing.length + '): ' + (missing.join(', ') || 'koi nahi'));
  L.push('  Doosri list me zyada (' + extra.length + '): ' + (extra.join(', ') || 'koi nahi'));
  L.push('');
  if (missing.length) L.push('  Yeh ' + missing.length + ' key server par set karo - warna app start hote hi error degi.');
  if (extra.length) L.push('  Zyada wali key .env.example me bhi daalo, warna naya developer bhool jayega.');
  L.push('  Key ki value kabhi commit mat karo. Sirf naam rakho, value server par.');
  return L.join('\n');
});

auto('api-mock-json', 'API ka sample JSON', 'Field list se test ke liye sample JSON.', v => {
  const L = ['API ka sample JSON:'];
  const fields = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    fields.push([p[0], p[1].toLowerCase()]);
  });
  if (!fields.length) { L.push('  "name | string", "age | number", "tags | string[]", "ok | boolean" jaisi lines do.'); return L.join('\n'); }
  const sample = (n, t) => {
    if (/bool/.test(t)) return true;
    if (/num|int|float|decimal/.test(t)) return 1;
    if (/\[\]|array/.test(t)) return ['a', 'b'];
    if (/date|time/.test(t)) return '2026-01-01T10:00:00Z';
    if (/uuid|id$/.test(t) || /^id$/.test(n)) return '00000000-0000-0000-0000-000000000000';
    if (/email/.test(t) || /email/.test(n)) return 'user@example.com';
    if (/null/.test(t)) return null;
    return 'sample';
  };
  const obj = {};
  fields.forEach(f => { obj[f[0]] = sample(f[0], f[1]); });
  L.push(JSON.stringify(obj, null, 2));
  L.push('');
  L.push('  Yeh mock data hai - test aur demo ke liye. Asli API ka jawab alag hota hai.');
  L.push('  Null aur khali array wala case bhi test karo - wahan app tootti hai.');
  L.push('  "object" type ke liye ek level aur banao, warna app andar ki key par error degi.');
  return L.join('\n');
});

auto('curl-command', 'Curl command banao', 'API test karne ke liye curl line.', v => {
  const L = ['Curl command banao:'];
  let method = 'GET', url = '', body = '';
  const headers = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(method|tarika)\s*\|?\s*(GET|POST|PUT|PATCH|DELETE)/i); if (m) { method = m[2].toUpperCase(); return; }
    m = t.match(/^(url|link)\s*\|?\s*(.+)$/i); if (m) { url = m[2].trim(); return; }
    m = t.match(/^(header)\s*\|?\s*(.+)$/i); if (m) { headers.push(m[2].trim()); return; }
    m = t.match(/^(body|data)\s*\|?\s*(.+)$/i); if (m) { body = m[2].trim(); return; }
  });
  if (!url) { L.push('  "url | https://api.example.com/users", "method | POST", "header | Content-Type: application/json", "body | {\\"name\\":\\"x\\"}" lines do.'); return L.join('\n'); }
  const parts = ['curl -X ' + method];
  parts.push("'" + url + "'");
  headers.forEach(h => parts.push("-H '" + h + "'"));
  if (body && method !== 'GET') parts.push("-d '" + body + "'");
  L.push('  ' + parts.join(' \\\n    '));
  L.push('');
  L.push('  -i jodo to response header dikhega, -v jodo to poora debug.');
  L.push('  Token ko command me mat chipkao - "$TOKEN" use karo, warna history me reh jata hai:');
  L.push('  -H "Authorization: Bearer $TOKEN"');
  L.push('  Response aaye to -o out.json se file me rakho, phir jq se padho.');
  return L.join('\n');
});

auto('log-level-count', 'Log ka hisaab', 'Log lines me kaunsi error kitni baar.', v => {
  const L = ['Log ka hisaab:'];
  const rows = lines(v);
  if (!rows.length) { L.push('  Log ki lines paste karo - har line me ERROR/WARN/INFO ho to behtar.'); return L.join('\n'); }
  const lv = { ERROR: 0, WARN: 0, INFO: 0, DEBUG: 0 };
  const msgs = {};
  let other = 0;
  rows.forEach(r => {
    const m = r.match(/\b(ERROR|WARN|WARNING|INFO|DEBUG|FATAL)\b/i);
    const level = m ? m[1].toUpperCase().replace('WARNING', 'WARN').replace('FATAL', 'ERROR') : '';
    if (level && lv[level] !== undefined) lv[level]++; else other++;
    const text = r.replace(/^\[?[\d\-T:. ]+\]?/, '').replace(/\b(ERROR|WARN|WARNING|INFO|DEBUG|FATAL)\b/i, '').replace(/[0-9a-f]{8,}/gi, '<id>').replace(/\d+/g, 'N').trim().slice(0, 70);
    if (text) msgs[text] = (msgs[text] || 0) + 1;
  });
  L.push('  Lines: ' + rows.length);
  Object.keys(lv).forEach(k => { if (lv[k]) L.push('  ' + k + ': ' + lv[k] + ' (' + Math.round(lv[k] / rows.length * 100) + '%)'); });
  if (other) L.push('  bina level: ' + other);
  const top = Object.keys(msgs).sort((a, b) => msgs[b] - msgs[a]).slice(0, 5);
  L.push('');
  L.push('  Sabse zyada dohrayi gayi baat:');
  top.forEach(t => L.push('  ' + msgs[t] + 'x ' + t));
  L.push('');
  if (lv.ERROR) L.push('  ' + lv.ERROR + ' error hain - pehle sabse zyada wala theek karo, baaki apne aap kam ho jayenge.');
  L.push('  Timestamp aur id hata ke dekha gaya hai, warna ginti me har line alag lagti hai.');
  return L.join('\n');
});

auto('cron-explain', 'Cron ka matlab', 'Cron expression ko aasan bhasha me samjho.', v => {
  const L = ['Cron ka matlab:'];
  let expr = '';
  lines(v).forEach(l => { const m = l.match(/^(cron|expr|line)\s*\|?\s*(.+)$/i); if (m) expr = m[2].trim(); else if (!expr && l.includes(' ')) expr = l.trim(); });
  const parts = expr.split(/\s+/).filter(Boolean);
  if (parts.length < 5) { L.push('  5 hisse do: minute ghanta din mahina hafta. Jaise: 30 2 * * 1-5'); return L.join('\n'); }
  const [mi, ho, dom, mon, dow] = parts;
  const say = (val, unit) => {
    if (val === '*') return 'har ' + unit;
    let m = val.match(/^\*\/(\d+)$/); if (m) return 'har ' + m[1] + ' ' + unit + ' me ek baar';
    m = val.match(/^(\d+)-(\d+)$/); if (m) return m[1] + ' se ' + m[2] + ' tak ' + unit;
    if (val.includes(',')) return val.split(',').join(', ') + ' ' + unit + ' par';
    return val + ' ' + unit + ' par';
  };
  const days = { '0': 'itwar', '1': 'somvar', '2': 'mangal', '3': 'budh', '4': 'guru', '5': 'shukra', '6': 'shani', '7': 'itwar' };
  L.push('  ' + expr);
  L.push('  Minute: ' + say(mi, 'minute').replace(' par', ''));
  L.push('  Ghanta: ' + say(ho, 'ghanta').replace(' par', ''));
  L.push('  Mahine ka din: ' + say(dom, 'din'));
  L.push('  Mahina: ' + say(mon, 'mahina'));
  L.push('  Hafta: ' + say(dow, 'din'));
  if (/^[0-6]$/.test(dow)) L.push('  Matlab: har ' + days[dow] + ' ko.');
  if (/^[1-5]$/.test(dow) && dom === '*') L.push('  Matlab: kaam ke din (somvar se shukra).');
  if (dow === '1-5') L.push('  Matlab: kaam ke din, somvar se shukra.');
  if (dow === '0,6' || dow === '6,0') L.push('  Matlab: sirf Saturday aur Sunday.');
  if (/^\d+$/.test(mi) && /^\d+$/.test(ho) && dom === '*' && dow === '*') L.push('  Matlab: roz ' + ho + ':' + String(mi).padStart(2, '0') + ' baje (server ke time par).');
  L.push('');
  L.push('  Server ka time zone dekho - UTC ho to IST se 5:30 ghante ka farq padta hai.');
  L.push('  Din aur hafta dono set ho to cron DONO me chalta hai (ya wala niyam), kisi-kisi system me.');
  return L.join('\n');
});

auto('semver-bump', 'Version ka agla number', 'Badlav ki kism se naya version.', v => {
  const L = ['Version ka agla number:'];
  let ver = '1.0.0', kind = 'patch';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(version|ver)\s*\|?\s*(.+)$/i); if (m) { ver = m[2].trim(); return; }
    m = t.match(/^(kism|type|badlav)\s*\|?\s*(major|minor|patch|fix|feat|breaking)/i); if (m) { kind = m[2].toLowerCase(); return; }
  });
  const p = ver.replace(/^v/, '').split('.').map(Number);
  if (p.length < 3 || p.some(isNaN)) { L.push('  "version | 1.4.2", "kism | minor" lines do.'); return L.join('\n'); }
  let [a, b, c] = p;
  if (/major|breaking/.test(kind)) { a++; b = 0; c = 0; }
  else if (/minor|feat/.test(kind)) { b++; c = 0; }
  else { c++; }
  L.push('  Abhi: ' + ver + ' | badlav: ' + kind);
  L.push('  Naya: ' + a + '.' + b + '.' + c);
  L.push('');
  L.push('  Niyam: breaking = major (1.x.x -> 2.0.0), naya feature = minor (1.1.x -> 1.2.0), bug fix = patch (1.1.1 -> 1.1.2).');
  L.push('  Tag banao: git tag v' + a + '.' + b + '.' + c + ' && git push --tags');
  L.push('  Version package.json me bhi badlo, warna app purana version batati rahegi.');
  return L.join('\n');
});

auto('prompt-template', 'Prompt ka dhancha', 'Kaam ka prompt likhne ka taiyar dhancha.', v => {
  const L = ['Prompt ka dhancha:'];
  let role = '', task = '', input = '', out = '', limits = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(role|kaun)\s*\|?\s*(.+)$/i); if (m) { role = m[2].trim(); return; }
    m = t.match(/^(kaam|task)\s*\|?\s*(.+)$/i); if (m) { task = m[2].trim(); return; }
    m = t.match(/^(input|data)\s*\|?\s*(.+)$/i); if (m) { input = m[2].trim(); return; }
    m = t.match(/^(output|jawab)\s*\|?\s*(.+)$/i); if (m) { out = m[2].trim(); return; }
    m = t.match(/^(rok|limit|shart)\s*\|?\s*(.+)$/i); if (m) { limits = m[2].trim(); return; }
  });
  if (!task) { L.push('  "kaam | ...", "input | ...", "output | ..." lines do. "role | ..." aur "rok | ..." bhi.'); return L.join('\n'); }
  L.push('  Role: ' + (role || 'Ek anubhavi madadgar.'));
  L.push('  Kaam: ' + task);
  if (input) L.push('  Input:\n  """\n  ' + input + '\n  """');
  L.push('  Output: ' + (out || 'Seedha jawab, bina bhoomika.'));
  L.push('  Shartein: ' + (limits || 'Sirf diye gaye input par kaam karo. Jo pata na ho to bolo "pata nahi", andaza mat lagao.'));
  L.push('');
  L.push('  Achhe prompt ke 4 hisse: kaun (role), kya (kaam), kya diya (input), kaisa jawab (output).');
  L.push('  "Achha jawab do" likhne se kuch nahi hota - output ka format likho: kitni line, kaunse khan, ya sirf list.');
  L.push('  Input me jo galat ho to model bhi galat bolega - pehle input saaf karo.');
  return L.join('\n');
});
