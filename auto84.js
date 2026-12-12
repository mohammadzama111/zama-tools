/* Zama OS - batch 84: new unique rows #761-#770 (AI workflow aur dev helpers) */
auto('prompt-variables', 'Prompt ke bhare hue khan', 'Prompt ke {{khan}} me value bharo.', v => {
  const L = ['Prompt ke bhare hue khan:'];
  let prompt = '';
  const vals = {};
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(prompt|text)\s*\|?\s*(.+)$/i); if (m) { prompt = m[2].trim(); return; }
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 2) vals[p[0].replace(/[{}]/g, '').trim().toLowerCase()] = p[1];
  });
  if (!prompt) { L.push('  "prompt | Tum {{role}} ho. {{kaam}} karo." lines do, phir "role | teacher" jaisi values.'); return L.join('\n'); }
  const found = prompt.match(/\{\{([^}]+)\}\}/g) || [];
  let out = prompt;
  const missing = [];
  found.forEach(f => {
    const key = f.replace(/[{}]/g, '').trim().toLowerCase();
    if (vals[key] !== undefined) out = out.split(f).join(vals[key]);
    else missing.push(key);
  });
  L.push('  Bhare hue khan: ' + (found.length - missing.length) + '/' + found.length);
  L.push('');
  L.push('  ' + out);
  if (missing.length) {
    L.push('');
    L.push('  Khan khali hain: ' + [...new Set(missing)].join(', '));
    L.push('  Inhe bharo - khali khan wala prompt adhoora jawab deta hai.');
  }
  L.push('');
  L.push('  Prompt me {{khan}} rakhne se wahi prompt baar-baar alag data par chal jata hai.');
  return L.join('\n');
});

auto('token-estimate', 'Token ka andaza', 'Text ka token aur kharcha.', v => {
  const L = ['Token ka andaza:'];
  let text = '', price = 0, runs = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(text|input|data)\s*\|?\s*(.+)$/i); if (m) { text = m[2]; return; }
    m = t.match(/^(price|rate)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { price = Number(m[2]); return; }
    m = t.match(/^(runs|baar|kitni)\s*\|?\s*(\d+)/i); if (m) { runs = Number(m[2]); return; }
  });
  if (!text) { L.push('  "text | yahan apna text paste karo", "price | 20" (per 10 lakh token) lines do.'); return L.join('\n'); }
  const chars = text.length;
  const words = text.split(/\s+/).filter(Boolean).length;
  const tokens = Math.ceil(chars / 4);
  L.push('  Akshar: ' + chars + ' | shabd: ' + words);
  L.push('  Token ka andaza: ' + tokens + ' (angrezi me 1 token ~ 4 akshar)');
  L.push('  Hindi/Hinglish me token zyada lagta hai - 1.5 guna tak. To: ' + Math.round(tokens * 1.5));
  if (price) {
    const per1k = price / 10000;
    L.push('  Kharcha ek baar: ' + (Math.round(per1k * tokens * 1000) / 1000) + ' rupaye (' + price + ' per 10 lakh token par)');
    if (runs > 1) L.push('  ' + runs + ' baar: ' + (Math.round(per1k * tokens * runs * 100) / 100) + ' rupaye');
  }
  L.push('');
  L.push('  Yeh andaza hai. Har model ka token hisaab thoda alag hota hai - bill se milao.');
  L.push('  Bade kaam me pehle 2-3 item par token gino, phir 500 item ka hisaab lagao.');
  return L.join('\n');
});

