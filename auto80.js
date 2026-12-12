/* Zama OS - batch 80: new unique rows #721-#730 (tuition aur coaching ka hisaab) */
auto('tuition-monthly-report', 'Mahine ki report', 'Bachche ke ghar walon ko mahine ka report.', v => {
  const L = ['Mahine ki report:'];
  let name = '', month = '', present = 0, total = 0, marks = [], fee = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(naam|student)\s*\|?\s*(.+)$/i); if (m) { name = m[2].trim(); return; }
    m = t.match(/^(mahina|month)\s*\|?\s*(.+)$/i); if (m) { month = m[2].trim(); return; }
    m = t.match(/^(hazir|present|aaya)\s*\|?\s*(\d+)/i); if (m) { present = Number(m[2]); return; }
    m = t.match(/^(kul|total|din)\s*\|?\s*(\d+)/i); if (m) { total = Number(m[2]); return; }
    m = t.match(/^(test|marks)\s*\|?\s*(.+)$/i);
    if (m) { m[2].split(/[,\s]+/).forEach(x => { const n = Number(x.replace(/[^\d.]/g, '')); if (!isNaN(n) && x.trim()) marks.push(n); }); return; }
    m = t.match(/^(fees|fee)\s*\|?\s*(.+)$/i); if (m) { fee = m[2].trim(); return; }
  });
  if (!name && !present) { L.push('  "naam | Salim", "mahina | December", "hazir | 22", "kul | 26", "test | 45, 52", "fees | bhar di" lines do.'); return L.join('\n'); }
  L.push('  ' + (name || 'Student') + ' - ' + (month || 'is mahine'));
  L.push('');
  if (total) L.push('  Haziri: ' + present + '/' + total + ' din (' + Math.round(present / total * 100) + '%)');
  else if (present) L.push('  Haziri: ' + present + ' din');
  if (marks.length) {
    const avg = marks.reduce((a, b) => a + b, 0) / marks.length;
    L.push('  Test: ' + marks.join(', ') + ' | ausat: ' + (Math.round(avg * 10) / 10));
    if (marks.length > 1) L.push('  Sudhar: ' + (marks[marks.length - 1] - marks[0] >= 0 ? '+' : '') + (marks[marks.length - 1] - marks[0]) + ' ank');
  }
  if (fee) L.push('  Fees: ' + fee);
  L.push('');
  L.push('  Ghar walon ko bhejne ke liye:');
  L.push('  "Assalamu alaikum, ' + (name || 'aapke bachche') + ' ki ' + (month || 'is mahine') + ' ki report: ' +
    (total ? present + '/' + total + ' din hazir' : present + ' din hazir') +
    (marks.length ? ', test me ausat ' + (Math.round(marks.reduce((a, b) => a + b, 0) / marks.length * 10) / 10) + ' ank' : '') +
    '. ' + (fee ? 'Fees: ' + fee + '.' : '') + ' Koi baat karni ho to bula lijiye."');
  L.push('');
  L.push('  Har mahine ek hi tarikh ko bhejo - bharosa banta hai, aur fees ka jhagda kam hota hai.');
  return L.join('\n');
});

