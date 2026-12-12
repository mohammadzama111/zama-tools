/* Zama OS - batch 81: new unique rows #731-#740 (developer kaam: git, API, retry, AI output) */
auto('git-rebase-steps', 'Rebase me conflict', 'Rebase atka to kya karna hai.', v => {
  const L = ['Rebase me conflict:'];
  let branch = '', base = 'main', files = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(branch|meri)\s*\|?\s*(.+)$/i); if (m) { branch = m[2].trim(); return; }
    m = t.match(/^(base|upar|main)\s*\|?\s*(.+)$/i); if (m) { base = m[2].trim(); return; }
    m = t.match(/^(file|files)\s*\|?\s*(.+)$/i); if (m) { files = m[2].trim(); return; }
  });
  L.push('  Branch: ' + (branch || 'feature/x') + ' | base: ' + base + (files ? ' | conflict files: ' + files : ''));
  L.push('');
  L.push('  Tarteeb:');
  L.push('  1. git status - kaunsi file me conflict hai, dekho.');
  L.push('  2. File kholo, <<<<<<< ======= >>>>>>> ke beech se sahi code rakho, nishan hatao.');
  L.push('  3. git add <file> - jitni file theek ki, sab add karo.');
  L.push('  4. git rebase --continue');
  L.push('  5. Phir se conflict aaye to wahi dohrao.');
  L.push('');
  L.push('  Ghabra ke git rebase --abort kar do to sab wapas pehle jaisa ho jata hai - kuch nahi bigadta.');
  L.push('  Kabhi bhi force push se pehle ek baar soch lo - jo push ho gaya wo doosron ka kaam mitata hai.');
  L.push('  Rebase se pehle branch ka backup: git branch backup-' + (branch || 'x'));
  L.push('');
  L.push('  Conflict ka matlab yeh nahi ki aap galat ho - dono taraf ka badlav dekh ke faisla karo, kisi ka code chup-chaap mat hatao.');
  return L.join('\n');
});

auto('branch-cleanup-list', 'Purani branch hatao', 'Kaunsi branches delete karni hain.', v => {
  const L = ['Purani branch hatao:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const days = Number((p[1] || '').replace(/[^\d]/g, ''));
    rows.push({ name: p[0], days: days || 0, merged: /haan|yes|merged/i.test(p[2] || '') });
  });
  if (!rows.length) { L.push('  "branch-name | kitne din purani | merged (haan/nahi)" jaisi lines do.'); return L.join('\n'); }
  const del = rows.filter(r => r.merged && r.days >= 7);
  const keep = rows.filter(r => !r.merged || r.days < 7);
  L.push('  Kul branches: ' + rows.length + ' | delete karne layak: ' + del.length);
  L.push('');
  if (del.length) {
    L.push('  Delete (merged aur 7 din se purani):');
    del.forEach(r => L.push('  git branch -d ' + r.name));
    L.push('');
    L.push('  Remote se: git push origin --delete ' + del[0].name + ' (baaki bhi isi tarah)');
  }
  if (keep.length) {
    L.push('  Rakho (' + keep.length + '):');
    keep.forEach(r => L.push('  ' + r.name + ' - ' + (r.merged ? 'merged par nayi' : 'merge nahi hui') + ', ' + r.days + ' din'));
  }
  L.push('');
  L.push('  -d safe hai (merged hi delete karta hai). -D zabardasti karta hai - bina check kiye mat chalao.');
  L.push('  Merge hone se pehle delete kar doge to kaam kho jayega. git log --oneline branch-name se pehle dekh lo.');
  return L.join('\n');
});

