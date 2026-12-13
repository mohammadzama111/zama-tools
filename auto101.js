/* Zama OS - batch 101: new unique rows #931-#940 (developer ka kaam) */
auto('shell-command-explain', 'Command samjho', 'Terminal ka command paste karo - har hissa kya karta hai, aur khatra hai to batayega.', v => {
  const src = String(v).replace(/\\\r?\n/g, ' ').trim();
  if (!src) return 'Command paste karo, jaise: find . -name "*.log" -mtime +7 -delete';
  const L = ['Command: ' + src, ''];
  const parts = [];
  const words = src.split(/\s+/);
  const map = {
    'ls': 'list - folder me kya hai dekho', 'cd': 'folder badlo', 'cp': 'copy karo', 'mv': 'move ya naam badlo',
    'rm': 'delete karo', 'mkdir': 'naya folder banao', 'cat': 'file ka content dikhao', 'grep': 'line me text dhoondho',
    'find': 'file/folder dhoondho', 'chmod': 'permission badlo', 'chown': 'maalik badlo', 'tar': 'archive banao/kholo',
    'zip': 'zip banao', 'unzip': 'zip kholo', 'curl': 'internet se data laao/bhejo', 'wget': 'file download karo',
    'git': 'git command', 'npm': 'node package manager', 'node': 'javascript chalao', 'python': 'python chalao',
    'sudo': 'admin haq se chalao', 'kill': 'process band karo', 'ps': 'chal rahe process dekho', 'df': 'disk jagah',
    'du': 'folder ka size', 'head': 'shuru ki lines', 'tail': 'aakhri lines', 'wc': 'ginti', 'sort': 'line ke hisaab se sajao',
    'uniq': 'duplicate hatao', 'awk': 'column par kaam', 'sed': 'text badlo', 'xargs': 'output ko command me do',
    'ssh': 'doosre computer me login', 'scp': 'file doosre computer par bhejo', 'docker': 'container chalao'
  };
  words.forEach((w, i) => {
    const base = w.replace(/^-.*/, '');
    if (i === 0 && map[base]) { parts.push(w + ' = ' + map[base]); return; }
    if (/^-{1,2}[a-zA-Z]/.test(w)) {
      const flagMap = { '-r': 'recursive (andar tak)', '-R': 'recursive', '-f': 'force (bina poochhe)', '-i': 'poochh kar karo',
        '-n': 'number/line count', '-v': 'ulta (jo match na ho)', '-l': 'sirf naam', '-a': 'sab (chhupi bhi)', '-h': 'human readable',
        '-name': 'naam se', '-mtime': 'kitne din purana', '-delete': 'milne wali cheez delete karo', '-type': 'kism (f=file, d=folder)',
        '--force': 'zabardasti', '--dry-run': 'sirf dikhao, karo mat' };
      const f = flagMap[w] || flagMap[w.split('=')[0]];
      parts.push(w + ' = ' + (f || 'option (command ke manual me dekho)'));
      return;
    }
    if (/\|/.test(w)) parts.push('| = pehli command ka output doosri ko do');
    if (/[>]{1,2}/.test(w)) parts.push(w + ' = output file me likho (>> = aage jodo, > = mita kar likho)');
  });
  if (parts.length) { L.push('Hissa-hissa matlab:'); parts.slice(0, 20).forEach(p => L.push('  - ' + p)); }
  L.push('');
  const danger = [];
  if (/\brm\s+-[a-z]*[rf]/.test(src)) danger.push('rm -rf: yeh poora folder bina poochhe mita deta hai. Pehle ls se dekh lo ki sahi jagah ho.');
  if (/>\s*\/dev\/sda|mkfs|dd\s+if=/.test(src)) danger.push('Disk par seedha likh raha hai - galti se poora system mit sakta hai.');
  if (/chmod\s+777/.test(src)) danger.push('chmod 777: sabko poori permission - khatra. 755 ya 644 use karo.');
  if (/--force|-f\b/.test(src) && /\bgit\s+push/.test(src)) danger.push('git push --force: doosron ka commit ud sakta hai. --force-with-lease behtar hai.');
  if (/curl[^|]*\|\s*(ba)?sh/.test(src)) danger.push('Internet se script laa kar seedha chala rahe ho - pehle download karke padho.');
  if (/sudo/.test(src)) danger.push('sudo: admin haq se chal raha hai, ek galti poore system par.');
  if (danger.length) { L.push('DHYAN:'); danger.forEach(d => L.push('  - ' + d)); }
  else L.push('Koi saaf khatra nahi dikha.');
  L.push('');
  L.push('Samajh na aaye to command ke pehle "man" ya baad me "--help" lagao. Delete ya overwrite wale command pehle --dry-run ya echo se chala kar dekho.');
  return L.join('\n');
});
auto('sql-join-plan', 'JOIN likho', 'Do table aur key do - JOIN query aur duplicate ka khatra.', v => {
  let t1 = '', t2 = '', on = '', kind = 'inner';
  lines(v).forEach(l => {
    let m = l.match(/^(t1|table1|pehla)\s*\|?\s*(.+)$/i); if (m) { t1 = m[2].trim(); return; }
    m = m || l.match(/^(t2|table2|doosra)\s*\|?\s*(.+)$/i); if (m) { t2 = m[2].trim(); return; }
    m = m || l.match(/^(on|key|kis par)\s*\|?\s*(.+)$/i); if (m) { on = m[2].trim(); return; }
    m = m || l.match(/^(kind|type|kism)\s*\|?\s*(inner|left|right|full)/i); if (m) { kind = m[2].toLowerCase(); return; }
  });
  if (!t1 || !t2 || !on) return 'Aise likho:\nt1 | orders\nt2 | users\non | orders.user_id = users.id\nkism | left';
  const key = on.split('=').map(s => s.trim());
  const L = [kind.toUpperCase() + ' JOIN: ' + t1 + ' + ' + t2 + ' on ' + on, ''];
  const kw = kind === 'left' ? 'LEFT JOIN' : kind === 'right' ? 'RIGHT JOIN' : kind === 'full' ? 'FULL JOIN' : 'JOIN';
  L.push('SELECT a.*, b.*');
  L.push('FROM ' + t1 + ' a');
  L.push(kw + ' ' + t2 + ' b ON ' + (key.length === 2 ? on.replace(t1, 'a').replace(t2, 'b') : on));
  L.push('LIMIT 50;');
  L.push('');
  L.push('Dhyan:');
  L.push('  - ' + kw + ' chuna: ' + (kind === 'left' ? 'pehle table ki saari row rahengi, doosre se match na mile to khaali.' : kind === 'inner' ? 'sirf wahi row jinka dono me match hai - kuch row gum ho sakti hai.' : kind));
  L.push('  - Duplicate: agar ' + t2 + ' me ek ' + (key[0] || 'id') + ' ki kai row hain to result me row badh jayengi. Pehle COUNT(*) se check karo.');
  L.push('  - Index: join wale column par index hona chahiye, warna bahut slow.');
  L.push('  - SELECT * ki jagah zaroori column lo - dono table ka poora data network par bhaari padta hai.');
  L.push('  - Khaali match dhoondhne ke liye: WHERE b.' + ((on.split('=')[1] || 'id').split('.').pop() || 'id').trim() + ' IS NULL');
  L.push('Test: SELECT COUNT(*) FROM ' + t1 + '; phir join ke baad COUNT(*) - ginti badh gayi to duplicate hai.');
  return L.join('\n');
});
auto('json-to-sql-insert', 'JSON se INSERT', 'JSON rows do - table ke liye INSERT statements (placeholder ke saath).', v => {
  let table = 'items';
  let data;
  const txt = String(v).trim();
  const firstLine = txt.split('\n')[0];
  const mTable = firstLine.match(/^(table|jadwal)\s*\|?\s*(.+)$/i);
  let body = txt;
  if (mTable) { table = mTable[2].trim(); body = txt.split('\n').slice(1).join('\n').trim(); }
  try { data = JSON.parse(body); } catch (e) { return 'JSON galat hai: ' + e.message + '\nAise likho:\ntable | users\n[{"name":"a","age":20},{"name":"b","age":22}]'; }
  const rows = Array.isArray(data) ? data : [data];
  if (!rows.length || typeof rows[0] !== 'object') return 'Object ya object ka array chahiye.';
  const cols = Object.keys(rows[0]);
  const L = ['Table: ' + table + ' | rows: ' + rows.length + ' | columns: ' + cols.length, ''];
  L.push('-- safe tareeka (placeholder, SQL injection nahi)');
  L.push('INSERT INTO ' + table + ' (' + cols.join(', ') + ') VALUES');
  rows.slice(0, 20).forEach((r, i) => {
    const vals = cols.map(c => {
      const val = r[c];
      if (val === null || val === undefined) return 'NULL';
      if (typeof val === 'number') return String(val);
      if (typeof val === 'boolean') return val ? 'true' : 'false';
      return "'" + String(val).replace(/'/g, "''") + "'";
    });
    L.push('  (' + vals.join(', ') + ')' + (i === rows.length - 1 || i === 19 ? ';' : ','));
  });
  if (rows.length > 20) L.push('-- ' + (rows.length - 20) + ' rows aur hain, baaki batch me bhejo');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Column ka naam database me reserved word ho (order, user, date) to double quote me likho: "order".');
  L.push('  - Har row me same columns hone chahiye - missing field NULL ban jayega.');
  L.push('  - 500 se zyada row ek INSERT me na bhejo - ek-ek karke ya batch me karo.');
  L.push('  - Bade data ke liye CSV + COPY (Postgres) sabse tez hota hai.');
  L.push('  - Test DB par pehle chalao, seedha live par nahi.');
  return L.join('\n');
});
auto('openapi-snippet', 'API doc ka tukda', 'Ek endpoint ka sample request/response do - OpenAPI ka tukda ban jayega.', v => {
  let path = '/api/items', method = 'get';
  let sample = null;
  lines(v).forEach(l => {
    let m = l.match(/^(path|url|raasta)\s*\|?\s*(.+)$/i); if (m) { path = m[2].trim(); return; }
    m = m || l.match(/^(method|tarika)\s*\|?\s*(get|post|put|patch|delete)/i); if (m) { method = m[2].toLowerCase(); return; }
    if (/^[\[{]/.test(l.trim())) { try { sample = JSON.parse(l.trim()); } catch (e) { } }
  });
  const typeOf = x => x === null ? 'null' : Array.isArray(x) ? 'array' : typeof x === 'number' ? (Number.isInteger(x) ? 'integer' : 'number') : typeof x === 'boolean' ? 'boolean' : 'string';
  function shape(o, depth) {
    if (depth > 3 || o === null || typeof o !== 'object') return { type: typeOf(o) };
    if (Array.isArray(o)) return { type: 'array', items: o.length ? shape(o[0], depth + 1) : {} };
    const props = {};
    Object.keys(o).forEach(k => { props[k] = shape(o[k], depth + 1); });
    return { type: 'object', properties: props };
  }
  const L = ['openapi: 3.0.0', 'paths:', '  ' + path + ':', '    ' + method + ':', '      summary: ' + path.split('/').filter(Boolean).pop() + ' ' + method.toUpperCase(), '      responses:'];
  if (sample) {
    L.push("        '200':");
    L.push('          description: OK');
    L.push('          content:');
    L.push('            application/json:');
    L.push('              schema:');
    L.push(JSON.stringify(shape(sample, 0), null, 14).split('\n').map(x => '    ' + x).join('\n'));
  } else {
    L.push("        '200':");
    L.push('          description: OK');
  }
  L.push('');
  L.push('Dhyan:');
  L.push('  - Yahi tukda apni openapi.yaml me paste karo, aur schema ko haath se theek karo (required field aur example jodo).');
  L.push('  - Error responses bhi likho: 400 (galat input), 401 (login nahi), 404 (nahi mila), 500 (server galti).');
  L.push('  - Har field ke saath example do - doc padhne wale ko turant samajh aata hai.');
  L.push('  - Yeh sample se bana hai: jo field sample me nahi hai wo doc me bhi nahi aayega.');
  return L.join('\n');
});
auto('mobile-viewport-check', 'Mobile par page', 'HTML paste karo - mobile par toota kya hai, basic check.', v => {
  const t = String(v);
  if (!t.trim()) return 'HTML paste karo.';
  const L = ['Mobile check:', ''];
  const issues = [];
  if (!/name=["']viewport["']/i.test(t)) issues.push('viewport meta tag nahi hai - mobile par page zoom out dikhega. Yeh daalo: <meta name="viewport" content="width=device-width, initial-scale=1">');
  if (/width\s*:\s*\d{3,}px/.test(t)) issues.push('fixed width (px) mili - 360px screen par horizontal scroll aayega. max-width:100% aur % width use karo.');
  if (/font-size\s*:\s*(\d|1[0-3])px/.test(t)) issues.push('chhota font (13px se kam) hai - mobile par padhna mushkil. Body 16px rakho.');
  if (/<table/i.test(t) && !/overflow|scroll/i.test(t)) issues.push('table hai par scroll wrapper nahi - mobile par table screen se bahar chala jayega. <div style="overflow-x:auto"> me rakho.');
  if (/onmouseover|onmouseenter|hover\s*:/i.test(t) && !/touch/i.test(t)) issues.push('hover wala kaam hai - mobile par hover nahi hota. Tap (click) se bhi chale.');
  if (/<input/i.test(t) && !/type=["'](tel|email|number|date)["']/i.test(t)) issues.push('input me type nahi - mobile par sahi keyboard nahi khulega (tel/email/number/date likho).');
  const imgs = t.match(/<img\b[^>]*>/gi) || [];
  const noSize = imgs.filter(i => !/width|height|style/i.test(i));
  if (noSize.length) issues.push(noSize.length + ' img me width/height nahi - load hote waqt page hilega (layout shift).');
  if (/position\s*:\s*fixed/i.test(t)) issues.push('position:fixed hai - mobile keyboard khulne par yeh upar aa jata hai, dhyaan se test karo.');
  if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1/.test(t)) issues.push('zoom band kiya hai - accessibility ke liye galat. Zoom chhod do.');
  if (issues.length) { L.push('Theek karo:'); issues.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x)); }
  else L.push('Basic mobile cheezein theek lag rahi hain.');
  L.push('');
  L.push('Test ka tareeka: browser me F12 > device toolbar > 360x640 chuno, aur sab button dabao. Button ka size kam se kam 44x44 px rakho (ungli ke liye).');
  L.push('Yeh check sirf HTML dekh kar batata hai - asli mobile par ek baar khol kar dekhna zaroori hai.');
  return L.join('\n');
});
auto('date-timezone-checklist', 'Date ka jaal', 'Date aur time wale code me kya galtiyan hoti hain - checklist.', v => {
  let where = '', users = '';
  lines(v).forEach(l => {
    let m = l.match(/^(kahan|where|jagah)\s*\|?\s*(.+)$/i); if (m) { where = m[2].trim(); return; }
    m = m || l.match(/^(users|log|kitne)\s*\|?\s*(.+)$/i); if (m) { users = m[2].trim(); return; }
  });
  const L = ['Date/time checklist' + (where ? ' - ' + where : '') + (users ? ' | users: ' + users : ''), ''];
  L.push('1. Store karo UTC me (timestamptz / ISO with Z), dikhao user ke timezone me.');
  L.push('2. India ka offset +05:30 hai - adha ghanta wala offset hai, "5 ghante" nahi. Isliye sirf ghante jodne wala code galat hota hai.');
  L.push('3. Server ka timezone par bharosa mat karo - server UTC par chalta hai, laptop IST par.');
  L.push('4. Date ko string me "12/03/2027" ki tarah store na karo (12 March ya 3 December?). ISO 2027-03-12 rakho.');
  L.push('5. Date-only cheez (birthday, due date) ko time ke saath na milao - timezone badalne par ek din pichhla dikh jata hai.');
  L.push('6. Month 0 se shuru hota hai JavaScript me (0 = January) - yahi sabse aam bug hai. Date library (date-fns) use karo.');
  L.push('7. DST wale deshon me din 23 ya 25 ghante ka hota hai - "24 ghante = 1 din" mat maano.');
  L.push('8. Din ka farq nikalte waqt dono ko ek hi timezone me laao, phir ghatao.');
  L.push('9. Server par "aaj" ka matlab server ka aaj hota hai - user ka aaj nahi. User ka timezone bhejo.');
  L.push('10. Timestamp me milliseconds ya seconds - dono mila kar galti hoti hai (10 digit = seconds, 13 digit = ms).');
  L.push('');
  L.push('Test karo:');
  L.push('  - Phone ka timezone badal kar (Settings me) apni app kholo.');
  L.push('  - Raat 12 baje ke aas-paas ka time daal kar dekho - din badal raha hai sahi?');
  L.push('  - Ek date 31 tareekh ki daalo - agla mahina sahi aata hai?');
  L.push('  - February 29 (leap year) par test karo.');
  L.push('Sabse aasan: poore project me ek hi library (date-fns ya dayjs) aur ek hi format (ISO 8601) rakho.');
  return L.join('\n');
});
auto('test-coverage-gap', 'Test kahan nahi', 'Feature aur test ki list do - kaunse feature bina test ke hain.', v => {
  const feats = [], tests = [];
  lines(v).forEach(l => {
    let m = l.match(/^(feature|kaam)\s*\|?\s*(.+)$/i); if (m) { feats.push(m[2].trim()); return; }
    m = m || l.match(/^(test|spec)\s*\|?\s*(.+)$/i); if (m) { tests.push(m[2].trim()); return; }
  });
  if (!feats.length) return 'Aise likho:\nfeature | login\nfeature | payment\ntest | login test - email validation\ntest | payment test - refund';
  const L = ['Features: ' + feats.length + ' | tests: ' + tests.length, ''];
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const gaps = [], covered = [];
  feats.forEach(f => {
    const key = norm(f).split(' ').filter(w => w.length > 2)[0] || norm(f);
    const hit = tests.find(t => norm(t).indexOf(key) >= 0);
    if (hit) covered.push(f + '  <- ' + hit); else gaps.push(f);
  });
  if (gaps.length) { L.push('BINA TEST (' + gaps.length + '):'); gaps.forEach(g => L.push('  - ' + g)); L.push(''); }
  if (covered.length) { L.push('Test hai (' + covered.length + '):'); covered.forEach(c => L.push('  - ' + c)); L.push(''); }
  L.push('Pehle kahan test likho:');
  L.push('  1. Paisa wala kaam (payment, refund, order).');
  L.push('  2. Login aur permission (ek user doosre ka data na dekhe).');
  L.push('  3. Jo cheez pehle toot chuki hai - wahi dobara tootegi.');
  L.push('  4. Jo hisaab karta hai (total, discount, tax).');
  L.push('');
  L.push('Har feature ke teen test kaafi hote hain: sahi input, khali/galat input, aur hadd (limit) ka input.');
  L.push('100% coverage ka peechha na karo - zaroori jagah par test, baaki chhodo.');
  return L.join('\n');
});
auto('env-var-audit', 'Env variable check', 'Code me use hue env aur .env ki list do - kya chhoot raha hai.', v => {
  const used = [], declared = [];
  lines(v).forEach(l => {
    let m = l.match(/^(used|code|use)\s*\|?\s*(.+)$/i); if (m) { m[2].split(',').forEach(x => used.push(x.trim())); return; }
    m = m || l.match(/^(env|declared|file)\s*\|?\s*(.+)$/i); if (m) { m[2].split(',').forEach(x => declared.push(x.trim())); return; }
    const mm = l.match(/process\.env\.([A-Z0-9_]+)/); if (mm) { used.push(mm[1]); return; }
    const mm2 = l.match(/^([A-Z0-9_]{3,})\s*=/); if (mm2) { declared.push(mm2[1]); return; }
  });
  const u = [...new Set(used)], d = [...new Set(declared)];
  if (!u.length && !d.length) return 'Aise likho:\nused | DATABASE_URL, API_KEY, PORT\nenv | DATABASE_URL, PORT';
  const missing = u.filter(x => d.indexOf(x) < 0);
  const unused = d.filter(x => u.indexOf(x) < 0);
  const L = ['Code me use: ' + u.length + ' | .env me: ' + d.length, ''];
  if (missing.length) { L.push('MISSING (code me chahiye, .env me nahi):'); missing.forEach(x => L.push('  - ' + x)); L.push(''); }
  if (unused.length) { L.push('.env me hai par code me use nahi:'); unused.forEach(x => L.push('  - ' + x)); L.push(''); }
  if (!missing.length && !unused.length) L.push('Dono list mil rahi hain.');
  L.push('');
  L.push('Kya karo:');
  L.push('  - Missing wale .env.example me daalo (value ke bina) aur deploy par set karo.');
  L.push('  - Unused wale hata do - purani key padi rehna khatra hai.');
  L.push('  - .env kabhi git me na jaye: .gitignore me .env likho.');
  L.push('  - Server-side wale secret (API key) kabhi frontend code me na aayein - build me chhap jate hain aur sab dekh sakte hain.');
  L.push('  - Deploy ke baad ek baar check karo ki env set hui - missing env se app start hi nahi hota ya chupke se galat chalta hai.');
  return L.join('\n');
});
auto('api-error-shape', 'Error ka shape', 'API ka error response ek jaisa rakho - shape aur codes.', v => {
  let api = '';
  lines(v).forEach(l => {
    let m = l.match(/^(api|naam)\s*\|?\s*(.+)$/i); if (m) { api = m[2].trim(); return; }
  });
  const L = ['Error response ka shape' + (api ? ' - ' + api : '') + ':', ''];
  L.push('{');
  L.push('  "error": {');
  L.push('    "code": "VALIDATION_FAILED",');
  L.push('    "message": "Email sahi nahi hai",');
  L.push('    "fields": { "email": "format galat" },');
  L.push('    "request_id": "req_8f2c1a"');
  L.push('  }');
  L.push('}');
  L.push('');
  L.push('Niyam:');
  L.push('  1. code machine ke liye (VALIDATION_FAILED), message insaan ke liye.');
  L.push('  2. message user ki bhasha me, technical detail nahi ("DB connection refused" nahi).');
  L.push('  3. request_id har response me - support aur log milane ke liye.');
  L.push('  4. Same galti ka same code har jagah - kabhi VALIDATION_FAILED kabhi INVALID_INPUT nahi.');
  L.push('  5. Stack trace aur DB error kabhi client ko na bhejo - log me rakho.');
  L.push('');
  L.push('Status code ka matlab:');
  L.push('  400 galat input | 401 login nahi | 403 haq nahi | 404 nahi mila');
  L.push('  409 pehle se maujood | 422 samajh gaya par galat | 429 bahut zyada request');
  L.push('  500 server ki galti | 502/503 server abhi taiyar nahi | 504 timeout');
  L.push('');
  L.push('Aam code list (project me yahi rakho): VALIDATION_FAILED, UNAUTHORIZED, FORBIDDEN, NOT_FOUND, CONFLICT, RATE_LIMITED, INTERNAL.');
  L.push('Frontend me hamesha code dekh kar message dikhao, status text par bharosa nahi.');
  return L.join('\n');
});
auto('gitignore-builder', 'gitignore banao', 'Project ka type aur secrets do - .gitignore ki lines ban jayengi.', v => {
  const types = [];
  let extra = [];
  lines(v).forEach(l => {
    let m = l.match(/^(type|project|kism)\s*\|?\s*(.+)$/i); if (m) { m[2].split(',').forEach(x => types.push(x.trim().toLowerCase())); return; }
    m = m || l.match(/^(extra|add|aur)\s*\|?\s*(.+)$/i); if (m) { m[2].split(',').forEach(x => extra.push(x.trim())); return; }
  });
  if (!types.length) types.push('node');
  const L = ['# .gitignore (' + types.join(', ') + ')', ''];
  const base = ['.env', '.env.*', '!.env.example', '*.log', '.DS_Store', 'Thumbs.db', '.vscode/', '.idea/'];
  L.push('# secrets aur local settings');
  base.forEach(x => L.push(x));
  L.push('');
  const add = [];
  types.forEach(t => {
    if (/node|next|react|js|ts/.test(t)) add.push('node_modules/', '.next/', 'dist/', 'build/', 'coverage/', '*.tsbuildinfo');
    if (/python|django|flask/.test(t)) add.push('__pycache__/', '*.pyc', '.venv/', 'venv/', '*.sqlite3', '.pytest_cache/');
    if (/php|laravel/.test(t)) add.push('vendor/', 'storage/*.key', 'public/build/');
    if (/java|gradle|maven/.test(t)) add.push('target/', '*.class', '.gradle/');
    if (/android/.test(t)) add.push('*.apk', '*.aab', 'local.properties', '.gradle/');
    if (/flutter|dart/.test(t)) add.push('.dart_tool/', 'build/', '*.g.dart');
  });
  const uniq = [...new Set(add)];
  if (uniq.length) { L.push('# build aur dependencies'); uniq.forEach(x => L.push(x)); L.push(''); }
  if (extra.length) { L.push('# tumhare apne'); extra.forEach(x => L.push(x)); L.push(''); }
  L.push('Dhyan:');
  L.push('  - .env.example zaroor rakho (value ke bina) - naye bande ko pata chale kaunsi env chahiye.');
  L.push('  - Jo file pehle se git me chali gayi, .gitignore usse nahi hataata: git rm --cached file likhna padega.');
  L.push('  - Secret commit ho gaya ho to file ignore karne se kaam nahi chalega - key badal do (rotate).');
  L.push('  - .gitignore khud git me hona chahiye (ignore nahi).');
  return L.join('\n');
});
