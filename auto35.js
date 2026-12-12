/* Zama OS - batch 35: new unique rows #271-#280 */
auto('mcq-check', 'MCQ answer check', 'Sawal | aapka jawab | sahi jawab lines do - score aur galat list.', v => {
  const L = ['MCQ answer check:'], wrong = [];
  let n = 0, right = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    n++;
    if ((p[1] || '').toUpperCase() === (p[2] || '').toUpperCase()) right++;
    else wrong.push('  - ' + p[0].slice(0, 40) + ': aap ' + (p[1] || '?') + ', sahi ' + (p[2] || '?'));
  });
  if (!n) { L.push('  Format: Sawal 1 | B | C'); return L.join('\n'); }
  L.push('  Sahi: ' + right + ' / ' + n + ' (' + Math.round(right / n * 100) + '%)');
  if (wrong.length) { L.push('  Galat:'); wrong.slice(0, 12).forEach(w => L.push(w)); }
  else L.push('  Sab sahi - agla topic lo.');
  L.push('');
  L.push('Yaad rakho: A aur a ek maane gaye hain.');
  return L.join('\n');
});

auto('negative-marking', 'Negative marking score', 'Sahi | galat | total lines do - negative marking ke saath score.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.-]/g, ''))), L = ['Negative marking score:'];
  if (p.length < 2 || isNaN(p[0]) || isNaN(p[1])) { L.push('  Format: 40 | 10 | 60  (sahi | galat | total)'); return L.join('\n'); }
  const right = p[0], wrong = p[1], total = p[2] || (right + wrong);
  const plus = 1, minus = 0.25;
  const score = right * plus - wrong * minus;
  const max = total * plus;
  L.push('  Sahi: ' + right + ' | galat: ' + wrong + ' | chhode: ' + Math.max(0, total - right - wrong));
  L.push('  Score: ' + score.toFixed(2) + ' / ' + max + '  (+' + plus + ', -' + minus + ')');
  L.push('  Percent: ' + (max ? (score / max * 100).toFixed(1) : '0') + '%');
  const breakEven = Math.round(plus / minus);
  L.push('  ' + breakEven + ' galat = 1 sahi ke barabar - andaaza lagao, phir jawab do.');
  L.push('');
  L.push('Yaad rakho: marking scheme yahan 1 aur -0.25 hai; apne paper ka rule alag ho sakta hai.');
  return L.join('\n');
});

auto('time-per-question', 'Time per question', 'Sawal aur minute do (60 | 90) - har sawal par kitna waqt.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.]/g, ''))), L = ['Time per question:'];
  if (!p[0] || !p[1]) { L.push('  Format: 60 | 90  (sawal | minute)'); return L.join('\n'); }
  const q = p[0], mins = p[1], sec = mins * 60 / q;
  L.push('  Sawal: ' + q + ' | waqt: ' + mins + ' minute');
  L.push('  Har sawal: ' + sec.toFixed(1) + ' second');
  L.push('  Aasan sawal: ' + Math.round(sec * 0.6) + 's | mushkil: ' + Math.round(sec * 1.8) + 's');
  L.push('  Aakhri 10% waqt check karne ke liye rakho: ' + (mins * 0.1).toFixed(0) + ' minute');
  L.push('');
  L.push('Yaad rakho: ye barabar baantne ka hisaab hai; mushkil sawal zyada lete hain.');
  return L.join('\n');
});

auto('score-improve', 'Score improvement', 'Purana | naya score lines do - kitna sudhra aur target se door.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.-]/g, ''))), L = ['Score improvement:'];
  if (isNaN(p[0]) || isNaN(p[1])) { L.push('  Format: 45 | 58 | 80  (purana | naya | target)'); return L.join('\n'); }
  const [a, b, target] = p;
  L.push('  ' + a + ' -> ' + b + ' (' + (b - a >= 0 ? '+' : '') + (b - a) + ' marks)');
  if (a) L.push('  Sudhaar: ' + ((b - a) / a * 100).toFixed(1) + '%');
  if (target) L.push('  Target ' + target + ': ' + Math.max(0, target - b) + ' marks baaki');
  L.push('  ' + (b > a ? 'Behtar hua - wahi tarika jaari rakho.' : b === a ? 'Barabar raha - tarika badlo.' : 'Kam hua - wajah likho aur agle test me theek karo.'));
  L.push('');
  L.push('Yaad rakho: ek test se trend nahi banta; 3 test dekh kar faisla karo.');
  return L.join('\n');
});

auto('revision-countdown', 'Revision countdown', 'Topic | din lines do - har topic ko kitne din milenge.', v => {
  const L = ['Revision countdown:'], rows = [];
  let days = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0]) return;
    if (d) days = Math.max(days, d);
    else rows.push({ t: p[0], w: 0 });
  });
  const topics = lines(v).map(l => l.split('|')[0].trim()).filter(Boolean);
  if (!topics.length) { L.push('  Format: Trigonometry | 10  (topic | kul din)'); return L.join('\n'); }
  if (!days) { L.push('  Ek line me kul din bhi do, jaise: Trigonometry | 10'); return L.join('\n'); }
  const per = days / topics.length;
  L.push('  Topic: ' + topics.length + ' | din: ' + days);
  topics.forEach((t, i) => L.push('  ' + (i + 1) + '. ' + t + ': ' + per.toFixed(1) + ' din'));
  L.push('');
  L.push('  Har topic ke liye ~' + Math.round(per * 60) + ' minute - ek baithak me ek topic.');
  L.push('Yaad rakho: aakhri 2 din sirf dohrane ke liye rakho.');
  return L.join('\n');
});

