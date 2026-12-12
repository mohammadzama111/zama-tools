/* Zama OS - batch 36: new unique rows #281-#290 (file lists) */
auto('upload-plan', 'Upload plan', 'Kitab | roz kitne lines do - kis din kaun si kitab, plan ban jayega.', v => {
  const L = ['Upload plan:'], items = [];
  let perDay = 5;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0]) return;
    if (p[0].toLowerCase() === 'roz' && n) { perDay = n; return; }
    items.push(p[0]);
  });
  if (!items.length) { L.push('  Kitab ki lines do, aur "roz | 5" bhi likh sakte ho.'); return L.join('\n'); }
  const days = Math.ceil(items.length / perDay);
  L.push('  Kitab: ' + items.length + ' | roz: ' + perDay + ' | din: ' + days);
  for (let d = 0; d < Math.min(days, 10); d++) {
    const batch = items.slice(d * perDay, (d + 1) * perDay);
    L.push('  Din ' + (d + 1) + ': ' + batch.join(', '));
  }
  if (days > 10) L.push('  ...aur ' + (days - 10) + ' din');
  L.push('');
  L.push('Yaad rakho: roz thoda karna behtar hai - ek din me sab karke thakna nahi.');
  return L.join('\n');
});

auto('reading-order', 'Reading order', 'Series ke naam aur jild number do (naam | jild) - padhne ki tarteeb aur chhoote number.', v => {
  const L = ['Reading order:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (!rows.length) { L.push('  Format: Al-Kafi | 2'); return L.join('\n'); }
  rows.sort((a, b) => a.v - b.v);
  L.push('  Tarteeb:');
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ' (jild ' + r.v + ')'));
  const nums = rows.map(r => r.v), missing = [];
  for (let i = nums[0]; i <= nums[nums.length - 1]; i++) if (!nums.includes(i)) missing.push(i);
  if (missing.length) L.push('  Chhoote jild: ' + missing.join(', '));
  L.push('');
  L.push('Yaad rakho: jild number se tarteeb banti hai, naam se nahi.');
  return L.join('\n');
});

