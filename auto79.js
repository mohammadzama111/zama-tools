/* Zama OS - batch 79: new unique rows #711-#720 (developer kaam: review, API, test, deploy) */
auto('code-review-checklist', 'Review ka checklist', 'Code review me kya dekhna hai - file ke hisaab se.', v => {
  const L = ['Review ka checklist:'];
  const files = [];
  let linesN = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const m = t.match(/^(line|lines|badlav)\s*\|?\s*(\d+)/i);
    if (m) { linesN = Number(m[2]); return; }
    const p = t.split('|').map(x => x.trim());
    if (p[0]) files.push(p[0].toLowerCase());
  });
  if (!files.length) { L.push('  Badli hui file ke naam likho, jaise: "src/auth.js | login fix"'); L.push('  "lines | 320" bhi de sakte ho.'); return L.join('\n'); }
  L.push('  Files: ' + files.length + (linesN ? ' | badlav: ' + linesN + ' line' : ''));
  L.push('');
  L.push('  Har review me yeh 6 cheezein dekho:');
  L.push('  1. Kaam wahi kar raha hai jo ticket me likha tha? Zyada kuch nahi badla?');
  L.push('  2. Error ka case: kya fail hone par saaf message aata hai?');
  L.push('  3. Khali/None/0 ka case: crash to nahi hota?');
  L.push('  4. Naam: badalne ke baad bhi purana naam kahin reh gaya?');
  L.push('  5. Test: naya code ka test hai? Purana test toota nahi?');
  L.push('  6. Secret: key, password, token code me to nahi chipka?');
  L.push('');
  if (files.some(f => /\.(js|ts|jsx|tsx)$/.test(f))) L.push('  JS/TS: async/await ka error handle hua? == vs === sahi hai?');
  if (files.some(f => /\.py$/.test(f))) L.push('  Python: exception pakda gaya? mutable default argument to nahi?');
  if (files.some(f => /\.(html|css)$/.test(f))) L.push('  HTML/CSS: mobile par dekha? alt text hai? colour contrast theek?');
  if (files.some(f => /\.sql$/.test(f))) L.push('  SQL: WHERE bina UPDATE/DELETE to nahi? Index wale column par filter?');
  L.push('');
  if (linesN > 400) L.push('  ' + linesN + ' line ka badlav hai - review se pehle todne ko bolo. Bade diff me galti chhup jati hai.');
  L.push('  Review me "yeh galat hai" ke saath "aisa karo" likho - warna writer ko pata nahi chalta.');
  return L.join('\n');
});

auto('api-status-meaning', 'Status code ka matlab', 'HTTP status code - matlab aur kya karna.', v => {
  const L = ['Status code ka matlab:'];
  const codes = [];
  lines(v).forEach(l => {
    const m = l.match(/\b([1-5]\d\d)\b/g);
    if (m) m.forEach(c => codes.push(Number(c)));
  });
  if (!codes.length) { L.push('  Code likho, jaise: 200, 404, 500 (ek line me ya alag-alag).'); return L.join('\n'); }
  const MEAN = {
    200: ['Theek hai - jawab mil gaya.', 'Kuch karne ki zaroorat nahi.'],
    201: ['Naya record ban gaya.', 'Location header se naya id lo.'],
    204: ['Kaam ho gaya, jawab me kuch nahi.', 'Body padhne ki koshish mat karo - khali aayegi.'],
    301: ['Permanently doosri jagah chala gaya.', 'Naya URL update karo, purana chhod do.'],
    302: ['Aaj ke liye doosri jagah.', 'Redirect follow karo.'],
    304: ['Cache wala jawab theek hai.', 'Cache header check karo.'],
    400: ['Request galat hai - server ne samajh nahi paya.', 'Body/JSON ka format aur required field check karo.'],
    401: ['Login nahi hai ya token galat/khatam.', 'Token dobara lo, header me "Bearer <token>" bhejo.'],
    403: ['Login hai par iska haq nahi.', 'Role/permission check karo - token nahi, access ka issue hai.'],
    404: ['Wo cheez nahi mili.', 'URL aur id check karo. DELETE ke baad dobara GET karne par bhi yahi aata hai.'],
    405: ['Is URL par yeh method nahi chalta.', 'GET/POST badal ke dekho.'],
    408: ['Server ka intezar khatam ho gaya.', 'Timeout badhao ya request halki karo.'],
    409: ['Doosre badlav se takra gaya.', 'Latest data dobara padho, phir bhejo.'],
    413: ['Bheja hua data bahut bada hai.', 'File/body chhota karo.'],
    422: ['Format theek hai par value galat hai.', 'Field ka rule dekho (email, length, range).'],
    429: ['Bahut zyada requests - rate limit.', 'Ruk ke bhejo, retry me delay badhao.'],
    500: ['Server me galti - aapki request ki galti nahi.', 'Log dekho, dobara try karo. Baar-baar aaye to report karo.'],
    502: ['Beech ka server galat jawab de raha hai.', 'Thodi der baad try karo.'],
    503: ['Server abhi uplabdh nahi.', 'Retry karo, par dheere.'],
    504: ['Server ne jawab dene me zyada waqt liya.', 'Query/kaam bhaari hai - chhota karo.']
  };
  codes.forEach(c => {
    const m = MEAN[c];
    L.push('  ' + c + ': ' + (m ? m[0] : (c < 300 ? 'Success family.' : c < 400 ? 'Redirect family.' : c < 500 ? 'Client ki galti.' : 'Server ki galti.')));
    if (m) L.push('     Kya karo: ' + m[1]);
  });
  L.push('');
  L.push('  Yaad rakho: 4xx me aapki request sudharni hoti hai, 5xx me server ka intezar karna hota hai.');
  L.push('  401 aur 403 me farq: 401 = kaun ho pata nahi, 403 = pata hai par haq nahi.');
  return L.join('\n');
});

