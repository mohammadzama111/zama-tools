/* Zama OS - batch 23: new unique rows #157-#165 */
auto('csv-to-json', 'CSV to JSON', 'CSV paste karo - JSON array ban jayega (quoted commas bhi sambhalta hai).', v => {
  const rows = lines(v), L = ['CSV to JSON:'];
  if (rows.length < 2) { L.push('  Pehli line header, uske baad data.'); return L.join('\n'); }
  const parse = line => {
    const out = []; let cur = '', q = false;
    for (const ch of line) {
      if (ch === '"') { q = !q; continue; }
      if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur.trim()); return out;
  };
  const head = parse(rows[0]);
  const data = rows.slice(1).map(r => { const c = parse(r); const o = {}; head.forEach((h, i) => { o[h || ('col' + (i + 1))] = c[i] === undefined ? '' : c[i]; }); return o; });
  L.push('  Rows: ' + data.length + ' | columns: ' + head.length);
  L.push(JSON.stringify(data, null, 2).split('\n').slice(0, 30).join('\n'));
  if (JSON.stringify(data).length > 1500) L.push('  ... (yahan sirf shuru dikhaya hai)');
  L.push('');
  L.push('Yaad rakho: numbers bhi text rahenge; JSON me number chahiye to quotes hatao.');
  return L.join('\n');
});

