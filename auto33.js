/* Zama OS - batch 33: new unique rows #251-#260 */
auto('digit-sum', 'Digit sum', 'Number do - uske ank jod kar, aur ank ki ginti.', v => {
  const t = String(v).replace(/[^0-9]/g, ''), L = ['Digit sum:'];
  if (!t) { L.push('  Number do, jaise 12345'); return L.join('\n'); }
  let n = t, steps = 0, cur = [...t].reduce((a, c) => a + Number(c), 0);
  L.push('  Number: ' + t + ' (' + t.length + ' ank)');
  L.push('  Ank ka jod: ' + cur);
  while (cur > 9 && steps < 10) { cur = String(cur).split('').reduce((a, c) => a + Number(c), 0); steps++; }
  if (steps) L.push('  Ek ank tak: ' + cur);
  L.push('');
  L.push('Yaad rakho: ye ginti hai; 9 se divide ka niyam isi par bana hai.');
  return L.join('\n');
});

auto('palindrome-check', 'Palindrome check', 'Shabd ya line do - ulta karne par wahi rehta hai ya nahi.', v => {
  const t = String(v).trim(), L = ['Palindrome check:'];
  if (!t) { L.push('  Shabd do, jaise madam'); return L.join('\n'); }
  const clean = t.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\u0900-\u097f]/g, '');
  const rev = [...clean].reverse().join('');
  L.push('  "' + t.slice(0, 60) + '"');
  L.push('  Saaf roop: ' + clean.slice(0, 60));
  L.push('  Ulta: ' + rev.slice(0, 60));
  L.push('  ' + (clean === rev ? 'Haan - palindrome hai.' : 'Nahi - ulta alag hai.'));
  L.push('');
  L.push('Yaad rakho: space aur nishan hata kar dekha jata hai.');
  return L.join('\n');
});

auto('anagram-check', 'Anagram check', 'Do shabd do (listen | silent) - ek hi akshar se bane hain ya nahi.', v => {
  const p = String(v).split('|').map(s => s.trim().toLowerCase().replace(/[^a-z]/g, '')), L = ['Anagram check:'];
  if (p.length < 2 || !p[0] || !p[1]) { L.push('  Do shabd do: listen | silent'); return L.join('\n'); }
  const sort = s => [...s].sort().join('');
  L.push('  ' + p[0] + ' (' + p[0].length + ') aur ' + p[1] + ' (' + p[1].length + ')');
  L.push('  ' + (sort(p[0]) === sort(p[1]) ? 'Haan - anagram hain (ek hi akshar).' : 'Nahi - akshar alag hain.'));
  L.push('');
  L.push('Yaad rakho: sirf English akshar gine jate hain.');
  return L.join('\n');
});

auto('vowels-per-word', 'Vowels per word', 'Text do - har shabd me kitne vowel, sabse zyada wala pehle.', v => {
  const t = String(v), L = ['Vowels per word:'];
  const words = (t.match(/[A-Za-z]+/g) || []);
  if (!words.length) { L.push('  English shabd do.'); return L.join('\n'); }
  const rows = words.map(w => ({ w, n: (w.match(/[aeiou]/gi) || []).length }));
  const max = rows.slice().sort((a, b) => b.n - a.n)[0];
  L.push('  Shabd: ' + words.length);
  L.push('  Sabse zyada vowel: "' + max.w + '" (' + max.n + ')');
  rows.slice(0, 10).forEach(r => L.push('  - ' + r.w + ': ' + r.n));
  L.push('');
  L.push('Yaad rakho: sirf a, e, i, o, u gine jate hain.');
  return L.join('\n');
});

auto('initials', 'Initials', 'Naam ki lines do - har naam ke initials (AS jaisa).', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Initials:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  items.forEach(n => {
    const ini = n.split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase()).join('');
    L.push('  ' + n + ' -> ' + ini);
  });
  L.push('');
  L.push('  Naam: ' + items.length);
  L.push('Yaad rakho: beech ke naam bhi shamil hote hain.');
  return L.join('\n');
});

auto('name-case', 'Name case fix', 'Naam ki lines do - ALL CAPS ya sab chhote naam theek ho jayenge.', v => {
  const items = lines(v).map(x => x.trim()).filter(Boolean), L = ['Name case fix:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  items.forEach(n => {
    const fixed = n.toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
    L.push('  ' + n + ' -> ' + fixed + (n !== fixed ? '' : '  (pehle se theek)'));
  });
  L.push('');
  L.push('  Naam: ' + items.length);
  L.push('Yaad rakho: "al-" jaise hisse bhi theek hote hain, par khaas spelling aap hi jaancho.');
  return L.join('\n');
});

auto('sort-by-surname', 'Sort by surname', 'Poora naam lines do - aakhri naam ke hisaab se tarteeb.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Sort by surname:'];
  if (!items.length) { L.push('  Poora naam likho, ek line me ek.'); return L.join('\n'); }
  const key = n => { const p = n.split(/\s+/); return (p[p.length - 1] || n).toLowerCase(); };
  items.slice().sort((a, b) => key(a).localeCompare(key(b))).forEach((n, i) => L.push('  ' + (i + 1) + '. ' + n + '  [' + key(n) + ']'));
  L.push('');
  L.push('  Naam: ' + items.length);
  L.push('Yaad rakho: aakhri shabd ko surname maana gaya hai.');
  return L.join('\n');
});

auto('group-by-letter', 'Group by first letter', 'Naam ki lines do - pehle akshar ke hisaab se group.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Group by first letter:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  const map = {};
  items.forEach(n => { const k = n[0].toUpperCase(); map[k] = (map[k] || []).concat(n); });
  Object.keys(map).sort().forEach(k => L.push('  ' + k + ' (' + map[k].length + '): ' + map[k].join(', ')));
  L.push('');
  L.push('  Naam: ' + items.length + ' | group: ' + Object.keys(map).length);
  return L.join('\n');
});

auto('letter-count', 'Letter count per first letter', 'Naam ki lines do - har pehle akshar par kitne naam, bar ke saath.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Letter count per first letter:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  const map = {};
  items.forEach(n => { const k = n[0].toUpperCase(); map[k] = (map[k] || 0) + 1; });
  const max = Math.max(...Object.values(map));
  Object.entries(map).sort((a, b) => b[1] - a[1]).forEach(([k, n]) => L.push('  ' + k + ' ' + '#'.repeat(Math.round(n / max * 15)).padEnd(15) + ' ' + n));
  L.push('');
  L.push('  Naam: ' + items.length);
  L.push('Yaad rakho: sirf pehla akshar dekha jata hai.');
  return L.join('\n');
});

auto('name-length', 'Name length check', 'Naam ki lines do - bahut lamba ya bahut chhota naam milega.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Name length check:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  let long = 0, short = 0;
  items.forEach(n => {
    const len = n.replace(/\s/g, '').length;
    if (len > 30) { long++; L.push('  - lamba (' + len + '): ' + n); }
    else if (len < 3) { short++; L.push('  - chhota (' + len + '): ' + n); }
  });
  L.push('  Naam: ' + items.length + ' | lamba: ' + long + ' | chhota: ' + short);
  if (!long && !short) L.push('  Sab naam theek lambai ke hain.');
  L.push('');
  L.push('Yaad rakho: mobile ke card me 30 akshar se lamba naam kat jata hai.');
  return L.join('\n');
});