auto('batch-timing-plan', 'Batch ka time', 'Kitne bachche aur kitne ghante - slot banao.', v => {
  const L = ['Batch ka time:'];
  let students = 0, hours = 0, perBatch = 8, days = 6;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(bachche|students|ginti)\s*\|?\s*(\d+)/i); if (m) { students = Number(m[2]); return; }
    m = t.match(/^(ghante|hours|time)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { hours = Number(m[2]); return; }
    m = t.match(/^(batch|ek batch)\s*\|?\s*(\d+)/i); if (m) { perBatch = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  if (!students || !hours) { L.push('  "bachche | 24", "ghante | 3", "batch | 8", "din | 6" lines do.'); return L.join('\n'); }
  const batches = Math.ceil(students / perBatch);
  const perBatchHours = hours / batches;
  L.push('  ' + students + ' bachche | roz ' + hours + ' ghante | ek batch me ' + perBatch + ' tak');
  L.push('  Batch: ' + batches + ' | har batch: ' + (Math.round(perBatchHours * 60)) + ' minute');
  L.push('  Hafta: ' + days + ' din x ' + hours + ' ghante = ' + (days * hours) + ' ghante padhai');
  L.push('');
  if (perBatchHours < 1) L.push('  Har batch 1 ghante se kam hai - itne me padhana mushkil. Batch bada karo ya ghante badhao.');
  L.push('  Tarteek: chhote bachche pehle (shaam 4-6), bade baad me. Ek batch khatam, 10 minute break.');
  L.push('  Roz ka time fix rakho - bachche apne aap aa jate hain, yaad dilana nahi padta.');
  L.push('  Ek batch me 10 se zyada bachche mat rakho - kisi par dhyan nahi jata.');
  return L.join('\n');
});

auto('per-hour-rate', 'Ghante ka rate', 'Fees se per-hour aur per-student hisaab.', v => {
  const L = ['Ghante ka rate:'];
  let fee = 0, hours = 0, students = 0, travel = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(fees|fee|mahina)\s*\|?\s*(\d+)/i); if (m) { fee = Number(m[2]); return; }
    m = t.match(/^(ghante|hours)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { hours = Number(m[2]); return; }
    m = t.match(/^(bachche|students)\s*\|?\s*(\d+)/i); if (m) { students = Number(m[2]); return; }
    m = t.match(/^(aana-jaana|travel|safar)\s*\|?\s*(\d+)/i); if (m) { travel = Number(m[2]); return; }
  });
  if (!fee || !hours) { L.push('  "fees | 12000", "ghante | 60", "bachche | 20", "aana-jaana | 800" lines do.'); return L.join('\n'); }
  const gross = fee;
  const net = fee - travel;
  L.push('  Fees: ' + fee + ' | ghante mahine: ' + hours + ' | bachche: ' + students + (travel ? ' | aane-jaane ka kharcha: ' + travel : ''));
  L.push('  Ghante ka: ' + (Math.round(gross / hours)) + ' rupaye' + (travel ? ' | kharcha hata ke: ' + (Math.round(net / hours)) + ' rupaye' : ''));
  if (students) L.push('  Ek bachche se: ' + Math.round(fee / students) + ' rupaye mahina');
  L.push('');
  L.push('  ' + (net / hours < 100 ? 'Ghante ka rate kam hai - fees badhao ya batch bada karo.' : 'Rate theek hai.'));
  L.push('  Ghante me taiyari ka waqt bhi jodo - padhane se pehle 15 minute lagta hai.');
  L.push('  Khaali batch ka ghanta bhi ginti me aata hai - 5 bachche aaye to bhi wahi waqt gaya.');
  return L.join('\n');
});

auto('test-schedule', 'Test ka schedule', 'Chapters aur din se test ka plan.', v => {
  const L = ['Test ka schedule:'];
  const chapters = [];
  let days = 0, gap = 7;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const m = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (m) { days = Number(m[2]); return; }
    const g = t.match(/^(gap|har)\s*\|?\s*(\d+)/i);
    if (g) { gap = Number(g[2]); return; }
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 2) chapters.push(p[1] || p[0]); else if (t.length > 2) chapters.push(t);
  });
  if (!chapters.length) { L.push('  Chapters likho: "1 | Akshar", "2 | Shabd" ... aur "din | 30"'); return L.join('\n'); }
  L.push('  Chapters: ' + chapters.length + ' | din: ' + (days || 'khali') + ' | test ke beech: ' + gap + ' din');
  L.push('');
  const perTest = Math.max(1, Math.ceil(chapters.length / Math.max(1, Math.round((days || chapters.length * gap) / gap))));
  let idx = 0, n = 1;
  while (idx < chapters.length) {
    const part = chapters.slice(idx, idx + perTest);
    L.push('  Test ' + n + ' (din ' + ((n - 1) * gap + gap) + '): ' + part.join(', '));
    idx += perTest; n++;
  }
  L.push('');
  L.push('  Test ke baad 2 din me copy check karke bachche ko dikhao - warna test ka matlab nahi.');
  L.push('  Jo chapter test me galat hua, usko agle test me dobara daalo (revision).');
  return L.join('\n');
});

