/* Zama OS - batch 65: new unique rows #571-#580 (scan aur photo) */
auto('scan-dpi', 'Scan size', 'Kagaz ka naap aur dpi - file kitni badi banegi.', v => {
  const L = ['Scan size:'];
  let w = 8.27, h = 11.69, dpi = 300, color = 'colour';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|naap|size)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (a) { w = Number(a[2]); h = Number(a[3]); return; }
    const b = t.match(/^(dpi|quality)\s*\|?\s*(\d+)/i);
    if (b) { dpi = Number(b[2]); return; }
    const c = t.match(/^(colour|color|bw|kaala)/i);
    if (c) color = /bw|kaala/i.test(t) ? 'bw' : 'colour';
  });
  const px = Math.round(w * dpi) * Math.round(h * dpi);
  const mb = px * (color === 'bw' ? 0.3 : 1) / 8000000;
  L.push('  Page: ' + w + ' x ' + h + ' inch | dpi: ' + dpi + ' | ' + color);
  L.push('  Pixels: ' + Math.round(w * dpi) + ' x ' + Math.round(h * dpi));
  L.push('  File lagbhag: ' + (Math.round(mb * 10) / 10) + ' MB per page');
  L.push('  10 page: ' + Math.round(mb * 10) + ' MB');
  L.push('');
  L.push('Yaad rakho: sirf padhne ke liye 150 dpi kaafi hai - 300 dpi chhapne ke liye.');
  return L.join('\n');
});

auto('pdf-size', 'PDF size', 'Kitne page aur ek page ka MB - PDF kitna bada.', v => {
  const L = ['PDF size:'];
  let pages = 0, perPage = 0, limit = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(per\s*page|ek\s*page|mb)\s*\|?\s*([0-9.]+)/i);
    if (b) { perPage = Number(b[2]); return; }
    const c = t.match(/^(limit|seema)\s*\|?\s*([0-9.]+)/i);
    if (c) { limit = Number(c[2]); return; }
  });
  if (!pages || !perPage) { L.push('  "page | 20" aur "per page | 0.4" (MB) likho.'); return L.join('\n'); }
  const total = pages * perPage;
  L.push('  Page: ' + pages + ' | per page: ' + perPage + ' MB');
  L.push('  PDF: ' + (Math.round(total * 10) / 10) + ' MB');
  if (limit) L.push(total > limit ? '  Limit se ' + (Math.round((total - limit) * 10) / 10) + ' MB zyada - compress karo ya kam dpi me scan.' : '  Limit ke andar.');
  L.push('  Compress karne par: ' + (Math.round(total * 0.4 * 10) / 10) + ' MB (lagbhag 60% kam)');
  L.push('');
  L.push('Yaad rakho: WhatsApp par 100 MB tak hi jata hai - bade PDF ke liye Drive link bhejo.');
  return L.join('\n');
});

auto('photo-to-pdf', 'Photos to PDF', 'Kitni photo - ek PDF me kitne page, kitna MB.', v => {
  const L = ['Photos to PDF:'];
  let photos = 0, mbEach = 2, perPdf = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(photo|tasveer|page)\s*\|?\s*(\d+)/i);
    if (a) { photos = Number(a[2]); return; }
    const b = t.match(/^(mb|size|ek\s*photo)\s*\|?\s*([0-9.]+)/i);
    if (b) { mbEach = Number(b[2]); return; }
    const c = t.match(/^(pdf\s*me|per\s*pdf)\s*\|?\s*(\d+)/i);
    if (c) { perPdf = Number(c[2]); return; }
  });
  if (!photos) { L.push('  "photo | 30" aur "mb | 2" (ek photo) likho.'); return L.join('\n'); }
  const total = photos * mbEach;
  L.push('  Photo: ' + photos + ' x ' + mbEach + ' MB = ' + (Math.round(total * 10) / 10) + ' MB');
  if (perPdf) L.push('  ' + perPdf + ' page ki PDF: ' + Math.ceil(photos / perPdf) + ' file, har ek ' + (Math.round(perPdf * mbEach * 10) / 10) + ' MB');
  L.push('  Compress karke: ' + (Math.round(total * 0.3 * 10) / 10) + ' MB');
  L.push('');
  L.push('Yaad rakho: photo seedhi lo - tedhi photo ki PDF padhne me dikkat hoti hai.');
  return L.join('\n');
});

