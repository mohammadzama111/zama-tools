/* Zama OS - batch 9 automations (rules, no keys, no network) */
auto('caption-length', 'Caption length check', 'Caption paste karo - kitne akshar, kitne hashtag, aur kya limit se zyada hai.', v => {
  const t = String(v), L = ['Caption length check:'];
  const len = t.trim().length, tags = (t.match(/#[^\s#]+/g) || []);
  L.push('  Akshar: ' + len + ' | hashtag: ' + tags.length + ' | line: ' + t.split('\n').length);
  if (len > 2200) L.push('  Bahut lambi - Instagram ki limit 2200 akshar hai. Kaato: ' + (len - 2200) + ' akshar.');
  else if (len > 1800) L.push('  Limit ke paas hai (2200 me se ' + len + ').');
  else L.push('  Lambai theek hai.');
  if (tags.length > 15) L.push('  Hashtag zyada hain (' + tags.length + ') - 10 se 15 theek rehte hain.');
  const first = t.trim().split('\n')[0] || '';
  if (first.length > 125) L.push('  Pehli line ' + first.length + ' akshar - feed me ~125 ke baad "more" aa jata hai.');
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('hashtag-mix', 'Hashtag mix', 'Hashtag list do - kitne hain, kaunse do baar, aur kaunse bahut aam hain.', v => {
  const t = String(v), L = ['Hashtag mix:'];
  const tags = (t.match(/#[^\s#,]+/g) || []).map(s => s.toLowerCase());
  const uniq = [...new Set(tags)];
  if (!tags.length) { L.push('  Koi hashtag nahi mila. # likh kar hashtag do.'); return L.join('\n'); }
  const dup = uniq.filter(x => tags.filter(y => y === x).length > 1);
  L.push('  Total: ' + tags.length + ' | alag-alag: ' + uniq.length);
  if (dup.length) L.push('  Do baar: ' + dup.join(', '));
  const broad = ['#love', '#instagood', '#follow', '#like', '#reels', '#viral', '#trending', '#foryou'];
  const b = uniq.filter(x => broad.includes(x));
  if (b.length) L.push('  Bahut aam (chhote account par kuch nahi karte): ' + b.join(', '));
  if (uniq.length < 5) L.push('  Kam hashtag - 8 se 12 try karo.');
  if (uniq.length > 20) L.push('  Bahut zyada - 8 se 12 par rakho.');
  L.push('');
  L.push('Yaad rakho: ye list ginti hai; kaunsa hashtag chalega woh data se pata chalta hai, AI se nahi.');
  return L.join('\n');
});

auto('title-length', 'Title length check', 'Ek line me ek title do - 60 akshar se lambi titles alag dikh jayengi.', v => {
  const L = ['Title length check:'], long = [], ok = [];
  lines(v).forEach((l, i) => {
    const s = l.replace(/^[-*\d.)\s]+/, '').trim();
    if (!s) return;
    if (s.length > 60) long.push('  - ' + s.length + ' akshar: ' + s.slice(0, 55) + '...');
    else ok.push(s);
  });
  L.push('  Theek (60 ya kam): ' + ok.length + ' | lambi: ' + long.length);
  long.slice(0, 12).forEach(x => L.push(x));
  if (!long.length && !ok.length) L.push('  Koi title nahi mili.');
  L.push('');
  L.push('Yaad rakho: 60 akshar search me dikhne wale hisaab se hai, AI se nahi.');
  return L.join('\n');
});

auto('anchor-text', 'Anchor text check', 'HTML ya markdown ke link do - jis link ka text "click here" jaisa hai ya khaali hai, woh milega.', v => {
  const t = String(v), L = ['Anchor text check:'], bad = [], ok = [];
  let m;
  const html = /<a\b[^>]*href\s*=\s*["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = html.exec(t))) {
    const href = m[1], txt = (m[2] || '').replace(/<[^>]+>/g, '').trim();
    if (!txt) bad.push('  - khaali text -> ' + href.slice(0, 40));
    else if (/^(click here|here|yahan|yaha click|padho|read more|more|link)$/i.test(txt)) bad.push('  - "' + txt + '" -> ' + href.slice(0, 40));
    else ok.push(txt.slice(0, 30));
  }
  const md = /\[([^\]]*)\]\(([^)]+)\)/g;
  while ((m = md.exec(t))) {
    const txt = (m[1] || '').trim(), href = m[2];
    if (!txt) bad.push('  - khaali text -> ' + href.slice(0, 40));
    else if (/^(click here|here|yahan|read more|more|link)$/i.test(txt)) bad.push('  - "' + txt + '" -> ' + href.slice(0, 40));
    else ok.push(txt.slice(0, 30));
  }
  L.push('  Link theek: ' + ok.length + ' | theek karni hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Koi link nahi mila.');
  L.push('');
  L.push('Yaad rakho: ye shabd milane se chala hai, AI se nahi.');
  return L.join('\n');
});
