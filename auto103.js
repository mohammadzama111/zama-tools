/* Zama OS - batch 103: new unique rows #951-#960 (developer ka kaam) */
auto('sql-null-check', 'NULL ka jaal', 'Query ya condition do - NULL se aane wali galtiyan pakdo.', v => {
  const src = String(v).trim();
  if (!src) return 'Query ya condition paste karo, jaise: WHERE status != "paid"  ya  SELECT COUNT(col) FROM t';
  const L = ['NULL check:', ''];
  const warns = [];
  if (/!=\s*NULL|<> NULL|=\s*NULL/i.test(src)) warns.push('= NULL ya != NULL kabhi kaam nahi karta. IS NULL / IS NOT NULL likho.');
  if (/NOT IN\s*\(/i.test(src)) warns.push('NOT IN ke andar NULL ho to poori list khaali aa jati hai. NOT EXISTS ya "IS NOT NULL" jodo.');
  if (/COUNT\s*\(\s*[a-z_]+\s*\)/i.test(src)) warns.push('COUNT(col) NULL nahi ginta - poore row chahiye to COUNT(*) likho.');
  if (/[<>]=?\s*'?\d/.test(src) && !/IS NOT NULL|COALESCE|IFNULL|NVL/i.test(src)) warns.push('Number ki tulna me NULL row chhoot jati hai (NULL kisi se bhi bara-chhota nahi hota).');
  if (/CONCAT|\|\|/.test(src) && !/COALESCE|IFNULL|NVL/i.test(src)) warns.push('NULL ke saath string jodne par poora result NULL ho jata hai. COALESCE(col, \'\') use karo.');
  if (/SUM\s*\(/i.test(src) && !/COALESCE|IFNULL/i.test(src)) warns.push('SUM khaali set par NULL deta hai (0 nahi). COALESCE(SUM(x), 0) likho.');
  if (/ORDER BY/i.test(src) && !/NULLS (FIRST|LAST)/i.test(src)) warns.push('ORDER BY me NULL kahan aayege, yeh database par depend karta hai. NULLS LAST likho.');
  if (/UNIQUE|PRIMARY KEY/i.test(src) === false && /insert/i.test(src) === false) { }
  if (warns.length) { L.push('Dikkat:'); warns.forEach(w => L.push('  - ' + w)); }
  else L.push('NULL se judi koi saaf galti nahi dikhi.');
  L.push('');
  L.push('Yaad rakho: NULL ka matlab "pata nahi" hai, khaali nahi.');
  L.push('  - NULL = NULL galat hai; NULL IS NULL sahi.');
  L.push('  - column ko NOT NULL rakho jahan value zaroori hai, aur DEFAULT do.');
  L.push('  - Text me khaali string (\'\') aur NULL do alag cheezein hain - ek chuno aur poore project me wahi rakho.');
  return L.join('\n');
});
auto('git-tag-release', 'Release ka tag', 'Release nikaal rahe ho - tag ka tareeka aur steps.', v => {
  let version = '', notes = '';
  lines(v).forEach(l => {
    let m = l.match(/^(version|v)\s*\|?\s*(\S+)/i); if (m) { version = m[2].trim(); return; }
    m = m || l.match(/^(notes|kya|kaam)\s*\|?\s*(.+)$/i); if (m) { notes = m[2].trim(); return; }
  });
  const v1 = version || '1.2.0';
  const L = ['Release ' + v1, ''];
  L.push('Number ka matlab (semver):');
  L.push('  - 1.2.3 -> 1.2.4 : bug fix (kuch toota nahi)');
  L.push('  - 1.2.3 -> 1.3.0 : naya feature (purana kaam karta rahega)');
  L.push('  - 1.2.3 -> 2.0.0 : tootne wala badlav (purana client tootega)');
  L.push('');
  L.push('Steps:');
  L.push('  1. main branch par sab merge ho, test pass ho.');
  L.push('  2. package.json / version file me version badlo, commit karo.');
  L.push('  3. Tag banao: git tag -a v' + v1 + ' -m "v' + v1 + (notes ? ': ' + notes.replace(/"/g, '') : '') + '"');
  L.push('  4. Push: git push origin v' + v1 + '   (tag alag se push hota hai, git push se nahi jata)');
  L.push('  5. Release notes likho: kya naya, kya theek hua, kya tootega.');
  L.push('');
  L.push('Release notes ka format (yahi kaam aata hai):');
  L.push('  ## Naya');
  L.push('  - ' + (notes || '...'));
  L.push('  ## Theek hua');
  L.push('  - ...');
  L.push('  ## Dhyan (tootne wala badlav)');
  L.push('  - ...');
  L.push('');
  L.push('Galti ho jaye to:');
  L.push('  - Tag galat jagah lag gaya: git tag -d v' + v1 + ' aur git push origin :refs/tags/v' + v1 + ' (delete), phir dobara lagao.');
  L.push('  - Tag push ho gaya aur log use kar rahe hain to usse badlo mat - naya version (v' + v1.replace(/(\d+)$/, x => String(Number(x) + 1)) + ') nikaalo.');
  return L.join('\n');
});
auto('db-transaction-plan', 'Transaction chahiye', 'Kaam ke steps do - kaunse ek saath (transaction) hone chahiye.', v => {
  const steps = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p[0]) steps.push({ what: p[0], kind: (p[1] || '').toLowerCase() });
  });
  if (!steps.length) return 'Aise likho:\norder row banao | write\npayment record karo | write\nstock ghatao | write\nemail bhejo | external';
  const L = ['Steps: ' + steps.length, ''];
  const writes = steps.filter(s => /write|insert|update|delete|db/.test(s.kind) || /banao|karo|ghatao|update|save|delete/i.test(s.what));
  const external = steps.filter(s => /external|api|email|sms|mail|bhejo|call/.test(s.kind + ' ' + s.what));
  L.push('Ek transaction me daalo (' + writes.length + '):');
  writes.forEach(s => L.push('  - ' + s.what));
  if (external.length) {
    L.push('');
    L.push('Transaction ke BAHAR rakho (' + external.length + '):');
    external.forEach(s => L.push('  - ' + s.what));
    L.push('  Wajah: email/SMS/API fail ho jaye to DB wapas (rollback) nahi hona chahiye.');
  }
  L.push('');
  L.push('Tareeka:');
  L.push('  1. BEGIN;');
  L.push('  2. Saare write ek saath.');
  L.push('  3. Sab theek -> COMMIT; koi galti -> ROLLBACK;');
  L.push('  4. Commit ke baad email/SMS bhejo (queue me daalo, seedha nahi).');
  L.push('  5. Jo bahar ka kaam hai uske liye "outbox" table: pehle DB me likho ki bhejna hai, phir bhejo - crash ho jaye to dobara bhej sakte ho.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Transaction ke andar network call mat karo - connection pakda rehta hai aur doosre atak jate hain.');
  L.push('  - Transaction chhota rakho (milliseconds, seconds nahi).');
  L.push('  - Paisa, stock aur order - teeno ek transaction me, warna ek ho kar doosra na ho.');
  L.push('  - Deadlock se bachne ke liye hamesha ek hi order me table update karo (jaise pehle orders, phir stock).');
  return L.join('\n');
});
auto('soft-delete-plan', 'Delete ka tareeka', 'Cheez delete kar rahe ho - seedha delete ya deleted_at wala soft delete.', v => {
  const items = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p[0]) items.push({ what: p[0], why: p[1] || '' });
  });
  if (!items.length) return 'Aise likho:\nuser account | kabhi wapas chahiye ho sakta hai\norder | hisaab ke liye rehna chahiye\notp code | ek baar use ho gaya';
  const L = ['Delete plan:', ''];
  const soft = [], hard = [];
  items.forEach(i => {
    if (/hisaab|record|wapas|undo|galti|report|audit|paisa|order/i.test(i.what + ' ' + i.why)) soft.push(i);
    else hard.push(i);
  });
  if (soft.length) { L.push('SOFT delete (deleted_at column):'); soft.forEach(i => L.push('  - ' + i.what)); L.push(''); }
  if (hard.length) { L.push('SEEDHA delete (hard):'); hard.forEach(i => L.push('  - ' + i.what)); L.push(''); }
  L.push('Soft delete kaise:');
  L.push('  - Table me deleted_at (timestamptz) column, NULL = zinda.');
  L.push('  - Har query me WHERE deleted_at IS NULL (bhoolna sabse aam bug hai).');
  L.push('  - Unique index banao sirf zinda row par: CREATE UNIQUE INDEX ... WHERE deleted_at IS NULL.');
  L.push('  - 30 din baad asli delete karne wala job rakho (data bhaari na ho).');
  L.push('');
  L.push('Hard delete se pehle:');
  L.push('  - Foreign key: doosri table ki row atak jayegi - ON DELETE CASCADE ya SET NULL soch kar chuno.');
  L.push('  - Backup lo ya export kar lo.');
  L.push('  - User ko batao ki kya delete hoga (confirmation me saaf likho).');
  L.push('');
  L.push('Sabse aam galti: delete ki jagah status badal dena aur purani query me status filter na lagana - data dikhta rehta hai. Ek jagah "zinda row" ka rule likho aur wahi har jagah use karo.');
  return L.join('\n');
});
auto('upload-file-check', 'Upload check', 'File upload kar rahe ho - server par kya check karna zaroori hai.', v => {
  let kind = '', size = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(kism|type|file)\s*\|?\s*(.+)$/i); if (m) { kind = m[2].trim(); return; }
    m = m || l.match(/^(size|mb|limit)\s*\|?\s*(\d+)/i); if (m) { size = Number(m[2]); return; }
  });
  const L = ['Upload check' + (kind ? ' - ' + kind : '') + (size ? ' | limit ' + size + ' MB' : ''), ''];
  L.push('Server par (client par bharosa nahi):');
  L.push('  1. Size: limit se bada file reject karo (aur request body limit bhi set karo).');
  L.push('  2. Type: sirf allow list (image/jpeg, image/png, application/pdf). File ka naam nahi, content ka signature (magic bytes) dekho.');
  L.push('  3. Naam: user ka diya naam seedha use na karo. Naya random naam (uuid) do aur extension khud lagao.');
  L.push('  4. Path: ../ wale path hata do - warna user server ki doosri file padh sakta hai.');
  L.push('  5. Virus/script: image ke andar script chhupi ho sakti hai - server par image dobara process (resize) karo, tab script mar jati hai.');
  L.push('  6. Storage: uploads ko code ke folder me na rakho - alag bucket/folder, aur usme direct execute band.');
  L.push('  7. Permission: file dekhne ke liye login aur haq check karo - URL anuman se na khule.');
  L.push('');
  L.push('Achha tareeka:');
  L.push('  - Client se seedha storage par upload (signed URL), server sirf URL aur metadata save kare.');
  L.push('  - Bade file ke liye chunk upload, aur progress dikhao.');
  L.push('  - Image ka thumbnail banao - bhaari original list me na dikhao.');
  L.push('  - Purani file delete karne ka rule rakho (storage bharta hai).');
  L.push('');
  L.push('Test: .exe ko .jpg naam de kar upload karo (reject hona chahiye), 100 MB file bhejo, aur naam me ../.. daal kar dekho.');
  return L.join('\n');
});
auto('json-big-numbers', 'Bade number ka bug', 'JSON aur JavaScript me number ki galti - ID aur paisa bachao.', v => {
  const src = String(v).trim();
  const L = ['Bade number / paisa check:', ''];
  const nums = (src.match(/\d{15,}/g) || []);
  if (nums.length) { L.push('Bade number mile: ' + nums.slice(0, 5).join(', ')); L.push(''); }
  L.push('JavaScript ki hadd:');
  L.push('  - Number 9,007,199,254,740,991 (2^53) tak sahi hai. Isse bada number galat ho jata hai.');
  L.push('  - 1234567890123456789 -> JS me 1234567890123456800 ban jata hai. ID kharab ho jati hai.');
  L.push('  - Isliye bade ID (database bigint, Twitter jaisa ID) ko STRING me bhejo.');
  L.push('');
  L.push('Paisa:');
  L.push('  - 0.1 + 0.2 = 0.30000000000000004. Paisa float me kabhi na rakho.');
  L.push('  - DB me numeric(12,2) ya paise me integer (100 = 1 rupaye).');
  L.push('  - JSON me paisa string ya integer me bhejo, float me nahi.');
  L.push('');
  L.push('Aur yeh:');
  L.push('  - Date/timestamp ko number me bhejna theek hai (ms 13 digit, safe hai).');
  L.push('  - JSON.parse bade number ko galat karta hai - response me ID string ho to schema me bhi string likho.');
  L.push('  - Rounding: 2.5 aur 3.5 dono round() se 3 hote hain JS me - paise ke liye Math.round se pehle 100 se guna karo.');
  L.push('');
  L.push('Sabse aasan niyam: ID aur paisa string me, ginti (count) number me.');
  return L.join('\n');
});
auto('string-escape-guide', 'Escape karo', 'Text kahan-kahan phatta hai - HTML, JSON, SQL, URL ka escape.', v => {
  const src = String(v).trim();
  const L = ['Escape guide' + (src ? ' - misal: ' + src.slice(0, 40) : '') + ':', ''];
  L.push('HTML (page par dikhana):');
  L.push('  & -> &amp;   < -> &lt;   > -> &gt;   " -> &quot;   \' -> &#39;');
  L.push('  Framework (React) khud karta hai - dangerouslySetInnerHTML mat use karo.');
  L.push('');
  L.push('JSON (string ke andar):');
  L.push('  " -> \\"   \\ -> \\\\   nayi line -> \\n   tab -> \\t');
  L.push('  JSON.stringify() use karo, haath se string na jodo.');
  L.push('');
  L.push('SQL:');
  L.push('  \' -> \'\' (do single quote). Sabse achha: placeholder (?) ya $1 use karo, string jodo hi na.');
  L.push('');
  L.push('URL (query parameter):');
  L.push('  space -> %20, & -> %26, ? -> %3F, = -> %3D, # -> %23');
  L.push('  encodeURIComponent() use karo (poore URL par encodeURI).');
  L.push('');
  L.push('Shell (command me value):');
  L.push('  Value ko "double quotes" me rakho, aur user ka diya text command me na daalo - argument list se bhejo.');
  L.push('');
  L.push('Sabse aam galti:');
  L.push('  - Ek jagah ke liye escape doosri jagah lagana (HTML escape SQL me, ya URL encode JSON me).');
  L.push('  - Do baar escape karna - phir page par &amp;amp; dikhta hai.');
  L.push('  - Escape ke bharose SQL chalana - placeholder hi sahi tareeka hai.');
  L.push('Niyam: jis jagah text ja raha hai, usi jagah ka escape lagao, aur jitni baar aage bhejo utni baar.');
  return L.join('\n');
});
auto('http-method-choice', 'GET ya POST', 'Kaam batao - kaunsa HTTP method sahi hai aur kyun.', v => {
  const items = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p[0]) items.push({ what: p[0], effect: (p[1] || '').toLowerCase() });
  });
  if (!items.length) items.push({ what: 'list dikhana', effect: 'read' }, { what: 'naya item banana', effect: 'create' }, { what: 'item poora badalna', effect: 'update' }, { what: 'ek field badalna', effect: 'patch' }, { what: 'item hatana', effect: 'delete' });
  const L = ['Method chuno:', ''];
  items.forEach(i => {
    const w = i.what.toLowerCase() + ' ' + i.effect;
    let m = 'GET', why = 'sirf padhna, kuch badalna nahi';
    if (/banao|create|naya|add|jodo/.test(w)) { m = 'POST'; why = 'naya banao - har baar naya item'; }
    else if (/poora|replace|update|badlo/.test(w)) { m = 'PUT'; why = 'poora item replace - wahi data dobara bhejo to wahi result'; }
    else if (/ek field|thoda|patch|partial/.test(w)) { m = 'PATCH'; why = 'sirf kuch field badalna'; }
    else if (/hatao|delete|mita|remove/.test(w)) { m = 'DELETE'; why = 'item hatana'; }
    L.push('  ' + i.what + ' -> ' + m + '  (' + why + ')');
  });
  L.push('');
  L.push('Rule:');
  L.push('  - GET me kabhi data na badlo (browser, crawler aur prefetch GET chala dete hain).');
  L.push('  - GET me body nahi - sab kuch URL me.');
  L.push('  - POST/PUT/DELETE par CSRF se bacho (token ya SameSite cookie).');
  L.push('  - Search/filter wala complex query bhi GET rakho, par URL ki lambai ka dhyaan (bahut lambi ho to POST).');
  L.push('  - PUT/PATCH/DELETE ko idempotent rakho: wahi request dobara aaye to wahi result, error nahi.');
  return L.join('\n');
});
auto('log-pii-check', 'Log me private data', 'Log line ya code paste karo - kya private cheez log ho rahi hai.', v => {
  const t = String(v);
  if (!t.trim()) return 'Log line ya code paste karo.';
  const hits = [];
  const pats = [
    [/\b[\w.+-]+@[\w-]+\.[\w.]{2,}\b/g, 'email'],
    [/\b(?:\+91[-\s]?)?[6-9]\d{9}\b/g, 'phone number'],
    [/\b(?:\d[ -]?){13,19}\b/g, 'card jaisa number'],
    [/password\s*[=:]\s*\S+/ig, 'password'],
    [/token\s*[=:]\s*\S+/ig, 'token'],
    [/authorization:\s*\S+/ig, 'authorization header'],
    [/\beyJ[\w-]{10,}\./g, 'JWT'],
    [/\b\d{12}\b/g, 'Aadhaar jaisa number'],
    [/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, 'IP address']
  ];
  pats.forEach(p => { const m = t.match(p[0]); if (m) hits.push(p[1] + ' (' + m.length + ' baar)'); });
  const L = ['Log PII check:', ''];
  if (hits.length) { L.push('Private data mila:'); hits.forEach(h => L.push('  - ' + h)); }
  else L.push('Koi saaf private data nahi mila.');
  L.push('');
  L.push('Kya karo:');
  L.push('  - Email/phone ko mask karo: m***@example.com, 98******10.');
  L.push('  - Password, token, card number aur Aadhaar kabhi log me nahi - poora hi hata do.');
  L.push('  - IP address bhi kai jagah personal data mana jata hai - mask ya hash karo.');
  L.push('  - User id (number) log karna theek hai, user ka poora record nahi.');
  L.push('  - Error log me request body na likho - usme bhi private data hota hai.');
  L.push('');
  L.push('Yaad rakho: log ek jagah jama hota hai, copy hota hai aur mahino tak padta hai. Ek baar galat cheez log hui to wapas nahi jati.');
  return L.join('\n');
});
auto('test-data-anonymize', 'Asli data hatao', 'Data me asli email aur phone hain - test ke liye badal do.', v => {
  const t = String(v);
  if (!t.trim()) return 'CSV ya list paste karo jisme email/phone ho.';
  let e = 0, p = 0, a = 0;
  const out = t
    .replace(/\b([\w.+-]+)@([\w-]+\.[\w.]{2,})\b/g, (m, u, d) => { e++; return 'user' + e + '@example.com'; })
    .replace(/\b(?:\+91[-\s]?)?([6-9])\d{9}\b/g, () => { p++; return '9' + String(700000000 + p * 1111); })
    .replace(/\b\d{12}\b/g, () => { a++; return '0000 0000 ' + String(1000 + a); });
  const L = ['Badla gaya data:', '', out, '', 'Email badle: ' + e + ' | phone badle: ' + p + ' | Aadhaar jaise number: ' + a];
  L.push('');
  L.push('Dhyan:');
  L.push('  - Naam aur pata bhi badlo - sirf email-phone badalna kaafi nahi hota.');
  L.push('  - Nakli email example.com par rakho (asli domain par mail na jaye).');
  L.push('  - Asli data ki copy apne laptop/phone me na rakho - kaam ke baad delete karo.');
  L.push('  - Screenshot me bhi asli data dikh jata hai - test screenshot me nakli data use karo.');
  L.push('Yeh tool pattern se badalta hai, 100% pakka nahi - ek baar aankh se dekh lo ki koi asli number bacha nahi.');
  return L.join('\n');
});
