/* Zama OS - batch 67: new unique rows #591-#600 (padhne ka plan) */
auto('reading-speed', 'Reading speed', 'Page aur minute - ghante me kitna padhte ho.', v => {
  const L = ['Reading speed:'];
  let pages = 0, minutes = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(minute|samay|time)\s*\|?\s*(\d+)/i);
    if (b) { minutes = Number(b[2]); return; }
  });
  if (!pages || !minutes) { L.push('  "page | 20", "minute | 30" lines do.'); return L.join('\n'); }
  const perMin = pages / minutes;
  L.push('  ' + pages + ' page / ' + minutes + ' minute');
  L.push('  Ghante me: ' + Math.round(perMin * 60) + ' page | ek page: ' + (Math.round(1 / perMin * 10) / 10) + ' minute');
  L.push('  200 page ki kitab: ' + (Math.round(200 / perMin / 6) / 10) + ' ghanta');
  L.push('');
  L.push(perMin * 60 < 20 ? 'Dheemi speed hai - shor kam karo aur ek hi waqt par padho.' : 'Theek speed hai - samajh me aa raha ho to yahi sahi hai.');
  return L.join('\n');
});

auto('finish-date', 'Finish date', 'Kitne page bache aur roz kitne - kab khatam hogi.', v => {
  const L = ['Finish date:'];
  let left = 0, perDay = 0, today = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|bache|left)\s*\|?\s*(\d+)/i);
    if (a) { left = Number(a[2]); return; }
    const b = t.match(/^(roz|daily|per\s*day)\s*\|?\s*(\d+)/i);
    if (b) { perDay = Number(b[2]); return; }
    const m = t.match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);
    if (m) today = m[0];
  });
  if (!left || !perDay) { L.push('  "page | 150", "roz | 10" lines do. "aaj 10/12/2026" bhi.'); return L.join('\n'); }
  const days = Math.ceil(left / perDay);
  L.push('  Page bache: ' + left + ' | roz: ' + perDay + ' -> ' + days + ' din');
  if (today) {
    const p = today.split(/[\/.-]/).map(Number);
    const y = p[2] ? (p[2] < 100 ? 2000 + p[2] : p[2]) : new Date().getFullYear();
    const end = new Date(y, p[1] - 1, p[0] + days);
    L.push('  Khatam: ' + end.getDate() + '/' + (end.getMonth() + 1) + '/' + end.getFullYear());
  }
  L.push('  Ek hafte me: ' + perDay * 7 + ' page');
  L.push('');
  L.push('Yaad rakho: roz ka target chhota rakho - 10 page roz se mahine me 300 page ho jate hain.');
  return L.join('\n');
});

auto('books-per-month', 'Books per month', 'Kitab ke page aur roz ke page - mahine me kitni kitab.', v => {
  const L = ['Books per month:'];
  let pages = 0, perDay = 0, days = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|kitab)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(roz|daily)\s*\|?\s*(\d+)/i);
    if (b) { perDay = Number(b[2]); return; }
    const c = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (c) { days = Number(c[2]) || 30; return; }
  });
  if (!pages || !perDay) { L.push('  "page | 200" (ek kitab), "roz | 10" lines do.'); return L.join('\n'); }
  const monthPages = perDay * days;
  L.push('  Ek kitab: ' + pages + ' page | roz: ' + perDay + ' -> ' + days + ' din me ' + monthPages + ' page');
  L.push('  Mahine me kitab: ' + (Math.round(monthPages / pages * 10) / 10) + ' | saal me: ' + Math.round(monthPages / pages * 12));
  L.push('');
  L.push('Yaad rakho: saal me 12 kitab padhna 1 mahine me 1 kitab hai - bas roz 10-15 page.');
  return L.join('\n');
});

auto('pages-per-day', 'Pages per day', 'Kitne page aur kitne din - roz kitna padhna hai.', v => {
  const L = ['Pages per day:'];
  let pages = 0, days = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (b) { days = Number(b[2]); return; }
  });
  if (!pages || !days) { L.push('  "page | 300", "din | 20" lines do.'); return L.join('\n'); }
  const perDay = pages / days;
  L.push('  Page: ' + pages + ' | din: ' + days);
  L.push('  Roz: ' + Math.ceil(perDay) + ' page');
  L.push('  Ek hafte me: ' + Math.ceil(perDay * 7) + ' page');
  L.push('');
  L.push('Yaad rakho: 5-6 din ka target rakho, 7 nahi - ek din chhoot jaye to hisaab bigadta nahi.');
  return L.join('\n');
});

auto('reading-slot', 'Reading time slot', 'Kitne page aur speed - roz kitne minute.', v => {
  const L = ['Reading time slot:'];
  let pages = 0, perHour = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|roz|target)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(speed|ghante\s*me|per\s*hour)\s*\|?\s*(\d+)/i);
    if (b) { perHour = Number(b[2]); return; }
  });
  if (!pages || !perHour) { L.push('  "page | 15" (roz), "speed | 40" (ghante me page) lines do.'); return L.join('\n'); }
  const mins = pages / perHour * 60;
  L.push('  Roz: ' + pages + ' page | speed: ' + perHour + ' page per ghanta');
  L.push('  Samay: ' + Math.round(mins) + ' minute');
  L.push('  Subah 15 + shaam 15: ' + (mins <= 30 ? 'ho jayega' : 'thoda kam padega'));
  L.push('');
  L.push('Yaad rakho: ek hi baithak me 45 minute se zyada padhna mushkil hota hai - do hisson me baant lo.');
  return L.join('\n');
});

