/* Zama OS - batch 29: new unique rows #211-#220 */
auto('word-frequency', 'Word frequency', 'Text do - sabse zyada aane wale 10 shabd, ginti ke saath.', v => {
  const t = String(v).toLowerCase(), L = ['Word frequency:'];
  const stop = new Set(['aur','hai','hain','ki','ka','ke','ko','se','me','mein','par','ye','yeh','wo','woh','tha','thi','the','for','the','and','with','that','this','from','have','has','are','was','were','you','your','not','but','is','it','to','of','in','on','a','an']);
  const words = (t.match(/[a-z\u0600-\u06ff\u0900-\u097f]{2,}/g) || []).filter(w => !stop.has(w));
  if (!words.length) { L.push('  Koi shabd nahi mila.'); return L.join('\n'); }
  const c = {};
  words.forEach(w => { c[w] = (c[w] || 0) + 1; });
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10);
  L.push('  Shabd: ' + words.length + ' | alag: ' + Object.keys(c).length);
  top.forEach(([w, n], i) => L.push('  ' + (i + 1) + '. ' + w + ': ' + n));
  L.push('');
  L.push('Yaad rakho: aam shabd (aur, hai) hata diye gaye hain.');
  return L.join('\n');
});

auto('char-frequency', 'Character frequency', 'Text do - kaunsa akshar kitni baar aaya (space chhod kar).', v => {
  const t = String(v).toLowerCase().replace(/\s/g, ''), L = ['Character frequency:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const c = {};
  for (const ch of t) c[ch] = (c[ch] || 0) + 1;
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 12);
  L.push('  Akshar: ' + t.length + ' | alag: ' + Object.keys(c).length);
  top.forEach(([ch, n]) => L.push('  "' + ch + '": ' + n));
  L.push('');
  L.push('Yaad rakho: ye sirf ginti hai; matlab nahi batata.');
  return L.join('\n');
});

auto('vowel-count', 'Vowel and consonant count', 'English text do - vowel, consonant, ank aur khaali jagah ki ginti.', v => {
  const t = String(v), L = ['Vowel and consonant count:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const vowels = (t.match(/[aeiou]/gi) || []).length, cons = (t.match(/[bcdfghjklmnpqrstvwxyz]/gi) || []).length;
  const digits = (t.match(/[0-9]/g) || []).length, spaces = (t.match(/\s/g) || []).length;
  L.push('  Vowel: ' + vowels + ' | consonant: ' + cons);
  L.push('  Ank: ' + digits + ' | khaali jagah: ' + spaces);
  L.push('  Kul akshar: ' + t.length);
  if (vowels + cons) L.push('  Vowel ka hissa: ' + Math.round(vowels / (vowels + cons) * 100) + '%');
  L.push('');
  L.push('Yaad rakho: ye sirf English akshar ginta hai; Urdu/Arabic alag hain.');
  return L.join('\n');
});

auto('reverse-words', 'Reverse word order', 'Text do - shabd ulte tarteeb me, akshar wahi.', v => {
  const t = String(v).trim(), L = ['Reverse word order:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const words = t.split(/\s+/);
  L.push('  Ulta: ' + words.slice().reverse().join(' ').slice(0, 300));
  L.push('  Har line ka ulta:');
  t.split('\n').slice(0, 5).forEach(l => L.push('  ' + l.trim().split(/\s+/).reverse().join(' ').slice(0, 120)));
  L.push('');
  L.push('Yaad rakho: shabd ke andar ke akshar nahi badalte.');
  return L.join('\n');
});

auto('swap-case', 'Swap case', 'Text do - bade akshar chhote aur chhote bade ho jayenge.', v => {
  const t = String(v), L = ['Swap case:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const swapped = t.replace(/[A-Za-z]/g, c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
  L.push('  ' + swapped.slice(0, 400));
  L.push('');
  L.push('  Bade akshar the: ' + (t.match(/[A-Z]/g) || []).length + ' | chhote the: ' + (t.match(/[a-z]/g) || []).length);
  L.push('Yaad rakho: ye sirf English akshar badalta hai.');
  return L.join('\n');
});

auto('remove-dup-words', 'Remove duplicate words', 'Text do - ek hi shabd lagatar do baar ho to ek ho jayega.', v => {
  const t = String(v), L = ['Remove duplicate words:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let removed = 0;
  const out = t.split(/\s+/).filter((w, i, arr) => {
    if (i && w.toLowerCase() === arr[i - 1].toLowerCase()) { removed++; return false; }
    return true;
  }).join(' ');
  L.push('  Hate: ' + removed + ' dohre shabd');
  L.push('  ' + out.slice(0, 400));
  L.push('');
  L.push('Yaad rakho: sirf lagatar dohre shabd hatte hain, door wale nahi.');
  return L.join('\n');
});

auto('capitalize-sentences', 'Capitalize sentences', 'Text do - har vakya ka pehla akshar bada ho jayega.', v => {
  const t = String(v), L = ['Capitalize sentences:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const out = t.toLowerCase().replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, m => m.toUpperCase());
  L.push('  ' + out.slice(0, 400));
  const bad = (t.match(/[.!?]\s+[a-z]/g) || []).length;
  L.push('');
  L.push('  Chhote akshar se shuru vakya the: ' + bad);
  L.push('Yaad rakho: naam aur jagah ke naam bhi chhote ho jayenge - unhe haath se theek karo.');
  return L.join('\n');
});

auto('trim-lines', 'Trim line edges', 'Text do - har line ke shuru aur aakhir ka extra space hat jayega.', v => {
  const t = String(v), L = ['Trim line edges:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const before = t.length;
  const out = t.split('\n').map(l => l.trim()).join('\n');
  L.push('  Hate akshar: ' + (before - out.length));
  L.push('  ' + out.split('\n').slice(0, 15).join('\n  ').slice(0, 400));
  L.push('');
  L.push('Yaad rakho: beech ke space ko haath nahi lagaya - wo spacing cleanup karta hai.');
  return L.join('\n');
});

auto('tabs-to-spaces', 'Tabs to spaces', 'Code do - tab ki jagah space (2 ya 4) lag jayenge.', v => {
  const t = String(v), L = ['Tabs to spaces:'];
  const width = Number((t.match(/spaces?\s*:?\s*(\d)/i) || [])[1] || 2);
  const body = t.replace(/spaces?\s*:?\s*\d/i, '');
  if (!body.trim()) { L.push('  Code do, aakhir me "spaces: 4" likho.'); return L.join('\n'); }
  const tabs = (body.match(/\t/g) || []).length;
  const out = body.split('\n').map(l => l.replace(/\t/g, ' '.repeat(width))).join('\n');
  L.push('  Tab the: ' + tabs + ' | ab ' + width + ' space har tab');
  L.push('  ' + out.split('\n').slice(0, 12).join('\n  ').slice(0, 400));
  L.push('');
  L.push('Yaad rakho: git me tab/space mix karne se poori file badli dikhti hai.');
  return L.join('\n');
});

auto('line-trim-list', 'Clean list lines', 'List do - khaali line, extra space aur number hata kar saaf list.', v => {
  const items = String(v).split('\n').map(l => l.replace(/^[\s\-*\d.)]+/, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const L = ['Clean list lines:'];
  if (!items.length) { L.push('  List khaali hai.'); return L.join('\n'); }
  L.push('  Saaf items: ' + items.length);
  items.slice(0, 25).forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x.slice(0, 70)));
  if (items.length > 25) L.push('  ...aur ' + (items.length - 25));
  L.push('');
  L.push('Yaad rakho: number aur bullet hata diye gaye hain; text wahi hai.');
  return L.join('\n');
});
