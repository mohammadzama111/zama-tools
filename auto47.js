/* Zama OS - batch 47: new unique rows #391-#400 (roz ka routine) */
auto('water-goal', 'Water goal', 'Vajan aur jagah ka mausam - roz kitna paani, kitne gilas.', v => {
  const L = ['Water goal:'];
  let kg = 0, hot = false;
  const raw = lines(v).join(' ').toLowerCase();
  const m = raw.match(/([0-9.]+)\s*(kg|kilo)/);
  if (m) kg = Number(m[1]);
  if (/garmi|garm|summer|hot|dhoop/.test(raw)) hot = true;
  if (!kg) { L.push('  Vajan likho, jaise: 55 kg (garmi me hoon to "garmi" bhi likho)'); return L.join('\n'); }
  let litres = kg * 0.035;
  if (hot) litres += 0.5;
  const glasses = Math.round(litres / 0.25);
  L.push('  Vajan: ' + kg + ' kg' + (hot ? ' | garmi: haan (+0.5 litre)' : ''));
  L.push('  Roz: ' + (Math.round(litres * 10) / 10) + ' litre = ' + glasses + ' gilas (250 ml)');
  L.push('  Jagte waqt har ghante: lagbhag ' + (Math.round(litres / 16 * 100) / 100) + ' litre');
  L.push('');
  L.push('Yaad rakho: ek bottle saath rakho aur usi se piyo - ginti apne aap ho jati hai.');
  return L.join('\n');
});

auto('sleep-debt', 'Sleep debt', 'Har raat ke ghante lines - kitni neend kam hui, kab sona chahiye.', v => {
  const L = ['Sleep debt:'], nights = [];
  let need = 8, wake = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const w = t.match(/^(uthna|wake|subah)\s*\|?\s*([0-9]{1,2})[:.]([0-9]{2})/i);
    if (w) { wake = w[2].padStart(2, '0') + ':' + w[3]; return; }
    const n = t.match(/^(chahiye|need)\s*\|?\s*([0-9.]+)/i);
    if (n) { need = Number(n[2]) || 8; return; }
    const h = Number(t.replace(/[^0-9.]/g, ''));
    if (!isNaN(h) && h > 0 && h < 24) nights.push(h);
  });
  if (!nights.length) { L.push('  Har raat ke ghante ek line me likho, jaise: 6.5'); return L.join('\n'); }
  let debt = 0;
  nights.forEach((h, i) => {
    const gap = need - h;
    debt += gap;
    L.push('  Raat ' + (i + 1) + ': ' + h + ' ghanta' + (gap > 0 ? ' (' + (Math.round(gap * 10) / 10) + ' kam)' : ' (poora)'));
  });
  L.push('');
  L.push('Chahiye: ' + need + ' ghanta | kul kami: ' + (Math.round(debt * 10) / 10) + ' ghanta');
  if (debt > 0) L.push('  Poora karne ke liye: roz 30 minute pehle so jao, ' + Math.ceil(debt / 0.5) + ' din me theek ho jayega.');
  else L.push('  Neend poori hai - yahi routine banaye rakho.');
  if (wake) {
    const [wh, wm] = wake.split(':').map(Number);
    const bed = wh * 60 + wm - Math.round(need * 60);
    L.push('  ' + wake + ' uthna hai to sona: ' + String(Math.floor(((bed % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((bed % 60) + 60) % 60).padStart(2, '0'));
  }
  return L.join('\n');
});

auto('step-goal', 'Step goal', 'Kitne step chale aur kitna target - roz kitna aur chahiye.', v => {
  const L = ['Step goal:'];
  let done = 0, goal = 8000, days = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(chale|done|steps)\s*\|?\s*([0-9]+)/i);
    if (d) { done = Number(d[2]); return; }
    const g = t.match(/^(target|goal)\s*\|?\s*([0-9]+)/i);
    if (g) { goal = Number(g[2]) || 8000; return; }
    const dy = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (dy) { days = Number(dy[2]) || 1; return; }
  });
  if (!done) { L.push('  "chale | 4200" aur "target | 8000" lines do.'); return L.join('\n'); }
  const left = goal - done;
  L.push('  Chale: ' + done + ' | target: ' + goal);
  if (left <= 0) { L.push('  Target poora! ' + (done - goal) + ' step upar.'); return L.join('\n'); }
  L.push('  Baaki: ' + left + ' step');
  L.push('  Roz ' + Math.round(left / days) + ' step (' + days + ' din me)');
  L.push('  Lagbhag ' + Math.round(left / 100) + ' minute chalna');
  L.push('');
  L.push('Yaad rakho: subah 15 minute aur shaam 15 minute chalna sabse aasan hota hai - ek hi baar me sab nahi.');
  return L.join('\n');
});