auto('photo-print-size', 'Photo print size', 'Photo ke pixel aur print size - saaf chhapegi ya nahi.', v => {
  const L = ['Photo print size:'];
  let wpx = 0, hpx = 0, inch = 0, dpi = 300;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(pixel|px|photo)\s*\|?\s*(\d+)\s*x\s*(\d+)/i);
    if (a) { wpx = Number(a[2]); hpx = Number(a[3]); return; }
    const b = t.match(/^(print|inch|size)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (b) { inch = Number(b[2]); return; }
    const c = t.match(/^(dpi|quality)\s*\|?\s*(\d+)/i);
    if (c) { dpi = Number(c[2]) || 300; return; }
  });
  if (!wpx || !hpx) { L.push('  "pixel | 3000 x 2000" aur "print | 6 x 4" (inch) likho.'); return L.join('\n'); }
  L.push('  Photo: ' + wpx + ' x ' + hpx + ' pixel');
  const maxInch = wpx / dpi;
  L.push('  ' + dpi + ' dpi par saaf chhapegi: ' + (Math.round(maxInch * 10) / 10) + ' x ' + (Math.round(hpx / dpi * 10) / 10) + ' inch');
  if (inch) L.push(inch <= maxInch ? '  ' + inch + ' inch ki print theek aayegi.' : '  ' + inch + ' inch ke liye kam pixel - dhundhli aayegi.');
  L.push('');
  L.push('Yaad rakho: 6x4 inch ke liye 1800x1200 pixel kaafi hai - usse zyada ka file bhaari hota hai.');
  return L.join('\n');
});

auto('scan-pages', 'Scan pages per day', 'Kitne page scan karne hain aur roz kitne - kitne din.', v => {
  const L = ['Scan pages per day:'];
  let pages = 0, perDay = 0, minPerPage = 0.5;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(roz|daily|din\s*me)\s*\|?\s*(\d+)/i);
    if (b) { perDay = Number(b[2]); return; }
    const c = t.match(/^(minute|samay)\s*\|?\s*([0-9.]+)/i);
    if (c) { minPerPage = Number(c[2]) || 0.5; return; }
  });
  if (!pages) { L.push('  "page | 400" aur "roz | 50" likho.'); return L.join('\n'); }
  const pd = perDay || 50, days = Math.ceil(pages / pd);
  L.push('  Page: ' + pages + ' | roz: ' + pd + ' | din: ' + days);
  L.push('  Roz ka samay: ' + (Math.round(pd * minPerPage * 10) / 10) + ' minute');
  L.push('  Kul samay: ' + (Math.round(pages * minPerPage / 6) / 10) + ' ghanta');
  L.push('');
  L.push('Yaad rakho: ek saath 100 se zyada page mat scan karo - naam galat pad jata hai.');
  return L.join('\n');
});

auto('photo-name', 'Photo naming', 'Kitni photo aur pattern - naam ki list.', v => {
  const L = ['Photo naming:'];
  let count = 0, start = 1, prefix = 'photo';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(photo|count|kitni)\s*\|?\s*(\d+)/i);
    if (a) { count = Number(a[2]); return; }
    const b = t.match(/^(shuru|start)\s*\|?\s*(\d+)/i);
    if (b) { start = Number(b[2]); return; }
    const c = t.match(/^(prefix|naam)\s*\|?\s*(.+)/i);
    if (c) { prefix = c[2].trim(); return; }
  });
  if (!count) { L.push('  "photo | 20" aur "prefix | library" likho.'); return L.join('\n'); }
  L.push('  Photo: ' + count + ' | prefix: ' + prefix);
  L.push('  Pattern: ' + prefix + '-' + String(start).padStart(3, '0') + '.jpg');
  L.push('  Pahli 3: ' + [0, 1, 2].map(i => prefix + '-' + String(start + i).padStart(3, '0') + '.jpg').join(', '));
  L.push('  Aakhri: ' + prefix + '-' + String(start + count - 1).padStart(3, '0') + '.jpg');
  L.push('');
  L.push('Yaad rakho: naam me tareekh aur jagah likho - "IMG_1234" se kuch pata nahi chalta.');
  return L.join('\n');
});

auto('album-pages', 'Album pages', 'Photo aur ek page par kitni - kitne page.', v => {
  const L = ['Album pages:'];
  let photos = 0, perPage = 4, sheets = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(photo|tasveer)\s*\|?\s*(\d+)/i);
    if (a) { photos = Number(a[2]); return; }
    const b = t.match(/^(per\s*page|ek\s*page)\s*\|?\s*(\d+)/i);
    if (b) { perPage = Number(b[2]) || 4; return; }
    const c = t.match(/^(sheet|dono\s*taraf)\s*\|?\s*(\d)/i);
    if (c) { sheets = Number(c[2]) === 2 ? 2 : 1; return; }
  });
  if (!photos) { L.push('  "photo | 60" aur "per page | 4" likho.'); return L.join('\n'); }
  const pages = Math.ceil(photos / perPage);
  L.push('  Photo: ' + photos + ' | per page: ' + perPage);
  L.push('  Page: ' + pages + (sheets === 2 ? ' | sheet: ' + Math.ceil(pages / 2) : ''));
  L.push('  Album me: ' + pages + ' page ki jagah chahiye');
  L.push('');
  L.push('Yaad rakho: behtar photo chuno, sab mat chipkao - 60 me se 30 achhi lagti hain.');
  return L.join('\n');
});