auto('test-data-table', 'Test data ki table', 'Field list se test ke case banao.', v => {
  const L = ['Test data ki table:'];
  const fields = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    fields.push([p[0], p[1].toLowerCase()]);
  });
  if (!fields.length) { L.push('  "name | string", "age | number", "email | email" jaisi lines do.'); return L.join('\n'); }
  L.push('  Fields: ' + fields.map(f => f[0]).join(', '));
  L.push('');
  L.push('  Har field ke 4 test - inhe zaroor chalao:');
  fields.forEach(f => {
    const t = f[1];
    let vals;
    if (/num|int|float|age|price|amount/.test(t) || /age|price|amount|qty/.test(f[0])) vals = ['1 (sahi)', '0 (khali)', '-1 (negative)', '999999999 (bada)'];
    else if (/email/.test(t) || /email/.test(f[0])) vals = ['a@b.com (sahi)', '"" (khali)', 'abc (bina @)', 'bahut.lamba@email.address.test (lamba)'];
    else if (/bool/.test(t)) vals = ['true', 'false', 'null', '"haan" (galat type)'];
    else if (/date|time/.test(t)) vals = ['2026-01-01 (sahi)', '"" (khali)', '31/02/2026 (galat din)', '2030-12-31 (aage)'];
    else if (/\[\]|array/.test(t)) vals = ['[] (khali)', '["a"] (ek)', '[1,"a",null] (mil-jul)', 'bahut bada array'];
    else vals = ['"Ramesh" (sahi)', '"" (khali)', '"  " (sirf space)', '"<script>alert(1)</script>" (special)', 'bahut lamba text (500 akshar)'];
    L.push('  ' + f[0] + ': ' + vals.join(' | '));
  });
  L.push('');
  L.push('  Sabse zaroori teen: khali value, galat type, aur bahut lamba text. Inme app tootti hai.');
  L.push('  Do field saath me bhi test karo: dono khali, ek sahi ek galat.');
  return L.join('\n');
});

