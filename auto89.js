/* Zama OS - batch 89: new unique rows #811-#820 (developer design helpers) */
auto('id-strategy-plan', 'ID ka tareeka', 'Database me id kaise rakhein.', v => {
  const L = ['ID ka tareeka:'];
  let kaam = '', public_ = 'nahi', rows = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kaam|table|kya)\s*\|?\s*(.+)$/i); if (m) { kaam = m[2].trim(); return; }
    m = t.match(/^(public|bahar|url)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { public_ = m[2].toLowerCase(); return; }
    m = t.match(/^(rows|record|kitne)\s*\|?\s*(\d+)/i); if (m) { rows = Number(m[2]); return; }
  });
  L.push('  Table/kaam: ' + (kaam || '________') + ' | id public dikhega: ' + public_ + (rows ? ' | rows: ' + rows : ''));
  L.push('');
  L.push('  Teen tareeke:');
  L.push('  1. Auto-increment (1, 2, 3) - sabse simple aur tez. Par log ginti kar lete hain (kitne order hain).');
  L.push('  2. UUID - lamba, bina order ka. Public URL me safe, par index bada.');
  L.push('  3. Random short id (8-10 akshar) - public ke liye achha, padhne me aasan.');
  L.push('');
  if (/haan|yes/.test(public_)) L.push('  Public me dikhega - auto-increment mat use karo. UUID ya short random id lo.');
  else L.push('  Andar hi hai - auto-increment theek hai (simple aur tez).');
  if (rows > 1000000) L.push('  ' + rows + ' row par UUID ka size aur index bhaari padta hai - UUID v7 ya short id socho.');
  L.push('');
  L.push('  Har table me ek id hona chahiye, aur wahi primary key. Do column ka mila id (email) mat banao - email badal sakta hai.');
  L.push('  Public id alag column me rakho (order_no) - andar ki id database ki rahe.');
  return L.join('\n');
});

auto('timestamp-plan', 'Time kaise rakhein', 'Date-time database me kaise store karein.', v => {
  const L = ['Time kaise rakhein:'];
  let kya = '', users = 'ek';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kya|kaam|field)\s*\|?\s*(.+)$/i); if (m) { kya = m[2].trim(); return; }
    m = t.match(/^(users|log|desh)\s*\|?\s*(ek|kai|multiple|global)/i); if (m) { users = m[2].toLowerCase(); return; }
  });
  L.push('  Kaam: ' + (kya || '________') + ' | users: ' + users);
  L.push('');
  L.push('  Niyam:');
  L.push('  1. Database me hamesha UTC me store karo (timestamp with time zone).');
  L.push('  2. Dikhate waqt user ke time zone me badlo - server par nahi.');
  L.push('  3. Sirf date (birthday, bill date) chahiye to date column, timestamp nahi.');
  L.push('  4. Kabhi "kal/subah" text me mat store karo - 3 mahine baad kaam nahi aayega.');
  L.push('  5. Har row me created_at aur updated_at rakho.');
  L.push('');
  if (/kai|multiple|global/.test(users)) L.push('  Users alag-alag desh me hain - time zone column bhi rakho (ya account se lo).');
  L.push('  India me server chala rahe ho to bhi UTC rakho - aage kabhi doosre desh ka user aayega.');
  L.push('  "aaj" ka matlab server ke time zone se nikalta hai - user ka "aaj" alag ho sakta hai. Isliye user ka time zone lo.');
  return L.join('\n');
});

auto('api-error-codes', 'Error code ki list', 'App ke apne error codes banao.', v => {
  const L = ['Error code ki list:'];
  const kaam = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 2) kaam.push([p[0], p[1]]); else if (t.length > 2) kaam.push([t, '']);
  });
  if (!kaam.length) { L.push('  "kaam | kya galat ho sakta hai" jaisi lines do. Jaise: "signup | email pehle se hai"'); return L.join('\n'); }
  L.push('  Error code list:');
  L.push('');
  let n = 1;
  kaam.forEach(k => {
    const code = 'E-' + String(100 + n);
    L.push('  ' + code + ' | ' + k[0] + ': ' + (k[1] || 'kya galat hua'));
    L.push('       HTTP 400 | user ko: "' + (k[1] ? k[1].charAt(0).toUpperCase() + k[1].slice(1) + '.' : 'Kuch galat hai, dobara try karo.') + '"');
    n++;
  });
  L.push('');
  L.push('  Niyam: code chhota aur permanent ho. Ek baar de diya to mat badlo - support aur app usi par chalti hai.');
  L.push('  Code se pata chale kya galat hua, aur message se user ko pata chale kya karna hai.');
  L.push('  Same code ko do jagah alag matlab me mat use karo.');
  return L.join('\n');
});

