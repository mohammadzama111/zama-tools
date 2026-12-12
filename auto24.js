/* Zama OS - batch 24: new unique rows #166-#174 */
auto('alt-length', 'Alt text length', 'HTML paste karo - alt text bahut lamba ya bahut chhota hai to milega.', v => {
  const t = String(v), L = ['Alt text length:'], bad = [], ok = [];
  const re = /<img\b[^>]*>/gi; let m;
  while ((m = re.exec(t))) {
    const tag = m[0];
    const alt = (tag.match(/\balt\s*=\s*("([^"]*)"|'([^']*)')/i) || []);
    const val = (alt[2] || alt[3] || '').trim();
    const src = (tag.match(/\bsrc\s*=\s*["']([^"']+)/i) || [])[1] || '(src nahi)';
    if (!val) { bad.push('  - ' + src.slice(0, 35) + ': alt khaali'); continue; }
    if (val.length > 125) bad.push('  - ' + src.slice(0, 30) + ': alt ' + val.length + ' akshar - chhota karo (125 tak)');
    else if (val.length < 5) bad.push('  - ' + src.slice(0, 30) + ': alt bahut chhota (' + val.length + ')');
    else ok.push(val);
  }
  L.push('  Theek: ' + ok.length + ' | theek karna hai: ' + bad.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Is HTML me img nahi mili.');
  L.push('');
  L.push('Yaad rakho: alt wo baat batata hai jo tasveer dikhati hai - file ka naam nahi.');
  return L.join('\n');
});

auto('title-h1-match', 'Title vs H1', 'HTML do - title aur H1 milte hain ya nahi.', v => {
  const t = String(v), L = ['Title vs H1:'];
  const title = (t.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  const h1 = (t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1];
  if (!title) L.push('  <title> nahi mila.');
  if (!h1) L.push('  <h1> nahi mila.');
  if (!title || !h1) return L.join('\n');
  const clean = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const a = clean(title), b = clean(h1);
  const wa = new Set(a.toLowerCase().split(' ').filter(Boolean)), wb = new Set(b.toLowerCase().split(' ').filter(Boolean));
  let same = 0; wa.forEach(w => { if (wb.has(w)) same++; });
  const sim = Math.round(same / Math.max(1, Math.max(wa.size, wb.size)) * 100);
  L.push('  Title: ' + a.slice(0, 70));
  L.push('  H1: ' + b.slice(0, 70));
  L.push('  Milta hai: ' + sim + '%');
  if (sim < 40) L.push('  Alag hai - search me page ka matlab clear nahi hota. H1 ko title ke qareeb lao.');
  else L.push('  Theek hai.');
  L.push('');
  L.push('Yaad rakho: bilkul same zaroori nahi, par ek jaisa matlab hona chahiye.');
  return L.join('\n');
});

auto('duplicate-meta', 'Duplicate meta', 'Page | description lines do - do page par ek hi description hai to milega.', v => {
  const L = ['Duplicate meta:'], map = {}, dup = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2 || !p[0]) return;
    const k = (p[1] || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!k) return;
    if (map[k]) dup.push('  - "' + k.slice(0, 40) + '" -> ' + map[k] + ' aur ' + p[0]); else map[k] = p[0];
  });
  L.push('  Descriptions: ' + Object.keys(map).length + ' | duplicate: ' + dup.length);
  dup.slice(0, 10).forEach(d => L.push(d));
  if (!dup.length) L.push('  Har page ka description alag hai.');
  else L.push('  Kya karo: duplicate description search me nuksan deta hai - har page ka apna likho.');
  return L.join('\n');
});

auto('placeholder-text', 'Placeholder text finder', 'HTML ya text paste karo - lorem ipsum, "yahan likho" jaisa chhoota text milega.', v => {
  const t = String(v), L = ['Placeholder text finder:'], hits = [];
  const pats = [/lorem ipsum/i, /\bdolor sit amet\b/i, /yahan likho/i, /text here/i, /your (text|content) here/i, /\bxxx+\b/i, /\bTODO\b/i, /\bTBD\b/i, /\bplaceholder\b/i, /\bcoming soon\b/i];
  t.split('\n').forEach((l, i) => {
    if (pats.some(p => p.test(l))) hits.push('  - line ' + (i + 1) + ': ' + l.trim().slice(0, 60));
  });
  L.push('  Mile: ' + hits.length);
  hits.slice(0, 12).forEach(h => L.push(h));
  if (!hits.length) L.push('  Koi placeholder nahi mila.');
  else L.push('  Kya karo: ye text user ko dikhta hai - asli content se badlo.');
  return L.join('\n');
});

auto('content-length', 'Content length', 'Page | shabd lines do - kaunse page par bahut kam ya bahut zyada content hai.', v => {
  const L = ['Content length:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ p: p[0], n });
  });
  if (!rows.length) { L.push('  Format: /books.html | 850'); return L.join('\n'); }
  const avg = rows.reduce((a, r) => a + r.n, 0) / rows.length;
  rows.sort((a, b) => a.n - b.n);
  L.push('  Pages: ' + rows.length + ' | average: ' + Math.round(avg) + ' shabd');
  rows.forEach(r => L.push('  - ' + r.p + ': ' + r.n + (r.n < 150 ? '  (bahut kam - patla page)' : r.n > avg * 3 ? '  (bahut zyada - tod do)' : '')));
  L.push('');
  L.push('Yaad rakho: 150 shabd se kam page search me kamzor lagta hai.');
  return L.join('\n');
});

auto('image-name-check', 'Image file name check', 'Image ke naam do - space, bade akshar aur bhaari format wale mile.', v => {
  const L = ['Image file name check:'], bad = [], ok = [];
  lines(v).forEach(l => {
    const s = l.trim();
    if (!s) return;
    const probs = [];
    if (/\s/.test(s)) probs.push('space hai (dash lagao)');
    if (/[A-Z]/.test(s)) probs.push('bade akshar (sab chhote karo)');
    if (/\.(png|jpg|jpeg)$/i.test(s)) probs.push('PNG/JPG (WebP halka hota hai)');
    if (probs.length) bad.push('  - ' + s.slice(0, 40) + ': ' + probs.join(', ')); else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | theek karna hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Image ke naam likho, ek line me ek.');
  L.push('');
  L.push('Yaad rakho: naam saaf rakhne se hosting aur search dono theek rehte hain.');
  return L.join('\n');
});

auto('md-table-check', 'Markdown table check', 'Markdown table paste karo - kis row me column kam ya zyada hain.', v => {
  const rows = lines(String(v)).filter(l => l.includes('|'));
  const L = ['Markdown table check:'];
  if (rows.length < 2) { L.push('  Table ki kam se kam 2 line chahiye.'); return L.join('\n'); }
  const count = r => r.replace(/^\||\|$/g, '').split('|').length;
  const head = count(rows[0]);
  L.push('  Header me ' + head + ' column');
  let bad = 0;
  rows.forEach((r, i) => {
    if (i === 1 && /^[\s|:-]+$/.test(r)) return;
    const c = count(r);
    if (c !== head) { bad++; L.push('  - line ' + (i + 1) + ': ' + c + ' column (chahiye ' + head + ')'); }
  });
  if (!bad) L.push('  Sab row me column barabar hain.');
  L.push('');
  L.push('Yaad rakho: dusri line me |---| hona chahiye, warna table nahi banega.');
  return L.join('\n');
});

auto('footnote-check', 'Footnote check', 'Text paste karo - footnote number tarteeb me hain aur har ek ka text hai ya nahi.', v => {
  const t = String(v), L = ['Footnote check:'];
  const refs = [...new Set((t.match(/\[(\d{1,2})\]/g) || []).map(x => Number(x.replace(/\D/g, ''))))].sort((a, b) => a - b);
  const defs = (t.match(/^\s*\[?(\d{1,2})[.)\]]\s+.+$/gm) || []).map(x => Number((x.match(/\d{1,2}/) || [])[0]));
  if (!refs.length) { L.push('  Koi [1] jaisa footnote nahi mila.'); return L.join('\n'); }
  L.push('  Reference: ' + refs.join(', '));
  L.push('  Definition lines: ' + (defs.length ? defs.join(', ') : 'koi nahi'));
  const missing = refs.filter(r => !defs.includes(r));
  const extra = defs.filter(d => !refs.includes(d));
  if (missing.length) L.push('  Jinka text nahi: ' + missing.join(', '));
  if (extra.length) L.push('  Text hai par reference nahi: ' + extra.join(', '));
  const gap = refs.some((r, i) => i && r !== refs[i - 1] + 1);
  if (gap) L.push('  Number tarteeb me nahi (beech ka chhoota).');
  if (!missing.length && !extra.length && !gap) L.push('  Sab footnote theek hain.');
  return L.join('\n');
});

auto('section-report', 'Section report', 'Section | count lines do - hissa aur sabse bada section.', v => {
  const L = ['Section report:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ s: p[0], n });
  });
  if (!rows.length) { L.push('  Format: History | 647'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.n, 0);
  rows.sort((a, b) => b.n - a.n);
  L.push('  Sections: ' + rows.length + ' | total: ' + total);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.s + ': ' + r.n + ' (' + Math.round(r.n / total * 100) + '%)'));
  const tiny = rows.filter(r => r.n / total < 0.01);
  if (tiny.length) L.push('  1% se kam: ' + tiny.map(r => r.s).join(', ') + ' - inhe mila do ya hata do.');
  L.push('');
  L.push('Yaad rakho: ye aapke diye count ka hisaab hai.');
  return L.join('\n');
});
