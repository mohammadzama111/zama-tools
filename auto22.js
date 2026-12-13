/* Zama OS - batch 22: new unique rows #148-#156 */
auto('time-until', 'Time until', 'Dates do - har date tak kitne din baaki, aaj se.', v => {
  const L = ['Time until:'], ds = String(v).match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (!ds.length) { L.push('  Misal: 2026-12-25 (ek line me ek date)'); return L.join('\n'); }
  const now = Date.now(), day = 86400000;
  ds.forEach(d => {
    const n = Math.round((Date.parse(d) - now) / day);
    L.push('  ' + d + ': ' + (n > 0 ? n + ' din baaki' : n === 0 ? 'aaj hai' : Math.abs(n) + ' din pehle nikal gaya'));
  });
  L.push('');
  L.push('Yaad rakho: ye aaj ki tareekh se gina hai (aapke device ka time).');
  return L.join('\n');
});

auto('day-of-year', 'Day of year and week', 'Date do - saal ka kaunsa din, kaunsa hafta, aur kitne din baaki.', v => {
  const t = String(v), L = ['Day of year and week:'], ds = t.match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (!ds.length) { L.push('  Misal: 2026-12-12'); return L.join('\n'); }
  const wd = ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'];
  ds.forEach(d => {
    const dt = new Date(d + 'T00:00:00');
    const start = new Date(dt.getFullYear(), 0, 1);
    const doy = Math.floor((dt - start) / 86400000) + 1;
    const week = Math.ceil((doy + start.getDay()) / 7);
    const daysInYear = ((dt.getFullYear() % 4 === 0 && dt.getFullYear() % 100 !== 0) || dt.getFullYear() % 400 === 0) ? 366 : 365;
    L.push('  ' + d + ': ' + wd[dt.getDay()] + ', saal ka din ' + doy + '/' + daysInYear + ', hafta ~' + week);
    L.push('    baaki din: ' + (daysInYear - doy));
  });
  L.push('');
  L.push('Yaad rakho: hafta number andaza hai (ISO ka niyam thoda alag hota hai).');
  return L.join('\n');
});

