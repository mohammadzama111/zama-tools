/* Zama OS - batch 27: new unique rows #191-#200 */
auto('dup-names', 'Duplicate names', 'Naam ki list do - ek jaise naam (bade-chhote akshar ka farq) pakde jayenge.', v => {
  const items = lines(v).map(x => x.trim()).filter(Boolean), L = ['Duplicate names:'], map = {};
  items.forEach(x => { const k = x.toLowerCase().replace(/\s+/g, ' '); map[k] = map[k] || []; map[k].push(x); });
  const dup = Object.entries(map).filter(([, a]) => a.length > 1);
  L.push('  Naam: ' + items.length + ' | alag: ' + Object.keys(map).length + ' | duplicate: ' + dup.length);
  dup.slice(0, 12).forEach(([k, a]) => L.push('  - ' + a.join(' / ')));
  if (!dup.length) L.push('  Koi naam do baar nahi.');
  L.push('');
  L.push('Yaad rakho: "Ali" aur "ali" ek mane gaye hain; spelling ka chhota farq pakda nahi jayega.');
  return L.join('\n');
});

auto('csv-sort-column', 'CSV sort by column', 'CSV aur column number do - us column ke hisaab se tarteeb (number ho to number se).', v => {
  const t = String(v), L = ['CSV sort by column:'];
  const colNum = Number((t.match(/column\s*(\d+)/i) || [])[1] || 1);
  const rows = lines(t).filter(l => !/^column\s*\d+/i.test(l));
  if (rows.length < 2) { L.push('  CSV do, aur neeche "column 2" likho.'); return L.join('\n'); }
  const parse = line => line.split(',').map(s => s.trim());
  const head = parse(rows[0]), data = rows.slice(1).map(parse);
  const idx = colNum - 1;
  if (idx >= head.length) { L.push('  Column ' + colNum + ' maujood nahi (header me ' + head.length + ' column).'); return L.join('\n'); }
  const num = s => { const n = Number(String(s).replace(/[^0-9.-]/g, '')); return isNaN(n) ? Infinity : n; };
  data.sort((a, b) => { const x = a[idx] || '', y = b[idx] || ''; const nx = num(x), ny = num(y); if (nx !== Infinity || ny !== Infinity) return nx - ny; return x.localeCompare(y); });
  L.push('  Column ' + colNum + ' (' + head[idx] + ') se tarteeb | rows: ' + data.length);
  L.push('  ' + head.join(' | '));
  data.slice(0, 15).forEach(r => L.push('  ' + r.join(' | ')));
  if (data.length > 15) L.push('  ...aur ' + (data.length - 15));
  L.push('');
  L.push('Yaad rakho: number jaisa column number se, warna A-Z.');
  return L.join('\n');
});

auto('filter-rows', 'Filter rows', 'CSV do, phir "filter: shabd" - sirf woh rows bachengi jisme woh shabd hai.', v => {
  const t = String(v), L = ['Filter rows:'];
  const m = t.match(/filter\s*:\s*(.+)$/im);
  const word = m ? m[1].trim().toLowerCase() : '';
  const rows = lines(t).filter(l => !/^filter\s*:/i.test(l));
  if (!rows.length || !word) { L.push('  CSV do, aakhir me "filter: shabd" likho.'); return L.join('\n'); }
  const keep = rows.filter(r => r.toLowerCase().includes(word));
  const headerHit = rows.length && keep.length && keep[0] === rows[0];
  L.push('  "' + word + '" wali rows: ' + Math.max(0, keep.length - (headerHit ? 1 : 0)) + ' / ' + Math.max(0, rows.length - 1) + ' (header ke bina)');
  keep.slice(0, 20).forEach(r => L.push('  ' + r.slice(0, 90)));
  if (!keep.length) L.push('  Koi row nahi mili.');
  L.push('');
  L.push('Yaad rakho: har column me dhoondha jata hai, bade-chhote akshar ka farq nahi.');
  return L.join('\n');
});

auto('count-unique', 'Count unique values', 'Lines do - kitne alag value hain aur kaunsa kitni baar aaya.', v => {
  const items = lines(v).map(x => x.trim()).filter(Boolean), L = ['Count unique values:'], map = {};
  items.forEach(x => { map[x.toLowerCase()] = (map[x.toLowerCase()] || 0) + 1; });
  const keys = Object.keys(map).sort((a, b) => map[b] - map[a]);
  L.push('  Lines: ' + items.length + ' | alag: ' + keys.length);
  keys.slice(0, 15).forEach(k => L.push('  - ' + k + ': ' + map[k]));
  if (keys.length > 15) L.push('  ...aur ' + (keys.length - 15));
  L.push('');
  L.push('Yaad rakho: bade-chhote akshar ek mane gaye hain.');
  return L.join('\n');
});

