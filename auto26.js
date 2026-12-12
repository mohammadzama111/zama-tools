/* Zama OS - batch 26: new unique rows #182-#190 */
auto('split-chunks', 'Split into chunks', 'Lamba text aur akshar limit do - tukdon me bat kar diya jayega.', v => {
  const t = String(v), L = ['Split into chunks:'];
  const limit = Number((t.match(/\b(\d{2,4})\b\s*$/) || [])[1] || 500);
  const body = t.replace(/\b\d{2,4}\b\s*$/, '').trim();
  if (!body) { L.push('  Text do, phir limit (jaise 300).'); return L.join('\n'); }
  const words = body.split(/\s+/);
  const chunks = []; let cur = '';
  words.forEach(w => {
    if ((cur + ' ' + w).trim().length > limit) { if (cur) chunks.push(cur.trim()); cur = w; }
    else cur += ' ' + w;
  });
  if (cur.trim()) chunks.push(cur.trim());
  L.push('  Limit: ' + limit + ' akshar | tukde: ' + chunks.length);
  chunks.forEach((c, i) => L.push('  --- ' + (i + 1) + ' (' + c.length + ' akshar) ---\n  ' + c.slice(0, 300)));
  L.push('');
  L.push('Yaad rakho: tukde shabd ke beech se tootte hain, aadha shabd nahi kat-ta.');
  return L.join('\n');
});

auto('numeric-sort', 'Numeric sort', 'Number wali lines do - asli number ke hisaab se tarteeb (1, 2, 10, 100).', v => {
  const items = lines(v).map(x => x.trim()).filter(Boolean);
  const L = ['Numeric sort:'];
  if (!items.length) { L.push('  Lines khaali hain.'); return L.join('\n'); }
  const num = s => { const m = s.match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : Infinity; };
  const s = items.slice().sort((a, b) => num(a) - num(b));
  const noNum = s.filter(x => num(x) === Infinity).length;
  L.push('  Lines: ' + items.length + (noNum ? ' (bina number: ' + noNum + ')' : ''));
  s.slice(0, 20).forEach(x => L.push('  ' + x.slice(0, 60)));
  if (s.length > 20) L.push('  ...aur ' + (s.length - 20));
  L.push('');
  L.push('Yaad rakho: har line ka pehla number liya jata hai; bina number wali lines aakhir me.');
  return L.join('\n');
});

