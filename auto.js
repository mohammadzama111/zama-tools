/* Zama OS - batch automations (each one runs a whole job, no keys) */
const AUTOS = [];
function auto(id, name, desc, run) { AUTOS.push({ id, name, desc, run }); }
function lines(v) { return String(v).split('\n').map(s => s.trim()).filter(Boolean); }
function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\u0900-\u097f]+/g, ' ').trim(); }

auto('names', 'Book file names', 'Titles ki list do - har book ka saaf file name ban jayega (category--title--author.pdf).', v => {
  return lines(v).map(l => {
    const p = l.split('|').map(x => x.trim());
    const cat = p[2] || 'darsi', t = p[0] || '', a = p[1] || '';
    return slug(cat) + '--' + slug(t) + (a ? '--' + slug(a) : '') + '.pdf';
  }).join('\n');
});
const JOINERS = new Set(['al', 'ul', 'un', 'el', 'e', 'bin', 'ibn', 'ki', 'ka', 'ke', 'the', 'of', 'aur', 'wa']);
function toks(t) { return new Set(norm(t).split(' ').filter(w => w.length > 1 && !JOINERS.has(w))); }
function sim(a, b) {
  let common = 0; a.forEach(w => { if (b.has(w)) common++; });
  const j = common / Math.max(1, a.size + b.size - common);
  if (j >= 0.6) return j;
  // same words, one side has extra words (jild 1, part 2 etc.)
  const small = a.size <= b.size ? a : b, big = a.size <= b.size ? b : a;
  let all = true; small.forEach(w => { if (!big.has(w)) all = false; });
  return all && small.size >= 2 ? 0.75 : j;
}
auto('dupes', 'Duplicate book finder', 'Library ki titles paste karo - milti julti (duplicate) kitabein pakad kar dikha dega.', v => {
  const items = lines(v); const out = []; const seen = [];
  items.forEach(t => {
    const nt = toks(t); if (!nt.size) return;
    let hit = null, best = 0;
    for (const s of seen) { const sc = sim(nt, s.nt); if (sc >= 0.6 && sc > best) { best = sc; hit = s; } }
    if (hit) out.push('SAME (' + Math.round(best * 100) + '%): "' + t + '"  ~  "' + hit.t + '"');
    else seen.push({ t, nt });
  });
  return out.length ? out.join('\n') + '\n\n' + out.length + ' jodi mili - ek rakho, doosri hatao.' : 'Koi duplicate nahi mila (' + items.length + ' titles check kiye).';
});
auto('captions', 'Caption batch', 'Ek line me ek topic - har topic ka Instagram caption + hashtags ek saath.', v => {
  return lines(v).map((t, i) => '### ' + (i + 1) + '. ' + t + '\n' + captionSet(t, 'Ahkam Seekho').caption).join('\n\n');
});
auto('descs', 'Book descriptions', 'Title|Author|Category|Pages - har book ka site description aur keywords ban jayenge.', v => {
  return lines(v).map(l => {
    const p = l.split('|').map(x => x.trim());
    const t = p[0] || '', a = p[1] || '', c = p[2] || 'Darsi', pg = p[3] || '';
    return t + (a ? ' \u2014 ' + a : '') + '\n' + c + ' section me' + (pg ? ', ' + pg + ' pages' : '') + '. Husaini Library per muft padhein aur download karein.\nKeywords: ' + [c.toLowerCase(), 'shia', 'islamic book'].concat(keywords(t + ' ' + a, 3)).join(', ');
  }).join('\n\n');
});
auto('titles', 'Title checker', 'Apne purane titles paste karo - score aur kamzoriyan, ek-ek line me.', v => {
  return lines(v).map(t => { const s = titleScore(t); return s.score + '/100  ' + t + '\n    ' + s.notes.slice(0, 2).join(' | '); }).join('\n');
});
auto('csv', 'CSV cleaner', 'CSV paste karo - extra space hat jayenge, duplicate lines hat jayengi, saaf CSV milega.', v => {
  const rows = lines(v).map(r => r.split(',').map(c => c.trim().replace(/^"|"$/g, '')));
  const seen = new Set(); const out = [];
  rows.forEach(r => { const k = r.join('|').toLowerCase(); if (seen.has(k)) return; seen.add(k); out.push(r.map(c => /[",]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c).join(',')); });
  return out.join('\n') + '\n\n' + (rows.length - out.length) + ' duplicate line hatayi, ' + out.length + ' lines bachi.';
});
auto('links', 'Link checker', 'Links paste karo - check karega kaunsi link khul rahi hai aur kaunsi mar gayi.', async v => {
  const urls = lines(v); const out = [];
  for (const u of urls) {
    let ok = false;
    try { const c = new AbortController(); const to = setTimeout(() => c.abort(), 9000); await fetch(u, { mode: 'no-cors', cache: 'no-store', signal: c.signal }); clearTimeout(to); ok = true; } catch (e) { ok = false; }
    out.push((ok ? 'OK    ' : 'DEAD  ') + u);
  }
  return out.join('\n') + '\n\n' + out.filter(l => l.startsWith('DEAD')).length + ' link theek nahi chali.';
});
auto('digest', 'Daily digest', 'Aaj ka poora hisaab ek message me - upload, padhai, library, sites, aur kya badla.', v => {
  const b = briefItems(); const l = store('log', []).slice(0, 5);
  return 'ZAMA OS - ' + today() + '\n\n' +
    (b.length ? b.map(x => (x.ok ? '\u2713 ' : '\u2022 ') + x.k + ': ' + x.v).join('\n') : 'Koi plan set nahi hai.') +
    '\n\nAaj ke changes:\n' + (l.length ? l.map(e => '- ' + e.x).join('\n') : '- kuch nahi');
});

function renderAuto(app, id) {
  const a = AUTOS.find(x => x.id === id);
  if (!a) { location.hash = '#/automate'; return; }
  const back = h('a', 'back', '\u2190 Automations'); back.href = '#/automate'; app.appendChild(back);
  app.appendChild(h('span', 'pill', 'automation'));
  if (window.ZUI) { try { app.appendChild(ZUI.starButton(a.id)); } catch (e) { } }
  app.appendChild(h('h2', '', a.name));
  app.appendChild(h('p', 'sub', a.desc));
  const input = ta(a.file ? 'Optional: yahan bhi kuch likh sakte ho' : 'Yahan list paste karo (ek line me ek)', a.file ? 2 : 7);
  let picker = null;
  if (a.file) {
    picker = document.createElement('input'); picker.type = 'file'; picker.multiple = true; if (a.file === 'pdf') picker.accept = '.pdf,application/pdf';
    app.appendChild(field(a.file === 'pdf' ? 'PDF chuno' : 'Files chuno', picker));
  }
  app.appendChild(field('Input', input));
  const go = h('button', 'btn', a.file ? 'Check karo' : 'Chalao'); go.type = 'button'; app.appendChild(go);
  const out = h('div', 'out'); app.appendChild(out);
  go.onclick = async () => {
    out.innerHTML = '';
    const files = picker && picker.files ? picker.files : null;
    if (!input.value.trim() && !(files && files.length)) { (picker && !files.length ? picker : input).focus(); return; }
    go.disabled = true; go.textContent = 'Chal raha hai...';
    let res = '';
    try { res = await a.run(input.value, files); } catch (e) { res = 'Error: ' + e.message; }
    go.disabled = false; go.textContent = a.file ? 'Check karo' : 'Chalao';
    out.appendChild(box('Result', res));
    addLog('Automation chali: ' + a.name);
    if (window.ZUI) { try { ZUI.pushRecent(a.id); } catch (e) { } }
  };
}
function renderAutoList(app) {
  app.appendChild(h('h1', '', 'Automations'));
  app.appendChild(h('p', 'sub', 'Jo kaam baar baar karna padta hai - ek baar me poora ho jata hai.'));
  app.appendChild(h('h3', '', 'Batch automations \u00b7 ' + AUTOS.length));
  const grid = h('div', 'grid two');
  AUTOS.forEach(a => { const c = h('a', 'card'); c.href = '#/auto/' + a.id; c.appendChild(h('b', '', a.name)); c.appendChild(h('span', '', a.desc)); c.appendChild(h('i', 'pill', 'automation')); grid.appendChild(c); });
  app.appendChild(grid);
}
