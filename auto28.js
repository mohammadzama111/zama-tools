/* Zama OS - batch 28: new unique rows #201-#210 */
auto('json-keys', 'JSON keys list', 'JSON paste karo - saari keys aur unke type, ek list me.', v => {
  const L = ['JSON keys:'];
  let o;
  try { o = JSON.parse(String(v)); } catch (e) { L.push('  JSON theek nahi: ' + (e.message || 'parse fail')); return L.join('\n'); }
  const rows = [];
  const walk = (x, path) => {
    if (Array.isArray(x)) { if (x.length) walk(x[0], path + '[]'); return; }
    if (x && typeof x === 'object') { Object.keys(x).forEach(k => { const p = path ? path + '.' + k : k; rows.push(p + ': ' + (Array.isArray(x[k]) ? 'array(' + x[k].length + ')' : typeof x[k])); walk(x[k], p); }); return; }
  };
  walk(o, '');
  L.push('  Keys: ' + rows.length);
  rows.slice(0, 30).forEach(r => L.push('  - ' + r));
  if (rows.length > 30) L.push('  ...aur ' + (rows.length - 30));
  L.push('');
  L.push('Yaad rakho: array me sirf pehla item dekha jata hai.');
  return L.join('\n');
});

auto('json-to-md', 'JSON to markdown table', 'JSON array paste karo - markdown table ban jayegi (README ke liye).', v => {
  const L = ['JSON to markdown table:'];
  let d;
  try { d = JSON.parse(String(v)); } catch (e) { L.push('  JSON theek nahi: ' + (e.message || 'parse fail')); return L.join('\n'); }
  if (!Array.isArray(d)) d = [d];
  if (!d.length) { L.push('  Array khaali hai.'); return L.join('\n'); }
  const cols = [];
  d.forEach(o => Object.keys(o || {}).forEach(k => { if (!cols.includes(k)) cols.push(k); }));
  L.push('| ' + cols.join(' | ') + ' |');
  L.push('|' + cols.map(() => '---').join('|') + '|');
  d.slice(0, 25).forEach(o => L.push('| ' + cols.map(c => String((o || {})[c] === undefined ? '' : (o || {})[c]).replace(/\|/g, '/')).join(' | ') + ' |'));
  if (d.length > 25) L.push('... (yahan pehli 25 row)');
  L.push('');
  L.push('  Rows: ' + d.length + ' | columns: ' + cols.length);
  return L.join('\n');
});

auto('csv-pick-columns', 'CSV pick columns', 'CSV do, phir "columns: 1,3" - sirf woh column bachenge.', v => {
  const t = String(v), L = ['CSV pick columns:'];
  const m = t.match(/columns?\s*:\s*([0-9,\s]+)/i);
  const rows = lines(t).filter(l => !/^columns?\s*:/i.test(l));
  if (!m || !rows.length) { L.push('  CSV do, aakhir me "columns: 1,3" likho.'); return L.join('\n'); }
  const want = m[1].split(',').map(x => Number(x.trim()) - 1).filter(i => i >= 0);
  const out = rows.map(r => { const c = r.split(',').map(s => s.trim()); return want.map(i => c[i] === undefined ? '' : c[i]).join(','); });
  L.push('  Columns: ' + want.map(i => i + 1).join(', ') + ' | rows: ' + out.length);
  out.slice(0, 20).forEach(r => L.push('  ' + r.slice(0, 100)));
  if (out.length > 20) L.push('  ...aur ' + (out.length - 20));
  L.push('');
  L.push('Yaad rakho: column number 1 se shuru hota hai.');
  return L.join('\n');
});

auto('csv-rename', 'CSV rename columns', 'CSV do, phir "rename: old=new" lines - header badal jayega.', v => {
  const t = String(v), L = ['CSV rename columns:'], rows = t.split('\n').filter(l => l.trim());
  const map = {};
  rows.forEach(l => { const m = l.match(/^rename\s*:\s*(\S+)\s*=\s*(\S+)/i); if (m) map[m[1].toLowerCase()] = m[2]; });
  const data = rows.filter(l => !/^rename\s*:/i.test(l));
  if (!data.length || !Object.keys(map).length) { L.push('  CSV do, phir "rename: old=new" lines.'); return L.join('\n'); }
  const head = data[0].split(',').map(s => s.trim());
  const newHead = head.map(h => map[h.toLowerCase()] || h);
  L.push('  Header: ' + head.join(', ') + '  ->  ' + newHead.join(', '));
  L.push('  Badle: ' + head.filter((h, i) => h !== newHead[i]).length + ' column');
  L.push('');
  L.push('  ' + newHead.join(','));
  data.slice(1, 10).forEach(r => L.push('  ' + r));
  return L.join('\n');
});

auto('csv-empty-cells', 'CSV empty cells', 'CSV do - kis row ke kis column me kuch nahi likha.', v => {
  const rows = lines(v), L = ['CSV empty cells:'];
  if (rows.length < 2) { L.push('  Pehli line header, uske baad data.'); return L.join('\n'); }
  const head = rows[0].split(',').map(s => s.trim());
  let bad = 0;
  rows.slice(1).forEach((r, i) => {
    const c = r.split(',').map(s => s.trim());
    const empties = head.map((h, j) => (c[j] || '') === '' ? h : null).filter(Boolean);
    if (empties.length) { bad++; L.push('  - line ' + (i + 2) + ': khaali - ' + empties.join(', ')); }
  });
  L.push('  Khaali cell wali rows: ' + bad + ' / ' + (rows.length - 1));
  if (!bad) L.push('  Sab cell bhare hue hain.');
  L.push('');
  L.push('Yaad rakho: khaali cell upload se pehle bharo, warna data adhura jata hai.');
  return L.join('\n');
});

