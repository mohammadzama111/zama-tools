/* Zama OS - batch 12 automations (rules, no keys, no network) */
auto('breakpoint-check', 'Mobile breakpoint check', 'CSS paste karo - kaunse mobile breakpoints chhoot rahe hain, list mil jayegi.', v => {
  const t = String(v), L = ['Mobile breakpoint check:'], found = [];
  const re = /@media[^{]*?(\d+)\s*px/gi;
  let m;
  while ((m = re.exec(t))) found.push(parseInt(m[1], 10));
  const uniq = [...new Set(found)].sort((a, b) => a - b);
  L.push('  Media queries mile: ' + uniq.length + (uniq.length ? ' (' + uniq.slice(0, 8).join(', ') + 'px)' : ''));
  const need = [[360, 'chhote phone'], [390, 'normal phone'], [430, 'bada phone'], [768, 'tablet']];
  const missing = need.filter(([w]) => !uniq.some(u => Math.abs(u - w) <= 24));
  if (!uniq.length) L.push('  Ek bhi breakpoint nahi - mobile par layout tootega. Kam se kam 390px ka ek media query daalo.');
  else if (missing.length) { L.push('  Ye cover nahi hue:'); missing.forEach(([w, k]) => L.push('  - ' + w + 'px (' + k + ')')); }
  else L.push('  Chhote phone se tablet tak cover hai.');
  if (/width:\s*\d{3,4}px/.test(t) && !/max-width/.test(t)) L.push('  Dhyan: fixed px width mili - usse mobile par horizontal scroll aata hai.');
  L.push('');
  L.push('Yaad rakho: ye CSS padh kar chala hai; asli phone par khol kar dekhna zaroori hai.');
  return L.join('\n');
});

auto('a11y-check', 'Accessibility quick check', 'HTML paste karo - lang, alt, label aur button text ki kami dikh jayegi.', v => {
  const t = String(v), L = ['Accessibility quick check:'], probs = [];
  if (/<html\b/i.test(t) && !/<html[^>]*\blang\s*=/i.test(t)) probs.push('  - <html> me lang nahi (jaise lang="hi" ya "ur")');
  const imgs = (t.match(/<img\b[^>]*>/gi) || []).filter(x => !/\balt\s*=/i.test(x));
  if (imgs.length) probs.push('  - ' + imgs.length + ' image bina alt');
  const inputs = (t.match(/<input\b[^>]*>/gi) || []).filter(x => !/type\s*=\s*["'](hidden|submit|button)["']/i.test(x));
  const noLabel = inputs.filter(x => !/\baria-label\s*=|\bid\s*=/.test(x));
  if (noLabel.length) probs.push('  - ' + noLabel.length + ' input bina label/id');
  const btn = (t.match(/<button\b[^>]*>([\s\S]*?)<\/button>/gi) || []).filter(x => !x.replace(/<[^>]+>/g, '').trim());
  if (btn.length) probs.push('  - ' + btn.length + ' button me koi text nahi (sirf icon)');
  if (/<a\b[^>]*href\s*=\s*["']#["']/i.test(t)) probs.push('  - "#" wale link hain, unhe asli page do');
  L.push('  Kami mili: ' + probs.length);
  probs.slice(0, 10).forEach(p => L.push(p));
  if (!probs.length) L.push('  Basic cheezein theek lag rahi hain.');
  L.push('');
  L.push('Yaad rakho: ye shabd aur tag dekh kar chala hai; screen reader se asli jaanch alag cheez hai.');
  return L.join('\n');
});

auto('favicon-list', 'Favicon list', 'Site ka naam do - kaunse size ke icon chahiye aur HTML snippet, sab mil jayega.', v => {
  const L = ['Favicon list:'];
  [['favicon.ico', '32x32', 'purane browser'], ['icon-192.png', '192x192', 'Android home screen'], ['icon-512.png', '512x512', 'splash aur store'], ['apple-touch-icon.png', '180x180', 'iPhone home screen']].forEach((f, i) => L.push('  ' + (i + 1) + '. ' + f[0] + '  ' + f[1] + '  (' + f[2] + ')'));
  L.push('');
  L.push('HTML (head me daalo):');
  L.push('<link rel="icon" href="/favicon.ico" sizes="32x32">');
  L.push('<link rel="icon" href="/icon-192.png" sizes="192x192">');
  L.push('<link rel="apple-touch-icon" href="/apple-touch-icon.png">');
  L.push('');
  L.push('Yaad rakho: 3 GB phone par icon chhota rakho - 512px se bada na karo.');
  return L.join('\n');
});

auto('meta-tags', 'Meta tag builder', 'Title, description aur image ke naam do - copy karne layak meta tags ban jayenge.', v => {
  const p = String(v).split('|').map(s => s.trim());
  const title = (p[0] || 'Mera page').slice(0, 70);
  const desc = (p[1] || 'Yahan page ka ek line me matlab likho.').slice(0, 160);
  const img = p[2] || '/preview.png';
  const L = ['Meta tags:', '', 'Title (' + title.length + ' akshar):', '  ' + title, '', 'Description (' + desc.length + ' akshar):', '  ' + desc, '', 'Copy karo:'];
  L.push('<title>' + title + '</title>');
  L.push('<meta name="description" content="' + desc + '">');
  L.push('<meta property="og:title" content="' + title + '">');
  L.push('<meta property="og:description" content="' + desc + '">');
  L.push('<meta property="og:image" content="' + img + '">');
  L.push('<meta name="twitter:card" content="summary_large_image">');
  L.push('');
  if (title.length > 60) L.push('Dhyan: title 60 akshar se lamba hai, search me kat jayega.');
  if (desc.length > 155) L.push('Dhyan: description 155 se lamba hai.');
  L.push('Yaad rakho: ye text rule se bana hai; image ka pura address daalna zaroori hai.');
  return L.join('\n');
});
