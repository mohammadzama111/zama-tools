/* Zama OS - batch 20: new unique rows #132-#138 */
auto('random-pick', 'Random pick', 'Ek line me ek cheez do - ek chuni jayegi, saaf hisaab ke saath. Kisi ko dhoka nahi.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const L = ['Random pick:'];
  if (items.length < 2) { L.push('  Kam se kam 2 line chahiye (ek line me ek naam).'); return L.join('\n'); }
  const pick = items[Math.floor(Math.random() * items.length)];
  L.push('  Items: ' + items.length);
  L.push('  Chuna gaya: ' + pick);
  L.push('  Tareeqa: ' + items.length + ' me se ek, barabar mauka. Har baar naya chuna jata hai.');
  L.push('');
  L.push('Yaad rakho: ye page ke andar ka random hai; koi data kahin nahi jata.');
  return L.join('\n');
});

auto('discount-calc', 'Discount calculator', 'Price | discount % lines do - kitna bachega aur kitna dena hoga.', v => {
  const L = ['Discount calculator:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const price = Number((p[0] || '').replace(/[^0-9.]/g, '')), off = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!price || isNaN(off)) return;
    rows.push({ price, off });
  });
  if (!rows.length) { L.push('  Format: 1500 | 20   (price | discount %)'); return L.join('\n'); }
  rows.forEach(r => {
    const save = r.price * r.off / 100, pay = r.price - save;
    L.push('  ' + r.price.toFixed(0) + ' par ' + r.off + '% off: bachega ' + save.toFixed(2) + ', dena ' + pay.toFixed(2));
  });
  L.push('');
  L.push('Yaad rakho: ye ganit hai; asli bill me tax ya delivery alag jud sakti hai.');
  return L.join('\n');
});

auto('split-bill', 'Split bill', 'Total | log | tip % lines do - har ek ka hissa aur tip ke saath.', v => {
  const p = String(v).split('|').map(s => s.trim());
  const total = Number((p[0] || '').replace(/[^0-9.]/g, '')), people = Number((p[1] || '').replace(/[^0-9]/g, '')), tip = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
  const L = ['Split bill:'];
  if (!total || !people) { L.push('  Format: 1200 | 4 | 10   (total | log | tip %)'); return L.join('\n'); }
  const tipAmt = total * tip / 100, grand = total + tipAmt;
  L.push('  Total: ' + total.toFixed(2) + ' | log: ' + people + ' | tip: ' + tip + '% (' + tipAmt.toFixed(2) + ')');
  L.push('  Poora: ' + grand.toFixed(2));
  L.push('  Har ek: ' + (grand / people).toFixed(2));
  const rounded = Math.ceil(grand / people);
  L.push('  Seedha number: ' + rounded + ' har ek (' + (rounded * people - grand).toFixed(2) + ' extra)');
  L.push('');
  L.push('Yaad rakho: paisa bhejna aapka kaam hai - ye sirf hisaab batata hai.');
  return L.join('\n');
});

auto('timezone-convert', 'Time zone convert', 'Time aur timezone do (jaise 19:00 IST to UTC) - badla hua waqt mil jayega.', v => {
  const t = String(v).toUpperCase(), L = ['Time zone convert:'];
  const m = t.match(/(\d{1,2})[:.](\d{2})\s*(IST|UTC|GMT|EST|PST|CET|GST|PKT)?/);
  if (!m) { L.push('  Misal: 19:00 IST to UTC'); return L.join('\n'); }
  let h = +m[1], min = +m[2];
  const from = (m[3] || 'IST');
  const off = { IST: 5.5, UTC: 0, GMT: 0, EST: -5, PST: -8, CET: 1, GST: 4, PKT: 5 }[from];
  if (off === undefined) { L.push('  Ye timezone nahi pata: ' + from + ' (IST, UTC, EST, PST, CET, GST, PKT chalte hain).'); return L.join('\n'); }
  const toM = t.match(/TO\s*(IST|UTC|GMT|EST|PST|CET|GST|PKT)/);
  const to = toM ? toM[1] : 'UTC';
  const toOff = { IST: 5.5, UTC: 0, GMT: 0, EST: -5, PST: -8, CET: 1, GST: 4, PKT: 5 }[to];
  if (toOff === undefined) { L.push('  "to" ke baad wala timezone nahi pata.'); return L.join('\n'); }
  let total = h * 60 + min - off * 60 + toOff * 60;
  total = ((total % 1440) + 1440) % 1440;
  const hh = String(Math.floor(total / 60)).padStart(2, '0'), mm = String(total % 60).padStart(2, '0');
  L.push('  ' + m[1] + ':' + m[2] + ' ' + from + ' = ' + hh + ':' + mm + ' ' + to);
  const diff = toOff - off;
  L.push('  Farq: ' + (diff >= 0 ? '+' : '') + diff + ' ghante');
  L.push('');
  L.push('Yaad rakho: daylight saving yahan nahi gina gaya; India me DST nahi hota.');
  return L.join('\n');
});