auto('ai-cost-estimate', 'AI ka mahina kharcha', 'Roz ka kaam - mahine ka bill.', v => {
  const L = ['AI ka mahina kharcha:'];
  let calls = 0, tokensIn = 0, tokensOut = 0, priceIn = 0, priceOut = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(calls|roz|requests)\s*\|?\s*(\d+)/i); if (m) { calls = Number(m[2]); return; }
    m = t.match(/^(in|input)\s*\|?\s*(\d+)/i); if (m) { tokensIn = Number(m[2]); return; }
    m = t.match(/^(out|output)\s*\|?\s*(\d+)/i); if (m) { tokensOut = Number(m[2]); return; }
    m = t.match(/^(price\s*in|rate\s*in)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { priceIn = Number(m[2]); return; }
    m = t.match(/^(price\s*out|rate\s*out)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { priceOut = Number(m[2]); return; }
  });
  if (!calls || !tokensIn) { L.push('  "calls | 200" (roz), "in | 800", "out | 300", "price in | 20", "price out | 80" lines do.'); L.push('  price = rupaye per 10 lakh token (apne provider ke rate se).'); return L.join('\n'); }
  const perCall = (tokensIn / 1e6 * (priceIn || 20)) + (tokensOut / 1e6 * (priceOut || 80));
  const perDay = perCall * calls;
  L.push('  Roz ' + calls + ' call | in ' + tokensIn + ' token, out ' + tokensOut);
  L.push('  Ek call: ' + (Math.round(perCall * 1000) / 1000) + ' rupaye');
  L.push('  Roz: ' + (Math.round(perDay * 100) / 100) + ' | Mahina: ' + (Math.round(perDay * 30 * 100) / 100) + ' rupaye');
  L.push('');
  L.push('  Bachane ke 4 tareeke:');
  L.push('  1. Output limit rakho - jawab lamba hone se kharcha badhta hai.');
  L.push('  2. Wahi sawal baar-baar aaye to jawab cache karo.');
  L.push('  3. Pehle sasta model, phir mushkil kaam par bada model.');
  L.push('  4. Input chhota karo - poori file bhejne ki jagah sirf zaroori hissa.');
  L.push('');
  L.push('  Free limit khatam hone par bill aata hai - mahine me ek baar apna usage check karo.');
  return L.join('\n');
});

auto('ai-compare-options', 'Model ki tulna', 'Do-teen option - daam, speed, limit.', v => {
  const L = ['Model ki tulna:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 3) return;
    const price = Number((p[1] || '').replace(/[^\d.]/g, ''));
    const speed = Number((p[2] || '').replace(/[^\d.]/g, ''));
    if (!price) return;
    rows.push({ name: p[0], price: price, speed: speed, free: /free|muft|0/i.test(p[3] || '') });
  });
  if (rows.length < 2) { L.push('  "model | price per 10 lakh token | second per jawab | free?" jaisi 2-3 lines do.'); return L.join('\n'); }
  L.push('  Naam | daam | speed');
  rows.forEach(r => L.push('  ' + r.name + ' | ' + r.price + ' | ' + r.speed + 's' + (r.free ? ' | free' : '')));
  const cheap = rows.slice().sort((a, b) => a.price - b.price)[0];
  const fast = rows.slice().sort((a, b) => (a.speed || 99) - (b.speed || 99))[0];
  L.push('');
  L.push('  Sasta: ' + cheap.name + ' | Tez: ' + fast.name);
  L.push('');
  L.push('  Faisla: roz ke chhote kaam sasta model, mushkil kaam (code, analysis) mehnga model.');
  L.push('  Speed se zyada "jawab kitna kaam ka hai" dekho - tez par galat jawab dobara karwana padta hai.');
  L.push('  Rate apne provider ki site se lo - yahan jo likha hai wahi hisaab hoga.');
  return L.join('\n');
});

