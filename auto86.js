/* Zama OS - batch 86: new unique rows #781-#790 (padhai ke notes aur revision) */
auto('note-format', 'Notes ka format', 'Ek chapter ke notes kaise likhein.', v => {
  const L = ['Notes ka format:'];
  let chapter = '', pages = 0, subject = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(chapter|adhyay|topic)\s*\|?\s*(.+)$/i); if (m) { chapter = m[2].trim(); return; }
    m = t.match(/^(page|kitab)\s*\|?\s*(\d+)/i); if (m) { pages = Number(m[2]); return; }
    m = t.match(/^(subject|vishay)\s*\|?\s*(.+)$/i); if (m) { subject = m[2].trim(); return; }
  });
  L.push('  ' + (subject ? subject + ' - ' : '') + (chapter || 'chapter') + (pages ? ' | kitab ke ' + pages + ' page' : ''));
  L.push('');
  L.push('  Notes ka dhancha (ek page par):');
  L.push('  1. Upar: chapter ka naam aur tarikh.');
  L.push('  2. Beech me: sirf 5-7 points - poore vakya nahi.');
  L.push('  3. Har point ke saath ek misal ya formula.');
  L.push('  4. Neeche: 3 sawal jo exam me aa sakte hain.');
  L.push('  5. Sabse neeche: "mujhe yeh nahi samjha" - ek line.');
  if (pages) L.push('');
  if (pages) L.push('  ' + pages + ' page ke notes: ' + Math.max(1, Math.round(pages / 5)) + ' page se zyada nahi. Zyada likhne se padhne ka waqt badhta hai, yaad kam hota hai.');
  L.push('');
  L.push('  Niyam: apne shabdon me likho - kitab ki line copy karne se yaad nahi hota.');
  L.push('  Ek page ke notes 10 minute me ban jane chahiye. Zyada lag raha ho to tum poora likh rahe ho, notes nahi bana rahe.');
  return L.join('\n');
});

auto('revision-cards', 'Revision card', 'Chhote card par kya likhein.', v => {
  const L = ['Revision card:'];
  let points = 0, subject = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(point|points|kitne)\s*\|?\s*(\d+)/i); if (m) { points = Number(m[2]); return; }
    m = t.match(/^(subject|vishay|chapter)\s*\|?\s*(.+)$/i); if (m) { subject = m[2].trim(); return; }
  });
  if (!points) { L.push('  "point | 30" (kitne point yaad karne hain), "subject | science" lines do.'); return L.join('\n'); }
  const cards = Math.ceil(points / 5);
  L.push('  ' + points + ' point' + (subject ? ' | ' + subject : ''));
  L.push('  Card: ' + cards + ' (ek card par 5 point tak)');
  L.push('  Card ka size: aadha kaagaz (A6) - jeb me aa jaye.');
  L.push('');
  L.push('  Ek card par:');
  L.push('  - Aage: sawal ya keyword (sirf 3-4 shabd)');
  L.push('  - Peeche: jawab 2-3 line me');
  L.push('  - Kone par: chapter ka number');
  L.push('');
  L.push('  Dohrane ka tareeka: card dekho, jawab bolo, phir palto. Jo galat ho, wo card alag dher me.');
  L.push('  ' + cards + ' card roz 10 minute me ek baar ho jate hain - 3 din me sab dohraoge.');
  L.push('  Card par poora paragraph mat likho - dekh ke padhna, yaad karna nahi.');
  return L.join('\n');
});

auto('question-bank', 'Sawal ka bank', 'Chapter se apne sawal banao.', v => {
  const L = ['Sawal ka bank:'];
  let chapter = '', kind = 'mix', count = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(chapter|adhyay|topic)\s*\|?\s*(.+)$/i); if (m) { chapter = m[2].trim(); return; }
    m = t.match(/^(kism|type)\s*\|?\s*(short|long|mcq|mix|numerical)/i); if (m) { kind = m[2].toLowerCase(); return; }
    m = t.match(/^(kitne|count|sawal)\s*\|?\s*(\d+)/i); if (m) { count = Number(m[2]); return; }
  });
  L.push('  Chapter: ' + (chapter || '________') + ' | kism: ' + kind + (count ? ' | ' + count + ' sawal' : ''));
  L.push('');
  L.push('  Sawal banane ka tareeka (har chapter se):');
  L.push('  1. Definition wale 3 sawal ("kya hai").');
  L.push('  2. Karan wale 3 ("kyun hota hai").');
  L.push('  3. Farq wale 2 ("A aur B me farq").');
  L.push('  4. Misal wale 2 ("ek udaharan do").');
  L.push('  5. Formula/numerical 2 (jo lagu ho).');
  L.push('');
  L.push('  ' + (count ? count + ' sawal' : '10 sawal') + ' ka bank ban gaya. Har sawal ke saath 3 line ka jawab likho - poora nahi.');
  L.push('');
  L.push('  Purane exam paper dekho aur wahan se bhi sawal jodo - wahi sawal baar-baar aate hain.');
  L.push('  Jo sawal khud bana sakte ho, wo exam me aa jaye to rukoge nahi.');
  return L.join('\n');
});

