/* Zama OS - batch 21: new unique rows #139-#147 */
auto('url-codec', 'URL encode decode', 'Text ya URL do - encode aur decode dono roop mil jayenge, copy karke use karo.', v => {
  const t = String(v).trim(), L = ['URL encode decode:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let dec = t;
  try { dec = decodeURIComponent(t.replace(/\+/g, ' ')); } catch (e) { L.push('  Decode nahi hua: ' + (e.message || 'galat % sequence')); }
  L.push('  Decoded: ' + dec.slice(0, 300));
  L.push('  Encoded: ' + encodeURIComponent(dec).slice(0, 300));
  if (dec !== t) L.push('  Farq hai - matlab input encoded tha.');
  L.push('');
  L.push('Yaad rakho: ye %XX badalta hai; space ko %20 banata hai.');
  return L.join('\n');
});

auto('base64-codec', 'Base64 encode decode', 'Text do - base64 aur wapas text, dono. Password ya private cheez yahan na daalo.', v => {
  const t = String(v), L = ['Base64:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  try { L.push('  Encoded: ' + btoa(unescape(encodeURIComponent(t))).slice(0, 300)); } catch (e) { L.push('  Encode nahi hua.'); }
  try { L.push('  Decoded (agar base64 tha): ' + decodeURIComponent(escape(atob(t.trim()))).slice(0, 300)); }
  catch (e) { L.push('  Input base64 nahi lagta.'); }
  L.push('');
  L.push('Yaad rakho: base64 chhupata nahi, sirf badalta hai - password ke liye istemal na karo.');
  return L.join('\n');
});

auto('extract-links', 'Extract links', 'Text ya HTML paste karo - saare link alag list me, duplicate hata kar.', v => {
  const t = String(v), L = ['Extract links:'];
  const links = [...new Set((t.match(/https?:\/\/[^\s"'<>)]+/g) || []))];
  L.push('  Links: ' + links.length);
  links.slice(0, 25).forEach(l => L.push('  - ' + l.slice(0, 90)));
  if (!links.length) L.push('  Koi link nahi mila.');
  const http = links.filter(l => l.startsWith('http:'));
  if (http.length) L.push('  http wale (' + http.length + ') - https karo.');
  L.push('');
  L.push('Yaad rakho: ye text se link nikalta hai; khulta hai ya nahi woh alag check hai.');
  return L.join('\n');
});

auto('extract-emails', 'Extract emails', 'Text paste karo - saare email address alag list me.', v => {
  const t = String(v), L = ['Extract emails:'];
  const mails = [...new Set((t.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || []))].map(m => m.toLowerCase());
  L.push('  Emails: ' + mails.length);
  mails.slice(0, 25).forEach(m => L.push('  - ' + m));
  if (!mails.length) L.push('  Koi email nahi mila.');
  const domains = [...new Set(mails.map(m => m.split('@')[1]))];
  if (domains.length > 1) L.push('  Domains: ' + domains.slice(0, 8).join(', '));
  L.push('');
  L.push('Yaad rakho: ye list yahin dikhti hai; kisi ko bhejna aapka kaam hai.');
  return L.join('\n');
});

auto('strip-html', 'Strip HTML', 'HTML paste karo - sirf saaf text bachega, tags hat jayenge.', v => {
  const t = String(v), L = ['Strip HTML:'];
  if (!t.trim()) { L.push('  HTML khaali hai.'); return L.join('\n'); }
  const text = t.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  L.push('  Saaf text (' + text.length + ' akshar):');
  L.push('  ' + text.slice(0, 600) + (text.length > 600 ? ' ...' : ''));
  L.push('');
  L.push('  Shabd: ' + text.split(/\s+/).filter(Boolean).length);
  L.push('Yaad rakho: ye tag hataata hai; formatting bhi chali jati hai.');
  return L.join('\n');
});

auto('sort-lines', 'Sort lines', 'Lines do - A-Z tarteeb me, aur ulte tarteeb me bhi.', v => {
  const items = lines(v).filter(Boolean);
  const L = ['Sort lines:'];
  if (!items.length) { L.push('  Lines khaali hain.'); return L.join('\n'); }
  const s = items.slice().sort((a, b) => a.localeCompare(b));
  L.push('  Lines: ' + items.length);
  L.push('  A-Z (pehli 12):');
  s.slice(0, 12).forEach(x => L.push('  ' + x.slice(0, 60)));
  L.push('  Z-A (pehli 5):');
  s.slice().reverse().slice(0, 5).forEach(x => L.push('  ' + x.slice(0, 60)));
  L.push('');
  L.push('Yaad rakho: numbers text ki tarah sort hote hain (10, 2 se pehle aayega).');
  return L.join('\n');
});

auto('slug-maker', 'Slug maker', 'Title do - URL ke liye saaf slug (chhote akshar, dash) ban jayega.', v => {
  const t = String(v).trim(), L = ['Slug maker:'];
  if (!t) { L.push('  Title khaali hai.'); return L.join('\n'); }
  const slug = t.toLowerCase().replace(/['".,!?()]/g, '').replace(/[^a-z0-9\u0600-\u06ff\u0900-\u097f]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  L.push('  Title: ' + t.slice(0, 80));
  L.push('  Slug: ' + slug);
  L.push('  Lambai: ' + slug.length + ' akshar' + (slug.length > 50 ? ' (50 se kam rakho)' : ' (theek)'));
  L.push('  File name: ' + slug + '.html');
  L.push('');
  L.push('Yaad rakho: slug ek baar tay hone ke baad badalna nahi - purane link toot jate hain.');
  return L.join('\n');
});

auto('duration-add', 'Duration add', 'Duration lines do (2h 30m, 45m) - poora waqt jod kar mil jayega.', v => {
  const L = ['Duration add:'], parts = [];
  let total = 0;
  lines(v).forEach(l => {
    const h = Number((l.match(/(\d+)\s*(h|hour|ghante)/i) || [])[1] || 0);
    const m = Number((l.match(/(\d+)\s*(m|min|minute)/i) || [])[1] || 0);
    if (!h && !m) return;
    parts.push(h + 'h ' + m + 'm');
    total += h * 60 + m;
  });
  if (!parts.length) { L.push('  Format: 2h 30m (ek line me ek)'); return L.join('\n'); }
  L.push('  Parts: ' + parts.join(' + '));
  L.push('  Poora: ' + Math.floor(total / 60) + 'h ' + (total % 60) + 'm (' + total + ' minute)');
  if (total > 180) L.push('  Dhyan: 3 ghante se zyada - beech me break rakho.');
  L.push('');
  L.push('Yaad rakho: ye jod hai; buffer ke liye 10-15 minute aur jodo.');
  return L.join('\n');
});

auto('percent-change', 'Percent change', 'Purana | naya lines do - kitna % badha ya ghata.', v => {
  const L = ['Percent change:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const a = Number((p[0] || '').replace(/[^0-9.-]/g, '')), b = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(a) || isNaN(b)) return;
    rows.push({ a, b });
  });
  if (!rows.length) { L.push('  Format: 1200 | 1500   (purana | naya)'); return L.join('\n'); }
  rows.forEach(r => {
    if (!r.a) { L.push('  ' + r.a + ' -> ' + r.b + ': purana 0 hai, % nahi nikal sakta'); return; }
    const d = (r.b - r.a) / Math.abs(r.a) * 100;
    L.push('  ' + r.a + ' -> ' + r.b + ': ' + (d >= 0 ? '+' : '') + d.toFixed(1) + '% ' + (d > 0 ? '(badha)' : d < 0 ? '(ghata)' : '(barabar)'));
  });
  L.push('');
  L.push('Yaad rakho: % purane number ke hisaab se hai, naye ke hisaab se nahi.');
  return L.join('\n');
});
