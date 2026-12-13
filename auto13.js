/* Zama OS - batch 13 automations (rules, no keys, no network) */
auto('apk-budget', 'APK size budget', 'Build ke naam aur size (MB) do - kaunsi build budget se bhaari hai, aur kitna badha.', v => {
  const L = ['APK size budget (60 MB):'], rows = [], bad = [];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const mb = Number((p[1] || p[0] || '').replace(/[^0-9.]/g, ''));
    if (isNaN(mb) || !mb) { bad.push('  - line ' + (i + 1) + ': size nahi mila'); return; }
    rows.push({ n: p[1] !== undefined ? p[0] : 'build ' + (i + 1), mb });
  });
  if (!rows.length) { L.push('  Format: build-42 | 48.5'); return L.join('\n'); }
  rows.forEach((r, i) => {
    const over = r.mb > 60;
    const prev = rows[i - 1];
    const diff = prev ? (r.mb - prev.mb) : 0;
    L.push('  ' + r.n + ': ' + r.mb.toFixed(1) + ' MB' + (over ? '  OVER budget by ' + (r.mb - 60).toFixed(1) : '  theek') + (prev ? (diff > 0 ? '  (+' + diff.toFixed(1) + ' pichli se)' : diff < 0 ? '  (' + diff.toFixed(1) + ' kam)' : '  (barabar)') : ''));
  });
  bad.slice(0, 5).forEach(b => L.push(b));
  L.push('');
  L.push('Yaad rakho: 60 MB ka budget rule hai; bhaari build 3 GB phone par install dheere karti hai.');
  return L.join('\n');
});