auto('parent-message', 'Ghar walon ko message', 'Fees ya progress ke liye chhota message.', v => {
  const L = ['Ghar walon ko message:'];
  let name = '', kind = 'progress', amount = '', day = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(naam|student)\s*\|?\s*(.+)$/i); if (m) { name = m[2].trim(); return; }
    m = t.match(/^(baat|kism|type)\s*\|?\s*(fees|progress|haziri|test|progress|attendance)/i); if (m) { kind = m[2].toLowerCase(); return; }
    m = t.match(/^(rakam|amount|fees)\s*\|?\s*(.+)$/i); if (m) { amount = m[2].trim(); return; }
    m = t.match(/^(din|tarikh)\s*\|?\s*(.+)$/i); if (m) { day = m[2].trim(); return; }
  });
  L.push('  Student: ' + (name || '________') + ' | baat: ' + kind);
  L.push('');
  if (/fees/.test(kind)) {
    L.push('  "Assalamu alaikum, ' + (name || 'aapke bachche') + ' ki fees' + (amount ? ' ' + amount + ' rupaye' : '') + ' baaki hai' + (day ? ' (' + day + ' se)' : '') + '. Jab aasani ho tab de dijiye, ya bata dijiye kab tak ho payega. Shukriya."');
  } else if (/haziri|attendance/.test(kind)) {
    L.push('  "Assalamu alaikum, ' + (name || 'aapke bachche') + ' kuch din se class me nahi aaye. Tabiyat to theek hai? Aage ka syllabus chhoot raha hai, isliye bata raha hoon."');
  } else if (/test/.test(kind)) {
    L.push('  "Assalamu alaikum, ' + (name || 'aapke bachche') + ' ka test hua' + (amount ? ' - ' + amount : '') + '. Kaam theek chal raha hai, ghar par thoda abhyas karwa dijiye."');
  } else {
    L.push('  "Assalamu alaikum, ' + (name || 'aapke bachche') + ' ki padhai theek chal rahi hai' + (amount ? '. ' + amount : '') + '. Aap kabhi aa ke baat kar lijiye."');
  }
  L.push('');
  L.push('  Chhota message bhejo - 3 line. Fees ki baat me izzat rakho, "jaldi do" nahi likho.');
  L.push('  Fees ki baat hamesha mahine ki shuruat me, aakhri din nahi.');
  return L.join('\n');
});

auto('doubt-log', 'Shanka ka hisaab', 'Bachche kahan atakte hain - topic ki ginti.', v => {
  const L = ['Shanka ka hisaab:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    rows.push([p[0], (p[1] || '').toLowerCase()]);
  });
  if (!rows.length) { L.push('  "kya poocha | topic" jaisi lines do. Jaise: "sawal 4 nahi aaya | bhinn"'); return L.join('\n'); }
  const count = {};
  rows.forEach(r => { count[r[1]] = (count[r[1]] || 0) + 1; });
  const order = Object.keys(count).sort((a, b) => count[b] - count[a]);
  L.push('  Kul shanka: ' + rows.length + ' | topic: ' + order.length);
  order.forEach(k => L.push('  ' + k + ': ' + count[k]));
  L.push('');
  L.push('  Sabse zyada atke: ' + order[0] + ' (' + count[order[0]] + ' baar)');
  L.push('  Agle class me isi topic ko dobara padhao, naya chapter aage badhane se pehle.');
  L.push('');
  L.push('  Har shanka ka jawab dene ke baad bachche se wahi sawal dobara poocho - samajh aaya ya rat gaya, pata chal jayega.');
  return L.join('\n');
});

