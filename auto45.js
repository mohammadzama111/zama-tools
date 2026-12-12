/* Zama OS - batch 45: new unique rows #371-#380 (khel aur tournament) */
auto('fixtures', 'Round robin fixtures', 'Team ke naam - sabke aapas me kaun kis round me khelega.', v => {
  const L = ['Round robin fixtures:'], teams = [];
  lines(v).forEach(l => { const t = l.trim(); if (t) teams.push(t); });
  if (teams.length < 2) { L.push('  Kam se kam 2 team ke naam likho.'); return L.join('\n'); }
  const list = teams.slice();
  if (list.length % 2) list.push('BYE');
  const n = list.length, rounds = n - 1, half = n / 2;
  L.push('  Team: ' + teams.length + ' | round: ' + rounds + ' | match: ' + (teams.length * (teams.length - 1) / 2));
  for (let r = 0; r < rounds; r++) {
    const pairs = [];
    for (let i = 0; i < half; i++) {
      const a = list[i], b = list[n - 1 - i];
      if (a !== 'BYE' && b !== 'BYE') pairs.push(a + ' vs ' + b);
    }
    L.push('  Round ' + (r + 1) + ': ' + pairs.join(', '));
    list.splice(1, 0, list.pop());
  }
  L.push('');
  L.push('Yaad rakho: har team ko barabar match mile - koi bahana nahi bachta.');
  return L.join('\n');
});

auto('points-table', 'Points table', 'Team | jeeta | hara | barabar lines - points ke hisaab se table.', v => {
  const L = ['Points table:'], rows = [];
  let win = 2, draw = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const w = t.match(/^(jeet|win)\s*\|?\s*(\d+)\s*\|?\s*(\d+)?/i);
    if (w) { win = Number(w[2]) || 2; if (w[3]) draw = Number(w[3]); return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const won = Number(p[1].replace(/[^0-9]/g, '')) || 0;
    const lost = Number((p[2] || '0').replace(/[^0-9]/g, '')) || 0;
    const drawn = Number((p[3] || '0').replace(/[^0-9]/g, '')) || 0;
    if (!p[0]) return;
    rows.push({ n: p[0], w: won, l: lost, d: drawn, pts: won * win + drawn * draw, played: won + lost + drawn });
  });
  if (!rows.length) { L.push('  Format: Ali XI | 3 | 1 | 1   (jeeta | hara | barabar)'); return L.join('\n'); }
  rows.sort((a, b) => b.pts - a.pts || b.w - a.w);
  L.push('  Team | khele | jeeta | hara | barabar | points');
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ' | ' + r.played + ' | ' + r.w + ' | ' + r.l + ' | ' + r.d + ' | ' + r.pts));
  L.push('');
  L.push('Top: ' + rows[0].n + ' (' + rows[0].pts + ' point).');
  return L.join('\n');
});

auto('team-split', 'Balanced team split', 'Khiladi | level (1-5) lines - do barabar team.', v => {
  const L = ['Balanced team split:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const lv = Number((p[1] || '3').replace(/[^0-9]/g, ''));
    rows.push({ n: p[0], lv: Math.min(5, Math.max(1, isNaN(lv) ? 3 : lv)) });
  });
  if (rows.length < 2) { L.push('  Format: Ali | 4   (level 1-5)'); return L.join('\n'); }
  rows.sort((a, b) => b.lv - a.lv);
  const A = [], B = [];
  let sa = 0, sb = 0;
  rows.forEach(r => { if (sa <= sb) { A.push(r); sa += r.lv; } else { B.push(r); sb += r.lv; } });
  L.push('  Team A (' + A.length + ' log, level ' + sa + '): ' + A.map(x => x.n).join(', '));
  L.push('  Team B (' + B.length + ' log, level ' + sb + '): ' + B.map(x => x.n).join(', '));
  L.push('  Fark: ' + Math.abs(sa - sb) + ' level');
  L.push('');
  L.push(Math.abs(sa - sb) <= 2 ? 'Dono team lagbhag barabar hain - match maza aayega.' : 'Fark zyada hai - ek khiladi idhar-udhar karke dekh lo.');
  return L.join('\n');
});