auto('group-sum', 'Group sum', 'Category | amount lines do - har category ka jod aur hissa.', v => {
  const L = ['Group sum:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    map[p[0]] = (map[p[0]] || 0) + n;
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: History | 1200'); return L.join('\n'); }
  const total = keys.reduce((a, k) => a + map[k], 0);
  keys.sort((a, b) => map[b] - map[a]).forEach(k => L.push('  ' + k + ': ' + map[k].toFixed(2) + ' (' + Math.round(map[k] / total * 100) + '%)'));
  L.push('');
  L.push('  Total: ' + total.toFixed(2));
  return L.join('\n');
});

auto('top-n', 'Top N by value', 'Name | number lines do, phir "top: 5" - sabse bade 5.', v => {
  const t = String(v), L = ['Top N by value:'];
  const m = t.match(/top\s*:\s*(\d+)/i), n = m ? Number(m[1]) : 5;
  const rows = [];
  lines(t).forEach(l => {
    if (/^top\s*:/i.test(l)) return;
    const p = l.split('|').map(s => s.trim());
    const v2 = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(v2)) return;
    rows.push({ n: p[0], v: v2 });
  });
  if (!rows.length) { L.push('  Format: Ali | 120  (aur neeche "top: 5")'); return L.join('\n'); }
  rows.sort((a, b) => b.v - a.v);
  L.push('  Top ' + n + ' (kul ' + rows.length + '):');
  rows.slice(0, n).forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': ' + r.v));
  L.push('');
  L.push('  Sabse neeche: ' + rows[rows.length - 1].n + ' (' + rows[rows.length - 1].v + ')');
  return L.join('\n');
});

auto('percent-of-total', 'Percent of total', 'Name | number lines do - har ek ka hissa percent me.', v => {
  const L = ['Percent of total:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (!rows.length) { L.push('  Format: Ali | 120'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.v, 0);
  rows.sort((a, b) => b.v - a.v).forEach(r => L.push('  ' + r.n + ': ' + r.v + ' = ' + (total ? (r.v / total * 100).toFixed(1) : '0') + '%'));
  L.push('');
  L.push('  Total: ' + total + (Math.abs(total - 100) > 0.01 ? ' (100 nahi hai - percent ka jod check karo)' : ''));
  return L.join('\n');
});

auto('csv-dupe-keys', 'CSV duplicate keys', 'CSV do - pehle column (key) me jo do baar aaya, woh milega.', v => {
  const rows = lines(v), L = ['CSV duplicate keys:'];
  /* wakya vs data: CSV me pehli line me comma hona chahiye. Warna "Key column: <poora wakya>"
     dikhta tha aur user ko lagta tha app ne galat samjha - saaf batao ki data chahiye. */
  if (!rows.length || !rows[0].includes(',')) {
    return 'CSV duplicate keys:\n' +
      '  Yeh data nahi, wakya (sentence) lagta hai - isliye koi key column nahi banaya.\n' +
      '  Neeche "Data (optional)" box me asli CSV paste karo: pehli line header, comma se alag.';
  }
  if (rows.length < 2) { L.push('  Pehli line header, uske baad data.'); return L.join('\n'); }
  const head = rows[0].split(',').map(s => s.trim()), map = {};
  rows.slice(1).forEach((r, i) => {
    const key = (r.split(',')[0] || '').trim().toLowerCase();
    if (!key) return;
    map[key] = map[key] || [];
    map[key].push(i + 2);
  });
  const dup = Object.entries(map).filter(([, lines2]) => lines2.length > 1);
  L.push('  Key column: ' + head[0] + ' | duplicate: ' + dup.length);
  dup.slice(0, 12).forEach(([k, ls]) => L.push('  - "' + k + '" line ' + ls.join(', ')));
  if (!dup.length) L.push('  Koi key do baar nahi.');
  L.push('');
  L.push('Yaad rakho: key ke bade-chhote akshar ek mane gaye hain.');
  return L.join('\n');
});

auto('csv-merge', 'CSV merge by key', 'Do CSV do ("===" se alag) - pehle column par mila kar ek table.', v => {
  const parts = String(v).split(/^\s*={3,}\s*$/m), L = ['CSV merge by key:'];
  if (parts.length < 2) { L.push('  Pehla CSV, phir === line, phir doosra CSV.'); return L.join('\n'); }
  const read = s => { const rows = lines(s); const head = (rows[0] || '').split(',').map(x => x.trim()); const map = {}; rows.slice(1).forEach(r => { const c = r.split(',').map(x => x.trim()); if (c[0]) map[c[0].toLowerCase()] = c; }); return { head, map }; };
  const A = read(parts[0]), B = read(parts[1]);
  const keys = [...new Set([...Object.keys(A.map), ...Object.keys(B.map)])];
  L.push('  ' + A.head.join(',') + ',' + B.head.slice(1).join(','));
  let both = 0;
  keys.slice(0, 25).forEach(k => {
    const a = A.map[k] || [k], b = B.map[k] || [];
    if (A.map[k] && B.map[k]) both++;
    L.push('  ' + a.join(',') + ',' + (b.length ? b.slice(1).join(',') : '(nahi mila)'));
  });
  L.push('');
  L.push('  Keys: ' + keys.length + ' | dono me mile: ' + both);
  return L.join('\n');
});
