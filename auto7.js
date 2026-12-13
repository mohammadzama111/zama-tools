/* Zama OS - batch 7 automations (rules, no keys, no network) */
auto('import-path-check', 'Import path check', 'JS ka code paste karo - imports ki list, duplicate aur shak wale path alag dikhenge.', v => {
  const t = String(v), L = ['Import path check:'], rel = [], bare = [];
  const re = /(?:import\s[^'"]*from\s*|import\s*|require\s*\(\s*)['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(t))) { const p = m[1]; if (/^\.{1,2}\//.test(p)) rel.push(p); else bare.push(p); }
  L.push('  Relative imports: ' + rel.length + ' | package imports: ' + bare.length);
  if (bare.length) L.push('  Packages: ' + [...new Set(bare)].slice(0, 8).join(', '));
  const noExt = rel.filter(p => !/\.[a-z0-9]+$/i.test(p));
  if (noExt.length) { L.push('  Bina extension ke relative import (browser me tootega):'); [...new Set(noExt)].slice(0, 8).forEach(p => L.push('  - ' + p)); }
  const near = {};
  rel.forEach(p => { const k = p.replace(/^\.\//, '').replace(/\.js$/i, ''); near[k] = near[k] || new Set(); near[k].add(p); });
  const mixed = Object.entries(near).filter(([, s]) => s.size > 1);
  if (mixed.length) { L.push('  Ek hi file do tarah likhi hai:'); mixed.slice(0, 5).forEach(([k, s]) => L.push('  - ' + [...s].join('  vs  '))); }
  if (!rel.length && !bare.length) L.push('  Is code me koi import nahi mila.');
  L.push('');
  L.push('Seema: ye check sirf likhe hue path dekhta hai. File asli me hai ya nahi, woh repo khol kar hi pata chalega.');
  L.push('Yaad rakho: ye rule se chala hai, AI se nahi.');
  return L.join('\n');
});

auto('license-header', 'License header', 'Files ek ke baad ek paste karo (har file "===" line se alag) - jis file me license header nahi, woh milegi.', v => {
  const t = String(v), L = ['License header:'], blocks = t.split(/^\s*={3,}\s*$/m), bad = [];
  let ok = 0;
  blocks.map(b => b.trim()).filter(Boolean).forEach((b, i) => {
    const head = b.split('\n').slice(0, 4).join('\n');
    if (/(MIT|Apache|GPL|BSD|SPDX|Copyright|\(c\)|license)/i.test(head)) ok++;
    else bad.push('  - file ' + (i + 1) + ': ' + b.split('\n')[0].slice(0, 45));
  });
  L.push('  Header mila: ' + ok);
  if (bad.length) { L.push('  Header nahi mila: ' + bad.length); bad.slice(0, 10).forEach(b => L.push(b)); }
  if (!ok && !bad.length) L.push('  Koi file nahi mili. Har file ke beech "===" ki line daalo.');
  L.push('');
  L.push('Yaad rakho: ye pehli 4 line me shabd dhoondhta hai, AI se nahi.');
  return L.join('\n');
});

auto('uptime-digest', 'Uptime digest', 'Check history paste karo (line me time aur up/down) - kitni der down tha aur kab, hisaab ban jayega.', v => {
  const t = String(v), L = ['Uptime digest:'], events = [];
  lines(t).forEach(l => {
    const st = /\b(down|fail|error|503|502|500|timeout)\b/i.test(l) ? 'down' : (/\b(up|ok|200|pass)\b/i.test(l) ? 'up' : null);
    if (!st) return;
    const tm = l.match(/(\d{1,2}:\d{2})/), dt = l.match(/(\d{4}-\d{2}-\d{2})/);
    events.push({ st, tm: tm ? tm[1] : '', dt: dt ? dt[1] : '', raw: l.slice(0, 60) });
  });
  if (!events.length) { L.push('  Koi up/down line nahi mili. Misal: 2026-12-12 22:16 down'); return L.join('\n'); }
  const downs = events.filter(e => e.st === 'down'), ups = events.filter(e => e.st === 'up');
  L.push('  Total check: ' + events.length + ' | theek: ' + ups.length + ' | down: ' + downs.length);
  if (downs.length) {
    L.push('  Down kab:');
    downs.slice(0, 10).forEach(d => L.push('  - ' + (d.dt ? d.dt + ' ' : '') + d.tm + '  ' + d.raw));
    if (downs.length > 10) L.push('  ...aur ' + (downs.length - 10));
    L.push('  Down share: ' + Math.round((downs.length / events.length) * 100) + '% checks');
  } else L.push('  Sab checks theek - koi down nahi.');
  L.push('');
  L.push('Seema: ye sirf paste ki hui lines ginta hai; asli uptime tool ke record se mila kar dekho.');
  L.push('Yaad rakho: ye rule se chala hai, AI se nahi.');
  return L.join('\n');
});

auto('cost-watch', 'Cost watch', 'Mahine ke kharch ki lines do (Naam | rupaye) - total, sabse bada kharch, aur kya free hai kya paid.', v => {
  const L = ['Cost watch:'], items = [], bad = [];
  let total = 0;
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const amt = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || !p[1] || isNaN(amt)) { bad.push((i + 1) + '. ' + l.slice(0, 40)); return; }
    items.push({ n: p[0], a: amt }); total += amt;
  });
  items.sort((a, b) => b.a - a.a);
  L.push('  Total: ' + total.toFixed(2));
  if (items.length) {
    L.push('  Sabse bada: ' + items[0].n + ' - ' + items[0].a.toFixed(2) + (total ? ' (' + Math.round(items[0].a / total * 100) + '%)' : ''));
    const free = items.filter(x => x.a === 0), paid = items.filter(x => x.a > 0);
    L.push('  Free: ' + free.length + ' | Paid: ' + paid.length);
    if (paid.length) { L.push('  Paise ja rahe hain:'); paid.slice(0, 8).forEach(x => L.push('  - ' + x.n + ': ' + x.a.toFixed(2))); }
  }
  if (bad.length) { L.push('  Ye lines samajh nahi aayi:'); bad.slice(0, 6).forEach(b => L.push('  ' + b)); }
  L.push('');
  L.push('Yaad rakho: ye sirf aapki di hui lines ka jod hai. Kisi plan ka free limit kitna hai, woh us site par khud dekh lo - yahan koi limit nahi maani gayi.');
  return L.join('\n');
});
