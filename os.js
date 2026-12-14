/* Zama OS - shell, dashboard, sections */
function seedLog() {
  save('tools', TOOLS.length);
  if (store('log', null)) return;
  addLog('Zama OS live hua - GitHub Pages per');
  addLog('Batch 1 ke 10 tools add hue');
  addLog('Dashboard me projects daale gaye');
}
var EXPECT_AUTOS = 0;
var COUNT_T0 = Date.now();
function toolTotal() { return (typeof AUTOS !== 'undefined' && AUTOS.length) ? AUTOS.length : TOOLS.length; }
function syncCount() {
  const n = toolTotal();
  const tag = document.getElementById('tag');
  if (tag) tag.textContent = n.toLocaleString('en-IN') + ' tools';
  const w = document.getElementById('countwarn');
  if (!w) return;
  if (EXPECT_AUTOS && n < EXPECT_AUTOS && Date.now() - COUNT_T0 > 8000) {
    w.textContent = 'Sirf ' + n.toLocaleString('en-IN') + ' tools load hue - ' + EXPECT_AUTOS.toLocaleString('en-IN') + ' hone chahiye. Kuch pack load nahi hua, isliye ginti adhuri hai. Page reload karo; phir bhi aisa ho to batao.';
    w.style.display = 'block';
  } else {
    w.style.display = 'none';
  }
}
function tabOf() { const raw = (location.hash || '#/').replace(/^#\/?/, ''); const p = raw.split('/'); return { tab: p[0] || 'dash', id: p[1] || '' }; }
function setTabs(tab) {
  document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === tab));
  syncCount();
}
function route() {
  const { tab, id } = tabOf();
  const app = $('#app'); app.innerHTML = ''; window.scrollTo(0, 0);
  setTabs(tab === 'chains' || tab === 'kaam' ? 'automate' : tab);
  if (tab === 'chains') { if (window.ZCHAIN) return ZCHAIN.mount(app, id); return; }
  if (tab === 'kaam') { if (window.ZCHAIN) return ZCHAIN.workPage(app); return; }
  if (tab === 'tools' && id) return renderTool(app, id);
  if (tab === 'tools') return renderTools(app);
  if (tab === 'project' && id) return renderProject(app, id);
  if (tab === 'projects') return renderProjects(app);
  if (tab === 'auto' && id) return renderAuto(app, id);
  if (tab === 'auto') return renderAutoList(app);
  if (tab === 'automate') return renderAutomate(app);
  if (tab === 'rules') return renderRules(app);
  if (tab === 'sites') return renderSites(app);
  if (tab === 'log') return renderLog(app);
  return renderDash(app);
}
function renderTool(app, id) {
  const t = TOOLS.find(x => x.id === id);
  if (!t) { location.hash = '#/tools'; return; }
  const back = h('a', 'back', '\u2190 Tools'); back.href = '#/tools'; app.appendChild(back);
  const tags = h('div'); tags.appendChild(h('span', 'pill', t.scale)); tags.appendChild(h('span', 'pill', t.kind)); app.appendChild(tags);
  const body = h('div'); app.appendChild(body); t.render(body);
}
function renderTools(app) {
  app.appendChild(h('h1', '', 'Tools'));
  app.appendChild(h('p', 'sub', TOOLS.length + ' batch-1 tools yahan hain, aur ' + toolTotal().toLocaleString('en-IN') + ' automations Automate tab me hain - wahan search box se naam ya kaam se dhoondo. Sab phone per chalte hain, koi login nahi.'));
  KIND_ORDER.forEach(kind => {
    const group = TOOLS.filter(t => t.kind === kind);
    if (!group.length) return;
    app.appendChild(h('h3', '', kind + ' \u00b7 ' + group.length));
    const grid = h('div', 'grid two');
    group.forEach(t => { const c = h('a', 'card'); c.href = '#/tools/' + t.id; c.appendChild(h('b', '', t.name)); c.appendChild(h('span', '', t.desc)); c.appendChild(h('i', 'pill', t.scale)); grid.appendChild(c); });
    app.appendChild(grid);
  });
}