auto('commit-message-write', 'Commit message likho', 'Kya badla - seedha commit message.', v => {
  const L = ['Commit message likho:'];
  let kind = 'feat', area = '', summary = '', detail = '';
  const changes = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kism|type)\s*\|?\s*(feat|fix|chore|docs|refactor|test|perf|style)/i); if (m) { kind = m[2].toLowerCase(); return; }
    m = t.match(/^(area|hissa|file)\s*\|?\s*(.+)$/i); if (m) { area = m[2].trim(); return; }
    m = t.match(/^(kya|summary|badlav)\s*\|?\s*(.+)$/i); if (m) { summary = m[2].trim(); return; }
    m = t.match(/^(detail|kyun|why)\s*\|?\s*(.+)$/i); if (m) { detail = m[2].trim(); return; }
    if (t.startsWith('-')) changes.push(t.replace(/^-\s*/, ''));
  });
  if (!summary) { L.push('  "kya | login token refresh add kiya", "area | auth", "kism | fix" lines do.'); return L.join('\n'); }
  L.push('  ' + kind + (area ? '(' + area + ')' : '') + ': ' + summary.charAt(0).toLowerCase() + summary.slice(1));
  L.push('');
  if (detail || changes.length) {
    L.push('  ' + (detail || 'Kyun:'));
    changes.forEach(c => L.push('  - ' + c));
  } else {
    L.push('  (detail chhoda - bade badlav me 2-3 line "kyun" likho)');
  }
  L.push('');
  L.push('  Niyam: pehli line 50 akshar se kam, "added/fixed" ki jagah "add/fix" (command ki tarah).');
  L.push('  Ek commit me ek kaam. "misc fixes" jaisa message chhod do.');
  L.push('  Ticket number aakhri line me: Refs: #142');
  return L.join('\n');
});

auto('api-endpoint-doc', 'API ka doc', 'Endpoint ki doc likho.', v => {
  const L = ['API ka doc:'];
  let method = 'GET', path = '', desc = '', auth = 'haan';
  const params = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(method)\s*\|?\s*(GET|POST|PUT|PATCH|DELETE)/i); if (m) { method = m[2].toUpperCase(); return; }
    m = t.match(/^(path|url|endpoint)\s*\|?\s*(.+)$/i); if (m) { path = m[2].trim(); return; }
    m = t.match(/^(kaam|desc|kya)\s*\|?\s*(.+)$/i); if (m) { desc = m[2].trim(); return; }
    m = t.match(/^(auth|token)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { auth = m[2].toLowerCase(); return; }
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 3) params.push({ name: p[0], type: p[1], req: /haan|yes|required/i.test(p[2]) });
    else if (p.length === 2) params.push({ name: p[0], type: p[1], req: true });
  });
  if (!path) { L.push('  "method | POST", "path | /api/users", "kaam | naya user banao" lines do.'); L.push('  Params: "email | string | haan"'); return L.join('\n'); }
  L.push('  ' + method + ' ' + path);
  L.push('  ' + (desc || 'Kaam likho.'));
  if (/haan|yes/.test(auth)) L.push('  Auth: Bearer token chahiye');
  L.push('');
  if (params.length) {
    L.push('  Params:');
    params.forEach(p => L.push('  - ' + p.name + ' (' + p.type + ')' + (p.req ? ' - zaroori' : ' - optional')));
  }
  L.push('');
  L.push('  Jawab:');
  L.push('  200: ' + (method === 'GET' ? '{"data": [...]}' : '{"id": "...", "ok": true}'));
  L.push('  400: {"error": "kya galat hai"}');
  if (/haan|yes/.test(auth)) L.push('  401: {"error": "token galat ya khatam"}');
  L.push('');
  L.push('  Doc me har param ka type aur zaroori/optional likho - isi se aadhe bug ruk jate hain.');
  L.push('  Error ka jawab bhi doc karo: developer ko pata hona chahiye kya tootta hai.');
  return L.join('\n');
});

