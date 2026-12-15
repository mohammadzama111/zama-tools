/* Zama Tools - building tools: book kit, chapter notes, game report */
/* ---------- Book kit ---------- */
const CATS = ['Darsi', 'Ahkam', 'Tareekh', 'Aqaid', 'Quran', 'Duas', 'Majlis', 'Other'];
function drawCover(cv, o) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#07271d'); g.addColorStop(.55, '#0d3a2b'); g.addColorStop(1, '#062019');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(232,192,106,.55)'; ctx.lineWidth = 6; ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.strokeStyle = 'rgba(232,192,106,.25)'; ctx.lineWidth = 2; ctx.strokeRect(60, 60, W - 120, H - 120);
  // dome
  ctx.fillStyle = 'rgba(232,192,106,.14)';
  ctx.beginPath(); ctx.arc(W / 2, H * .30, 130, Math.PI, 0); ctx.lineTo(W / 2 + 130, H * .40); ctx.lineTo(W / 2 - 130, H * .40); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(W / 2, H * .30 - 130, 16, 0, Math.PI * 2); ctx.fill();
  // category pill
  ctx.fillStyle = 'rgba(232,192,106,.16)'; ctx.strokeStyle = 'rgba(232,192,106,.6)'; ctx.lineWidth = 2;
  ctx.font = '600 34px system-ui,sans-serif'; const cw = ctx.measureText(o.cat).width + 60;
  ctx.beginPath(); ctx.roundRect(W / 2 - cw / 2, H * .45, cw, 62, 31); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8c06a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.cat, W / 2, H * .45 + 33);
  // title
  ctx.textBaseline = 'top'; ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 12;
  let size = 86; let lines;
  do { ctx.font = '800 ' + size + 'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; lines = wrapLines(ctx, o.title, W - 220, 4); size -= 6; } while (size > 34 && lines.length * size * 1.18 > H * .30);
  let y = H * .55;
  lines.forEach(l => { ctx.fillText(l, W / 2, y); y += size * 1.18; });
  ctx.shadowBlur = 0;
  ctx.font = '500 40px system-ui,sans-serif'; ctx.fillStyle = 'rgba(238,245,241,.9)';
  ctx.fillText(o.author || '', W / 2, y + 18);
  if (o.pages) { ctx.font = '400 32px system-ui,sans-serif'; ctx.fillStyle = 'rgba(232,192,106,.85)'; ctx.fillText(o.pages + ' pages \u00b7 ' + o.lang, W / 2, y + 74); }
  // footer
  ctx.fillStyle = 'rgba(232,192,106,.9)'; ctx.fillRect(W / 2 - 160, H - 190, 320, 3);
  ctx.font = '700 40px system-ui,sans-serif'; ctx.fillStyle = '#e8c06a'; ctx.fillText('HUSAINI LIBRARY', W / 2, H - 155);
  ctx.font = '400 28px system-ui,sans-serif'; ctx.fillStyle = 'rgba(238,245,241,.6)'; ctx.fillText('zama-shai-book-library.edgeone.app', W / 2, H - 105);
  ctx.textAlign = 'start';
}
reg('book', 'Book kit', 'Building tools', 'tool', 'Book ki details, cover image aur search check - ek book ready.', box2 => {
  box2.appendChild(h('h2', '', 'Book kit'));
  const t = inp('Kitab ka naam (Urdu, Roman ya English)');
  const a = inp('Musannif ka naam');
  const cat = sel(CATS), lang = sel(['Urdu', 'Arabic', 'Farsi', 'English']), pages = inp('Pages', 'number');
  const row1 = h('div', 'row'); row1.appendChild(field('Category', cat)); row1.appendChild(field('Language', lang)); row1.appendChild(field('Pages', pages));
  box2.appendChild(field('Title', t)); box2.appendChild(field('Author', a)); box2.appendChild(row1);
  const go = h('button', 'btn', 'Ready karo'); go.type = 'button'; box2.appendChild(go);
  const out = h('div', 'out'); box2.appendChild(out);
  go.onclick = () => {
    const o = { title: t.value.trim(), author: a.value.trim(), cat: cat.value, lang: lang.value, pages: pages.value.trim() };
    if (!o.title) { t.focus(); return; }
    out.innerHTML = '';
    const siteTitle = o.title + (o.author ? ' \u2014 ' + o.author : '');
    const fname = slug(o.cat) + '--' + slug(o.title) + (o.author ? '--' + slug(o.author) : '') + '.pdf';
    const kws = Array.from(new Set(keywords(o.title + ' ' + o.author, 4).concat([o.cat.toLowerCase(), o.lang.toLowerCase(), 'shia', 'islamic book']))).join(', ');
    const desc = o.title + (o.author ? ', ' + o.author + ' ki likhi hui kitab.' : '.') + ' ' + o.cat + ' section me ' + o.lang + ' zaban me' + (o.pages ? ', ' + o.pages + ' pages' : '') + '. Husaini Library per muft padhein aur download karein.';
    out.appendChild(box('Site per title', siteTitle));
    out.appendChild(box('Description', desc));
    out.appendChild(box('Keywords / tags', kws));
    out.appendChild(box('File name', fname));
    // cover
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1440;
    drawCover(cv, o);
    const wrap = h('div', 'box'); const hd = h('div', 'hd'); hd.appendChild(h('b', '', 'Cover (1080x1440)'));
    const dl = h('button', 'btn sm', 'Download PNG'); dl.type = 'button';
    dl.onclick = () => cv.toBlob(b => download(b, 'cover-' + slug(o.title) + '.png'), 'image/png');
    hd.appendChild(dl); wrap.appendChild(hd); wrap.appendChild(cv); out.appendChild(wrap);
    // findability
    const checks = [];
    const add = (ok, txt) => checks.push({ ok, txt });
    add(/\u0600-[\u06ff]/.test(o.title), 'Title me Urdu script hai (Urdu search ke liye zaroori)');
    add(/[a-zA-Z]/.test(o.title), 'Title me Roman/English spelling hai (phone search ke liye)');
    add(!!o.author, 'Author ka naam diya hai');
    add(o.cat !== 'Other', 'Sahi category chuni hai');
    add(!!o.pages, 'Pages count diya hai');
    add(desc.length > 90, 'Description 90+ characters ki hai');
    const score = Math.round(checks.filter(c => c.ok).length / checks.length * 100);
    const fw = h('div', 'box'); const fhd = h('div', 'hd'); fhd.appendChild(h('b', '', 'Search check'));
    fhd.appendChild(h('span', 'pill ' + (score >= 80 ? 'ok' : score >= 50 ? 'warn' : 'bad'), score + '/100'));
    fw.appendChild(fhd);
    checks.forEach(c => fw.appendChild(h('div', 'muted', (c.ok ? '\u2713 ' : '\u2717 ') + c.txt)));
    fw.appendChild(h('div', 'muted', 'Score sirf details ki tayyari batata hai. Neeche link dabao aur dekho Google per nazar aati hai ya nahi.'));
    const site = 'zama-shai-book-library.edgeone.app';
    const links = h('div'); links.style.marginTop = '10px';
    [['Google: site per dekho', 'https://www.google.com/search?q=site:' + site + ' ' + encodeURIComponent(o.title)],
    ['Google: kitab dhoondo', 'https://www.google.com/search?q=' + encodeURIComponent(o.title + ' ' + o.author + ' pdf')],
    ['Library me search', 'https://' + site + '/?q=' + encodeURIComponent(o.title)]].forEach(l => {
      const a2 = h('a', 'btn ghost sm', l[0]); a2.href = l[1]; a2.target = '_blank'; a2.rel = 'noopener'; a2.style.display = 'inline-block'; links.appendChild(a2);
    });
    fw.appendChild(links); out.appendChild(fw);
  };
});