const ROUTES = [
  { id: 'book', words: ['kitab', 'book', 'cover', 'details', 'library me daalna', 'metadata'], label: 'Book kit' },
  { id: 'pdf-preflight', words: ['pdf', 'file check', 'kharab file', '0 kb', 'preflight'], label: 'PDF preflight' },
  { id: 'category-suggest', words: ['category', 'section', 'kis section', 'darsi', 'ahkam'], label: 'Category suggest' },
  { id: 'dupes', words: ['duplicate', 'do baar', 'same kitab', 'repeat book'], label: 'Duplicate book finder' },
  { id: 'video', words: ['video', 'title', 'thumbnail', 'caption', 'shorts', 'reel'], label: 'Video kit' },
  { id: 'captions', words: ['caption batch', 'hashtag', 'caption'], label: 'Caption batch' },
  { id: 'hook-verdict', words: ['hook', 'shuruaat', 'pehle 3 second'], label: 'Hook verdict' },
  { id: 'topic-repeat', words: ['topic repeat', 'wahi topic', 'purana topic'], label: 'Topic repeat check' },
  { id: 'notes', words: ['notes', 'chapter', 'padhai', 'revision', 'sawal'], label: 'Chapter se notes' },
  { id: 'exam', words: ['exam', 'plan', 'timetable', 'padhna'], label: 'Exam plan' },
  { id: 'report', words: ['game', 'test', 'report', 'bug'], label: 'Game test report' },
  { id: 'regression-compare', words: ['regression', 'purane build', 'compare test'], label: 'Regression compare' },
  { id: 'msgs', words: ['message', 'whatsapp', 'reply', 'sms'], label: 'Message library' },
  { id: 'brief', words: ['aaj', 'brief', 'kya karna', 'today', 'kaam'], label: 'Daily brief' },
  { id: 'planner', words: ['upload', 'schedule', 'slot', 'kab daalna'], label: 'Upload planner' },
  { id: 'queue', words: ['queue', 'target', '50 books', '100 books'], label: 'Library queue' },
  { id: 'watcher', words: ['site', 'down', 'uptime', 'khuli hai'], label: 'Site watcher' },
  { id: 'secret-scan', words: ['secret', 'key leak', 'password', 'token'], label: 'Secret scan' },
  { id: 'changelog', words: ['changelog', 'commit', 'update list'], label: 'Build changelog' }
];
function brainPick(q) {
  const t = String(q || '').toLowerCase().trim();
  if (!t) return [];
  return ROUTES.map(r => { let s = 0; r.words.forEach(w => { if (t.includes(w)) s += w.length; }); return { r, s }; })
    .filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 3).map(x => x.r);
}

function brainAdvice(q) {
  const t = String(q || '').toLowerCase();
  const out = [];
  if (/build|bhej|publish|release|itch/.test(t)) {
    const reports = store('reports', []);
    if (!reports.length) out.push({ v: 'Faisla abhi nahi ho sakta', why: 'Koi test report save nahi hai. Pehle Game test report banao, phir raay dunga.', src: 'evidence: 0 reports' });
    else {
      const r = reports[0];
      const fails = (r.text.match(/FAIL/g) || []).length;
      const high = (r.text.match(/\[High\]/g) || []).length;
      out.push({ v: (fails || high) ? 'Abhi mat bhejo' : 'Bhej sakte ho', why: fails ? fails + ' area fail hain' + (high ? ' aur ' + high + ' high bug' : '') + ' - pehle wahi theek karo.' : 'Koi FAIL nahi, koi high bug nahi.', src: 'evidence: ' + r.d + ' report (' + r.v + ')' });
    }
  }
  if (/aaj|kaam|kya karun|kya karna|today|brief/.test(t)) {
    const b = briefItems();
    if (!b.length) out.push({ v: 'Aaj ka plan set nahi hai', why: 'Upload planner, Exam plan ya Library queue me kaam daalo.', src: 'evidence: 0 plans' });
    else { const left = b.filter(x => !x.ok); out.push({ v: left.length ? 'Pehle: ' + left[0].k : 'Sab ho gaya', why: left.length ? left[0].v : 'Aaj ke saare kaam done.', src: 'evidence: ' + b.length + ' sources' }); }
  }
  if (/library|kitab|book|target/.test(t)) {
    const q2 = store('queue', null);
    if (!q2) out.push({ v: 'Library ka hisaab nahi hai', why: 'Library queue kholo aur aaj ki kitabein daalo.', src: 'evidence: queue khali' });
    else { const left = Math.max(0, q2.target - (q2.day === today() ? q2.doneToday : 0)); out.push({ v: left ? left + ' books baaki' : 'Target poora', why: 'Aaj ' + q2.doneToday + ' hui, target ' + q2.target + '.', src: 'evidence: library queue' }); }
  }
  if (/site|down|khuli|uptime/.test(t)) {
    const s = store('siteResults', {}), urls = Object.keys(s);
    if (!urls.length) out.push({ v: 'Sites check nahi hui', why: 'Sites kholo, check apne aap chalega.', src: 'evidence: 0 checks' });
    else { const down = urls.filter(u => !s[u].ok); out.push({ v: down.length ? down.length + ' site band' : 'Sab sites theek', why: down.length ? down.join(', ') : urls.length + ' sites khuli hain.', src: 'evidence: last check' }); }
  }
  return out;
}