auto('crash-grouping', 'Crash grouping', 'Crash lines paste karo - ek jaisi crash ek saath gin kar sabse bada group pehle.', v => {
  const t = String(v), L = ['Crash grouping:'], groups = {};
  lines(t).forEach(l => {
    const m = l.match(/([A-Za-z_$][A-Za-z0-9_.$]*(?:Exception|Error|error|exception))/);
    const key = m ? m[1] : (l.split(/[:(]/)[0] || l).trim().slice(0, 40);
    if (!key) return;
    groups[key] = groups[key] || { n: 0, sample: l.slice(0, 70) };
    groups[key].n++;
  });
  const keys = Object.keys(groups).sort((a, b) => groups[b].n - groups[a].n);
  if (!keys.length) { L.push('  Koi crash line nahi mili.'); return L.join('\n'); }
  L.push('  Alag crash: ' + keys.length + ' | total lines: ' + keys.reduce((a, k) => a + groups[k].n, 0));
  keys.slice(0, 8).forEach((k, i) => L.push('  ' + (i + 1) + '. ' + k + ' x' + groups[k].n + '  |  ' + groups[k].sample));
  L.push('');
  L.push('Pehla kaam: ' + keys[0] + ' theek karo - sabse zyada log usi par atke hain.');
  L.push('Yaad rakho: ye naam se group kiya hai; asli wajah stack trace me neeche hoti hai.');
  return L.join('\n');
});

auto('commit-lint', 'Commit message check', 'Commit messages paste karo - lamba, khaali ya bina type wala message pakda jayega.', v => {
  const L = ['Commit message check:'], bad = [], ok = [];
  lines(v).forEach((l, i) => {
    const s = l.replace(/^[-*\d.)\s]+/, '').trim();
    if (!s) return;
    const probs = [];
    if (s.length > 72) probs.push('72 akshar se lamba');
    if (!/^(feat|fix|docs|chore|refactor|test|style|perf)(\(.+\))?!?:/i.test(s)) probs.push('type nahi (feat:/fix:/docs: likho)');
    if (/^(update|changes|stuff|fix|done|wip)\.?$/i.test(s)) probs.push('message se pata nahi chalta kya badla');
    if (probs.length) bad.push('  - ' + (i + 1) + '. "' + s.slice(0, 40) + '" -> ' + probs.join(', '));
    else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | theek karni hai: ' + bad.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Koi message nahi mila.');
  L.push('');
  L.push('Yaad rakho: ye format rule hai; message ka matlab aap hi sahi likh sakte ho.');
  return L.join('\n');
});

auto('readme-check', 'README check', 'README paste karo - kaunsa hissa chhoot raha hai (naam, chalane ka tarika, license), list mil jayegi.', v => {
  const t = String(v), L = ['README check:'], missing = [];
  const need = [[/^#\s+\S+/m, 'Naam (ek # heading)'], [/install|npm i|chala|chalao|chalane|kholo|start|run|setup/i, 'Chalane ka tarika'], [/what|kya|about|bare me/i, 'Ye kya hai (2 line)'], [/license|MIT|Apache/i, 'License'], [/contact|sampark|email/i, 'Contact'], [/screenshot|image|!\[/i, 'Ek screenshot']];
  need.forEach(([re, label]) => { if (!re.test(t)) missing.push('  - ' + label); });
  L.push('  Kami: ' + missing.length);
  missing.forEach(m => L.push(m));
  if (!missing.length) L.push('  Sab zaroori hisse maujood hain.');
  L.push('  Lambai: ' + t.trim().split('\n').length + ' line');
  L.push('');
  L.push('Yaad rakho: ye shabd dhoondhta hai, padh kar samajhna aapka kaam hai.');
  return L.join('\n');
});

auto('dependency-pin', 'Dependency pin check', 'Dependencies ki lines do (naam | version) - jo bina pin ke hain (^, ~, latest, *) woh milegi.', v => {
  const L = ['Dependency pin check:'], loose = [], pinned = [];
  lines(v).forEach(l => {
    const p = l.replace(/^[-*]\s*/, '').trim();
    const m = p.match(/["']?([@a-z0-9._\/-]+)["']?\s*[:@]?\s*["']?([~^]?[\d.*x]+|latest|\*)?/i);
    if (!m) return;
    const name = m[1], ver = m[2] || '';
    if (!ver || /^[~^*]|latest/i.test(ver)) loose.push('  - ' + name + (ver ? ': ' + ver : ': version nahi'));
    else pinned.push(name + '@' + ver);
  });
  L.push('  Pin: ' + pinned.length + ' | loose: ' + loose.length);
  loose.slice(0, 12).forEach(x => L.push(x));
  if (!loose.length && !pinned.length) L.push('  Koi dependency line nahi mili.');
  L.push('');
  L.push('Yaad rakho: pin karna rule hai - bina pin ke kal apne aap badal sakta hai. Update karna ho to jaan-boojh kar karo.');
  return L.join('\n');
});

auto('json-to-csv', 'JSON to CSV', 'JSON array (objects) paste karo - CSV table ban jayegi, columns sab objects se.', v => {
  let data;
  try { data = JSON.parse(String(v)); } catch (e) { return 'JSON theek nahi hai: ' + (e.message || 'parse fail') + '\nPehla akshar "[" ya "{" hona chahiye.'; }
  if (!Array.isArray(data)) data = [data];
  if (!data.length) return 'Array khaali hai.';
  const cols = [];
  data.forEach(o => Object.keys(o || {}).forEach(k => { if (!cols.includes(k)) cols.push(k); }));
  const esc = x => { const s = x === null || x === undefined ? '' : (typeof x === 'object' ? JSON.stringify(x) : String(x)); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const L = ['CSV (' + data.length + ' row, ' + cols.length + ' column):', cols.join(',')];
  data.slice(0, 200).forEach(o => L.push(cols.map(c => esc((o || {})[c])).join(',')));
  if (data.length > 200) L.push('# ...aur ' + (data.length - 200) + ' row (yahan sirf pehli 200)');
  L.push('');
  L.push('Yaad rakho: ye JSON ko table me badla hai, AI se nahi.');
  return L.join('\n');
});

auto('answer-check', 'Numeric answer check', 'Sawal | aapka jawab | sahi jawab - score aur galat list mil jayegi.', v => {
  const L = ['Numeric answer check:'], wrong = [];
  let n = 0, right = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const a = Number(p[1].replace(/[^0-9.-]/g, '')), b = Number(p[2].replace(/[^0-9.-]/g, ''));
    if (isNaN(a) || isNaN(b)) return;
    n++;
    if (Math.abs(a - b) < 0.001) right++;
    else wrong.push('  - ' + p[0].slice(0, 40) + ': aapka ' + a + ', sahi ' + b);
  });
  if (!n) { L.push('  Format: sawal | aapka jawab | sahi jawab'); return L.join('\n'); }
  L.push('  Sahi: ' + right + ' / ' + n + '  (' + Math.round(right / n * 100) + '%)');
  if (wrong.length) { L.push('  Galat:'); wrong.slice(0, 10).forEach(w => L.push(w)); L.push('  In sawalon ko dobara karo, phir agla test.'); }
  else L.push('  Sab sahi - agla topic lo.');
  L.push('');
  L.push('Yaad rakho: ye jod-ghat rule se check hua hai, AI se nahi.');
  return L.join('\n');
});