auto('knockout', 'Knockout bracket', 'Team ke naam - kaun kis round me khelega, bye ke saath.', v => {
  const L = ['Knockout bracket:'], teams = [];
  lines(v).forEach(l => { const t = l.trim(); if (t) teams.push(t); });
  if (teams.length < 2) { L.push('  Kam se kam 2 team likho.'); return L.join('\n'); }
  let size = 1;
  while (size < teams.length) size *= 2;
  const byes = size - teams.length;
  L.push('  Team: ' + teams.length + ' | bracket: ' + size + ' | bye: ' + byes);
  if (byes) L.push('  Bye (pehle round me seedha aage): ' + teams.slice(0, byes).join(', '));
  const playing = teams.slice(byes), first = [];
  for (let i = 0; i < playing.length; i += 2) first.push(playing[i] + ' vs ' + (playing[i + 1] || 'BYE'));
  L.push('  Round 1: ' + first.join(', '));
  let remain = byes + Math.ceil(playing.length / 2), round = 2;
  while (remain > 1) {
    L.push('  Round ' + round + ': ' + Math.ceil(remain / 2) + ' match (' + remain + ' team)');
    remain = Math.ceil(remain / 2); round++;
  }
  L.push('');
  L.push('Yaad rakho: pehla match hi sabse zaroori hota hai - usme haarna matlab bahar.');
  return L.join('\n');
});

auto('sub-rotation', 'Sub rotation', 'Khiladi, kul minute, maidan me kitne - sabko barabar mauka.', v => {
  const L = ['Sub rotation:'];
  let players = 0, minutes = 0, onField = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(khiladi|players|log)\s*\|?\s*(\d+)/i);
    if (p) { players = Number(p[2]); return; }
    const m = t.match(/^(minute|minutes|samay)\s*\|?\s*(\d+)/i);
    if (m) { minutes = Number(m[2]); return; }
    const o = t.match(/^(maidan|field|ek\s*saath)\s*\|?\s*(\d+)/i);
    if (o) { onField = Number(o[2]); return; }
  });
  if (!players || !minutes || !onField) { L.push('  "khiladi | 11", "minute | 40", "maidan | 7" lines do.'); return L.join('\n'); }
  const totalSlots = minutes * onField, each = totalSlots / players, bench = players - onField;
  L.push('  Khiladi: ' + players + ' | minute: ' + minutes + ' | maidan me: ' + onField + ' | bench: ' + bench);
  L.push('  Har khiladi ko: ' + (Math.round(each * 10) / 10) + ' minute');
  if (bench > 0) L.push('  Badlav ka gap: lagbhag ' + (Math.round(each * 10) / 10) + ' minute me ek badlav');
  L.push('');
  L.push('Yaad rakho: badlav ka waqt pehle se tay karo - match me sochna nahi padta.');
  return L.join('\n');
});

auto('chase-target', 'Chase target', 'Target, bache ball, aur kitne run chahiye - run rate ka hisaab.', v => {
  const L = ['Chase target:'];
  let target = 0, ballsLeft = 0, runs = 0, overs = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(target|chahiye)\s*\|?\s*([0-9]+)/i);
    if (a) { target = Number(a[2]); return; }
    const b = t.match(/^(ball|girni|ball\s*bachi)\s*\|?\s*([0-9]+)/i);
    if (b) { ballsLeft = Number(b[2]); return; }
    const c = t.match(/^(run|banaye|score)\s*\|?\s*([0-9]+)/i);
    if (c) { runs = Number(c[2]); return; }
    const o = t.match(/^(over|overs)\s*\|?\s*([0-9.]+)/i);
    if (o) { overs = Number(o[2]); return; }
  });
  if (!target || (!ballsLeft && !overs)) { L.push('  "target | 120", "ball | 24", "run | 90" lines do.'); return L.join('\n'); }
  const need = target - runs;
  if (need <= 0) { L.push('  Target poora ho gaya - match jeet liya.'); return L.join('\n'); }
  L.push('  Target: ' + target + ' | banaye: ' + runs + ' | chahiye: ' + need);
  if (ballsLeft) {
    const rr = need / ballsLeft * 6;
    L.push('  Ball bachi: ' + ballsLeft + ' (' + (Math.round(ballsLeft / 6 * 10) / 10) + ' over)');
    L.push('  Run rate chahiye: ' + (Math.round(rr * 100) / 100) + ' per over');
    L.push('  Har over ' + Math.round(rr) + ' run, ya har ball ' + (Math.round(need / ballsLeft * 100) / 100) + ' run');
    L.push(rr > 12 ? '  Bahut mushkil - chauke-chakke ke bina nahi hoga, risk lena padega.' : rr > 8 ? '  Mushkil hai par mumkin - ek over me 12-14 run bana lo to aasan ho jayega.' : '  Aaram se ho jayega - single lena band mat karo.');
  }
  if (overs) L.push('  Abhi ka run rate: ' + (Math.round(runs / overs * 100) / 100) + ' per over');
  return L.join('\n');
});