function renderBrain(app) {
  const wrap = h('div', 'box');
  wrap.appendChild(h('b', '', 'Brain - kya karna hai?'));
  const q = inp('Jaise: kitab ka cover banao, ya video ka caption, ya aaj ka kaam');
  wrap.appendChild(q);
  const out = h('div'); out.style.marginTop = '10px';
  wrap.appendChild(out);
  const go = h('button', 'btn sm', 'Batao kaunsa tool chalega'); go.type = 'button';
  const chips = h('div');
  ['kitab ready karo', 'video ka caption', 'pdf check karo', 'aaj ka kaam', 'test report', 'duplicate dhundo'].forEach(c => {
    const b = h('button', 'btn ghost sm', c); b.type = 'button';
    b.onclick = () => { q.value = c; go.click(); };
    chips.appendChild(b);
  });
  function run() {
    out.innerHTML = '';
    const picks = brainPick(q.value);
    if (!picks.length) {
      out.appendChild(h('div', 'muted', 'Samajh nahi aaya. Neeche se ek chuno, ya seedha Tools kholo.'));
      picks.push(ROUTES.find(r => r.id === 'brief'));
    }
    const main = picks[0];
    const card = h('a', 'card'); card.href = '#/tools/' + main.id;
    card.appendChild(h('b', '', 'Ye chalaunga: ' + main.label));
    card.appendChild(h('span', '', 'Dabao to khul jayega. Kuch apne aap nahi chalta.'));
    out.appendChild(card);
    const adv = brainAdvice(q.value);
    if (adv.length) {
      const ab = h('div'); ab.style.marginTop = '10px';
      ab.appendChild(h('b', '', 'Meri raay'));
      adv.forEach(a => {
        const c = h('div', 'box'); c.style.margin = '8px 0 0';
        const v = h('div', '', a.v); v.style.fontWeight = '700';
        const conf = /evidence: 0/.test(a.src) ? 'low' : 'high';
        const tag = h('span', 'pill ' + (conf === 'high' ? 'ok' : 'warn'), 'provider: local-rules \u00b7 confidence: ' + conf);
        c.appendChild(v); c.appendChild(tag); c.appendChild(h('div', 'muted', a.why)); c.appendChild(h('div', 'muted', a.src));
        ab.appendChild(c);
      });
      out.appendChild(ab);
    }
    const note = h('div', 'muted', 'Note: is waqt sirf ek provider chalu hai - local-rules, jo aapka data padh kar niyam lagata hai. AI model ka provider abhi joda nahi gaya. Jawab ka format wahi hai jo model provider dega (salah, confidence, evidence). Raay sirf salah hai, koi kaam apne aap nahi chalta.');
    note.style.marginTop = '8px';
    out.appendChild(note);
    if (picks.length > 1) {
      out.appendChild(h('div', 'muted', 'Agar galat ho to:'));
      picks.slice(1).forEach(p => { const a = h('a', 'pill', p.label); a.href = '#/tools/' + p.id; out.appendChild(a); });
    }
    addLog('Brain: "' + q.value.slice(0, 40) + '" -> ' + main.label);
  }
  go.onclick = run;
  q.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
  wrap.appendChild(chips); wrap.appendChild(go);
  app.appendChild(wrap);
}