auto('age-calc', 'Age calculator', 'Janm tareekh do - saal, mahine aur din me umar.', v => {
  const t = String(v), L = ['Age calculator:'];
  const d = (t.match(/\d{4}-\d{2}-\d{2}/) || [])[0];
  if (!d) { L.push('  Misal: 2008-09-02'); return L.join('\n'); }
  const b = new Date(d + 'T00:00:00'), now = new Date();
  let y = now.getFullYear() - b.getFullYear(), m = now.getMonth() - b.getMonth(), dd = now.getDate() - b.getDate();
  if (dd < 0) { m--; dd += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  const days = Math.floor((now - b) / 86400000);
  L.push('  Janm: ' + d);
  L.push('  Umar: ' + y + ' saal, ' + m + ' mahine, ' + dd + ' din');
  L.push('  Kul din: ' + days + ' (' + Math.floor(days / 7) + ' hafte)');
  const next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
  if (next < now) next.setFullYear(next.getFullYear() + 1);
  L.push('  Agla janm din: ' + Math.round((next - now) / 86400000) + ' din baad');
  L.push('');
  L.push('Yaad rakho: ye device ki tareekh se gina hai.');
  return L.join('\n');
});

auto('hindi-words', 'Number in Hindi words', 'Number do - Hindi shabdon me likha hua roop (rupaye likhne ke liye).', v => {
  const t = String(v).replace(/[^0-9]/g, ''), L = ['Number in Hindi words:'];
  if (!t || t.length > 9) { L.push('  Number do (9 ank tak), jaise 12500'); return L.join('\n'); }
  const one = ['', 'ek', 'do', 'teen', 'char', 'paanch', 'chhah', 'saat', 'aath', 'nau', 'das', 'gyarah', 'barah', 'terah', 'chaudah', 'pandrah', 'solah', 'satrah', 'atharah', 'unnis'];
  const tens = ['', '', 'bees', 'tees', 'chalis', 'pachas', 'saath', 'sattar', 'assi', 'nabbe'];
  const two = n => n < 20 ? one[n] : (tens[Math.floor(n / 10)] + (n % 10 ? ' ' + one[n % 10] : ''));
  const three = n => { const h = Math.floor(n / 100), r = n % 100; return (h ? one[h] + ' sau' : '') + (r ? ' ' + two(r) : ''); };
  const num = Number(t);
  let out = '';
  if (num >= 10000000) out += three(Math.floor(num / 10000000)) + ' crore ';
  if (num >= 100000) out += three(Math.floor((num % 10000000) / 100000)) + ' lakh ';
  if (num >= 1000) out += three(Math.floor((num % 100000) / 1000)) + ' hazaar ';
  const rest = num % 1000;
  if (rest) out += three(rest);
  L.push('  ' + num + ' = ' + out.replace(/\s+/g, ' ').trim());
  L.push('  Rupaye me: ' + out.replace(/\s+/g, ' ').trim() + ' rupaye');
  L.push('');
  L.push('Yaad rakho: ye Indian system (hazaar, lakh, crore) hai - cheques aur receipt ke liye.');
  return L.join('\n');
});

auto('roman-numeral', 'Roman numerals', 'Number do (1-3999) - Roman roop, aur Roman se number bhi.', v => {
  const t = String(v).trim().toUpperCase(), L = ['Roman numerals:'];
  const map = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
  if (/^[IVXLCDM]+$/.test(t)) {
    let i = 0, n = 0;
    while (i < t.length) {
      let two = t.slice(i, i + 2), hit = map.find(m => m[1] === two);
      if (hit) { n += hit[0]; i += 2; continue; }
      hit = map.find(m => m[1] === t[i]);
      if (!hit) { L.push('  Roman theek nahi: ' + t); return L.join('\n'); }
      n += hit[0]; i++;
    }
    L.push('  ' + t + ' = ' + n);
  } else {
    const num = Number(t.replace(/[^0-9]/g, ''));
    if (!num || num > 3999) { L.push('  1 se 3999 tak ka number do.'); return L.join('\n'); }
    let n = num, out = '';
    map.forEach(([v, s]) => { while (n >= v) { out += s; n -= v; } });
    L.push('  ' + num + ' = ' + out);
  }
  L.push('');
  L.push('Yaad rakho: Roman me 3999 ke baad koi standard roop nahi hota.');
  return L.join('\n');
});

auto('base-convert', 'Number base convert', 'Number do - decimal, binary, hex aur octal, sab roop.', v => {
  const t = String(v).trim(), L = ['Number base convert:'];
  let n = NaN;
  if (/^0x[0-9a-f]+$/i.test(t)) n = parseInt(t, 16);
  else if (/^0b[01]+$/i.test(t)) n = parseInt(t.slice(2), 2);
  else n = parseInt(t.replace(/[^0-9]/g, ''), 10);
  if (isNaN(n)) { L.push('  Number do, jaise 255 ya 0xFF'); return L.join('\n'); }
  L.push('  Decimal: ' + n);
  L.push('  Binary: ' + n.toString(2));
  L.push('  Hex: ' + n.toString(16).toUpperCase());
  L.push('  Octal: ' + n.toString(8));
  L.push('  Bytes (hex pairs): ' + (n <= 0xffffff ? n.toString(16).toUpperCase().padStart(2, '0') : 'bahut bada'));
  L.push('');
  L.push('Yaad rakho: colours me hex 6 ank ka hota hai (jaise #1F6F5C).');
  return L.join('\n');
});

auto('text-diff', 'Text diff summary', 'Do text do ("===" line se alag) - kaunsi line judi aur kaunsi hati.', v => {
  const parts = String(v).split(/^\s*={3,}\s*$/m), L = ['Text diff summary:'];
  if (parts.length < 2) { L.push('  Pehla text, phir === line, phir doosra text.'); return L.join('\n'); }
  const a = lines(parts[0]), b = lines(parts[1]);
  const sa = new Set(a), sb = new Set(b);
  const added = b.filter(x => !sa.has(x)), removed = a.filter(x => !sb.has(x));
  L.push('  Pehla: ' + a.length + ' line | doosra: ' + b.length + ' line');
  L.push('  Nayi line: ' + added.length + ' | hati line: ' + removed.length + ' | wahi: ' + (a.length - removed.length));
  added.slice(0, 8).forEach(x => L.push('  + ' + x.slice(0, 55)));
  removed.slice(0, 8).forEach(x => L.push('  - ' + x.slice(0, 55)));
  if (!added.length && !removed.length) L.push('  Dono bilkul same hain.');
  L.push('');
  L.push('Yaad rakho: ye poori line milata hai; ek akshar ka farq poori line nayi dikhegi.');
  return L.join('\n');
});

auto('replace-preview', 'Find replace preview', 'Text | dhoondo | badlo - kitni jagah badla jayega, aur naya text.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Find replace preview:'];
  if (p.length < 3) { L.push('  Format: poora text | dhoondne wala | naya'); return L.join('\n'); }
  const [text, find, repl] = p;
  if (!find) { L.push('  Dhoondne wala khaali hai.'); return L.join('\n'); }
  const count = text.split(find).length - 1;
  L.push('  "' + find + '" mile: ' + count + ' jagah');
  L.push('  Naya text:');
  L.push('  ' + text.split(find).join(repl).slice(0, 400));
  if (!count) L.push('  Kuch nahi badla - shabd waisa nahi mila (bade-chhote akshar dekho).');
  L.push('');
  L.push('Yaad rakho: ye sirf dikhata hai; asli file me badalna aapka kaam hai.');
  return L.join('\n');
});

auto('line-numbers', 'Add line numbers', 'Text paste karo - har line ke aage number lag jayega, code review ke liye.', v => {
  const rows = String(v).split('\n');
  const L = ['Add line numbers:'];
  if (!String(v).trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  rows.slice(0, 40).forEach((l, i) => L.push(String(i + 1).padStart(3, ' ') + '  ' + l));
  if (rows.length > 40) L.push('... ' + (rows.length - 40) + ' line aur');
  L.push('');
  L.push('  Lines: ' + rows.length);
  return L.join('\n');
});
