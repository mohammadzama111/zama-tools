/* Zama OS - automations installment 2 (#14, #18, #20, #30) */
/* ---- #18 build changelog ---- */
auto('changelog', 'Build changelog', 'Commit lines paste karo - user ke liye saaf changelog.', v => {
  const rows = lines(v).map(l => l.replace(/^\s*[-*]\s*/, ''));
  const buckets = { 'Naya': [], 'Theek kiya': [], 'Tez kiya': [], 'Baaki': [] };
  rows.forEach(l => {
    const m = l.match(/^(\w+)(\([^)]*\))?!?:\s*(.*)$/);
    const kind = m ? m[1].toLowerCase() : '';
    const text = m ? m[3] : l;
    const line = text.charAt(0).toUpperCase() + text.slice(1);
    if (/^feat|^add/.test(kind)) buckets['Naya'].push(line);
    else if (/^fix|^bug/.test(kind)) buckets['Theek kiya'].push(line);
    else if (/^perf|^opt/.test(kind)) buckets['Tez kiya'].push(line);
    else buckets['Baaki'].push(line);
  });
  let out = '';
  Object.keys(buckets).forEach(k => { if (buckets[k].length) out += k + ':\n' + buckets[k].slice(0, 6).map(x => '- ' + x).join('\n') + '\n\n'; });
  return (out.trim() || 'Kuch commits nahi mile.') + '\n\nTotal commits: ' + rows.length;
});
/* ---- #20 formula extract ---- */
auto('formula-extract', 'Formula extract', 'Chapter text paste karo - formulas aur unke symbol.', v => {
  const rows = lines(v);
  const forms = rows.filter(l => /=|\u2248|\u2264|\u2265|\u00b1|\u221a|\u222b/.test(l) && l.length < 160);
  const syms = {};
  const SKIP = new Set(['the','and','for','area','perimeter','volume','total','then','with','from','value','formula']);
  forms.forEach(f => { (f.match(/\b[A-Za-z]\b|\b[A-Z][a-z]?\b/g) || []).forEach(s => { if (!SKIP.has(s.toLowerCase())) syms[s] = (syms[s] || 0) + 1; }); });
  const top = Object.keys(syms).sort((a, b) => syms[b] - syms[a]).slice(0, 12);
  return (forms.length ? 'Formulas (' + forms.length + '):\n' + forms.map((f, i) => (i + 1) + '. ' + f).join('\n') : 'Koi formula line nahi mili.') +
    '\n\nSymbols jo baar baar aaye:\n' + (top.length ? top.join(', ') : '-') + '\n\nHar symbol ka matlab apni book se likh lo.';
});
/* ---- #14 source gap ---- */
auto('source-gap', 'Source gap', 'Script paste karo - woh jumle jinke saamne koi source nahi.', v => {
  const sents = sentences(v);
  const cited = /\b\d{1,3}\s*:\s*\d{1,3}\b|surah|ayat|quran|hadees|nahj|tawzeeh|bihar|kafi|man la|sistani|majlisi|kulaini|saduq|tusi/i;
  const gaps = sents.filter(s => !cited.test(s) && /(farz|wajib|haram|sunnat|hukm|sawab|azaab|gunah|rakat|waqia|hota hai|hain)/i.test(s));
  return gaps.length
    ? 'Source ke bina claims (' + gaps.length + '):\n' + gaps.map((g, i) => (i + 1) + '. ' + g).join('\n') + '\n\nHar jumle ke saamne Quran ki ayat, hadees ya kitab ka hawala daalo.'
    : 'Har claim ke saamne source lagta hai (' + sents.length + ' jumle check kiye).';
});
/* ---- #30 backup age (file input) ---- */
auto('backup-age', 'Backup age check', 'Backup folder se files chuno - kaunsa project 7 din se backup ke bina hai.', async (v, files) => {
  const list = files && files.length ? Array.from(files) : [];
  if (!list.length) return 'Koi file nahi chuni. Backup folder se files select karo.';
  const byProj = {};
  list.forEach(f => {
    const m = f.name.match(/^([A-Za-z0-9._-]+?)[-_]/);
    const proj = m ? m[1] : f.name.replace(/\.[^.]+$/, '');
    const t = f.lastModified || 0;
    if (!byProj[proj] || t > byProj[proj].t) byProj[proj] = { t, name: f.name };
  });
  const now = Date.now(), day = 86400000;
  const rows = Object.keys(byProj).map(p => ({ p, ...byProj[p], age: Math.floor((now - byProj[p].t) / day) })).sort((a, b) => b.age - a.age);
  return rows.map(r => (r.age > 7 ? 'PURANA  ' : 'OK      ') + r.p + ': ' + r.age + ' din purana (' + r.name + ')').join('\n') +
    '\n\n' + rows.filter(r => r.age > 7).length + ' project 7 din se zyada purane backup par hain.';
});

AUTOS[AUTOS.length-1].file = true; // backup-age uses a plain file picker