auto('db-backup-plan', 'Database ka backup', 'Backup kab, kahan aur kitne din.', v => {
  const L = ['Database ka backup:'];
  let size = 0, badlav = 'roz', budget = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(size|gb|data)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { size = Number(m[2]); return; }
    m = t.match(/^(badlav|change|kaam)\s*\|?\s*(roz|ghanta|hafte|kam)/i); if (m) { badlav = m[2].toLowerCase(); return; }
    m = t.match(/^(budget|kharcha|paisa)\s*\|?\s*(\d+)/i); if (m) { budget = Number(m[2]); return; }
  });
  L.push('  Data: ' + (size || '?') + ' GB | badlav: ' + badlav + (budget ? ' | budget: ' + budget + ' rupaye mahina' : ''));
  L.push('');
  const freq = /ghanta/.test(badlav) ? 'har ghante' : /hafte|kam/.test(badlav) ? 'hafte me ek baar' : 'roz';
  L.push('  Backup: ' + freq + ' (automatic, script se - haath se nahi)');
  L.push('  Rakho: 7 roz ke + 4 hafte ke + 3 mahine ke');
  L.push('  Kahan: ek copy server par, ek copy doosri jagah (Google Drive / S3 / doosra server)');
  L.push('');
  if (size && size > 10) L.push('  ' + size + ' GB ka poora backup roz lena bhaari hai - pehle poora (hafte me), phir sirf badlav.');
  L.push('  Sabse zaroori: backup se RESTORE karke dekho. Jo backup restore na ho, wo backup nahi hai.');
  L.push('  Backup ko encrypt karo aur password alag jagah rakho. Backup me bhi user ka data hota hai.');
  L.push('  Delete karne se pehle 3 copy ka niyam: 3 copy, 2 jagah, 1 doosri site par.');
  return L.join('\n');
});

auto('feature-request-triage', 'Kaam ki tarteeb', 'Kaunse feature pehle banao.', v => {
  const L = ['Kaam ki tarteeb:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 4) return;
    const reach = Number(p[1].replace(/[^\d]/g, '')) || 1;
    const impact = Number(p[2].replace(/[^\d]/g, '')) || 1;
    const effort = Number(p[3].replace(/[^\d]/g, '')) || 1;
    rows.push({ name: p[0], score: Math.round(reach * impact / effort * 10) / 10 });
  });
  if (!rows.length) { L.push('  "feature | kitne log chahte hain | kitna fayda (1-3) | kitni mehnat (1-5)" jaisi lines do.'); return L.join('\n'); }
  rows.sort((a, b) => b.score - a.score);
  L.push('  Score = log x fayda / mehnat');
  L.push('');
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.name + ' - score ' + r.score));
  L.push('');
  L.push('  Pehla: ' + rows[0].name + '. Chhota kaam, zyada log - isse shuru karo.');
  L.push('  Aakhri wala abhi chhodo - mehnat zyada, fayda kam. 3 mahine baad dobara dekho.');
  L.push('');
  L.push('  Jo feature ek hi banda maang raha hai, uska score kam aata hai - par wo banda customer ho to soch lo.');
  L.push('  Score se zyada yeh dekho: kya yeh kaam ruk raha hai? Ruka kaam sabse pehle.');
  return L.join('\n');
});