auto('pagination-plan', 'Page ka hisaab', 'Kitne page, aur agli page kaise lo.', v => {
  const L = ['Page ka hisaab:'];
  let total = 0, perPage = 20, page = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(total|kul|record)\s*\|?\s*(\d+)/i); if (m) { total = Number(m[2]); return; }
    m = t.match(/^(per\s*page|page\s*size|limit)\s*\|?\s*(\d+)/i); if (m) { perPage = Number(m[2]); return; }
    m = t.match(/^(page|abhi)\s*\|?\s*(\d+)/i); if (m) { page = Number(m[2]); return; }
  });
  if (!total) { L.push('  "total | 245", "per page | 20", "page | 3" lines do.'); return L.join('\n'); }
  const pages = Math.ceil(total / perPage);
  const offset = (page - 1) * perPage;
  const lastCount = total - (pages - 1) * perPage;
  L.push('  Total ' + total + ' | per page ' + perPage + ' -> ' + pages + ' page');
  L.push('  Page ' + page + ': offset ' + offset + ', limit ' + perPage);
  L.push('  Aakhri page par: ' + lastCount + ' record');
  L.push('');
  L.push('  Page ' + page + ' ka query:');
  L.push('  LIMIT ' + perPage + ' OFFSET ' + offset);
  L.push('');
  L.push('  Agli page: ' + (page < pages ? 'page=' + (page + 1) : 'aakhri page hai, agli nahi'));
  L.push('  Pichhli page: ' + (page > 1 ? 'page=' + (page - 1) : 'pehli page hai'));
  L.push('');
  L.push('  Bade total par OFFSET dheema hota hai - us waqt "last id ke baad" wala tareeka (cursor) use karo.');
  L.push('  Total badalta rahta hai to page 3 par wahi record dobara aa sakta hai - sorting fix rakho (id par).');
  return L.join('\n');
});

auto('rate-limit-plan', 'Rate limit ka plan', 'Limit ke andar kaise rahein.', v => {
  const L = ['Rate limit ka plan:'];
  let perMin = 0, need = 0, window = 1, retry = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(limit|per\s*minute|rate)\s*\|?\s*(\d+)/i); if (m) { perMin = Number(m[2]); return; }
    m = t.match(/^(zarurat|need|requests)\s*\|?\s*(\d+)/i); if (m) { need = Number(m[2]); return; }
    m = t.match(/^(window|minute|ghanta)\s*\|?\s*(\d+)/i); if (m) { window = Number(m[2]); return; }
    m = t.match(/^(retry|dobara)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { retry = m[2].toLowerCase(); return; }
  });
  if (!perMin) { L.push('  "limit | 60" (per minute), "zarurat | 200" (aapko kitne chahiye) lines do.'); return L.join('\n'); }
  const allowed = perMin * window;
  L.push('  Limit: ' + perMin + ' per minute -> ' + window + ' minute me ' + allowed);
  if (need) {
    L.push('  Aapko chahiye: ' + need);
    if (need <= allowed) {
      const gap = Math.ceil(60000 / perMin);
      L.push('  Kaam ho jayega. Har request ke beech ' + gap + ' millisecond ka gap rakho.');
    } else {
      L.push('  ' + (need - allowed) + ' zyada hain. Batch karo, cache karo, ya limit badhwao.');
      L.push('  Ek request me 10 item bhejo - 10 request ke bajaye 1.');
    }
  }
  L.push('');
  L.push('  Tareeke: (1) queue banao, (2) jawab cache karo, (3) bade kaam raat me karo.');
  if (/haan|yes/.test(retry)) L.push('  429 aaye to retry karo par delay badhao: 1s, 2s, 4s, 8s (exponential backoff). Har retry me naya data mat bhejo.');
  else L.push('  429 aaye to ruk jao - retry mat karo, warna block lag jata hai.');
  L.push('  Limit ka jawab header me aata hai (X-RateLimit-Remaining) - usko padho, andaza mat lagao.');
  return L.join('\n');
});