auto('ai-eval-rubric', 'AI jawab ko ank do', 'AI ke output ko jaanchne ka paimana.', v => {
  const L = ['AI jawab ko ank do:'];
  let kaam = '', strict = 'normal';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kaam|task|kya)\s*\|?\s*(.+)$/i); if (m) { kaam = m[2].trim(); return; }
    m = t.match(/^(sakht|strict|level)\s*\|?\s*(normal|sakht|halka)/i); if (m) { strict = m[2].toLowerCase(); return; }
  });
  L.push('  Kaam: ' + (kaam || '________') + ' | level: ' + strict);
  L.push('');
  L.push('  Har jawab par 5 ank (1-5), phir jod:');
  L.push('  1. Sahi hai? (facts, numbers, naam) - sabse bhaari');
  L.push('  2. Poora hai? (jo maanga tha, sab aaya)');
  L.push('  3. Saaf hai? (padhne me aasan, bina ghumaave)');
  L.push('  4. Format wahi hai jo maanga tha?');
  L.push('  5. Bina gadbad ka use kar sakte hain? (kuch sudharna nahi padta)');
  L.push('');
  const pass = strict === 'sakht' ? 21 : strict === 'halka' ? 15 : 18;
  L.push('  ' + pass + '/25 se upar ho to chalo. Sahi (ank 1) 4 se kam ho to jawab phenko, chahe baaki ank achhe hon.');
  L.push('');
  L.push('  5-5 jawab par yahi paimana lagao - pata chalega model kaam ka hai ya nahi.');
  L.push('  Jo galti baar-baar aaye, use prompt ki shart me likho.');
  return L.join('\n');
});

auto('db-index-plan', 'Index ka plan', 'Dheemi query - kaunse column par index.', v => {
  const L = ['Index ka plan:'];
  let table = '', where = '', order = '', rows = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(table|from)\s*\|?\s*(.+)$/i); if (m) { table = m[2].trim(); return; }
    m = t.match(/^(where|shart)\s*\|?\s*(.+)$/i); if (m) { where = m[2].trim(); return; }
    m = t.match(/^(order|sort)\s*\|?\s*(.+)$/i); if (m) { order = m[2].trim(); return; }
    m = t.match(/^(rows|record|kitne)\s*\|?\s*(\d+)/i); if (m) { rows = Number(m[2]); return; }
  });
  if (!table) { L.push('  "table | orders", "where | user_id = ? AND status = \'new\'", "order | created_at DESC", "rows | 500000" lines do.'); return L.join('\n'); }
  const cols = [];
  (where.match(/\b[a-z_][a-z0-9_]*\b/g) || []).forEach(c => { if (!/^(and|or|in|null|like|is|not)$/i.test(c) && !cols.includes(c)) cols.push(c); });
  L.push('  Table: ' + table + (rows ? ' | rows: ' + rows : ''));
  L.push('  WHERE: ' + (where || '______'));
  if (order) L.push('  ORDER BY: ' + order);
  L.push('');
  L.push('  Index ka sujhav:');
  if (cols.length) {
    const orderCol = order ? (order.match(/\b[a-z_][a-z0-9_]*\b/) || [])[0] : '';
    L.push('  CREATE INDEX idx_' + table + '_' + cols.join('_') + ' ON ' + table + ' (' + cols.join(', ') + (orderCol ? ', ' + orderCol : '') + ');');
    L.push('  Pehle WHERE wale column, phir ORDER wala - isi tarteeb se.');
  } else {
    L.push('  WHERE me column ka naam nahi mila - query dobara likho.');
  }
  L.push('');
  L.push('  Index se fayda: chhote result, bade table par. Table chhota (10,000 se kam) ho to index ka fayda kam.');
  L.push('  Zyada index bhi nuksan karte hain - har INSERT/UPDATE dheema hota hai. Sirf zaroori column par banao.');
  L.push('  Index banane ke baad wahi query dobara chalao aur time milao - farq dikhna chahiye.');
  return L.join('\n');
});

