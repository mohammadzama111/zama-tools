/* Zama Tools - core helpers, registry, router */
const $ = (s, r = document) => r.querySelector(s);
function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function store(key, def) { try { const v = localStorage.getItem('zt.' + key); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
const LOG_LABEL = { plan: 'Upload plan save hua', examPlan: 'Exam plan save hua', queue: 'Library queue save hui', msgs: 'Message library save hui', dash: 'Projects update hue', sites: 'Sites list update hui', siteResults: 'Site check chala', notes: 'Notes banaye', reports: 'Game report save hui' };
function addLog(text) { const l = store('log', []); l.unshift({ t: Date.now(), x: text }); save('log', l.slice(0, 300)); }
function save(key, val) { try { localStorage.setItem('zt.' + key, JSON.stringify(val)); } catch (e) { return false; } if (LOG_LABEL[key]) addLog(LOG_LABEL[key]); return true; }
function copy(text, btn) {
  const done = () => { if (!btn) return; const t = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = t; }, 1200); };
  const fb = () => { const t = h('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { } t.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb();
}
function download(blob, name) {
  const a = h('a'); const url = URL.createObjectURL(blob); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function copyBtn(text, label) { const b = h('button', 'btn ghost sm', label || 'Copy'); b.type = 'button'; b.onclick = () => copy(text, b); return b; }
function field(label, node) { const w = h('label', 'field'); w.appendChild(h('span', 'lbl', label)); w.appendChild(node); return w; }
function ta(ph, rows) { const t = h('textarea'); t.placeholder = ph || ''; if (rows) t.rows = rows; t.setAttribute('aria-label', ph || 'Text'); return t; }
function inp(ph, type) { const i = h('input'); i.type = type || 'text'; i.placeholder = ph || ''; i.setAttribute('aria-label', ph || 'Text'); return i; }
function sel(opts) { const s = document.createElement('select'); opts.forEach(o => { const op = h('option', '', o); op.value = o; s.appendChild(op); }); return s; }
function box(title, text, extra) {
  const b = h('div', 'box'); const hd = h('div', 'hd'); hd.appendChild(h('b', '', title));
  if (text != null) hd.appendChild(copyBtn(text)); if (extra) hd.appendChild(extra);
  b.appendChild(hd); if (text != null) b.appendChild(h('pre', '', text)); return b;
}
const STOP = new Set(('a an the and or but if then than that this these those of in on at to for from by with without as is are was were be been being it its i you he she we they them his her their our your my me us do does did done not no nor so such about into over under more most very can could will would should may might must have has had also just only s t don now how what why when where who which all any some each other own same too both few many much').split(' '));
function words(text) { return (text.toLowerCase().match(/[a-z\u0900-\u097f\u0600-\u06ff][a-z\u0900-\u097f\u0600-\u06ff'\u2019-]*/g) || []); }
function keywords(text, n) { const f = {}; words(text).forEach(w => { if (w.length < 3 || STOP.has(w)) return; f[w] = (f[w] || 0) + 1; }); return Object.keys(f).sort((a, b) => f[b] - f[a] || b.length - a.length).slice(0, n || 8); }
function sentences(text) { return (String(text).replace(/\s+/g, ' ').match(/[^.!?\u0964]+[.!?\u0964]?/g) || []).map(s => s.trim()).filter(s => s.split(' ').length > 3); }
function titleCase(s) { return String(s).replace(/\b[a-z]/g, c => c.toUpperCase()); }
function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function slug(s) { return String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9\u0600-\u06ff]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'book'; }
const TOOLS = [];
function reg(id, name, kind, scale, desc, render) { TOOLS.push({ id, name, kind, scale, desc, render }); }
const KIND_ORDER = ['Automating work', 'Building tools', 'Managing work'];
const NICHES = {
  'Ahkam Seekho': ['ahkamseekho', 'shia', 'islamicknowledge', 'hadees', 'quran', 'ahlebait', 'namaz', 'wuzu', 'roza', 'shiaahkam', 'islamicshorts', 'urduislamic', 'hindiislamic', 'fiqh', 'jafria'],
  'Islam Ki Tareekh': ['islamkaitareekh', 'islamichistory', 'karbala', 'tareekh', 'islamicknowledge', 'shia', 'ahlebait', 'waqia', 'islamicshorts', 'urduislamic', 'hindiislamic', 'majlis', 'islamicstories', 'shiahistory'],
  'Husaini Library': ['husainilibrary', 'shiabooks', 'islamicbooks', 'urdubooks', 'darsikitab', 'shialibrary', 'kutub', 'islamicknowledge', 'pdfbooks', 'quran'],
  'Other channel': ['islamicknowledge', 'shia', 'islamicshorts', 'urduislamic', 'hindiislamic', 'ahlebait', 'quran', 'hadees']
};
function captionSet(text, channel) {
  const kws = keywords(text, 6);
  const sents = sentences(text);
  const hook = (sents[0] || text.split('\n')[0] || '').replace(/\s+/g, ' ').slice(0, 110);
  const mid = sents.slice(1, 3);
  const base = NICHES[channel] || NICHES['Other channel'];
  const ktags = kws.map(k => '#' + k.replace(/[^a-z0-9\u0900-\u097f]/g, '')).filter(t => t.length > 3);
  const hashtags = Array.from(new Set(ktags.concat(base.map(t => '#' + t)))).slice(0, 22).join(' ');
  const caption = [hook, '', mid.map(s => '\u2022 ' + s).join('\n'), '', 'Poora video dekhne ke liye profile per jao. Save karo aur share karo.', '', hashtags].join('\n').replace(/\n{3,}/g, '\n\n');
  const desc = [hook, '', mid.join(' ') || sents.slice(0, 2).join(' '), '', 'Is video me: ' + kws.slice(0, 6).join(', '), '', 'Hamare saath judiye:', 'YouTube: youtube.com/@ahkamseekho', 'Instagram: instagram.com/ahkamseekho', 'Library: zama-shai-book-library.edgeone.app', '', hashtags.split(' ').slice(0, 8).join(' '), '', 'Disclaimer: Ahkam Quran, hadees aur Tawzeeh-ul-Masail se liye gaye hain. Amal se pehle apne Marja se tasdeeq kar lein.'].join('\n');
  const tagList = Array.from(new Set(kws.concat(base))).join(', ').slice(0, 480);
  const pinned = (sents[0] || hook).slice(0, 120) + '\n\nSawal ho to comment me likhiye, jawab zaroor milega.';
  return { caption, desc, tagList, pinned, hook, hashtags };
}


/* ---------- tool 1: title + thumbnail ---------- */
const HOOKS = [
  k => k + ' - jo har Shia ko pata hona chahiye',
  k => 'Kya aap jaante hain ' + k + '?',
  k => k + ': Quran aur Ahlebait (a.s.) ki roshni me',
  k => '3 baatein ' + k + ' ke baare me jo koi nahi batata',
  k => k + ' - 1 minute me samjho',
  k => 'Ghalti: ' + k + ' me log ye karte hain',
  k => k + ' ka asal matlab kya hai?',
  k => 'Sawal: ' + k + ' | Jawab hadees se'
];
const HOOKS_TAREEKH = [
  k => k + ' ki poori kahani - shuru se aakhir tak',
  k => 'Tareekh ka wo waqia: ' + k,
  k => k + ' - kya aapne ye suna hai?',
  k => k + ' ke peeche chhupi sach',
  k => k + ': 3 baatein jo tareekh me chhup gayi',
  k => 'Waqia: ' + k + ' | Islam Ki Tareekh',
  k => k + ' - 1 minute me tareekh',
  k => 'Kya hua tha ' + k + ' ke baad?'
];
function titleScore(t) {
  let s = 0; const notes = [];
  if (t.length <= 60) { s += 25; notes.push('Length 60 ke andar - mobile per poora dikhega'); } else if (t.length <= 100) { s += 12; notes.push('Length 60 se zyada - mobile per kat sakta hai'); } else { notes.push('100 se zyada - YouTube reject karega'); }
  if (/\d/.test(t)) { s += 15; notes.push('Number hai - click badhta hai'); }
  if (/\?/.test(t)) { s += 15; notes.push('Sawal hai - curiosity badhti hai'); }
  if (/\b(kya|kaise|kyun|kyu|why|how|jo|nahi|asal|sach)\b/i.test(t)) { s += 15; notes.push('Curiosity word mila'); }
  if (/[|\-:]/.test(t)) { s += 10; notes.push('Channel/break hai - saaf padhne me aasan'); }
  if (t.split(' ').length <= 12) { s += 20; notes.push('Chhota title - jaldi padha jata hai'); } else notes.push('Title lamba hai, chhota karo');
  return { score: Math.min(100, s), notes };
}
function wrapLines(ctx, text, maxW, maxLines) {
  const w = text.split(/\s+/); const lines = []; let cur = '';
  for (const word of w) { const test = cur ? cur + ' ' + word : word; if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = word; if (lines.length === maxLines) break; } else cur = test; }
  if (cur && lines.length < maxLines) lines.push(cur);
  if (lines.length === maxLines) { const last = lines[maxLines - 1]; if (ctx.measureText(last).width > maxW) { let l = last; while (ctx.measureText(l + '...').width > maxW && l.length > 4) l = l.slice(0, -1); lines[maxLines - 1] = l + '...'; } }
  return lines;
}
function drawThumb(cv, big, channel, sub) {
  const ctx = cv.getContext('2d'); const W = cv.width, H = cv.height;
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#06231a'); g.addColorStop(1, '#0e4030');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(232,192,106,.35)'; ctx.lineWidth = 8; ctx.strokeRect(28, 28, W - 56, H - 56);
  // dome + minarets
  const glow = ctx.createRadialGradient(W * .8, H * .5, 20, W * .8, H * .5, 330);
  glow.addColorStop(0, 'rgba(232,192,106,.16)'); glow.addColorStop(1, 'rgba(232,192,106,0)');
  ctx.fillStyle = glow; ctx.fillRect(W * .4, 0, W * .6, H);
  ctx.fillStyle = 'rgba(232,192,106,.22)';
  ctx.beginPath(); ctx.moveTo(W * .8 - 118, H * .78); ctx.lineTo(W * .8 - 118, H * .5); ctx.quadraticCurveTo(W * .8, H * .18, W * .8 + 118, H * .5); ctx.lineTo(W * .8 + 118, H * .78); ctx.closePath(); ctx.fill();
  ctx.fillRect(W * .8 - 152, H * .36, 14, H * .42); ctx.fillRect(W * .8 + 138, H * .36, 14, H * .42);
  ctx.beginPath(); ctx.arc(W * .8 - 145, H * .34, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(W * .8 + 145, H * .34, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(W * .8, H * .17, 12, 0, Math.PI * 2); ctx.fill();
  // moon
  ctx.fillStyle = 'rgba(232,192,106,.9)'; ctx.beginPath(); ctx.arc(W * .9, H * .16, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0b2b21'; ctx.beginPath(); ctx.arc(W * .9 - 16, H * .16 - 8, 30, 0, Math.PI * 2); ctx.fill();
  // big text
  let size = 120; ctx.textBaseline = 'top';
  let lines;
  do { ctx.font = '800 ' + size + 'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; lines = wrapLines(ctx, big.toUpperCase(), W * .66, 3); size -= 6; } while (size > 40 && lines.length * size * 1.1 > H * .58);
  ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  let y = H * .30 - (lines.length * size * 1.12) / 2;
  lines.forEach(l => { ctx.fillText(l, 70, y); y += size * 1.12; });
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  // underline
  ctx.fillStyle = '#e8c06a'; ctx.fillRect(74, y + 10, Math.min(W * .5, 420), 10);
  // channel
  ctx.font = '600 34px system-ui,sans-serif'; ctx.fillStyle = '#e8c06a'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(channel, 74, H - 74);
  if (sub) { ctx.font = '500 26px system-ui,sans-serif'; ctx.fillStyle = 'rgba(238,245,241,.75)'; const tw = ctx.measureText(channel).width; ctx.fillText(sub, 74 + tw + 18, H - 74); }
}
reg('video', 'Video kit', 'Building tools', 'tool', 'Title ideas, thumbnail PNG, caption, description aur tags - ek hi jagah.', box2 => {
  box2.appendChild(h('h2', '', 'Video kit'));
  const ch = sel(['Ahkam Seekho', 'Islam Ki Tareekh', 'Other channel']);
  const topic = ta('Jaise: wuzu ke wajibat, Karbala ka waqia, namaz ke 5 arkan...', 3);
  box2.appendChild(field('Channel', ch)); box2.appendChild(field('Topic ya poora script', topic));
  const go = h('button', 'btn', 'Banao'); go.type = 'button'; box2.appendChild(go);
  const out = h('div', 'out'); box2.appendChild(out);
  go.onclick = () => {
    const text = topic.value.trim(); if (!text) { topic.focus(); return; }
    const topicText = text.split(/[:\n.\u0964]/)[0].trim();
    let k = titleCase(topicText.split(/\s+/).slice(0, 4).join(' '));
    if (k.length < 4) k = titleCase(keywords(text, 1)[0] || text.slice(0, 24));
    const hooks = ch.value === 'Islam Ki Tareekh' ? HOOKS_TAREEKH : HOOKS;
    const titles = hooks.map(f => f(k));
    out.innerHTML = '';
    out.appendChild(h('h3', '', 'Title ideas - ' + k));
    titles.forEach(t => {
      const sc = titleScore(t);
      const li = h('li');
      const top = h('div', 'hd');
      top.appendChild(h('b', '', t));
      li.appendChild(top);
      const meta = h('div', 'muted', 'Score ' + sc.score + '/100 \u00b7 ' + t.length + ' characters');
      li.appendChild(meta);
      const acts = h('div'); acts.style.marginTop = '6px'; acts.appendChild(copyBtn(t)); li.appendChild(acts);
      const ul = h('ul'); ul.style.margin = '6px 0 0 16px'; ul.style.padding = '0';
      sc.notes.slice(0, 3).forEach(n => { const l = h('li', 'muted', n); l.style.border = 0; l.style.padding = '0'; l.style.margin = '0 0 2px'; l.style.background = 'none'; ul.appendChild(l); });
      li.appendChild(ul);
      out.appendChild(h('ul', 'list')).appendChild(li);
    });
    // thumbnail
    const words2 = topicText.split(/\s+/).filter(w => w.length > 2).slice(0, 3).map(titleCase);
    const big = words2.join(' ') || k;
    const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720;
    drawThumb(cv, big, ch.value, '');
    const wrap = h('div', 'box'); const hd = h('div', 'hd'); hd.appendChild(h('b', '', 'Thumbnail (1280x720)'));
    const dl = h('button', 'btn sm', 'Download PNG'); dl.type = 'button';
    dl.onclick = () => { cv.toBlob(b => download(b, 'thumbnail-' + slug(big) + '.png'), 'image/png'); };
    hd.appendChild(dl); wrap.appendChild(hd); wrap.appendChild(cv);
    wrap.appendChild(h('div', 'muted', 'Text badalna hai? Neeche likho aur Dobara banao dabao.'));
    const txt = inp('Thumbnail ka bada text', 'text'); txt.value = big.toUpperCase();
    wrap.appendChild(txt);
    const re = h('button', 'btn ghost sm', 'Dobara banao'); re.type = 'button';
    re.onclick = () => { drawThumb(cv, txt.value || big, ch.value, ''); };
    wrap.appendChild(re);
    out.insertBefore(wrap, out.firstChild);
    const cs = captionSet(text, ch.value);
    out.appendChild(h('h3', '', 'Caption, description aur tags'));
    out.appendChild(box('Instagram caption', cs.caption));
    out.appendChild(box('YouTube description', cs.desc));
    out.appendChild(box('Tags (YouTube)', cs.tagList));
    out.appendChild(box('Pinned comment', cs.pinned));
  };
});
