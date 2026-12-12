/* Zama OS - batch 60: new unique rows #521-#530 (library labels aur cards) */
auto('label-count', 'Label sheets', 'Kitni kitab aur ek sheet par kitne label - kitni sheet chahiye.', v => {
  const L = ['Label sheets:'];
  let books = 0, perSheet = 24, extra = 5;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kitab|books|label)\s*\|?\s*(\d+)/i);
    if (a) { books = Number(a[2]); return; }
    const b = t.match(/^(per\s*sheet|ek\s*sheet)\s*\|?\s*(\d+)/i);
    if (b) { perSheet = Number(b[2]) || 24; return; }
    const c = t.match(/^(extra|waste)\s*\|?\s*(\d+)/i);
    if (c) { extra = Number(c[2]); return; }
  });
  if (!books) { L.push('  "kitab | 320" aur "per sheet | 24" likho.'); return L.join('\n'); }
  const need = Math.ceil(books * (1 + extra / 100));
  L.push('  Kitab: ' + books + ' | ek sheet par: ' + perSheet + ' label');
  L.push('  Label chahiye: ' + need + ' (' + extra + '% extra ke saath)');
  L.push('  Sheet: ' + Math.ceil(need / perSheet));
  L.push('');
  L.push('Yaad rakho: extra label rakho - print kharab ho jaye ya label phat jaye to dobara print karna padta hai.');
  return L.join('\n');
});

auto('label-size', 'Labels per row', 'Sheet ki chaudai aur label ki chaudai - ek line me kitne.', v => {
  const L = ['Labels per row:'];
  let sheetW = 210, sheetH = 297, labelW = 50, labelH = 25, gap = 2;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(sheet)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (a) { sheetW = Number(a[2]); sheetH = Number(a[3]); return; }
    const b = t.match(/^(label)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (b) { labelW = Number(b[2]); labelH = Number(b[3]); return; }
    const c = t.match(/^(gap|doori)\s*\|?\s*([0-9.]+)/i);
    if (c) { gap = Number(c[2]); return; }
  });
  const cols = Math.floor((sheetW + gap) / (labelW + gap));
  const rows = Math.floor((sheetH + gap) / (labelH + gap));
  L.push('  Sheet: ' + sheetW + ' x ' + sheetH + ' mm | label: ' + labelW + ' x ' + labelH + ' mm | gap: ' + gap);
  L.push('  Ek line me: ' + cols + ' | line: ' + rows);
  L.push('  Ek sheet par: ' + cols * rows + ' label');
  L.push('  Bacha hua kinara: ' + Math.round(sheetW - cols * (labelW + gap) + gap) + ' mm');
  L.push('');
  L.push('Yaad rakho: gap 2 mm se kam rakho to kaatne me label kharab hota hai.');
  return L.join('\n');
});

auto('barcode-series', 'Label number series', 'Shuru ka number aur kitne - kaunse number kis label par.', v => {
  const L = ['Label number series:'];
  let start = 1, count = 0, pad = 4, prefix = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(shuru|start)\s*\|?\s*([0-9]+)/i);
    if (a) { start = Number(a[2]); return; }
    const b = t.match(/^(kitne|count|label)\s*\|?\s*(\d+)/i);
    if (b) { count = Number(b[2]); return; }
    const c = t.match(/^(ank|digits|pad)\s*\|?\s*(\d+)/i);
    if (c) { pad = Number(c[2]) || 4; return; }
    const d = t.match(/^(prefix|aage)\s*\|?\s*(.+)/i);
    if (d) { prefix = d[2]; return; }
  });
  if (!count) { L.push('  "shuru | 1" aur "kitne | 320" likho. "prefix | HUS" bhi.'); return L.join('\n'); }
  const fmt = n => prefix + String(n).padStart(pad, '0');
  L.push('  Number: ' + fmt(start) + ' se ' + fmt(start + count - 1) + ' tak');
  L.push('  Kul label: ' + count + ' | digits: ' + pad);
  [0, Math.floor(count / 2), count - 1].forEach(i => L.push('  Label ' + (i + 1) + ': ' + fmt(start + i)));
  L.push('');
  L.push('Yaad rakho: number series likh kar rakho - ek label galat chipka to poora register milana mushkil ho jata hai.');
  return L.join('\n');
});