/* ---------- Chapter to notes ---------- */
reg('notes', 'Chapter se notes', 'Building tools', 'tool', 'Chapter paste karo - short notes, words aur sawal ban jayenge.', box2 => {
  box2.appendChild(h('h2', '', 'Chapter se notes'));
  const subj = sel(['Math', 'Science', 'English', 'Hindi', 'Social Science', 'Other']);
  const txt = ta('Chapter ka text paste karo...', 8);
  box2.appendChild(field('Subject', subj)); box2.appendChild(field('Chapter text', txt));
  box2.appendChild(h('p', 'muted', 'Sawal English aur Roman Hindi text me bante hain. Devanagari (\u0939\u093f\u0928\u094d\u0926\u0940) text me notes aur important words milte hain, practice sawal nahi.'));
  const go = h('button', 'btn', 'Notes banao'); go.type = 'button'; box2.appendChild(go);
  const out = h('div', 'out'); box2.appendChild(out);
  go.onclick = () => {
    const text = txt.value.trim();
    if (text.length < 80) {
      txt.focus(); out.innerHTML = '';
      out.appendChild(h('p', 'muted', 'Kam se kam 80 akshar paste karo - itna chhota text notes ke liye kaafi nahi hai.'));
      return;
    }
    out.innerHTML = '';
    const f = {}; words(text).forEach(w => { if (w.length > 2 && !STOP.has(w)) f[w] = (f[w] || 0) + 1; });
    const sents = sentences(text);
    const scored = sents.map((s, i) => { const ws = words(s).filter(w => !STOP.has(w)); const sc = ws.reduce((a, w) => a + (f[w] || 0), 0) / Math.sqrt(ws.length || 1) + (i === 0 ? 3 : 0); return { s, sc, i }; });
    const top = scored.slice().sort((x, y) => y.sc - x.sc).slice(0, 9).sort((x, y) => x.i - y.i);
    const terms = Object.keys(f).sort((x, y) => f[y] - f[x]).slice(0, 10);
    const notes = top.map(x => '\u2022 ' + x.s).join('\n');
    out.appendChild(box('Short notes', notes));
    out.appendChild(box('Important words', terms.map(w => w + ' (' + f[w] + ')').join('\n')));
    const JUNK = new Set(['through', 'about', 'which', 'there', 'their', 'these', 'those', 'would', 'could', 'should', 'while', 'where', 'because', 'before', 'after', 'between', 'during', 'without', 'against', 'other', 'another', 'being', 'having', 'using', 'makes', 'called', 'takes', 'place', 'also', 'than', 'then', 'them', 'they', 'this', 'that', 'with', 'from', 'into', 'when', 'what', 'have', 'has', 'are', 'was', 'were', 'will', 'your', 'says', 'said', 'like', 'such', 'more', 'most', 'very', 'only', 'over', 'under', 'same', 'each', 'both', 'some', 'many', 'much', 'takes']);
    const qs = [];
    const GENERIC = new Set(['process', 'opposite', 'thing', 'things', 'part', 'parts', 'time', 'times', 'place', 'method', 'system', 'example', 'number', 'type', 'kind', 'way', 'ways', 'sort', 'case', 'point', 'idea', 'work', 'works', 'study', 'chapter', 'question', 'answer', 'student', 'students', 'teacher', 'kriya', 'prakriya', 'baat', 'cheez', 'tareeka', 'samay', 'jagah', 'udaharan', 'sankhya']);
    const GENERIC_HI = new Set(['\u0915\u094d\u0930\u093f\u092f\u093e', '\u092a\u094d\u0930\u0915\u094d\u0930\u093f\u092f\u093e', '\u092c\u093e\u0924', '\u091a\u0940\u091c\u093c', '\u0924\u0930\u0940\u0915\u093e', '\u0938\u092e\u092f', '\u091c\u0917\u0939', '\u0909\u0926\u093e\u0939\u0930\u0923', '\u0938\u0902\u0916\u094d\u092f\u093e']);
    const BAD_END_HI = /(\u0924\u093e|\u0924\u0947|\u0924\u0940|\u0928\u093e|\u0915\u0930|\u0928\u0947|\u092e\u0947\u0902|\u0938\u0947|\u0915\u093e|\u0915\u0940|\u0915\u0947|\u0939\u0948|\u0939\u0948\u0902|\u0925\u093e|\u0925\u0940|\u0914\u0930|\u091c\u094b|\u092f\u0939|\u0935\u0939|\u0935\u0947|\u092a\u0930|\u0915\u094b|\u092d\u0940|\u0939\u094b|\u0939\u0941\u0906|\u0939\u0941\u0908)$/;
    const BAD_ROMAN = new Set(['hai', 'hain', 'hota', 'hoti', 'hote', 'karta', 'karti', 'karte', 'karne', 'mein', 'mai', 'se', 'ka', 'ki', 'ke', 'aur', 'jo', 'yeh', 'ye', 'woh', 'wo', 'iske', 'uske', 'liye', 'bhi', 'par', 'ko', 'tha', 'thi', 'the', 'hua', 'hui', 'jismein', 'jisme', 'jiske', 'jiska', 'uska', 'iska', 'banate', 'banata', 'banati', 'lete', 'leti', 'chhodte', 'sokhti', 'banti']);
    const dev = s => /[\u0900-\u097f]/.test(s);
    const okWord = w => {
      if (dev(w)) return false;
      if (STOP.has(w) || JUNK.has(w) || GENERIC.has(w) || BAD_ROMAN.has(w)) return false;
      return w.length >= 6;
    };
    const CUE = /\b(is|are|was|were|called|means|known|refers)\b|takes place|hota hai|hoti hai|kehlata|kehlati|kaha jata|\u0939\u0948/i;
    const cloze = []; const used = {};
    top.forEach(x => {
      if (cloze.length >= 4) return;
      const cand = words(x.s).filter(w => okWord(w) && !used[w]);
      if (!cand.length) return;
      cand.sort((a, b) => (b.length * 3 + f[b]) - (a.length * 3 + f[a]));
      const w = cand[0]; used[w] = 1;
      cloze.push({ s: x.s, w: w });
    });
    cloze.forEach(c => qs.push({ q: (qs.length + 1) + '. ' + c.s.replace(new RegExp(c.w, 'i'), '________'), a: c.w }));
    cloze.filter(c => c.w.length >= 7 && CUE.test(c.s)).slice(0, 2).forEach(c => {
      qs.push({ q: (qs.length + 1) + '. "' + c.w + '" kya hai? Passage ke hisaab se apne shabdon me likho.', a: c.s.slice(0, 180) });
    });
    let qtext = '', answers = '';
    if (!qs.length && dev(text)) {
      out.appendChild(h('p', 'muted', 'Devanagari (Hindi/Sanskrit) text ke liye sawal abhi nahi bante - notes aur important words ban gaye hain. Roman Hindi ya English text me sawal bhi aate hain.'));
    }
    if (qs.length) {
      qtext = qs.map(x => x.q).join('\n\n');
      out.appendChild(box('Practice sawal', qtext));
      answers = qs.map((x, n) => (n + 1) + '. ' + x.a).join('\n');
      const aw = h('div', 'box'); const ahd = h('div', 'hd'); ahd.appendChild(h('b', '', 'Jawab (pehle khud karo)'));
      const show = h('button', 'btn ghost sm', 'Dikhao'); show.type = 'button';
      const pre = h('pre', '', answers); pre.style.display = 'none';
      show.onclick = () => { const vis = pre.style.display !== 'none'; pre.style.display = vis ? 'none' : 'block'; show.textContent = vis ? 'Dikhao' : 'Chhupao'; };
      ahd.appendChild(show); aw.appendChild(ahd); aw.appendChild(pre); out.appendChild(aw);
    }
    const all = 'NOTES\n' + notes + '\n\nWORDS\n' + terms.join(', ') + (qtext ? '\n\nQUESTIONS\n' + qtext + '\n\nANSWERS\n' + answers : '');
    out.appendChild(copyBtn(all, 'Sab copy karo'));
    const hist = store('notes', []); hist.unshift({ d: today(), s: subj.value, t: text.slice(0, 60) }); save('notes', hist.slice(0, 6));
  };
});