auto('series-best', 'Series result', 'Match | kaun jeeta lines - series kaun jeeta, kitne se.', v => {
  const L = ['Series result:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const winner = (p[1] || p[0]).trim();
    map[winner] = (map[winner] || 0) + 1;
  });
  const names = Object.keys(map);
  if (!names.length) { L.push('  Format: Match 1 | Ali XI'); return L.join('\n'); }
  names.sort((a, b) => map[b] - map[a]);
  const tot = names.reduce((a, b) => a + map[b], 0);
  names.forEach(n => L.push('  - ' + n + ': ' + map[n] + ' jeet'));
  L.push('');
  L.push('Total match: ' + tot);
  L.push(map[names[0]] > (map[names[1]] || 0) ? names[0] + ' ne series jeeti ' + map[names[0]] + '-' + (map[names[1]] || 0) + ' se.' : 'Series barabar hai - ek match aur khelo.');
  return L.join('\n');
});

auto('score-summary', 'Batting summary', 'Khiladi | run | ball lines - strike rate aur top scorer.', v => {
  const L = ['Batting summary:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const runs = Number(p[1].replace(/[^0-9]/g, ''));
    const balls = Number((p[2] || '0').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(runs)) return;
    rows.push({ n: p[0], r: runs, b: isNaN(balls) ? 0 : balls });
  });
  if (!rows.length) { L.push('  Format: Ali | 34 | 28   (run | ball)'); return L.join('\n'); }
  rows.sort((a, b) => b.r - a.r);
  let tr = 0, tb = 0;
  rows.forEach((r, i) => {
    tr += r.r; tb += r.b;
    L.push('  ' + (i + 1) + '. ' + r.n + ': ' + r.r + ' run' + (r.b ? ' (' + r.b + ' ball, SR ' + Math.round(r.r / r.b * 100) + ')' : ''));
  });
  L.push('');
  L.push('Total: ' + tr + ' run' + (tb ? ' | SR ' + Math.round(tr / tb * 100) : ''));
  L.push('Top: ' + rows[0].n + ' (' + rows[0].r + ' run) - ' + Math.round(rows[0].r / (tr || 1) * 100) + '% run isi ne banaye.');
  return L.join('\n');
});

auto('net-run-rate', 'Net run rate', 'Team | run banaye | over | run khaye | over lines - NRR.', v => {
  const L = ['Net run rate:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 5) return;
    const f = Number(p[1].replace(/[^0-9.]/g, ''));
    const fo = Number(p[2].replace(/[^0-9.]/g, ''));
    const a = Number(p[3].replace(/[^0-9.]/g, ''));
    const ao = Number(p[4].replace(/[^0-9.]/g, ''));
    if (!p[0] || !fo || !ao) return;
    rows.push({ n: p[0], nrr: f / fo - a / ao });
  });
  if (!rows.length) { L.push('  Format: Ali XI | 240 | 40 | 220 | 40'); return L.join('\n'); }
  rows.sort((a, b) => b.nrr - a.nrr);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': ' + (r.nrr >= 0 ? '+' : '') + (Math.round(r.nrr * 1000) / 1000)));
  L.push('');
  L.push('Top NRR: ' + rows[0].n + '. Yaad rakho: jeetne se zyada fark nahi padta, kitne run se jeete usse NRR badalta hai.');
  return L.join('\n');
});

auto('points-needed', 'Points needed', 'Team | abhi point | bache match lines - qualify hone ke liye kya chahiye.', v => {
  const L = ['Points needed:'], rows = [];
  let cut = 0, perWin = 2;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const c = t.match(/^(cut|target|top)\s*\|?\s*(\d+)/i);
    if (c) { cut = Number(c[2]); return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const pts = Number(p[1].replace(/[^0-9]/g, ''));
    const left = Number(p[2].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(pts) || isNaN(left)) return;
    rows.push({ n: p[0], pts, left });
  });
  if (!rows.length) { L.push('  Format: Ali XI | 4 | 3   (abhi point | match bache)'); return L.join('\n'); }
  const target = cut || (Math.max.apply(null, rows.map(r => r.pts)) + perWin);
  L.push('  Target (lagbhag): ' + target + ' point');
  rows.sort((a, b) => b.pts - a.pts);
  rows.forEach(r => {
    const need = target - r.pts;
    const wins = Math.max(0, Math.ceil(need / perWin));
    L.push('  - ' + r.n + ': ' + r.pts + ' point, ' + r.left + ' match bache -> ' + (need <= 0 ? 'qualify lagbhag pakka' : wins + ' jeet chahiye' + (wins > r.left ? ' (mushkil - doosron ka result dekho)' : '')));
  });
  L.push('');
  L.push('Yaad rakho: apne match jeeto, doosron ke bharose mat baitho.');
  return L.join('\n');
});