auto('extract-numbers', 'Extract numbers', 'Text paste karo - saare number nikal kar jod aur ginti ke saath.', v => {
  const t = String(v), L = ['Extract numbers:'];
  const nums = (t.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  if (!nums.length) { L.push('  Koi number nahi mila.'); return L.join('\n'); }
  L.push('  Numbers: ' + nums.length);
  L.push('  List: ' + nums.slice(0, 30).join(', ') + (nums.length > 30 ? ' ...' : ''));
  L.push('  Jod: ' + nums.reduce((a, b) => a + b, 0).toFixed(2));
  L.push('  Sabse bada: ' + Math.max(...nums) + ' | sabse chhota: ' + Math.min(...nums));
  L.push('');
  L.push('Yaad rakho: tareekh ke number bhi gin lete hain - 2026 bhi list me aayega.');
  return L.join('\n');
});

auto('words-per-line', 'Words per line', 'Text do - har line me kitne shabd, sabse lambi line kaun.', v => {
  const rows = String(v).split('\n'), L = ['Words per line:'];
  if (!String(v).trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let worst = { i: 0, n: 0 };
  rows.forEach((l, i) => {
    const n = l.split(/\s+/).filter(Boolean).length;
    if (n > worst.n) worst = { i: i + 1, n };
    if (i < 25) L.push('  line ' + (i + 1) + ': ' + n + ' shabd' + (n > 25 ? '  (lamba - tod do)' : ''));
  });
  if (rows.length > 25) L.push('  ...aur ' + (rows.length - 25) + ' line');
  L.push('');
  L.push('  Sabse lambi line: ' + worst.i + ' (' + worst.n + ' shabd)');
  return L.join('\n');
});

auto('longest-line', 'Longest line', 'Text do - sabse lambi line aur uski lambai, akshar me.', v => {
  const rows = String(v).split('\n'), L = ['Longest line:'];
  if (!String(v).trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let best = { i: 0, n: 0, t: '' };
  rows.forEach((l, i) => { if (l.length > best.n) best = { i: i + 1, n: l.length, t: l }; });
  L.push('  Sabse lambi: line ' + best.i + ', ' + best.n + ' akshar');
  L.push('  ' + best.t.slice(0, 200) + (best.t.length > 200 ? ' ...' : ''));
  const avg = rows.reduce((a, l) => a + l.length, 0) / rows.length;
  L.push('  Average line: ' + Math.round(avg) + ' akshar');
  const long = rows.filter(l => l.length > 100).length;
  if (long) L.push('  100+ akshar wali lines: ' + long);
  L.push('');
  L.push('Yaad rakho: mobile par 60-80 akshar se lambi line padhna mushkil hota hai.');
  return L.join('\n');
});

auto('bracket-check', 'Bracket check', 'Code ya text do - bracket (), [], {} barabar khule-band hain ya nahi.', v => {
  const t = String(v), L = ['Bracket check:'], stack = [], errs = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  let line = 1;
  for (const ch of t) {
    if (ch === '\n') line++;
    if ('([{'.includes(ch)) stack.push({ ch, line });
    else if (')]}'.includes(ch)) {
      const top = stack.pop();
      if (!top) errs.push('  - line ' + line + ': "' + ch + '" band hua par khula nahi');
      else if (top.ch !== pairs[ch]) errs.push('  - line ' + line + ': "' + ch + '" ke liye "' + top.ch + '" khula tha (line ' + top.line + ')');
    }
  }
  stack.forEach(s => errs.push('  - line ' + s.line + ': "' + s.ch + '" khula reh gaya'));
  L.push('  Masle: ' + errs.length);
  errs.slice(0, 12).forEach(e => L.push(e));
  if (!errs.length) L.push('  Sab bracket theek band hain.');
  L.push('');
  L.push('Yaad rakho: string ke andar ke bracket bhi gine jate hain - isliye ginti thodi alag aa sakti hai.');
  return L.join('\n');
});

auto('indent-check', 'Indentation check', 'Code paste karo - tab aur space ka mix, aur ajeeb indentation milega.', v => {
  const rows = String(v).split('\n'), L = ['Indentation check:'];
  const tabs = rows.filter(l => /^\t/.test(l)).length;
  const spaces = rows.filter(l => /^ +/.test(l)).length;
  const odd = [];
  rows.forEach((l, i) => {
    const m = l.match(/^( +)/);
    if (m && m[1].length % 2 !== 0) odd.push('  - line ' + (i + 1) + ': ' + m[1].length + ' space (2 ke multiple nahi)');
  });
  L.push('  Tab se shuru: ' + tabs + ' | space se: ' + spaces);
  if (tabs && spaces) L.push('  DONO mile hain - ek chuno (space behtar hai).');
  if (odd.length) { L.push('  Ajeeb indentation:'); odd.slice(0, 10).forEach(o => L.push(o)); }
  if (!tabs && !spaces) L.push('  Koi indentation nahi mili.');
  L.push('');
  L.push('Yaad rakho: mix karne se git me poori file badli dikhti hai.');
  return L.join('\n');
});

auto('contrast-check', 'Contrast check', 'Do colour do (#111111 | #FFFFFF) - padhne layak contrast hai ya nahi.', v => {
  const L = ['Contrast check:'], hex = (String(v).match(/#?[0-9a-f]{6}/gi) || []).map(h => h.replace('#', ''));
  if (hex.length < 2) { L.push('  Do hex colour do: #111111 | #FFFFFF'); return L.join('\n'); }
  const lum = h => {
    const c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const a = lum(hex[0]), b = lum(hex[1]);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  L.push('  #' + hex[0] + ' aur #' + hex[1]);
  L.push('  Contrast: ' + ratio.toFixed(2) + ':1');
  L.push('  ' + (ratio >= 4.5 ? 'Theek - chhota text bhi padha ja sakta hai.' : ratio >= 3 ? 'Sirf bade text ke liye theek (18px+).' : 'Kam - text mushkil se dikhega.'));
  L.push('');
  L.push('Yaad rakho: 4.5:1 standard hai; dhoop me phone par 7:1 behtar rehta hai.');
  return L.join('\n');
});

auto('shade-maker', 'Colour shades', 'Ek hex colour do - halke aur gehre roop (hover, border ke liye).', v => {
  const L = ['Colour shades:'], h = (String(v).match(/#?[0-9a-f]{6}/i) || [])[0];
  if (!h) { L.push('  Misal: #1F6F5C'); return L.join('\n'); }
  const hex = h.replace('#', ''), rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  const mix = (c, target, amt) => Math.round(c + (target - c) * amt).toString(16).padStart(2, '0');
  const shade = (amt, target) => '#' + rgb.map(c => mix(c, target, amt)).join('').toUpperCase();
  L.push('  Base: #' + hex.toUpperCase());
  L.push('  Halka 20%: ' + shade(0.2, 255));
  L.push('  Halka 40%: ' + shade(0.4, 255));
  L.push('  Gehra 20%: ' + shade(0.2, 0));
  L.push('  Gehra 40%: ' + shade(0.4, 0));
  L.push('');
  L.push('  Hover ke liye 20% gehra, border ke liye 40% halka use karo.');
  return L.join('\n');
});