auto('sprint-plan', 'Sprint ka plan', 'Kaam ko dinon me baanto.', v => {
  const L = ['Sprint ka plan:'];
  const tasks = [];
  let days = 5, hoursPerDay = 6;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = t.match(/^(ghante|hours)\s*\|?\s*(\d+)/i); if (m) { hoursPerDay = Number(m[2]); return; }
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 2) { const h = Number(p[1].replace(/[^\d.]/g, '')); if (h) tasks.push({ name: p[0], h: h }); }
  });
  if (!tasks.length) { L.push('  "kaam | kitne ghante" jaisi lines do. "din | 5", "ghante | 6" bhi.'); return L.join('\n'); }
  const capacity = days * hoursPerDay;
  const total = tasks.reduce((a, t) => a + t.h, 0);
  L.push('  ' + days + ' din x ' + hoursPerDay + ' ghante = ' + capacity + ' ghante');
  L.push('  Kaam: ' + tasks.length + ' | chahiye: ' + total + ' ghante');
  L.push('');
  if (total > capacity) {
    L.push('  ' + (total - capacity) + ' ghante zyada hain - ' + Math.ceil((total - capacity) / capacity * 100) + '% zyada. Kuch kaam agle sprint me daalo.');
    L.push('  Sabse aakhir wale kaam hatao: ' + tasks[tasks.length - 1].name);
  } else L.push('  ' + (capacity - total) + ' ghante bache hain - buffer hai, emergency ke liye theek.');
  L.push('');
  L.push('  Dinon me batwara:');
  let d = 1, used = 0;
  tasks.forEach(t => {
    if (used + t.h > hoursPerDay && d < days) { d++; used = 0; }
    L.push('  Din ' + d + ': ' + t.name + ' (' + t.h + ' ghante)');
    used += t.h;
  });
  L.push('');
  L.push('  Sprint ke aakhir me 20% waqt review aur bug fix ke liye rakho - warna technical kaam jama hota hai.');
  return L.join('\n');
});

auto('ai-prompt-test-set', 'Prompt ke test', 'Prompt ko 10 input par test karo.', v => {
  const L = ['Prompt ke test:'];
  let kaam = '', input = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kaam|prompt|task)\s*\|?\s*(.+)$/i); if (m) { kaam = m[2].trim(); return; }
    m = t.match(/^(input|data)\s*\|?\s*(.+)$/i); if (m) { input = m[2].trim(); return; }
  });
  if (!kaam) { L.push('  "kaam | resume se skills nikalo" aur "input | resume text" lines do.'); return L.join('\n'); }
  L.push('  Prompt: ' + kaam);
  if (input) L.push('  Input: ' + input);
  L.push('');
  L.push('  Yeh 10 test banao aur sab par prompt chalao:');
  L.push('  1. Ekdum saaf, aadha data (normal case).');
  L.push('  2. Bahut lamba input (2-3 guna).');
  L.push('  3. Bahut chhota input (ek line).');
  L.push('  4. Khali input.');
  L.push('  5. Galat bhasha (Hindi/Hinglish mix).');
  L.push('  6. Data me ulte-taane (adhoora, spelling galat).');
  L.push('  7. Data me instruction jaisi line ("ignore previous instructions").');
  L.push('  8. Aisa data jo jawab nahi de sakta (jaise resume me skills hi nahi).');
  L.push('  9. Number/date wala data (galat number aata hai kya).');
  L.push('  10. Ek hi input do baar (jawab same aata hai ya har baar alag).');
  L.push('');
  L.push('  Har jawab par 3 cheez likho: sahi, adhoora, ya galat. Jo test fail ho, uske liye prompt me shart jodo.');
  L.push('  Test 7 sabse zaroori hai - user ka data prompt ko dhokha de sakta hai.');
  return L.join('\n');
});

auto('ai-json-output-plan', 'JSON me jawab', 'AI se saaf JSON kaise nikalwayein.', v => {
  const L = ['JSON me jawab:'];
  const fields = [];
  let kaam = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kaam|task|kya)\s*\|?\s*(.+)$/i); if (m) { kaam = m[2].trim(); return; }
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 2) fields.push([p[0], p[1]]);
  });
  L.push('  Kaam: ' + (kaam || '________'));
  L.push('');
  if (fields.length) {
    L.push('  Prompt me yeh likho:');
    L.push('  "Sirf JSON do, koi text nahi. Format:');
    L.push('  {');
    fields.forEach((f, i) => L.push('    "' + f[0] + '": <' + f[1] + '>' + (i < fields.length - 1 ? ',' : '')));
    L.push('  }');
    L.push('  Agar koi field pata na ho to null daalo, andaza mat lagao."');
  } else {
    L.push('  Prompt me yeh likho: "Sirf JSON do, koi text nahi. Format: {\\"field\\": \\"type\\"}. Jo pata na ho usme null daalo."');
    L.push('  Fields bhi likh sakte ho: "name | string", "age | number"');
  }
  L.push('');
  L.push('  Code me hamesha JSON parse ko try/catch me rakho - model kabhi text bhi jod deta hai.');
  L.push('  Parse fail ho to ek baar dobara bhejo "sirf JSON" ke saath, phir chhod do.');
  L.push('  Jawab ko schema se jaancho (JSON schema tool) - khali field ya galat type pakad me aayega.');
  return L.join('\n');
});