auto('break-plan', 'Study break plan', 'Padhai ke kitne minute aur break - kitne round, kab break.', v => {
  const L = ['Study break plan:'];
  let total = 0, block = 25, rest = 5;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(padhai|study|minute)\s*\|?\s*(\d+)/i);
    if (a) { total = Number(a[2]); return; }
    const b = t.match(/^(block|round)\s*\|?\s*(\d+)/i);
    if (b) { block = Number(b[2]) || 25; return; }
    const c = t.match(/^(break|aaram)\s*\|?\s*(\d+)/i);
    if (c) { rest = Number(c[2]) || 5; return; }
  });
  if (!total) { L.push('  "padhai | 90" do. "block | 25" aur "break | 5" bhi likh sakte ho.'); return L.join('\n'); }
  const rounds = Math.ceil(total / block);
  let clock = 0, done = 0;
  L.push('  Padhai: ' + total + ' minute | block: ' + block + ' | break: ' + rest);
  for (let i = 1; i <= rounds; i++) {
    const len = Math.min(block, total - done);
    done += len;
    L.push('  Round ' + i + ': minute ' + clock + '-' + (clock + len) + ' padhai');
    clock += len;
    if (i < rounds) { L.push('           minute ' + clock + '-' + (clock + rest) + ' break'); clock += rest; }
  }
  L.push('');
  L.push('Kul samay: ' + clock + ' minute (breaks ke saath)');
  L.push('Yaad rakho: break me phone mat chalao - usme aaram nahi milta. Uth kar chalo, paani piyo.');
  return L.join('\n');
});

auto('walk-time', 'Walk time', 'Kitne step aur speed - kitna minute chalna padega.', v => {
  const L = ['Walk time:'];
  let steps = 0, perMin = 100;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const s = t.match(/^(step|chalna|chale)\s*\|?\s*([0-9]+)/i);
    if (s) { steps = Number(s[2]); return; }
    const p = t.match(/^(speed|per\s*minute)\s*\|?\s*([0-9]+)/i);
    if (p) { perMin = Number(p[2]) || 100; return; }
  });
  if (!steps) { L.push('  "step | 3000" do. "speed | 100" (step per minute) bhi likh sakte ho.'); return L.join('\n'); }
  const mins = steps / perMin;
  L.push('  Step: ' + steps + ' | speed: ' + perMin + ' per minute');
  L.push('  Waqt: ' + Math.round(mins) + ' minute (' + (Math.round(mins / 60 * 10) / 10) + ' ghanta)');
  L.push('  Doori lagbhag: ' + (Math.round(steps * 0.0008 * 10) / 10) + ' km');
  L.push('');
  L.push('Yaad rakho: dheere chalne se bhi fayda hota hai - bas roz chalo. Tez chalne ki zaroorat nahi.');
  return L.join('\n');
});

auto('meal-gap', 'Meal gaps', 'Khane ke waqt lines - gap kitna hai, kaunsa gap lamba hai.', v => {
  const L = ['Meal gaps:'], times = [];
  lines(v).forEach(l => {
    const m = l.match(/([0-9]{1,2})[:.]([0-9]{2})/);
    if (!m) return;
    times.push({ txt: l.trim(), mins: Number(m[1]) * 60 + Number(m[2]) });
  });
  if (times.length < 2) { L.push('  Khane ke waqt likho, jaise: nashta 8:00'); return L.join('\n'); }
  times.sort((a, b) => a.mins - b.mins);
  let long = null;
  for (let i = 1; i < times.length; i++) {
    const gap = times[i].mins - times[i - 1].mins;
    L.push('  ' + times[i - 1].txt + ' -> ' + times[i].txt + ': ' + Math.floor(gap / 60) + ' ghanta ' + (gap % 60) + ' minute');
    if (!long || gap > long.gap) long = { gap, from: times[i - 1].txt, to: times[i].txt };
  }
  L.push('');
  L.push('Sabse lamba gap: ' + long.from + ' se ' + long.to + ' (' + Math.floor(long.gap / 60) + ' ghanta)');
  L.push(long.gap > 300 ? 'Ye gap lamba hai - beech me thoda phal ya bhuna chana rakho.' : 'Gaps theek hain.');
  return L.join('\n');
});

