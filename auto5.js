/* Zama OS - batch 5 automations (rules, no keys, no network) */
auto('quote-total', 'Quote total', 'Item | qty | rate lines do - har line ka total, poora total, 50% advance aur baaki nikal kar dikhega.', v => {
  const L = ['Quote:'], bad = [];
  let total = 0, n = 0;
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const qty = Number((p[1] || '').replace(/[^0-9.]/g, '')), rate = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || !qty || !rate) { bad.push((i + 1) + '. ' + l.slice(0, 60)); return; }
    const amt = qty * rate; total += amt; n++;
    L.push('  ' + p[0] + ': ' + qty + ' x ' + rate + ' = ' + amt.toFixed(2));
  });
  if (!n) L.push('  Koi sahi line nahi mili. Format: Naam | 2 | 150');
  L.push('');
  L.push('Poora total: ' + total.toFixed(2));
  L.push('Advance 50%: ' + (total / 2).toFixed(2));
  L.push('Baaki 50%: ' + (total / 2).toFixed(2));
  if (bad.length) { L.push(''); L.push('Ye lines chhoot gayi (format theek karo):'); bad.forEach(b => L.push('  ' + b)); }
  L.push('');
  L.push('Yaad rakho: ye hisaab rule se laga hai, AI se nahi. Paisa bhejne se pehle khud ek baar jaanch lo.');
  return L.join('\n');
});

auto('placeholder-check', 'Placeholder check', 'Message paste karo - {naam} jaise chhoote hue placeholder pakad kar dikhega, bhejne se pehle.', v => {
  const t = String(v), found = {}, order = [];
  const re = /\{\{?\s*([^{}\n]{1,30}?)\s*\}?\}|\$\{\s*([^}\n]{1,30}?)\s*\}|\[([A-Za-z][^\]\n]{1,30})\]|<([A-Za-z][^>\n]{1,30})>/g;
  let m;
  while ((m = re.exec(t))) {
    const name = (m[1] || m[2] || m[3] || m[4]).trim();
    if (!order.includes(name)) order.push(name);
    found[name] = (found[name] || 0) + 1;
  }
  const L = ['Placeholder check:'];
  if (!order.length) L.push('  Koi placeholder nahi mila - message bhejne layak lagta hai.');
  else {
    L.push('  ' + order.length + ' placeholder mile (' + order.reduce((a, k) => a + found[k], 0) + ' jagah):');
    order.forEach(k => L.push('  - ' + k + ' x' + found[k]));
    L.push('');
    L.push('Bhejne se pehle har ek ki jagah asli cheez likho, warna saamne wala samajh nahi payega.');
  }
  L.push('');
  L.push('Yaad rakho: ye rule se chala hai, AI se nahi.');
  return L.join('\n');
});

auto('meta-length', 'Meta description length', 'Ek line me ek description do - 155 se lambi, khaali, ya theek - sab list ho jayegi.', v => {
  const L = ['Meta description check:'], bad = [];
  let ok = 0;
  lines(v).forEach((l, i) => {
    const s = l.replace(/^[-*]\s*/, '').trim();
    const len = s.length;
    if (!len) { bad.push((i + 1) + '. khaali'); return; }
    if (len > 155) { bad.push((i + 1) + '. ' + len + ' akshar - 155 se ' + (len - 155) + ' zyada: ' + s.slice(0, 45) + '...'); return; }
    if (len < 70) { bad.push((i + 1) + '. ' + len + ' akshar - bahut chhoti (70 se kam)'); return; }
    ok++;
  });
  L.push('  Theek: ' + ok);
  if (bad.length) { L.push('  Theek karni hai: ' + bad.length); bad.forEach(b => L.push('  - ' + b)); }
  if (!bad.length && ok) L.push('  Sab theek hai.');
  L.push('');
  L.push('Yaad rakho: 155 akshar Google ke dikhne wale hisaab se rakha gaya rule hai, AI se nahi.');
  return L.join('\n');
});

auto('csv-columns', 'CSV column check', 'CSV paste karo - jis line me column kam ya zyada hain, woh line number ke saath milegi.', v => {
  const rows = lines(v);
  if (!rows.length) return 'CSV khaali hai. Pehli line header, uske baad data.';
  const count = l => {
    let n = 1, q = false;
    for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) n++; }
    return n;
  };
  const head = count(rows[0]), hdr = rows[0].split(',').map(s => s.trim().toLowerCase());
  const L = ['CSV column check:', '  Header me ' + head + ' column.'];
  const bad = [];
  rows.slice(1).forEach((r, i) => { const c = count(r); if (c !== head) bad.push('  - line ' + (i + 2) + ': ' + c + ' column (chahiye ' + head + ')'); });
  const dup = hdr.filter((h, i) => h && hdr.indexOf(h) !== i);
  if (bad.length) { L.push('  Galat lines: ' + bad.length); bad.slice(0, 15).forEach(b => L.push(b)); if (bad.length > 15) L.push('  ...aur ' + (bad.length - 15) + ' lines.'); }
  else L.push('  Sab lines me column barabar hain.');
  if (dup.length) L.push('  Ek hi naam ke column do baar: ' + [...new Set(dup)].join(', '));
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});
