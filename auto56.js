/* Zama OS - batch 56: new unique rows #481-#490 (kitaab chhapai) */
auto('book-pages', 'Book pages', 'Kitne shabd aur ek page par kitne - kitne page ki kitaab.', v => {
  const L = ['Book pages:'];
  let words = 0, perPage = 300, front = 4;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(shabd|words)\s*\|?\s*([0-9]+)/i);
    if (a) { words = Number(a[2]); return; }
    const b = t.match(/^(per\s*page|ek\s*page)\s*\|?\s*([0-9]+)/i);
    if (b) { perPage = Number(b[2]) || 300; return; }
    const c = t.match(/^(aage|front|cover)\s*\|?\s*(\d+)/i);
    if (c) { front = Number(c[2]); return; }
  });
  if (!words) { L.push('  "shabd | 24000" aur "per page | 300" likho.'); return L.join('\n'); }
  const pages = Math.ceil(words / perPage);
  const total = pages + front;
  L.push('  Shabd: ' + words + ' | per page: ' + perPage);
  L.push('  Text page: ' + pages + ' | cover aur aage-peeche jod kar: ' + total);
  L.push('  16 page ke signature me: ' + Math.ceil(total / 16) + ' signature (' + Math.ceil(total / 16) * 16 + ' page)');
  L.push('');
  L.push('Yaad rakho: chhapai me page 8 ke guna me sasta padta hai - 4-8 page idhar-udhar kar lo.');
  return L.join('\n');
});

auto('book-print-cost', 'Print cost', 'Page, copy aur rate - kitne ki kitaab banegi.', v => {
  const L = ['Print cost:'];
  let pages = 0, copies = 0, rate = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(copy|nakal|kitab)\s*\|?\s*(\d+)/i);
    if (b) { copies = Number(b[2]); return; }
    const c = t.match(/^(rate|daam|per\s*page)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
  });
  if (!pages || !copies || !rate) { L.push('  "page | 100", "copy | 50", "rate | 0.8" (per page) likho.'); return L.join('\n'); }
  const one = pages * rate;
  L.push('  Page: ' + pages + ' | copy: ' + copies + ' | rate: Rs ' + rate + ' per page');
  L.push('  Ek kitaab: Rs ' + Math.round(one));
  L.push('  ' + copies + ' copy: Rs ' + Math.round(one * copies));
  L.push('  Per copy (10% kam volume se): Rs ' + Math.round(one * 0.9));
  L.push('');
  L.push('Yaad rakho: chhapa hua maal wapas nahi hota - pehle 2-3 copy proof ke liye chhapwao.');
  return L.join('\n');
});

auto('binding-cost', 'Binding cost', 'Kitni copy aur binding ka rate - kul kharcha.', v => {
  const L = ['Binding cost:'];
  let copies = 0, rate = 0, pages = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (a) { copies = Number(a[2]); return; }
    const b = t.match(/^(rate|daam|binding)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (c) { pages = Number(c[2]); return; }
  });
  if (!copies || !rate) { L.push('  "copy | 50" aur "rate | 40" (ek copy ki binding) likho.'); return L.join('\n'); }
  L.push('  Copy: ' + copies + ' x Rs ' + rate + ' = Rs ' + copies * rate);
  if (pages) {
    L.push('  Page: ' + pages + (pages > 100 ? ' - mote hisse ke liye rate thoda badhta hai (10-20%)' : ' - patla hissa, normal rate'));
    if (pages > 100) L.push('  Mota hone par: Rs ' + Math.round(copies * rate * 1.15));
  }
  L.push('');
  L.push('Yaad rakho: centre stitch sasta hota hai par kam page me, aur perfect binding mehngi par zyada page sambhalti hai.');
  return L.join('\n');
});