auto('student-progress-note', 'Sudhar ka hisaab', 'Test ke ank se sudhar ka rukh.', v => {
  const L = ['Sudhar ka hisaab:'];
  const marks = [];
  let name = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(naam|student)\s*\|?\s*(.+)$/i); if (m) { name = m[2].trim(); return; }
    const p = t.split('|').map(x => x.trim());
    const val = p.length >= 2 ? p[1] : t;
    const n = Number(String(val).replace(/[^\d.]/g, ''));
    if (!isNaN(n) && String(val).match(/\d/)) marks.push({ label: p.length >= 2 ? p[0] : '', n: n });
  });
  if (marks.length < 2) { L.push('  Test ke ank likho: "test 1 | 40", "test 2 | 52" (kam se kam 2)'); return L.join('\n'); }
  L.push('  ' + (name || 'Student') + ' ke ank:');
  marks.forEach(m => L.push('  ' + (m.label || 'test') + ': ' + m.n));
  const first = marks[0].n, last = marks[marks.length - 1].n;
  const avg = marks.reduce((a, x) => a + x.n, 0) / marks.length;
  L.push('');
  L.push('  Ausat: ' + (Math.round(avg * 10) / 10) + ' | pehle se ab: ' + (last - first >= 0 ? '+' : '') + (last - first));
  let up = 0, down = 0;
  for (let i = 1; i < marks.length; i++) { if (marks[i].n > marks[i - 1].n) up++; else if (marks[i].n < marks[i - 1].n) down++; }
  L.push('  ' + up + ' baar sudhar, ' + down + ' baar gira.');
  L.push('');
  if (last > first && up > down) L.push('  Sudhar ka rukh hai - isi tareeke se padhao.');
  else if (last < first) L.push('  Ank gir rahe hain - wahiyat topic dhoondo, shayad neev kamzor hai. Purana chapter dobara karo.');
  else L.push('  Ank ek jagah ruke hain - abhyas badhao ya padhane ka tareeka badlo.');
  L.push('  Ek test se kuch pata nahi chalta. 4-5 test ke baad hi rukh dikhta hai.');
  return L.join('\n');
});

auto('batch-capacity', 'Kamre me kitne bachche', 'Jagah dekh ke batch ka size.', v => {
  const L = ['Kamre me kitne bachche:'];
  let len = 0, wid = 0, perStudent = 8;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(lambai|length)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { len = Number(m[2]); return; }
    m = t.match(/^(chaudai|width)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { wid = Number(m[2]); return; }
    m = t.match(/^(per|ek|jagah)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { perStudent = Number(m[2]); return; }
  });
  if (!len || !wid) { L.push('  "lambai | 12", "chaudai | 10", "per | 8" lines do (feet me, per = ek bachche ko kitne sq ft).'); return L.join('\n'); }
  const area = len * wid;
  const capacity = Math.floor(area / perStudent);
  L.push('  Kamra: ' + len + ' x ' + wid + ' = ' + area + ' sq ft');
  L.push('  Ek bachche ko ' + perStudent + ' sq ft -> ' + capacity + ' bachche');
  L.push('  Padhane ki jagah (board/table) ke liye 20% hata do: ' + Math.floor(capacity * 0.8) + ' bachche');
  L.push('');
  L.push('  Bench aur table se yeh ghat jayega - naap lo. 3 feet ka rasta chhodna zaroori hai.');
  L.push('  Hawa aur roshni: kamre me khidki ho to behtar, warna 10 bachche bhi bhaari lagte hain.');
  L.push('  Bachche se zyada kamre me bhid mat karo - padhai ka mahaul bigadta hai.');
  return L.join('\n');
});

