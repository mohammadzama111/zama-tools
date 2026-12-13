/* Zama OS - batch 8 automations (rules, no keys, no network) */
auto('series-gaps', 'Series gap finder', 'Series ke jild numbers do - kaunse number chhoot gaye, woh list mil jayegi.', v => {
  const t = String(v), L = ['Series gap finder:'], nums = [];
  (t.match(/\d+/g) || []).forEach(n => { const x = parseInt(n, 10); if (x > 0 && x < 1000) nums.push(x); });
  const uniq = [...new Set(nums)].sort((a, b) => a - b);
  if (!uniq.length) { L.push('  Koi number nahi mila. Jild numbers likho: 1, 2, 4, 5'); return L.join('\n'); }
  L.push('  Numbers mile: ' + uniq.length + ' (' + uniq[0] + ' se ' + uniq[uniq.length - 1] + ')');
  const gaps = [];
  for (let i = uniq[0]; i <= uniq[uniq.length - 1]; i++) if (!uniq.includes(i)) gaps.push(i);
  if (gaps.length) {
    L.push('  Chhoot gaye (' + gaps.length + '): ' + gaps.slice(0, 30).join(', ') + (gaps.length > 30 ? ' ...' : ''));
    L.push('  Kya karo: in numbers ko dhoondo ya list se hata do, warna count galat lagega.');
  } else L.push('  Koi number chhoota nahi - series poori hai.');
  const dup = uniq.filter(n => nums.filter(x => x === n).length > 1);
  if (dup.length) L.push('  Do baar likhe numbers: ' + dup.join(', '));
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('syllabus-coverage', 'Syllabus coverage', 'Syllabus ke topic aur jo padh liya, dono do ("===" ke baad padha hua) - bacha hua topic milega.', v => {
  const t = String(v), parts = t.split(/^\s*={3,}\s*$/m);
  const clean = s => lines(s).map(x => x.replace(/^[-*\d.)\s]+/, '').trim().toLowerCase()).filter(Boolean);
  const all = clean(parts[0] || ''), done = clean(parts[1] || '');
  const L = ['Syllabus coverage:'];
  if (!all.length) { L.push('  Pehle syllabus ke topic likho, phir "===" line, phir jo padh liya.'); return L.join('\n'); }
  const left = all.filter(a => !done.some(d => d === a || d.includes(a) || a.includes(d)));
  L.push('  Syllabus: ' + all.length + ' | padh liya: ' + (all.length - left.length) + ' | baaki: ' + left.length);
  L.push('  Poora: ' + Math.round((all.length - left.length) / all.length * 100) + '%');
  if (left.length) { L.push('  Baaki topic:'); left.slice(0, 15).forEach(x => L.push('  - ' + x)); if (left.length > 15) L.push('  ...aur ' + (left.length - 15)); }
  else L.push('  Sab padh liya.');
  L.push('');
  L.push('Yaad rakho: ye naam milane se bana hai, AI se nahi. Naam bilkul alag likhe ho to nahi milega.');
  return L.join('\n');
});

auto('reading-time', 'Reading time estimate', 'Kitab ke page ya shabd do - kitna waqt lagega, roz ke hisaab se din bhi.', v => {
  const t = String(v), L = ['Reading time:'];
  const pages = (t.match(/(\d+)\s*(page|safhe|safha)/i) || [])[1];
  const words = (t.match(/(\d+)\s*(word|shabd|words)/i) || [])[1];
  let mins = 0, how = '';
  if (words) { mins = Number(words) / 150; how = words + ' shabd'; }
  else if (pages) { mins = Number(pages) * 1.5; how = pages + ' page (har page ~1.5 minute)'; }
  else {
    const n = (t.match(/\d+/) || [])[0];
    if (n) { mins = Number(n) * 1.5; how = n + ' (page maan liye)'; }
  }
  if (!mins) { L.push('  Number nahi mila. Misal: 120 page, ya 45000 shabd'); return L.join('\n'); }
  L.push('  ' + how + ' -> lagbhag ' + Math.max(1, Math.round(mins)) + ' minute (' + (mins / 60).toFixed(1) + ' ghante)');
  [30, 60, 120].forEach(d => L.push('  Roz ' + d + ' minute: ' + Math.ceil(mins / d) + ' din'));
  L.push('');
  L.push('Yaad rakho: ye andaza rule se hai (150 shabd/mnt), aapki raftaar alag ho sakti hai.');
  return L.join('\n');
});

auto('citation-check', 'Citation check', 'Kitab ke hawale paste karo - jis line me saal, page ya naam chhoot raha hai, woh milegi.', v => {
  const t = String(v), L = ['Citation check:'], bad = [], ok = [];
  lines(t).forEach((l, i) => {
    const s = l.replace(/^[-*\d.)\s]+/, '').trim();
    if (!s) return;
    const probs = [];
    if (!/\b(19|20)\d{2}\b/.test(s) && !/\b(1[0-4])\d{2}\b/.test(s)) probs.push('saal nahi');
    if (!/\b(p\.?|page|safha|jild|vol\.?)\s*\d+/i.test(s) && !/\d+\s*\/\s*\d+/.test(s)) probs.push('page/jild nahi');
    if (s.length < 12) probs.push('bahut chhota');
    if (probs.length) bad.push('  - line ' + (i + 1) + ': ' + probs.join(', ') + '  ->  ' + s.slice(0, 45));
    else ok.push(s);
  });
  L.push('  Theek lag rahe: ' + ok.length + ' | adhoore: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Koi line nahi mili.');
  L.push('');
  L.push('Yaad rakho: ye sirf shak dikhata hai, asli kitab se milana aapka kaam hai. AI se nahi.');
  return L.join('\n');
});