function renderDash(app, projectsOnly) {
  seedLog();
  const items = store('dash', DASH);
  const live = items.filter(i => i.s === 'Live').length;
  const pending = items.filter(i => i.s === 'Pending').length;
  const broken = items.filter(i => i.s === 'Broken').length;
  const brief = briefItems();
  const todo = brief.filter(b => !b.ok).length;
  if (!projectsOnly) app.appendChild(h('h1', '', 'Dashboard'));
  if (!projectsOnly && window.ZCHAIN) { try { ZCHAIN.work(app); } catch (e) { } }
  app.appendChild(h('p', 'sub', 'Aapka poora system - projects, tools, automation aur sites ek jagah.'));
  const st = h('div', 'stat');
  if (!projectsOnly) [['Projects', items.length], ['Live', live], ['Tools', toolTotal().toLocaleString('en-IN')], ['Baaki', brief.length ? todo : '\u2014']].forEach(x => { const d = h('div'); d.appendChild(h('b', '', String(x[1]))); d.appendChild(h('span', '', x[0])); st.appendChild(d); });
  if (!projectsOnly) {
    const liveNames = items.filter(i => i.s === 'Live').map(i => i.n);
    const noLink = items.filter(i => i.s === 'Live' && !i.u).map(i => i.n);
    app.appendChild(h('p', 'muted', 'Projects ' + items.length + ' me se ' + live + ' live: ' + (liveNames.length ? liveNames.join(', ') : 'koi nahi') + '. ' + pending + ' pending, ' + broken + ' broken.'));
    app.appendChild(h('p', 'muted', 'Tools ' + toolTotal().toLocaleString('en-IN') + ' - wahi ginti jo Automate tab par hai.'));
    if (noLink.length) app.appendChild(h('p', 'muted', 'Link nahi hai: ' + noLink.join(', ') + ' - inka "Live" tumhare apne status par hai, site khud jaanch nahi kar sakti.'));
    if (!brief.length) app.appendChild(h('p', 'muted', 'Aaj baaki "\u2014" hai kyunki koi plan set nahi hai - Upload planner ya Exam plan banao, phir yahan ginti aayegi.'));
    else app.appendChild(h('p', 'muted', 'Baaki kaam ' + todo + ': ' + brief.map(b => b.k + ' - ' + b.v).join(' | ')));
  }
  app.appendChild(st);
  if (!projectsOnly) renderBrain(app);
  if (!projectsOnly) app.appendChild(h('h3', '', 'Aaj ka kaam'));
  if (!projectsOnly && !brief.length) {
    app.appendChild(h('div', 'empty', 'Brief khali hai. Upload planner, Exam plan ya Library queue me apna kaam daalo - phir dashboard roz batayega kya karna hai.'));
  } else if (!projectsOnly) {
    brief.forEach(b => {
      const c = h('a', 'proj'); c.href = b.go;
      const top = h('div', 'top'); top.appendChild(h('b', '', b.k));
      const s = h('span', 'st ' + (b.ok ? 'live' : 'pending'), b.ok ? 'Done' : 'Baaki'); top.appendChild(s);
      c.appendChild(top); c.appendChild(h('div', 'note', b.v)); app.appendChild(c);
    });
  }
  app.appendChild(h('h3', '', 'Projects \u00b7 ' + items.length));
  if (!projectsOnly) { const pl = h('a', 'btn ghost sm', 'Poora projects view'); pl.href = '#/projects'; pl.style.marginBottom = '10px'; app.appendChild(pl); }
  items.forEach((it, idx) => {
    const card = h('div', 'proj');
    const top = h('div', 'top');
    const nm = h('a', '', it.n); nm.href = '#/project/' + slug(it.n); nm.style.color = 'var(--text)'; nm.style.fontWeight = '600'; top.appendChild(nm);
    const s = sel(['Live', 'Pending', 'Broken', 'Paused']);
    s.value = it.s; s.style.width = '110px'; s.style.flex = '0 0 110px'; s.style.fontSize = '12px'; s.style.padding = '6px 8px';
    s.onchange = () => { const a = store('dash', DASH); a[idx].s = s.value; save('dash', a); route(); };
    top.appendChild(s); card.appendChild(top);
    if (it.note) card.appendChild(h('div', 'note', it.note));
    const acts = h('div'); acts.style.marginTop = '8px';
    if (it.u) { const a2 = h('a', 'btn ghost sm', 'Kholo'); a2.href = it.u; a2.target = '_blank'; a2.rel = 'noopener'; acts.appendChild(a2); }
    const note = h('button', 'btn ghost sm', 'Note badlo'); note.type = 'button';
    note.onclick = () => { const v = prompt('Aage kya karna hai?', it.note || ''); if (v !== null) { const a = store('dash', DASH); a[idx].note = v; save('dash', a); route(); } };
    acts.appendChild(note); card.appendChild(acts);
    app.appendChild(card);
  });
  const add = h('button', 'btn ghost', '+ Naya project'); add.type = 'button';
  add.onclick = () => { const n = prompt('Project ka naam?'); if (!n) return; const u = prompt('Link (khali chhod sakte ho)') || ''; const a = store('dash', DASH); a.push({ n, u, s: 'Pending', note: '' }); save('dash', a); route(); };
  app.appendChild(add);
  if (broken) app.appendChild(h('p', 'muted', broken + ' project broken hai - status badal kar Live karo jab theek ho jaye.'));
  save('summary', { live: live, pending: pending, broken: broken, tools: toolTotal(), todo: todo, projects: items.length, plans: !!(store('plan', null) || store('examPlan', null) || store('queue', null)), at: Date.now() });
}

