/* Zama OS - batch 96: new unique rows #881-#890 (developer ka kaam) */
auto('api-contract-diff', 'API badla ya nahi', 'Purana aur naya JSON response do - kaunsa field juda, hata, ya type badla.', v => {
  const parts = String(v).split(/^\s*---\s*$/m);
  if (parts.length < 2) return 'Do JSON blocks do, beech me ek line sirf --- likho.\nPehla purana, doosra naya response.';
  function flat(o, pre, out) {
    if (o === null) { out[pre || 'root'] = 'null'; return; }
    if (Array.isArray(o)) {
      if (!o.length) { out[pre || 'root'] = 'array<empty>'; return; }
      flat(o[0], (pre || 'root') + '[]', out); return;
    }
    if (typeof o === 'object') { Object.keys(o).forEach(k => flat(o[k], pre ? pre + '.' + k : k, out)); return; }
    out[pre || 'root'] = typeof o;
  }
  let a, b;
  try { a = JSON.parse(parts[0]); } catch (e) { return 'Pehla JSON galat hai: ' + e.message; }
  try { b = JSON.parse(parts[1]); } catch (e) { return 'Doosra JSON galat hai: ' + e.message; }
  const A = {}, B = {};
  flat(a, '', A); flat(b, '', B);
  const added = Object.keys(B).filter(k => !(k in A));
  const removed = Object.keys(A).filter(k => !(k in B));
  const changed = Object.keys(B).filter(k => (k in A) && A[k] !== B[k]);
  const L = ['Purane fields: ' + Object.keys(A).length + ' | naye: ' + Object.keys(B).length, ''];
  if (!added.length && !removed.length && !changed.length) return L.join('\n') + 'Koi badlav nahi - dono response ek jaise hain.';
  if (added.length) { L.push('NAYE field (purana client inhe ignore karega):'); added.forEach(k => L.push('  + ' + k + ' (' + B[k] + ')')); L.push(''); }
  if (removed.length) { L.push('HATE field (purana client tootega - breaking change):'); removed.forEach(k => L.push('  - ' + k + ' (' + A[k] + ')')); L.push(''); }
  if (changed.length) { L.push('TYPE badla (breaking change):'); changed.forEach(k => L.push('  ~ ' + k + ': ' + A[k] + ' -> ' + B[k])); L.push(''); }
  if (removed.length || changed.length) L.push('Breaking change hai: purane app ko naya version chahiye. Ya purana field 1-2 mahine saath rakho, phir hatao.');
  else L.push('Sirf naye field jude hain - aam taur par safe hai, par app ko unknown field par crash na hone do.');
  L.push('Dhyan: array ke sirf pehle item se compare kiya, isliye list ke andar ka farq chhoot sakta hai.');
  return L.join('\n');
});
auto('http-header-check', 'Header check', 'Response ke headers paste karo - kaunsi security header chhoot rahi hai.', v => {
  const have = {};
  lines(v).forEach(l => {
    const i = l.indexOf(':');
    if (i < 0) return;
    have[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim();
  });
  if (!Object.keys(have).length) return 'Headers aise paste karo:\ncontent-type: text/html\nstrict-transport-security: max-age=31536000';
  const want = [
    ['strict-transport-security', 'HTTPS ko force karta hai (http par 1 saal tak redirect).'],
    ['content-security-policy', 'XSS aur galat script block karta hai.'],
    ['x-content-type-options', 'nosniff - browser file ko galat type me na khole.'],
    ['referrer-policy', 'Doosri site par jaate waqt URL ki jaankari kam bhejta hai.'],
    ['x-frame-options', 'Clickjacking se bachata hai (frame me site na khule).'],
    ['permissions-policy', 'Camera/mic/location ki permission control karta hai.']
  ];
  const L = ['Headers mile: ' + Object.keys(have).length, ''];
  const miss = want.filter(w => !(w[0] in have));
  if (miss.length) {
    L.push('Chhoot rahi hain (' + miss.length + '):');
    miss.forEach(w => L.push('  - ' + w[0] + '  -> ' + w[1]));
  } else L.push('Sab zaroori security header maujood hain.');
  L.push('');
  if (have['cache-control']) {
    const c = have['cache-control'];
    L.push('Cache: ' + c);
    if (/no-store|no-cache/.test(c)) L.push('  Static file par no-store hai to site slow lagegi - HTML par no-cache, JS/CSS par long cache + version lagao.');
  } else L.push('cache-control nahi hai - browser apne mann se cache karega, purana file dikh sakta hai.');
  if (have['content-type'] && !/charset/i.test(have['content-type'])) L.push('content-type me charset nahi hai - Hindi text toota dikh sakta hai, "text/html; charset=utf-8" likho.');
  if (have['server']) L.push('Note: server header (' + have['server'] + ') version bata deta hai - hata dena behtar hai.');
  L.push('');
  L.push('Static site (GitHub Pages) par yeh headers khud set nahi hote - Cloudflare/Netlify ke headers file se lagte hain. Pehle HSTS aur CSP laga do, baaki baad me.');
  return L.join('\n');
});
auto('sql-explain-reader', 'EXPLAIN padho', 'Query ka EXPLAIN plan paste karo - kahan slow ho raha hai, saaf batao.', v => {
  const txt = String(v);
  if (!txt.trim()) return 'EXPLAIN ka output paste karo (EXPLAIN ANALYZE ka output behtar hai).';
  const L = ['Plan ka saransh:', ''];
  const warns = [];
  const seq = txt.match(/Seq Scan on (\w+)[^\n]*rows=(\d+)/g) || [];
  seq.forEach(s => {
    const m = s.match(/Seq Scan on (\w+)[^\n]*rows=(\d+)/);
    warns.push('Seq Scan on ' + m[1] + ' - poori table padhi (' + m[2] + ' rows). Bade table par index chahiye.');
  });
  const idx = (txt.match(/Index (Only )?Scan on (\w+)/g) || []);
  const sort = /Sort\s+\(/.test(txt) || /Sort Method/.test(txt);
  if (sort) warns.push('Sort ho raha hai - agar ORDER BY par index ho to sort hat jayega.');
  const hashJoin = /Hash (Left |Right |Semi |Anti )?Join/.test(txt);
  const nestLoop = /Nested Loop/.test(txt);
  if (nestLoop) warns.push('Nested Loop hai - chhote rows par theek, bade par bahut slow.');
  const big = txt.match(/rows=(\d+)/g) || [];
  const maxRows = Math.max.apply(null, [0].concat(big.map(s => Number(s.replace(/\D/g, '')))));
  const time = txt.match(/Execution Time:\s*([\d.]+)\s*ms/);
  L.push('Sabse zyada rows: ' + maxRows + (maxRows > 10000 ? '  <- bahut zyada' : ''));
  if (time) L.push('Execution time: ' + time[1] + ' ms' + (Number(time[1]) > 300 ? '  <- user ko intezar hoga' : ''));
  L.push('Index Scan: ' + (idx.length ? idx.length + ' jagah' : 'kahin nahi') + (hashJoin ? ' | Hash Join hai' : '') + (nestLoop ? ' | Nested Loop hai' : ''));
  L.push('');
  if (warns.length) { L.push('Dhyan do:'); warns.forEach(w => L.push('  - ' + w)); }
  else L.push('Plan theek lagta hai - koi Seq Scan ya Sort nahi dikh raha.');
  L.push('');
  L.push('Aage kya karo:');
  L.push('  1. WHERE aur JOIN ke column par index banao: CREATE INDEX ON table (column);');
  L.push('  2. ORDER BY wale column ko index me shaamil karo.');
  L.push('  3. SELECT * hata do - sirf zaroori column lo (bada data network par slow hota hai).');
  L.push('  4. LIMIT lagao jab poori list ki zaroorat nahi.');
  L.push('  5. Badlav ke baad dobara EXPLAIN ANALYZE chalao - number se hi pata chalega.');
  return L.join('\n');
});
auto('oncall-handoff', 'Shift handoff note', 'Shift badal rahe ho - khule issue, kya hua aur kya dekhna hai, ek note me.', v => {
  const open = [], done = [], watch = [];
  let who = '', when = '';
  lines(v).forEach(l => {
    let m = l.match(/^(naam|shift|kaun)\s*\|?\s*(.+)$/i); if (m) { who = m[2].trim(); return; }
    m = l.match(/^(samay|time|kab)\s*\|?\s*(.+)$/i); if (m) { when = m[2].trim(); return; }
    m = l.match(/^(khula|open|issue)\s*\|?\s*(.+)$/i); if (m) { open.push(m[2].trim()); return; }
    m = l.match(/^(band|done|fix)\s*\|?\s*(.+)$/i); if (m) { done.push(m[2].trim()); return; }
    m = l.match(/^(dekhna|watch|dhyan)\s*\|?\s*(.+)$/i); if (m) { watch.push(m[2].trim()); return; }
  });
  if (!open.length && !done.length && !watch.length) return 'Aise likho:\nshift | raat 10 se subah 6\nkhula | payment webhook 3 baar fail hua\nband | login page ka slow query theek kiya\ndekhna | subah 9 baje cron chalega';
  const L = ['HANDOFF NOTE' + (when ? ' - ' + when : '') + (who ? ' (' + who + ')' : ''), ''];
  L.push('Khula (jo abhi bhi baaki hai):');
  if (open.length) open.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x)); else L.push('  - kuch nahi');
  L.push('');
  L.push('Band ho gaya:');
  if (done.length) done.forEach(x => L.push('  - ' + x)); else L.push('  - kuch nahi');
  L.push('');
  L.push('Aage dekhna:');
  if (watch.length) watch.forEach(x => L.push('  - ' + x)); else L.push('  - kuch khaas nahi');
  L.push('');
  L.push('Agle bande se yeh poochho:');
  L.push('  1. Khule issue ka ticket number aur last update kya hai?');
  L.push('  2. Koi alert aaya to kis number par call karna hai?');
  L.push('  3. Jo band kiya wo deploy hua ya sirf local me hai?');
  L.push('Har handoff me 3 cheez likho: kya khula hai, kya kiya, aur kis waqt kya hoga - bas.');
  return L.join('\n');
});
auto('latency-budget', 'Speed ka budget', 'Poora target aur steps do - har step ko kitna waqt mil sakta hai.', v => {
  let total = 0;
  const steps = [];
  lines(v).forEach(l => {
    let m = l.match(/^(total|target|pooora)\s*\|?\s*(\d+)/i); if (m) { total = Number(m[2]); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const ms = Number((p[1] || '').replace(/[^\d.]/g, ''));
    if (!ms) return;
    steps.push({ name: p[0], ms: ms });
  });
  if (!steps.length) return 'Aise likho:\ntotal | 2000\ndb query | 350\napi call | 900\nrender | 200';
  if (!total) return 'Pehla target likho: total | 2000  (millisecond me)';
  const used = steps.reduce((a, b) => a + b.ms, 0);
  const L = ['Target: ' + total + 'ms | abhi lag raha: ' + used + 'ms', ''];
  steps.slice().sort((a, b) => b.ms - a.ms).forEach(s => {
    const share = Math.round(s.ms / total * 100);
    const bar = '#'.repeat(Math.min(20, Math.round(share / 5)));
    L.push('  ' + s.name + ': ' + s.ms + 'ms (' + share + '%) ' + bar);
  });
  L.push('');
  if (used > total) {
    L.push('TARGET SE ' + (used - total) + 'ms ZYADA hai. Sabse bada step: ' + steps.slice().sort((a, b) => b.ms - a.ms)[0].name + '.');
    L.push('Usi par kaam karo - chhote step 10ms bachane se kuch nahi hota.');
  } else L.push((total - used) + 'ms bacha hai - jagah hai.');
  L.push('');
  L.push('Kahan se waqt bachta hai (aam taur par):');
  L.push('  - DB query: index lagao, SELECT * hatao, N+1 query ek batch me karo.');
  L.push('  - API call: jo zaroori nahi wo baad me (background), aur cache karo.');
  L.push('  - Image: size chhota karo, lazy load karo.');
  L.push('  - Pehla load: HTML pehle bhejo, baaki baad me.');
  L.push('Mobile par 3G/4G me network ka waqt sabse zyada hota hai - 2 second se zyada koi page nahi rukna chahiye.');
  return L.join('\n');
});
auto('prompt-token-budget', 'Prompt kitna bada', 'Prompt paste karo - token ka andaaza aur limit me hai ya nahi.', v => {
  const all = String(v);
  let limit = 8000, lang = '';
  const rows = all.split('\n');
  const body = [];
  rows.forEach(l => {
    let m = l.match(/^(limit|context)\s*\|?\s*(\d+)/i); if (m) { limit = Number(m[2]); return; }
    m = l.match(/^(bhasha|lang)\s*\|?\s*(hindi|english|hinglish)/i); if (m) { lang = m[2].toLowerCase(); return; }
    body.push(l);
  });
  const text = body.join('\n').trim();
  if (!text) return 'Prompt paste karo.\nUpar ek line me limit bhi de sakte ho: limit | 8000';
  const chars = text.length;
  const words = text.split(/\s+/).filter(Boolean).length;
  const hindi = lang === 'hindi' || /[\u0900-\u097F]/.test(text);
  const est = Math.round(chars / (hindi ? 2.2 : 4));
  const L = ['Shabd: ' + words + ' | akshar: ' + chars, 'Andaza token: ~' + est + ' (' + (hindi ? 'Hindi/Devanagari' : 'English') + ' ke hisaab se)', ''];
  L.push('Limit: ' + limit + ' -> ' + Math.round(est / limit * 100) + '% bhara hai');
  if (est > limit) L.push('LIMIT SE ZYADA: itna prompt model ko nahi bhejna - jawab beech me ruk jayega. Hissa-hissa karke bhejo.');
  else if (est > limit * 0.7) L.push('Thoda bhar gaya hai - jawab ke liye jagah kam bachegi, prompt chhota karo.');
  else L.push('Theek hai - jawab ke liye jagah hai.');
  L.push('');
  L.push('Chhota karne ke tareeke:');
  L.push('  1. Example aur asli data hata do, sirf zaroori hissa rakho.');
  L.push('  2. "Aise hi karo jaise pehle kaha tha" wali repeat lines hatao.');
  L.push('  3. Lambi list ko chhota karo - 3 example kaafi hote hain.');
  L.push('  4. Ek hi baat do jagah likhi ho to ek jagah rakho.');
  L.push('Dhyan: token ka andaaza hai, asli ginti model batata hai - 10-20% fark ho sakta hai.');
  return L.join('\n');
});
auto('json-schema-check', 'JSON check', 'Schema aur JSON do - kaunsa field chhoot gaya ya type galat hai.', v => {
  const parts = String(v).split(/^\s*---\s*$/m);
  if (parts.length < 2) return 'Pehle schema (har line: field | type | required), phir --- , phir JSON.\njaise:\nid | number | haan\nname | string | haan\nnote | string | nahi\n---\n{"id": 1, "name": "x"}';
  const schema = [];
  parts[0].split('\n').forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0] || /^#/.test(p[0])) return;
    schema.push({ field: p[0], type: (p[1] || 'any').toLowerCase(), req: /haan|yes|true|1/.test(p[2] || 'haan') });
  });
  let data;
  try { data = JSON.parse(parts[1]); } catch (e) { return 'JSON galat hai: ' + e.message; }
  const L = ['Schema: ' + schema.length + ' field', ''];
  let bad = 0;
  const typeOf = x => x === null ? 'null' : Array.isArray(x) ? 'array' : typeof x;
  schema.forEach(s => {
    const has = Object.prototype.hasOwnProperty.call(data, s.field);
    if (!has) {
      if (s.req) { L.push('MISSING: ' + s.field + ' (' + s.type + ' chahiye tha)'); bad++; }
      else L.push('optional nahi mila: ' + s.field);
      return;
    }
    const t = typeOf(data[s.field]);
    if (s.type !== 'any' && s.type !== t && !(s.type === 'number' && t === 'number')) {
      L.push('TYPE GALAT: ' + s.field + ' - chahiye ' + s.type + ', mila ' + t);
      bad++;
    }
  });
  const extra = Object.keys(data).filter(k => !schema.some(s => s.field === k));
  if (extra.length) L.push('Schema me nahi hai: ' + extra.join(', '));
  L.push('');
  L.push(bad ? bad + ' dikkat mili - upar dekho.' : 'Sab required field maujood hain aur type sahi hai.');
  L.push('Yeh check aasan hai - model ka jawab isi se pehle chalao, phir aage bhejo.');
  return L.join('\n');
});
auto('log-timeline', 'Log ka waqt', 'Timestamp wale log lines do - kaunsa step slow hai aur kitna gap hai.', v => {
  const rows = [];
  lines(v).forEach(l => {
    const m = l.match(/(\d{1,2}:\d{2}:\d{2}(?:[.,]\d{1,3})?)/);
    if (!m) return;
    const t = m[1].replace(',', '.');
    const p = t.split(':');
    const sec = Number(p[0]) * 3600 + Number(p[1]) * 60 + Number(p[2]);
    rows.push({ t: t, sec: sec, text: l.replace(m[1], '').trim() });
  });
  if (rows.length < 2) return 'Kam se kam 2 lines chahiye jisme time ho, jaise:\n12:01:03 request start\n12:01:05 db query\n12:01:09 response sent';
  const L = ['Steps: ' + rows.length + ' | total: ' + (rows[rows.length - 1].sec - rows[0].sec).toFixed(2) + ' second', ''];
  const steps = [];
  for (let i = 1; i < rows.length; i++) {
    const gap = rows[i].sec - rows[i - 1].sec;
    steps.push({ gap: gap, from: rows[i - 1], to: rows[i] });
  }
  steps.sort((a, b) => b.gap - a.gap);
  L.push('Sabse slow 5 steps:');
  steps.slice(0, 5).forEach((s, i) => {
    L.push('  ' + (i + 1) + '. ' + s.gap.toFixed(2) + 's  ' + s.from.t + ' -> ' + s.to.t);
    L.push('     ' + (s.to.text || s.from.text || '').slice(0, 70));
  });
  const total = rows[rows.length - 1].sec - rows[0].sec;
  const top = steps[0].gap;
  if (total > 0) L.push('');
  if (total > 0) L.push('Sabse bada step poore waqt ka ' + Math.round(top / total * 100) + '% hai - wahin kaam karo, baaki chhodo.');
  if (top > 1) L.push('1 second se zyada ka step: ' + steps[0].to.text.slice(0, 50));
  const gaps = steps.filter(s => s.gap > 0.5).length;
  if (gaps > 3) L.push(gaps + ' jagah 0.5s se zyada ka gap hai - network ya DB call bar-bar ho raha ho sakta hai, ek saath (batch) karo.');
  L.push('');
  L.push('Tip: har step par ek log line daalo (start/end). Bina timestamp wale log se pata nahi chalta kahan waqt gaya.');
  return L.join('\n');
});
auto('db-index-pick', 'Index kaun sa', 'Query ke column do - index kis order me banana chahiye.', v => {
  const eq = [], range = [], order = [];
  let table = '', rows = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(table|jadwal)\s*\|?\s*(.+)$/i); if (m) { table = m[2].trim(); return; }
    m = l.match(/^(rows|ginti)\s*\|?\s*(\d+)/i); if (m) { rows = Number(m[2]); return; }
    m = l.match(/^(where|=|equal)\s*\|?\s*(.+)$/i); if (m) { eq.push(m[2].trim()); return; }
    m = l.match(/^(range|between|>|<)\s*\|?\s*(.+)$/i); if (m) { range.push(m[2].trim()); return; }
    m = l.match(/^(order|sort)\s*\|?\s*(.+)$/i); if (m) { order.push(m[2].trim()); return; }
  });
  if (!eq.length && !range.length && !order.length) return 'Aise likho:\ntable | orders\nrows | 50000\nwhere | user_id\nwhere | status\norder | created_at';
  const cols = eq.concat(range, order);
  const L = [(table ? 'Table ' + table : 'Table') + (rows ? ' | ' + rows + ' rows' : '') + ' | index: (' + cols.join(', ') + ')', ''];
  L.push('SQL: CREATE INDEX idx_' + (table || 'table') + '_' + cols.join('_').replace(/[^a-z0-9_]/gi, '') + ' ON ' + (table || 'table') + ' (' + cols.join(', ') + ');');
  L.push('');
  L.push('Order kyun aisa:');
  L.push('  1. Barabar wale (=) column pehle - ' + (eq.length ? eq.join(', ') : 'koi nahi'));
  L.push('  2. Phir range (>, BETWEEN) wala - ' + (range.length ? range.join(', ') : 'koi nahi'));
  L.push('  3. Aakhir me ORDER BY - ' + (order.length ? order.join(', ') : 'koi nahi'));
  L.push('');
  L.push('Dhyan:');
  L.push('  - Index sirf pehle column se bhi kaam karta hai - (a,b) ka index "b" akele dhoondhne me nahi chalega.');
  L.push('  - Har index insert/update slow karta hai aur jagah leta hai. Ek table par 3-4 se zyada nahi.');
  L.push('  - Chhote table par index ka fayda nahi - 1000 rows se neeche seedha scan theek hai.');
  L.push('  - Bahut kam alag value wale column (jaise haan/nahi) ka index akela bekaar hai.');
  if (rows && rows < 1000) L.push('  - Tumhare table me sirf ' + rows + ' rows hain - index ki zaroorat abhi nahi.');
  L.push('  - Banane ke baad EXPLAIN ANALYZE se check karo ki Index Scan aa raha hai.');
  return L.join('\n');
});
auto('error-budget', 'Kitni downtime chalti hai', 'Uptime target do - mahine me kitna waqt down chalega, hisaab se.', v => {
  let target = 99.9, window = 'month';
  lines(v).forEach(l => {
    let m = l.match(/^(target|uptime|sla)\s*\|?\s*([\d.]+)/i); if (m) { target = Number(m[2]); return; }
    m = l.match(/^(window|period|samay)\s*\|?\s*(day|din|week|hafta|month|mahina|year|saal)/i); if (m) { window = m[2].toLowerCase(); return; }
  });
  const mins = /day|din/.test(window) ? 1440 : /week|hafta/.test(window) ? 10080 : /year|saal/.test(window) ? 525600 : 43200;
  const wname = /day|din/.test(window) ? 'din' : /week|hafta/.test(window) ? 'hafte' : /year|saal/.test(window) ? 'saal' : 'mahine';
  if (!(target > 0 && target < 100)) return 'Target 99.9 jaisa likho: target | 99.9';
  const allowed = mins * (100 - target) / 100;
  const L = ['Target ' + target + '% uptime | ek ' + wname + ' = ' + mins + ' minute', ''];
  const fmt = m => m >= 60 ? (m / 60).toFixed(1) + ' ghante' : m.toFixed(1) + ' minute';
  L.push('Ek ' + wname + ' me down ho sakta hai: ' + fmt(allowed));
  L.push('Ek hafte me: ' + fmt(allowed / 4.3));
  L.push('Ek din me: ' + fmt(allowed / 30));
  L.push('');
  L.push('Iska matlab:');
  if (allowed < 5) L.push('  - ' + fmt(allowed) + ' bahut kam hai - ek chhoti galti se saal ka budget khatam. Do jagah backup rakho aur alert laga do.');
  else if (allowed < 60) L.push('  - Thoda waqt hai, par bina monitoring pata bhi nahi chalega. Uptime check (5 minute interval) lagao.');
  else L.push('  - Kaafi jagah hai - hafte me ek baar backup aur restore test karo.');
  L.push('');
  L.push('Aam target:');
  L.push('  - 99%    = ' + fmt(43200 * 0.01) + ' / mahina (shauk ka project)');
  L.push('  - 99.9%  = ' + fmt(43200 * 0.001) + ' / mahina (normal site)');
  L.push('  - 99.99% = ' + fmt(43200 * 0.0001) + ' / mahina (paisa wala system, mehnga)');
  L.push('');
  L.push('Static site (GitHub Pages) ka uptime sabse aasan - server hi nahi hota, girne ka khatra kam. Isliye pehle static banao.');
  return L.join('\n');
});