auto('pivot-count', 'Pivot count', 'Category | value lines do - har category me kitne, table ban jayegi.', v => {
  const L = ['Pivot count:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const k = p[0], val = p[1] || '(khaali)';
    map[k] = map[k] || {};
    map[k][val] = (map[k][val] || 0) + 1;
  });
  const cats = Object.keys(map);
  if (!cats.length) { L.push('  Format: History | Urdu'); return L.join('\n'); }
  const vals = [...new Set(cats.flatMap(c => Object.keys(map[c])))];
  L.push('  Categories: ' + cats.length + ' | values: ' + vals.length);
  L.push('  Category | ' + vals.join(' | ') + ' | total');
  cats.forEach(c => {
    const tot = Object.values(map[c]).reduce((a, b) => a + b, 0);
    L.push('  ' + c + ' | ' + vals.map(v => map[c][v] || 0).join(' | ') + ' | ' + tot);
  });
  L.push('');
  L.push('Yaad rakho: ye aapki lines ka gin-ti hai.');
  return L.join('\n');
});

auto('subject-length', 'Email subject length', 'Subject lines do - 60 akshar se lambi aur khaali wali milegi.', v => {
  const L = ['Email subject length:'], bad = [], ok = [];
  lines(v).forEach((l, i) => {
    const s = l.trim();
    if (!s) return;
    if (s.length > 60) bad.push('  - ' + s.length + ' akshar: ' + s.slice(0, 50) + '...');
    else if (s.length < 8) bad.push('  - bahut chhota (' + s.length + '): ' + s);
    else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | theek karna hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Subject lines likho, ek line me ek.');
  L.push('');
  L.push('Yaad rakho: phone par 35-40 akshar hi dikhte hain; zaroori baat shuru me rakho.');
  return L.join('\n');
});

auto('sentence-lengths', 'Sentence lengths', 'Paragraph do - har vakya ki lambai, lamba wala nishan ke saath.', v => {
  const t = String(v).trim(), L = ['Sentence lengths:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const parts = t.split(/(?<=[.!?।])\s+/).filter(Boolean);
  const lens = parts.map(s => s.split(/\s+/).filter(Boolean).length);
  L.push('  Vakya: ' + parts.length + ' | average: ' + (lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(1) + ' shabd');
  parts.forEach((s, i) => L.push('  ' + (i + 1) + '. ' + lens[i] + ' shabd' + (lens[i] > 25 ? '  LAMBA - tod do' : '') + ': ' + s.slice(0, 55)));
  L.push('');
  L.push('Yaad rakho: 25 shabd se lamba vakya phone par mushkil lagta hai.');
  return L.join('\n');
});

auto('find-dates', 'Find dates', 'Text paste karo - saari tareekhein nikal kar ek format me.', v => {
  const t = String(v), L = ['Find dates:'];
  const found = t.match(/\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g) || [];
  const uniq = [...new Set(found)];
  if (!uniq.length) { L.push('  Koi tareekh nahi mili.'); return L.join('\n'); }
  L.push('  Tareekhein: ' + uniq.length);
  uniq.slice(0, 20).forEach(d => {
    const norm = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    L.push('  - ' + d + (norm ? '' : '  -> YYYY-MM-DD me badlo'));
  });
  L.push('');
  L.push('Yaad rakho: 12/12/2026 aur 2026-12-12 dono pakde jate hain, par format alag hai.');
  return L.join('\n');
});

auto('extract-hashtags', 'Extract hashtags', 'Text paste karo - saare hashtag alag list me, ginti ke saath.', v => {
  const t = String(v), L = ['Extract hashtags:'];
  const tags = (t.match(/#[^\s#,]+/g) || []);
  const uniq = [...new Set(tags.map(x => x.toLowerCase()))];
  L.push('  Hashtag: ' + tags.length + ' | alag: ' + uniq.length);
  uniq.slice(0, 30).forEach(x => L.push('  - ' + x));
  if (!tags.length) L.push('  Koi hashtag nahi mila.');
  L.push('');
  L.push('Yaad rakho: ye nikalta hai; kaunsa chalega woh data batata hai.');
  return L.join('\n');
});

auto('extract-mentions', 'Extract mentions', 'Text paste karo - @ ke saath likhe naam alag list me.', v => {
  const t = String(v), L = ['Extract mentions:'];
  const ms = (t.match(/@[A-Za-z0-9._]+/g) || []);
  const uniq = [...new Set(ms)];
  L.push('  Mentions: ' + ms.length + ' | alag: ' + uniq.length);
  uniq.slice(0, 30).forEach(x => L.push('  - ' + x));
  if (!ms.length) L.push('  Koi @ mention nahi mila.');
  L.push('');
  L.push('Yaad rakho: email ke @ wale hisse bhi aa sakte hain - list dekh lo.');
  return L.join('\n');
});