auto('deploy-rollback-steps', 'Rollback ka plan', 'Deploy ke baad kuch bigde to kya karna.', v => {
  const L = ['Rollback ka plan:'];
  let kind = 'web', backup = '', lastGood = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kism|type|platform)\s*\|?\s*(web|static|server|db|mobile|api)/i); if (m) { kind = m[2].toLowerCase(); return; }
    m = t.match(/^(backup|copy)\s*\|?\s*(.+)$/i); if (m) { backup = m[2].trim(); return; }
    m = t.match(/^(pichhla|last|version)\s*\|?\s*(.+)$/i); if (m) { lastGood = m[2].trim(); return; }
  });
  L.push('  Deploy: ' + kind + (lastGood ? ' | pichhla theek version: ' + lastGood : '') + (backup ? ' | backup: ' + backup : ''));
  L.push('');
  L.push('  Tarteeb (pehla step sabse pehle):');
  L.push('  1. Ruk jao - aur deploy mat karo. Doosra deploy problem badha deta hai.');
  L.push('  2. Pata karo kya toota: konsa page/API, kitne log, kab se.');
  L.push('  3. Rollback karo: ' + (/static|web/.test(kind) ? 'pichhli commit par git revert (naya commit banao, force push nahi).' : /db/.test(kind) ? 'migration ulta chalao, par pehle data ka backup lo.' : 'pichhla build/version wapas deploy karo.'));
  L.push('  4. Rollback ke baad check karo: wahi page khul raha hai? error log khali hai?');
  L.push('  5. Log me likho: kab, kya deploy hua, kya toota, rollback kab hua.');
  L.push('  6. Root cause: 1 line me likho ki agli baar kya nahi karna.');
  L.push('');
  if (!backup) L.push('  Dhyan: backup ka pata nahi hai - deploy se PEHLE pata karo. Bina backup rollback adhoora hota hai.');
  L.push('  Database badla ho to code rollback se data wapas nahi aata. Pehle data, phir code.');
  L.push('  Sabse tez rollback wahi hai jo pehle se likha ho. Yahi plan print karke paas rakho.');
  return L.join('\n');
});

auto('standup-note', 'Standup ka note', 'Kal kiya, aaj karunga, kya atka - 3 line.', v => {
  const L = ['Standup ka note:'];
  const done = [], todo = [], blocked = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kal|done|kiya)\s*\|?\s*(.+)$/i); if (m) { done.push(m[2].trim()); return; }
    m = t.match(/^(aaj|todo|karunga)\s*\|?\s*(.+)$/i); if (m) { todo.push(m[2].trim()); return; }
    m = t.match(/^(atka|blocked|ruk)\s*\|?\s*(.+)$/i); if (m) { blocked.push(m[2].trim()); return; }
    if (t.startsWith('-')) todo.push(t.replace(/^-\s*/, ''));
  });
  if (!done.length && !todo.length) { L.push('  "kal | ...", "aaj | ...", "atka | ..." lines do.'); return L.join('\n'); }
  L.push('  Kal kiya:');
  (done.length ? done : ['(kuch nahi likha)']).forEach(x => L.push('  - ' + x));
  L.push('  Aaj karunga:');
  (todo.length ? todo : ['(kuch nahi likha)']).forEach(x => L.push('  - ' + x));
  L.push('  Atka hoon:');
  (blocked.length ? blocked : ['kuch nahi']).forEach(x => L.push('  - ' + x));
  L.push('');
  if (todo.length > 3) L.push('  ' + todo.length + ' kaam aaj ke liye zyada hain - top 3 rakho, baaki kal.');
  if (!blocked.length) L.push('  Kuch atka nahi hai to bolo "koi blocker nahi" - chup rehna galat matlab deta hai.');
  L.push('  Standup 2 minute ka hota hai. Detail baad me, alag se.');
  return L.join('\n');
});

