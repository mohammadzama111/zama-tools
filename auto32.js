/* Zama OS - batch 32: new unique rows #241-#250 */
auto('longest-word', 'Longest word', 'Text do - sabse lamba shabd aur uski lambai.', v => {
  const t = String(v), L = ['Longest word:'];
  const words = (t.match(/[A-Za-z\u0600-\u06ff\u0900-\u097f]+/g) || []);
  if (!words.length) { L.push('  Koi shabd nahi mila.'); return L.join('\n'); }
  const sorted = words.slice().sort((a, b) => b.length - a.length);
  L.push('  Shabd: ' + words.length);
  L.push('  Sabse lamba: "' + sorted[0] + '" (' + sorted[0].length + ' akshar)');
  L.push('  Agle: ' + sorted.slice(1, 4).map(w => w + '(' + w.length + ')').join(', '));
  L.push('  Average lambai: ' + (words.reduce((a, w) => a + w.length, 0) / words.length).toFixed(1));
  L.push('');
  L.push('Yaad rakho: sirf ginti hai; matlab nahi dekhta.');
  return L.join('\n');
});

auto('word-length-histogram', 'Word length histogram', 'Text do - kitne shabd 1, 2, 3, 4+ akshar ke hain, bars ke saath.', v => {
  const t = String(v), L = ['Word length histogram:'];
  const words = (t.match(/[A-Za-z\u0600-\u06ff\u0900-\u097f]+/g) || []);
  if (!words.length) { L.push('  Koi shabd nahi mila.'); return L.join('\n'); }
  const buckets = { '1-2': 0, '3-4': 0, '5-6': 0, '7-8': 0, '9+': 0 };
  words.forEach(w => { const n = w.length; if (n <= 2) buckets['1-2']++; else if (n <= 4) buckets['3-4']++; else if (n <= 6) buckets['5-6']++; else if (n <= 8) buckets['7-8']++; else buckets['9+']++; });
  const max = Math.max(...Object.values(buckets));
  Object.entries(buckets).forEach(([k, n]) => L.push('  ' + k.padEnd(4) + ' ' + '#'.repeat(Math.round(n / Math.max(1, max) * 20)).padEnd(20) + ' ' + n));
  L.push('');
  L.push('  Kul shabd: ' + words.length);
  L.push('Yaad rakho: lambe shabd padhne me bhaari lagte hain - aasan bhasha me kam karo.');
  return L.join('\n');
});

auto('sentences-to-bullets', 'Sentences to bullets', 'Paragraph do - har vakya alag bullet ban jayega.', v => {
  const t = String(v).trim(), L = ['Sentences to bullets:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const parts = t.split(/(?<=[.!?।])\s+/).map(s => s.trim()).filter(Boolean);
  L.push('  Vakya: ' + parts.length);
  parts.forEach(s => L.push('- ' + s));
  L.push('');
  L.push('Yaad rakho: har vakya ek point - agar do baatein ek vakya me hain to tod do.');
  return L.join('\n');
});

auto('paragraph-stats', 'Paragraph stats', 'Text do - har paragraph ke shabd aur sabse bada paragraph.', v => {
  const t = String(v), L = ['Paragraph stats:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const paras = t.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  let best = { i: 0, n: 0 };
  paras.forEach((p, i) => {
    const n = p.split(/\s+/).filter(Boolean).length;
    if (n > best.n) best = { i: i + 1, n };
    L.push('  Para ' + (i + 1) + ': ' + n + ' shabd, ' + p.length + ' akshar');
  });
  L.push('');
  L.push('  Sabse bada: para ' + best.i + ' (' + best.n + ' shabd)' + (best.n > 150 ? ' - tod do' : ''));
  return L.join('\n');
});

auto('bullets-to-numbers', 'Bullets to numbers', 'Bullet list do - numbered list ban jayegi.', v => {
  const items = lines(v).map(x => x.replace(/^[\s\-*•]+/, '').trim()).filter(Boolean), L = ['Bullets to numbers:'];
  if (!items.length) { L.push('  Bullet list do.'); return L.join('\n'); }
  L.push('  Items: ' + items.length);
  items.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x));
  L.push('');
  L.push('Yaad rakho: tarteeb wahi rehti hai, sirf nishan badalta hai.');
  return L.join('\n');
});

