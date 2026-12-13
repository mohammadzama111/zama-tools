/* Zama OS - batch 10 automations (rules, no keys, no network) */
auto('deploy-checklist', 'Deploy checklist', 'Project ka naam aur type do - deploy se pehle ke 8 step ki list ban jayegi.', v => {
  const t = String(v).toLowerCase(), L = [];
  const kind = /apk|android|app/.test(t) ? 'app' : (/game/.test(t) ? 'game' : 'site');
  const name = (String(v).split('|')[0] || 'project').trim().slice(0, 40);
  L.push('Deploy checklist - ' + name + ' (' + kind + '):');
  const base = ['Sab file ek jagah, aur koi khaali ya 0 KB file nahi', 'Har page ek baar phone par khola (desktop par nahi)', 'Links check: koi dead link nahi', 'Title aur description har page par', 'Koi password, key ya private link code me nahi', 'Purani build ka backup rakh liya'];
  const extra = kind === 'site' ? ['Page 100 KB se halka hai', '404 page banaya hua hai'] : (kind === 'app' ? ['APK ka size likh liya aur phone par install kiya', 'Purana APK backup me hai'] : ['Build ka number badhaya', 'Ek asli phone par khel kar dekha']);
  base.concat(extra).forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s));
  L.push('');
  L.push('Deploy ke baad: live link kholo, ek page par ek asli kaam karo, phir "ho gaya" likho.');
  L.push('Yaad rakho: ye list rule se bani hai, AI se nahi.');
  return L.join('\n');
});

auto('404-text', '404 page text', 'Site ka naam do - 404 page ka text aur do link ka snippet mil jayega.', v => {
  const name = (String(v).split('|')[0] || 'Yahan').trim().slice(0, 40) || 'Yahan';
  const L = ['404 page - ' + name + ':', '', '  Ye page nahi mila.', '  Ho sakta hai link purana ho ya address me galti ho.', '', '  Yahan se aage badho:', '  - Ghar (home page)', '  - Saari cheezein (list page)', '', 'Snippet (copy karo):'];
  L.push('<h1>Ye page nahi mila</h1>');
  L.push('<p>Ho sakta hai link purana ho ya address me galti ho.</p>');
  L.push('<p><a href="/">Ghar</a> &middot; <a href="/list.html">Saari cheezein</a></p>');
  L.push('');
  L.push('Yaad rakho: ye text rule se bana hai; link apne site ke hisaab se badal lo.');
  return L.join('\n');
});

auto('script-order-fix', 'Script order fix', 'HTML paste karo - script tags ka order, defer/async aur shak wali jagah dikh jayegi.', v => {
  const t = String(v), L = ['Script order check:'], list = [], probs = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, n = 0;
  while ((m = re.exec(t))) {
    n++;
    const attrs = m[1] || '', body = (m[2] || '').trim();
    const src = (attrs.match(/src\s*=\s*["']([^"']+)["']/i) || [])[1];
    const defer = /\bdefer\b/i.test(attrs), async = /\basync\b/i.test(attrs);
    const label = src || '(inline ' + body.length + ' akshar)';
    list.push('  ' + n + '. ' + label + (defer ? '  [defer]' : '') + (async ? '  [async]' : ''));
    if (!src && body && /getElementById|querySelector|addEventListener/i.test(body) && !/DOMContentLoaded|window.onload/i.test(body)) probs.push('  - inline script ' + n + ' page load se pehle chalta hai, element nahi milega: DOMContentLoaded me daalo');
    if (src && !defer && !async) probs.push('  - ' + src.slice(0, 40) + ' bina defer/async - page rukta hai');
    if (src && /^http/i.test(src)) probs.push('  - ' + src.slice(0, 40) + ' doosri site se aa raha hai; offline me tootega');
  }
  L.push('  Script tags: ' + n);
  list.slice(0, 12).forEach(x => L.push(x));
  if (n > 12) L.push('  ...aur ' + (n - 12));
  if (probs.length) { L.push('  Theek karo:'); probs.slice(0, 10).forEach(p => L.push(p)); }
  else if (n) L.push('  Order theek lagta hai.');
  else L.push('  Koi script tag nahi mila.');
  L.push('');
  L.push('Yaad rakho: ye tag padh kar chala hai; asli page par chala kar dekhna zaroori hai.');
  return L.join('\n');
});

auto('error-message-writer', 'Error message writer', 'Error ke case do (code | technical text) - user ke liye aasan message ban jayega.', v => {
  const L = ['Error messages:'], rows = [];
  const map = [
    [/\b(401|403|unauthor|forbidden|permission)\b/i, 'Aapke paas iski ijazat nahi. Dobara login karo, phir bhi na chale to admin se bolo.'],
    [/\b(404|not found|missing)\b/i, 'Ye cheez nahi mili. Link purana ho sakta hai.'],
    [/\b(429|rate limit|too many)\b/i, 'Bahut jaldi-jaldi koshish hui. Ek minute ruk kar dobara try karo.'],
    [/\b(500|502|503|server error|timeout)\b/i, 'Hamari taraf se dikkat hai. Thodi der baad dobara koshish karo.'],
    [/\b(network|offline|internet|fetch|connection)\b/i, 'Internet nahi mil raha. Data chalau kar dekho ya wifi se jodo.'],
    [/\b(quota|limit|storage|full)\b/i, 'Jagah ya limit poori ho gayi. Purani cheez hata kar dobara try karo.'],
    [/\b(invalid|format|parse|json)\b/i, 'File ya text ka format theek nahi. Wahi cheez saaf format me dobara do.']
  ];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const code = p[0] || '', text = p[1] || p[0] || '';
    const hit = map.find(m => m[0].test(code + ' ' + text));
    rows.push('  ' + (i + 1) + '. ' + (code || 'case') + ' -> ' + (hit ? hit[1] : 'Kuch galat hua. Dobara try karo; phir bhi na ho to screenshot bhej do.'));
  });
  if (!rows.length) { L.push('  Koi case nahi mila. Misal: 429 | too many requests'); return L.join('\n'); }
  rows.slice(0, 12).forEach(r => L.push(r));
  L.push('');
  L.push('Yaad rakho: ye rule se chuna gaya message hai; asli wajah log me dekho.');
  return L.join('\n');
});