auto('bug-report-format', 'Bug report', 'Bug ki report likhne ka format.', v => {
  const L = ['Bug report:'];
  let title = '', steps = '', expected = '', actual = '', env = '', who = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(title|kya)\s*\|?\s*(.+)$/i); if (m) { title = m[2].trim(); return; }
    m = t.match(/^(steps|kaise)\s*\|?\s*(.+)$/i); if (m) { steps = m[2].trim(); return; }
    m = t.match(/^(expected|hona chahiye)\s*\|?\s*(.+)$/i); if (m) { expected = m[2].trim(); return; }
    m = t.match(/^(actual|hua)\s*\|?\s*(.+)$/i); if (m) { actual = m[2].trim(); return; }
    m = t.match(/^(env|device|phone|browser)\s*\|?\s*(.+)$/i); if (m) { env = m[2].trim(); return; }
    m = t.match(/^(kab|kisko|who)\s*\|?\s*(.+)$/i); if (m) { who = m[2].trim(); return; }
  });
  if (!title && !actual) { L.push('  "title | Login button kaam nahi karta", "steps | ...", "expected | ...", "actual | ..." lines do.'); return L.join('\n'); }
  L.push('  Title: ' + (title || actual.slice(0, 60)));
  L.push('');
  L.push('  Steps (koi bhi dohra sake):');
  L.push('  1. ' + (steps || 'app kholo'));
  L.push('  2. button dabao');
  L.push('  3. dekho kya hota hai');
  L.push('');
  L.push('  Hona chahiye tha: ' + (expected || '______'));
  L.push('  Hua kya: ' + (actual || '______'));
  if (env) L.push('  Device/version: ' + env);
  if (who) L.push('  Kab/kisko: ' + who);
  L.push('');
  L.push('  Screenshot ya screen recording lagao - 1 photo se 10 line bach jati hain.');
  L.push('  "Kaam nahi karta" se bug theek nahi hota. "Kis button par, kya hua" likho.');
  L.push('  Bug ka number mil jaye to usi par reply karo, naya message mat banao.');
  return L.join('\n');
});

auto('release-notes-draft', 'Release notes', 'Commit lines se users ke liye notes.', v => {
  const L = ['Release notes:'];
  const groups = { 'Naya': [], 'Sudhara': [], 'Theek kiya': [], 'Doosra': [] };
  let ver = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const v2 = t.match(/^(version|ver)\s*\|?\s*(.+)$/i);
    if (v2) { ver = v2[2].trim(); return; }
    const m = t.match(/^(\w+)(\([^)]*\))?!?:\s*(.+)$/);
    if (!m) { if (t.length > 8) groups['Doosra'].push(t); return; }
    const kind = m[1].toLowerCase(), msg = m[3].trim();
    if (kind === 'feat') groups['Naya'].push(msg);
    else if (kind === 'fix') groups['Theek kiya'].push(msg);
    else if (kind === 'perf' || kind === 'refactor') groups['Sudhara'].push(msg);
    else groups['Doosra'].push(msg);
  });
  L.push('  Version: ' + (ver || '______'));
  L.push('');
  Object.keys(groups).forEach(k => {
    if (!groups[k].length) return;
    L.push('  ' + k + ':');
    groups[k].forEach(x => L.push('  - ' + x.charAt(0).toUpperCase() + x.slice(1)));
    L.push('');
  });
  L.push('  Niyam: user ko code ki bhasha nahi, fayda likho. "refactor auth module" nahi, "login ab tez hai".');
  L.push('  Chhote internal badlav (chore, test) release notes me mat daalo - shor badhta hai.');
  return L.join('\n');
});

auto('sql-select-build', 'SELECT banao', 'Table, column aur shart se query.', v => {
  const L = ['SELECT banao:'];
  let table = '', cols = '*', where = '', order = '', limit = 0, join = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(table|from)\s*\|?\s*(.+)$/i); if (m) { table = m[2].trim(); return; }
    m = t.match(/^(column|cols|kya)\s*\|?\s*(.+)$/i); if (m) { cols = m[2].trim(); return; }
    m = t.match(/^(where|shart)\s*\|?\s*(.+)$/i); if (m) { where = m[2].trim(); return; }
    m = t.match(/^(order|tarteeb)\s*\|?\s*(.+)$/i); if (m) { order = m[2].trim(); return; }
    m = t.match(/^(limit|kitne)\s*\|?\s*(\d+)/i); if (m) { limit = Number(m[2]); return; }
    m = t.match(/^(join)\s*\|?\s*(.+)$/i); if (m) { join = m[2].trim(); return; }
  });
  if (!table) { L.push('  "table | users", "column | id, name", "where | age > 18", "limit | 10" lines do.'); return L.join('\n'); }
  let q = 'SELECT ' + (cols || '*') + '\nFROM ' + table;
  if (join) q += '\nJOIN ' + join;
  if (where) q += '\nWHERE ' + where;
  if (order) q += '\nORDER BY ' + order;
  if (limit) q += '\nLIMIT ' + limit;
  L.push(q.split('\n').map(x => '  ' + x).join('\n'));
  L.push('');
  L.push('  Pehle SELECT chalao aur 5 line dekho, phir WHERE tight karo.');
  L.push('  Text value single quote me: WHERE name = \'Ramesh\'. Number bina quote.');
  L.push('  Bina WHERE wala UPDATE/DELETE kabhi mat chalao - pehle SELECT se wahi rows dekho.');
  L.push('  ORDER BY bina LIMIT mat lagao - bade table par query atak jati hai.');
  return L.join('\n');
});