/* ---------- Game test report ---------- */
const AREAS = ['Jump', 'Bike riding', 'HUD / buttons', 'Controls', 'Traffic / cars', 'NPC', 'Sound', 'Loading speed', 'Save / login'];
reg('report', 'Game test report', 'Building tools', 'tool', 'Test ke baad saaf report - kya theek, kya kharab, kya fix karna hai.', box2 => {
  box2.appendChild(h('h2', '', 'Game test report'));
  const ver = inp('v0.1.140'), dev = inp('Phone / device');
  dev.value = 'Infinix Smart 9 HD (32-bit)';
  const row1 = h('div', 'row'); row1.appendChild(field('Build version', ver)); row1.appendChild(field('Device', dev));
  box2.appendChild(row1);
  box2.appendChild(h('h3', '', 'Kya test kiya'));
  const state = {};
  AREAS.forEach(ar => {
    const line = h('div', 'tick');
    line.appendChild(h('span', '', ar)).style.flex = '1';
    const s = sel(['Pass', 'Fail', 'Not tested']); s.style.width = '120px'; s.style.flex = '0 0 120px';
    s.onchange = () => { state[ar] = s.value; };
    state[ar] = 'Not tested';
    line.appendChild(s); box2.appendChild(line);
  });
  box2.appendChild(h('h3', '', 'Bugs / problems'));
  const bugs = h('div');
  function addBug() {
    const r = h('div', 'row'); r.style.marginBottom = '8px';
    const what = inp('Kya hua?'); const sev = sel(['Low', 'Medium', 'High']);
    const x = h('button', 'btn ghost sm', '\u00d7'); x.type = 'button'; x.onclick = () => r.remove();
    r.appendChild(what); r.appendChild(sev); r.appendChild(x); bugs.appendChild(r);
  }
  addBug(); addBug();
  box2.appendChild(bugs);
  const more = h('button', 'btn ghost sm', '+ Bug add karo'); more.type = 'button'; more.onclick = addBug; box2.appendChild(more);
  const go = h('button', 'btn', 'Report banao'); go.type = 'button'; box2.appendChild(go);
  const out = h('div', 'out'); box2.appendChild(out);
  go.onclick = () => {
    out.innerHTML = '';
    const pass = AREAS.filter(a => state[a] === 'Pass'), fail = AREAS.filter(a => state[a] === 'Fail'), nt = AREAS.filter(a => state[a] === 'Not tested');
    const bugRows = Array.from(bugs.children).map((r, i) => ({ w: r.querySelector('input').value.trim(), s: r.querySelector('select').value })).filter(b => b.w);
    const L = [];
    L.push('# Street Empire - test report');
    L.push('');
    L.push('- Build: ' + (ver.value || '-'));
    L.push('- Device: ' + (dev.value || '-'));
    L.push('- Date: ' + today());
    L.push('');
    L.push('## Kya theek chala (' + pass.length + ')');
    L.push(pass.length ? pass.map(a => '- ' + a + ': pass').join('\n') : '- Kuch bhi pass nahi hua');
    L.push('');
    L.push('## Kharab (' + fail.length + ')');
    L.push(fail.length ? fail.map(a => '- ' + a + ': FAIL').join('\n') : '- Kuch fail nahi hua');
    L.push('');
    L.push('## Test nahi hua (' + nt.length + ')');
    L.push(nt.length ? nt.map(a => '- ' + a).join('\n') : '- Sab test ho gaya');
    L.push('');
    L.push('## Bugs (' + bugRows.length + ')');
    L.push(bugRows.length ? bugRows.map((b, i) => (i + 1) + '. [' + b.s + '] ' + b.w).join('\n') : '- Koi bug nahi mila');
    L.push('');
    L.push('## Aage kya karna hai');
    const todo = [];
    bugRows.filter(b => b.s !== 'Low').forEach(b => todo.push('- Fix: ' + b.w));
    fail.forEach(a => todo.push('- ' + a + ' dobara test karo'));
    if (nt.length) {
      const shown = nt.slice(0, 5).join(', ') + (nt.length > 5 ? ' aur ' + (nt.length - 5) : '');
      todo.push('- ' + nt.length + ' cheezein test nahi hui: ' + shown + ' - pehle ye test karo');
    }
    if (!todo.length) todo.push(pass.length ? '- Sab theek hai, agla feature banao' : '- Kuch bhi mark nahi hua - har cheez Pass ya Fail karo');
    L.push(todo.join('\n'));
    const text = L.join('\n');
    out.appendChild(box('Report', text));
    const hist = store('reports', []); hist.unshift({ d: today(), v: ver.value || '-', text }); save('reports', hist.slice(0, 8));
    if (hist.length > 1) {
      const old = h('div', 'box'); old.appendChild(h('b', '', 'Purani reports'));
      hist.slice(1).forEach(r => old.appendChild(h('div', 'muted', r.d + ' \u00b7 ' + r.v + ' \u00b7 ' + r.text.split('\n').length + ' lines')));
      out.appendChild(old);
    }
  };
});