auto('json-format', 'JSON format check', 'JSON paste karo - theek hai ya nahi, aur saaf karke dikhaya jayega.', v => {
  const t = String(v).trim(), L = ['JSON format check:'];
  if (!t) { L.push('  JSON khaali hai.'); return L.join('\n'); }
  try {
    const o = JSON.parse(t);
    const pretty = JSON.stringify(o, null, 2);
    L.push('  JSON theek hai.');
    L.push('  Top level: ' + (Array.isArray(o) ? 'array (' + o.length + ' item)' : typeof o + ' (' + Object.keys(o || {}).length + ' key)'));
    L.push('  Saaf roop (pehli 12 line):');
    pretty.split('\n').slice(0, 12).forEach(l => L.push('  ' + l));
    if (pretty.split('\n').length > 12) L.push('  ...');
  } catch (e) {
    L.push('  JSON theek nahi hai: ' + (e.message || 'parse fail'));
    const pos = (e.message || '').match(/position (\d+)/);
    if (pos) { const i = +pos[1]; L.push('  Us jagah ke aas-paas: ' + JSON.stringify(t.slice(Math.max(0, i - 30), i + 30))); }
    L.push('  Aksar galtiyan: aakhri comma, bina quote ki key, ya ek bracket band nahi hua.');
  }
  return L.join('\n');
});

auto('md-table', 'Markdown table', 'CSV ya | wali lines do - markdown table ban jayegi, copy karke README me daal do.', v => {
  const rows = lines(v).map(l => l.split(l.includes('|') ? '|' : ',').map(s => s.trim()));
  const L = ['Markdown table:'];
  if (!rows.length) { L.push('  Pehli line header, baaki data.'); return L.join('\n'); }
  const cols = Math.max(...rows.map(r => r.length));
  const pad = r => { const c = r.slice(); while (c.length < cols) c.push(''); return c; };
  L.push('');
  L.push('| ' + pad(rows[0]).join(' | ') + ' |');
  L.push('|' + Array(cols).fill('---').join('|') + '|');
  rows.slice(1).forEach(r => L.push('| ' + pad(r).join(' | ') + ' |'));
  L.push('');
  L.push('  Rows: ' + (rows.length - 1) + ' | columns: ' + cols);
  L.push('Yaad rakho: ye text ko table me badla hai, AI se nahi.');
  return L.join('\n');
});

auto('text-case', 'Text case convert', 'Text do - Title, UPPER, lower aur sentence case, teeno mil jayenge.', v => {
  const t = String(v).trim(), L = ['Text case:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const title = t.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  const sent = t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase());
  L.push('  Title: ' + title.slice(0, 200));
  L.push('  UPPER: ' + t.toUpperCase().slice(0, 200));
  L.push('  lower: ' + t.toLowerCase().slice(0, 200));
  L.push('  Sentence: ' + sent.slice(0, 200));
  L.push('');
  L.push('  Shabd: ' + t.split(/\s+/).filter(Boolean).length);
  L.push('Yaad rakho: ye akshar badalta hai; Urdu/Arabic par Title case mat lagao.');
  return L.join('\n');
});
