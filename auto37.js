/* Zama OS - batch 37: new unique rows #291-#300 (grocery + kitchen) */
auto('grocery-category', 'Grocery list by section', 'Saaman ki lines do - list market ke section ke hisab se, taaki bina bhaag-daud khareedo.', v => {
  const L = ['Grocery list:'], map = {};
  const sec = [
    { k: 'Sabzi', w: ['tamatar', 'pyaz', 'aloo', 'dhania', 'mirch', 'adrak', 'lehsun', 'gobhi', 'palak', 'bhindi', 'kheera', 'nimbu'] },
    { k: 'Daal-Chawal', w: ['daal', 'chawal', 'atta', 'maida', 'besan', 'suji', 'chana', 'rajma', 'poha'] },
    { k: 'Masala', w: ['namak', 'haldi', 'mirch powder', 'dhania powder', 'garam masala', 'jeera', 'tej patta', 'elaichi'] },
    { k: 'Tel-Ghee', w: ['tel', 'oil', 'ghee', 'butter', 'vanaspati'] },
    { k: 'Doodh', w: ['doodh', 'dahi', 'paneer', 'cream', 'chaach'] },
    { k: 'Saaf-safai', w: ['sabun', 'surf', 'phenol', 'brush', 'towel', 'shampoo', 'paste'] }
  ];
  let n = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    n++;
    const low = t.toLowerCase();
    let s = 'Baaki';
    for (const g of sec) if (g.w.some(w => low.includes(w))) { s = g.k; break; }
    (map[s] = map[s] || []).push(t);
  });
  if (!n) { L.push('  Ek line me ek saaman likho, jaise: tamatar 1 kg'); return L.join('\n'); }
  const order = sec.map(g => g.k).concat('Baaki');
  order.forEach(k => {
    if (!map[k]) return;
    L.push('  ' + k + ' (' + map[k].length + '):');
    map[k].forEach(x => L.push('    - ' + x));
  });
  L.push('');
  L.push('Total ' + n + ' saaman. Yaad rakho: list banake jao to bina zaroorat ka saaman kam aata hai.');
  return L.join('\n');
});

auto('recipe-scale', 'Recipe scale', 'Recipe kisi ke liye hai aur aapko kitne logon ko banana hai - saaman naye naap me.', v => {
  const L = ['Recipe scale:'], rows = [];
  let from = 4, to = 4;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const m = t.match(/^(\d+)\s*(?:se|se\s+|log\s*)?\s*\|?\s*(\d+)?/i);
    if (/^log\b/i.test(t) || /se\s*\d+/i.test(t)) {
      const p = t.replace(/[^0-9|]/g, ' ').trim().split(/\s+/).map(Number).filter(x => !isNaN(x));
      if (p.length >= 2) { from = p[0]; to = p[1]; }
      else if (p.length === 1) { to = p[0]; }
      return;
    }
    const parts = t.split('|').map(s => s.trim());
    if (parts.length >= 3) rows.push({ q: parts[0], u: parts[1], i: parts[2] });
    else if (parts.length === 2) rows.push({ q: parts[0], u: '', i: parts[1] });
    else if (m && !isNaN(Number(m[1])) && parts.length === 1 && /^[0-9]/.test(t) && /[a-z]/i.test(t)) {
      const q = t.match(/^([0-9.]+)\s*(.*)$/);
      rows.push({ q: q[1], u: '', i: q[2] });
    }
  });
  if (!rows.length) { L.push('  Pehli line: log 4 se 6 | phir: 2 | cup | chawal'); return L.join('\n'); }
  const f = Math.max(1, from || 4), k = (to || f) / f;
  L.push('  Pehle ' + f + ' logon ke liye tha, ab ' + (to || f) + ' logon ke liye (' + (Math.round(k * 100) / 100) + 'x)');
  rows.forEach(r => {
    const n = Number(r.q);
    const val = isNaN(n) ? r.q : String(Math.round(n * k * 100) / 100);
    L.push('  - ' + val + (r.u ? ' ' + r.u : '') + ' ' + r.i);
  });
  L.push('');
  L.push('Yaad rakho: masala thoda kam se shuru karo - namak baad me badha sakte ho, kam nahi kar sakte.');
  return L.join('\n');
});