auto('notes-index', 'Notes ka index', 'Kaunse chapter ke notes kahan hain.', v => {
  const L = ['Notes ka index:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    rows.push({ subject: p[0], chapter: p[1], done: /haan|yes|ho gaya|complete/i.test(p[2] || '') });
  });
  if (!rows.length) { L.push('  "subject | chapter | notes ban gaye (haan/nahi)" jaisi lines do.'); return L.join('\n'); }
  const subs = {};
  rows.forEach(r => { (subs[r.subject] = subs[r.subject] || []).push(r); });
  L.push('  Kul chapter: ' + rows.length);
  Object.keys(subs).forEach(s => {
    const list = subs[s];
    const done = list.filter(x => x.done).length;
    L.push('  ' + s + ': ' + done + '/' + list.length + ' notes ban gaye');
    list.filter(x => !x.done).forEach(x => L.push('    baaki: ' + x.chapter));
  });
  L.push('');
  const left = rows.filter(r => !r.done);
  if (left.length) L.push('  ' + left.length + ' chapter ke notes baaki - is hafte 2-3 karo, poora ek saath nahi.');
  else L.push('  Sab notes ban gaye - ab revision ka waqt.');
  L.push('');
  L.push('  Index ek kaagaz par rakho (ya notebook ke pehle page par). Dhoondhne me waqt nahi jayega.');
  return L.join('\n');
});

auto('revision-plan', 'Revision ka plan', 'Kya kab dohrana hai.', v => {
  const L = ['Revision ka plan:'];
  let chapters = 0, days = 0, perDay = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(chapter|chapters|kitne)\s*\|?\s*(\d+)/i); if (m) { chapters = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = t.match(/^(minute|roz|samay)\s*\|?\s*(\d+)/i); if (m) { perDay = Number(m[2]); return; }
  });
  if (!chapters || !days) { L.push('  "chapter | 20", "din | 15", "minute | 60" lines do.'); return L.join('\n'); }
  const perDayCh = Math.ceil(chapters / Math.max(1, days - 2));
  L.push('  ' + chapters + ' chapter, ' + days + ' din' + (perDay ? ', roz ' + perDay + ' minute' : ''));
  L.push('  Roz: ' + perDayCh + ' chapter (aakhri 2 din poora dohrao)');
  if (perDay) L.push('  Ek chapter ko: ' + Math.round(perDay / perDayCh) + ' minute');
  L.push('');
  L.push('  Tarteek (3 baar dohrao):');
  L.push('  1. Pehli baar: notes padho (samajhne ke liye).');
  L.push('  2. Doosri baar: sawal banao aur khud jawab do.');
  L.push('  3. Teesri baar: sirf jo galat hua, wahi dohrao.');
  L.push('');
  L.push('  Har din pehle 10 minute kal ka dohrao - bhoolne se pehle. Yeh sabse asar wala kaam hai.');
  L.push('  Revision me naya chapter mat padho - sirf jo padha hai use pakka karo.');
  return L.join('\n');
});