auto('compress-size', 'Compress photo', 'Photo ka MB aur quality - bachne wala size.', v => {
  const L = ['Compress photo:'];
  let mb = 0, count = 0, quality = 70;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(mb|size|photo)\s*\|?\s*([0-9.]+)/i);
    if (a) { mb = Number(a[2]); return; }
    const b = t.match(/^(photo|kitni|count)\s*\|?\s*(\d+)/i);
    if (b) { count = Number(b[2]); return; }
    const c = t.match(/^(quality|percent)\s*\|?\s*(\d+)/i);
    if (c) { quality = Number(c[2]) || 70; return; }
  });
  if (!mb) { L.push('  "mb | 4" (ek photo) aur "photo | 20" likho.'); return L.join('\n'); }
  const n = count || 1;
  const ratio = 0.35 + (quality / 100) * 0.65;
  L.push('  Photo: ' + mb + ' MB x ' + n + ' = ' + (Math.round(mb * n * 10) / 10) + ' MB');
  L.push('  ' + quality + '% quality par: ' + (Math.round(mb * n * ratio * 10) / 10) + ' MB');
  L.push('  Bachta: ' + (Math.round(mb * n * (1 - ratio) * 10) / 10) + ' MB');
  L.push('');
  L.push('Yaad rakho: 70% quality par photo phone me theek dikhti hai - print ke liye 100% rakho.');
  return L.join('\n');
});

auto('storage-days', 'Storage days', 'Roz kitna data aur jagah - kitne din chalega.', v => {
  const L = ['Storage days:'];
  let freeMB = 0, perDay = 0, unit = 'MB';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(jagah|free|bacha)\s*\|?\s*([0-9.]+)\s*(gb|mb)?/i);
    if (a) { freeMB = Number(a[2]) * (/gb/i.test(a[3] || '') ? 1024 : 1); return; }
    const b = t.match(/^(roz|daily|per\s*day)\s*\|?\s*([0-9.]+)/i);
    if (b) { perDay = Number(b[2]); return; }
  });
  if (!freeMB || !perDay) { L.push('  "jagah | 2 gb" aur "roz | 150" (MB) lines do.'); return L.join('\n'); }
  const days = Math.floor(freeMB / perDay);
  L.push('  Jagah: ' + (Math.round(freeMB / 102.4) / 10) + ' GB | roz: ' + perDay + ' MB');
  L.push('  Chalega: ' + days + ' din (' + (Math.round(days / 3) / 10) + ' mahine)');
  L.push('  Ek mahine me: ' + Math.round(perDay * 30) + ' MB');
  L.push('');
  L.push(days < 15 ? 'Do hafte se kam - photo/video delete karo ya Drive me daalo.' : 'Theek hai - mahine me ek baar safai kar lo.');
  return L.join('\n');
});

auto('photo-select-rate', 'Photos to keep', 'Kitni photo li aur kitni rakhni hain - delete ka hisaab.', v => {
  const L = ['Photos to keep:'];
  let taken = 0, keepPct = 20, mbEach = 3;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(photo|li|taken)\s*\|?\s*(\d+)/i);
    if (a) { taken = Number(a[2]); return; }
    const b = t.match(/^(rakhni|keep|percent)\s*\|?\s*(\d+)/i);
    if (b) { keepPct = Number(b[2]) || 20; return; }
    const c = t.match(/^(mb|size)\s*\|?\s*([0-9.]+)/i);
    if (c) { mbEach = Number(c[2]); return; }
  });
  if (!taken) { L.push('  "photo | 200" aur "rakhni | 20" (%) likho.'); return L.join('\n'); }
  const keep = Math.ceil(taken * keepPct / 100);
  const del = taken - keep;
  L.push('  Photo: ' + taken + ' | rakhni: ' + keepPct + '% = ' + keep + ' | delete: ' + del);
  L.push('  Jagah bachegi: ' + (Math.round(del * mbEach * 10) / 10) + ' MB');
  L.push('  Bachegi photo ka size: ' + (Math.round(keep * mbEach * 10) / 10) + ' MB');
  L.push('');
  L.push('Yaad rakho: dhundhli aur duplicate photo pehle delete karo - achhi wali rakh lo.');
  return L.join('\n');
});
