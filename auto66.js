/* Zama OS - batch 66: new unique rows #581-#590 (birthday aur tohfa) */
auto('birthday-list', 'Birthday list', 'Naam | kitne din baaki lines - kis ka janmdin pehle.', v => {
  const L = ['Birthday list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const d = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(d)) return;
    rows.push({ n: p[0], d });
  });
  if (!rows.length) { L.push('  Format: Ali | 12   (kitne din baaki)'); return L.join('\n'); }
  rows.sort((a, b) => a.d - b.d);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + (r.d === 0 ? 'AAJ' : r.d + ' din baaki') + (r.d <= 7 ? '  <-- is hafte' : '')));
  L.push('');
  L.push(rows.length + ' janmdin | is hafte: ' + rows.filter(r => r.d <= 7).length);
  L.push('Yaad rakho: 3 din pehle yaad dilane ka alarm laga do - us din bhoolna aam baat hai.');
  return L.join('\n');
});

auto('days-until', 'Days until date', 'Tareekh likho - kitne din baaki (aaj se).', v => {
  const L = ['Days until date:'];
  let date = '', today = '';
  lines(v).forEach(l => {
    const m = l.match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);
    if (!m) return;
    if (/aaj|today/i.test(l)) today = m[0]; else if (!date) date = m[0];
  });
  if (!date) { L.push('  Tareekh likho: 25/12/2026 (aur chaho to "aaj 10/12/2026")'); return L.join('\n'); }
  const parse = s => {
    const p = s.split(/[\/.-]/).map(Number);
    const y = p[2] ? (p[2] < 100 ? 2000 + p[2] : p[2]) : new Date().getFullYear();
    return new Date(y, p[1] - 1, p[0]);
  };
  const d1 = parse(today || date), d2 = parse(date);
  const diff = Math.round((d2 - (today ? d1 : new Date(new Date().toDateString()))) / 86400000);
  L.push('  Tareekh: ' + date);
  L.push(diff === 0 ? '  Aaj hi hai.' : diff > 0 ? '  ' + diff + ' din baaki (' + Math.ceil(diff / 7) + ' hafte)' : '  ' + Math.abs(diff) + ' din pehle nikal gayi.');
  L.push('  Yaad dilane ka waqt: ' + (diff > 7 ? 'ek hafte pehle' : 'abhi'));
  return L.join('\n');
});

auto('gift-budget', 'Gift budget', 'Kitne log aur kul paisa - har ek ke liye kitna.', v => {
  const L = ['Gift budget:'];
  let people = 0, budget = 0, reserve = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(log|people|kitne)\s*\|?\s*(\d+)/i);
    if (a) { people = Number(a[2]); return; }
    const b = t.match(/^(budget|paisa|total)\s*\|?\s*([0-9.]+)/i);
    if (b) { budget = Number(b[2]); return; }
    const c = t.match(/^(bacha|reserve|extra)\s*\|?\s*([0-9.]+)/i);
    if (c) { reserve = Number(c[2]); return; }
  });
  if (!people || !budget) { L.push('  "log | 5", "budget | 2000", "bacha | 200" lines do.'); return L.join('\n'); }
  const usable = budget - reserve;
  L.push('  Log: ' + people + ' | budget: Rs ' + budget + (reserve ? ' | reserve: Rs ' + reserve : ''));
  L.push('  Har ek ke liye: Rs ' + Math.floor(usable / people));
  L.push('  Kul kharch: Rs ' + Math.floor(usable / people) * people + ' | bacha: Rs ' + (budget - Math.floor(usable / people) * people));
  L.push('');
  L.push('Yaad rakho: wrapping aur card ka kharcha alag rakho - wahi reserve kaam aata hai.');
  return L.join('\n');
});

auto('wish-draft', 'Birthday wish draft', 'Rishta likho (bhai, dost, teacher) - message ka draft.', v => {
  const L = ['Birthday wish draft:'];
  const raw = lines(v).join(' ').toLowerCase();
  const rel = /bhai|behen|sister|brother/.test(raw) ? 'bhai' : /dost|friend/.test(raw) ? 'dost' : /teacher|ustad|sir|madam/.test(raw) ? 'teacher' : /ammi|abbu|maa|papa|mother|father/.test(raw) ? 'walidain' : 'aam';
  L.push('  Rishta: ' + rel);
  if (rel === 'bhai') {
    L.push('  "Salgirah mubarak [naam]! Allah tumhe khush rakhe aur har khwahish poori kare.');
    L.push('  Tumhare saath waqt guzarna sabse achha lagta hai. Aaj ka din yaadgar ho."');
  } else if (rel === 'dost') {
    L.push('  "Happy birthday [naam]! Yaar tum jaisa dost milna kismat ki baat hai.');
    L.push('  Aaj masti karo, cake mat bhoolna. Duayein hamesha."');
  } else if (rel === 'teacher') {
    L.push('  "Salgirah mubarak [naam] sir/madam. Aapne jo sikhaya wo zindagi bhar kaam aayega.');
    L.push('  Dua hai aap sehat aur khushi se rahein."');
  } else if (rel === 'walidain') {
    L.push('  "Salgirah mubarak [naam]! Aapki duaon se hi sab kuch hai.');
    L.push('  Allah aapko lambi umar aur sehat de."');
  } else {
    L.push('  "Salgirah mubarak [naam]! Allah aapko khushiyan de aur saal mubarak ho."');
  }
  L.push('');
  L.push('  Naam bharna mat bhoolo. Chhota message bhi dil se likha ho to achha lagta hai.');
  return L.join('\n');
});