auto('mistake-notebook', 'Galti ki copy', 'Galtiyon ki copy kaise banayein.', v => {
  const L = ['Galti ki copy:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    rows.push({ subject: p[0], why: p[1].toLowerCase() });
  });
  if (!rows.length) { L.push('  "subject | galti ka karan" jaisi lines do. Jaise: "maths | jaldi me jod galat"'); L.push('  Karan: samajh nahi aaya, jaldi, formula bhool, sawal galat padha, calculation.'); return L.join('\n'); }
  const count = {};
  rows.forEach(r => { count[r.why] = (count[r.why] || 0) + 1; });
  const order = Object.keys(count).sort((a, b) => count[b] - count[a]);
  L.push('  Kul galti: ' + rows.length);
  order.forEach(k => L.push('  ' + k + ': ' + count[k]));
  L.push('');
  L.push('  Sabse bada karan: ' + order[0] + '. Isi par 3 din kaam karo.');
  L.push('');
  L.push('  Copy ka format (har galti ke liye 4 khane):');
  L.push('  1. Sawal (chhota)');
  L.push('  2. Maine kya kiya (galti)');
  L.push('  3. Sahi kya tha');
  L.push('  4. Yaad rakhne ki line');
  L.push('');
  if (/jaldi/.test(order[0])) L.push('  Jaldi ki galti: test me 2 minute extra le lo, aur jod dobara karo. Speed baad me aati hai.');
  if (/samajh/.test(order[0])) L.push('  Samajh ki galti: wahi chapter teacher se dobara poocho, chhupao mat.');
  if (/formula/.test(order[0])) L.push('  Formula bhoolne ki galti: ek kaagaz par sab formula likh ke deewar par chipka do.');
  L.push('');
  L.push('  Exam se pehle sirf galti ki copy padho - yahi sabse zyada ank bachati hai.');
  return L.join('\n');
});

auto('flashcard-schedule', 'Card ka schedule', 'Kaunsa card kab dohrao.', v => {
  const L = ['Card ka schedule:'];
  let cards = 0, newPerDay = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(card|cards|kul)\s*\|?\s*(\d+)/i); if (m) { cards = Number(m[2]); return; }
    m = t.match(/^(naye|new|roz)\s*\|?\s*(\d+)/i); if (m) { newPerDay = Number(m[2]); return; }
  });
  if (!cards) { L.push('  "card | 100", "naye | 10" (roz kitne naye) lines do.'); return L.join('\n'); }
  const n = newPerDay || 10;
  L.push('  Kul card: ' + cards + ' | roz naye: ' + n);
  L.push('  Sab card pehli baar me: ' + Math.ceil(cards / n) + ' din');
  L.push('');
  L.push('  Dohrane ka schedule (har card 4 baar):');
  L.push('  - Usi din (shaam)');
  L.push('  - 2 din baad');
  L.push('  - 6 din baad');
  L.push('  - 15 din baad');
  L.push('');
  L.push('  Roz ka load: ' + n + ' naye + ' + (n * 3) + ' purane = ' + (n * 4) + ' card. 15-20 minute.');
  L.push('');
  L.push('  Jo card 3 baar sahi ho gaya, use alag dher me daal do (mahine me ek baar dekho).');
  L.push('  Jo baar-baar galat ho, uska naya card banao - sawal chhota karo.');
  return L.join('\n');
});

auto('summary-write', 'Ek page ka summary', 'Chapter ko ek page me likho.', v => {
  const L = ['Ek page ka summary:'];
  let chapter = '', pages = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(chapter|topic|adhyay)\s*\|?\s*(.+)$/i); if (m) { chapter = m[2].trim(); return; }
    m = t.match(/^(page|kitab)\s*\|?\s*(\d+)/i); if (m) { pages = Number(m[2]); return; }
  });
  L.push('  Chapter: ' + (chapter || '________') + (pages ? ' | ' + pages + ' page' : ''));
  L.push('');
  L.push('  Ek page ke 5 hisse:');
  L.push('  1. 3 line me: chapter kis baare me hai.');
  L.push('  2. 5-7 mukhya baatein (bullet, ek line each).');
  L.push('  3. Formula/diagram (jo bhi lagu ho) - ek jagah.');
  L.push('  4. 3 sawal jo exam me aa sakte hain.');
  L.push('  5. 1 line: yeh chapter kis se juda hai (pichhla chapter ya agla).');
  L.push('');
  if (pages) L.push('  ' + pages + ' page ko ek page me - isi me asli kaam hai. Jo nahi aa raha, wo samjha nahi gaya.');
  L.push('  Summary likhne ke baad kitab band karke dekho: kya yaad hai? Jo bhool gaya wahi kamzor hissa hai.');
  L.push('  Summary exam se pehle padhne ke liye hai - poori kitab dobara padhne ka waqt nahi hota.');
  return L.join('\n');
});