auto('api-versioning-plan', 'API ka version', 'Badlav se purane users na tootein.', v => {
  const L = ['API ka version:'];
  let badlav = '', users = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(badlav|change|kya)\s*\|?\s*(.+)$/i); if (m) { badlav = m[2].trim(); return; }
    m = t.match(/^(users|clients|kaun)\s*\|?\s*(.+)$/i); if (m) { users = m[2].trim(); return; }
  });
  L.push('  Badlav: ' + (badlav || '________') + (users ? ' | users: ' + users : ''));
  L.push('');
  const breaking = /hataya|remove|badal|rename|rename|type|structure/i.test(badlav);
  L.push('  ' + (breaking ? 'Yeh BREAKING badlav lagta hai.' : 'Yeh badlav purane users ko nahi todega (naya field/optional).'));
  L.push('');
  if (breaking) {
    L.push('  Tarteeb:');
    L.push('  1. Naya version banao: /api/v2/... Purana /api/v1 chalta rahe.');
    L.push('  2. Dono version 3-6 mahine saath chalao.');
    L.push('  3. Purane version par log karo kaun use kar raha hai.');
    L.push('  4. Sabko pehle batao (email/doc), phir band karo.');
    L.push('  5. Band karne ki tarikh 1 mahine pehle yaad dilao.');
  } else {
    L.push('  Tarteeb:');
    L.push('  - Naya field jodo (optional), purana mat hatao.');
    L.push('  - Jawab me version ya "deprecated" ka nishan daalo.');
    L.push('  - Agli baar breaking badlav karna ho to tab naya version banao.');
  }
  L.push('');
  L.push('  Purana version chup-chaap band karna sabse bura hai - users ka app ek din band ho jata hai.');
  L.push('  Har badlav ki suchi (changelog) rakho - support ko jawab dene me aasan.');
  return L.join('\n');
});

