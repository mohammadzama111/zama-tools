/* Zama Tools - automating: upload planner, site watcher, exam plan */
function pad(n) { return String(n).padStart(2, '0'); }
function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function addDays(d, n) { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
function niceDate(s) { const d = new Date(s + 'T00:00:00'); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }

/* ---------- Upload planner ---------- */
reg('planner', 'Upload planner', 'Automating work', 'software', 'Ready videos ki list do - kaunsi video kis din kis waqt jayegi, aaj kya due hai.', box2 => {
  box2.appendChild(h('h2', '', 'Upload planner'));
  const ch = sel(['Ahkam Seekho', 'Islam Ki Tareekh', 'Dono channels']);
  const slots = inp('Slots (comma se)'); slots.value = '08:50, 12:00, 18:45';
  const days = inp('Kitne din ka plan', 'number'); days.value = '7';
  const vids = ta('Ek line me ek video ka naam\nHUKM 25 - Wuzu ke wajibat\nHUKM 26 - Namaz ke arkan', 6);
  box2.appendChild(field('Channel', ch));
  const r1 = h('div', 'row'); r1.appendChild(field('Roz ke slots', slots)); r1.appendChild(field('Din', days)); box2.appendChild(r1);
  box2.appendChild(field('Ready videos (ek line me ek)', vids));
  const go = h('button', 'btn', 'Plan banao'); go.type = 'button'; box2.appendChild(go);
  const out = h('div', 'out'); box2.appendChild(out);
  function renderPlan() {
    const plan = store('plan', null); out.innerHTML = '';
    if (!plan) { out.appendChild(h('p', 'muted', 'Abhi koi plan nahi. Upar list daal kar Plan banao dabao.')); return; }
    const left = plan.items.filter(i => !i.done).length;
    const todayItems = plan.items.filter(i => i.date === today());
    out.appendChild(h('h3', '', 'Aaj due (' + todayItems.length + ')'));
    if (!todayItems.length) out.appendChild(h('p', 'muted', 'Aaj ke liye kuch due nahi.'));
    todayItems.forEach(it => out.appendChild(itemRow(it, renderPlan)));
    out.appendChild(h('h3', '', 'Poora plan - ' + left + ' baaki / ' + plan.items.length));
    let lastDate = '';
    plan.items.forEach(it => {
      if (it.date !== lastDate) { lastDate = it.date; const lab = h('div', 'muted', niceDate(it.date)); lab.style.margin = '10px 0 4px'; out.appendChild(lab); }
      out.appendChild(itemRow(it, renderPlan, true));
    });
  }
  function itemRow(it, refresh, compact) {
    const li = h('div', 'tick');
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!it.done;
    cb.onchange = () => { const p = store('plan', null); const x = p.items.find(y => y.id === it.id); x.done = cb.checked; save('plan', p); refresh(); };
    li.appendChild(cb);
    const t = h('span', '', (compact ? it.time + ' \u00b7 ' : '') + it.title); t.style.flex = '1'; t.style.opacity = it.done ? '.5' : '1';
    li.appendChild(t);
    return li;
  }
  go.onclick = () => {
    const list = vids.value.split('\n').map(s => s.trim()).filter(Boolean);
    const times = slots.value.split(',').map(s => s.trim()).filter(Boolean);
    if (!list.length || !times.length) return;
    const n = Math.max(1, parseInt(days.value, 10) || 7);
    const items = []; let i = 0; let k = 0;
    for (let d = 0; d < n && i < list.length; d++) {
      for (let s = 0; s < times.length && i < list.length; s++) {
        items.push({ id: 'p' + Date.now() + '-' + (k++), title: list[i++], date: ds(addDays(new Date(), d)), time: times[s], done: false });
      }
    }
    save('plan', { channel: ch.value, items });
    renderPlan();
  };
  renderPlan();
});

/* ---------- Site watcher ---------- */
const DEFAULT_SITES = [
  { n: 'Husaini Library (EdgeOne)', u: 'https://zama-shai-book-library.edgeone.app/' },
  { n: 'Husaini Library (Vercel)', u: 'https://zama-shia-book-library.vercel.app/' },
  { n: 'Bio site', u: 'https://mohammadzama111.github.io/' }
];
reg('watcher', 'Site watcher', 'Automating work', 'system', 'Aapki saari websites ek jagah - check karo kaunsi khuli hai aur kaunsi band.', box2 => {
  box2.appendChild(h('h2', '', 'Site watcher'));
  const out = h('div', 'out'); box2.appendChild(out);
  const go = h('button', 'btn', 'Abhi check karo'); go.type = 'button'; box2.appendChild(go);
  const addWrap = h('div', 'row'); const nw = inp('Site ka naam'), uw = inp('https://...');
  const add = h('button', 'btn ghost', 'Add karo'); add.type = 'button';
  addWrap.appendChild(nw); addWrap.appendChild(uw); addWrap.appendChild(add);
  box2.appendChild(h('h3', '', 'Nayi site jodo')); box2.appendChild(addWrap);
  function render() {
    const sites = store('sites', DEFAULT_SITES), res = store('siteResults', {});
    out.innerHTML = '';
    sites.forEach((s, idx) => {
      const r = res[s.u];
      const li = h('div', 'tick');
      const pill = h('span', 'pill ' + (!r ? '' : r.ok ? 'ok' : 'bad'), !r ? 'check nahi hua' : r.ok ? 'khuli hai' : 'band / nahi khuli');
      const a = h('a', '', s.n); a.href = s.u; a.target = '_blank'; a.rel = 'noopener'; a.style.flex = '1';
      li.appendChild(a); li.appendChild(pill);
      if (r) li.appendChild(h('span', 'muted', new Date(r.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })));
      const del = h('button', 'btn ghost sm', '\u00d7'); del.type = 'button';
      del.onclick = () => { const st = store('sites', DEFAULT_SITES).filter(x => x.u !== s.u); save('sites', st); render(); };
      li.appendChild(del);
      out.appendChild(li);
    });
    out.appendChild(h('p', 'muted', 'Check sirf ye batata hai ki site aapke phone se khul rahi hai ya nahi. Andar ka error (jaise book load na hona) isse pata nahi chalta - uske liye site khol kar dekho.'));
  }
  go.onclick = async () => {
    const sites = store('sites', DEFAULT_SITES), res = store('siteResults', {});
    go.disabled = true; go.textContent = 'Check ho raha hai...';
    for (const s of sites) {
      let ok = false;
      try {
        const c = new AbortController(); const to = setTimeout(() => c.abort(), 9000);
        await fetch(s.u, { mode: 'no-cors', cache: 'no-store', signal: c.signal });
        clearTimeout(to); ok = true;
      } catch (e) { ok = false; }
      res[s.u] = { ok, t: Date.now() };
    }
    save('siteResults', res); go.disabled = false; go.textContent = 'Abhi check karo'; render();
  };
  add.onclick = () => {
    if (!uw.value.trim()) return;
    const st = store('sites', DEFAULT_SITES);
    st.push({ n: nw.value.trim() || uw.value.trim(), u: uw.value.trim() });
    save('sites', st); nw.value = ''; uw.value = ''; render();
  };
  render();
});