auto('reading-log', 'Reading log', 'Din | page lines - hafte ka total aur best din.', v => {
  const L = ['Reading log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: Somvar | 12'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.c + ' page'));
  const best = rows.slice().sort((a, b) => b.c - a.c)[0];
  L.push('');
  L.push('Kul: ' + tot + ' page | roz average: ' + (Math.round(tot / rows.length * 10) / 10));
  L.push('Best: ' + best.n + ' (' + best.c + ' page)');
  L.push(tot / rows.length < 10 ? 'Roz 10 page se kam - target chhota karo par roz karo.' : 'Achha chal raha hai.');
  return L.join('\n');
});

auto('chapter-plan', 'Chapter plan', 'Kitne chapter aur din - roz kitne chapter.', v => {
  const L = ['Chapter plan:'];
  let chapters = 0, days = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(chapter|bab|adhyay)\s*\|?\s*(\d+)/i);
    if (a) { chapters = Number(a[2]); return; }
    const b = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (b) { days = Number(b[2]); return; }
  });
  if (!chapters || !days) { L.push('  "chapter | 12", "din | 20" lines do.'); return L.join('\n'); }
  const per = chapters / days;
  L.push('  Chapter: ' + chapters + ' | din: ' + days);
  L.push('  Roz: ' + (Math.round(per * 100) / 100) + ' chapter');
  L.push('  Har ' + (per >= 1 ? Math.ceil(1 / per) + ' din me 1 chapter' : Math.ceil(per * 7) + ' chapter hafte me'));
  L.push('');
  L.push('Yaad rakho: mushkil chapter ke liye 2 din rakho - ek din me sab karna samajh nahi aata.');
  return L.join('\n');
});

auto('two-books', 'Which book first', 'Do kitab ke page - kaunsi pehle khatam hogi.', v => {
  const L = ['Which book first:'], rows = [];
  let perDay = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(roz|daily)\s*\|?\s*(\d+)/i);
    if (a) { perDay = Number(a[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], p: n });
  });
  if (!rows.length) { L.push('  Format: Al-Kafi | 400   (page) aur "roz | 10"'); return L.join('\n'); }
  rows.sort((a, b) => a.p - b.p);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.p + ' page' + (perDay ? ' -> ' + Math.ceil(r.p / perDay) + ' din' : '')));
  L.push('');
  L.push('Pehle: ' + rows[0].n + '. Chhoti kitab pehle khatam karne se himmat badhti hai.');
  return L.join('\n');
});

auto('notes-per-chapter', 'Notes per chapter', 'Chapter aur roz ka kaam - notes ka hisaab.', v => {
  const L = ['Notes per chapter:'];
  let chapters = 0, notes = 0, mins = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(chapter|bab)\s*\|?\s*(\d+)/i);
    if (a) { chapters = Number(a[2]); return; }
    const b = t.match(/^(note|page)\s*\|?\s*(\d+)/i);
    if (b) { notes = Number(b[2]); return; }
    const c = t.match(/^(minute|samay)\s*\|?\s*(\d+)/i);
    if (c) { mins = Number(c[2]); return; }
  });
  if (!chapters || !notes) { L.push('  "chapter | 12", "note | 2" (page per chapter) lines do.'); return L.join('\n'); }
  L.push('  Chapter: ' + chapters + ' x ' + notes + ' page note = ' + chapters * notes + ' page');
  if (mins) L.push('  Samay: ' + (Math.round(chapters * notes * mins / 6) / 10) + ' ghanta');
  L.push('  Notebook: ' + Math.ceil(chapters * notes / 100) + ' copy (100 page ki)');
  L.push('');
  L.push('Yaad rakho: note apne shabdon me likho - kitab ki line copy karne se yaad nahi hota.');
  return L.join('\n');
});

auto('reading-goal', 'Reading goal', 'Kitni kitab aur kitne mahine - roz kitna padhna hai.', v => {
  const L = ['Reading goal:'];
  let books = 0, months = 0, pages = 200;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kitab|books|goal)\s*\|?\s*(\d+)/i);
    if (a) { books = Number(a[2]); return; }
    const b = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (b) { months = Number(b[2]); return; }
    const c = t.match(/^(page|ek\s*kitab)\s*\|?\s*(\d+)/i);
    if (c) { pages = Number(c[2]) || 200; return; }
  });
  if (!books || !months) { L.push('  "kitab | 12", "mahine | 6", "page | 200" lines do.'); return L.join('\n'); }
  const totalPages = books * pages;
  const perMonth = books / months;
  const perDay = totalPages / (months * 30);
  L.push('  Goal: ' + books + ' kitab / ' + months + ' mahine');
  L.push('  Mahine me: ' + (Math.round(perMonth * 10) / 10) + ' kitab | hafte me: ' + (Math.round(perMonth / 4 * 10) / 10));
  L.push('  Roz: ' + Math.ceil(perDay) + ' page (' + totalPages + ' page kul)');
  L.push('');
  L.push('Yaad rakho: goal likh kar deewar par chipkao - roz dekhne se yaad rehta hai.');
  return L.join('\n');
});