auto('member-cards', 'Member cards', 'Kitne member aur ek sheet par kitne card - kitni sheet.', v => {
  const L = ['Member cards:'];
  let members = 0, perSheet = 10, extra = 10;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(member|log|card)\s*\|?\s*(\d+)/i);
    if (a) { members = Number(a[2]); return; }
    const b = t.match(/^(per\s*sheet|ek\s*sheet)\s*\|?\s*(\d+)/i);
    if (b) { perSheet = Number(b[2]) || 10; return; }
    const c = t.match(/^(extra|waste)\s*\|?\s*(\d+)/i);
    if (c) { extra = Number(c[2]); return; }
  });
  if (!members) { L.push('  "member | 60" aur "per sheet | 10" likho.'); return L.join('\n'); }
  const need = Math.ceil(members * (1 + extra / 100));
  L.push('  Member: ' + members + ' | ek sheet par: ' + perSheet);
  L.push('  Card chahiye: ' + need + ' | sheet: ' + Math.ceil(need / perSheet));
  L.push('  Dono taraf print: ' + Math.ceil(need / perSheet) + ' sheet (front + back ek hi sheet me)');
  L.push('');
  L.push('Yaad rakho: card par naam, member number aur phone likho - library me pehchan ka yahi sabse aasan tareeka hai.');
  return L.join('\n');
});

auto('card-size', 'Card size fit', 'Card ka naap aur sheet - ek sheet me kitne card.', v => {
  const L = ['Card size fit:'];
  let cw = 85, ch = 54, sw = 297, shh = 210;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(card)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (a) { cw = Number(a[2]); ch = Number(a[3]); return; }
    const b = t.match(/^(sheet)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (b) { sw = Number(b[2]); shh = Number(b[3]); return; }
  });
  const a1 = Math.floor(sw / cw) * Math.floor(shh / ch);
  const a2 = Math.floor(sw / ch) * Math.floor(shh / cw);
  L.push('  Card: ' + cw + ' x ' + ch + ' mm | sheet: ' + sw + ' x ' + shh + ' mm');
  L.push('  Seedha: ' + a1 + ' card | ghumakar: ' + a2 + ' card');
  L.push('  Behtar: ' + (a1 >= a2 ? 'seedha layout' : 'ghumakar layout') + ' (' + Math.max(a1, a2) + ' card)');
  L.push('  Kinara: ' + Math.round(sw - Math.floor(sw / cw) * cw) + ' x ' + Math.round(shh - Math.floor(shh / ch) * ch) + ' mm');
  L.push('');
  L.push('Yaad rakho: katne ke liye har taraf 3 mm chhodo - warna card chhota ban jata hai.');
  return L.join('\n');
});

auto('label-cost', 'Label cost', 'Sheet aur rate - label ka kharcha.', v => {
  const L = ['Label cost:'];
  let sheets = 0, rate = 0, perSheet = 24;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(sheet)\s*\|?\s*(\d+)/i);
    if (a) { sheets = Number(a[2]); return; }
    const b = t.match(/^(rate|daam|price)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(per\s*sheet|ek\s*sheet\s*par)\s*\|?\s*(\d+)/i);
    if (c) { perSheet = Number(c[2]) || 24; return; }
  });
  if (!sheets || !rate) { L.push('  "sheet | 14" aur "rate | 20" (per sheet) likho.'); return L.join('\n'); }
  const labels = sheets * perSheet;
  L.push('  Sheet: ' + sheets + ' x Rs ' + rate + ' = Rs ' + Math.round(sheets * rate));
  L.push('  Label: ' + labels + ' | ek label ka kharcha: Rs ' + (Math.round(rate / perSheet * 100) / 100));
  L.push('  Ink/toner alag: lagbhag Rs ' + Math.round(sheets * 3));
  L.push('');
  L.push('Yaad rakho: sticker sheet mehngi hoti hai par chipkana aasan - simple kaagaz sasta par mehnat zyada.');
  return L.join('\n');
});