auto('edition-size', 'Edition size', 'Mahine kitni bikti hai aur kitne mahine ka stock - kitni copy chhapao.', v => {
  const L = ['Edition size:'];
  let perMonth = 0, months = 0, cost = 0, money = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(mahine|month|bikti)\s*\|?\s*(\d+)/i);
    if (a) { perMonth = Number(a[2]); return; }
    const b = t.match(/^(mahine\s*ka|months|stock)\s*\|?\s*(\d+)/i);
    if (b) { months = Number(b[2]); return; }
    const c = t.match(/^(cost|lagat)\s*\|?\s*([0-9.]+)/i);
    if (c) { cost = Number(c[2]); return; }
    const d = t.match(/^(paisa|budget)\s*\|?\s*([0-9.]+)/i);
    if (d) { money = Number(d[2]); return; }
  });
  if (!perMonth) { L.push('  "mahine | 20" (kitni bikti hai) aur "stock | 6" (kitne mahine ka) likho.'); return L.join('\n'); }
  const want = perMonth * (months || 6);
  L.push('  Bikri: ' + perMonth + ' copy mahine | stock: ' + (months || 6) + ' mahine');
  L.push('  Chhapna chahiye: ' + want + ' copy');
  if (cost) L.push('  Kharcha: Rs ' + Math.round(want * cost));
  if (money && cost) L.push('  Paisa Rs ' + money + ' hai to: ' + Math.floor(money / cost) + ' copy');
  L.push('');
  L.push('Yaad rakho: pehli baar kam chhapao - kitaab padi rehne se paisa phansta hai, aur doosri baar chhapna aasan hota hai.');
  return L.join('\n');
});

auto('royalty-calc', 'Royalty earning', 'Daam, copy aur hissa - likhne wale ko kitna milega.', v => {
  const L = ['Royalty earning:'];
  let price = 0, copies = 0, pct = 10;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(daam|price)\s*\|?\s*([0-9.]+)/i);
    if (a) { price = Number(a[2]); return; }
    const b = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (b) { copies = Number(b[2]); return; }
    const c = t.match(/^(hissa|royalty|percent)\s*\|?\s*([0-9.]+)/i);
    if (c) { pct = Number(c[2]) || 10; return; }
  });
  if (!price || !copies) { L.push('  "daam | 150", "copy | 200", "hissa | 10" (%) likho.'); return L.join('\n'); }
  const perCopy = price * pct / 100;
  L.push('  Daam: Rs ' + price + ' | copy: ' + copies + ' | hissa: ' + pct + '%');
  L.push('  Ek copy par: Rs ' + (Math.round(perCopy * 100) / 100));
  L.push('  Kul: Rs ' + Math.round(perCopy * copies));
  L.push('  Mahine me 20 bikti hain to: Rs ' + Math.round(perCopy * 20) + ' mahina');
  L.push('');
  L.push('Yaad rakho: royalty likhit me lo - zubaani tay hone par baad me hisaab par jhagda hota hai.');
  return L.join('\n');
});

auto('page-layout', 'Page layout', 'Page ka naap, margin aur font - ek page par kitne shabd.', v => {
  const L = ['Page layout:'];
  let pw = 5.5, ph = 8.5, margin = 0.75, font = 12;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|naap)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (a) { pw = Number(a[2]); ph = Number(a[3]); return; }
    const b = t.match(/^(margin|kinara)\s*\|?\s*([0-9.]+)/i);
    if (b) { margin = Number(b[2]); return; }
    const c = t.match(/^(font|akshar)\s*\|?\s*([0-9.]+)/i);
    if (c) { font = Number(c[2]); return; }
  });
  const tw = pw - 2 * margin, th = ph - 2 * margin;
  const lineCount = Math.floor(th * 72 / (font * 1.4));
  const charsPerLine = Math.floor(tw * 72 / (font * 0.5));
  const wordsPerPage = Math.round(lineCount * charsPerLine / 6);
  L.push('  Page: ' + pw + ' x ' + ph + ' inch | margin: ' + margin + ' | font: ' + font);
  L.push('  Likhne ki jagah: ' + (Math.round(tw * 100) / 100) + ' x ' + (Math.round(th * 100) / 100) + ' inch');
  L.push('  Ek page par: ' + lineCount + ' line, ' + charsPerLine + ' akshar, lagbhag ' + wordsPerPage + ' shabd');
  L.push('  24000 shabd ki kitaab: ' + Math.ceil(24000 / wordsPerPage) + ' page');
  L.push('');
  L.push('Yaad rakho: font 11-12 sabse aaram se padha jata hai - chhota font kagaz bachata hai par log padhna chhod dete hain.');
  return L.join('\n');
});

auto('cover-cost', 'Cover cost', 'Design aur chhapai - cover par kitna kharch.', v => {
  const L = ['Cover cost:'];
  let design = 0, perCopy = 0, copies = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(design|banwana)\s*\|?\s*([0-9.]+)/i);
    if (a) { design = Number(a[2]); return; }
    const b = t.match(/^(per\s*copy|ek\s*copy)\s*\|?\s*([0-9.]+)/i);
    if (b) { perCopy = Number(b[2]); return; }
    const c = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (c) { copies = Number(c[2]); return; }
  });
  if (!design && !perCopy) { L.push('  "design | 800" (ek baar) aur "per copy | 15" likho.'); return L.join('\n'); }
  const printTotal = perCopy * (copies || 1);
  L.push('  Design (ek baar): Rs ' + design);
  L.push('  Chhapai: ' + (copies || 1) + ' copy x Rs ' + perCopy + ' = Rs ' + printTotal);
  L.push('  Kul: Rs ' + (design + printTotal));
  if (copies) L.push('  Per copy: Rs ' + Math.round((design + printTotal) / copies));
  L.push('');
  L.push('Yaad rakho: design ka kharcha ek baar hota hai - jitni copy, utna sasta per copy padta hai.');
  return L.join('\n');
});