auto('meal-budget', 'Meal budget', 'Saaman | price lines do - ek meal ka kharcha aur ek plate ka hisaab.', v => {
  const L = ['Meal budget:'], items = [];
  let plates = 4, total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    if (/^(plate|log|logon)/i.test(p[0])) { const n = Number(p[1].replace(/[^0-9]/g, '')); if (n) plates = n; return; }
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(price)) return;
    items.push({ n: p[0], p: price });
    total += price;
  });
  if (!items.length) { L.push('  Format: tel | 40  (aur "plate | 4" bhi likh sakte ho)'); return L.join('\n'); }
  L.push('  Saaman: ' + items.length + ' | kharcha: Rs ' + total);
  items.sort((a, b) => b.p - a.p).forEach(i => L.push('  - ' + i.n + ': Rs ' + i.p + ' (' + Math.round(i.p / total * 100) + '%)'));
  L.push('  Ek plate: Rs ' + Math.round(total / plates) + ' (' + plates + ' plate)');
  L.push('');
  L.push('Sabse bhaari: ' + items[0].n + ' (Rs ' + items[0].p + '). Wahi sabse pehle kam karne layak hai.');
  return L.join('\n');
});

auto('unit-price', 'Price per kg / litre', 'Saaman | price | weight lines do - kaun sasta hai, per kg/litre hisaab se.', v => {
  const L = ['Price per kg/litre:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    const q = p[2].toLowerCase();
    const num = Number(q.replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(price) || isNaN(num) || !num) return;
    let kg = num;
    if (/g\b|gram/.test(q) && !/kg/.test(q)) kg = num / 1000;
    if (/ml\b/.test(q)) kg = num / 1000;
    rows.push({ n: p[0], price, kg, per: price / kg, unit: /ml|litre|l\b/.test(q) ? 'litre' : 'kg' });
  });
  if (!rows.length) { L.push('  Format: chawal 5kg | 350 | 5kg'); return L.join('\n'); }
  rows.sort((a, b) => a.per - b.per);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': Rs ' + Math.round(r.per) + ' per ' + r.unit + ' (Rs ' + r.price + ' / ' + r.kg + ' ' + r.unit + ')'));
  if (rows.length > 1) {
    const gap = rows[rows.length - 1].per - rows[0].per;
    L.push('');
    L.push('Sabse sasta: ' + rows[0].n + '. Sabse mehnga: ' + rows[rows.length - 1].n + '. Fark Rs ' + Math.round(gap) + ' per ' + rows[0].unit + '.');
  }
  return L.join('\n');
});

auto('pantry-gap', 'Pantry gap', 'Recipe ka saaman | ghar me jo hai lines do - kya lana hai.', v => {
  const L = ['Pantry gap:'];
  let have = [];
  const need = [];
  let inHave = false;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    if (/^(ghar|pas|hai|available)/i.test(t) && !t.includes('|')) { inHave = true; return; }
    if (t.includes('|') && !inHave) { t.split('|').forEach(x => { if (x.trim()) need.push(x.trim()); }); return; }
    if (inHave) have.push(t.toLowerCase());
    else need.push(t.trim());
  });
  if (!need.length) { L.push('  Pehle recipe ka saaman likho, phir "ghar" line, phir jo ghar me hai.'); return L.join('\n'); }
  const missing = need.filter(n => !have.some(h => h.includes(n.toLowerCase()) || n.toLowerCase().includes(h)));
  L.push('  Chahiye: ' + need.length + ' | ghar me: ' + have.length + ' | lana hai: ' + missing.length);
  if (missing.length) { L.push('  Lana hai:'); missing.forEach(m => L.push('    - ' + m)); }
  else L.push('  Sab kuch ghar me hai - market jaane ki zaroorat nahi.');
  const extra = have.filter(h => !need.some(n => n.toLowerCase().includes(h) || h.includes(n.toLowerCase())));
  if (extra.length) L.push('  Ghar me extra: ' + extra.slice(0, 6).join(', '));
  return L.join('\n');
});

auto('cook-order', 'Cooking order', 'Dish | minute lines do - kaunsi dish kab chadhaani hai, sab saath taiyaar.', v => {
  const L = ['Cooking order:'], d = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const m = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(m) || !m) return;
    d.push({ n: p[0], m });
  });
  if (!d.length) { L.push('  Format: chawal | 25'); return L.join('\n'); }
  d.sort((a, b) => b.m - a.m);
  const longest = d[0].m;
  L.push('  Sabse lambi dish: ' + d[0].n + ' (' + longest + ' min)');
  d.forEach(x => L.push('  - ' + x.n + ' (' + x.m + ' min): ' + (longest - x.m) + ' min baad chadhao'));
  L.push('');
  L.push('Yaad rakho: jo sabse lambi hai wo pehle, aur jo jaldi banti hai wo aakhir me - tabhi sab garam milega.');
  return L.join('\n');
});