auto('timeout-retry-plan', 'Timeout ka plan', 'Kitni baar aur kitne gap se retry.', v => {
  const L = ['Timeout ka plan:'];
  let timeout = 0, tries = 3, backoff = 2, kind = 'read';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(timeout|time)\s*\|?\s*(\d+)/i); if (m) { timeout = Number(m[2]); return; }
    let n = t.match(/^(koshish|tries|retry)\s*\|?\s*(\d+)/i); if (n) { tries = Number(n[2]); return; }
    m = t.match(/^(gap|backoff|guna)\s*\|?\s*(\d+)/i); if (m) { backoff = Number(m[2]); return; }
    m = t.match(/^(kism|type)\s*\|?\s*(read|write|get|post|payment)/i); if (m) { kind = m[2].toLowerCase(); return; }
  });
  L.push('  Timeout: ' + (timeout || 'default') + 's | koshish: ' + tries + ' | gap guna: ' + backoff + ' | kaam: ' + kind);
  L.push('');
  let wait = 1;
  for (let i = 1; i <= tries; i++) {
    L.push('  Koshish ' + i + ': ' + (i === 1 ? 'turant' : wait + ' second baad'));
    wait *= backoff;
  }
  L.push('');
  if (/write|post|payment/.test(kind)) {
    L.push('  Dhyan: likhne wale kaam (payment, order, form) me retry khatarnak hai - do baar charge lag sakta hai.');
    L.push('  Isliye pehle "idempotency key" bhejo, ya pehle check karo ki pehli koshish kaam kar gayi thi kya.');
  } else {
    L.push('  Padhne wale kaam (GET) me retry safe hai.');
  }
  L.push('  Timeout badhane se pehle dekho: server dheema hai ya aapki query bhaari?');
  L.push('  Har retry log karo - warna pata nahi chalega ki kaam do baar hua.');
  return L.join('\n');
});

auto('feature-flag-plan', 'Feature flag ka plan', 'Naya feature dhire-dhire kitne logon ko.', v => {
  const L = ['Feature flag ka plan:'];
  let users = 0, stages = 5, days = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(users|log|ginti)\s*\|?\s*(\d+)/i); if (m) { users = Number(m[2]); return; }
    m = t.match(/^(stages|step|kadam)\s*\|?\s*(\d+)/i); if (m) { stages = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  const pcts = [1, 5, 25, 50, 100].slice(0, Math.max(2, Math.min(stages, 5)));
  L.push('  Users: ' + (users || '______') + ' | stage: ' + pcts.length + (days ? ' | ' + days + ' din' : ''));
  L.push('');
  pcts.forEach((p, i) => {
    L.push('  Step ' + (i + 1) + ': ' + p + '%' + (users ? ' = ' + Math.round(users * p / 100) + ' user' : '') + (days ? ' - ' + Math.ceil(days / pcts.length) + ' din' : ''));
  });
  L.push('');
  L.push('  Har step ke baad yeh dekho: error rate, speed, aur support messages. Theek ho to hi aage badho.');
  L.push('  Rollback ka rasta pehle se pata ho: flag off karo, feature band.');
  L.push('  Flag ko 2 hafte se zyada mat rakho - purane flag code ko gandi karte hain.');
  L.push('  Flag ka naam saaf rakho: "new_checkout_2026" nahi, "checkout_v2".');
  return L.join('\n');
});