auto('teaching-plan-days', 'Syllabus ka batwara', 'Chapters aur din se roz ka kaam.', v => {
  const L = ['Syllabus ka batwara:'];
  let chapters = 0, days = 0, testDays = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(chapter|adhyay|chapters)\s*\|?\s*(\d+)/i); if (m) { chapters = Number(m[2]); return; }
    m = t.match(/^(din|days|class)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = t.match(/^(test|revision)\s*\|?\s*(\d+)/i); if (m) { testDays = Number(m[2]); return; }
  });
  if (!chapters || !days) { L.push('  "chapter | 12", "din | 40", "test | 4" lines do.'); return L.join('\n'); }
  const teachDays = days - testDays;
  const perChapter = Math.round(teachDays / chapters * 10) / 10;
  L.push('  Chapters: ' + chapters + ' | class ke din: ' + days + ' | test/revision: ' + testDays);
  L.push('  Padhane ke din: ' + teachDays);
  L.push('  Ek chapter ke liye: ' + perChapter + ' din');
  L.push('');
  let d = 1;
  for (let c = 1; c <= chapters; c++) {
    const from = d;
    const to = Math.min(teachDays, Math.round(c * teachDays / chapters));
    L.push('  Chapter ' + c + ': din ' + from + (to > from ? '-' + to : ''));
    d = to + 1;
    if (d > teachDays) break;
  }
  L.push('');
  L.push('  Aakhri ' + testDays + ' din revision aur test ke liye - unhe padhane me mat lagao.');
  L.push('  Beech me 2-3 din buffer rakho (bimari, barish, chhutti). Buffer nahi rakha to syllabus pichhe reh jayega.');
  return L.join('\n');
});

auto('tuition-cost-breakup', 'Tuition ka kharcha', 'Kamai aur kharcha - net kitna bachta hai.', v => {
  const L = ['Tuition ka kharcha:'];
  let income = 0, travel = 0, material = 0, room = 0, light = 0, other = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kamai|income|fees)\s*\|?\s*(\d+)/i); if (m) { income = Number(m[2]); return; }
    m = t.match(/^(aana-jaana|travel)\s*\|?\s*(\d+)/i); if (m) { travel = Number(m[2]); return; }
    m = t.match(/^(samagri|material|kitab)\s*\|?\s*(\d+)/i); if (m) { material = Number(m[2]); return; }
    m = t.match(/^(kamra|room|kiraya)\s*\|?\s*(\d+)/i); if (m) { room = Number(m[2]); return; }
    m = t.match(/^(bijli|light)\s*\|?\s*(\d+)/i); if (m) { light = Number(m[2]); return; }
    m = t.match(/^(doosra|other)\s*\|?\s*(\d+)/i); if (m) { other = Number(m[2]); return; }
  });
  if (!income) { L.push('  "kamai | 12000", "aana-jaana | 800", "samagri | 500", "kamra | 2000", "bijli | 400" lines do.'); return L.join('\n'); }
  const cost = travel + material + room + light + other;
  L.push('  Kamai: ' + income);
  L.push('  Kharcha:');
  if (travel) L.push('  - aana-jaana: ' + travel);
  if (material) L.push('  - samagri/kitab: ' + material);
  if (room) L.push('  - kamra ka kiraya: ' + room);
  if (light) L.push('  - bijli: ' + light);
  if (other) L.push('  - doosra: ' + other);
  L.push('  Kul kharcha: ' + cost);
  L.push('  Net: ' + (income - cost) + ' rupaye mahine');
  L.push('');
  const pct = Math.round(cost / income * 100);
  L.push('  Kharcha kamai ka ' + pct + '% hai.' + (pct > 40 ? ' Zyada hai - kiraya ya aana-jaana kam karne ka rasta dekho.' : ' Theek hai.'));
  L.push('  ' + Math.round((income - cost) / Math.max(1, income) * 100) + '% bachta hai. Usme se ek hissa padhane ke saman par lagao - bachche badhenge.');
  return L.join('\n');
});
