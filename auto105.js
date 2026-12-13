/* Zama OS - batch 105: new unique rows #971-#980 (developer ka kaam) */
auto('api-cors-fix', 'CORS error', 'Browser me CORS error aa raha hai - kya karna hai, step by step.', v => {
  let front = '', back = '';
  lines(v).forEach(l => {
    let m = l.match(/^(front|site|origin)\s*\|?\s*(.+)$/i); if (m) { front = m[2].trim(); return; }
    m = m || l.match(/^(back|api|server)\s*\|?\s*(.+)$/i); if (m) { back = m[2].trim(); return; }
  });
  const L = ['CORS fix' + (front ? ' | front: ' + front : '') + (back ? ' | api: ' + back : ''), ''];
  L.push('CORS browser ka niyam hai, server ka. Error tab aata hai jab server response me "Access-Control-Allow-Origin" na ho.');
  L.push('');
  L.push('Server par yeh header bhejo:');
  L.push('  Access-Control-Allow-Origin: ' + (front || 'https://tumhari-site.com') + '   (ya * sirf public API ke liye)');
  L.push('  Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE');
  L.push('  Access-Control-Allow-Headers: Content-Type, Authorization');
  L.push('  Access-Control-Allow-Credentials: true   (sirf jab cookie bhej rahe ho, aur tab * nahi chalega)');
  L.push('');
  L.push('Preflight (OPTIONS) bhoolna sabse aam galti:');
  L.push('  - JSON body ya Authorization header bhejne par browser pehle OPTIONS bhejta hai.');
  L.push('  - Server ko OPTIONS ka jawab 204 dena chahiye, upar wale headers ke saath.');
  L.push('  - Galat: OPTIONS par 404 ya 405 - isse CORS fail hota hai.');
  L.push('');
  L.push('Checklist:');
  L.push('  1. Browser devtools > Network > failing request > Response headers dekho: Allow-Origin hai?');
  L.push('  2. Header sirf 200 par nahi, error (4xx/5xx) par bhi bhejo.');
  L.push('  3. Proxy ke peeche ho to proxy headers na kaate - nginx me add_header.');
  L.push('  4. Static site (GitHub Pages) CORS header nahi de sakti - API alag host par rakho jo header de.');
  L.push('  5. Redirect ke baad CORS fail hota hai - seedha final URL par bhejo.');
  L.push('');
  L.push('Kabhi mat karo: production me "Access-Control-Allow-Origin: *" ke saath credentials true - browser khud mana kar dega aur yeh suraksha ka ched bhi hai.');
  return L.join('\n');
});
auto('dockerfile-check', 'Dockerfile check', 'Dockerfile paste karo - common galtiyan pakdo.', v => {
  const t = String(v);
  if (!t.trim()) return 'Dockerfile paste karo.';
  const L = ['Dockerfile check:', ''];
  const issues = [];
  if (!/^\s*FROM\s+\S+:\S+/mi.test(t)) issues.push('FROM me tag nahi (latest use ho raha) - version pin karo (node:20-alpine), warna build kabhi bhi tootega.');
  if (/\bAS\s+builder/i.test(t) === false && /npm (install|ci)/.test(t)) issues.push('Multi-stage build nahi hai - build tools final image me chale jayenge, image bhaari hoga.');
  if (/COPY\s+\.\s+\./i.test(t) && !/\.dockerignore/i.test(t)) issues.push('COPY . . se poora folder (node_modules, .env) image me jata hai - .dockerignore banao.');
  if (/npm install/.test(t)) issues.push('npm install ki jagah npm ci use karo - lock file se exact same install hota hai.');
  if (/USER\s+\w+/i.test(t) === false) issues.push('USER nahi hai - container root me chal raha hai, khatra. USER node ya app jaisa non-root user banao.');
  if (/(PASSWORD|SECRET|API_KEY|TOKEN)\s*=/i.test(t)) issues.push('Secret Dockerfile me likha hai - image me hamesha reh jayega. Build arg ya runtime env se do.');
  if (/RUN\s+apt-get install(?![\s\S]*rm -rf \/var\/lib\/apt\/lists)/i.test(t)) issues.push('apt-get ke baad clean nahi kiya - image 100 MB bada ho jata hai.');
  if (/EXPOSE\s+\d+/.test(t) === false) issues.push('EXPOSE nahi hai - documentation ke liye port likho.');
  if (/HEALTHCHECK/i.test(t) === false) issues.push('HEALTHCHECK nahi hai - container band pada reh sakta hai aur pata nahi chalega.');
  if (/COPY\s+package\*?\.json[\s\S]{0,80}RUN\s+npm/i.test(t) === false && /npm/.test(t)) issues.push('Pehle package.json copy karke install karo, phir baaki code - isse cache kaam karta hai.');
  if (issues.length) { L.push('Theek karo:'); issues.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x)); }
  else L.push('Koi badi galti nahi dikhi.');
  L.push('');
  L.push('Achha dhancha: FROM node:20-alpine AS builder -> copy package -> npm ci -> copy code -> build -> FROM node:20-alpine -> copy sirf build output -> USER node -> CMD.');
  L.push('Image ka size dekho: docker images. 200 MB se zyada ho to kuch chhoot raha hai.');
  return L.join('\n');
});
auto('env-local-setup', 'Naya laptop setup', 'Naye computer par project chalana hai - steps ki list.', v => {
  let type = '', db = 'nahi';
  lines(v).forEach(l => {
    let m = l.match(/^(type|project|kism)\s*\|?\s*(.+)$/i); if (m) { type = m[2].toLowerCase(); return; }
    m = m || l.match(/^(db|database)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { db = m[2].toLowerCase(); return; }
  });
  const L = ['Setup' + (type ? ': ' + type : '') + ' | database: ' + db, ''];
  L.push('1. Git install karo, phir: git clone <repo-url>');
  L.push('2. Node/Python install karo (version project ke hisaab se - .nvmrc ya runtime.txt dekh lo).');
  L.push('3. Dependencies: ' + (/python/.test(type) ? 'python -m venv .venv, phir pip install -r requirements.txt' : 'npm ci'));
  L.push('4. .env file banao .env.example se copy karke, aur values bharo.');
  if (/haan|yes/.test(db)) {
    L.push('5. Database: local Postgres/MySQL chalao (ya Docker se), phir migration: npm run migrate ya alembic upgrade head.');
    L.push('6. Seed data: npm run seed (test ke liye).');
  }
  L.push('7. Chalao: npm run dev (ya python manage.py runserver), browser me localhost:3000 kholo.');
  L.push('8. Test chalao: npm test - sab pass ho to setup theek hai.');
  L.push('');
  L.push('Atakne par (is order me dekho):');
  L.push('  - Node/Python ka version galat - sabse aam wajah.');
  L.push('  - .env missing ya value khaali.');
  L.push('  - Port pehle se busy (3000) - doosra port lo.');
  L.push('  - Database nahi chal raha - service start karo, password check karo.');
  L.push('  - Purana lock file - npm ci fail ho to npm install se try karo, par lock file commit karo.');
  L.push('');
  L.push('Setup ke baad README me likh do jo tumne kiya - agla banda (ya tum 3 mahine baad) time bachaoge.');
  return L.join('\n');
});
auto('test-flaky-fix', 'Test kabhi pass kabhi fail', 'Test ek baar pass, ek baar fail - wajah dhoondhne ka tareeka.', v => {
  const src = String(v);
  const L = ['Flaky test check:', ''];
  const issues = [];
  if (/setTimeout|sleep|wait\(/i.test(src)) issues.push('sleep/setTimeout se intezar - machine slow ho to fail. Event ya condition ka intezar karo (waitFor).');
  if (/Date\.now|new Date\(\)|Math\.random/i.test(src)) issues.push('test me asli time ya random - har run me alag. Time/random ko fix (mock) karo.');
  if (/order by|sort/i.test(src) === false && /\.find\(|\[0\]/.test(src)) issues.push('list ka pehla item maan kar test - order badal jata hai. Id se dhoondho ya sort karo.');
  if (/localhost|127\.0\.0\.1|http:\/\//i.test(src)) issues.push('network call test me hai - server band ho to fail. Mock karo ya test container me chalao.');
  if (/beforeAll|beforeEach/i.test(src) === false) issues.push('setup/cleanup nahi hai - ek test ka data doosre ko kharab karta hai.');
  if (/delete|truncate|drop/i.test(src) && /after/i.test(src) === false) issues.push('delete ke baad cleanup nahi - doosri baar chalane par data nahi milta.');
  if (/await/.test(src) === false && /async|fetch|query/i.test(src)) issues.push('async kaam ka intezar (await) nahi - test pehle hi aage badh jata hai.');
  if (issues.length) { L.push('Sambhavit wajah:'); issues.forEach(x => L.push('  - ' + x)); }
  else L.push('Saaf wajah nahi dikhi - neeche ka tareeka apnao.');
  L.push('');
  L.push('Pakadne ka tareeka:');
  L.push('  1. Test 10 baar chalao: for i in 1..10; npm test -- file.test.js; done');
  L.push('  2. Fail hone par poora error aur screenshot/log rakho.');
  L.push('  3. Akela chalao - akele pass aur poore suite me fail = doosre test ka asar (shared data).');
  L.push('  4. --runInBand (ek saath na chalao) se test karo - parallel chalne me port/data takrate hain.');
  L.push('  5. Machine slow karke dekho (CPU load) - timing wali dikkat turant dikh jati hai.');
  L.push('');
  L.push('Niyam: flaky test ko "baad me dekhenge" mat chhodo aur skip mat karo - team us test par bharosa karna chhod deti hai, phir asli bug chhoot jata hai.');
  return L.join('\n');
});
auto('git-bisect-steps', 'Kab se toota', 'Kabhi chal raha tha, ab toota hai - kaunsa commit galti laya, dhoondho.', v => {
  let good = '', bad = '';
  lines(v).forEach(l => {
    let m = l.match(/^(good|sahi|pehle)\s*\|?\s*(\S+)/i); if (m) { good = m[2].trim(); return; }
    m = m || l.match(/^(bad|galat|ab)\s*\|?\s*(\S+)/i); if (m) { bad = m[2].trim(); return; }
  });
  const L = ['Bisect' + (good ? ' | good: ' + good : '') + (bad ? ' | bad: ' + bad : ''), ''];
  L.push('Steps:');
  L.push('  1. git bisect start');
  L.push('  2. git bisect bad ' + (bad || '(abhi wala commit - khali chhodo to HEAD)'));
  L.push('  3. git bisect good ' + (good || '<purana commit jahan sab theek tha>'));
  L.push('  4. Git beech ka commit checkout karega. Test chalao:');
  L.push('     - Theek chala -> git bisect good');
  L.push('     - Toota -> git bisect bad');
  L.push('  5. Aise 5-8 step me galti wala commit mil jayega (100 commit bhi ho to).');
  L.push('  6. Khatam hone par: git bisect reset (warna tum purane commit par atke rahoge)');
  L.push('');
  L.push('Commit dhoondhne ka jaldi tareeka:');
  L.push('  - git log --oneline -20 dekh lo - naam se hi pata chal jata hai.');
  L.push('  - Kis file me dikkat hai pata ho to: git log -p -- path/to/file');
  L.push('  - Kisi line ko kisne badla: git blame path/to/file (line number dekho).');
  L.push('  - Kaam karne wala test hai to: git bisect run npm test -- file.test.js (khud chalta rahega).');
  L.push('');
  L.push('Dhyan: bisect ke waqt node_modules/build dobara install karna pad sakta hai. node_modules ko git me na rakho, aur bisect ke baad reset karna mat bhoolo.');
  return L.join('\n');
});
auto('cron-missed-run', 'Job chhoot gaya', 'Cron ya scheduled job na chale - wajah aur catch-up ka plan.', v => {
  let every = '', missed = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(har|every|gap)\s*\|?\s*(.+)$/i); if (m) { every = m[2].trim(); return; }
    m = m || l.match(/^(chhoot|missed|kitne)\s*\|?\s*(\d+)/i); if (m) { missed = Number(m[2]); return; }
  });
  const L = ['Scheduled job' + (every ? ' | har ' + every : '') + (missed ? ' | ' + missed + ' baar chhoota' : ''), ''];
  L.push('Kyun chhootta hai (aam wajah):');
  L.push('  1. Server restart / deploy ke waqt job ka waqt nikal gaya.');
  L.push('  2. Server sota hai (free tier) - jaagte hi job nahi chalta.');
  L.push('  3. Do server chal rahe hain aur dono ne job chalaya (double run) ya lock ki wajah se skip.');
  L.push('  4. Job fail hua par error kahin dikha nahi.');
  L.push('  5. Timezone gadbad - UTC me likha, IST me socha.');
  L.push('');
  L.push('Pakka tareeka (catch-up):');
  L.push('  1. Har job ke liye ek "last_run" record rakho (DB table me: job naam, last_run_at, status).');
  L.push('  2. Job shuru hote hi dekho: last_run se ab tak ka gap hai? Gap ho to chhoote hue kaam ek baar chalao.');
  L.push('  3. Job ke andar se "aaj ka kaam" nikalo - "ab se 1 ghanta pehle ka kaam" - taaki late chalne par bhi sahi data mile.');
  L.push('  4. Lock lagao (DB row ya file) taaki do jagah se ek saath na chale.');
  L.push('  5. Fail hone par retry, aur 3 fail ke baad alert (email/message).');
  L.push('');
  L.push('Test: job ka waqt 5 minute aage-peeche karke dekho, server restart karke dekho, aur do baar ek saath chala kar dekho ki duplicate na bane.');
  if (missed) L.push('');
  if (missed) L.push(missed + ' baar chhoota hai - data ka gap check karo (mahine ki report me khaali din?) aur ek baar catch-up chala kar bharo.');
  return L.join('\n');
});
auto('data-export-delete-steps', 'User ka data maango', 'Koi user apna data maange ya delete karwaye - kya karna hai.', v => {
  let what = 'export';
  lines(v).forEach(l => {
    let m = l.match(/^(kya|request|maang)\s*\|?\s*(export|delete|correction)/i); if (m) { what = m[2].toLowerCase(); return; }
  });
  const L = ['User data request: ' + what, ''];
  if (what === 'export') {
    L.push('Export (user ko uski copy dena):');
    L.push('  1. Pehchan confirm karo - email/OTP se, kisi ke kehne par kisi ka data na do.');
    L.push('  2. Kaunsa data: profile, orders, messages, payment history, settings.');
    L.push('  3. Format: JSON ya CSV (machine se padhne layak) - PDF sirf insaan ke liye.');
    L.push('  4. Doosron ka data hata do (jaise chat me doosre user ke messages) - sirf uska hissa.');
    L.push('  5. Password, token aur internal note export me na jayein.');
    L.push('  6. Link 24-48 ghante me expire karo, aur ek hi baar download ho.');
  } else if (what === 'delete') {
    L.push('Delete (account/delete request):');
    L.push('  1. Pehchan confirm karo, aur likhit confirmation lo ("haan, delete karo").');
    L.push('  2. 7-14 din ka grace period rakho - galti se delete hone se bachne ke liye, aur user ko batao.');
    L.push('  3. Kya delete hoga: profile, content, settings. Kya rahega: payment records (kanooni), fraud logs.');
    L.push('  4. Backup se bhi hatao ya backup 30 din me expire ho - warna delete adhura hai.');
    L.push('  5. Doosri jagah (analytics, email list, support tool) se bhi hatao - sabse zyada bhoolne wali jagah.');
    L.push('  6. User ko likhit me confirm karo ki delete ho gaya.');
  } else {
    L.push('Correction (galat data theek karna):');
    L.push('  1. Kaunsa field galat hai, user se likhit me lo.');
    L.push('  2. Proof maango (jaise naam change ke liye document).');
    L.push('  3. Badlav karo, aur jahan-jahan copy hai wahan bhi (cache, search index, email list).');
    L.push('  4. Confirm karke batao kya badla.');
  }
  L.push('');
  L.push('Sab ke liye:');
  L.push('  - Request ka record rakho (kab aayi, kab poori hui) - audit ke liye.');
  L.push('  - 30 din ke andar jawab dena aam niyam hai.');
  L.push('  - Data ka naksha banao: user ka data kin-kin tables aur services me hai. Iske bina delete/export adhura reh jata hai.');
  return L.join('\n');
});
auto('log-rotation-plan', 'Log ka size', 'Log file bahut badh rahi hai - rotation aur kitna rakhein.', v => {
  let perDay = 0, keep = 30;
  lines(v).forEach(l => {
    let m = l.match(/^(roz|perday|daily|size)\s*\|?\s*(\d+)/i); if (m) { perDay = Number(m[2]); return; }
    m = m || l.match(/^(rakho|keep|din)\s*\|?\s*(\d+)/i); if (m) { keep = Number(m[2]); return; }
  });
  const L = ['Log rotation' + (perDay ? ' | ' + perDay + ' MB roz' : '') + ' | ' + keep + ' din rakhna', ''];
  if (perDay) {
    L.push('Andaaza: mahine me ' + (perDay * 30) + ' MB, saal me ' + Math.round(perDay * 365 / 1024) + ' GB (rotation ke bina).');
    L.push('');
  }
  L.push('Server par (Linux, logrotate):');
  L.push('  /etc/logrotate.d/myapp me:');
  L.push('    /var/log/myapp.log {');
  L.push('      daily');
  L.push('      rotate ' + keep);
  L.push('      size 50M');
  L.push('      compress');
  L.push('      missingok');
  L.push('      notifempty');
  L.push('      copytruncate');
  L.push('    }');
  L.push('');
  L.push('Niyam:');
  L.push('  1. Roz ek file, aur compress (gzip se 80-90% chhota).');
  L.push('  2. ' + keep + ' din rakho - usse purana archive (S3/disk) me daalo ya delete.');
  L.push('  3. Disk bharne ka khatra: log disk par 70% se zyada na hone do - disk full hone par app band ho jata hai.');
  L.push('  4. Error log aur access log alag rakho - error wala lamba rakho, access chhota.');
  L.push('');
  L.push('App me:');
  L.push('  - Har request ka poora body na likho - size ek din me GB ho jata hai.');
  L.push('  - Debug log production me band karo (LOG_LEVEL=info).');
  L.push('  - Bade/duplicate messages ko rate-limit karo.');
  L.push('  - Cloud (Vercel/Render) par log khud rotate hote hain, par retention kam hota hai - zaroori error apne DB me bhi save karo.');
  return L.join('\n');
});
auto('git-hooks-setup', 'Commit se pehle check', 'Commit se pehle lint aur secret check chalane ke steps.', v => {
  let type = '';
  lines(v).forEach(l => {
    let m = l.match(/^(type|project|kism)\s*\|?\s*(.+)$/i); if (m) { type = m[2].toLowerCase(); return; }
  });
  const node = /python/.test(type) ? false : true;
  const L = ['Pre-commit hooks' + (type ? ' (' + type + ')' : ''), ''];
  if (node) {
    L.push('Node project:');
    L.push('  1. npm i -D husky lint-staged');
    L.push('  2. npx husky init');
    L.push('  3. .husky/pre-commit me: npx lint-staged');
    L.push('  4. package.json me lint-staged: { "*.js": ["eslint --fix", "prettier --write"] }');
  } else {
    L.push('Python project:');
    L.push('  1. pip install pre-commit');
    L.push('  2. .pre-commit-config.yaml banao (ruff, black, detect-secrets).');
    L.push('  3. pre-commit install');
  }
  L.push('');
  L.push('Kya check karana chahiye (fast wale, 10 second se kam):');
  L.push('  - Lint / format (jo galti machine pakad le, insaan na dekhe).');
  L.push('  - Secret scan (.env, key, token commit na ho).');
  L.push('  - Bade file ka check (5 MB se bada file commit na ho).');
  L.push('  - Chhota type check (bade project me sirf changed file).');
  L.push('Test poore suite ko pre-commit me na daalo - 2 minute lagega aur log --no-verify se bypass kar denge.');
  L.push('');
  L.push('Niyam:');
  L.push('  - Hook bypass (--no-verify) sirf emergency me, aur baad me theek karo.');
  L.push('  - CI me bhi wahi check chalao - hook local hai, CI pakka hai.');
  L.push('  - Hook secret na rakhe (koi bhi padh sakta hai).');
  L.push('  - Purani commit me secret chala gaya ho to hook se nahi rukega - key rotate karo.');
  return L.join('\n');
});
auto('api-health-endpoint', 'Health check URL', 'Server zinda hai ya nahi - health endpoint ka design.', v => {
  let deps = '';
  lines(v).forEach(l => {
    let m = l.match(/^(deps|depend|cheezein)\s*\|?\s*(.+)$/i); if (m) { deps = m[2].trim(); return; }
  });
  const L = ['Health endpoint:', ''];
  L.push('Do alag endpoint rakho:');
  L.push('  1. /healthz - "main zinda hoon" (kuch check nahi, sirf 200). Load balancer isko har 10 second dekhta hai, isliye halka rakho.');
  L.push('  2. /readyz - "main kaam kar sakta hoon" (DB, cache, ' + (deps || 'bahar ki service') + ' check karo). Deploy ke baad traffic tab bhejo.');
  L.push('');
  L.push('Jawab aisa do:');
  L.push('  { "status": "ok", "checks": { "db": "ok", "cache": "ok" }, "version": "1.3.0", "time": "2026-12-13T00:00:00Z" }');
  L.push('  Sab theek: 200. Kuch toota: 503 (par 500 nahi - 500 ka matlab "mera code crash hua").');
  L.push('');
  L.push('Niyam:');
  L.push('  - Har check par timeout (1-2 second) - warna health endpoint khud atak jata hai.');
  L.push('  - Health endpoint me login na maango (monitoring tool login nahi karta), par poora internal data bhi na dikhao - sirf ok/fail.');
  L.push('  - DB check sasta rakho: SELECT 1, poori table scan nahi.');
  L.push('  - Cache/memory me 5-10 second ka result rakho - bar-bar aane wali request se DB par bojh na pade.');
  L.push('  - Version aur uptime time do - deploy ke baad pata chalta hai naya code chala ya nahi.');
  L.push('');
  L.push('Deploy ke baad: /readyz ok hone ke baad hi purana version band karo. Isse user ko error page nahi dikhta.');
  return L.join('\n');
});