/* ---------- Exam plan ---------- */
reg('exam', 'Exam plan', 'Automating work', 'software', 'Exam ki tareekh do - roz ka portion khud ban jayega, aaj ka kaam saaf dikhega.', box2 => {
  box2.appendChild(h('h2', '', 'Exam plan'));
  const ex = inp('', 'date');
  const mins = inp('Roz kitne minute', 'number'); mins.value = '60';
  const chaps = ta('Ek line me ek chapter / lesson\nMath: Lesson 1 - Real Numbers\nMath: Lesson 2 - Polynomials\nScience: Chapter 1', 8);
  const r1 = h('div', 'row'); r1.appendChild(field('Exam ki tareekh', ex)); r1.appendChild(field('Roz ke minute', mins)); box2.appendChild(r1);
  box2.appendChild(field('Chapters (ek line me ek)', chaps));
  const go = h('button', 'btn', 'Plan banao'); go.type = 'button'; box2.appendChild(go);
  const out = h('div', 'out'); box2.appendChild(out);
  function render() {
    const p = store('examPlan', null); out.innerHTML = '';
    if (!p) { out.appendChild(h('p', 'muted', 'Pehle plan banao.')); return; }
    const study = p.items.filter(i => !i.rev), revs = p.items.length - study.length;
    const done = study.filter(i => i.done).length;
    const top = h('div', 'box');
    top.appendChild(h('b', '', study.length + ' chapters \u00b7 ' + done + ' ho gaye \u00b7 exam ' + niceDate(p.exam) + (revs ? ' \u00b7 ' + revs + ' revision din' : '')));
    const bar = h('div', 'bar'); const fill = h('i'); fill.style.width = Math.round(done / Math.max(1, study.length) * 100) + '%'; bar.appendChild(fill); top.appendChild(bar);
    out.appendChild(top);
    const todays = p.items.filter(i => i.date === today());
    out.appendChild(h('h3', '', 'Aaj ka portion (' + todays.length + ')'));
    if (!todays.length) out.appendChild(h('p', 'muted', 'Aaj ke liye kuch nahi - ya plan khatam ho gaya, ya aaj rest day hai.'));
    const row = it => {
      const li = h('div', 'tick'); const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!it.done;
      cb.onchange = () => { const q = store('examPlan', null); q.items.find(z => z.id === it.id).done = cb.checked; save('examPlan', q); render(); };
      li.appendChild(cb); const s = h('span', '', it.ch); s.style.flex = '1'; s.style.opacity = it.done ? '.5' : '1'; li.appendChild(s);
      li.appendChild(h('span', 'muted', it.mins + ' min')); return li;
    };
    todays.forEach(it => out.appendChild(row(it)));
    out.appendChild(h('h3', '', 'Poora plan'));
    let last = '';
    p.items.forEach(it => {
      if (it.date !== last) { last = it.date; const lab = h('div', 'muted', niceDate(it.date)); lab.style.margin = '10px 0 4px'; out.appendChild(lab); }
      out.appendChild(row(it));
    });
  }
  go.onclick = () => {
    const list = chaps.value.split('\n').map(s => s.trim()).filter(Boolean);
    const exam = ex.value; if (!list.length || !exam) { return; }
    const perDay = Math.max(1, parseInt(mins.value, 10) || 60);
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end = new Date(exam + 'T00:00:00');
    const total = Math.floor((end - start) / 86400000);
    if (!(total > 0)) {
      save('examPlan', null); render();
      out.appendChild(h('p', 'muted', 'Exam ki tareekh aaj ya usse pehle hai - aage ki koi tareekh daalo.'));
      return;
    }
    const perDayCount = Math.max(1, Math.ceil(list.length / total));
    const studyDays = Math.ceil(list.length / perDayCount);
    const revDays = Math.max(0, total - studyDays);
    const recapPer = revDays === 0 ? Math.max(1, Math.floor(perDay * 0.2 / perDayCount)) : 0;
    const chapterMins = Math.max(1, Math.floor((perDay - recapPer * perDayCount) / perDayCount));
    const items = []; let i = 0, d = 0, k = 0;
    while (i < list.length) {
      const day = ds(addDays(start, d));
      const chunk = list.slice(i, i + perDayCount); i += perDayCount;
      chunk.forEach(c => items.push({ id: 'e' + Date.now() + '-' + (k++), ch: c, date: day, mins: chapterMins, done: false }));
      d++; if (d > 400) break;
    }
    const half = Math.max(1, Math.ceil(list.length / 2));
    for (let r = 0; r < revDays; r++) {
      const day = ds(addDays(start, studyDays + r));
      let ch;
      if (r === revDays - 1) ch = 'Revision - sab chapters: ' + list.join(', ');
      else {
        const s = (r * half) % list.length; const part = [];
        for (let q = 0; q < half; q++) part.push(list[(s + q) % list.length]);
        ch = 'Revision - ' + part.join(', ');
      }
      if (ch.length > 110) ch = ch.slice(0, 107) + '...';
      items.push({ id: 'e' + Date.now() + '-r' + r, ch: ch, date: day, mins: perDay, done: false, rev: true });
    }
    save('examPlan', { exam, items });
    render();
    if (!revDays) out.appendChild(h('p', 'muted', total === 1 ? 'Kal exam hai - aaj hi sab karna hoga, alag revision din nahi hai. Har chapter ke baad ' + recapPer + ' minute dohrao.' : 'Revision ke liye din nahi bacha - roz jo padha use agle din 10 minute dohrao.'));
    if (perDayCount >= 3) out.appendChild(h('p', 'muted', 'Is waqt me ' + perDayCount + ' chapters roz padhne padenge - poora syllabus gahrai se nahi ho payega. Jo chapters sabse zaroori hain unhe pehle karo.'));
  };
  render();
});
