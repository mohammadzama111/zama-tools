/* Zama OS - batch 6 automations (rules, no keys, no network) */
auto('h1-count', 'H1 count', 'Page ka HTML paste karo - kis page me H1 zero hai ya ek se zyada, line number ke saath.', v => {
  const t = String(v), L = ['H1 count:'], found = [];
  const re = /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi;
  let m, n = 0;
  while ((m = re.exec(t))) { n++; found.push((m[1] || '').replace(/<[^>]+>/g, '').trim().slice(0, 50) || '(khaali)'); }
  L.push('  H1 mile: ' + n);
  if (!n) { L.push('  Ek bhi H1 nahi - page ko ek saaf H1 chahiye.'); L.push('  Kya karo: <h1>Mein heading</h1> sabse upar daalo.'); }
  else if (n === 1) L.push('  Theek hai: "' + found[0] + '"');
  else { L.push('  Ek se zyada H1 - search me confuse hota hai:'); found.forEach((f, i) => L.push('  ' + (i + 1) + '. ' + f)); L.push('  Kya karo: sirf pehla H1 rakho, baaki H2 banao.'); }
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('image-alt', 'Image alt check', 'HTML paste karo - jis img me alt nahi hai ya khaali hai, woh line number ke saath milegi.', v => {
  const t = String(v), L = ['Image alt check:'], bad = [], ok = [];
  const re = /<img\b[^>]*>/gi;
  let m, n = 0;
  while ((m = re.exec(t))) {
    n++;
    const tag = m[0];
    const alt = tag.match(/\balt\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const src = tag.match(/\bsrc\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const name = src ? (src[2] || src[3] || src[4] || '') : '(src nahi)';
    if (!alt) bad.push('  - ' + name + ': alt nahi hai');
    else if (!(alt[2] || alt[3] || alt[4] || '').trim()) bad.push('  - ' + name + ': alt khaali hai');
    else ok.push(name);
  }
  L.push('  Images: ' + n + ' | alt theek: ' + ok.length);
  if (!n) L.push('  Is HTML me koi img nahi mili.');
  else if (!bad.length) L.push('  Sab images me alt likha hai.');
  else { L.push('  Theek karni hai: ' + bad.length); bad.slice(0, 12).forEach(b => L.push(b)); if (bad.length > 12) L.push('  ...aur ' + (bad.length - 12)); }
  L.push('');
  L.push('Yaad rakho: ye rule se chala hai, AI se nahi.');
  return L.join('\n');
});

auto('todo-age', 'Todo age', 'TODO lines paste karo (date ke saath) - 30 din se purane TODO alag dikh jayenge.', v => {
  const t = String(v), L = ['Todo age:'], old = [], undated = [], fresh = [];
  const now = Date.now(), day = 86400000;
  lines(t).forEach(l => {
    if (!/todo/i.test(l)) return;
    const d = l.match(/(\d{4}-\d{2}-\d{2})|(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
    let ts = null;
    if (d) {
      if (d[1]) ts = Date.parse(d[1]);
      else { const y = d[4].length === 2 ? '20' + d[4] : d[4]; ts = Date.parse(y + '-' + d[3].padStart(2, '0') + '-' + d[2].padStart(2, '0')); }
    }
    const txt = l.replace(/^[-*\/\s#]+/, '').slice(0, 70);
    if (!ts || isNaN(ts)) undated.push(txt);
    else { const days = Math.floor((now - ts) / day); if (days >= 30) old.push(txt + '  (' + days + ' din purana)'); else fresh.push(txt + '  (' + days + ' din)'); }
  });
  L.push('  30 din se purane: ' + old.length);
  old.slice(0, 10).forEach(o => L.push('  - ' + o));
  if (fresh.length) { L.push('  Naye: ' + fresh.length); fresh.slice(0, 5).forEach(o => L.push('  - ' + o)); }
  if (undated.length) { L.push('  Bina date ke: ' + undated.length); undated.slice(0, 5).forEach(o => L.push('  - ' + o)); }
  if (!old.length && !fresh.length && !undated.length) L.push('  Koi TODO line nahi mili.');
  L.push('');
  L.push('Yaad rakho: date rule se gini hai, AI se nahi.');
  return L.join('\n');
});

auto('mistake-types', 'Mistake types', 'Galat sawalon ki list do - har topic me kitni galtiyan hui, sabse kamzor pehle.', v => {
  const L = ['Mistake types:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2 || !p[0]) return;
    const topic = p[0], kind = p[1] || 'samajh nahi aaya';
    map[topic] = map[topic] || { n: 0, kinds: {} };
    map[topic].n++; map[topic].kinds[kind] = (map[topic].kinds[kind] || 0) + 1;
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Koi line samajh nahi aayi. Format: Topic | galti ka type'); return L.join('\n'); }
  keys.sort((a, b) => map[b].n - map[a].n);
  L.push('  Sabse zyada galtiyan:');
  keys.slice(0, 5).forEach((k, i) => {
    const kinds = Object.entries(map[k].kinds).sort((a, b) => b[1] - a[1]).map(x => x[0] + ' x' + x[1]).join(', ');
    L.push('  ' + (i + 1) + '. ' + k + ' - ' + map[k].n + ' galti (' + kinds + ')');
  });
  L.push('');
  L.push('Pehla kaam: ' + keys[0] + ' ka basic dobara padho, phir 5 sawal usi topic ke.');
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});