const PLANNED = [
  { n: 'Roman spelling line', why: 'Urdu se Roman transliteration engine chahiye' },
  { n: 'Search gap list', why: 'library ke search log ka access chahiye' },
  { n: 'Unfinished readers', why: 'reader-progress data backend se chahiye' },
  { n: 'Ratio check after upload', why: 'uploaded video ka metadata chahiye' },
  { n: 'Three-platform status', why: 'Instagram ka free API nahi - manual tick chahiye' },
  { n: 'Source gap', why: 'agle batch me' },
  { n: 'Source ledger', why: 'episode data ka record chahiye' },
  { n: 'Build changelog', why: 'agle batch me' },
  { n: 'Formula extract', why: 'agle batch me' },
  { n: 'Redirect chain', why: 'browser cross-origin redirects nahi padh sakta - server chahiye' },
  { n: 'OG preview check', why: 'cross-origin page fetch block hai - server chahiye' },
  { n: 'Mixed content', why: 'cross-origin page fetch block hai - server chahiye' },
  { n: 'Backup age check', why: 'agle batch me (folder picker)' }
];


const PROJECT_WORK = {
  'Husaini Library': { live: ['pdf-preflight', 'category-suggest', 'post-draft', 'curriculum-gaps', 'section-zero', 'weekly-report', 'dupes'], pending: ['Search gap list - search log chahiye', 'Unfinished readers - reader data chahiye'] },
  'Husaini Library (Vercel copy)': { live: ['weekly-report'], pending: ['Deploy limit ka status - Vercel API chahiye'] },
  'Ahkam Seekho': { live: ['video', 'topic-repeat', 'hook-verdict', 'planner', 'post-draft'], pending: ['Ratio check - video metadata chahiye', 'Three-platform status - Instagram API nahi'] },
  'Islam Ki Tareekh': { live: ['scene-timing', 'hook-verdict'], pending: ['Source ledger - episode data chahiye', 'Source gap'] },
  'Street Empire': { live: ['report', 'regression-compare'], pending: ['Changelog - commits chahiye'] },
  'Padhai Class 10': { live: ['notes', 'exam', 'weak-topics', 'paper-time-plan'], pending: ['Formula extract', 'Backup age check'] },
  'Zama Designs': { live: ['msgs'], pending: ['Quote/invoice - naya tool banana hai'] },
  'Jarvis': { live: [], pending: ['Paused hai - kuch nahi chal raha'] },
  'Zama Share': { live: [], pending: ['Pehle iska kaam tay karna hai'] },
  'Zama Studio': { live: [], pending: ['Project ke andar ke kaam abhi Zama OS me nahi'] },
  'Zama Work Hub': { live: ['brief', 'dash'], pending: [] },
  'The Royal Cafe': { live: [], pending: [] },
  'Bio site': { live: ['watcher'], pending: [] },
  '@themoralstory_ai': { live: [], pending: ['Paused hai - kuch nahi chal raha'] }
};