auto('secret-scan-check', 'Code me secret', 'Paste kiye code me key to nahi chhupi.', v => {
  const L = ['Code me secret:'];
  const rows = lines(v);
  if (!rows.length) { L.push('  Code paste karo - main common secret ke pattern dhoondunga.'); return L.join('\n'); }
  const PATTERNS = [
    { k: /(api[_-]?key|apikey)\s*[:=]\s*['"][^'"]{8,}/i, n: 'API key' },
    { k: /(secret|token)\s*[:=]\s*['"][^'"]{8,}/i, n: 'secret/token' },
    { k: /password\s*[:=]\s*['"][^'"]{4,}/i, n: 'password' },
    { k: /AKIA[0-9A-Z]{16}/, n: 'AWS key jaisa pattern' },
    { k: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, n: 'private key' },
    { k: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./, n: 'JWT token' },
    { k: /mongodb(\+srv)?:\/\/[^\s'"]+:[^\s'"]+@/i, n: 'database URL with password' },
    { k: /sk-[A-Za-z0-9]{20,}/, n: 'provider key (sk-)' },
    { k: /https?:\/\/[^\s'"]*(token|key|secret)=[^\s'"&]+/i, n: 'URL me key' }
  ];
  let found = 0;
  rows.forEach((r, i) => {
    PATTERNS.forEach(p => {
      if (p.k.test(r)) {
        found++;
        L.push('  Line ' + (i + 1) + ': ' + p.n + ' mila - ' + r.trim().slice(0, 40).replace(/['"][^'"]*['"]/g, '""') + '...');
      }
    });
  });
  L.push('');
  if (!found) L.push('  Koi common secret pattern nahi mila. Phir bhi: key ho to hatao.');
  else {
    L.push('  ' + found + ' jagah secret lagta hai.');
    L.push('  Kya karo: (1) key hatao aur .env me daalo, (2) code se hatao, (3) agar commit ho gaya to key turant badlo.');
    L.push('  Git history me key reh jati hai - file se hatane se poori tarah nahi jati.');
  }
  L.push('');
  L.push('  Yeh andaza hai - har secret ka pattern yahan nahi hai. Shubh ho to maan lo: code me koi key nahi honi chahiye.');
  return L.join('\n');
});

auto('git-undo-steps', 'Git me wapas', 'Galti ho gayi - kaise undo karein.', v => {
  const L = ['Git me wapas:'];
  let kya = 'commit', push = 'nahi', soft = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kya|galti|undo)\s*\|?\s*(commit|file|push|merge|add|reset)/i); if (m) { kya = m[2].toLowerCase(); return; }
    m = t.match(/^(push|bhej|remote)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { push = m[2].toLowerCase(); return; }
  });
  L.push('  Galti: ' + kya + ' | push ho chuki: ' + push);
  L.push('');
  const MAP = {
    commit: [/haan|yes/.test(push)
      ? ['git revert HEAD  (naya commit banata hai jo purana ulta karta hai)', 'Purana commit history me rahega - yeh safe hai, force push ki zaroorat nahi.']
      : ['git reset --soft HEAD~1  (commit hata, badlav file me rehne do)', 'git reset --hard HEAD~1  (commit aur badlav dono hata - dhyan se, wapas nahi aayega)']],
    file: ['git checkout -- path/to/file  (file ka badlav hata)', 'git restore --staged path/to/file  (staging se hata, badlav rakh)', 'Yaad rakho: checkout se badlav jaata hai, isliye pehle copy rakh lo.'],
    push: ['git revert <commit> phir git push  (safe)', 'Force push (git push --force) sirf apni branch par, jab koi aur us par kaam na kar raha ho.'],
    merge: ['git merge --abort  (merge ke beech me)', 'git reset --hard ORIG_HEAD  (merge ke turant baad)'],
    add: ['git restore --staged path  (file staging se hatao)', 'git reset  (sab staging se hatao)'],
    reset: ['git reflog dekho - purana commit id mil jayega', 'git reset --hard <id> se wapas jao (agar commit garbage collect nahi hua).']
  };
  const steps = MAP[kya] || MAP.commit;
  steps.forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s));
  L.push('');
  L.push('  Ghabrao mat: git reflog har halchal dikhata hai. 30 din tak commit wapas mil sakta hai.');
  L.push('  Doosron ki branch par force push kabhi nahi - unka kaam mit jata hai.');
  L.push('  Undo se pehle: git status aur git log --oneline -5 se haalat dekho.');
  return L.join('\n');
});

auto('log-search-plan', 'Log me dhoondo', 'Log me galti kaise dhoondein.', v => {
  const L = ['Log me dhoondo:'];
  let kya = '', kahan = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kya|dhoondo|error)\s*\|?\s*(.+)$/i); if (m) { kya = m[2].trim(); return; }
    m = t.match(/^(kahan|file|server)\s*\|?\s*(.+)$/i); if (m) { kahan = m[2].trim(); return; }
  });
  if (!kya) { L.push('  "kya | payment failed" aur "kahan | app.log" lines do.'); return L.join('\n'); }
  const q = kya.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  L.push('  Dhoondhna hai: ' + kya + (kahan ? ' | file: ' + kahan : ''));
  L.push('');
  L.push('  Commands:');
  L.push('  grep -i "' + q + '" ' + (kahan || 'app.log') + ' | tail -50');
  L.push('  grep -i -B2 -A2 "' + q + '" ' + (kahan || 'app.log') + '   # pehle-baad ki line bhi');
  L.push('  grep -c "' + q + '" ' + (kahan || 'app.log') + '   # kitni baar');
  L.push('  grep -i "' + q + '" ' + (kahan || 'app.log') + ' | cut -c1-20 | sort | uniq -c   # kis ghante me zyada');
  L.push('');
  L.push('  Tarteek:');
  L.push('  1. Pehle error ka exact shabd dhoondo, poora message copy karo.');
  L.push('  2. Us message ke pehle 5 line padho - asli karan wahin hota hai.');
  L.push('  3. Request id (trace id) ho to usi se saari line nikalo.');
  L.push('  4. Kab shuru hua - deploy ke time se milao.');
  L.push('');
  L.push('  Log me password, token ya poora card number mat chhaapo - log bhi leak hote hain.');
  L.push('  Log rotate karo - bade log file disk bhar deti hai.');
  return L.join('\n');
});
