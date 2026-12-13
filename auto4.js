/* Zama OS - AI-shaped features that work today with rules, ready for a model later */
auto('explain-report', 'Test report samjhao', 'Test report paste karo - aasan bhasha me: kya fail hua, kitna serious, pehle kya theek karo. Jo line samajh na aaye, woh alag dikhegi.', v => {
  const t = String(v);
  const FAILW = /^(fail|failed|fail\.|not ok|no|kharab|x|✗|❌)$/i;
  const PASSW = /^(pass|passed|pass\.|ok|yes|theek|✓|✅)$/i;
  const checks = [];        // {name, status}
  const unknown = [];       // lines we could not read
  const seen = new Map();   // name -> [statuses]
  const add = (name, status) => {
    name = name.replace(/^[\s\-*•·]+|[\s\-*•·:.—–]+$/g, '').trim();
    if (!name) return;
    const k = name.toLowerCase();
    if (!seen.has(k)) { seen.set(k, []); checks.push({ name, key: k }); }
    seen.get(k).push(status);
  };
  t.split('\n').map(l => l.trim()).filter(Boolean).forEach(line => {
    let m, hit = false;
    // "name: FAIL"  |  "name - fail"  |  "name = fail"
    if ((m = line.match(/^[-*•]?\s*(.+?)\s*[:=\-–—]\s*(fail(?:ed)?|pass(?:ed)?|ok|not ok|no|yes|kharab|theek|✓|✗|✅|❌)\b\.?$/i))) {
      add(m[1], FAILW.test(m[2]) ? 'fail' : 'pass'); hit = true;
    }
    // "FAIL: name"  |  "✗ name"
    if (!hit && (m = line.match(/^[-*•]?\s*(fail(?:ed)?|pass(?:ed)?|ok|not ok|✓|✗|✅|❌)\s*[:=\-–]\s*(.+)$/i))) {
      add(m[2], FAILW.test(m[1]) ? 'fail' : 'pass'); hit = true;
    }
    // "[High] name" / "[Medium] name" -> a bug line, counts as fail
    if (!hit && (m = line.match(/^\s*(\d+[.)])?\s*\[(high|medium|low)\]\s*(.+)$/i))) {
      add(m[3], 'fail'); hit = true;
    }
    // "name ✓" / "name ✗" (symbol at the end)
    if (!hit && (m = line.match(/^[-*•]?\s*(.+?)\s*([✓✅✗❌])$/))) {
      add(m[1], /[✓✅]/.test(m[2]) ? 'pass' : 'fail'); hit = true;
    }
    // "1. name ... FAIL" anywhere
    if (!hit && /\b(fail(?:ed)?|✗|❌)\b/i.test(line)) {
      add(line.replace(/\b(fail(?:ed)?|✗|❌)\b/gi, '').replace(/^\d+[.)]\s*/, ''), 'fail'); hit = true;
    }
    if (!hit && /\b(pass(?:ed)?|✓|✅)\b/i.test(line)) {
      add(line.replace(/\b(pass(?:ed)?|✓|✅)\b/gi, '').replace(/^\d+[.)]\s*/, ''), 'pass'); hit = true;
    }
    if (!hit) unknown.push(line);
  });
  const fails = [], passes = [], conflicts = [];
  checks.forEach(c => {
    const st = seen.get(c.key);
    const isFail = st.includes('fail'), isPass = st.includes('pass');
    if (isFail && isPass) { conflicts.push(c.name); fails.push(c.name); }
    else if (isFail) fails.push(c.name);
    else if (isPass) passes.push(c.name);
  });
  const high = (t.match(/\[high\]|\bhigh\b/gi) || []).length;
  const medium = (t.match(/\[medium\]|\bmedium\b/gi) || []).length;
  const L = [];
  L.push('Aasan bhasha me:');
  L.push(fails.length ? 'Ye cheezein kharab hain: ' + fails.join(', ') + '.' : (checks.length ? 'Koi cheez FAIL nahi hui.' : 'Is report me koi pass/fail line nahi mili.'));
  if (passes.length) L.push('Ye theek chali: ' + passes.join(', ') + '.');
  if (conflicts.length) L.push('Dhyan do: ek hi cheez do baar alag-alag likhi hai (pass aur fail) - ' + conflicts.join(', ') + '. Fail maan liya hai.');
  L.push('');
  L.push('Kitna serious: ' + (high ? 'zyada' : medium ? 'thoda' : fails.length ? 'kam' : 'koi problem nahi') +
    (high ? ' - ' + high + ' high bug' : '') + (medium ? ', ' + medium + ' medium bug' : '') + '.');
  if (unknown.length) {
    L.push('');
    L.push('Ye lines samajh nahi aayi (inhe khud dekh lo, chhoot na jaye):');
    unknown.slice(0, 8).forEach((u, i) => L.push('  ' + (i + 1) + '. ' + u.slice(0, 80)));
    if (unknown.length > 8) L.push('  ...aur ' + (unknown.length - 8) + ' lines.');
  }
  L.push('');
  L.push('Pehle kya karo:');
  let step = 1;
  if (high) L.push(step++ + '. High bug theek karo (yahi sabse pehle).');
  if (fails.length) L.push(step++ + '. ' + fails[0] + ' dobara test karo.');
  if (unknown.length) L.push(step++ + '. Jo lines samajh nahi aayi, unka format saaf karo (jaise: Naam: pass / Naam: fail).');
  if (step === 1) L.push('1. Agla feature banao, ya agla build test karo.');
  L.push('');
  L.push('Yaad rakho: ye raay rule se bani hai (report ke shabd padh kar), AI model se nahi.');
  return L.join('\n');
});

auto('site-plan', 'App ya site ka plan', 'Kya banana hai batao - kaunse page, kaunse section, kaunsi files aur pehle hafte ka kaam.', v => {
  const idea = String(v).trim();
  const t = idea.toLowerCase();
  const isApp = /app|android|apk|mobile/.test(t);
  const isShop = /shop|store|sell|dukan|order|cart/.test(t);
  const isBlog = /blog|story|kahani|article|post/.test(t);
  const pages = isApp ? ['Home', 'Kaam ka screen', 'Settings', 'About'] : ['Home', ...(isShop ? ['Shop', 'Item page', 'Cart', 'Order done'] : []), ...(isBlog ? ['Posts', 'Post page'] : []), 'About', 'Contact'];
  const files = isApp ? ['main.dart / index.js', 'screens/', 'theme.css', 'data.js', 'README.md'] : ['index.html', 'style.css', 'app.js', 'data.json', 'README.md'];
  const week = [
    'Din 1: kaagaz par 3 screen banao - kaun kya dekhega',
    'Din 2: rang (5 colour) aur font tay karo',
    'Din 3: pehla page banao, mobile size me dekho',
    'Din 4: form ya list jo asli kaam kare',
    'Din 5: data save karo (browser me ya file me)',
    'Din 6: phone par kholo, jo toota wo theek karo',
    'Din 7: deploy karo aur link kisi ko bhejo'
  ];
  return 'Idea: ' + (idea || '(khali)') + '\n\n' +
    'Pages (' + pages.length + '):\n' + pages.map((p, i) => (i + 1) + '. ' + p).join('\n') + '\n\n' +
    'Files:\n' + files.map(f => '- ' + f).join('\n') + '\n\n' +
    'Pehla hafta:\n' + week.join('\n') + '\n\n' +
    'Isse aage: Zama OS ke "App aur website banane me madad" wale tools (colour palette, meta tags, deploy checklist) ek ek karke chalao.';
});