const PROJECT_CONTROLS = {
  'Husaini Library': ['Nayi kitab library per publish karna - admin login chahiye', 'Book delete karna - admin login chahiye'],
  'Husaini Library (Vercel copy)': ['Vercel deploy chalana - token chahiye'],
  'Ahkam Seekho': ['Seedha YouTube/Instagram per upload - platform login chahiye', 'Reel delete karna - platform login chahiye'],
  'Islam Ki Tareekh': ['Video upload karna - platform login chahiye'],
  'Street Empire': ['Naya build itch.io per daalna - butler login chahiye'],
  'Padhai Class 10': [],
  'Zama Designs': ['Client ko message bhejna - WhatsApp approval chahiye'],
  'Jarvis': ['Paused hai - control jaan-boojh kar band hai'],
  'Zama Share': ['Pehle iska kaam tay karna hai'],
  'Zama Studio': ['Andar ke kaam abhi Zama OS me nahi'],
  'Zama Work Hub': [],
  'The Royal Cafe': ['Site edit karna - admin login chahiye'],
  'Bio site': ['Naya page publish karna - GitHub token chahiye'],
  '@themoralstory_ai': ['Paused hai - control jaan-boojh kar band hai']
};

function toolName(id) { const t = TOOLS.find(x => x.id === id) || AUTOS.find(a => a.id === id); return t ? t.name : id; }
function renderProject(app, key) {
  const items = store('dash', DASH);
  const p = items.find(x => slug(x.n) === key);
  if (!p) { location.hash = '#/projects'; return; }
  const back = h('a', 'back', '\u2190 Projects'); back.href = '#/projects'; app.appendChild(back);
  app.appendChild(h('h2', '', p.n));
  const tags = h('div'); tags.appendChild(h('span', 'pill ' + (p.s === 'Live' ? 'ok' : p.s === 'Broken' ? 'bad' : 'warn'), p.s)); app.appendChild(tags);
  if (p.note) app.appendChild(h('p', 'sub', p.note));
  if (p.u) { const a = h('a', 'btn ghost sm', 'Site kholo'); a.href = p.u; a.target = '_blank'; a.rel = 'noopener'; app.appendChild(a); }
  const w = PROJECT_WORK[p.n] || { live: [], pending: [] };
  app.appendChild(h('h3', '', 'Zama OS me chalne wale kaam \u00b7 ' + w.live.length));
  if (!w.live.length) app.appendChild(h('div', 'empty', 'Is project ka koi kaam Zama OS me nahi chal raha.'));
  w.live.forEach(id => { const c = h('a', 'card'); c.href = '#/tools/' + id; c.appendChild(h('b', '', toolName(id))); c.appendChild(h('span', '', 'Yahin chalta hai - dabao aur chalao')); app.appendChild(c); });
  app.appendChild(h('h3', '', 'Pending integration \u00b7 ' + w.pending.length));
  if (!w.pending.length) app.appendChild(h('p', 'muted', 'Kuch pending nahi.'));
  w.pending.forEach(t => app.appendChild(h('div', 'muted', '\u2022 ' + t)));
  if (!p.u) app.appendChild(h('p', 'muted', 'Is project ka public link mere paas verify nahi hai, isliye link nahi diya.'));
  app.appendChild(h('h3', '', 'Control'));
  const ctl = h('div', 'box');
  const stRow = h('div', 'row');
  const s2 = sel(['Live', 'Pending', 'Broken', 'Paused']); s2.value = p.s;
  s2.onchange = () => { const a = store('dash', DASH); const t = a.find(x => slug(x.n) === key); t.s = s2.value; save('dash', a); addLog('Status badla: ' + p.n + ' -> ' + s2.value); route(); };
  stRow.appendChild(field('Status', s2));
  const nIn = inp('Aage kya karna hai?'); nIn.value = p.note || '';
  const nBtn = h('button', 'btn ghost sm', 'Note save'); nBtn.type = 'button';
  nBtn.onclick = () => { const a = store('dash', DASH); const t = a.find(x => slug(x.n) === key); t.note = nIn.value; save('dash', a); addLog('Note update: ' + p.n); route(); };
  stRow.appendChild(field('Note', nIn)); ctl.appendChild(stRow); ctl.appendChild(nBtn);
  if (p.u) {
    const chk = h('button', 'btn ghost sm', 'Site check karo'); chk.type = 'button';
    const res = h('div', 'muted'); res.style.marginTop = '8px';
    chk.onclick = async () => {
      chk.disabled = true; res.textContent = 'Check ho raha hai...';
      let ok = false;
      try { const c = new AbortController(); const to = setTimeout(() => c.abort(), 9000); await fetch(p.u, { mode: 'no-cors', cache: 'no-store', signal: c.signal }); clearTimeout(to); ok = true; } catch (e) { ok = false; }
      const r = store('siteResults', {}); r[p.u] = { ok, t: Date.now() }; save('siteResults', r);
      addLog('Site check: ' + p.n + ' - ' + (ok ? 'khuli hai' : 'nahi khuli'));
      res.textContent = ok ? 'Khuli hai (' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ')' : 'Nahi khuli';
      chk.disabled = false;
    };
    ctl.appendChild(chk); ctl.appendChild(res);
  }
  const logIn = inp('Kya hua? (log me likhne ke liye)');
  const logBtn = h('button', 'btn ghost sm', 'Log me likho'); logBtn.type = 'button';
  logBtn.onclick = () => { if (!logIn.value.trim()) return; addLog(p.n + ': ' + logIn.value.trim()); logIn.value = ''; logBtn.textContent = 'Likh diya'; setTimeout(() => logBtn.textContent = 'Log me likho', 1200); };
  ctl.appendChild(logIn); ctl.appendChild(logBtn);
  app.appendChild(ctl);
  const pend = PROJECT_CONTROLS[p.n] || [];
  app.appendChild(h('h3', '', 'Controls jo abhi nahi chal sakte \u00b7 ' + pend.length));
  if (!pend.length) app.appendChild(h('p', 'muted', 'Sab control jo yahan ban sakte the, ban gaye.'));
  pend.forEach(t => app.appendChild(h('div', 'muted', '\u2022 ' + t)));
}

