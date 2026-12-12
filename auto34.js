/* Zama OS - batch 34: new unique rows #261-#270 */
auto('column-diff', 'Column difference', 'Do number column do (a | b) - har row ka farq aur jod.', v => {
  const L = ['Column difference:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => Number(s.replace(/[^0-9.-]/g, '')));
    if (isNaN(p[0]) || isNaN(p[1])) return;
    rows.push({ a: p[0], b: p[1] });
  });
  if (!rows.length) { L.push('  Format: 120 | 100 (ek line me ek jodi)'); return L.join('\n'); }
  let sa = 0, sb = 0;
  rows.forEach((r, i) => { sa += r.a; sb += r.b; L.push('  ' + (i + 1) + '. ' + r.a + ' - ' + r.b + ' = ' + (r.a - r.b).toFixed(2)); });
  L.push('');
  L.push('  Pehla jod: ' + sa.toFixed(2) + ' | doosra: ' + sb.toFixed(2) + ' | farq: ' + (sa - sb).toFixed(2));
  return L.join('\n');
});

auto('column-multiply', 'Column multiply', 'Qty aur rate do (2 | 150) - har row ka amount aur total.', v => {
  const L = ['Column multiply:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => Number(s.replace(/[^0-9.-]/g, '')));
    if (isNaN(p[0]) || isNaN(p[1])) return;
    rows.push({ q: p[0], r: p[1] });
  });
  if (!rows.length) { L.push('  Format: 2 | 150 (qty | rate)'); return L.join('\n'); }
  rows.forEach((x, i) => { const amt = x.q * x.r; total += amt; L.push('  ' + (i + 1) + '. ' + x.q + ' x ' + x.r + ' = ' + amt.toFixed(2)); });
  L.push('');
  L.push('  Total: ' + total.toFixed(2) + ' | rows: ' + rows.length);
  L.push('Yaad rakho: ye ganit hai; bill me tax alag judta hai.');
  return L.join('\n');
});

auto('running-total', 'Running total', 'Number lines do - har line ke baad ka jod (cumulative).', v => {
  const nums = (String(v).match(/-?\d+(\.\d+)?/g) || []).map(Number), L = ['Running total:'];
  if (!nums.length) { L.push('  Number lines do.'); return L.join('\n'); }
  let run = 0;
  nums.forEach((n, i) => { run += n; L.push('  ' + (i + 1) + '. ' + n + ' -> ' + run.toFixed(2)); });
  L.push('');
  L.push('  Aakhir: ' + run.toFixed(2) + ' | numbers: ' + nums.length);
  return L.join('\n');
});