auto('tsv-to-csv', 'TSV to CSV', 'Tab wali lines paste karo - CSV ban jayegi, comma wale text safe rahenge.', v => {
  const rows = String(v).split('\n').filter(l => l.trim()), L = ['TSV to CSV:'];
  if (!rows.length) { L.push('  Tab se alag ki hui lines do.'); return L.join('\n'); }
  const out = rows.map(r => r.split('\t').map(c => /[",]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c).join(','));
  L.push('  Rows: ' + rows.length + ' | columns: ' + rows[0].split('\t').length);
  out.slice(0, 20).forEach(l => L.push('  ' + l.slice(0, 120)));
  if (out.length > 20) L.push('  ...aur ' + (out.length - 20) + ' row');
  L.push('');
  L.push('Yaad rakho: Excel se copy karke paste karo to tab apne aap aate hain.');
  return L.join('\n');
});

auto('column-sum', 'Column sum', 'Number lines ya column do - jod, ginti, average aur sabse bada.', v => {
  const t = String(v), L = ['Column sum:'];
  const nums = (t.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  if (!nums.length) { L.push('  Koi number nahi mila.'); return L.join('\n'); }
  const sum = nums.reduce((a, b) => a + b, 0);
  L.push('  Numbers: ' + nums.length);
  L.push('  Jod: ' + sum.toFixed(2));
  L.push('  Average: ' + (sum / nums.length).toFixed(2));
  L.push('  Sabse bada: ' + Math.max(...nums) + ' | sabse chhota: ' + Math.min(...nums));
  L.push('  Negative: ' + nums.filter(n => n < 0).length);
  L.push('');
  L.push('Yaad rakho: har number gina jata hai, chahe line me kuch aur bhi ho.');
  return L.join('\n');
});

auto('stats-basic', 'Average median min max', 'Number lines do - average, beech ka (median) aur range.', v => {
  const nums = (String(v).match(/-?\d+(\.\d+)?/g) || []).map(Number);
  const L = ['Average median min max:'];
  if (!nums.length) { L.push('  Koi number nahi mila.'); return L.join('\n'); }
  const s = nums.slice().sort((a, b) => a - b);
  const mid = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  L.push('  Ginti: ' + nums.length);
  L.push('  Average: ' + (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2));
  L.push('  Median (beech ka): ' + mid);
  L.push('  Min: ' + s[0] + ' | Max: ' + s[s.length - 1] + ' | Range: ' + (s[s.length - 1] - s[0]));
  const out = s.filter(n => Math.abs(n - mid) > (s[s.length - 1] - s[0]) / 2);
  if (out.length) L.push('  Bahar wale number: ' + out.slice(0, 6).join(', '));
  L.push('');
  L.push('Yaad rakho: ek bada number average ko upar kheench leta hai - median us waqt sach batata hai.');
  return L.join('\n');
});

auto('checklist-maker', 'Checklist maker', 'Kaam ki lines do - tick karne wali checklist ban jayegi (markdown).', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const L = ['Checklist maker:'];
  if (!items.length) { L.push('  Ek line me ek kaam likho.'); return L.join('\n'); }
  L.push('  Items: ' + items.length);
  L.push('');
  items.forEach(x => L.push('- [ ] ' + x));
  L.push('');
  L.push('Yaad rakho: markdown me copy karo to tick ho jayega; yahan sirf list banti hai.');
  return L.join('\n');
});

auto('readability', 'Readability check', 'Paragraph paste karo - vakya ki lambai aur mushkil shabd, aasan bhasha ke liye.', v => {
  const t = String(v).trim(), L = ['Readability check:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const words = t.split(/\s+/).filter(Boolean);
  const sentences = (t.match(/[.!?।]+/g) || []).length || 1;
  const longWords = words.filter(w => w.replace(/[^A-Za-z]/g, '').length > 7);
  const avg = words.length / sentences;
  L.push('  Shabd: ' + words.length + ' | vakya: ' + sentences);
  L.push('  Ek vakya me average: ' + avg.toFixed(1) + ' shabd ' + (avg > 20 ? '(lamba - tod do)' : '(theek)'));
  L.push('  Lambe shabd (7+ akshar): ' + longWords.length + (words.length ? ' (' + Math.round(longWords.length / words.length * 100) + '%)' : ''));
  if (longWords.length) L.push('  Lambe shabd: ' + [...new Set(longWords)].slice(0, 8).join(', '));
  const level = avg > 25 ? 'mushkil' : avg > 18 ? 'theek' : 'aasan';
  L.push('  Level: ' + level);
  L.push('');
  L.push('Yaad rakho: ye ginti se andaza hai; padhne wale se poochhna sabse sach hai.');
  return L.join('\n');
});

auto('spacing-cleanup', 'Spacing cleanup', 'Text paste karo - double space, extra blank line aur line ke aakhir ka space hat jayega.', v => {
  const t = String(v), L = ['Spacing cleanup:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const before = t.length;
  const clean = t.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  L.push('  Pehle: ' + before + ' akshar, ab: ' + clean.length + ' (bache ' + (before - clean.length) + ')');
  L.push('  Saaf text:');
  clean.split('\n').slice(0, 15).forEach(l => L.push('  ' + l.slice(0, 100)));
  L.push('');
  L.push('Yaad rakho: ye sirf khali jagah theek karta hai; shabd nahi badalta.');
  return L.join('\n');
});

auto('wrap-lines', 'Wrap lines', 'Text aur width do - har line tay lambai par tootegi (message ke liye).', v => {
  const t = String(v), L = ['Wrap lines:'];
  const width = Number((t.match(/\b(\d{2,3})\b\s*$/) || [])[1] || 60);
  const body = t.replace(/\b\d{2,3}\b\s*$/, '').trim();
  if (!body) { L.push('  Text do, phir width (jaise 40).'); return L.join('\n'); }
  const words = body.split(/\s+/);
  const out = []; let line = '';
  words.forEach(w => {
    if ((line + ' ' + w).trim().length > width) { if (line) out.push(line.trim()); line = w; }
    else line += ' ' + w;
  });
  if (line.trim()) out.push(line.trim());
  L.push('  Width: ' + width + ' akshar | lines: ' + out.length);
  out.slice(0, 20).forEach(l => L.push('  ' + l));
  if (out.length > 20) L.push('  ...aur ' + (out.length - 20));
  L.push('');
  L.push('Yaad rakho: ye shabd ke beech todta hai, shabd ke andar nahi.');
  return L.join('\n');
});

auto('heading-outline', 'Heading outline', 'Markdown ya HTML ke heading do - outline aur level ki ginti.', v => {
  const t = String(v), L = ['Heading outline:'], heads = [];
  t.split('\n').forEach(l => { const m = l.match(/^(#{1,6})\s+(.+)$/); if (m) heads.push({ lv: m[1].length, t: m[2].trim() }); });
  const html = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m;
  while ((m = html.exec(t))) heads.push({ lv: +m[1], t: (m[2] || '').replace(/<[^>]+>/g, '').trim() });
  if (!heads.length) { L.push('  Koi heading nahi mili.'); return L.join('\n'); }
  heads.forEach(h => L.push('  ' + '  '.repeat(h.lv - 1) + h.lv + '. ' + h.t.slice(0, 60)));
  const counts = {};
  heads.forEach(h => { counts[h.lv] = (counts[h.lv] || 0) + 1; });
  L.push('');
  L.push('  ' + Object.entries(counts).map(([k, v]) => 'H' + k + ': ' + v).join(' | '));
  const skip = heads.some((h, i) => i && h.lv > heads[i - 1].lv + 1);
  if (skip) L.push('  Dhyan: ek jagah level chhoot gaya (H2 ke baad H4) - beech ka heading jodo.');
  return L.join('\n');
});