auto('subject-time-split', 'Subject ka batwara', 'Kamzor aur strong subject me waqt.', v => {
  const L = ['Subject ka batwara:'];
  const subs = [];
  let hours = 0;
  lines(v).forEach(l => {
    const m = l.match(/^(ghante|hours|roz)\s*\|?\s*(\d+)/i);
    if (m) { hours = Number(m[2]); return; }
    const p = l.split('|').map(x => x.trim());
    if (p.length >= 2 && /\d/.test(p[1])) { subs.push({ name: p[0], marks: Number(p[1].replace(/[^\d.]/g, '')) }); return; }
  });
  if (!subs.length || !hours) { L.push('  "maths | 45", "science | 70", "english | 55" (marks) aur "ghante | 4" lines do.'); return L.join('\n'); }
  const total = subs.reduce((a, s) => a + s.marks, 0);
  L.push('  Roz ' + hours + ' ghante | marks: ' + subs.map(s => s.name + ' ' + s.marks).join(', '));
  L.push('');
  L.push('  Waqt ka batwara (kam marks = zyada waqt):');
  let sumMin = 0;
  subs.forEach(s => {
    const weight = (total - s.marks) / Math.max(1, total * (subs.length - 1));
    s.min = Math.round(hours * 60 * weight);
    sumMin += s.min;
  });
  subs.forEach(s => L.push('  ' + s.name + ': ' + s.min + ' minute' + (s.marks < total / subs.length ? ' (kamzor)' : '')));
  if (sumMin !== hours * 60) {
    const diff = hours * 60 - sumMin;
    subs[subs.length - 1].min += diff;
    L.push('  (adjust: ' + subs[subs.length - 1].name + ' ko ' + diff + ' minute jode)');
  }
  L.push('');
  L.push('  Niyam: kamzor subject ka waqt sabse pehle rakho - jab dimaag taaza hota hai.');
  L.push('  Har subject roz thoda, hafte me ek subject poora nahi - bhoolne ka pattern aisa hi hota hai.');
  L.push('  Mahine me ek baar marks dekho aur batwara badlo.');
  return L.join('\n');
});

auto('exam-answer-plan', 'Exam me jawab ka plan', 'Paper me kaunsa sawal pehle karein.', v => {
  const L = ['Exam me jawab ka plan:'];
  let total = 0, minutes = 0, easy = 0, hard = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(ank|marks|total)\s*\|?\s*(\d+)/i); if (m) { total = Number(m[2]); return; }
    m = t.match(/^(minute|samay|time)\s*\|?\s*(\d+)/i); if (m) { minutes = Number(m[2]); return; }
    m = t.match(/^(aasan|easy)\s*\|?\s*(\d+)/i); if (m) { easy = Number(m[2]); return; }
    m = t.match(/^(mushkil|hard)\s*\|?\s*(\d+)/i); if (m) { hard = Number(m[2]); return; }
  });
  if (!total || !minutes) { L.push('  "ank | 80", "minute | 180", "aasan | 30", "mushkil | 20" lines do.'); return L.join('\n'); }
  const perMark = minutes / total;
  L.push('  Paper: ' + total + ' ank, ' + minutes + ' minute');
  L.push('  1 ank ka waqt: ' + (Math.round(perMark * 10) / 10) + ' minute');
  L.push('  5 ank ka jawab: ' + Math.round(perMark * 5) + ' minute');
  if (easy) L.push('  ' + easy + ' ank ke aasan sawal: ' + Math.round(perMark * easy) + ' minute');
  if (hard) L.push('  ' + hard + ' ank ke mushkil sawal: ' + Math.round(perMark * hard) + ' minute');
  L.push('');
  L.push('  Tarteek:');
  L.push('  1. Pehle 5 minute: poora paper padho, sawal ke aage A/M/L likho.');
  L.push('  2. Pehle aasan sawal - atkne se bachao, ank pakke karo.');
  L.push('  3. Ek sawal par time se zyada mat do - aage ke sawal chhoot jate hain.');
  L.push('  4. Aakhir ke 10 minute: jo chhoot gaya wo likho, aur jod check karo.');
  L.push('');
  L.push('  Mushkil sawal ko chhodo aur baad me aao - dimaag thoda taaza ho jata hai.');
  L.push('  Answer sheet me jagah chhodo taaki baad me kuch jod sako.');
  return L.join('\n');
});