auto('share-bar-table', 'Share bar table', 'Name | number lines do - har ek ka percent bar ke saath.', v => {
  const L = ['Share bar table:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (!rows.length) { L.push('  Format: Ali | 120'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.v, 0);
  rows.sort((a, b) => b.v - a.v).forEach(r => {
    const pct = total ? r.v / total * 100 : 0;
    L.push('  ' + r.n.padEnd(14) + String(Math.round(pct)).padStart(3) + '% ' + '#'.repeat(Math.round(pct / 5)).padEnd(20) + ' ' + r.v);
  });
  L.push('');
  L.push('  Total: ' + total);
  return L.join('\n');
});

auto('outlier-rows', 'Outlier rows', 'Name | number lines do - average se bahut door wale rows.', v => {
  const L = ['Outlier rows:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (rows.length < 3) { L.push('  Kam se kam 3 row chahiye (Name | number).'); return L.join('\n'); }
  const avg = rows.reduce((a, r) => a + r.v, 0) / rows.length;
  const sd = Math.sqrt(rows.reduce((a, r) => a + Math.pow(r.v - avg, 2), 0) / rows.length);
  L.push('  Rows: ' + rows.length + ' | average: ' + avg.toFixed(2) + ' | failav: ' + sd.toFixed(2));
  const out = rows.filter(r => Math.abs(r.v - avg) > sd * 2);
  if (out.length) { L.push('  Door wale rows:'); out.slice(0, 10).forEach(r => L.push('  - ' + r.n + ': ' + r.v + ' (average se ' + (r.v - avg).toFixed(1) + ')')); }
  else L.push('  Koi row average se bahut door nahi.');
  L.push('');
  L.push('Yaad rakho: ye ganit ka andaza hai - wajah khud dekhni hoti hai.');
  return L.join('\n');
});

auto('fill-sequence', 'Fill sequence', 'Number wali list do - chhoote number bhar kar poori tarteeb.', v => {
  const nums = (String(v).match(/\d+/g) || []).map(Number), L = ['Fill sequence:'];
  if (!nums.length) { L.push('  Number lines do.'); return L.join('\n'); }
  const uniq = [...new Set(nums)].sort((a, b) => a - b);
  const out = [];
  for (let i = uniq[0]; i <= uniq[uniq.length - 1]; i++) out.push(i);
  L.push('  Mile: ' + uniq.length + ' | poora: ' + out.length);
  L.push('  Tarteeb: ' + out.join(', ').slice(0, 300));
  const missing = out.filter(n => !uniq.includes(n));
  if (missing.length) L.push('  Bhare gaye: ' + missing.length);
  L.push('');
  L.push('Yaad rakho: sirf sabse chhote aur sabse bade ke beech bhara jata hai.');
  return L.join('\n');
});

auto('above-threshold', 'Rows above threshold', 'Name | number lines do, phir "above: 100" - us se zyada wale rows.', v => {
  const t = String(v), L = ['Rows above threshold:'];
  const m = t.match(/above\s*:\s*(-?\d+(\.\d+)?)/i);
  const cut = m ? Number(m[1]) : 0;
  const rows = [];
  lines(t).forEach(l => {
    if (/^above\s*:/i.test(l)) return;
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (!rows.length) { L.push('  Format: Ali | 120 (aur neeche "above: 100")'); return L.join('\n'); }
  const keep = rows.filter(r => r.v > cut);
  L.push('  Threshold: ' + cut + ' | upar: ' + keep.length + ' / ' + rows.length);
  keep.sort((a, b) => b.v - a.v).slice(0, 20).forEach(r => L.push('  - ' + r.n + ': ' + r.v));
  if (!keep.length) L.push('  Koi row threshold se upar nahi.');
  return L.join('\n');
});

auto('join-columns', 'Join columns', 'Do column do (naam | email) - ek column me jod diye jayenge.', v => {
  const t = String(v), L = ['Join columns:'];
  const sep = (t.match(/sep\s*:\s*(\S+)/i) || [])[1] || ' ';
  const rows = lines(t).filter(l => !/^sep\s*:/i.test(l));
  if (!rows.length) { L.push('  Do column do: Ali | ali@example.com (aur chaho to "sep: -")'); return L.join('\n'); }
  L.push('  Separator: "' + sep + '"');
  rows.slice(0, 20).forEach(r => {
    const p = r.split('|').map(s => s.trim());
    L.push('  ' + p.filter(Boolean).join(sep));
  });
  L.push('');
  L.push('  Rows: ' + rows.length);
  return L.join('\n');
});

auto('split-column', 'Split column', 'Lines do - har line ko "|" ya comma par do hisson me tod dega.', v => {
  const t = String(v), L = ['Split column:'];
  const sep = t.includes('|') ? '|' : ',';
  const rows = lines(t);
  if (!rows.length) { L.push('  Lines do, jisme "|" ya comma ho.'); return L.join('\n'); }
  L.push('  Separator: "' + sep + '" | rows: ' + rows.length);
  rows.slice(0, 20).forEach(r => {
    const p = r.split(sep).map(s => s.trim());
    L.push('  ' + (p[0] || '') + '  ->  ' + (p.slice(1).join(sep) || '(kuch nahi)'));
  });
  L.push('');
  L.push('Yaad rakho: pehla hissa alag, baaki sab doosra hissa.');
  return L.join('\n');
});

auto('count-by-date', 'Count by date', 'Date | value lines do - har tareekh par kitni entries.', v => {
  const L = ['Count by date:'], map = {};
  lines(v).forEach(l => {
    const d = (l.match(/\d{4}-\d{2}-\d{2}/) || [])[0];
    if (!d) return;
    map[d] = (map[d] || 0) + 1;
  });
  const keys = Object.keys(map).sort();
  if (!keys.length) { L.push('  Format: 2026-12-12 | kitab'); return L.join('\n'); }
  keys.forEach(k => L.push('  ' + k + ': ' + map[k]));
  L.push('');
  L.push('  Din: ' + keys.length + ' | total entries: ' + Object.values(map).reduce((a, b) => a + b, 0));
  const busiest = keys.sort((a, b) => map[b] - map[a])[0];
  L.push('  Sabse zyada: ' + busiest + ' (' + map[busiest] + ')');
  return L.join('\n');
});