auto('paper-weight', 'Paper weight', 'Page, copy aur gsm - kitna kagaz lagega.', v => {
  const L = ['Paper weight:'];
  let pages = 0, copies = 0, gsm = 70;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (b) { copies = Number(b[2]); return; }
    const c = t.match(/^(gsm|kagaz)\s*\|?\s*(\d+)/i);
    if (c) { gsm = Number(c[2]) || 70; return; }
  });
  if (!pages || !copies) { L.push('  "page | 100", "copy | 50", "gsm | 70" likho.'); return L.join('\n'); }
  const sheets = Math.ceil(pages / 2) * copies;
  const kg = sheets * (gsm / 1000) * 0.0325;
  L.push('  Page: ' + pages + ' | copy: ' + copies + ' | kagaz: ' + gsm + ' gsm');
  L.push('  Sheet (dono taraf): ' + sheets + ' | ream (500): ' + Math.ceil(sheets / 500));
  L.push('  Wazan lagbhag: ' + (Math.round(kg * 10) / 10) + ' kg');
  L.push('  Ek kitaab ka wazan: ' + (Math.round(kg / copies * 1000)) + ' gram');
  L.push('');
  L.push('Yaad rakho: 70-80 gsm theek hai; 60 gsm par doosre page ki chhapai dikhne lagti hai.');
  return L.join('\n');
});

auto('print-vs-digital', 'Print vs digital', 'Copy ka kharcha aur digital ka - kaun sasta padta hai.', v => {
  const L = ['Print vs digital:'];
  let printCost = 0, copies = 0, digital = 0, price = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(print|chhap)\s*\|?\s*([0-9.]+)/i);
    if (a) { printCost = Number(a[2]); return; }
    const b = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (b) { copies = Number(b[2]); return; }
    const c = t.match(/^(digital|online)\s*\|?\s*([0-9.]+)/i);
    if (c) { digital = Number(c[2]); return; }
    const d = t.match(/^(daam|price)\s*\|?\s*([0-9.]+)/i);
    if (d) { price = Number(d[2]); return; }
  });
  if (!printCost || !copies) { L.push('  "print | 40" (ek copy ka), "copy | 50", "digital | 0" likho.'); return L.join('\n'); }
  const pTotal = printCost * copies;
  L.push('  Chhapai: Rs ' + printCost + ' x ' + copies + ' = Rs ' + pTotal);
  L.push('  Digital: Rs ' + digital + ' (lagbhag, ek baar)');
  L.push('  Fark: Rs ' + Math.round(pTotal - digital));
  if (price) {
    L.push('  Bikri Rs ' + price + ' par: chhapai se Rs ' + Math.round((price - printCost) * copies) + ' munafa');
    if (digital > 0 && price > printCost) L.push('  Break-even: ' + Math.ceil(digital / (price - printCost)) + ' copy');
  }
  L.push('');
  L.push('Yaad rakho: chhapai tab karo jab log haath me lena chahein - warna digital sasta aur turant hai.');
  return L.join('\n');
});

auto('proof-checklist', 'Proof checklist', 'Chhapai se pehle kya check karna hai.', v => {
  const L = ['Proof checklist:'];
  const raw = lines(v).join(' ').toLowerCase();
  const book = /kitab|book/.test(raw) || !raw;
  const items = ['Naam aur spelling har jagah ek jaisi', 'Page number sahi chadh rahe hain?', 'Index ke page number milte hain?', 'Koi page khaali ya adhoora nahi', 'Tasveer aur uske neeche likha sahi', 'Aakhri page par chhapne ki jagah', 'Kagaz aur size jo tay hua wahi hai', 'Rate aur copy ki ginti likhit me'];
  if (book) items.push('Cover par naam, lekhak aur daam sahi');
  L.push('  Chhapai se pehle:');
  items.forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  L.push('');
  L.push('Sabse zaroori: ek copy nikaal kar poora padho - chhapne ke baad sudharna mehnga padta hai.');
  return L.join('\n');
});
