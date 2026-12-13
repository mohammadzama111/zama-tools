/* Zama OS - batch 99: new unique rows #911-#920 (developer ka kaam) */
auto('dependency-licence-check', 'Package ka licence', 'Package aur licence ki list do - kaunsa licence khatarnak hai.', v => {
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2) rows.push({ name: p[0], lic: p[1].toUpperCase() });
  });
  if (!rows.length) return 'Aise likho:\nexpress | MIT\nsome-lib | GPL-3.0\nleft-pad | Apache-2.0';
  const ok = [], care = [], bad = [];
  rows.forEach(r => {
    if (/MIT|BSD|APACHE|ISC|0BSD|UNLICENSE|CC0/.test(r.lic)) ok.push(r);
    else if (/LGPL|MPL|EPL/.test(r.lic)) care.push(r);
    else if (/GPL|AGPL|SSPL|CC-BY-NC|PROPRIETARY/.test(r.lic)) bad.push(r);
    else care.push(r);
  });
  const L = ['Packages: ' + rows.length, ''];
  if (ok.length) { L.push('Theek hai (kuch bhi kar sakte ho):'); ok.forEach(r => L.push('  - ' + r.name + ' (' + r.lic + ')')); L.push(''); }
  if (care.length) { L.push('Dhyan se (file badlo to batana padega):'); care.forEach(r => L.push('  - ' + r.name + ' (' + r.lic + ')')); L.push(''); }
  if (bad.length) { L.push('KHATRA (poore code ko usi licence me daal sakta hai):'); bad.forEach(r => L.push('  - ' + r.name + ' (' + r.lic + ')')); L.push(''); }
  if (bad.length) L.push('GPL/AGPL wale package hatane ke liye alternative dhoondho - warna tumhara poora project bhi GPL ho jayega aur code chhupana nahi chalega.');
  L.push('App/website par ek "Licences" page rakho jisme har package ka naam aur licence ho - yeh aam taur par zaroori hota hai.');
  L.push('Yeh list tumne di hai - package.json/lock file se khud check karo, licence badal bhi sakta hai.');
  return L.join('\n');
});
auto('ci-step-plan', 'CI ke steps', 'Project ka type do - deploy se pehle kaunse step chalane chahiye.', v => {
  let type = '', tests = 'haan', deploy = 'haan';
  lines(v).forEach(l => {
    let m = l.match(/^(type|project|kism)\s*\|?\s*(.+)$/i); if (m) { type = m[2].toLowerCase(); return; }
    m = l.match(/^(tests?|test)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { tests = m[2].toLowerCase(); return; }
    m = m || l.match(/^(deploy|host)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { deploy = m[2].toLowerCase(); return; }
  });
  const hasTests = /haan|yes/.test(tests), willDeploy = /haan|yes/.test(deploy);
  const L = ['Project: ' + (type || 'web app') + ' | tests: ' + (hasTests ? 'haan' : 'nahi') + ' | deploy: ' + (willDeploy ? 'haan' : 'nahi'), ''];
  L.push('Steps (is order me, fail par ruk jao):');
  L.push('  1. Checkout + install: npm ci (npm install nahi - lock file se hi lagao).');
  L.push('  2. Cache: node_modules aur build folder cache karo, warna har baar 3 minute lagenge.');
  L.push('  3. Lint: galtiyan jaldi pakdo (eslint/prettier).');
  L.push('  4. Type check: tsc --noEmit (TypeScript ho to).');
  if (hasTests) L.push('  5. Test: npm test. Test fail = deploy nahi.');
  L.push('  ' + (hasTests ? 6 : 5) + '. Build: npm run build. Build fail = deploy nahi.');
  if (willDeploy) L.push('  ' + (hasTests ? 7 : 6) + '. Deploy: sirf main branch par, aur deploy ke baad health check (ek URL kholo).');
  L.push('');
  L.push('Rule:');
  L.push('  - Har step 5-10 minute se zyada na le, warna log CI chhod dete hain.');
  L.push('  - Deploy sirf main branch se, aur PR ka check pass hone ke baad.');
  L.push('  - Deploy ke baad ek smoke test (home page + login) chalana zaroori.');
  L.push('  - Secrets CI me environment variable se do, code me nahi.');
  return L.join('\n');
});
auto('cache-key-plan', 'Cache ki key', 'Kya cache karna hai - key kaise banayein aur kitni der rakhein.', v => {
  const items = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2) items.push({ what: p[0], inputs: p[1], ttl: p[2] || '' });
  });
  if (!items.length) return 'Aise likho:\nuser profile | user_id | 5m\nbook list | category, page | 1h\nsite html | - | 10m';
  const L = ['Cache plan:', ''];
  items.forEach(i => {
    const key = i.what.toLowerCase().replace(/[^a-z0-9]+/g, '-') + (i.inputs && i.inputs !== '-' ? ':' + i.inputs.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-/g, ':') : '');
    L.push('  ' + i.what);
    L.push('    key: ' + key + (i.ttl ? '   ttl: ' + i.ttl : ''));
  });
  L.push('');
  L.push('Key banane ke niyam:');
  L.push('  1. Key me har wo cheez daalo jo jawab badal sakti hai (user_id, language, page).');
  L.push('  2. Key me sirf chhote akshar, number aur : rakho - space aur capital se gadbad hoti hai.');
  L.push('  3. Version jodo (v1:) - shape badla to purana cache chhod do.');
  L.push('');
  L.push('TTL (kitni der):');
  L.push('  - Jo cheez kabhi nahi badalti (image, CSS): 1 saal, file ke naam me version.');
  L.push('  - List jo roz badalti hai: 5-15 minute.');
  L.push('  - User ka apna data: 30 second se 5 minute, aur uske badlav par cache hatao.');
  L.push('');
  L.push('Sabse badi galti: user ka data aisi key me daalna jisme user_id na ho - ek user ko doosre ka data dikh jata hai. Logout par aur data badalne par cache zaroor hatao.');
  return L.join('\n');
});
auto('idempotency-key-plan', 'Do baar na ho', 'Payment ya order do baar na bane - idempotency key ka plan.', v => {
  const items = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2) items.push({ op: p[0], key: p[1] });
  });
  if (!items.length) items.push({ op: 'payment', key: 'order_id + user_id' }, { op: 'signup', key: 'email' }, { op: 'webhook', key: 'event_id' });
  const L = ['Idempotency plan:', ''];
  items.forEach(i => L.push('  ' + i.op + ' -> key: ' + i.key));
  L.push('');
  L.push('Kaise chalta hai:');
  L.push('  1. Client ek unique key bhejta hai (UUID), server use yaad rakhta hai.');
  L.push('  2. Wahi key dobara aaye to server purana jawab lautata hai, kaam dobara nahi karta.');
  L.push('  3. Key kam se kam 24 ghante rakho (DB table me: key, jawab, banaya gaya waqt).');
  L.push('  4. Key unique honi chahiye - DB me UNIQUE index lagao, warna do request ek saath nikal jayengi.');
  L.push('');
  L.push('Kahan zaroori hai:');
  L.push('  - Paisa katne wali API (payment, refund, wallet).');
  L.push('  - Order/booking banana.');
  L.push('  - Webhook receive karna (provider dobara bhejta hai).');
  L.push('  - Email/SMS bhejna.');
  L.push('');
  L.push('Test: same key se do request bhejo, doosri ka jawab pehli jaisa hona chahiye aur DB me ek hi row. Mobile par net slow ho to button do baar dabta hai - yahi sabse aam wajah hai.');
  return L.join('\n');
});
auto('accessibility-quick-check', 'Page accessible hai', 'HTML ya page ka text paste karo - basic accessibility ki galtiyan pakdo.', v => {
  const t = String(v);
  if (!t.trim()) return 'HTML paste karo (ya page ka source).';
  const imgs = t.match(/<img\b[^>]*>/gi) || [];
  const noAlt = imgs.filter(i => !/alt\s*=/.test(i));
  const inputs = t.match(/<input\b[^>]*>/gi) || [];
  const noLabel = inputs.filter(i => !/aria-label|aria-labelledby|id\s*=/.test(i) && !/type\s*=\s*["']?(hidden|submit|button)/i.test(i));
  const h1 = (t.match(/<h1\b/gi) || []).length;
  const buttons = t.match(/<button\b[^>]*>/gi) || [];
  const iconOnly = buttons.filter(b => !/>[^<]*\w/.test(b));
  const links = t.match(/<a\b[^>]*>[^<]*<\/a>/gi) || [];
  const emptyLinks = links.filter(a => /^<a[^>]*>\s*<\/a>$/i.test(a) || /<a[^>]*>\s*(click here|yahan click|read more)\s*<\/a>/i.test(a));
  const L = ['Basic accessibility check:', ''];
  L.push('Images: ' + imgs.length + ' | bina alt: ' + noAlt.length);
  L.push('Inputs: ' + inputs.length + ' | bina label: ' + noLabel.length);
  L.push('H1: ' + h1 + (h1 === 0 ? ' (ek h1 rakho)' : h1 > 1 ? ' (ek se zyada h1 - sirf ek rakho)' : ''));
  L.push('Buttons: ' + buttons.length + ' | bina text/icon-only: ' + iconOnly.length);
  L.push('Links: ' + links.length + ' | khaali ya "click here": ' + emptyLinks.length);
  L.push('');
  const fix = [];
  if (noAlt.length) fix.push('Har img me alt likho: <img alt="kitaab ka cover">. Sirf sajawat wali image me alt="" .');
  if (noLabel.length) fix.push('Har input ka label jodo: <label for="email">Email</label> + id="email". Placeholder kaafi nahi.');
  if (h1 !== 1) fix.push('Ek hi h1 rakho, baaki heading h2/h3.');
  if (iconOnly.length) fix.push('Sirf icon wale button me aria-label do (jaise "menu kholo").');
  if (emptyLinks.length) fix.push('Link ke text se pata chale kahan jayega - "click here" nahi.');
  if (fix.length) { L.push('Theek karo:'); fix.forEach(f => L.push('  - ' + f)); }
  else L.push('Basic cheezein theek hain.');
  L.push('');
  L.push('Jo check nahi hota (khud dekhna padega): rang ka contrast, keyboard se tab chalna, aur screen reader se sunna.');
  return L.join('\n');
});
auto('regex-to-readable', 'Regex ko samjho', 'Regex paste karo - seedhe shabdon me matlab aur ek misal.', v => {
  let src = String(v).trim();
  if (!src) return 'Regex paste karo, jaise: ^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$';
  const m = src.match(/^\/(.*)\/([gimsuy]*)$/);
  const pat = m ? m[1] : src, flags = m ? m[2] : '';
  const parts = [];
  const dict = [
    ['^', 'shuruaat se'], ['$', 'aakhir tak'], ['\\d', 'ek number (0-9)'], ['\\w', 'ek akshar/number/_'],
    ['\\s', 'ek space'], ['\\S', 'space ke alawa'], ['\\b', 'shabd ki hadd'], ['.', 'koi bhi ek akshar'],
    ['+', 'ek ya zyada baar'], ['*', 'zero ya zyada baar'], ['?', 'ho sakta hai na ho'], ['|', 'ya']
  ];
  const L = ['Regex: /' + pat + '/' + flags, ''];
  L.push('Tukdo me matlab:');
  let i = 0;
  while (i < pat.length && parts.length < 24) {
    const two = pat.substr(i, 2);
    if (two === '\\d' || two === '\\w' || two === '\\s' || two === '\\S' || two === '\\b' || two === '\\.' || two === '\\-' || two === '\\+') { parts.push(two + ' = ' + (two === '\\.' ? 'asli dot' : two === '\\-' ? 'asli -' : two === '\\+' ? 'asli +' : dict.find(d => d[0] === two)[1])); i += 2; continue; }
    const c = pat[i];
    let q = '';
    let j = i + 1;
    if (pat[j] === '+' || pat[j] === '*' || pat[j] === '?') { q = pat[j]; j++; }
    const quant = q === '+' ? ' (ek ya zyada)' : q === '*' ? ' (zero ya zyada)' : q === '?' ? ' (optional)' : '';
    if (c === '[') {
      const end = pat.indexOf(']', i);
      const cls = pat.slice(i + 1, end);
      parts.push('[' + cls + '] = inme se koi ek' + quant);
      i = end + 1; continue;
    }
    if (c === '(') {
      const end = pat.indexOf(')', i);
      parts.push('(' + pat.slice(i + 1, end) + ') = ek group (yahi hissa alag se pakda jata hai)' + quant);
      i = end + 1; continue;
    }
    if (c === '{') {
      const end = pat.indexOf('}', i);
      const n = pat.slice(i + 1, end);
      parts.push('pichla hissa ' + n + ' baar');
      i = end + 1; continue;
    }
    const d = dict.find(x => x[0] === c);
    parts.push((d ? d[0] + ' = ' + d[1] : '"' + c + '" = asli akshar ' + c) + quant);
    i = j;
  }
  parts.forEach(p => L.push('  - ' + p));
  if (flags) {
    L.push('');
    L.push('Flags: ' + flags.split('').map(f => ({ g: 'sab jagah dhoondho', i: 'capital-chhote ka farq nahi', m: 'line ke hisaab se', s: 'dot nayi line bhi pakde', u: 'unicode', y: 'aage se hi' }[f] || f)).join(' | '));
  }
  L.push('');
  L.push('Dhyan: regex me . ka matlab "koi bhi akshar" hota hai - asli dot chahiye to \\. likho. Yahi sabse aam galti hai.');
  L.push('Test karne ke liye regex-test tool se apne sample lines par chala lo.');
  return L.join('\n');
});
auto('loop-cost-check', 'Loop ka kharcha', 'Code paste karo - kaunse loop bahut slow honge, pakad kar batao.', v => {
  const src = String(v);
  if (!src.trim()) return 'Code paste karo (JavaScript/Python jaisa bhi chalega).';
  const linesArr = src.split('\n');
  const L = ['Loop check:', ''];
  const issues = [];
  let depth = 0, maxDepth = 0;
  linesArr.forEach((line, n) => {
    if (/\b(for|while|forEach|map|filter)\b/.test(line)) depth++;
    if (/^\s*[})\]]/.test(line)) depth = Math.max(0, depth - 1);
    if (/\b(for|while)\b/.test(line) && depth >= 2) issues.push('Line ' + (n + 1) + ': loop ke andar loop (n x n) - bade data par bahut slow hoga');
    if (depth > maxDepth) maxDepth = depth;
    if (/\.(find|filter|indexOf|includes)\s*\(/.test(line) && depth >= 1) issues.push('Line ' + (n + 1) + ': loop ke andar find/filter/includes - har item ke liye poori list dobara');
    if (/\b(await|fetch|axios|query|SELECT)\b/i.test(line) && depth >= 1) issues.push('Line ' + (n + 1) + ': loop ke andar network ya DB call - ek-ek karke jata hai, batch karo');
    if (/JSON\.(parse|stringify)/.test(line) && depth >= 1) issues.push('Line ' + (n + 1) + ': loop ke andar JSON parse/stringify - bhaari kaam');
    if (/\+\s*=\s*['"`]/.test(line) && depth >= 1) issues.push('Line ' + (n + 1) + ': loop me string jodna - bahut bade text par slow, array me jama kar ke join karo');
  });
  L.push('Loop ki sabse gehri parat: ' + maxDepth);
  L.push('');
  if (issues.length) { L.push('Dikkat:'); issues.slice(0, 12).forEach(x => L.push('  - ' + x)); }
  else L.push('Koi saaf dikkat nahi dikhi.');
  L.push('');
  L.push('Yaad rakho:');
  L.push('  - 1,000 item tak seedha loop theek hai. 10,000 par loop ke andar loop (1 crore kaam) par page atak jayega.');
  L.push('  - Loop ke andar DB/network call sabse bada paisa khaata hai - ek query me saare id bhejo (WHERE id IN ...).');
  L.push('  - Jo list bar-bar chahiye, use loop se pehle ek baar Map/object me daal lo.');
  L.push('Yeh check pattern dekh kar batata hai, chala kar nahi - asli waqt timer se naapo.');
  return L.join('\n');
});
auto('git-branch-strategy', 'Branch ka tareeka', 'Kaam ka type aur team size do - branch kaise rakhein aur merge kaise karein.', v => {
  let team = 1, freq = 'roz', env = 'haan';
  lines(v).forEach(l => {
    let m = l.match(/^(team|log)\s*\|?\s*(\d+)/i); if (m) { team = Number(m[2]); return; }
    m = m || l.match(/^(deploy|release)\s*\|?\s*(roz|hafte|mahine|daily|weekly)/i); if (m) { freq = m[2].toLowerCase(); return; }
    m = m || l.match(/^(staging|test-env)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { env = m[2].toLowerCase(); return; }
  });
  const L = ['Team: ' + team + ' | deploy: ' + freq + ' | staging: ' + env, ''];
  L.push('Branch:');
  L.push('  - main: jo live hai. Yahan seedha push nahi.');
  if (team <= 2) L.push('  - Har kaam ke liye ek branch: feat/login-validation, fix/payment-timeout, chore/readme.');
  else L.push('  - main + dev: dev par sab merge karo, hafte me ek baar main par.');
  if (freq === 'roz') L.push('  - Roz deploy ho raha hai to lambi branch mat rakho (2 din se zyada nahi).');
  L.push('');
  L.push('Naam ke aage ka matlab:');
  L.push('  feat/ naya kaam | fix/ bug | chore/ safai | docs/ likhawat | test/ test | hotfix/ turant live fix');
  L.push('');
  L.push('Kaam ka tareeka:');
  L.push('  1. main se branch: git switch -c feat/login-validation');
  L.push('  2. Kaam karo, chhote commit, roz push karo (backup ke liye).');
  L.push('  3. main ko apni branch me laao: git pull --rebase origin main (conflict jaldi milta hai).');
  L.push('  4. PR kholo, review lo, squash merge karo - main par saaf history.');
  L.push('  5. Merge ke baad branch delete karo.');
  L.push('');
  L.push('Rule:');
  L.push('  - Ek branch me ek hi kaam. Do kaam ho to do branch.');
  L.push('  - main par force push kabhi nahi.');
  if (/haan|yes/.test(env)) L.push('  - Staging hai to: feat -> dev -> staging test -> main.');
  L.push('  - Hotfix main se nikalta hai, phir dev me bhi merge karo warna bug wapas aayega.');
  return L.join('\n');
});
auto('db-table-design-check', 'Table ka design', 'Column ki list do - table design ki galtiyan pakdo.', v => {
  const cols = [];
  let table = '';
  lines(v).forEach(l => {
    let m = l.match(/^(table|jadwal)\s*\|?\s*(.+)$/i); if (m) { table = m[2].trim(); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2) cols.push({ name: p[0].toLowerCase(), type: p[1].toLowerCase() });
  });
  if (!cols.length) return 'Aise likho:\ntable | orders\nid | bigint\nuser_id | bigint\ntotal | numeric\ncreated_at | timestamptz';
  const names = cols.map(c => c.name);
  const L = ['Table: ' + (table || '____') + ' | columns: ' + cols.length, ''];
  const issues = [];
  if (!names.some(n => n === 'id' || /_id$/.test(n))) issues.push('Koi primary key nahi - har table me id (bigint ya uuid) rakho.');
  if (!names.includes('created_at')) issues.push('created_at nahi hai - kab bana yeh pata nahi chalega, debugging mushkil.');
  if (!names.includes('updated_at')) issues.push('updated_at rakho - "kab badla" ka jawab milta hai.');
  if (names.includes('deleted_at') === false) { }
  cols.forEach(c => {
    if (/^(status|type|kind)$/.test(c.name) && !/int|enum/.test(c.type)) issues.push(c.name + ' text hai - status ke liye number ya enum behtar (galti se spelling galat ho jati hai).');
    if (/amount|price|total|balance/.test(c.name) && /float|real|double/.test(c.type)) issues.push(c.name + ' float hai - paise ke liye numeric(12,2) ya paise me integer lo, warna 0.1+0.2 ki galti aati hai.');
    if (/date|time/.test(c.name) && !/tz|timestamp/.test(c.type)) issues.push(c.name + ' me timezone nahi - timestamptz lo, warna IST/UTC me gadbad.');
    if (/email|phone|name|address/.test(c.name) && /varchar\((\d+)\)/.test(c.type) && Number(c.type.match(/\((\d+)\)/)[1]) < 60) issues.push(c.name + ' ki length kam hai (' + c.type + ') - bada data kat jayega, text ya 255 lo.');
    if (/_id$/.test(c.name) && c.name !== 'id') L.push('  note: ' + c.name + ' par foreign key aur index lagao.');
  });
  if (issues.length) { L.push('Theek karo:'); issues.forEach(i => L.push('  - ' + i)); }
  else L.push('Basic design theek lagta hai.');
  L.push('');
  L.push('Har table ke liye teen sawal: kya ek row ka unique pehchan hai (id), kab bani (created_at), aur kaunse column par dhoondha jayega (index).');
  L.push('Email/phone ko UNIQUE karo jahan ek hi hona chahiye - duplicate user sabse aam bug hai.');
  return L.join('\n');
});
auto('json-naming-check', 'JSON ki naming', 'JSON sample do - naming (camelCase/snake_case) ki gadbad pakdo.', v => {
  let data;
  try { data = JSON.parse(String(v)); } catch (e) { return 'JSON galat hai: ' + e.message + '\nEk object paste karo, jaise {"user_id":1,"userName":"a"}'; }
  const keys = [];
  (function walk(o, pre) {
    if (o === null || typeof o !== 'object') return;
    if (Array.isArray(o)) { if (o.length) walk(o[0], pre + '[]'); return; }
    Object.keys(o).forEach(k => { keys.push(pre + k); walk(o[k], pre + k + '.'); });
  })(data, '');
  const snake = keys.filter(k => /^[a-z0-9]+(_[a-z0-9]+)+$/i.test(k.split('.').pop()));
  const camel = keys.filter(k => /^[a-z][a-zA-Z0-9]*$/.test(k.split('.').pop()) && /[A-Z]/.test(k.split('.').pop()));
  const kebab = keys.filter(k => /-/.test(k));
  const L = ['Fields: ' + keys.length, ''];
  L.push('snake_case: ' + snake.length + (snake.length ? '  (' + snake.slice(0, 5).join(', ') + ')' : ''));
  L.push('camelCase: ' + camel.length + (camel.length ? '  (' + camel.slice(0, 5).join(', ') + ')' : ''));
  if (kebab.length) L.push('kebab-case: ' + kebab.length + '  (' + kebab.slice(0, 5).join(', ') + ')');
  L.push('');
  if (snake.length && camel.length) L.push('GADBAD: dono style mil rahi hain. Ek chuno (API me aam taur par snake_case, JS me camelCase) aur poore API me wahi rakho.');
  else if (kebab.length) L.push('kebab-case JSON me aam nahi hai - camelCase ya snake_case chuno.');
  else L.push('Naming ek hi style me hai.');
  L.push('');
  L.push('Aur yeh bhi dekho:');
  L.push('  - Ek hi cheez ke do naam (id aur _id, name aur title) - ek rakho.');
  L.push('  - Boolean field ka naam sawal jaisa ho: is_active, has_paid, can_edit.');
  L.push('  - List ka naam plural rakho: items, users (item_list nahi).');
  L.push('  - Date field ke naam me _at jodo (created_at), taaki type saaf rahe.');
  L.push('Naming baad me badalna mushkil hota hai - abhi tay kar lo.');
  return L.join('\n');
});