auto('question-coverage', 'Question coverage', 'Chapter | kitne sawal lines do - kis chapter par kaam baaki hai.', v => {
  const L = ['Question coverage:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ c: p[0], n });
  });
  if (!rows.length) { L.push('  Format: Trigonometry | 12'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.n, 0);
  rows.sort((a, b) => a.n - b.n);
  L.push('  Chapters: ' + rows.length + ' | total sawal: ' + total);
  rows.forEach(r => L.push('  - ' + r.c + ': ' + r.n + ' (' + Math.round(r.n / total * 100) + '%)' + (r.n < total / rows.length * 0.5 ? '  KAM - yahan sawal banao' : '')));
  L.push('');
  L.push('Yaad rakho: har chapter me barabar sawal hone chahiye, warna ek topic chhoot jayega.');
  return L.join('\n');
});

auto('difficulty-mix', 'Difficulty mix', 'Sawal | easy/medium/hard lines do - mix theek hai ya nahi.', v => {
  const L = ['Difficulty mix:'], map = { easy: 0, medium: 0, hard: 0 }, other = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim().toLowerCase());
    const k = (p[1] || '');
    if (map[k] !== undefined) map[k]++;
    else if (p[0]) other.push(p[0]);
  });
  const total = map.easy + map.medium + map.hard;
  if (!total) { L.push('  Format: Sawal 1 | easy'); return L.join('\n'); }
  L.push('  Total: ' + total);
  Object.entries(map).forEach(([k, n]) => L.push('  ' + k + ': ' + n + ' (' + Math.round(n / total * 100) + '%)'));
  const ok = map.easy / total >= 0.3 && map.easy / total <= 0.5 && map.hard / total <= 0.3;
  L.push('  ' + (ok ? 'Mix theek hai (30-50% aasan, 30% tak mushkil).' : 'Mix bigad gaya - aasan aur mushkil ka hissa theek karo.'));
  if (other.length) L.push('  Pehchaan nahi aaye: ' + other.slice(0, 6).join(', '));
  return L.join('\n');
});

auto('study-log', 'Study log summary', 'Subject | minute lines do - har subject ka waqt aur hissa.', v => {
  const L = ['Study log summary:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const m = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(m)) return;
    map[p[0]] = (map[p[0]] || 0) + m;
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: Maths | 45'); return L.join('\n'); }
  const total = keys.reduce((a, k) => a + map[k], 0);
  keys.sort((a, b) => map[b] - map[a]).forEach(k => L.push('  ' + k + ': ' + map[k] + ' minute (' + Math.round(map[k] / total * 100) + '%)'));
  L.push('');
  L.push('  Total: ' + total + ' minute (' + (total / 60).toFixed(1) + ' ghante)');
  L.push('  Sabse kam: ' + keys[keys.length - 1] + ' - agle hafte usko thoda zyada do.');
  return L.join('\n');
});

auto('flashcards', 'Flashcards', 'Sawal | jawab lines do - dohrane ke liye card format me.', v => {
  const L = ['Flashcards:'], cards = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    cards.push({ q: p[0], a: p[1] || '' });
  });
  if (!cards.length) { L.push('  Format: Sawal | Jawab'); return L.join('\n'); }
  L.push('  Cards: ' + cards.length);
  cards.forEach((c, i) => L.push('  [' + (i + 1) + '] ' + c.q + '  =>  ' + (c.a || '(jawab khaali)')));
  const empty = cards.filter(c => !c.a).length;
  if (empty) L.push('  ' + empty + ' card me jawab khaali hai - bharo.');
  L.push('');
  L.push('Yaad rakho: card par chhota jawab rakho, poora paragraph nahi.');
  return L.join('\n');
});

auto('answer-length', 'Answer length check', 'Sawal | jawab lines do - jawab bahut chhota ya bahut lamba hai to milega.', v => {
  const L = ['Answer length check:'], bad = [];
  let n = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    n++;
    const len = (p[1] || '').length;
    if (len < 15) bad.push('  - ' + p[0].slice(0, 35) + ': jawab ' + len + ' akshar - bahut chhota');
    else if (len > 400) bad.push('  - ' + p[0].slice(0, 35) + ': jawab ' + len + ' akshar - bahut lamba');
  });
  if (!n) { L.push('  Format: Sawal | Jawab'); return L.join('\n'); }
  L.push('  Answers: ' + n + ' | theek karna hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length) L.push('  Sab jawab theek lambai ke hain.');
  L.push('');
  L.push('Yaad rakho: 2-4 line ka jawab exam ke liye theek rehta hai.');
  return L.join('\n');
});
