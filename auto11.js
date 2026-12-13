/* Zama OS - batch 11 automations (rules, no keys, no network) */
auto('form-fields', 'Form field list', 'Form ka maksad do - kaunse field chahiye aur har ek ka rule, list ban jayegi.', v => {
  const t = String(v).toLowerCase(), L = [];
  const name = String(v).split('|')[0].trim().slice(0, 40) || 'form';
  const kind = /order|shop|kharid|dukaan/.test(t) ? 'order' : (/contact|sampark|message|sawal/.test(t) ? 'contact' : (/login|signin|account/.test(t) ? 'login' : 'general'));
  const base = { order: [['Naam', 'zaroori, 3 se 40 akshar'], ['Mobile', 'zaroori, 10 ank'], ['Pata', 'zaroori, 10 se 200 akshar'], ['Cheez aur ginti', 'zaroori, 1 se 99'], ['Note', 'marzi, 200 akshar tak']], contact: [['Naam', 'zaroori'], ['Email ya mobile', 'ek zaroori'], ['Message', 'zaroori, 10 se 500 akshar']], login: [['Email ya mobile', 'zaroori'], ['Password', 'zaroori, 8 se 64 akshar']], general: [['Naam', 'zaroori'], ['Sampark', 'marzi'], ['Message', 'zaroori']] }[kind];
  L.push('Form field list - ' + name + ' (' + kind + '):');
  base.forEach((f, i) => L.push('  ' + (i + 1) + '. ' + f[0] + '  ->  ' + f[1]));
  L.push('');
  L.push('Har form me: bhejne ke baad "mil gaya" ka saaf message, aur galti par line ke neeche laal text.');
  L.push('Yaad rakho: ye list rule se bani hai, AI se nahi.');
  return L.join('\n');
});

auto('nav-order', 'Nav order', 'Pages ki list do - menu ka order aur naam, sabse zaroori pehle.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const L = ['Nav order:'];
  if (!items.length) { L.push('  Pages likho, ek line me ek. Misal: Home, Books, About, Contact'); return L.join('\n'); }
  const rank = p => { const s = p.toLowerCase(); if (/home|ghar|main/.test(s)) return 0; if (/shop|book|store|list|product/.test(s)) return 1; if (/about|bare|hamare/.test(s)) return 3; if (/contact|sampark|sampark/.test(s)) return 4; return 2; };
  const sorted = items.slice().sort((a, b) => rank(a) - rank(b));
  sorted.forEach((p, i) => L.push('  ' + (i + 1) + '. ' + p + (rank(p) === 0 ? '  (ghar - sabse pehle)' : rank(p) >= 3 ? '  (aakhir me)' : '')));
  L.push('');
  L.push('  Mobile par 5 se zyada item na rakho; baaki "More" ke andar.');
  L.push('Yaad rakho: ye tarteeb rule se hai; aapke kaam ka pehla page hi pehle rakho.');
  return L.join('\n');
});

auto('colour-palette', 'Colour palette', 'Brand ka naam aur mood do - 5 colour code aur text ke liye contrast jodi mil jayegi.', v => {
  const t = String(v).toLowerCase(), L = [];
  const mood = /night|raat|dark|game/.test(t) ? 'dark' : (/warm|garm|dukaan|shop|food/.test(t) ? 'warm' : (/library|kitab|ilm|study/.test(t) ? 'calm' : 'clean'));
  const sets = {
    dark: ['#0E1116', '#151A21', '#E8EDF2', '#3EA6FF', '#FFB020'],
    warm: ['#1B1310', '#241A15', '#FFF4E6', '#E8743B', '#2E7D6F'],
    calm: ['#F7F5EF', '#FFFFFF', '#1E2A32', '#1F6F5C', '#B4762A'],
    clean: ['#FFFFFF', '#F2F4F7', '#111827', '#2563EB', '#059669']
  }[mood];
  L.push('Palette - ' + (String(v).split('|')[0].trim().slice(0, 30) || 'brand') + ' (' + mood + '):');
  ['page background', 'card', 'text', 'primary (button/link)', 'accent (highlight)'].forEach((k, i) => L.push('  ' + k + ': ' + sets[i]));
  L.push('');
  L.push('  Text background par: ' + sets[2] + ' par ' + sets[0] + ' - contrast 12:1 se zyada, padhne me aasan.');
  L.push('  Button: ' + sets[3] + ' par safed text - chhote button par bhi saaf.');
  L.push('');
  L.push('Yaad rakho: ye tayyar palette rule se chuni hai; apna logo ka rang ho to wahi primary rakho.');
  return L.join('\n');
});

auto('font-pairing', 'Font pairing', 'Mood do - heading aur body ke liye font aur size, plus mobile par kya rakhein.', v => {
  const t = String(v).toLowerCase(), L = [];
  const kind = /urdu|arabic|islam|kitab/.test(t) ? 'urdu' : (/game|tech|code/.test(t) ? 'tech' : 'clean');
  const sets = {
    urdu: [['Noto Nastaliq Urdu', 'headings, Urdu text'], ['Noto Sans', 'body aur numbers'], ['18px body / 1.9 line-height', 'Urdu ke liye jagah chahiye']],
    tech: [['Inter', 'headings aur body'], ['JetBrains Mono', 'code aur numbers'], ['16px body / 1.6 line-height', 'mobile par aaram']],
    clean: [['System UI (phone ka apna font)', 'sabse tez, kuch download nahi'], ['Inter (optional)', 'agar doosra font chahiye'], ['16px body / 1.6 line-height', 'mobile par aaram']]
  }[kind];
  L.push('Font pairing (' + kind + '):');
  sets.forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s[0] + '  ->  ' + s[1]));
  L.push('');
  L.push('  Mobile par: heading 22-28px, body 16px, ek hi font family kaafi hai.');
  L.push('Yaad rakho: 3 GB phone par har extra font download bhaari padta hai; system font sabse tez hai.');
  return L.join('\n');
});