auto('filename-length', 'File name length', 'File ke naam do - bahut lambe naam milega (phone aur hosting ke liye).', v => {
  const L = ['File name length:'], bad = [], ok = [];
  lines(v).forEach(l => {
    const s = l.trim();
    if (!s) return;
    if (s.length > 80) bad.push('  - ' + s.length + ' akshar: ' + s.slice(0, 50) + '...');
    else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | bahut lambe: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  File ke naam likho, ek line me ek.');
  L.push('');
  L.push('Yaad rakho: 80 akshar se lamba naam WhatsApp par kat jata hai.');
  return L.join('\n');
});

auto('duplicate-filenames', 'Duplicate file names', 'File path lines do - alag folder me ek hi naam wali file milegi.', v => {
  const L = ['Duplicate file names:'], map = {};
  lines(v).forEach(l => {
    const p = l.trim();
    if (!p) return;
    const base = p.split('/').pop().toLowerCase();
    map[base] = (map[base] || []).concat(p);
  });
  const dup = Object.entries(map).filter(([, a]) => a.length > 1);
  L.push('  Files: ' + Object.keys(map).length + ' naam | duplicate: ' + dup.length);
  dup.slice(0, 10).forEach(([k, a]) => { L.push('  - ' + k); a.slice(0, 3).forEach(x => L.push('      ' + x.slice(0, 60))); });
  if (!dup.length) L.push('  Har file ka naam alag hai.');
  L.push('');
  L.push('Yaad rakho: alag folder me same naam upload par purani file overwrite ho sakti hai.');
  return L.join('\n');
});

auto('path-depth', 'Folder depth', 'File path lines do - kitni folder gehri hai, aur bahut gehri wali.', v => {
  const L = ['Folder depth:'], deep = [];
  let max = 0;
  lines(v).forEach(l => {
    const p = l.trim();
    if (!p) return;
    const d = (p.match(/\//g) || []).length;
    if (d > max) max = d;
    if (d >= 4) deep.push('  - ' + p.slice(0, 60) + ' (' + d + ' folder)');
  });
  L.push('  Sabse gehri: ' + max + ' folder');
  if (deep.length) { L.push('  Bahut gehri paths:'); deep.slice(0, 10).forEach(x => L.push(x)); }
  else L.push('  Sab path theek gehri hain.');
  L.push('');
  L.push('Yaad rakho: 3 folder se zyada gehri path yaad rakhna mushkil hota hai.');
  return L.join('\n');
});

auto('extension-sort', 'Sort by extension', 'File ke naam do - extension ke hisaab se group aur ginti.', v => {
  const L = ['Sort by extension:'], map = {};
  lines(v).forEach(l => {
    const s = l.trim();
    if (!s) return;
    const m = s.match(/\.([a-z0-9]+)$/i);
    const ext = m ? m[1].toLowerCase() : '(koi nahi)';
    map[ext] = (map[ext] || []).concat(s);
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  File ke naam likho, ek line me ek.'); return L.join('\n'); }
  keys.sort((a, b) => map[b].length - map[a].length).forEach(k => {
    L.push('  ' + k + ' (' + map[k].length + '): ' + map[k].slice(0, 4).join(', ') + (map[k].length > 4 ? ' ...' : ''));
  });
  L.push('');
  L.push('  Files: ' + keys.reduce((a, k) => a + map[k].length, 0) + ' | tarah: ' + keys.length);
  return L.join('\n');
});

auto('group-by-folder', 'Group by folder', 'File path lines do - har folder me kaun si file hai.', v => {
  const L = ['Group by folder:'], map = {};
  lines(v).forEach(l => {
    const p = l.trim();
    if (!p) return;
    const i = p.lastIndexOf('/');
    const folder = i >= 0 ? p.slice(0, i) : '(root)';
    map[folder] = (map[folder] || []).concat(p.slice(i + 1));
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  File path likho, jaise books/urdu/a.pdf'); return L.join('\n'); }
  keys.sort().forEach(k => L.push('  ' + k + ' (' + map[k].length + '): ' + map[k].slice(0, 5).join(', ') + (map[k].length > 5 ? ' ...' : '')));
  L.push('');
  L.push('  Folders: ' + keys.length + ' | files: ' + keys.reduce((a, k) => a + map[k].length, 0));
  return L.join('\n');
});

auto('size-by-type', 'Size by type', 'File | size KB lines do - har type ka total size aur hissa.', v => {
  const L = ['Size by type:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const kb = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(kb)) return;
    const m = p[0].match(/\.([a-z0-9]+)$/i);
    const ext = m ? m[1].toLowerCase() : '(koi nahi)';
    map[ext] = (map[ext] || 0) + kb;
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: kitab.pdf | 4200'); return L.join('\n'); }
  const total = keys.reduce((a, k) => a + map[k], 0);
  keys.sort((a, b) => map[b] - map[a]).forEach(k => L.push('  ' + k + ': ' + Math.round(map[k]) + ' KB (' + Math.round(map[k] / total * 100) + '%)'));
  L.push('');
  L.push('  Total: ' + Math.round(total) + ' KB (' + (total / 1024).toFixed(1) + ' MB)');
  L.push('Yaad rakho: PDF sabse bhaari hota hai - usi par pehle kaam karo.');
  return L.join('\n');
});

auto('bulk-rename', 'Bulk rename preview', 'File ke naam do, phir "prefix: kitab" - naye naam ki jhalak.', v => {
  const t = String(v), L = ['Bulk rename preview:'];
  const pm = t.match(/prefix\s*:\s*(\S+)/i);
  const prefix = pm ? pm[1] : '';
  const files = lines(t).filter(l => !/^prefix\s*:/i.test(l)).map(x => x.trim()).filter(Boolean);
  if (!files.length) { L.push('  File ke naam do, aur "prefix: kitab" likho.'); return L.join('\n'); }
  L.push('  Prefix: "' + prefix + '" | files: ' + files.length);
  files.slice(0, 15).forEach((f, i) => {
    const m = f.match(/\.([a-z0-9]+)$/i), ext = m ? '.' + m[1] : '';
    const base = f.replace(/\.[a-z0-9]+$/i, '');
    L.push('  ' + f + '  ->  ' + prefix + '-' + String(i + 1).padStart(3, '0') + '-' + base.slice(0, 30) + ext);
  });
  if (files.length > 15) L.push('  ...aur ' + (files.length - 15));
  L.push('');
  L.push('Yaad rakho: ye sirf dikhata hai; asli naam badalna aapka kaam hai - pehle backup lo.');
  return L.join('\n');
});

auto('extension-mismatch', 'Extension mismatch', 'File | asli type lines do - naam aur asli type mel khate hain ya nahi.', v => {
  const L = ['Extension mismatch:'], bad = [], ok = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const ext = (p[0].match(/\.([a-z0-9]+)$/i) || [])[1];
    const real = (p[1] || '').toLowerCase().replace(/^\./, '');
    if (!ext) { bad.push('  - ' + p[0] + ': extension nahi hai'); return; }
    if (!real) { bad.push('  - ' + p[0] + ': asli type nahi likha'); return; }
    if (ext.toLowerCase() === real) ok.push(p[0]);
    else bad.push('  - ' + p[0] + ': naam ' + ext + ' par asli ' + real);
  });
  L.push('  Theek: ' + ok.length + ' | mel nahi: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: kitab.pdf | pdf');
  L.push('');
  L.push('Yaad rakho: galat extension se file khulti nahi - upload se pehle theek karo.');
  return L.join('\n');
});