auto('spine-label', 'Spine label', 'Kitab ki motai aur label ki unchai - spine par aayega ya nahi.', v => {
  const L = ['Spine label:'];
  let pages = 0, height = 0, gsm = 70;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(label|unchai)\s*\|?\s*([0-9.]+)/i);
    if (b) { height = Number(b[2]); return; }
    const c = t.match(/^(gsm|kagaz)\s*\|?\s*(\d+)/i);
    if (c) { gsm = Number(c[2]) || 70; return; }
  });
  if (!pages) { L.push('  "page | 200" aur "label | 12" (mm unchai) likho.'); return L.join('\n'); }
  const spine = pages * gsm / 2000 * 2;
  L.push('  Page: ' + pages + ' | kagaz: ' + gsm + ' gsm');
  L.push('  Spine ki motai: lagbhag ' + (Math.round(spine * 10) / 10) + ' mm');
  if (height) L.push(height <= spine - 1 ? '  Label aayega (spine ' + (Math.round(spine * 10) / 10) + ' mm, label ' + height + ' mm).' : '  Label nahi aayega - chhota label lo (spine se 2 mm kam).');
  L.push('');
  L.push('Yaad rakho: patli kitab par spine label nahi tikta - cover par label lagao.');
  return L.join('\n');
});

auto('shelf-tags', 'Shelf tags', 'Almari, shelf aur ek shelf par kitne tag - kul tag.', v => {
  const L = ['Shelf tags:'];
  let almari = 0, shelves = 0, perShelf = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(almari|cabinet)\s*\|?\s*(\d+)/i);
    if (a) { almari = Number(a[2]); return; }
    const b = t.match(/^(shelf)\s*\|?\s*(\d+)/i);
    if (b) { shelves = Number(b[2]); return; }
    const c = t.match(/^(per\s*shelf|ek\s*shelf)\s*\|?\s*(\d+)/i);
    if (c) { perShelf = Number(c[2]) || 1; return; }
  });
  if (!almari) { L.push('  "almari | 4", "shelf | 5", "per shelf | 1" likho.'); return L.join('\n'); }
  const s = shelves || 5;
  const tags = almari * s * perShelf;
  L.push('  Almari: ' + almari + ' | har almari me shelf: ' + s + ' | tag per shelf: ' + perShelf);
  L.push('  Kul tag: ' + tags);
  L.push('  Ek sheet (24 tag) par: ' + Math.ceil(tags / 24) + ' sheet');
  L.push('');
  L.push('Yaad rakho: tag par almari, shelf aur category teeno likho - dhoondhne me sabse zyada kaam aata hai.');
  return L.join('\n');
});

auto('cutting-plan', 'Cutting plan', 'Sheet aur label ka naap - kaise kaato, kitne tukde.', v => {
  const L = ['Cutting plan:'];
  let sw = 297, shh = 210, lw = 70, lh = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(sheet)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (a) { sw = Number(a[2]); shh = Number(a[3]); return; }
    const b = t.match(/^(label|tukda)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (b) { lw = Number(b[2]); lh = Number(b[3]); return; }
  });
  const cols = Math.floor(sw / lw), rows = Math.floor(shh / lh);
  L.push('  Sheet: ' + sw + ' x ' + shh + ' mm | label: ' + lw + ' x ' + lh + ' mm');
  L.push('  Lambai me: ' + cols + ' tukde | chaudai me: ' + rows + ' tukde');
  L.push('  Kul: ' + cols * rows + ' label ek sheet se');
  L.push('  Kaat: pehle ' + rows + ' baar ' + lh + ' mm ki line, phir har patti me ' + cols + ' baar ' + lw + ' mm');
  L.push('');
  L.push('Yaad rakho: scale aur cutter se kaato, kainchi se nahi - seedhi line se label theek lagta hai.');
  return L.join('\n');
});

auto('label-order', 'Label printing order', 'Category | kitab lines - kis tarteeb se label chhapein.', v => {
  const L = ['Label printing order:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], b: n });
  });
  if (!rows.length) { L.push('  Format: Urdu | 420'); return L.join('\n'); }
  rows.sort((a, b) => b.b - a.b);
  let tot = 0, sheets = 0;
  rows.forEach((r, i) => {
    const s = Math.ceil(r.b / 24);
    tot += r.b; sheets += s;
    L.push('  ' + (i + 1) + '. ' + r.n + ': ' + r.b + ' label -> ' + s + ' sheet');
  });
  L.push('');
  L.push('Kul: ' + tot + ' label | ' + sheets + ' sheet');
  L.push('Yaad rakho: sabse badi category pehle chhapwao - uske label sabse jaldi khatam hote hain.');
  return L.join('\n');
});
