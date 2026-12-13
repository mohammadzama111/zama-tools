/* Zama OS - batch 19: last numbered rows + new rows #127-#131 */
auto('prop-list', 'Prop list', 'Scene | props lines do - kaunse prop chahiye aur kahan, ek list ban jayegi.', v => {
  const L = ['Prop list:'], byScene = {}, all = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const props = (p[1] || '').split(',').map(s => s.trim()).filter(Boolean);
    byScene[p[0]] = props;
    props.forEach(x => { all[x] = (all[x] || 0) + 1; });
  });
  const scenes = Object.keys(byScene);
  if (!scenes.length) { L.push('  Format: Scene 1 | chair, lamp'); return L.join('\n'); }
  scenes.forEach(s => L.push('  ' + s + ': ' + (byScene[s].join(', ') || '(kuch nahi)')));
  const items = Object.keys(all);
  L.push('');
  L.push('  Total prop: ' + items.length);
  const many = Object.entries(all).filter(([, n]) => n > 1);
  if (many.length) L.push('  Do se zyada scene me: ' + many.map(([k, n]) => k + ' x' + n).join(', '));
  L.push('  Shoot se pehle: ' + items.slice(0, 10).join(', ') + (items.length > 10 ? ' ...' : ''));
  return L.join('\n');
});

auto('search-terms-report', 'Search terms report', 'Term | count lines do - top terms aur jinka result nahi aaya.', v => {
  const L = ['Search terms report:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ t: p[0], n });
  });
  if (!rows.length) { L.push('  Format: namaz | 42'); return L.join('\n'); }
  rows.sort((a, b) => b.n - a.n);
  const total = rows.reduce((a, r) => a + r.n, 0);
  L.push('  Terms: ' + rows.length + ' | total search: ' + total);
  L.push('  Top 5:');
  rows.slice(0, 5).forEach(r => L.push('  - ' + r.t + ': ' + r.n + ' (' + Math.round(r.n / total * 100) + '%)'));
  const zero = rows.filter(r => r.n === 0);
  if (zero.length) { L.push('  0 result (in par content banao):'); zero.slice(0, 8).forEach(r => L.push('  - ' + r.t)); }
  return L.join('\n');
});

auto('form-drop', 'Form drop alert', 'Step | count lines do - kahan log form chhod rahe hain, woh dikhega.', v => {
  const L = ['Form drop alert:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ s: p[0], n });
  });
  if (rows.length < 2) { L.push('  Kam se kam 2 step chahiye: Step 1 | 100'); return L.join('\n'); }
  L.push('  Steps: ' + rows.length);
  let worst = null;
  for (let i = 1; i < rows.length; i++) {
    const drop = rows[i - 1].n - rows[i].n;
    const pct = rows[i - 1].n ? Math.round(drop / rows[i - 1].n * 100) : 0;
    L.push('  ' + rows[i - 1].s + ' -> ' + rows[i].s + ': ' + drop + ' log gaye (' + pct + '%)');
    if (!worst || pct > worst.pct) worst = { s: rows[i].s, pct };
  }
  const overall = rows[0].n ? Math.round(rows[rows.length - 1].n / rows[0].n * 100) : 0;
  L.push('');
  L.push('  Shuru se aakhir tak: ' + overall + '% pahunche');
  L.push('  Sabse bada drop: ' + worst.s + ' par (' + worst.pct + '%) - wahi step pehle theek karo.');
  return L.join('\n');
});

auto('deploy-digest', 'Deploy history digest', 'Deploy | date | status lines do - fail deploys aur rollback ke candidate.', v => {
  const L = ['Deploy history digest:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    rows.push({ n: p[0], d: (p[1] || '').match(/\d{4}-\d{2}-\d{2}/)?.[0] || '', ok: /ok|success|pass|live/i.test(p[2] || '') });
  });
  if (!rows.length) { L.push('  Format: build-42 | 2026-12-12 | ok'); return L.join('\n'); }
  const fail = rows.filter(r => !r.ok);
  L.push('  Deploy: ' + rows.length + ' | fail: ' + fail.length + ' | pass rate: ' + Math.round((rows.length - fail.length) / rows.length * 100) + '%');
  if (fail.length) {
    L.push('  Fail wale:');
    fail.slice(-8).forEach(r => L.push('  - ' + r.n + (r.d ? ' (' + r.d + ')' : '')));
    const lastOk = rows.filter(r => r.ok).slice(-1)[0];
    L.push('  Rollback ke liye safe: ' + (lastOk ? lastOk.n : 'koi pass deploy nahi mila'));
  } else L.push('  Sab deploy pass.');
  return L.join('\n');
});

auto('spam-digest', 'Inbox spam digest', 'Message lines do (bhejne wala | subject) - spam aur asli ka count, simple shabdon se.', v => {
  const L = ['Inbox spam digest:'], spam = [], real = [];
  const spamWords = /(winner|prize|lakh|lottery|free money|click here|urgent|verify account|kyc|otp|loan approved|casino|bitcoin|investment)/i;
  lines(v).forEach(l => {
    if (!l.trim()) return;
    if (spamWords.test(l)) spam.push(l.slice(0, 50)); else real.push(l.slice(0, 50));
  });
  const total = spam.length + real.length;
  if (!total) { L.push('  Format: sender | subject'); return L.join('\n'); }
  L.push('  Total: ' + total + ' | spam jaise: ' + spam.length + ' (' + Math.round(spam.length / total * 100) + '%) | asli: ' + real.length);
  spam.slice(0, 8).forEach(s => L.push('  - ' + s));
  L.push('');
  L.push('  Dhyan: koi bhi message jisme OTP, password ya paisa maanga jaye - us par click na karo.');
  L.push('Yaad rakho: ye shabd dekh kar chala hai, asli spam filter nahi.');
  return L.join('\n');
});