auto('serve-plan', 'Serve time plan', 'Khana kab serve karna hai aur har dish ka minute - kab shuru karo.', v => {
  const L = ['Serve time plan:'], d = [];
  let serve = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const tm = t.match(/^serve\s*\|?\s*([0-9]{1,2})[:.]([0-9]{2})/i);
    if (tm) { serve = tm[1].padStart(2, '0') + ':' + tm[2]; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const m = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(m) || !m) return;
    d.push({ n: p[0], m });
  });
  if (!d.length) { L.push('  Pehli line: serve | 20:30 | phir: chawal | 25'); return L.join('\n'); }
  if (!serve) { L.push('  "serve | 20:30" line bhi likho.'); return L.join('\n'); }
  const [sh, sm] = serve.split(':').map(Number);
  let base = sh * 60 + sm;
  d.sort((a, b) => b.m - a.m);
  d.forEach(x => {
    const start = base - x.m;
    const h = Math.floor(((start % 1440) + 1440) % 1440 / 60), mi = ((start % 60) + 60) % 60;
    L.push('  - ' + x.n + ' (' + x.m + ' min): ' + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + ' baje shuru');
  });
  L.push('');
  L.push('Serve: ' + serve + '. 5 min pehle table laga lo.');
  return L.join('\n');
});

auto('leftover-plan', 'Leftover plan', 'Kitna bana (plate) aur kitne log - kitna bachega, agle din ka plan.', v => {
  const L = ['Leftover plan:'], rows = [];
  let people = 4;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    if (/^(log|logon|people)/i.test(p[0])) { const n = Number(p[1].replace(/[^0-9]/g, '')); if (n) people = n; return; }
    const n = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], q: n });
  });
  if (!rows.length) { L.push('  Format: chawal | 6   (plate me) aur "log | 4"'); return L.join('\n'); }
  L.push('  Log: ' + people);
  rows.forEach(r => {
    const per = r.q / people, left = r.q - people;
    L.push('  - ' + r.n + ': ' + r.q + ' plate, ek aadmi ko ' + (Math.round(per * 100) / 100) + ' plate' + (left > 0 ? ', bachega ' + left + ' plate' : ', thoda kam hai'));
  });
  const tot = rows.reduce((a, b) => a + b.q, 0), totLeft = tot - people * rows.length;
  L.push('');
  L.push(totLeft > 0 ? 'Total bachega lagbhag ' + totLeft + ' plate - agle din ka ek meal ban jayega. Fridge me rakho, 2 din me kha lo.' : 'Sab kharch ho jayega - kuch bachane ke liye pehle nikaal lo.');
  return L.join('\n');
});

auto('weekly-menu', 'Weekly menu', 'Dish ki lines aur din - hafte ka menu bina repeat.', v => {
  const L = ['Weekly menu:'], d = [];
  let days = 7;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const dm = t.match(/^din\s*\|?\s*(\d+)/i);
    if (dm) { days = Number(dm[1]) || 7; return; }
    d.push(t);
  });
  if (!d.length) { L.push('  Ek line me ek dish. "din | 7" se din badal sakte ho.'); return L.join('\n'); }
  const names = ['Somvar', 'Mangalvar', 'Budhvar', 'Guruvar', 'Shukravar', 'Shanivar', 'Ravivar'];
  L.push('  Dish: ' + d.length + ' | din: ' + days);
  for (let i = 0; i < days; i++) L.push('  ' + names[i % 7] + ': ' + d[i % d.length] + (i >= d.length ? ' (repeat)' : ''));
  if (d.length < days) L.push('  ' + (days - d.length) + ' din repeat honge - 2-3 dish aur likho to poora hafta naya rahega.');
  return L.join('\n');
});

auto('pack-count', 'Pack count', 'Ek aadmi ka naap, log, aur pack size - kitne pack lene hain.', v => {
  const L = ['Pack count:'], rows = [];
  let people = 4;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    if (/^(log|logon|people)/i.test(p[0])) { const n = Number(p[1].replace(/[^0-9]/g, '')); if (n) people = n; return; }
    const per = Number(p[1].replace(/[^0-9.]/g, ''));
    const pack = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(per)) return;
    rows.push({ n: p[0], per, pack: isNaN(pack) ? 0 : pack, u: (p[3] || '') });
  });
  if (!rows.length) { L.push('  Format: chawal | 150 | 5000 | g  (ek aadmi ka naap, pack size)'); return L.join('\n'); }
  L.push('  Log: ' + people);
  rows.forEach(r => {
    const need = r.per * people;
    if (r.pack) {
      const packs = Math.ceil(need / r.pack);
      L.push('  - ' + r.n + ': chahiye ' + need + r.u + ' | ' + packs + ' pack (' + (packs * r.pack) + r.u + ')');
    } else L.push('  - ' + r.n + ': chahiye ' + need + r.u + ' (pack size nahi diya)');
  });
  L.push('');
  L.push('Yaad rakho: pack size se thoda zyada lena padta hai - kam padne se behtar hai.');
  return L.join('\n');
});