auto('percent-bar', 'Percent bar', 'Percent do (65) - blocks wala bar, message ya report ke liye.', v => {
  const n = Number(String(v).replace(/[^0-9.]/g, '')), L = ['Percent bar:'];
  if (isNaN(n)) { L.push('  Percent do, jaise 65'); return L.join('\n'); }
  const p = Math.max(0, Math.min(100, n)), filled = Math.round(p / 5);
  L.push('  ' + '█'.repeat(filled) + '░'.repeat(20 - filled) + '  ' + p + '%');
  L.push('  Chhota: ' + '#'.repeat(filled) + '-' .repeat(20 - filled) + ' ' + p + '%');
  L.push('');
  L.push('  Baaki: ' + (100 - p).toFixed(0) + '%');
  L.push('Yaad rakho: har block 5% ka hai.');
  return L.join('\n');
});

auto('truncate-text', 'Truncate text', 'Text aur limit do (text ... 40) - shabd ke beech se kaat kar "..." lagayega.', v => {
  const t = String(v), L = ['Truncate text:'];
  const limit = Number((t.match(/\b(\d{2,3})\b\s*$/) || [])[1] || 60);
  const body = t.replace(/\b\d{2,3}\b\s*$/, '').trim();
  if (!body) { L.push('  Text do, phir limit (jaise 40).'); return L.join('\n'); }
  if (body.length <= limit) { L.push('  Text pehle se chhota hai (' + body.length + ' akshar).'); L.push('  ' + body); return L.join('\n'); }
  let cut = body.slice(0, limit);
  const sp = cut.lastIndexOf(' ');
  if (sp > limit * 0.6) cut = cut.slice(0, sp);
  L.push('  Limit: ' + limit + ' | asli: ' + body.length);
  L.push('  ' + cut + '...');
  L.push('');
  L.push('Yaad rakho: shabd ke beech se nahi kaata - adhura shabd nahi milega.');
  return L.join('\n');
});

auto('pad-text', 'Pad text', 'Text aur width do, phir "left" ya "right" - line barabar lambai ki ban jayegi.', v => {
  const t = String(v), L = ['Pad text:'];
  const side = /right/i.test(t) ? 'right' : 'left';
  const width = Number((t.match(/\b(\d{1,3})\b/) || [])[1] || 20);
  const body = t.replace(/\b\d{1,3}\b/, '').replace(/left|right/gi, '').trim();
  if (!body) { L.push('  Text, width aur left/right do (jaise: kitab 20 right).'); return L.join('\n'); }
  const padded = side === 'right' ? body.padStart(width) : body.padEnd(width);
  L.push('  "' + padded + '|"  (' + padded.length + ' akshar)');
  L.push('  Side: ' + side + ' | width: ' + width);
  L.push('');
  L.push('Yaad rakho: table align karne ke liye - monospace font me hi seedha dikhta hai.');
  return L.join('\n');
});

auto('compare-numbers', 'Compare numbers', 'Do number do (120 | 150) - bada kaun, farq kitna aur percent.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.-]/g, ''))), L = ['Compare numbers:'];
  if (isNaN(p[0]) || isNaN(p[1])) { L.push('  Format: 120 | 150'); return L.join('\n'); }
  const [a, b] = p;
  L.push('  ' + a + ' aur ' + b);
  L.push('  ' + (a === b ? 'barabar hain' : (a > b ? a + ' bada hai' : b + ' bada hai')));
  L.push('  Farq: ' + Math.abs(a - b).toFixed(2));
  if (a) L.push('  Percent: ' + ((b - a) / Math.abs(a) * 100).toFixed(1) + '%');
  L.push('  Average: ' + ((a + b) / 2).toFixed(2));
  L.push('');
  L.push('Yaad rakho: percent purane number (pehla) ke hisaab se hai.');
  return L.join('\n');
});

auto('indent-block', 'Indent block', 'Text aur space do (4) - poori line ke aage space lag jayenge (quote ke liye).', v => {
  const t = String(v), L = ['Indent block:'];
  const n = Number((t.match(/\b(\d)\b/) || [])[1] || 4);
  const body = t.replace(/\b\d\b/, '').trim();
  if (!body) { L.push('  Text do, phir space ki ginti (jaise 4).'); return L.join('\n'); }
  const out = body.split('\n').map(l => ' '.repeat(n) + l).join('\n');
  L.push('  ' + n + ' space har line ke aage');
  L.push(out.split('\n').slice(0, 12).join('\n'));
  L.push('');
  L.push('Yaad rakho: markdown me 4 space se quote block banta hai.');
  return L.join('\n');
});