auto('ai-output-check', 'AI ke jawab ki jaanch', 'AI ka output use karne se pehle kya check karna.', v => {
  const L = ['AI ke jawab ki jaanch:'];
  let kind = 'text', risky = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kism|type|kaam)\s*\|?\s*(text|code|numbers|translation|summary|list)/i); if (m) { kind = m[2].toLowerCase(); return; }
    m = t.match(/^(bahar|risky|share)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { risky = m[2].toLowerCase(); return; }
  });
  L.push('  Output: ' + kind + ' | bahar bhejna hai: ' + risky);
  L.push('');
  L.push('  Har output par 5 jaanch:');
  L.push('  1. Numbers: har ank dobara gino ya calculator se jaancho.');
  L.push('  2. Naam aur jagah: asli spelling se milao (bande ka naam, gaon, dukan).');
  L.push('  3. Link aur reference: khol ke dekho - kaam karta hai ya nahi.');
  L.push('  4. Kami: kya kuch chhoot gaya (list adhoori, step missing).');
  L.push('  5. Bhasha: jo tone chahiye wahi hai (izzat se, chhota, saaf).');
  L.push('');
  if (/code/.test(kind)) L.push('  Code me: chala ke dekho. Jo chalta hai wahi sach hai - padh ke theek lagta hai to bhi.');
  if (/numbers/.test(kind)) L.push('  Numbers me: total dobara jodo. AI ka jod aksar 1-2 ka farq deta hai.');
  if (/haan|yes/.test(risky)) L.push('  Bahar bhejne se pehle: jo bhi dawa (claim) hai, uska source dhoondo. Source nahi mila to hata do.');
  L.push('');
  L.push('  Niyam: AI se pehla draft lo, aakhri jaanch apni. Jis cheez ka source nahi, wo mat bhejo.');
  L.push('  AI ne "pata nahi" bola ho to use "pata nahi" hi rakho - khud se bhar mat do.');
  return L.join('\n');
});

auto('api-error-message', 'Error message likho', 'User ko dikhne wala error message.', v => {
  const L = ['Error message likho:'];
  let code = '', kya = '', kahan = '', user = 'aam';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(code|status)\s*\|?\s*(\d+)/i); if (m) { code = m[2]; return; }
    m = t.match(/^(kya|error|galti)\s*\|?\s*(.+)$/i); if (m) { kya = m[2].trim(); return; }
    m = t.match(/^(kahan|screen|jagah)\s*\|?\s*(.+)$/i); if (m) { kahan = m[2].trim(); return; }
    m = t.match(/^(user|kaun)\s*\|?\s*(aam|developer|admin|technical)/i); if (m) { user = m[2].toLowerCase(); return; }
  });
  L.push('  Code: ' + (code || '______') + ' | galti: ' + (kya || '______') + (kahan ? ' | jagah: ' + kahan : '') + ' | user: ' + user);
  L.push('');
  const MAP = {
    '400': 'Jo bheja gaya wo theek nahi tha. Form dobara check karo.',
    '401': 'Aapka session khatam ho gaya. Dobara login karo.',
    '403': 'Aapke paas iski permission nahi hai. Admin se bolo.',
    '404': 'Yeh cheez nahi mili. Ho sakta hai hata di gayi ho.',
    '409': 'Yeh pehle se maujood hai. Doosra naam ya value daalo.',
    '413': 'File bahut badi hai. Chhoti file chuno.',
    '422': 'Kuch field galat bhare hain. Nishan wali line dekho.',
    '429': 'Bahut jaldi-jaldi koshish ki. Ek minute baad dobara try karo.',
    '500': 'Hamari taraf kuch gadbad hai. Thodi der baad try karo.',
    '503': 'Service abhi uplabdh nahi. Thodi der baad try karo.'
  };
  const base = MAP[code] || 'Kuch galat ho gaya. Dobara try karo.';
  L.push('  User ko dikhne wala message:');
  L.push('  "' + base + '"');
  L.push('');
  L.push('  Andar (log me) yeh rakho: ' + (code ? code + ' ' : '') + (kya || 'asal error') + (kahan ? ' @ ' + kahan : ''));
  L.push('');
  L.push('  Niyam: user ko technical shabd mat dikhao ("null pointer", "timeout 5000ms"). Kya karna hai, wahi batao.');
  L.push('  Message me "please contact support" hi mat likho - pehle ek rasta do.');
  L.push('  Error ka code chhota rakho (E-104) - support ko batane me aasan.');
  return L.join('\n');
});