auto('line-length', 'Line length check', 'Code paste karo - 100 akshar se lambi line line number ke saath milegi.', v => {
  const L = ['Line length check (100):'], hits = [];
  String(v).split('\n').forEach((l, i) => { if (l.length > 100) hits.push('  - line ' + (i + 1) + ': ' + l.length + ' akshar'); });
  L.push('  100 se lambi: ' + hits.length);
  hits.slice(0, 12).forEach(h => L.push(h));
  if (!hits.length) L.push('  Sab line theek hain.');
  L.push('');
  L.push('Yaad rakho: phone par 100 akshar se lambi line scroll karvati hai.');
  return L.join('\n');
});

auto('emoji-count', 'Emoji count check', 'Caption paste karo - kitne emoji hain aur kya zyada nahi ho gaye.', v => {
  const t = String(v), L = ['Emoji count:'];
  const emo = (t.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || []);
  const uniq = [...new Set(emo)];
  L.push('  Emoji: ' + emo.length + ' | alag-alag: ' + uniq.length);
  if (uniq.length) L.push('  ' + uniq.join(' '));
  if (emo.length > 12) L.push('  Bahut zyada - 6 se 8 par rakho, warna post spam lagta hai.');
  else if (!emo.length) L.push('  Ek bhi emoji nahi - ek ya do se post zinda lagta hai.');
  else L.push('  Ginti theek hai.');
  const words = t.split(/\s+/).filter(Boolean).length;
  if (words && emo.length >= 4 && emo.length / words > 0.5) L.push('  Shabdon ke hisaab se emoji zyada hain.');
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('date-format', 'Date format check', 'Date lines do - sab ek hi format me hain ya nahi (YYYY-MM-DD).', v => {
  const L = ['Date format check (YYYY-MM-DD):'], bad = [], ok = [];
  lines(v).forEach((l, i) => {
    const s = l.trim();
    if (!s) return;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) { if (isNaN(Date.parse(s))) bad.push('  - line ' + (i + 1) + ': ' + s + ' (date maujood nahi)'); else ok.push(s); }
    else bad.push('  - line ' + (i + 1) + ': "' + s.slice(0, 25) + '" -> ' + (s.match(/\d{1,4}[\/.-]\d{1,2}[\/.-]\d{1,4}/) ? 'YYYY-MM-DD me likho' : 'date jaisa nahi lagta'));
  });
  L.push('  Theek: ' + ok.length + ' | theek karni hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: 2026-12-12 (ek line me ek date)');
  L.push('');
  L.push('Yaad rakho: ek hi format rakhne se sorting aur hisaab dono theek rehte hain.');
  return L.join('\n');
});

auto('phone-format', 'Phone format check', 'Phone numbers do - 10 ank, bina +91, aur duplicate numbers pakde jayenge.', v => {
  const L = ['Phone format check:'], bad = [], ok = [], seen = {}, dup = [];
  lines(v).forEach(l => {
    const s = l.trim();
    if (!s) return;
    const digits = s.replace(/[^0-9]/g, '');
    const last10 = digits.slice(-10);
    if (last10.length !== 10) { bad.push('  - "' + s.slice(0, 20) + '": 10 ank nahi (' + digits.length + ')'); return; }
    if (/^\+/.test(s) || digits.length > 10) bad.push('  - "' + s.slice(0, 20) + '": +91 ya 0 hata do -> ' + last10);
    else ok.push(last10);
    if (seen[last10]) dup.push(last10 + ' do baar'); else seen[last10] = 1;
  });
  L.push('  Theek: ' + ok.length + ' | theek karni hai: ' + bad.length + ' | duplicate: ' + dup.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  dup.slice(0, 5).forEach(d => L.push('  - ' + d));
  L.push('');
  L.push('Yaad rakho: Indian mobile 10 ank ka hota hai; number kisi ko bhejna aapka kaam hai.');
  return L.join('\n');
});

auto('numbering-check', 'Numbering check', 'Number wali list paste karo - number toota, dohra ya tarteeb se bahar hai to milega.', v => {
  const L = ['Numbering check:'], nums = [], bad = [];
  lines(v).forEach(l => {
    const m = l.match(/^\s*(\d+)[.)]/);
    if (m) nums.push(Number(m[1]));
  });
  if (!nums.length) { L.push('  Number wali list nahi mili (jaise: 1. pehla).'); return L.join('\n'); }
  L.push('  Numbers: ' + nums.length + ' | pehla: ' + nums[0] + ' | aakhri: ' + nums[nums.length - 1]);
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === nums[i - 1]) bad.push('  - ' + nums[i] + ' do baar');
    else if (nums[i] < nums[i - 1]) bad.push('  - ' + nums[i - 1] + ' ke baad ' + nums[i] + ' (tarteeb tooti)');
    else if (nums[i] !== nums[i - 1] + 1) bad.push('  - ' + nums[i - 1] + ' ke baad ' + nums[i] + ' (beech ka number chhoota)');
  }
  L.push('  Masle: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length) L.push('  Numbering theek hai.');
  return L.join('\n');
});