auto('gift-ideas', 'Gift ideas', 'Uska shauk likho - tohfe ke ideas.', v => {
  const L = ['Gift ideas:'];
  const raw = lines(v).join(' ').toLowerCase();
  const out = [];
  if (/padh|kitab|book|study/.test(raw)) out.push('Kitab ya notebook set', 'Achha pen', 'Reading light (chhoti)');
  if (/khel|cricket|football|sport/.test(raw)) out.push('Ball ya bat', 'Sports cap', 'Water bottle');
  if (/mobile|phone|tech/.test(raw)) out.push('Earphone', 'Power bank', 'Mobile cover');
  if (/khana|mithai|sweets|food/.test(raw)) out.push('Mithai ka dabba', 'Dry fruits', 'Chai ka set');
  if (/kapde|fashion|dress/.test(raw)) out.push('Dupatta ya cap', 'Socks aur rumal', 'Simple watch');
  if (/madad|help|kaam/.test(raw)) out.push('Ek din ka kaam kar do', 'Uski pasand ki cheez', 'Cash envelope');
  if (!out.length) out.push('Kitab ya notebook', 'Pen set', 'Mithai ka dabba', 'Photo frame', 'Cash envelope');
  L.push('  Shauk: ' + (raw || 'pata nahi'));
  out.slice(0, 6).forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x));
  L.push('');
  L.push('Yaad rakho: mehnga tohfa zaroori nahi - jo uske kaam aaye wahi best hai.');
  return L.join('\n');
});

auto('celebration-cost', 'Celebration cost', 'Saaman | kharch lines - total aur per guest.', v => {
  const L = ['Celebration cost:'], rows = [];
  let guests = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const g = t.match(/^(log|guest|mehman)\s*\|?\s*(\d+)/i);
    if (g) { guests = Number(g[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const c = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(c)) return;
    rows.push({ n: p[0], c });
  });
  if (!rows.length) { L.push('  Format: cake | 400   (aur "log | 20")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Kul: Rs ' + tot);
  if (guests) L.push('  Per guest: Rs ' + Math.round(tot / guests));
  L.push('Sabse bada: ' + rows[0].n + '. Yahan thoda kam karo to sabse zyada bachega.');
  return L.join('\n');
});

auto('prepare-days', 'When to start', 'Kitne din baaki aur kitna kaam - kab shuru karo.', v => {
  const L = ['When to start:'];
  let days = 0; const tasks = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const d = t.match(/^(din|days|baaki)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    tasks.push(t);
  });
  if (!days || !tasks.length) { L.push('  "din | 10" aur phir ek line me ek kaam likho.'); return L.join('\n'); }
  const per = Math.max(1, Math.floor(days / tasks.length));
  L.push('  Din baaki: ' + days + ' | kaam: ' + tasks.length);
  tasks.forEach((t, i) => {
    const start = days - (i + 1) * per;
    L.push('  - ' + t + ': ' + (start > 0 ? start + ' din pehle shuru' : 'abhi'));
  });
  L.push('');
  L.push('Yaad rakho: sabse pehle wala kaam jo sabse lamba hai - wahi pehle shuru karo.');
  return L.join('\n');
});

auto('event-calendar', 'Event calendar', 'Mahina | event lines - saal bhar ka plan.', v => {
  const L = ['Event calendar:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    (map[p[0]] = map[p[0]] || []).push(p[1]);
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: January | naya saal'); return L.join('\n'); }
  keys.forEach(k => L.push('  ' + k + ': ' + map[k].join(', ')));
  L.push('');
  L.push('Kul: ' + keys.reduce((a, k) => a + map[k].length, 0) + ' event, ' + keys.length + ' mahine me');
  L.push('Yaad rakho: mahine ke shuru me us mahine ke event dekh lo - aakhri din yaad aana kaam nahi karta.');
  return L.join('\n');
});

auto('gift-split', 'Gift split', 'Kul paisa aur hisse - kis ko kitna.', v => {
  const L = ['Gift split:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(total|paisa|budget)\s*\|?\s*([0-9.]+)/i);
    if (a) { total = Number(a[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const share = Number((p[1] || '1').replace(/[^0-9.]/g, '')) || 1;
    if (!p[0]) return;
    rows.push({ n: p[0], s: share });
  });
  if (!total || !rows.length) { L.push('  "total | 2000" aur phir: Ali | 2   (hissa)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.s, 0);
  const per = total / tot;
  rows.forEach(r => L.push('  - ' + r.n + ' (' + r.s + '): Rs ' + Math.round(r.s * per)));
  L.push('');
  L.push('Ek hissa: Rs ' + Math.round(per) + '. Yaad rakho: paisa pehle jama karo, phir tohfa lo.');
  return L.join('\n');
});

auto('thank-you-draft', 'Thank you draft', 'Kya mila aur kisse - shukriya ka message.', v => {
  const L = ['Thank you draft:'];
  const raw = lines(v).join(' ').toLowerCase();
  const gift = (lines(v)[0] || 'tohfa').replace(/\|.*$/, '').trim();
  const person = (/se|from/.test(raw) ? (raw.split(/se|from/)[1] || '').trim() : '');
  L.push('  Tohfa: ' + gift + (person ? ' | dene wale: ' + person : ''));
  L.push('  "Assalamu alaikum [naam],');
  L.push('  Aapne jo ' + gift + ' diya uske liye bahut shukriya.');
  L.push('  Meri zaroorat ki cheez thi - dil se duaein.');
  L.push('  Allah aapko khush rakhe."');
  L.push('');
  L.push('Yaad rakho: shukriya ka message usi din bhejo - do din baad bhejne par formal lagta hai.');
  return L.join('\n');
});