auto('screen-break', 'Screen break count', 'Roz kitne ghante screen - kitni baar aankh ko aaram chahiye.', v => {
  const L = ['Screen break count:'];
  let hours = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const h = t.match(/^(screen|ghante|hours)\s*\|?\s*([0-9.]+)/i);
    if (h) { hours = Number(h[2]); return; }
    const n = Number(t.replace(/[^0-9.]/g, ''));
    if (!isNaN(n) && n > 0 && n <= 24) hours = n;
  });
  if (!hours) { L.push('  "screen | 5" (roz kitne ghante) likho.'); return L.join('\n'); }
  const breaks = Math.floor(hours * 3);
  L.push('  Screen: ' + hours + ' ghanta roz');
  L.push('  Har 20 minute me 20 second door dekho -> ' + breaks + ' baar din me');
  L.push('  Har ghante 5 minute ka aaram -> ' + Math.floor(hours) + ' baar');
  L.push('  Kul aaram: ' + Math.round(hours * 5) + ' minute');
  L.push('');
  L.push('Yaad rakho: 20-20-20 ka niyam - 20 minute me 20 second 20 feet door dekho. Aankh sukhna band ho jata hai.');
  return L.join('\n');
});

auto('weight-track', 'Weight track', 'Hafte | vajan lines - kitna badla, average kya hai.', v => {
  const L = ['Weight track:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const kg = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(kg) || !kg) return;
    rows.push({ n: p[0], kg });
  });
  if (!rows.length) { L.push('  Format: Hafte 1 | 52.5'); return L.join('\n'); }
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.kg + ' kg'));
  const first = rows[0].kg, last = rows[rows.length - 1].kg;
  const avg = rows.reduce((a, b) => a + b.kg, 0) / rows.length;
  L.push('');
  L.push('Badlaav: ' + (last - first >= 0 ? '+' : '') + (Math.round((last - first) * 10) / 10) + ' kg | average: ' + (Math.round(avg * 10) / 10) + ' kg');
  L.push('Sabse zyada: ' + Math.max.apply(null, rows.map(r => r.kg)) + ' kg | sabse kam: ' + Math.min.apply(null, rows.map(r => r.kg)) + ' kg');
  L.push('Yaad rakho: hafte me 0.5 kg se zyada badlaav jaldi nahi hota - roz wazan karne se ghabrahat badhti hai, hafte me ek baar kaafi hai.');
  return L.join('\n');
});

auto('water-log', 'Water log', 'Din | gilas lines - target ke hisaab se kitna kam pada.', v => {
  const L = ['Water log:'], rows = [];
  let goal = 10;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const g = t.match(/^(target|goal)\s*\|?\s*(\d+)/i);
    if (g) { goal = Number(g[2]) || 10; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], g: n });
  });
  if (!rows.length) { L.push('  "target | 10" aur phir: Somvar | 8'); return L.join('\n'); }
  let tot = 0, ok = 0;
  rows.forEach(r => { tot += r.g; if (r.g >= goal) ok++; L.push('  - ' + r.n + ': ' + r.g + ' gilas' + (r.g >= goal ? ' (poora)' : ' (' + (goal - r.g) + ' kam)')); });
  L.push('');
  L.push('Target: ' + goal + ' gilas | average: ' + (Math.round(tot / rows.length * 10) / 10) + ' | poora kiya: ' + ok + '/' + rows.length + ' din');
  L.push(ok === rows.length ? 'Poora hafta target pura - shabash.' : 'Kam wale din me subah ek bottle bhar kar rakho - din me apne aap ho jata hai.');
  return L.join('\n');
});

auto('medicine-schedule', 'Medicine times', 'Din me kitni baar aur kab se - ghante nikaal do.', v => {
  const L = ['Medicine times:'];
  let times = 0, start = '08:00', gap = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const n = t.match(/^(kitni\s*baar|baartimes|times|baar)\s*\|?\s*(\d+)/i);
    if (n) { times = Number(n[2]); return; }
    const s = t.match(/^(shuru|start|pehla)\s*\|?\s*([0-9]{1,2})[:.]([0-9]{2})/i);
    if (s) { start = s[2].padStart(2, '0') + ':' + s[3]; return; }
    const g = t.match(/^(gap|ghante)\s*\|?\s*(\d+)/i);
    if (g) { gap = Number(g[2]); return; }
  });
  if (!times) { L.push('  "kitni baar | 3" aur "shuru | 08:00" lines do.'); return L.join('\n'); }
  const [sh, sm] = start.split(':').map(Number);
  const step = gap || Math.round(24 / times);
  L.push('  Din me: ' + times + ' baar | shuru: ' + start + ' | gap: ' + step + ' ghanta');
  for (let i = 0; i < times; i++) {
    const mins = sh * 60 + sm + i * step * 60;
    L.push('  Baar ' + (i + 1) + ': ' + String(Math.floor(((mins % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((mins % 60) + 60) % 60).padStart(2, '0'));
  }
  L.push('');
  L.push('Ye sirf waqt ka hisaab hai - kitni dawai aur kitni baar, wo doctor ka bataya hua hi maano. Mobile me alarm laga lo.');
  return L.join('\n');
});