function renderProjects(app) {
  app.appendChild(h('h1', '', 'Projects'));
  app.appendChild(h('p', 'sub', 'Har project, uska status aur link. Status badalne se kuch chalta ya rukta nahi.'));
  const back = h('a', 'back', '\u2190 Dashboard'); back.href = '#/'; app.appendChild(back);
  renderDash(app, true);
}
function renderAutomate(app) {
  app.appendChild(h('h1', '', 'Automations'));
  app.appendChild(h('p', 'sub', 'Jo kaam khud chalte hain, ya jo aapke liye khud hisaab rakhte hain.'));
  app.appendChild(h('p', 'muted', 'Automation ka input isi page par rehta hai - koi server par nahi jata.'));
  if (window.ZCHAIN) { try { ZCHAIN.section(app); } catch (e) { } }
  if (window.ZUI) { try { app.appendChild(ZUI.searchBlock(app)); } catch (e) { } }
  const plan = store('plan', null), exam = store('examPlan', null), sites = store('siteResults', {});
  const cards = [
    { id: 'planner', n: 'Upload planner', t: 'software', d: 'Har video ki date aur time tay karta hai. Roz batata hai kaunsi video daalni hai.', state: plan ? plan.items.filter(i => !i.done).length + ' uploads baaki' : 'abhi koi plan nahi' },
    { id: 'exam', n: 'Exam plan', t: 'software', d: 'Exam ki tareekh se peeche ginti karke roz ka chapter tay karta hai.', state: exam ? exam.items.filter(i => i.done).length + '/' + exam.items.length + ' chapter ho gaye' : 'abhi koi plan nahi' },
    { id: 'watcher', n: 'Site watcher', t: 'system', d: 'Sites section kholne per har site apne aap check hoti hai aur log me likh deta hai.', state: Object.keys(sites).length ? Object.keys(sites).length + ' sites ka record hai' : 'abhi check nahi hua' },
    { id: 'brief', n: 'Daily brief', t: 'system', d: 'Sab tools ka hisaab jod kar ek list banata hai - aaj kya karna hai.', state: briefItems().filter(b => !b.ok).length + ' kaam baaki' }
  ];
  cards.forEach(c => {
    const card = h('div', 'proj');
    const top = h('div', 'top'); top.appendChild(h('b', '', c.n)); top.appendChild(h('span', 'st ' + (c.state.includes('baaki') ? 'pending' : 'live'), c.t)); card.appendChild(top);
    card.appendChild(h('div', 'note', c.d));
    card.appendChild(h('div', 'muted', 'Halat: ' + c.state));
    const go = h('a', 'btn ghost sm', 'Kholo'); go.href = '#/tools/' + c.id; go.style.marginTop = '8px'; card.appendChild(go);
    app.appendChild(card);
  });
  const st = h('div', 'stat');
  [['Live automations', AUTOS.length], ['Written in catalogue', 116], ['Not written yet', 884]].forEach(x => { const d = h('div'); d.appendChild(h('b', '', String(x[1]))); d.appendChild(h('span', '', x[0])); st.appendChild(d); });
  app.appendChild(st);
  app.appendChild(h('h3', '', 'Batch automations (live) \u00b7 ' + AUTOS.length));
  app.appendChild(h('p', 'muted', 'Ek baar me poora kaam: list paste karo, saaf result mil jata hai.'));
  const grid = h('div', 'grid two');
  AUTOS.forEach(a => { const c = h('a', 'card'); c.href = '#/auto/' + a.id; c.appendChild(h('b', '', a.name)); c.appendChild(h('span', '', a.desc)); c.appendChild(h('i', 'pill', 'automation')); grid.appendChild(c); });
  app.appendChild(grid);
  app.appendChild(h('h3', '', 'Planned in catalogue \u00b7 ' + (PLANNED.length + 30) + ' (installment 1 ke baaki ' + PLANNED.length + ' + installment 2 ke 30)'));
  app.appendChild(h('p', 'muted', 'Ye abhi bane nahi hain. Har ek ke saamne wajah likhi hai.'));
  PLANNED.forEach(p => {
    const row = h('div', 'tick');
    row.appendChild(h('span', '', p.n)).style.flex = '1';
    row.appendChild(h('span', 'pill', 'planned'));
    const why = h('div', 'muted', p.why); why.style.flex = '0 0 100%'; why.style.fontSize = '12px';
    const wrap = h('div'); wrap.appendChild(row); wrap.appendChild(why);
    app.appendChild(wrap);
  });
  app.appendChild(h('h3', '', 'Catalogue ke categories'));
  const CATS_LIST = [['Husaini Library', 30], ['Ahkam Seekho', 14], ['Islam Ki Tareekh', 10], ['Street Empire', 9], ['Padhai Class 10', 10], ['Developer workflow', 15], ['Sites aur uptime', 10], ['Zama Designs', 5], ['WhatsApp aur messages', 5], ['Data aur security', 6], ['AI workflow (review ke saath)', 6], ['App aur website banana', 15], ['Launch ke baad manage karna', 15]];
  const catGrid = h('div');
  CATS_LIST.forEach(c => catGrid.appendChild(h('span', 'pill', c[0] + ' \u00b7 ' + c[1])));
  app.appendChild(catGrid);
  app.appendChild(h('p', 'muted', 'Catalogue 116 rows likhe ja chuke hain; in me se 17 live hain. Baaki planned.'));
  app.appendChild(h('h3', '', 'Apne aap kya hota hai'));
  app.appendChild(h('div', 'box')).appendChild(h('pre', '', '1. Dashboard kholte hi aaj ka brief banta hai\n2. Sites kholte hi saari sites check hoti hain\n3. Har save log me likha jata hai\n4. Upload planner due uploads khud gin kar batata hai'));
}
function renderSites(app) {
  app.appendChild(h('h1', '', 'Sites'));
  app.appendChild(h('p', 'sub', 'Aapki saari websites ki halat. Check khud chalta hai jab ye page khulta hai.'));
  const body = h('div'); app.appendChild(body);
  const w = TOOLS.find(t => t.id === 'watcher'); if (w) w.render(body);
}
function renderLog(app) {
  app.appendChild(h('h1', '', 'Log'));
  app.appendChild(h('p', 'sub', 'Kya badla aur kab - sab apne aap likha jata hai.'));
  app.appendChild(h('p', 'muted', 'Dhyan do: ye log sirf isi browser me save hota hai. Zama OS ke paas apna server nahi hai, isliye doosre phone ya browser me ye list khaali milegi.'));
  const l = store('log', []);
  if (!l.length) { app.appendChild(h('div', 'empty', 'Abhi kuch nahi hua.')); return; }
  const box2 = h('div', 'box');
  l.forEach(e => {
    const r = h('div', 'logrow');
    const d = new Date(e.t);
    r.appendChild(h('time', '', d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })));
    r.appendChild(h('span', '', e.x));
    box2.appendChild(r);
  });
  app.appendChild(box2);
  const clr = h('button', 'btn ghost sm', 'Log saaf karo'); clr.type = 'button';
  clr.onclick = () => { save('log', []); route(); };
  app.appendChild(clr);
}
if (/[?&]embed=1/.test(location.search)) document.body.classList.add('embed');
window.addEventListener('hashchange', route);

(function () {
  var n = 0;
  var iv = setInterval(function () { syncCount(); if (++n > 25) clearInterval(iv); }, 800);
  window.addEventListener('load', syncCount);
})();