auto('prompt-chain-plan', 'AI workflow ka plan', 'Kaam ko steps me tod ke AI se karwao.', v => {
  const L = ['AI workflow ka plan:'];
  let goal = '', steps = 0, input = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kaam|goal|task)\s*\|?\s*(.+)$/i); if (m) { goal = m[2].trim(); return; }
    m = t.match(/^(steps|kadam)\s*\|?\s*(\d+)/i); if (m) { steps = Number(m[2]); return; }
    m = t.match(/^(input|data)\s*\|?\s*(.+)$/i); if (m) { input = m[2].trim(); return; }
  });
  if (!goal) { L.push('  "kaam | 50 resume se skills table banao", "input | 50 PDF", "steps | 3" lines do.'); return L.join('\n'); }
  const n = steps || 3;
  L.push('  Kaam: ' + goal + (input ? ' | input: ' + input : ''));
  L.push('  Steps: ' + n);
  L.push('');
  const PLAN = [
    ['1. Saaf karo', 'Input ko ek shakal me laao (text, table, list). Yahi step sabse zyada waqt leta hai.'],
    ['2. Ek sample par karo', 'Pehle ek item par poora kaam karo aur output khud jaancho.'],
    ['3. Niyam likho', 'Jo sample me theek laga, use prompt ke "shartein" me daalo.'],
    ['4. Sab par chalao', 'Baaki items par wahi prompt chalao. Har output par ek nazar daalo.'],
    ['5. Jaanch', 'Galat output ka pattern dhoondo, prompt sudharo, dobara chalao.']
  ];
  PLAN.slice(0, Math.max(2, Math.min(n, 5))).forEach(p => L.push('  ' + p[0] + ': ' + p[1]));
  L.push('');
  L.push('  Har step ka output agli step ka input hona chahiye - warna chain nahi, dher ban jata hai.');
  L.push('  Bade kaam me AI se pehle 3 item karwao, aap jaancho, phir baaki. Poora 500 item ek baar me mat bhejo.');
  L.push('  Number aur naam AI par bharosa mat karo - output ko script se check karo.');
  return L.join('\n');
});

auto('regex-test-cases', 'Regex test', 'Pattern aur text - match hua ya nahi.', v => {
  const L = ['Regex test:'];
  let pattern = '', flags = '';
  const tests = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(pattern|regex)\s*\|?\s*(.+)$/i);
    if (m) { pattern = m[2].trim(); return; }
    m = t.match(/^(flags|option)\s*\|?\s*(.+)$/i); if (m) { flags = m[2].trim(); return; }
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 2) tests.push(p[1]); else tests.push(t);
  });
  if (!pattern) { L.push('  "pattern | ^[a-z]+$", "flags | i", aur test lines: "test | hello"'); return L.join('\n'); }
  let re;
  try { re = new RegExp(pattern, flags || ''); } catch (e) { L.push('  Pattern galat hai: ' + e.message); L.push('  Bracket ya backslash check karo - ( ) [ ] { } ko band karna padta hai.'); return L.join('\n'); }
  L.push('  Pattern: /' + pattern + '/' + (flags || ''));
  L.push('');
  if (!tests.length) { L.push('  Test lines do: "test | hello" ya sirf "hello"'); return L.join('\n'); }
  let pass = 0;
  tests.forEach(t => {
    const ok = re.test(t);
    if (ok) pass++;
    L.push('  ' + (ok ? 'MATCH ' : 'nahi  ') + '"' + t + '"');
  });
  L.push('');
  L.push('  ' + pass + '/' + tests.length + ' match hue.');
  L.push('  Dhyan: g flag ke saath .test() baar-baar chalane par lastIndex badalta hai - naya RegExp banao ya g hatao.');
  L.push('  Email/phone ke liye simple pattern rakho, "poora perfect" regex likhna mushkil hota hai.');
  return L.join('\n');
});