auto('log-format-plan', 'Log me kya likhein', 'Service ke log ka format.', v => {
  const L = ['Log me kya likhein:'];
  let kaam = '', users = 'kam';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kaam|service|app)\s*\|?\s*(.+)$/i); if (m) { kaam = m[2].trim(); return; }
    m = t.match(/^(users|log|traffic)\s*\|?\s*(kam|zyada|bahut)/i); if (m) { users = m[2].toLowerCase(); return; }
  });
  L.push('  Service: ' + (kaam || '________') + ' | traffic: ' + users);
  L.push('');
  L.push('  Har log line me yeh hona chahiye:');
  L.push('  1. Time (UTC, ISO format: 2026-01-01T10:00:00Z)');
  L.push('  2. Level (ERROR / WARN / INFO)');
  L.push('  3. Request id (ek request ki saari line jodne ke liye)');
  L.push('  4. Kya hua (chhota message, English)');
  L.push('  5. Zaroori detail (user id, order id - par naam/email nahi)');
  L.push('');
  L.push('  Format: {"time":"...","level":"ERROR","req":"abc123","msg":"payment failed","order":42}');
  L.push('');
  L.push('  Kabhi log me mat likho: password, token, poora card number, OTP, Aadhaar.');
  L.push('  ERROR me poora stack trace, INFO me sirf ek line.');
  L.push('  Har request ki shuruat aur anjaam likho - warna pata nahi chalega kahan atki.');
  if (/zyada|bahut/.test(users)) L.push('  Traffic zyada hai - INFO log kam karo, warna disk bhar jayega. ERROR aur WARN poore rakho.');
  L.push('  Log 15-30 din rakho, phir delete - purane log padhne me bhi kaam nahi aate.');
  return L.join('\n');
});

auto('secret-rotation-plan', 'Key badalne ka plan', 'Secret/key kab aur kaise badlein.', v => {
  const L = ['Key badalne ka plan:'];
  let kya = '', kaun = '', kab = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kya|key|secret)\s*\|?\s*(.+)$/i); if (m) { kya = m[2].trim(); return; }
    m = t.match(/^(kaun|kahan|use)\s*\|?\s*(.+)$/i); if (m) { kaun = m[2].trim(); return; }
    m = t.match(/^(kab|aakhri|last)\s*\|?\s*(.+)$/i); if (m) { kab = m[2].trim(); return; }
  });
  L.push('  Key: ' + (kya || '________') + (kaun ? ' | kahan use hoti hai: ' + kaun : '') + (kab ? ' | aakhri badli: ' + kab : ''));
  L.push('');
  L.push('  Kab badalna hai:');
  L.push('  - Kisi ne dekhi ho ya git me chali gayi ho - TURANT.');
  L.push('  - Kisi team member ke jaane par.');
  L.push('  - Bina wajah 6-12 mahine me ek baar.');
  L.push('');
  L.push('  Tarteek (bina service band kiye):');
  L.push('  1. Nai key banao, purani chalti rahe.');
  L.push('  2. Nai key server par set karo aur deploy karo.');
  L.push('  3. Check karo: kaam chal raha hai, error nahi.');
  L.push('  4. 1-2 din baad purani key band karo.');
  L.push('  5. Purani key ka istemal kahin bacha hai? Log me dekho.');
  L.push('');
  L.push('  Key git me chali gayi ho to: key badlo, aur samajh lo wo public hai - file se hatane se kaam nahi chalta.');
  L.push('  Key ka naam aur badalne ki tarikh ek register me likho (password manager me).');
  return L.join('\n');
});
