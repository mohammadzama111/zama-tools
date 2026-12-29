/* Zama OS - auto2..auto59 ek bundle me (29 Dec 2026). Files ka order wahi hai jo index.html me tha. */

/* ==== auto2.js ==== */
/* Zama OS - automations installment 1 implementations (#1-#30 that need no backend) */
/* ---- #1 PDF preflight (file input) ---- */
auto('pdf-preflight', 'PDF preflight', 'PDF files chuno - size, %PDF header, EOF aur page count ka andaza. OCR/text layer check nahi karta.', async (v, files) => {
  const out = [];
  const list = files && files.length ? Array.from(files) : [];
  if (!list.length) return 'Koi file nahi chuni. "PDF chuno" dabao aur files select karo.';
  for (const f of list) {
    const problems = [];
    if (f.size === 0) problems.push('0 KB file');
    if (f.size > 0 && f.size < 2000) problems.push('bahut chhoti file (' + f.size + ' bytes)');
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') problems.push('PDF nahi lagti (' + (f.type || 'type nahi') + ')');
    let pages = '?', head = '', tail = '';
    try {
      const buf = await f.slice(0, 1024).arrayBuffer();
      head = new TextDecoder('latin1').decode(new Uint8Array(buf));
      const tb = await f.slice(Math.max(0, f.size - 2048)).arrayBuffer();
      tail = new TextDecoder('latin1').decode(new Uint8Array(tb));
      const all = head;
      if (!/^%PDF-/.test(head)) problems.push('%PDF header nahi mila');
      if (!/%%EOF/.test(tail)) problems.push('EOF marker nahi mila (file adhoori ho sakti hai)');
      const m = head.match(/\/Type\s*\/Page[^s]/g);
      pages = m ? m.length : '?';
    } catch (e) { problems.push('padhi nahi ja saki: ' + e.message); }
    out.push((problems.length ? 'FAIL  ' : 'PASS  ') + f.name + '  (' + Math.round(f.size / 1024) + ' KB, pages~' + pages + ')' + (problems.length ? '\n      ' + problems.join(' | ') : ''));
  }
  out.push('');
  out.push('Note: text layer (OCR) is file ke andar se nahi check hota - wo library ke search me dikhega.');
  return out.join('\n');
});
AUTOS[AUTOS.length-1].file='pdf';
/* ---- #2 category suggest ---- */
const CATS_RULES = [
  ['Darsi', ['nahw', 'sarf', 'mantiq', 'falsafa', 'hikmat', 'usul', 'fiqh', 'tabsirat', 'hidayat', 'sharh', 'taleem', 'darsi', 'qawaid']],
  ['Ahkam', ['namaz', 'roza', 'wuzu', 'hajj', 'zakat', 'khums', 'tawzeeh', 'masail', 'ahkam', 'fatwa', 'istifta']],
  ['Tareekh', ['tareekh', 'karbala', 'waqia', 'jang', 'safar', 'history', 'seerat', 'hijrat', 'shaheed']],
  ['Aqaid', ['aqaid', 'tawheed', 'adl', 'imamat', 'nubuwwat', 'qayamat', 'usul-e-deen', 'aqaed']],
  ['Quran', ['quran', 'tafseer', 'juz', 'surah', 'parah', 'mushaf']],
  ['Duas', ['dua', 'ziyarat', 'munajat', 'salawat', 'tasbeeh', 'amaal']],
  ['Majlis', ['majlis', 'marsiya', 'noha', 'masaib', 'salam', 'soz']]
];
auto('category-suggest', 'Category suggest', 'Title aur author do - sahi section ka naam aur confidence.', v => {
  return lines(v).map(l => {
    const t = l.toLowerCase();
    let best = 'Other', score = 0, hits = [];
    CATS_RULES.forEach(([cat, ws]) => {
      const found = ws.filter(w => t.includes(w));
      if (found.length > score) { score = found.length; best = cat; hits = found; }
    });
    const conf = score === 0 ? 'low (koi keyword nahi mila)' : score >= 2 ? 'high' : 'medium';
    return l + '\n   -> ' + best + ' (' + conf + (hits.length ? ': ' + hits.join(', ') : '') + ')';
  }).join('\n\n');
});
/* ---- #3 book post draft ---- */
auto('post-draft', 'Book post draft', 'Title|Author|Category|Link - WhatsApp/Instagram post ka draft.', v => {
  return lines(v).map(l => {
    const p = l.split('|').map(x => x.trim());
    const t = p[0] || '', a = p[1] || '', c = p[2] || '', link = p[3] || '';
    return 'Assalamu alaikum,\n\nNayi kitab library per: ' + t + (a ? ' - ' + a : '') + (c ? '\nSection: ' + c : '') + '\n\nMuft padhein aur download karein' + (link ? ': ' + link : '') + '\n\nHusaini Library - muft Urdu Shia kitabein (poora count library site par).\n#husainilibrary #shiabooks #' + (c ? c.toLowerCase().replace(/\s+/g, '') : 'islamicbooks');
  }).join('\n\n---\n\n');
});
/* ---- #4 curriculum gaps ---- */
auto('curriculum-gaps', 'Curriculum gaps', 'Pehle "chahiye" list, ek khaali line, phir "maujood" list - missing titles mil jayenge.', v => {
  const parts = String(v).split(/\n\s*\n/);
  const want = lines(parts[0] || ''), have = lines(parts[1] || '').map(norm);
  const missing = want.filter(w => { const n = norm(w); return !have.some(h => h === n || h.includes(n) || n.includes(h)); });
  return 'Chahiye: ' + want.length + '\nMaujood: ' + (parts[1] ? lines(parts[1]).length : 0) + '\nMissing: ' + missing.length + '\n\n' + (missing.length ? missing.map((m, i) => (i + 1) + '. ' + m).join('\n') : 'Kuch missing nahi.');
});
/* ---- #5 topic repeat ---- */
auto('topic-repeat', 'Topic repeat check', 'Pehli line naya topic, uske baad purane topics - sabse milta topic aur % milega.', v => {
  const all = lines(v); if (all.length < 2) return 'Kam se kam 2 lines chahiye (naya topic + ek purana).';
  const a = toks(all[0]); const res = [];
  all.slice(1).forEach(t => { res.push({ t, s: sim(a, toks(t)) }); });
  res.sort((x, y) => y.s - x.s);
  const top = res.slice(0, 3);
  return 'Naya: ' + all[0] + '\n\nSabse milte purane:\n' + top.map(r => '- ' + Math.round(r.s * 100) + '%  ' + r.t).join('\n') +
    '\n\n' + (top[0] && top[0].s >= 0.6 ? 'DHYAN DO: 60% se zyada milta hai - topic badlo ya naya angle do.' : 'Theek hai: koi purana topic 60% se zyada match nahi karta.');
});
/* ---- #6 hook verdict ---- */
auto('hook-verdict', 'Hook verdict', 'Script do - pehle 3 second ki line aur strong/weak verdict.', v => {
  const t = String(v).replace(/\s+/g, ' ').trim();
  const words = t.split(' ');
  const sent1 = (t.match(/^[^.!?\u0964]+[.!?\u0964]?/) || [t])[0].trim();
  const w1 = sent1.split(/\s+/).filter(Boolean);
  const first = w1.slice(0, 14).join(' ');
  const secs = Math.round(words.length / 2.6);
  const q = /\?/.test(first), num = /\d/.test(first), cur = /\b(kya|kaise|kyun|kyu|nahi|asal|sach|jo)\b/i.test(first);
  let score = 0; const notes = [];
  if (w1.length <= 12) { score += 25; notes.push('Chhoti opening (' + w1.length + ' words) - jaldi baat'); } else notes.push('Pehla jumla lamba hai (' + w1.length + ' words) - chhota karo');
  if (q) { score += 25; notes.push('Sawal se shuru - curiosity'); }
  if (num) { score += 20; notes.push('Number hai - thos lagta hai'); }
  if (cur) { score += 20; notes.push('Curiosity word mila'); }
  if (/^(assalam|aaj|is video|hamare)/i.test(first)) notes.push('Formal opening - hook nahi banti');
  return 'Hook (pehle 3 second):\n"' + first + '"\n\nScore: ' + Math.min(100, score) + '/100\nPoora script ~' + secs + ' second (2.6 words/second par)\n\n' + notes.map(n => '- ' + n).join('\n') + '\n\nBehtar shuruaat: ek sawal ya ek ghalat-fehmi, phir "is video me".';
});
/* ---- #7 scene timing ---- */
auto('scene-timing', 'Scene timing table', 'Har line ek scene. Total seconds do - har scene ke seconds mil jayenge.', v => {
  const all = lines(v);
  let total = 0; const scenes = [];
  all.forEach(l => { const m = l.match(/^(\d+)\s*[:|]\s*(.*)$/); if (m) { scenes.push(m[2]); total = parseInt(m[1], 10); } else scenes.push(l); });
  const secs = scenes.map(s => Math.max(2, Math.round(s.split(' ').length / 2.6)));
  const sum = secs.reduce((a, b) => a + b, 0);
  const factor = total && sum ? total / sum : 1;
  let acc = 0;
  return scenes.map((s, i) => { const d = Math.round(secs[i] * factor); const start = acc; acc += d; return String(i + 1).padStart(2) + '. ' + String(start).padStart(3) + 's - ' + String(acc).padStart(3) + 's (' + d + 's)  ' + s.slice(0, 60); }).join('\n') + '\n\nTotal: ' + acc + 's' + (total ? ' (target ' + total + 's)' : '');
});
/* ---- #8 regression compare ---- */
auto('regression-compare', 'Regression compare', 'Do test reports paste karo (khaali line se alag) - naye fail hue areas.', v => {
  const parts = String(v).split(/\n\s*\n/);
  const get = t => lines(t || '').map(l => { const m = l.match(/([^:]+):\s*(pass|fail)/i); return m ? { a: m[1].trim(), s: m[2].toLowerCase() } : null; }).filter(Boolean);
  const before = get(parts[0]), after = get(parts[1]);
  const map = {}; before.forEach(x => map[x.a] = x.s);
  const regress = after.filter(x => x.s === 'fail' && map[x.a] !== 'fail');
  const fixed = after.filter(x => x.s === 'pass' && map[x.a] === 'fail');
  return 'Pehle: ' + before.length + ' areas, ab: ' + after.length + '\n\nNAYE FAIL (' + regress.length + '):\n' + (regress.length ? regress.map(r => '- ' + r.a).join('\n') : '- kuch nahi') +
    '\n\nTheek hue (' + fixed.length + '):\n' + (fixed.length ? fixed.map(r => '- ' + r.a).join('\n') : '- kuch nahi');
});
/* ---- #9 weak topics ---- */
auto('weak-topics', 'Weak topic ranking', 'Har line: topic | sahi | galat - topic wise galti ka % .', v => {
  const agg = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    const t = p[0] || 'other', ok = parseInt(p[1], 10) || 0, bad = parseInt(p[2], 10) || 0;
    agg[t] = agg[t] || { ok: 0, bad: 0 }; agg[t].ok += ok; agg[t].bad += bad;
  });
  const rows = Object.keys(agg).map(t => ({ t, ...agg[t], p: Math.round(agg[t].bad / Math.max(1, agg[t].ok + agg[t].bad) * 100) })).sort((a, b) => b.p - a.p);
  return rows.map(r => r.p + '% galat  ' + r.t + '  (' + r.bad + ' galat / ' + (r.ok + r.bad) + ')').join('\n') + '\n\nSabse pehle ise padho: ' + (rows[0] ? rows[0].t : '-');
});
/* ---- #10 paper time plan ---- */
auto('paper-time-plan', 'Paper time plan', 'Har line: section | marks. Aakhri line: total minutes.', v => {
  const all = lines(v); let total = 180; const secs = [];
  all.forEach(l => { const m = l.match(/^(.+?)\|\s*(\d+)\s*$/); if (m) { if (/total|minutes|min/i.test(m[1])) total = parseInt(m[2], 10); else secs.push({ n: m[1].trim(), mk: parseInt(m[2], 10) }); } });
  const sumM = secs.reduce((a, b) => a + b.mk, 0) || 1;
  let acc = 0;
  const rows = secs.map(s => { const m = Math.round(total * s.mk / sumM); const start = acc; acc += m; return s.n + ': ' + m + ' min (' + start + '-' + acc + ' min) - ' + s.mk + ' marks'; });
  return rows.join('\n') + '\n\nTotal: ' + acc + ' min' + (acc !== total ? ' (target ' + total + ')' : '') + '\nTip: aakhri 10 min revision ke liye rakho.';
});
/* ---- #11 secret scan ---- */
auto('secret-scan', 'Secret scan', 'File ka text paste karo - shak wali lines, value redacted.', v => {
  const pats = [/api[_-]?key/i, /secret/i, /token/i, /password/i, /passwd/i, /-----BEGIN [A-Z ]*PRIVATE KEY/, /sk-[A-Za-z0-9]{16,}/, /AKIA[0-9A-Z]{16}/, /ghp_[A-Za-z0-9]{20,}/, /xox[bap]-/];
  const out = [];
  lines(v).forEach((l, i) => {
    if (pats.some(p => p.test(l))) {
      const red = l.replace(/([=:]\s*)(['"]?)([^\s'"]{6,})\2/g, (m, a, q) => a + q + '[REDACTED]' + q);
      out.push('line ' + (i + 1) + ': ' + red.slice(0, 120));
    }
  });
  return out.length ? out.join('\n') + '\n\n' + out.length + ' line shak wali. Value kahin copy mat karo; key badal do aur repo se hata do.' : 'Koi shak wali line nahi mili (' + lines(v).length + ' lines check ki).';
});
/* ---- #12 env example ---- */
auto('env-example', 'Env example', '.env paste karo - .env.example mil jayega, values khaali.', v => {
  return lines(v).map(l => {
    const m = l.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    return m ? m[1] + '=' : null;
  }).filter(Boolean).join('\n') + '\n\n# values khaali hain - asli .env kabhi commit mat karo.';
});
/* ---- #13 duplicate CSS ---- */
auto('dup-css', 'Duplicate CSS', 'Stylesheet paste karo - ek se zyada baar likhe selectors.', v => {
  const txt = String(v).replace(/\/\*[\s\S]*?\*\//g, '');
  const counts = {};
  (txt.match(/([^{}]+)\{/g) || []).forEach(sel => {
    sel.split(',').forEach(one => { const k = one.trim().replace(/\s+/g, ' '); if (!k || k.startsWith('@')) return; counts[k] = (counts[k] || 0) + 1; });
  });
  const dups = Object.keys(counts).filter(k => counts[k] > 1);
  return dups.length ? dups.map(d => counts[d] + 'x  ' + d).join('\n') + '\n\n' + dups.length + ' selector duplicate.' : 'Koi duplicate selector nahi mila.';
});
/* ---- #14 config validate ---- */
auto('config-validate', 'Config validate', 'JSON paste karo - error aur line number.', v => {
  try { const o = JSON.parse(v); return 'JSON theek hai.\nTop-level: ' + (Array.isArray(o) ? 'array, ' + o.length + ' items' : typeof o) + (o && !Array.isArray(o) ? '\nKeys: ' + Object.keys(o).join(', ') : ''); }
  catch (e) {
    const m = String(e.message).match(/position (\d+)/);
    let where = '';
    if (m) { const pos = parseInt(m[1], 10); const before = String(v).slice(0, pos); where = 'line ' + (before.split('\n').length) + ', column ' + (pos - before.lastIndexOf('\n')); }
    return 'JSON GALAT hai: ' + e.message + (where ? '\nJagah: ' + where : '');
  }
});
/* ---- #15 unused functions ---- */
auto('unused-functions', 'Unused functions', 'Ek JS file paste karo - jo functions kahin call nahi hote.', v => {
  const txt = String(v);
  const defs = [];
  const re = /function\s+([A-Za-z_$][\w$]*)\s*\(/g; let m;
  while ((m = re.exec(txt))) defs.push(m[1]);
  const re2 = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\(/g;
  while ((m = re2.exec(txt))) defs.push(m[1]);
  const unused = defs.filter(n => (txt.match(new RegExp('\\b' + n.replace(/\$/g, '\\$') + '\\b', 'g')) || []).length < 2);
  return 'Functions mile: ' + defs.length + '\nKahin call nahi hote (' + unused.length + '):\n' + (unused.length ? unused.map(u => '- ' + u).join('\n') : '- kuch nahi') + '\n\nNote: sirf is file ke andar dekha gaya hai; doosri files se call ho sakte hain.';
});
/* ---- #16 section zero ---- */
auto('section-zero', 'Section zero alert', 'Section | count lines - jahan 0 hai unki alert line.', v => {
  const zero = [], ok = [];
  lines(v).forEach(l => { const p = l.split('|').map(x => x.trim()); const n = parseInt(p[1], 10); (n === 0 ? zero : ok).push(p[0] + ': ' + (isNaN(n) ? '?' : n)); });
  return (zero.length ? 'ALERT - ye sections khaali hain:\n' + zero.map(z => '- ' + z).join('\n') : 'Koi section khaali nahi.') + '\n\nBaaki:\n' + ok.map(o => '- ' + o).join('\n');
});
/* ---- #17 weekly report ---- */
auto('weekly-report', 'Weekly library report', 'Hafte ka upload log (category | title) - section wise count aur gap.', v => {
  const rows = lines(v).map(l => l.split('|').map(x => x.trim())).filter(p => p.length >= 2);
  const by = {}; rows.forEach(p => { by[p[0]] = (by[p[0]] || 0) + 1; });
  const total = rows.length;
  const keys = Object.keys(by).sort((a, b) => by[b] - by[a]);
  return 'Is hafte: ' + total + ' kitabein\n\n' + keys.map(k => by[k] + '  ' + k + '  (' + Math.round(by[k] / Math.max(1, total) * 100) + '%)').join('\n') +
    '\n\nDhyan do: ' + (keys.length ? 'jo section list me hai hi nahi - ' + CATS_RULES.map(c => c[0]).filter(c => !by[c]).join(', ') : 'log khali hai');
});
;

/* ==== auto3.js ==== */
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
;

/* ==== auto4.js ==== */
/* Zama OS - AI-shaped features that work today with rules, ready for a model later */
auto('explain-report', 'Test report samjhao', 'Test report paste karo - aasan bhasha me: kya fail hua, kitna serious, pehle kya theek karo. Jo line samajh na aaye, woh alag dikhegi.', v => {
  const t = String(v);
  const FAILW = /^(fail|failed|fail\.|not ok|no|kharab|x|✗|❌)$/i;
  const PASSW = /^(pass|passed|pass\.|ok|yes|theek|✓|✅)$/i;
  const checks = [];        // {name, status}
  const unknown = [];       // lines we could not read
  const seen = new Map();   // name -> [statuses]
  const add = (name, status) => {
    name = name.replace(/^[\s\-*•·]+|[\s\-*•·:.—–]+$/g, '').trim();
    if (!name) return;
    const k = name.toLowerCase();
    if (!seen.has(k)) { seen.set(k, []); checks.push({ name, key: k }); }
    seen.get(k).push(status);
  };
  t.split('\n').map(l => l.trim()).filter(Boolean).forEach(line => {
    let m, hit = false;
    // "name: FAIL"  |  "name - fail"  |  "name = fail"
    if ((m = line.match(/^[-*•]?\s*(.+?)\s*[:=\-–—]\s*(fail(?:ed)?|pass(?:ed)?|ok|not ok|no|yes|kharab|theek|✓|✗|✅|❌)\b\.?$/i))) {
      add(m[1], FAILW.test(m[2]) ? 'fail' : 'pass'); hit = true;
    }
    // "FAIL: name"  |  "✗ name"
    if (!hit && (m = line.match(/^[-*•]?\s*(fail(?:ed)?|pass(?:ed)?|ok|not ok|✓|✗|✅|❌)\s*[:=\-–]\s*(.+)$/i))) {
      add(m[2], FAILW.test(m[1]) ? 'fail' : 'pass'); hit = true;
    }
    // "[High] name" / "[Medium] name" -> a bug line, counts as fail
    if (!hit && (m = line.match(/^\s*(\d+[.)])?\s*\[(high|medium|low)\]\s*(.+)$/i))) {
      add(m[3], 'fail'); hit = true;
    }
    // "name ✓" / "name ✗" (symbol at the end)
    if (!hit && (m = line.match(/^[-*•]?\s*(.+?)\s*([✓✅✗❌])$/))) {
      add(m[1], /[✓✅]/.test(m[2]) ? 'pass' : 'fail'); hit = true;
    }
    // "1. name ... FAIL" anywhere
    if (!hit && /\b(fail(?:ed)?|✗|❌)\b/i.test(line)) {
      add(line.replace(/\b(fail(?:ed)?|✗|❌)\b/gi, '').replace(/^\d+[.)]\s*/, ''), 'fail'); hit = true;
    }
    if (!hit && /\b(pass(?:ed)?|✓|✅)\b/i.test(line)) {
      add(line.replace(/\b(pass(?:ed)?|✓|✅)\b/gi, '').replace(/^\d+[.)]\s*/, ''), 'pass'); hit = true;
    }
    if (!hit) unknown.push(line);
  });
  const fails = [], passes = [], conflicts = [];
  checks.forEach(c => {
    const st = seen.get(c.key);
    const isFail = st.includes('fail'), isPass = st.includes('pass');
    if (isFail && isPass) { conflicts.push(c.name); fails.push(c.name); }
    else if (isFail) fails.push(c.name);
    else if (isPass) passes.push(c.name);
  });
  const high = (t.match(/\[high\]|\bhigh\b/gi) || []).length;
  const medium = (t.match(/\[medium\]|\bmedium\b/gi) || []).length;
  const L = [];
  L.push('Aasan bhasha me:');
  L.push(fails.length ? 'Ye cheezein kharab hain: ' + fails.join(', ') + '.' : (checks.length ? 'Koi cheez FAIL nahi hui.' : 'Is report me koi pass/fail line nahi mili.'));
  if (passes.length) L.push('Ye theek chali: ' + passes.join(', ') + '.');
  if (conflicts.length) L.push('Dhyan do: ek hi cheez do baar alag-alag likhi hai (pass aur fail) - ' + conflicts.join(', ') + '. Fail maan liya hai.');
  L.push('');
  L.push('Kitna serious: ' + (high ? 'zyada' : medium ? 'thoda' : fails.length ? 'kam' : 'koi problem nahi') +
    (high ? ' - ' + high + ' high bug' : '') + (medium ? ', ' + medium + ' medium bug' : '') + '.');
  if (unknown.length) {
    L.push('');
    L.push('Ye lines samajh nahi aayi (inhe khud dekh lo, chhoot na jaye):');
    unknown.slice(0, 8).forEach((u, i) => L.push('  ' + (i + 1) + '. ' + u.slice(0, 80)));
    if (unknown.length > 8) L.push('  ...aur ' + (unknown.length - 8) + ' lines.');
  }
  L.push('');
  L.push('Pehle kya karo:');
  let step = 1;
  if (high) L.push(step++ + '. High bug theek karo (yahi sabse pehle).');
  if (fails.length) L.push(step++ + '. ' + fails[0] + ' dobara test karo.');
  if (unknown.length) L.push(step++ + '. Jo lines samajh nahi aayi, unka format saaf karo (jaise: Naam: pass / Naam: fail).');
  if (step === 1) L.push('1. Agla feature banao, ya agla build test karo.');
  L.push('');
  L.push('Yaad rakho: ye raay rule se bani hai (report ke shabd padh kar), AI model se nahi.');
  return L.join('\n');
});

auto('site-plan', 'App ya site ka plan', 'Kya banana hai batao - kaunse page, kaunse section, kaunsi files aur pehle hafte ka kaam.', v => {
  const idea = String(v).trim();
  const t = idea.toLowerCase();
  const isApp = /app|android|apk|mobile/.test(t);
  const isShop = /shop|store|sell|dukan|order|cart/.test(t);
  const isBlog = /blog|story|kahani|article|post/.test(t);
  const pages = isApp ? ['Home', 'Kaam ka screen', 'Settings', 'About'] : ['Home', ...(isShop ? ['Shop', 'Item page', 'Cart', 'Order done'] : []), ...(isBlog ? ['Posts', 'Post page'] : []), 'About', 'Contact'];
  const files = isApp ? ['main.dart / index.js', 'screens/', 'theme.css', 'data.js', 'README.md'] : ['index.html', 'style.css', 'app.js', 'data.json', 'README.md'];
  const week = [
    'Din 1: kaagaz par 3 screen banao - kaun kya dekhega',
    'Din 2: rang (5 colour) aur font tay karo',
    'Din 3: pehla page banao, mobile size me dekho',
    'Din 4: form ya list jo asli kaam kare',
    'Din 5: data save karo (browser me ya file me)',
    'Din 6: phone par kholo, jo toota wo theek karo',
    'Din 7: deploy karo aur link kisi ko bhejo'
  ];
  return 'Idea: ' + (idea || '(khali)') + '\n\n' +
    'Pages (' + pages.length + '):\n' + pages.map((p, i) => (i + 1) + '. ' + p).join('\n') + '\n\n' +
    'Files:\n' + files.map(f => '- ' + f).join('\n') + '\n\n' +
    'Pehla hafta:\n' + week.join('\n') + '\n\n' +
    'Isse aage: Zama OS ke "App aur website banane me madad" wale tools (colour palette, meta tags, deploy checklist) ek ek karke chalao.';
});
;

/* ==== auto5.js ==== */
/* Zama OS - batch 5 automations (rules, no keys, no network) */
auto('quote-total', 'Quote total', 'Item | qty | rate lines do - har line ka total, poora total, 50% advance aur baaki nikal kar dikhega.', v => {
  const L = ['Quote:'], bad = [];
  let total = 0, n = 0;
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const qty = Number((p[1] || '').replace(/[^0-9.]/g, '')), rate = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || !qty || !rate) { bad.push((i + 1) + '. ' + l.slice(0, 60)); return; }
    const amt = qty * rate; total += amt; n++;
    L.push('  ' + p[0] + ': ' + qty + ' x ' + rate + ' = ' + amt.toFixed(2));
  });
  if (!n) L.push('  Koi sahi line nahi mili. Format: Naam | 2 | 150');
  L.push('');
  L.push('Poora total: ' + total.toFixed(2));
  L.push('Advance 50%: ' + (total / 2).toFixed(2));
  L.push('Baaki 50%: ' + (total / 2).toFixed(2));
  if (bad.length) { L.push(''); L.push('Ye lines chhoot gayi (format theek karo):'); bad.forEach(b => L.push('  ' + b)); }
  L.push('');
  L.push('Yaad rakho: ye hisaab rule se laga hai, AI se nahi. Paisa bhejne se pehle khud ek baar jaanch lo.');
  return L.join('\n');
});

auto('placeholder-check', 'Placeholder check', 'Message paste karo - {naam} jaise chhoote hue placeholder pakad kar dikhega, bhejne se pehle.', v => {
  const t = String(v), found = {}, order = [];
  const re = /\{\{?\s*([^{}\n]{1,30}?)\s*\}?\}|\$\{\s*([^}\n]{1,30}?)\s*\}|\[([A-Za-z][^\]\n]{1,30})\]|<([A-Za-z][^>\n]{1,30})>/g;
  let m;
  while ((m = re.exec(t))) {
    const name = (m[1] || m[2] || m[3] || m[4]).trim();
    if (!order.includes(name)) order.push(name);
    found[name] = (found[name] || 0) + 1;
  }
  const L = ['Placeholder check:'];
  if (!order.length) L.push('  Koi placeholder nahi mila - message bhejne layak lagta hai.');
  else {
    L.push('  ' + order.length + ' placeholder mile (' + order.reduce((a, k) => a + found[k], 0) + ' jagah):');
    order.forEach(k => L.push('  - ' + k + ' x' + found[k]));
    L.push('');
    L.push('Bhejne se pehle har ek ki jagah asli cheez likho, warna saamne wala samajh nahi payega.');
  }
  L.push('');
  L.push('Yaad rakho: ye rule se chala hai, AI se nahi.');
  return L.join('\n');
});

auto('meta-length', 'Meta description length', 'Ek line me ek description do - 155 se lambi, khaali, ya theek - sab list ho jayegi.', v => {
  const L = ['Meta description check:'], bad = [];
  let ok = 0;
  lines(v).forEach((l, i) => {
    const s = l.replace(/^[-*]\s*/, '').trim();
    const len = s.length;
    if (!len) { bad.push((i + 1) + '. khaali'); return; }
    if (len > 155) { bad.push((i + 1) + '. ' + len + ' akshar - 155 se ' + (len - 155) + ' zyada: ' + s.slice(0, 45) + '...'); return; }
    if (len < 70) { bad.push((i + 1) + '. ' + len + ' akshar - bahut chhoti (70 se kam)'); return; }
    ok++;
  });
  L.push('  Theek: ' + ok);
  if (bad.length) { L.push('  Theek karni hai: ' + bad.length); bad.forEach(b => L.push('  - ' + b)); }
  if (!bad.length && ok) L.push('  Sab theek hai.');
  L.push('');
  L.push('Yaad rakho: 155 akshar Google ke dikhne wale hisaab se rakha gaya rule hai, AI se nahi.');
  return L.join('\n');
});

auto('csv-columns', 'CSV column check', 'CSV paste karo - jis line me column kam ya zyada hain, woh line number ke saath milegi.', v => {
  const rows = lines(v);
  if (!rows.length) return 'CSV khaali hai. Pehli line header, uske baad data.';
  const count = l => {
    let n = 1, q = false;
    for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) n++; }
    return n;
  };
  const head = count(rows[0]), hdr = rows[0].split(',').map(s => s.trim().toLowerCase());
  const L = ['CSV column check:', '  Header me ' + head + ' column.'];
  const bad = [];
  rows.slice(1).forEach((r, i) => { const c = count(r); if (c !== head) bad.push('  - line ' + (i + 2) + ': ' + c + ' column (chahiye ' + head + ')'); });
  const dup = hdr.filter((h, i) => h && hdr.indexOf(h) !== i);
  if (bad.length) { L.push('  Galat lines: ' + bad.length); bad.slice(0, 15).forEach(b => L.push(b)); if (bad.length > 15) L.push('  ...aur ' + (bad.length - 15) + ' lines.'); }
  else L.push('  Sab lines me column barabar hain.');
  if (dup.length) L.push('  Ek hi naam ke column do baar: ' + [...new Set(dup)].join(', '));
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});
;

/* ==== auto6.js ==== */
/* Zama OS - batch 6 automations (rules, no keys, no network) */
auto('h1-count', 'H1 count', 'Page ka HTML paste karo - kis page me H1 zero hai ya ek se zyada, line number ke saath.', v => {
  const t = String(v), L = ['H1 count:'], found = [];
  const re = /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi;
  let m, n = 0;
  while ((m = re.exec(t))) { n++; found.push((m[1] || '').replace(/<[^>]+>/g, '').trim().slice(0, 50) || '(khaali)'); }
  L.push('  H1 mile: ' + n);
  if (!n) { L.push('  Ek bhi H1 nahi - page ko ek saaf H1 chahiye.'); L.push('  Kya karo: <h1>Mein heading</h1> sabse upar daalo.'); }
  else if (n === 1) L.push('  Theek hai: "' + found[0] + '"');
  else { L.push('  Ek se zyada H1 - search me confuse hota hai:'); found.forEach((f, i) => L.push('  ' + (i + 1) + '. ' + f)); L.push('  Kya karo: sirf pehla H1 rakho, baaki H2 banao.'); }
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('image-alt', 'Image alt check', 'HTML paste karo - jis img me alt nahi hai ya khaali hai, woh line number ke saath milegi.', v => {
  const t = String(v), L = ['Image alt check:'], bad = [], ok = [];
  const re = /<img\b[^>]*>/gi;
  let m, n = 0;
  while ((m = re.exec(t))) {
    n++;
    const tag = m[0];
    const alt = tag.match(/\balt\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const src = tag.match(/\bsrc\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const name = src ? (src[2] || src[3] || src[4] || '') : '(src nahi)';
    if (!alt) bad.push('  - ' + name + ': alt nahi hai');
    else if (!(alt[2] || alt[3] || alt[4] || '').trim()) bad.push('  - ' + name + ': alt khaali hai');
    else ok.push(name);
  }
  L.push('  Images: ' + n + ' | alt theek: ' + ok.length);
  if (!n) L.push('  Is HTML me koi img nahi mili.');
  else if (!bad.length) L.push('  Sab images me alt likha hai.');
  else { L.push('  Theek karni hai: ' + bad.length); bad.slice(0, 12).forEach(b => L.push(b)); if (bad.length > 12) L.push('  ...aur ' + (bad.length - 12)); }
  L.push('');
  L.push('Yaad rakho: ye rule se chala hai, AI se nahi.');
  return L.join('\n');
});

auto('todo-age', 'Todo age', 'TODO lines paste karo (date ke saath) - 30 din se purane TODO alag dikh jayenge.', v => {
  const t = String(v), L = ['Todo age:'], old = [], undated = [], fresh = [];
  const now = Date.now(), day = 86400000;
  lines(t).forEach(l => {
    if (!/todo/i.test(l)) return;
    const d = l.match(/(\d{4}-\d{2}-\d{2})|(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
    let ts = null;
    if (d) {
      if (d[1]) ts = Date.parse(d[1]);
      else { const y = d[4].length === 2 ? '20' + d[4] : d[4]; ts = Date.parse(y + '-' + d[3].padStart(2, '0') + '-' + d[2].padStart(2, '0')); }
    }
    const txt = l.replace(/^[-*\/\s#]+/, '').slice(0, 70);
    if (!ts || isNaN(ts)) undated.push(txt);
    else { const days = Math.floor((now - ts) / day); if (days >= 30) old.push(txt + '  (' + days + ' din purana)'); else fresh.push(txt + '  (' + days + ' din)'); }
  });
  L.push('  30 din se purane: ' + old.length);
  old.slice(0, 10).forEach(o => L.push('  - ' + o));
  if (fresh.length) { L.push('  Naye: ' + fresh.length); fresh.slice(0, 5).forEach(o => L.push('  - ' + o)); }
  if (undated.length) { L.push('  Bina date ke: ' + undated.length); undated.slice(0, 5).forEach(o => L.push('  - ' + o)); }
  if (!old.length && !fresh.length && !undated.length) L.push('  Koi TODO line nahi mili.');
  L.push('');
  L.push('Yaad rakho: date rule se gini hai, AI se nahi.');
  return L.join('\n');
});

auto('mistake-types', 'Mistake types', 'Galat sawalon ki list do - har topic me kitni galtiyan hui, sabse kamzor pehle.', v => {
  const L = ['Mistake types:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2 || !p[0]) return;
    const topic = p[0], kind = p[1] || 'samajh nahi aaya';
    map[topic] = map[topic] || { n: 0, kinds: {} };
    map[topic].n++; map[topic].kinds[kind] = (map[topic].kinds[kind] || 0) + 1;
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Koi line samajh nahi aayi. Format: Topic | galti ka type'); return L.join('\n'); }
  keys.sort((a, b) => map[b].n - map[a].n);
  L.push('  Sabse zyada galtiyan:');
  keys.slice(0, 5).forEach((k, i) => {
    const kinds = Object.entries(map[k].kinds).sort((a, b) => b[1] - a[1]).map(x => x[0] + ' x' + x[1]).join(', ');
    L.push('  ' + (i + 1) + '. ' + k + ' - ' + map[k].n + ' galti (' + kinds + ')');
  });
  L.push('');
  L.push('Pehla kaam: ' + keys[0] + ' ka basic dobara padho, phir 5 sawal usi topic ke.');
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});
;

/* ==== auto7.js ==== */
/* Zama OS - batch 7 automations (rules, no keys, no network) */
auto('import-path-check', 'Import path check', 'JS ka code paste karo - imports ki list, duplicate aur shak wale path alag dikhenge.', v => {
  const t = String(v), L = ['Import path check:'], rel = [], bare = [];
  const re = /(?:import\s[^'"]*from\s*|import\s*|require\s*\(\s*)['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(t))) { const p = m[1]; if (/^\.{1,2}\//.test(p)) rel.push(p); else bare.push(p); }
  L.push('  Relative imports: ' + rel.length + ' | package imports: ' + bare.length);
  if (bare.length) L.push('  Packages: ' + [...new Set(bare)].slice(0, 8).join(', '));
  const noExt = rel.filter(p => !/\.[a-z0-9]+$/i.test(p));
  if (noExt.length) { L.push('  Bina extension ke relative import (browser me tootega):'); [...new Set(noExt)].slice(0, 8).forEach(p => L.push('  - ' + p)); }
  const near = {};
  rel.forEach(p => { const k = p.replace(/^\.\//, '').replace(/\.js$/i, ''); near[k] = near[k] || new Set(); near[k].add(p); });
  const mixed = Object.entries(near).filter(([, s]) => s.size > 1);
  if (mixed.length) { L.push('  Ek hi file do tarah likhi hai:'); mixed.slice(0, 5).forEach(([k, s]) => L.push('  - ' + [...s].join('  vs  '))); }
  if (!rel.length && !bare.length) L.push('  Is code me koi import nahi mila.');
  L.push('');
  L.push('Seema: ye check sirf likhe hue path dekhta hai. File asli me hai ya nahi, woh repo khol kar hi pata chalega.');
  L.push('Yaad rakho: ye rule se chala hai, AI se nahi.');
  return L.join('\n');
});

auto('license-header', 'License header', 'Files ek ke baad ek paste karo (har file "===" line se alag) - jis file me license header nahi, woh milegi.', v => {
  const t = String(v), L = ['License header:'], blocks = t.split(/^\s*={3,}\s*$/m), bad = [];
  let ok = 0;
  blocks.map(b => b.trim()).filter(Boolean).forEach((b, i) => {
    const head = b.split('\n').slice(0, 4).join('\n');
    if (/(MIT|Apache|GPL|BSD|SPDX|Copyright|\(c\)|license)/i.test(head)) ok++;
    else bad.push('  - file ' + (i + 1) + ': ' + b.split('\n')[0].slice(0, 45));
  });
  L.push('  Header mila: ' + ok);
  if (bad.length) { L.push('  Header nahi mila: ' + bad.length); bad.slice(0, 10).forEach(b => L.push(b)); }
  if (!ok && !bad.length) L.push('  Koi file nahi mili. Har file ke beech "===" ki line daalo.');
  L.push('');
  L.push('Yaad rakho: ye pehli 4 line me shabd dhoondhta hai, AI se nahi.');
  return L.join('\n');
});

auto('uptime-digest', 'Uptime digest', 'Check history paste karo (line me time aur up/down) - kitni der down tha aur kab, hisaab ban jayega.', v => {
  const t = String(v), L = ['Uptime digest:'], events = [];
  lines(t).forEach(l => {
    const st = /\b(down|fail|error|503|502|500|timeout)\b/i.test(l) ? 'down' : (/\b(up|ok|200|pass)\b/i.test(l) ? 'up' : null);
    if (!st) return;
    const tm = l.match(/(\d{1,2}:\d{2})/), dt = l.match(/(\d{4}-\d{2}-\d{2})/);
    events.push({ st, tm: tm ? tm[1] : '', dt: dt ? dt[1] : '', raw: l.slice(0, 60) });
  });
  if (!events.length) { L.push('  Koi up/down line nahi mili. Misal: 2026-12-12 22:16 down'); return L.join('\n'); }
  const downs = events.filter(e => e.st === 'down'), ups = events.filter(e => e.st === 'up');
  L.push('  Total check: ' + events.length + ' | theek: ' + ups.length + ' | down: ' + downs.length);
  if (downs.length) {
    L.push('  Down kab:');
    downs.slice(0, 10).forEach(d => L.push('  - ' + (d.dt ? d.dt + ' ' : '') + d.tm + '  ' + d.raw));
    if (downs.length > 10) L.push('  ...aur ' + (downs.length - 10));
    L.push('  Down share: ' + Math.round((downs.length / events.length) * 100) + '% checks');
  } else L.push('  Sab checks theek - koi down nahi.');
  L.push('');
  L.push('Seema: ye sirf paste ki hui lines ginta hai; asli uptime tool ke record se mila kar dekho.');
  L.push('Yaad rakho: ye rule se chala hai, AI se nahi.');
  return L.join('\n');
});

auto('cost-watch', 'Cost watch', 'Mahine ke kharch ki lines do (Naam | rupaye) - total, sabse bada kharch, aur kya free hai kya paid.', v => {
  const L = ['Cost watch:'], items = [], bad = [];
  let total = 0;
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const amt = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || !p[1] || isNaN(amt)) { bad.push((i + 1) + '. ' + l.slice(0, 40)); return; }
    items.push({ n: p[0], a: amt }); total += amt;
  });
  items.sort((a, b) => b.a - a.a);
  L.push('  Total: ' + total.toFixed(2));
  if (items.length) {
    L.push('  Sabse bada: ' + items[0].n + ' - ' + items[0].a.toFixed(2) + (total ? ' (' + Math.round(items[0].a / total * 100) + '%)' : ''));
    const free = items.filter(x => x.a === 0), paid = items.filter(x => x.a > 0);
    L.push('  Free: ' + free.length + ' | Paid: ' + paid.length);
    if (paid.length) { L.push('  Paise ja rahe hain:'); paid.slice(0, 8).forEach(x => L.push('  - ' + x.n + ': ' + x.a.toFixed(2))); }
  }
  if (bad.length) { L.push('  Ye lines samajh nahi aayi:'); bad.slice(0, 6).forEach(b => L.push('  ' + b)); }
  L.push('');
  L.push('Yaad rakho: ye sirf aapki di hui lines ka jod hai. Kisi plan ka free limit kitna hai, woh us site par khud dekh lo - yahan koi limit nahi maani gayi.');
  return L.join('\n');
});
;

/* ==== auto8.js ==== */
/* Zama OS - batch 8 automations (rules, no keys, no network) */
auto('series-gaps', 'Series gap finder', 'Series ke jild numbers do - kaunse number chhoot gaye, woh list mil jayegi.', v => {
  const t = String(v), L = ['Series gap finder:'], nums = [];
  (t.match(/\d+/g) || []).forEach(n => { const x = parseInt(n, 10); if (x > 0 && x < 1000) nums.push(x); });
  const uniq = [...new Set(nums)].sort((a, b) => a - b);
  if (!uniq.length) { L.push('  Koi number nahi mila. Jild numbers likho: 1, 2, 4, 5'); return L.join('\n'); }
  L.push('  Numbers mile: ' + uniq.length + ' (' + uniq[0] + ' se ' + uniq[uniq.length - 1] + ')');
  const gaps = [];
  for (let i = uniq[0]; i <= uniq[uniq.length - 1]; i++) if (!uniq.includes(i)) gaps.push(i);
  if (gaps.length) {
    L.push('  Chhoot gaye (' + gaps.length + '): ' + gaps.slice(0, 30).join(', ') + (gaps.length > 30 ? ' ...' : ''));
    L.push('  Kya karo: in numbers ko dhoondo ya list se hata do, warna count galat lagega.');
  } else L.push('  Koi number chhoota nahi - series poori hai.');
  const dup = uniq.filter(n => nums.filter(x => x === n).length > 1);
  if (dup.length) L.push('  Do baar likhe numbers: ' + dup.join(', '));
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('syllabus-coverage', 'Syllabus coverage', 'Syllabus ke topic aur jo padh liya, dono do ("===" ke baad padha hua) - bacha hua topic milega.', v => {
  const t = String(v), parts = t.split(/^\s*={3,}\s*$/m);
  const clean = s => lines(s).map(x => x.replace(/^[-*\d.)\s]+/, '').trim().toLowerCase()).filter(Boolean);
  const all = clean(parts[0] || ''), done = clean(parts[1] || '');
  const L = ['Syllabus coverage:'];
  if (!all.length) { L.push('  Pehle syllabus ke topic likho, phir "===" line, phir jo padh liya.'); return L.join('\n'); }
  const left = all.filter(a => !done.some(d => d === a || d.includes(a) || a.includes(d)));
  L.push('  Syllabus: ' + all.length + ' | padh liya: ' + (all.length - left.length) + ' | baaki: ' + left.length);
  L.push('  Poora: ' + Math.round((all.length - left.length) / all.length * 100) + '%');
  if (left.length) { L.push('  Baaki topic:'); left.slice(0, 15).forEach(x => L.push('  - ' + x)); if (left.length > 15) L.push('  ...aur ' + (left.length - 15)); }
  else L.push('  Sab padh liya.');
  L.push('');
  L.push('Yaad rakho: ye naam milane se bana hai, AI se nahi. Naam bilkul alag likhe ho to nahi milega.');
  return L.join('\n');
});

auto('reading-time', 'Reading time estimate', 'Kitab ke page ya shabd do - kitna waqt lagega, roz ke hisaab se din bhi.', v => {
  const t = String(v), L = ['Reading time:'];
  const pages = (t.match(/(\d+)\s*(page|safhe|safha)/i) || [])[1];
  const words = (t.match(/(\d+)\s*(word|shabd|words)/i) || [])[1];
  let mins = 0, how = '';
  if (words) { mins = Number(words) / 150; how = words + ' shabd'; }
  else if (pages) { mins = Number(pages) * 1.5; how = pages + ' page (har page ~1.5 minute)'; }
  else {
    const n = (t.match(/\d+/) || [])[0];
    if (n) { mins = Number(n) * 1.5; how = n + ' (page maan liye)'; }
  }
  if (!mins) { L.push('  Number nahi mila. Misal: 120 page, ya 45000 shabd'); return L.join('\n'); }
  L.push('  ' + how + ' -> lagbhag ' + Math.max(1, Math.round(mins)) + ' minute (' + (mins / 60).toFixed(1) + ' ghante)');
  [30, 60, 120].forEach(d => L.push('  Roz ' + d + ' minute: ' + Math.ceil(mins / d) + ' din'));
  L.push('');
  L.push('Yaad rakho: ye andaza rule se hai (150 shabd/mnt), aapki raftaar alag ho sakti hai.');
  return L.join('\n');
});

auto('citation-check', 'Citation check', 'Kitab ke hawale paste karo - jis line me saal, page ya naam chhoot raha hai, woh milegi.', v => {
  const t = String(v), L = ['Citation check:'], bad = [], ok = [];
  lines(t).forEach((l, i) => {
    const s = l.replace(/^[-*\d.)\s]+/, '').trim();
    if (!s) return;
    const probs = [];
    if (!/\b(19|20)\d{2}\b/.test(s) && !/\b(1[0-4])\d{2}\b/.test(s)) probs.push('saal nahi');
    if (!/\b(p\.?|page|safha|jild|vol\.?)\s*\d+/i.test(s) && !/\d+\s*\/\s*\d+/.test(s)) probs.push('page/jild nahi');
    if (s.length < 12) probs.push('bahut chhota');
    if (probs.length) bad.push('  - line ' + (i + 1) + ': ' + probs.join(', ') + '  ->  ' + s.slice(0, 45));
    else ok.push(s);
  });
  L.push('  Theek lag rahe: ' + ok.length + ' | adhoore: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Koi line nahi mili.');
  L.push('');
  L.push('Yaad rakho: ye sirf shak dikhata hai, asli kitab se milana aapka kaam hai. AI se nahi.');
  return L.join('\n');
});
;

/* ==== auto9.js ==== */
/* Zama OS - batch 9 automations (rules, no keys, no network) */
auto('caption-length', 'Caption length check', 'Caption paste karo - kitne akshar, kitne hashtag, aur kya limit se zyada hai.', v => {
  const t = String(v), L = ['Caption length check:'];
  const len = t.trim().length, tags = (t.match(/#[^\s#]+/g) || []);
  L.push('  Akshar: ' + len + ' | hashtag: ' + tags.length + ' | line: ' + t.split('\n').length);
  if (len > 2200) L.push('  Bahut lambi - Instagram ki limit 2200 akshar hai. Kaato: ' + (len - 2200) + ' akshar.');
  else if (len > 1800) L.push('  Limit ke paas hai (2200 me se ' + len + ').');
  else L.push('  Lambai theek hai.');
  if (tags.length > 15) L.push('  Hashtag zyada hain (' + tags.length + ') - 10 se 15 theek rehte hain.');
  const first = t.trim().split('\n')[0] || '';
  if (first.length > 125) L.push('  Pehli line ' + first.length + ' akshar - feed me ~125 ke baad "more" aa jata hai.');
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('hashtag-mix', 'Hashtag mix', 'Hashtag list do - kitne hain, kaunse do baar, aur kaunse bahut aam hain.', v => {
  const t = String(v), L = ['Hashtag mix:'];
  const tags = (t.match(/#[^\s#,]+/g) || []).map(s => s.toLowerCase());
  const uniq = [...new Set(tags)];
  if (!tags.length) { L.push('  Koi hashtag nahi mila. # likh kar hashtag do.'); return L.join('\n'); }
  const dup = uniq.filter(x => tags.filter(y => y === x).length > 1);
  L.push('  Total: ' + tags.length + ' | alag-alag: ' + uniq.length);
  if (dup.length) L.push('  Do baar: ' + dup.join(', '));
  const broad = ['#love', '#instagood', '#follow', '#like', '#reels', '#viral', '#trending', '#foryou'];
  const b = uniq.filter(x => broad.includes(x));
  if (b.length) L.push('  Bahut aam (chhote account par kuch nahi karte): ' + b.join(', '));
  if (uniq.length < 5) L.push('  Kam hashtag - 8 se 12 try karo.');
  if (uniq.length > 20) L.push('  Bahut zyada - 8 se 12 par rakho.');
  L.push('');
  L.push('Yaad rakho: ye list ginti hai; kaunsa hashtag chalega woh data se pata chalta hai, AI se nahi.');
  return L.join('\n');
});

auto('title-length', 'Title length check', 'Ek line me ek title do - 60 akshar se lambi titles alag dikh jayengi.', v => {
  const L = ['Title length check:'], long = [], ok = [];
  lines(v).forEach((l, i) => {
    const s = l.replace(/^[-*\d.)\s]+/, '').trim();
    if (!s) return;
    if (s.length > 60) long.push('  - ' + s.length + ' akshar: ' + s.slice(0, 55) + '...');
    else ok.push(s);
  });
  L.push('  Theek (60 ya kam): ' + ok.length + ' | lambi: ' + long.length);
  long.slice(0, 12).forEach(x => L.push(x));
  if (!long.length && !ok.length) L.push('  Koi title nahi mili.');
  L.push('');
  L.push('Yaad rakho: 60 akshar search me dikhne wale hisaab se hai, AI se nahi.');
  return L.join('\n');
});

auto('anchor-text', 'Anchor text check', 'HTML ya markdown ke link do - jis link ka text "click here" jaisa hai ya khaali hai, woh milega.', v => {
  const t = String(v), L = ['Anchor text check:'], bad = [], ok = [];
  let m;
  const html = /<a\b[^>]*href\s*=\s*["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = html.exec(t))) {
    const href = m[1], txt = (m[2] || '').replace(/<[^>]+>/g, '').trim();
    if (!txt) bad.push('  - khaali text -> ' + href.slice(0, 40));
    else if (/^(click here|here|yahan|yaha click|padho|read more|more|link)$/i.test(txt)) bad.push('  - "' + txt + '" -> ' + href.slice(0, 40));
    else ok.push(txt.slice(0, 30));
  }
  const md = /\[([^\]]*)\]\(([^)]+)\)/g;
  while ((m = md.exec(t))) {
    const txt = (m[1] || '').trim(), href = m[2];
    if (!txt) bad.push('  - khaali text -> ' + href.slice(0, 40));
    else if (/^(click here|here|yahan|read more|more|link)$/i.test(txt)) bad.push('  - "' + txt + '" -> ' + href.slice(0, 40));
    else ok.push(txt.slice(0, 30));
  }
  L.push('  Link theek: ' + ok.length + ' | theek karni hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Koi link nahi mila.');
  L.push('');
  L.push('Yaad rakho: ye shabd milane se chala hai, AI se nahi.');
  return L.join('\n');
});
;

/* ==== auto10.js ==== */
/* Zama OS - batch 10 automations (rules, no keys, no network) */
auto('deploy-checklist', 'Deploy checklist', 'Project ka naam aur type do - deploy se pehle ke 8 step ki list ban jayegi.', v => {
  const t = String(v).toLowerCase(), L = [];
  const kind = /apk|android|app/.test(t) ? 'app' : (/game/.test(t) ? 'game' : 'site');
  const name = (String(v).split('|')[0] || 'project').trim().slice(0, 40);
  L.push('Deploy checklist - ' + name + ' (' + kind + '):');
  const base = ['Sab file ek jagah, aur koi khaali ya 0 KB file nahi', 'Har page ek baar phone par khola (desktop par nahi)', 'Links check: koi dead link nahi', 'Title aur description har page par', 'Koi password, key ya private link code me nahi', 'Purani build ka backup rakh liya'];
  const extra = kind === 'site' ? ['Page 100 KB se halka hai', '404 page banaya hua hai'] : (kind === 'app' ? ['APK ka size likh liya aur phone par install kiya', 'Purana APK backup me hai'] : ['Build ka number badhaya', 'Ek asli phone par khel kar dekha']);
  base.concat(extra).forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s));
  L.push('');
  L.push('Deploy ke baad: live link kholo, ek page par ek asli kaam karo, phir "ho gaya" likho.');
  L.push('Yaad rakho: ye list rule se bani hai, AI se nahi.');
  return L.join('\n');
});

auto('404-text', '404 page text', 'Site ka naam do - 404 page ka text aur do link ka snippet mil jayega.', v => {
  const name = (String(v).split('|')[0] || 'Yahan').trim().slice(0, 40) || 'Yahan';
  const L = ['404 page - ' + name + ':', '', '  Ye page nahi mila.', '  Ho sakta hai link purana ho ya address me galti ho.', '', '  Yahan se aage badho:', '  - Ghar (home page)', '  - Saari cheezein (list page)', '', 'Snippet (copy karo):'];
  L.push('<h1>Ye page nahi mila</h1>');
  L.push('<p>Ho sakta hai link purana ho ya address me galti ho.</p>');
  L.push('<p><a href="/">Ghar</a> &middot; <a href="/list.html">Saari cheezein</a></p>');
  L.push('');
  L.push('Yaad rakho: ye text rule se bana hai; link apne site ke hisaab se badal lo.');
  return L.join('\n');
});

auto('script-order-fix', 'Script order fix', 'HTML paste karo - script tags ka order, defer/async aur shak wali jagah dikh jayegi.', v => {
  const t = String(v), L = ['Script order check:'], list = [], probs = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, n = 0;
  while ((m = re.exec(t))) {
    n++;
    const attrs = m[1] || '', body = (m[2] || '').trim();
    const src = (attrs.match(/src\s*=\s*["']([^"']+)["']/i) || [])[1];
    const defer = /\bdefer\b/i.test(attrs), async = /\basync\b/i.test(attrs);
    const label = src || '(inline ' + body.length + ' akshar)';
    list.push('  ' + n + '. ' + label + (defer ? '  [defer]' : '') + (async ? '  [async]' : ''));
    if (!src && body && /getElementById|querySelector|addEventListener/i.test(body) && !/DOMContentLoaded|window.onload/i.test(body)) probs.push('  - inline script ' + n + ' page load se pehle chalta hai, element nahi milega: DOMContentLoaded me daalo');
    if (src && !defer && !async) probs.push('  - ' + src.slice(0, 40) + ' bina defer/async - page rukta hai');
    if (src && /^http/i.test(src)) probs.push('  - ' + src.slice(0, 40) + ' doosri site se aa raha hai; offline me tootega');
  }
  L.push('  Script tags: ' + n);
  list.slice(0, 12).forEach(x => L.push(x));
  if (n > 12) L.push('  ...aur ' + (n - 12));
  if (probs.length) { L.push('  Theek karo:'); probs.slice(0, 10).forEach(p => L.push(p)); }
  else if (n) L.push('  Order theek lagta hai.');
  else L.push('  Koi script tag nahi mila.');
  L.push('');
  L.push('Yaad rakho: ye tag padh kar chala hai; asli page par chala kar dekhna zaroori hai.');
  return L.join('\n');
});

auto('error-message-writer', 'Error message writer', 'Error ke case do (code | technical text) - user ke liye aasan message ban jayega.', v => {
  const L = ['Error messages:'], rows = [];
  const map = [
    [/\b(401|403|unauthor|forbidden|permission)\b/i, 'Aapke paas iski ijazat nahi. Dobara login karo, phir bhi na chale to admin se bolo.'],
    [/\b(404|not found|missing)\b/i, 'Ye cheez nahi mili. Link purana ho sakta hai.'],
    [/\b(429|rate limit|too many)\b/i, 'Bahut jaldi-jaldi koshish hui. Ek minute ruk kar dobara try karo.'],
    [/\b(500|502|503|server error|timeout)\b/i, 'Hamari taraf se dikkat hai. Thodi der baad dobara koshish karo.'],
    [/\b(network|offline|internet|fetch|connection)\b/i, 'Internet nahi mil raha. Data chalau kar dekho ya wifi se jodo.'],
    [/\b(quota|limit|storage|full)\b/i, 'Jagah ya limit poori ho gayi. Purani cheez hata kar dobara try karo.'],
    [/\b(invalid|format|parse|json)\b/i, 'File ya text ka format theek nahi. Wahi cheez saaf format me dobara do.']
  ];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const code = p[0] || '', text = p[1] || p[0] || '';
    const hit = map.find(m => m[0].test(code + ' ' + text));
    rows.push('  ' + (i + 1) + '. ' + (code || 'case') + ' -> ' + (hit ? hit[1] : 'Kuch galat hua. Dobara try karo; phir bhi na ho to screenshot bhej do.'));
  });
  if (!rows.length) { L.push('  Koi case nahi mila. Misal: 429 | too many requests'); return L.join('\n'); }
  rows.slice(0, 12).forEach(r => L.push(r));
  L.push('');
  L.push('Yaad rakho: ye rule se chuna gaya message hai; asli wajah log me dekho.');
  return L.join('\n');
});
;

/* ==== auto11.js ==== */
/* Zama OS - batch 11 automations (rules, no keys, no network) */
auto('form-fields', 'Form field list', 'Form ka maksad do - kaunse field chahiye aur har ek ka rule, list ban jayegi.', v => {
  const t = String(v).toLowerCase(), L = [];
  const name = String(v).split('|')[0].trim().slice(0, 40) || 'form';
  const kind = /order|shop|kharid|dukaan/.test(t) ? 'order' : (/contact|sampark|message|sawal/.test(t) ? 'contact' : (/login|signin|account/.test(t) ? 'login' : 'general'));
  const base = { order: [['Naam', 'zaroori, 3 se 40 akshar'], ['Mobile', 'zaroori, 10 ank'], ['Pata', 'zaroori, 10 se 200 akshar'], ['Cheez aur ginti', 'zaroori, 1 se 99'], ['Note', 'marzi, 200 akshar tak']], contact: [['Naam', 'zaroori'], ['Email ya mobile', 'ek zaroori'], ['Message', 'zaroori, 10 se 500 akshar']], login: [['Email ya mobile', 'zaroori'], ['Password', 'zaroori, 8 se 64 akshar']], general: [['Naam', 'zaroori'], ['Sampark', 'marzi'], ['Message', 'zaroori']] }[kind];
  L.push('Form field list - ' + name + ' (' + kind + '):');
  base.forEach((f, i) => L.push('  ' + (i + 1) + '. ' + f[0] + '  ->  ' + f[1]));
  L.push('');
  L.push('Har form me: bhejne ke baad "mil gaya" ka saaf message, aur galti par line ke neeche laal text.');
  L.push('Yaad rakho: ye list rule se bani hai, AI se nahi.');
  return L.join('\n');
});

auto('nav-order', 'Nav order', 'Pages ki list do - menu ka order aur naam, sabse zaroori pehle.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const L = ['Nav order:'];
  if (!items.length) { L.push('  Pages likho, ek line me ek. Misal: Home, Books, About, Contact'); return L.join('\n'); }
  const rank = p => { const s = p.toLowerCase(); if (/home|ghar|main/.test(s)) return 0; if (/shop|book|store|list|product/.test(s)) return 1; if (/about|bare|hamare/.test(s)) return 3; if (/contact|sampark|sampark/.test(s)) return 4; return 2; };
  const sorted = items.slice().sort((a, b) => rank(a) - rank(b));
  sorted.forEach((p, i) => L.push('  ' + (i + 1) + '. ' + p + (rank(p) === 0 ? '  (ghar - sabse pehle)' : rank(p) >= 3 ? '  (aakhir me)' : '')));
  L.push('');
  L.push('  Mobile par 5 se zyada item na rakho; baaki "More" ke andar.');
  L.push('Yaad rakho: ye tarteeb rule se hai; aapke kaam ka pehla page hi pehle rakho.');
  return L.join('\n');
});

auto('colour-palette', 'Colour palette', 'Brand ka naam aur mood do - 5 colour code aur text ke liye contrast jodi mil jayegi.', v => {
  const t = String(v).toLowerCase(), L = [];
  const mood = /night|raat|dark|game/.test(t) ? 'dark' : (/warm|garm|dukaan|shop|food/.test(t) ? 'warm' : (/library|kitab|ilm|study/.test(t) ? 'calm' : 'clean'));
  const sets = {
    dark: ['#0E1116', '#151A21', '#E8EDF2', '#3EA6FF', '#FFB020'],
    warm: ['#1B1310', '#241A15', '#FFF4E6', '#E8743B', '#2E7D6F'],
    calm: ['#F7F5EF', '#FFFFFF', '#1E2A32', '#1F6F5C', '#B4762A'],
    clean: ['#FFFFFF', '#F2F4F7', '#111827', '#2563EB', '#059669']
  }[mood];
  L.push('Palette - ' + (String(v).split('|')[0].trim().slice(0, 30) || 'brand') + ' (' + mood + '):');
  ['page background', 'card', 'text', 'primary (button/link)', 'accent (highlight)'].forEach((k, i) => L.push('  ' + k + ': ' + sets[i]));
  L.push('');
  L.push('  Text background par: ' + sets[2] + ' par ' + sets[0] + ' - contrast 12:1 se zyada, padhne me aasan.');
  L.push('  Button: ' + sets[3] + ' par safed text - chhote button par bhi saaf.');
  L.push('');
  L.push('Yaad rakho: ye tayyar palette rule se chuni hai; apna logo ka rang ho to wahi primary rakho.');
  return L.join('\n');
});

auto('font-pairing', 'Font pairing', 'Mood do - heading aur body ke liye font aur size, plus mobile par kya rakhein.', v => {
  const t = String(v).toLowerCase(), L = [];
  const kind = /urdu|arabic|islam|kitab/.test(t) ? 'urdu' : (/game|tech|code/.test(t) ? 'tech' : 'clean');
  const sets = {
    urdu: [['Noto Nastaliq Urdu', 'headings, Urdu text'], ['Noto Sans', 'body aur numbers'], ['18px body / 1.9 line-height', 'Urdu ke liye jagah chahiye']],
    tech: [['Inter', 'headings aur body'], ['JetBrains Mono', 'code aur numbers'], ['16px body / 1.6 line-height', 'mobile par aaram']],
    clean: [['System UI (phone ka apna font)', 'sabse tez, kuch download nahi'], ['Inter (optional)', 'agar doosra font chahiye'], ['16px body / 1.6 line-height', 'mobile par aaram']]
  }[kind];
  L.push('Font pairing (' + kind + '):');
  sets.forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s[0] + '  ->  ' + s[1]));
  L.push('');
  L.push('  Mobile par: heading 22-28px, body 16px, ek hi font family kaafi hai.');
  L.push('Yaad rakho: 3 GB phone par har extra font download bhaari padta hai; system font sabse tez hai.');
  return L.join('\n');
});
;

/* ==== auto12.js ==== */
/* Zama OS - batch 12 automations (rules, no keys, no network) */
auto('breakpoint-check', 'Mobile breakpoint check', 'CSS paste karo - kaunse mobile breakpoints chhoot rahe hain, list mil jayegi.', v => {
  const t = String(v), L = ['Mobile breakpoint check:'], found = [];
  const re = /@media[^{]*?(\d+)\s*px/gi;
  let m;
  while ((m = re.exec(t))) found.push(parseInt(m[1], 10));
  const uniq = [...new Set(found)].sort((a, b) => a - b);
  L.push('  Media queries mile: ' + uniq.length + (uniq.length ? ' (' + uniq.slice(0, 8).join(', ') + 'px)' : ''));
  const need = [[360, 'chhote phone'], [390, 'normal phone'], [430, 'bada phone'], [768, 'tablet']];
  const missing = need.filter(([w]) => !uniq.some(u => Math.abs(u - w) <= 24));
  if (!uniq.length) L.push('  Ek bhi breakpoint nahi - mobile par layout tootega. Kam se kam 390px ka ek media query daalo.');
  else if (missing.length) { L.push('  Ye cover nahi hue:'); missing.forEach(([w, k]) => L.push('  - ' + w + 'px (' + k + ')')); }
  else L.push('  Chhote phone se tablet tak cover hai.');
  if (/width:\s*\d{3,4}px/.test(t) && !/max-width/.test(t)) L.push('  Dhyan: fixed px width mili - usse mobile par horizontal scroll aata hai.');
  L.push('');
  L.push('Yaad rakho: ye CSS padh kar chala hai; asli phone par khol kar dekhna zaroori hai.');
  return L.join('\n');
});

auto('a11y-check', 'Accessibility quick check', 'HTML paste karo - lang, alt, label aur button text ki kami dikh jayegi.', v => {
  const t = String(v), L = ['Accessibility quick check:'], probs = [];
  if (/<html\b/i.test(t) && !/<html[^>]*\blang\s*=/i.test(t)) probs.push('  - <html> me lang nahi (jaise lang="hi" ya "ur")');
  const imgs = (t.match(/<img\b[^>]*>/gi) || []).filter(x => !/\balt\s*=/i.test(x));
  if (imgs.length) probs.push('  - ' + imgs.length + ' image bina alt');
  const inputs = (t.match(/<input\b[^>]*>/gi) || []).filter(x => !/type\s*=\s*["'](hidden|submit|button)["']/i.test(x));
  const noLabel = inputs.filter(x => !/\baria-label\s*=|\bid\s*=/.test(x));
  if (noLabel.length) probs.push('  - ' + noLabel.length + ' input bina label/id');
  const btn = (t.match(/<button\b[^>]*>([\s\S]*?)<\/button>/gi) || []).filter(x => !x.replace(/<[^>]+>/g, '').trim());
  if (btn.length) probs.push('  - ' + btn.length + ' button me koi text nahi (sirf icon)');
  if (/<a\b[^>]*href\s*=\s*["']#["']/i.test(t)) probs.push('  - "#" wale link hain, unhe asli page do');
  L.push('  Kami mili: ' + probs.length);
  probs.slice(0, 10).forEach(p => L.push(p));
  if (!probs.length) L.push('  Basic cheezein theek lag rahi hain.');
  L.push('');
  L.push('Yaad rakho: ye shabd aur tag dekh kar chala hai; screen reader se asli jaanch alag cheez hai.');
  return L.join('\n');
});

auto('favicon-list', 'Favicon list', 'Site ka naam do - kaunse size ke icon chahiye aur HTML snippet, sab mil jayega.', v => {
  const L = ['Favicon list:'];
  [['favicon.ico', '32x32', 'purane browser'], ['icon-192.png', '192x192', 'Android home screen'], ['icon-512.png', '512x512', 'splash aur store'], ['apple-touch-icon.png', '180x180', 'iPhone home screen']].forEach((f, i) => L.push('  ' + (i + 1) + '. ' + f[0] + '  ' + f[1] + '  (' + f[2] + ')'));
  L.push('');
  L.push('HTML (head me daalo):');
  L.push('<link rel="icon" href="/favicon.ico" sizes="32x32">');
  L.push('<link rel="icon" href="/icon-192.png" sizes="192x192">');
  L.push('<link rel="apple-touch-icon" href="/apple-touch-icon.png">');
  L.push('');
  L.push('Yaad rakho: 3 GB phone par icon chhota rakho - 512px se bada na karo.');
  return L.join('\n');
});

auto('meta-tags', 'Meta tag builder', 'Title, description aur image ke naam do - copy karne layak meta tags ban jayenge.', v => {
  const p = String(v).split('|').map(s => s.trim());
  const title = (p[0] || 'Mera page').slice(0, 70);
  const desc = (p[1] || 'Yahan page ka ek line me matlab likho.').slice(0, 160);
  const img = p[2] || '/preview.png';
  const L = ['Meta tags:', '', 'Title (' + title.length + ' akshar):', '  ' + title, '', 'Description (' + desc.length + ' akshar):', '  ' + desc, '', 'Copy karo:'];
  L.push('<title>' + title + '</title>');
  L.push('<meta name="description" content="' + desc + '">');
  L.push('<meta property="og:title" content="' + title + '">');
  L.push('<meta property="og:description" content="' + desc + '">');
  L.push('<meta property="og:image" content="' + img + '">');
  L.push('<meta name="twitter:card" content="summary_large_image">');
  L.push('');
  if (title.length > 60) L.push('Dhyan: title 60 akshar se lamba hai, search me kat jayega.');
  if (desc.length > 155) L.push('Dhyan: description 155 se lamba hai.');
  L.push('Yaad rakho: ye text rule se bana hai; image ka pura address daalna zaroori hai.');
  return L.join('\n');
});
;

/* ==== auto13.js ==== */
/* Zama OS - batch 13 automations (rules, no keys, no network) */
auto('apk-budget', 'APK size budget', 'Build ke naam aur size (MB) do - kaunsi build budget se bhaari hai, aur kitna badha.', v => {
  const L = ['APK size budget (60 MB):'], rows = [], bad = [];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const mb = Number((p[1] || p[0] || '').replace(/[^0-9.]/g, ''));
    if (isNaN(mb) || !mb) { bad.push('  - line ' + (i + 1) + ': size nahi mila'); return; }
    rows.push({ n: p[1] !== undefined ? p[0] : 'build ' + (i + 1), mb });
  });
  if (!rows.length) { L.push('  Format: build-42 | 48.5'); return L.join('\n'); }
  rows.forEach((r, i) => {
    const over = r.mb > 60;
    const prev = rows[i - 1];
    const diff = prev ? (r.mb - prev.mb) : 0;
    L.push('  ' + r.n + ': ' + r.mb.toFixed(1) + ' MB' + (over ? '  OVER budget by ' + (r.mb - 60).toFixed(1) : '  theek') + (prev ? (diff > 0 ? '  (+' + diff.toFixed(1) + ' pichli se)' : diff < 0 ? '  (' + diff.toFixed(1) + ' kam)' : '  (barabar)') : ''));
  });
  bad.slice(0, 5).forEach(b => L.push(b));
  L.push('');
  L.push('Yaad rakho: 60 MB ka budget rule hai; bhaari build 3 GB phone par install dheere karti hai.');
  return L.join('\n');
});

auto('crash-grouping', 'Crash grouping', 'Crash lines paste karo - ek jaisi crash ek saath gin kar sabse bada group pehle.', v => {
  const t = String(v), L = ['Crash grouping:'], groups = {};
  lines(t).forEach(l => {
    const m = l.match(/([A-Za-z_$][A-Za-z0-9_.$]*(?:Exception|Error|error|exception))/);
    const key = m ? m[1] : (l.split(/[:(]/)[0] || l).trim().slice(0, 40);
    if (!key) return;
    groups[key] = groups[key] || { n: 0, sample: l.slice(0, 70) };
    groups[key].n++;
  });
  const keys = Object.keys(groups).sort((a, b) => groups[b].n - groups[a].n);
  if (!keys.length) { L.push('  Koi crash line nahi mili.'); return L.join('\n'); }
  L.push('  Alag crash: ' + keys.length + ' | total lines: ' + keys.reduce((a, k) => a + groups[k].n, 0));
  keys.slice(0, 8).forEach((k, i) => L.push('  ' + (i + 1) + '. ' + k + ' x' + groups[k].n + '  |  ' + groups[k].sample));
  L.push('');
  L.push('Pehla kaam: ' + keys[0] + ' theek karo - sabse zyada log usi par atke hain.');
  L.push('Yaad rakho: ye naam se group kiya hai; asli wajah stack trace me neeche hoti hai.');
  return L.join('\n');
});

auto('commit-lint', 'Commit message check', 'Commit messages paste karo - lamba, khaali ya bina type wala message pakda jayega.', v => {
  const L = ['Commit message check:'], bad = [], ok = [];
  lines(v).forEach((l, i) => {
    const s = l.replace(/^[-*\d.)\s]+/, '').trim();
    if (!s) return;
    const probs = [];
    if (s.length > 72) probs.push('72 akshar se lamba');
    if (!/^(feat|fix|docs|chore|refactor|test|style|perf)(\(.+\))?!?:/i.test(s)) probs.push('type nahi (feat:/fix:/docs: likho)');
    if (/^(update|changes|stuff|fix|done|wip)\.?$/i.test(s)) probs.push('message se pata nahi chalta kya badla');
    if (probs.length) bad.push('  - ' + (i + 1) + '. "' + s.slice(0, 40) + '" -> ' + probs.join(', '));
    else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | theek karni hai: ' + bad.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Koi message nahi mila.');
  L.push('');
  L.push('Yaad rakho: ye format rule hai; message ka matlab aap hi sahi likh sakte ho.');
  return L.join('\n');
});

auto('readme-check', 'README check', 'README paste karo - kaunsa hissa chhoot raha hai (naam, chalane ka tarika, license), list mil jayegi.', v => {
  const t = String(v), L = ['README check:'], missing = [];
  const need = [[/^#\s+\S+/m, 'Naam (ek # heading)'], [/install|npm i|chala|chalao|chalane|kholo|start|run|setup/i, 'Chalane ka tarika'], [/what|kya|about|bare me/i, 'Ye kya hai (2 line)'], [/license|MIT|Apache/i, 'License'], [/contact|sampark|email/i, 'Contact'], [/screenshot|image|!\[/i, 'Ek screenshot']];
  need.forEach(([re, label]) => { if (!re.test(t)) missing.push('  - ' + label); });
  L.push('  Kami: ' + missing.length);
  missing.forEach(m => L.push(m));
  if (!missing.length) L.push('  Sab zaroori hisse maujood hain.');
  L.push('  Lambai: ' + t.trim().split('\n').length + ' line');
  L.push('');
  L.push('Yaad rakho: ye shabd dhoondhta hai, padh kar samajhna aapka kaam hai.');
  return L.join('\n');
});

auto('dependency-pin', 'Dependency pin check', 'Dependencies ki lines do (naam | version) - jo bina pin ke hain (^, ~, latest, *) woh milegi.', v => {
  const L = ['Dependency pin check:'], loose = [], pinned = [];
  lines(v).forEach(l => {
    const p = l.replace(/^[-*]\s*/, '').trim();
    const m = p.match(/["']?([@a-z0-9._\/-]+)["']?\s*[:@]?\s*["']?([~^]?[\d.*x]+|latest|\*)?/i);
    if (!m) return;
    const name = m[1], ver = m[2] || '';
    if (!ver || /^[~^*]|latest/i.test(ver)) loose.push('  - ' + name + (ver ? ': ' + ver : ': version nahi'));
    else pinned.push(name + '@' + ver);
  });
  L.push('  Pin: ' + pinned.length + ' | loose: ' + loose.length);
  loose.slice(0, 12).forEach(x => L.push(x));
  if (!loose.length && !pinned.length) L.push('  Koi dependency line nahi mili.');
  L.push('');
  L.push('Yaad rakho: pin karna rule hai - bina pin ke kal apne aap badal sakta hai. Update karna ho to jaan-boojh kar karo.');
  return L.join('\n');
});

auto('json-to-csv', 'JSON to CSV', 'JSON array (objects) paste karo - CSV table ban jayegi, columns sab objects se.', v => {
  let data;
  try { data = JSON.parse(String(v)); } catch (e) { return 'JSON theek nahi hai: ' + (e.message || 'parse fail') + '\nPehla akshar "[" ya "{" hona chahiye.'; }
  if (!Array.isArray(data)) data = [data];
  if (!data.length) return 'Array khaali hai.';
  const cols = [];
  data.forEach(o => Object.keys(o || {}).forEach(k => { if (!cols.includes(k)) cols.push(k); }));
  const esc = x => { const s = x === null || x === undefined ? '' : (typeof x === 'object' ? JSON.stringify(x) : String(x)); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const L = ['CSV (' + data.length + ' row, ' + cols.length + ' column):', cols.join(',')];
  data.slice(0, 200).forEach(o => L.push(cols.map(c => esc((o || {})[c])).join(',')));
  if (data.length > 200) L.push('# ...aur ' + (data.length - 200) + ' row (yahan sirf pehli 200)');
  L.push('');
  L.push('Yaad rakho: ye JSON ko table me badla hai, AI se nahi.');
  return L.join('\n');
});

auto('answer-check', 'Numeric answer check', 'Sawal | aapka jawab | sahi jawab - score aur galat list mil jayegi.', v => {
  const L = ['Numeric answer check:'], wrong = [];
  let n = 0, right = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const a = Number(p[1].replace(/[^0-9.-]/g, '')), b = Number(p[2].replace(/[^0-9.-]/g, ''));
    if (isNaN(a) || isNaN(b)) return;
    n++;
    if (Math.abs(a - b) < 0.001) right++;
    else wrong.push('  - ' + p[0].slice(0, 40) + ': aapka ' + a + ', sahi ' + b);
  });
  if (!n) { L.push('  Format: sawal | aapka jawab | sahi jawab'); return L.join('\n'); }
  L.push('  Sahi: ' + right + ' / ' + n + '  (' + Math.round(right / n * 100) + '%)');
  if (wrong.length) { L.push('  Galat:'); wrong.slice(0, 10).forEach(w => L.push(w)); L.push('  In sawalon ko dobara karo, phir agla test.'); }
  else L.push('  Sab sahi - agla topic lo.');
  L.push('');
  L.push('Yaad rakho: ye jod-ghat rule se check hua hai, AI se nahi.');
  return L.join('\n');
});
;

/* ==== auto14.js ==== */
/* Zama OS - batch 14 automations (rules, no keys, no network) */
auto('roman-spelling', 'Roman spelling line', 'Urdu/Arabic title paste karo - har line ka roman spelling ban jayega, jo letter nahi pata woh batayega.', v => {
  const map = {'ا':'a','آ':'aa','ب':'b','پ':'p','ت':'t','ٹ':'t','ث':'s','ج':'j','چ':'ch','ح':'h','خ':'kh','د':'d','ڈ':'d','ذ':'z','ر':'r','ڑ':'r','ز':'z','ژ':'zh','س':'s','ش':'sh','ص':'s','ض':'z','ط':'t','ظ':'z','ع':'','غ':'gh','ف':'f','ق':'q','ک':'k','ك':'k','گ':'g','ل':'l','م':'m','ن':'n','ں':'n','و':'o','ؤ':'o','ہ':'h','ھ':'h','ء':'','ی':'i','ي':'i','ے':'e','ئ':'i','َ':'a','ُ':'u','ِ':'i','ّ':'','ْ':''};
  const L = ['Roman spelling:'], unknown = {};
  lines(v).forEach((l, i) => {
    let out = '', unk = false;
    for (const ch of l) {
      if (map[ch] !== undefined) { out += map[ch]; continue; }
      if (/[A-Za-z0-9\s.,()\-]/.test(ch)) { out += ch; continue; }
      unknown[ch] = (unknown[ch] || 0) + 1; unk = true;
    }
    L.push('  ' + (i + 1) + '. ' + out.replace(/\s+/g, ' ').trim() + (unk ? '   [kuch letter samajh nahi aaye]' : ''));
  });
  const uk = Object.keys(unknown);
  if (uk.length) L.push('  Samajh nahi aaye: ' + uk.slice(0, 10).join(' ') + ' - inhe haath se theek karo.');
  L.push('');
  L.push('Yaad rakho: ye akshar-badal rule hai, tarjuma nahi. Naam ka sahi spelling aap hi tay karo.');
  return L.join('\n');
});

auto('search-gap', 'Search gap list', 'Search terms aur kitne result mile, do - jin par 0 result aaye woh list ho jayenge.', v => {
  const L = ['Search gap list:'], zero = [], low = [];
  let n = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const c = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (isNaN(c)) return;
    n++;
    if (c === 0) zero.push(p[0]); else if (c <= 2) low.push(p[0] + ' (' + c + ')');
  });
  if (!n) { L.push('  Format: term | results'); return L.join('\n'); }
  L.push('  Terms: ' + n + ' | 0 result: ' + zero.length + ' | 1-2 result: ' + low.length);
  if (zero.length) { L.push('  0 result wale (sabse zaroori):'); zero.slice(0, 15).forEach(z => L.push('  - ' + z)); }
  if (low.length) { L.push('  Kam result wale:'); low.slice(0, 10).forEach(z => L.push('  - ' + z)); }
  if (!zero.length && !low.length) L.push('  Har term par result aa raha hai.');
  L.push('');
  L.push('Kya karo: 0 result wale term ke liye doosra naam (synonym) bhi search me jodo.');
  return L.join('\n');
});

auto('unfinished-readers', 'Unfinished readers', 'Reader | kitab | page | total lines do - kiska padhna adhura hai, percent ke saath.', v => {
  const L = ['Unfinished readers:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 4) return;
    const page = Number(p[2].replace(/[^0-9]/g, '')), total = Number(p[3].replace(/[^0-9]/g, ''));
    if (!total) return;
    rows.push({ r: p[0], b: p[1], pct: Math.round(page / total * 100) });
  });
  if (!rows.length) { L.push('  Format: reader | kitab | page | total'); return L.join('\n'); }
  rows.sort((a, b) => a.pct - b.pct);
  L.push('  Total: ' + rows.length + ' | 100% tak pahunche: ' + rows.filter(x => x.pct >= 100).length);
  rows.filter(x => x.pct < 100).slice(0, 12).forEach(x => L.push('  - ' + x.r + ': ' + x.b + ' - ' + x.pct + '%'));
  L.push('');
  L.push('Kya karo: 20% se neeche wale ko yaad dila do - wahi sabse zyada rukte hain.');
  return L.join('\n');
});

auto('upload-ratio', 'Upload ratio check', 'File | size KB lines do - 0 KB, bahut chhoti aur average se ajeeb file pakdi jayegi.', v => {
  const L = ['Upload ratio check:'], rows = [], bad = [];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const kb = Number((p[1] || p[0] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(kb)) { bad.push('  - line ' + (i + 1) + ': size nahi mila'); return; }
    rows.push({ f: p[1] !== undefined ? p[0] : 'file ' + (i + 1), kb });
  });
  if (!rows.length) { L.push('  Format: kitab.pdf | 4200'); return L.join('\n'); }
  const avg = rows.reduce((a, r) => a + r.kb, 0) / rows.length;
  L.push('  Files: ' + rows.length + ' | average: ' + Math.round(avg) + ' KB');
  const zero = rows.filter(r => r.kb === 0), tiny = rows.filter(r => r.kb > 0 && r.kb < 20), odd = rows.filter(r => avg > 0 && (r.kb > avg * 8 || (r.kb < avg / 8 && r.kb >= 20)));
  if (zero.length) { L.push('  0 KB (upload rok do):'); zero.slice(0, 10).forEach(r => L.push('  - ' + r.f)); }
  if (tiny.length) { L.push('  20 KB se chhoti (shayad khaali file):'); tiny.slice(0, 8).forEach(r => L.push('  - ' + r.f + ' (' + r.kb + ' KB)')); }
  if (odd.length) { L.push('  Average se bahut alag:'); odd.slice(0, 8).forEach(r => L.push('  - ' + r.f + ' (' + r.kb + ' KB)')); }
  if (!zero.length && !tiny.length && !odd.length) L.push('  Sab file theek lag rahi hain.');
  bad.slice(0, 5).forEach(b => L.push(b));
  L.push('');
  L.push('Yaad rakho: ye size dekh kar chala hai; file khol kar dekhna alag cheez hai.');
  return L.join('\n');
});

auto('three-platform', 'Three platform status', 'Har platform ka status do - kaun up hai kaun down, ek line me saaf.', v => {
  const L = ['Three platform status:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    map[p[0]] = /\b(up|ok|live|200|theek)\b/i.test(p[1]);
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: EdgeOne | up / down'); return L.join('\n'); }
  keys.forEach(k => L.push('  ' + k + ': ' + (map[k] ? 'theek' : 'DOWN')));
  const down = keys.filter(k => !map[k]), up = keys.filter(k => map[k]);
  L.push('');
  if (!down.length) L.push('  Sab theek - kuch karne ki zaroorat nahi.');
  else if (up.length) L.push('  ' + down.join(', ') + ' down hai. Abhi ' + up.join(', ') + ' ka link do, phir theek hone par wapas check karo.');
  else L.push('  Sab down hai - pehle apni internet aur phir host ka status page dekho.');
  L.push('');
  L.push('Yaad rakho: ye aapke diye status se bana hai; khud check karna alag hai.');
  return L.join('\n');
});

auto('source-ledger', 'Source ledger', 'Claim | source | date lines do - jis claim ka source nahi ya date purani hai, woh milega.', v => {
  const L = ['Source ledger:'], noSrc = [], old = [], ok = [];
  const now = Date.now(), day = 86400000;
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const src = p[1] || '', dt = p[2] || '';
    const ts = dt ? Date.parse(dt) : NaN;
    if (!src) noSrc.push('  - line ' + (i + 1) + ': ' + p[0].slice(0, 45) + ' (source nahi)');
    else if (!isNaN(ts) && (now - ts) / day > 180) old.push('  - ' + p[0].slice(0, 40) + ' (' + Math.floor((now - ts) / day) + ' din purana)');
    else ok.push(p[0]);
  });
  L.push('  Theek: ' + ok.length + ' | source nahi: ' + noSrc.length + ' | 180 din se purane: ' + old.length);
  noSrc.slice(0, 10).forEach(x => L.push(x));
  old.slice(0, 10).forEach(x => L.push(x));
  if (!noSrc.length && !old.length && ok.length) L.push('  Har claim ke saath source aur taaza date hai.');
  L.push('');
  L.push('Yaad rakho: ye list aapke diye source par chalti hai; source khud jaanchna aapka kaam hai.');
  return L.join('\n');
});

auto('control-map', 'Control map', 'Action | key lines do - do baar wahi key, khaali key, aur bina key wala action pakda jayega.', v => {
  const L = ['Control map:'], keys = {}, rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const k = (p[1] || '').toUpperCase();
    rows.push({ a: p[0], k });
    if (k) keys[k] = (keys[k] || []).concat(p[0]);
  });
  if (!rows.length) { L.push('  Format: Forward | W'); return L.join('\n'); }
  L.push('  Actions: ' + rows.length + ' | keys: ' + Object.keys(keys).length);
  const dup = Object.entries(keys).filter(([, a]) => a.length > 1);
  if (dup.length) { L.push('  Ek key do kaam par:'); dup.forEach(([k, a]) => L.push('  - ' + k + ': ' + a.join(', '))); }
  const none = rows.filter(r => !r.k);
  if (none.length) L.push('  Bina key: ' + none.map(r => r.a).join(', '));
  const std = ['forward', 'back', 'left', 'right', 'jump', 'pause'];
  const miss = std.filter(s => !rows.some(r => r.a.toLowerCase().includes(s)));
  if (miss.length) L.push('  Standard action jo list me nahi: ' + miss.join(', '));
  L.push('');
  L.push('Yaad rakho: ye likhi hui list par chalta hai; phone par khel kar dekhna zaroori hai.');
  return L.join('\n');
});

auto('cover-size', 'Cover size check', 'Cover | 1080x1440 lines do - chhoti ya galat ratio wali cover pakdi jayegi.', v => {
  const L = ['Cover size check:'], bad = [], ok = [];
  lines(v).forEach(l => {
    const m = l.match(/(\d{2,5})\s*[x×]\s*(\d{2,5})/);
    const name = l.split('|')[0].trim().slice(0, 35);
    if (!m) { bad.push('  - ' + name + ': size nahi mila'); return; }
    const w = +m[1], h = +m[2], ratio = h / w, probs = [];
    if (w < 1080) probs.push('chaudi ' + w + ' (1080 chahiye)');
    if (Math.abs(ratio - 1.333) > 0.02) probs.push('ratio ' + ratio.toFixed(2) + ' (3:4 = 1.33 chahiye)');
    if (probs.length) bad.push('  - ' + name + ': ' + probs.join(', ')); else ok.push(name);
  });
  L.push('  Theek: ' + ok.length + ' | theek karni hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: cover1.png | 1080x1440');
  L.push('');
  L.push('Yaad rakho: 1080x1440 (3:4) rule hai; app khud crop karti hai to text kat jata hai.');
  return L.join('\n');
});

auto('scene-budget', 'Scene budget', 'Script ke scene aur maujood art do - kitne scene banane padenge, list ban jayegi.', v => {
  const t = String(v), parts = t.split(/^\s*={3,}\s*$/m);
  const need = lines(parts[0] || '').map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const have = lines(parts[1] || '').map(x => x.replace(/^[-*\d.)\s]+/, '').trim().toLowerCase()).filter(Boolean);
  const L = ['Scene budget:'];
  if (!need.length) { L.push('  Pehle script ke scene likho, phir === line, phir maujood art.'); return L.join('\n'); }
  const missing = need.filter(n => !have.some(h => h.includes(n.toLowerCase()) || n.toLowerCase().includes(h)));
  L.push('  Scene chahiye: ' + need.length + ' | art maujood: ' + have.length + ' | banane padenge: ' + missing.length);
  if (missing.length) { L.push('  Banane wale scene:'); missing.slice(0, 15).forEach(m => L.push('  - ' + m)); }
  else L.push('  Sab scene ka art maujood hai.');
  L.push('');
  L.push('Kya karo: ' + (missing.length ? 'sabse aasan 2 scene pehle banao, phir shoot karo.' : 'ab shooting ka time hai.'));
  return L.join('\n');
});

auto('slot-clash', 'Slot clash', 'Video | date time lines do - ek hi time par do video ho to clash dikh jayega.', v => {
  const L = ['Slot clash:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const dt = (p[1] || '').match(/(\d{4}-\d{2}-\d{2})?\s*(\d{1,2}:\d{2})/);
    if (!p[0] || !dt) return;
    rows.push({ v: p[0], d: dt[1] || '', t: dt[2] });
  });
  if (!rows.length) { L.push('  Format: video-1 | 2026-12-12 19:00'); return L.join('\n'); }
  const byTime = {};
  rows.forEach(r => { const k = (r.d + ' ' + r.t).trim(); byTime[k] = (byTime[k] || []).concat(r.v); });
  const clash = Object.entries(byTime).filter(([, v]) => v.length > 1);
  L.push('  Slots: ' + Object.keys(byTime).length + ' | clash: ' + clash.length);
  if (clash.length) clash.forEach(([k, v]) => L.push('  - ' + k + ': ' + v.join(' aur ')));
  else L.push('  Koi clash nahi.');
  L.push('');
  L.push('Yaad rakho: ye time text se milaya hai; alag timezone ho to khud dekh lo.');
  return L.join('\n');
});
;

/* ==== auto15.js ==== */
/* Zama OS - batch 15 automations (rules, no keys, no network) */
auto('redirect-chain', 'Redirect chain', 'From | to pairs do - lambi chain aur loop (gol-gol) pakdi jayegi.', v => {
  const L = ['Redirect chain:'], map = {};
  lines(v).forEach(l => { const p = l.split('|').map(s => s.trim()); if (p[0] && p[1]) map[p[0]] = p[1]; });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: /old | /new'); return L.join('\n'); }
  const loops = [], long = [];
  keys.forEach(k => {
    const seen = [k]; let cur = map[k], steps = 1;
    while (cur && map[cur] !== undefined && steps < 12) {
      if (seen.includes(cur)) { loops.push('  - ' + seen.join(' -> ') + ' -> ' + cur); return; }
      seen.push(cur); cur = map[cur]; steps++;
    }
    if (steps > 2) long.push('  - ' + seen.join(' -> '));
  });
  L.push('  Redirects: ' + keys.length);
  const uniqLoops = [...new Set(loops.map(x => x.replace(/^\s*-\s*/, '').split(' -> ').slice(0, -1).sort().join('|')))];
  const loopShown = {};
  const loopLines = [];
  loops.forEach(x => { const k = x.replace(/^\s*-\s*/, '').split(' -> ').slice(0, -1).sort().join('|'); if (!loopShown[k]) { loopShown[k] = 1; loopLines.push(x); } });
  if (loopLines.length) { L.push('  LOOP (page kabhi nahi khulega):'); loopLines.slice(0, 4).forEach(x => L.push(x)); }
  if (long.length) { L.push('  Lambi chain (ek hop me seedha kar do):'); long.slice(0, 6).forEach(x => L.push(x)); }
  if (!loops.length && !long.length) L.push('  Sab seedhe redirect hain.');
  L.push('');
  L.push('Yaad rakho: ye aapke diye pairs par chala hai; asli server ka behaviour khud check karo.');
  return L.join('\n');
});

auto('og-preview', 'OG preview check', 'Page ka HTML paste karo - WhatsApp/social preview ke tags maujood hain ya nahi.', v => {
  const t = String(v), L = ['OG preview check:'], miss = [];
  const has = re => re.test(t);
  if (!has(/property\s*=\s*["']og:title["']/i)) miss.push('og:title');
  if (!has(/property\s*=\s*["']og:description["']/i)) miss.push('og:description');
  if (!has(/property\s*=\s*["']og:image["']/i)) miss.push('og:image');
  if (!has(/property\s*=\s*["']og:url["']/i)) miss.push('og:url');
  if (!has(/<title>[^<]+<\/title>/i)) miss.push('<title>');
  L.push('  Kami: ' + miss.length);
  if (miss.length) { L.push('  Chhoot rahe:'); miss.forEach(m => L.push('  - ' + m)); L.push('  Iske bina WhatsApp par link khaali box jaisa dikhta hai.'); }
  else L.push('  Sab preview tags maujood hain.');
  const img = (t.match(/og:image["']\s*content\s*=\s*["']([^"']+)/i) || [])[1];
  if (img) L.push('  Image: ' + img.slice(0, 60) + ' (1200x630 theek rehta hai)');
  L.push('');
  L.push('Yaad rakho: ye tag dekh kar chala hai; asli preview WhatsApp me link bhej kar dekho.');
  return L.join('\n');
});

auto('mixed-content', 'Mixed content check', 'Page ka HTML paste karo - http:// wali cheezein https page par block ho jati hain.', v => {
  const t = String(v), L = ['Mixed content check:'], bad = [];
  const re = /(?:src|href|action)\s*=\s*["'](http:\/\/[^"']+)["']/gi;
  let m;
  while ((m = re.exec(t))) bad.push('  - ' + m[1].slice(0, 70));
  const uniq = [...new Set(bad)];
  L.push('  http:// resources: ' + uniq.length);
  uniq.slice(0, 12).forEach(b => L.push(b));
  if (uniq.length) L.push('  Kya karo: har http:// ko https:// karo (agar site https par hai).');
  else L.push('  Koi http:// resource nahi mila.');
  if (/<form[^>]+action\s*=\s*["']http:/i.test(t)) L.push('  Dhyan: form http par ja raha hai - data safar me khula rehta hai.');
  L.push('');
  L.push('Yaad rakho: ye HTML padh kar chala hai, AI se nahi.');
  return L.join('\n');
});

auto('paper-blueprint', 'Paper blueprint', 'Subject | marks lines do - paper ka blueprint bane aur total marks jud jaye.', v => {
  const L = ['Paper blueprint:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const marks = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || !marks) return;
    rows.push({ s: p[0], m: marks }); total += marks;
  });
  if (!rows.length) { L.push('  Format: Algebra | 12'); return L.join('\n'); }
  rows.sort((a, b) => b.m - a.m);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.s + ': ' + r.m + ' marks (' + Math.round(r.m / total * 100) + '%)'));
  L.push('');
  L.push('  Total: ' + total + ' marks');
  L.push('  Sabse zyada marks: ' + rows[0].s + ' - ise pehle padho.');
  L.push('');
  L.push('Yaad rakho: ye aapke diye marks ka jod hai; asli paper ka pattern school se lo.');
  return L.join('\n');
});

auto('night-revision', 'Night revision list', 'Topic | kitna aata hai (1-5) do - raat ke liye tarteeb me list ban jayegi.', v => {
  const L = ['Night revision list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const c = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || !c) return;
    rows.push({ t: p[0], c });
  });
  if (!rows.length) { L.push('  Format: Trigonometry | 2  (1 = bilkul nahi aata, 5 = achha aata hai)'); return L.join('\n'); }
  rows.sort((a, b) => a.c - b.c);
  const weak = rows.filter(r => r.c <= 2), mid = rows.filter(r => r.c === 3);
  L.push('  Pehle (kamzor):');
  weak.slice(0, 5).forEach(r => L.push('  - ' + r.t + ' (' + r.c + '/5) - 15 minute'));
  if (mid.length) { L.push('  Phir (theek-theek):'); mid.slice(0, 3).forEach(r => L.push('  - ' + r.t + ' (' + r.c + '/5) - 10 minute')); }
  if (!weak.length) L.push('  Koi kamzor topic nahi - seedha test paper lagao.');
  L.push('');
  L.push('  Raat me naya topic nahi, sirf dohrana - neend bhi zaroori hai.');
  return L.join('\n');
});

auto('speed-budget', 'Speed budget', 'Page | load ms lines do - budget (2000 ms) se slow page alag dikhega.', v => {
  const L = ['Speed budget (2000 ms):'], rows = [], bad = [];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const ms = Number((p[1] || p[0] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || !ms) { bad.push('  - line ' + (i + 1) + ': time nahi mila'); return; }
    rows.push({ p: p[1] !== undefined ? p[0] : 'page ' + (i + 1), ms });
  });
  if (!rows.length) { L.push('  Format: /index.html | 850'); return L.join('\n'); }
  rows.sort((a, b) => b.ms - a.ms);
  L.push('  Pages: ' + rows.length + ' | budget ke andar: ' + rows.filter(r => r.ms <= 2000).length);
  rows.forEach(r => L.push('  - ' + r.p + ': ' + r.ms + ' ms' + (r.ms > 2000 ? '  SLOW (+' + (r.ms - 2000) + ')' : '  theek')));
  bad.slice(0, 4).forEach(b => L.push(b));
  L.push('');
  L.push('Yaad rakho: 2000 ms budget rule hai; 3G par asli waqt isse zyada hota hai.');
  return L.join('\n');
});

auto('freshness-check', 'Content freshness', 'Page | date lines do - 90 din se purane page alag dikh jayenge.', v => {
  const L = ['Content freshness:'], old = [], fresh = [];
  const now = Date.now(), day = 86400000;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0] || !d) return;
    const days = Math.floor((now - Date.parse(d[0])) / day);
    if (days > 90) old.push('  - ' + p[0] + ': ' + days + ' din purana');
    else fresh.push('  - ' + p[0] + ': ' + days + ' din');
  });
  L.push('  90 din se purane: ' + old.length + ' | taaza: ' + fresh.length);
  old.slice(0, 12).forEach(x => L.push(x));
  if (!old.length && !fresh.length) L.push('  Format: /books.html | 2026-12-12');
  else if (old.length) L.push('  Kya karo: in page par date ya naya content update karo.');
  L.push('');
  L.push('Yaad rakho: ye date aapke diye hisaab se hai, AI se nahi.');
  return L.join('\n');
});

auto('restore-drill', 'Restore drill', 'Backup | date | size lines do - kaunsa backup test karna hai aur kaise, plan mil jayega.', v => {
  const L = ['Restore drill:'], rows = [];
  const now = Date.now(), day = 86400000;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0]) return;
    rows.push({ n: p[0], days: d ? Math.floor((now - Date.parse(d[0])) / day) : null, size: p[2] || '' });
  });
  if (!rows.length) { L.push('  Format: backup-2026-12-12.zip | 2026-12-12 | 40 MB'); return L.join('\n'); }
  const dated = rows.filter(r => r.days !== null).sort((a, b) => a.days - b.days);
  const newest = dated[0], oldest = dated[dated.length - 1];
  L.push('  Backup: ' + rows.length);
  if (newest) L.push('  Sabse naya: ' + newest.n + ' (' + newest.days + ' din purana)');
  if (oldest && dated.length > 1) L.push('  Sabse purana: ' + oldest.n + ' (' + oldest.days + ' din purana)');
  L.push('  Test kaise karo:');
  L.push('  1. ' + (newest ? newest.n : 'naya backup') + ' kholo - file khulti hai ya nahi');
  L.push('  2. Andar ki main file kholo (data.json ya index.html)');
  L.push('  3. Ek page local me chalao - dikhta hai ya nahi');
  L.push('  4. Jo na chale, woh likh lo');
  L.push('');
  L.push('Yaad rakho: backup ka hona kaafi nahi - khol kar dekhna zaroori hai. Ye plan rule se bana hai.');
  return L.join('\n');
});

auto('access-review', 'Access review', 'Person | kya access lines do - jyada access wale aur bina wajah wale milega.', v => {
  const L = ['Access review:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    rows.push({ who: p[0], what: (p[1] || '').toLowerCase() });
  });
  if (!rows.length) { L.push('  Format: Ali | admin'); return L.join('\n'); }
  const admin = rows.filter(r => /admin|owner|full|write|edit/.test(r.what));
  const none = rows.filter(r => !r.what);
  L.push('  Log: ' + rows.length + ' | admin/write: ' + admin.length);
  if (admin.length) { L.push('  Poora access wale (inhe har mahine dekho):'); admin.slice(0, 10).forEach(r => L.push('  - ' + r.who + ': ' + (r.what || 'pata nahi'))); }
  if (none.length) { L.push('  Jinka access likha hi nahi: ' + none.map(r => r.who).join(', ')); }
  L.push('');
  L.push('Kya karo: jo kaam chhod chuka hai uska access hata do; jo sirf padhna chahiye use read-only karo.');
  L.push('Yaad rakho: ye list aapke diye naam par chalti hai; access hatana aapka kaam hai, ye khud nahi karta.');
  return L.join('\n');
});

auto('broken-link-report', 'Broken link report', 'Page | link | status lines do - kaunse page par kitne dead link hain, page ke hisaab se.', v => {
  const L = ['Broken link report:'], byPage = {};
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    if (/^(200|ok|theek|up)$/i.test(p[2])) return;
    total++;
    byPage[p[0]] = (byPage[p[0]] || []).concat(p[1]);
  });
  const pages = Object.keys(byPage);
  if (!pages.length) { L.push('  Koi dead link nahi mila (format: page | link | 404).'); return L.join('\n'); }
  L.push('  Dead links: ' + total + ' | page: ' + pages.length);
  pages.sort((a, b) => byPage[b].length - byPage[a].length).slice(0, 10).forEach(p => {
    L.push('  ' + p + ' - ' + byPage[p].length + ' dead');
    byPage[p].slice(0, 3).forEach(l2 => L.push('    - ' + l2.slice(0, 60)));
  });
  L.push('');
  L.push('Yaad rakho: ye aapke diye status par chala hai. Ek URL khulna alag cheez hai; site ke andar ke page dhoondhna alag.');
  return L.join('\n');
});
;

/* ==== auto16.js ==== */
/* Zama OS - batch 16 automations (rules, no keys, no network) */
auto('cover-text-fit', 'Cover text fit', 'Cover | text lines do - kaunse cover par text bahut lamba hai, 1080x1440 ke hisaab se.', v => {
  const L = ['Cover text fit (1080x1440):'], bad = [], ok = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const text = p[1] || '', n = text.length, words = text.split(/\s+/).filter(Boolean).length;
    if (!n) bad.push('  - ' + p[0] + ': text khaali hai');
    else if (n > 45) bad.push('  - ' + p[0] + ': ' + n + ' akshar, ' + words + ' shabd - chhota karo (45 tak)');
    else ok.push(p[0] + ' (' + n + ')');
  });
  L.push('  Theek: ' + ok.length + ' | chhota karna hai: ' + bad.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: cover1.png | Al-Kafi Jild 2');
  L.push('');
  L.push('  Mobile par cover chhota dikhta hai - 3 se 5 shabd sabse achhe lagte hain.');
  L.push('Yaad rakho: ye akshar ginta hai; asli cover par dekhna zaroori hai.');
  return L.join('\n');
});

auto('copy-mismatch', 'Copy page mismatch', 'Do jagah ka wahi text do (page A | page B) - jahan copy purani reh gayi, woh milega.', v => {
  const L = ['Copy page mismatch:'], bad = [], ok = [];
  const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const words = s => new Set(norm(s).split(' ').filter(Boolean));
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2 || !p[0] || !p[1]) return;
    const a = words(p[0]), b = words(p[1]);
    let same = 0; a.forEach(w => { if (b.has(w)) same++; });
    const sim = same / Math.max(1, Math.max(a.size, b.size));
    if (sim < 0.6) bad.push('  - "' + p[0].slice(0, 30) + '" vs "' + p[1].slice(0, 30) + '" (' + Math.round(sim * 100) + '% milta hai)');
    else ok.push(Math.round(sim * 100) + '%');
  });
  L.push('  Milte hain: ' + ok.length + ' | alag: ' + bad.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: page A ka text | page B ka text');
  L.push('');
  L.push('Yaad rakho: ye shabd milata hai; matlab badla hai ya nahi woh aap hi samjhoge.');
  return L.join('\n');
});

auto('upload-backfill', 'Upload date backfill', 'Kitab | date lines do - jiski date nahi, galat tarteeb me ya aage ki hai, woh milega.', v => {
  const L = ['Upload date backfill:'], rows = [], miss = [], future = [];
  const now = Date.now();
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0]) return;
    if (!d) { miss.push(p[0]); return; }
    const ts = Date.parse(d[0]);
    if (ts > now) future.push(p[0] + ' (' + d[0] + ')');
    rows.push({ b: p[0], d: d[0], ts });
  });
  rows.sort((a, b) => a.ts - b.ts);
  L.push('  Date ke saath: ' + rows.length + ' | bina date: ' + miss.length + ' | aage ki date: ' + future.length);
  if (miss.length) L.push('  Date nahi: ' + miss.slice(0, 10).join(', '));
  if (future.length) L.push('  Aage ki date (galat): ' + future.slice(0, 8).join(', '));
  if (rows.length) { L.push('  Sabse purani: ' + rows[0].b + ' (' + rows[0].d + ')'); L.push('  Sabse nayi: ' + rows[rows.length - 1].b + ' (' + rows[rows.length - 1].d + ')'); }
  L.push('');
  L.push('Kya karo: bina date wali kitabon par asli date daalo, aage ki date theek karo.');
  return L.join('\n');
});

auto('section-drift', 'Section count drift', 'Section | count do, phir ===, phir naya count - kis section me farq aaya, woh milega.', v => {
  const t = String(v), parts = t.split(/^\s*={3,}\s*$/m), L = ['Section count drift:'];
  const read = s => { const m = {}; lines(s || '').forEach(l => { const p = l.split('|').map(x => x.trim()); const c = Number((p[1] || '').replace(/[^0-9]/g, '')); if (p[0] && !isNaN(c)) m[p[0]] = c; }); return m; };
  const before = read(parts[0]), after = read(parts[1]);
  const keys = [...new Set(Object.keys(before).concat(Object.keys(after)))];
  if (!keys.length) { L.push('  Format: History | 647  (phir === line, phir naya count)'); return L.join('\n'); }
  let drift = 0;
  keys.forEach(k => {
    const a = before[k], b = after[k];
    if (a === undefined) { L.push('  + ' + k + ': naya section (' + b + ')'); drift++; }
    else if (b === undefined) { L.push('  - ' + k + ': gayab ho gaya (tha ' + a + ')'); drift++; }
    else if (a !== b) { L.push('  ~ ' + k + ': ' + a + ' -> ' + b + ' (' + (b - a > 0 ? '+' : '') + (b - a) + ')'); drift++; }
  });
  const totA = Object.values(before).reduce((x, y) => x + y, 0), totB = Object.values(after).reduce((x, y) => x + y, 0);
  L.push('');
  L.push('  Total: ' + totA + ' -> ' + totB + ' | badle section: ' + drift);
  if (!drift) L.push('  Koi farq nahi.');
  else L.push('  Kya karo: har badle section ki wajah likho (kitab add hui, ya category badli).');
  return L.join('\n');
});

auto('description-links', 'Description link check', 'Item | link lines do - khaali, http aur do jagah same link pakde jayenge.', v => {
  const L = ['Description link check:'], empty = [], http = [], seen = {}, dup = [];
  let n = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    n++;
    const link = p[1] || '';
    if (!link) { empty.push(p[0]); return; }
    if (/^http:\/\//i.test(link)) http.push(p[0] + ' -> ' + link.slice(0, 40));
    if (seen[link]) dup.push(p[0] + ' aur ' + seen[link] + ' (same link)');
    else seen[link] = p[0];
  });
  L.push('  Items: ' + n + ' | link nahi: ' + empty.length + ' | http: ' + http.length + ' | same link: ' + dup.length);
  if (empty.length) L.push('  Link nahi: ' + empty.slice(0, 8).join(', '));
  http.slice(0, 6).forEach(x => L.push('  - http (https karo): ' + x));
  dup.slice(0, 6).forEach(x => L.push('  - ' + x));
  if (!empty.length && !http.length && !dup.length) L.push('  Sab link theek lag rahe hain.');
  L.push('');
  L.push('Yaad rakho: ye likhe hue link par chala hai; link khulta hai ya nahi woh alag check hai.');
  return L.join('\n');
});

auto('upload-drift', 'Upload time drift', 'Upload | date lines do - uploads ke beech ka gap aur rukawat dikh jayegi.', v => {
  const L = ['Upload time drift:'], rows = [];
  const day = 86400000;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0] || !d) return;
    rows.push({ n: p[0], ts: Date.parse(d[0]), d: d[0] });
  });
  if (rows.length < 2) { L.push('  Kam se kam 2 upload chahiye (upload | 2026-12-12).'); return L.join('\n'); }
  rows.sort((a, b) => a.ts - b.ts);
  const gaps = [];
  for (let i = 1; i < rows.length; i++) gaps.push({ from: rows[i - 1].n, to: rows[i].n, days: Math.round((rows[i].ts - rows[i - 1].ts) / day) });
  const avg = gaps.reduce((a, g) => a + g.days, 0) / gaps.length;
  L.push('  Upload: ' + rows.length + ' | average gap: ' + avg.toFixed(1) + ' din');
  const stall = gaps.filter(g => g.days > avg * 2 + 1);
  stall.slice(0, 8).forEach(g => L.push('  - rukawat: ' + g.from + ' -> ' + g.to + ' (' + g.days + ' din)'));
  if (!stall.length) L.push('  Upload barabar chal rahe hain.');
  L.push('');
  L.push('Yaad rakho: ye date par chala hai; rukawat ki wajah aap hi bata sakte ho.');
  return L.join('\n');
});

auto('comment-backlog', 'Comment backlog', 'Date | comments lines do - kahan backlog badh raha hai, trend ke saath.', v => {
  const L = ['Comment backlog:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const c = Number((p[1] || '').replace(/[^0-9]/g, ''));
    const d = (p[0] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!d || isNaN(c)) return;
    rows.push({ d: d[0], c });
  });
  if (!rows.length) { L.push('  Format: 2026-12-12 | 14'); return L.join('\n'); }
  rows.sort((a, b) => a.d.localeCompare(b.d));
  const total = rows.reduce((a, r) => a + r.c, 0);
  L.push('  Din: ' + rows.length + ' | total comments: ' + total + ' | roz average: ' + Math.round(total / rows.length));
  const high = rows.filter(r => r.c > total / rows.length * 1.5);
  if (high.length) { L.push('  Zyada wale din:'); high.slice(0, 6).forEach(r => L.push('  - ' + r.d + ': ' + r.c)); }
  const first = rows[0].c, last = rows[rows.length - 1].c;
  L.push('  Trend: ' + (last > first ? 'badh raha hai' : last < first ? 'kam ho raha hai' : 'barabar'));
  L.push('');
  L.push('Kya karo: zyada comments wale din ka video dobara share karo - wahi log pasand kar rahe hain.');
  return L.join('\n');
});

auto('script-read-time', 'Script read time', 'Script paste karo - kitne shabd aur bolne me kitna waqt, reel ke hisaab se.', v => {
  const t = String(v).trim(), L = ['Script read time:'];
  const words = t.split(/\s+/).filter(Boolean).length;
  if (!words) { L.push('  Script khaali hai.'); return L.join('\n'); }
  const sec = Math.round(words / 130 * 60);
  L.push('  Shabd: ' + words);
  L.push('  Bolne ka waqt: ~' + sec + ' second (' + (sec / 60).toFixed(1) + ' minute, 130 shabd/mnt)');
  if (sec > 60) L.push('  Reel ke liye lamba hai (' + (sec - 60) + ' second zyada) - kaato ya do hisson me karo.');
  else if (sec < 10) L.push('  Bahut chhota hai - ek line aur jodo.');
  else L.push('  Reel ke liye theek lambai.');
  L.push('  Lines: ' + t.split('\n').filter(Boolean).length);
  L.push('');
  L.push('Yaad rakho: ye 130 shabd/mnt ka rule hai; aapki raftaar se farq aayega.');
  return L.join('\n');
});

auto('length-budget', 'Length budget', 'Hissa | shabd lines do - kaunsa hissa budget se lamba hai, list mil jayegi.', v => {
  const L = ['Length budget:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const w = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(w)) return;
    rows.push({ s: p[0], w });
  });
  if (!rows.length) { L.push('  Format: Hissa 1 | 120 shabd'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.w, 0), avg = total / rows.length;
  L.push('  Hissa: ' + rows.length + ' | total shabd: ' + total + ' | average: ' + Math.round(avg));
  rows.forEach(r => L.push('  - ' + r.s + ': ' + r.w + (r.w > avg * 1.5 ? '  (budget se lamba)' : r.w < avg * 0.5 ? '  (bahut chhota)' : '')));
  L.push('');
  L.push('Kya karo: lamba hissa kaato, uska hissa chhote hisse me jodo.');
  return L.join('\n');
});

auto('build-sort', 'Build sort', 'Build ke naam do - sahi tarteeb (purana se naya) aur ajeeb naam pakde jayenge.', v => {
  const L = ['Build sort:'], rows = [], odd = [];
  lines(v).forEach(l => {
    const s = l.replace(/^[-*\s]+/, '').trim();
    if (!s) return;
    const m = s.match(/v?(\d+)\.(\d+)\.(\d+)/i);
    if (!m) { odd.push(s); return; }
    rows.push({ s, key: [+m[1], +m[2], +m[3]] });
  });
  rows.sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.key[2] - b.key[2]);
  L.push('  Version wale: ' + rows.length + ' | bina number: ' + odd.length);
  rows.slice(-8).forEach(r => L.push('  - ' + r.s));
  if (rows.length) L.push('  Sabse naya: ' + rows[rows.length - 1].s);
  if (odd.length) L.push('  Naam theek karo (v0.1.x jaisa rakho): ' + odd.slice(0, 8).join(', '));
  L.push('');
  L.push('Yaad rakho: ye number se sort karta hai; naam ke aage ka text nahi dekhta.');
  return L.join('\n');
});
;

/* ==== auto17.js ==== */
/* Zama OS - batch 17 automations (rules, no keys, no network) */
auto('narration-sync', 'Narration sync', 'Scene | seconds aur narration ke shabd do - kahin awaaz aage-peeche to nahi, woh dikhega.', v => {
  const L = ['Narration sync (130 shabd/mnt):'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const sec = Number((p[1] || '').replace(/[^0-9.]/g, '')), words = Number((p[2] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || !sec || !words) return;
    const need = words / 130 * 60;
    rows.push({ s: p[0], sec, words, need });
  });
  if (!rows.length) { L.push('  Format: Scene 1 | 8 | 24   (scene | second | shabd)'); return L.join('\n'); }
  let off = 0;
  rows.forEach(r => {
    const d = r.need - r.sec;
    off += Math.abs(d);
    L.push('  ' + r.s + ': ' + r.sec + 's scene, ' + r.words + ' shabd = ' + Math.round(r.need) + 's awaaz' + (Math.abs(d) > 1.5 ? '  (' + (d > 0 ? 'awaaz ' + Math.round(d) + 's lambi' : 'awaaz ' + Math.round(-d) + 's chhoti') + ')' : '  theek'));
  });
  L.push('');
  L.push('  Total farq: ' + Math.round(off) + ' second');
  L.push('Kya karo: jahan awaaz lambi hai wahan shabd kaato; jahan chhoti hai wahan scene thoda lamba karo.');
  return L.join('\n');
});

auto('todo-harvest', 'Todo harvest', 'Code ya notes paste karo - TODO/FIXME lines nikal kar ek list ban jayegi.', v => {
  const t = String(v), L = ['Todo harvest:'], found = [];
  t.split('\n').forEach((l, i) => {
    const m = l.match(/\b(TODO|FIXME|HACK|XXX)\b[:\s-]*(.*)$/i);
    if (m) found.push({ i: i + 1, k: m[1].toUpperCase(), t: (m[2] || '').trim().slice(0, 70) });
  });
  if (!found.length) { L.push('  Koi TODO nahi mila.'); return L.join('\n'); }
  L.push('  Mile: ' + found.length);
  const byKind = {};
  found.forEach(f => { byKind[f.k] = (byKind[f.k] || 0) + 1; });
  L.push('  ' + Object.entries(byKind).map(([k, c]) => k + ': ' + c).join(' | '));
  found.slice(0, 20).forEach(f => L.push('  - line ' + f.i + ' [' + f.k + '] ' + (f.t || '(khaali)')));
  if (found.length > 20) L.push('  ...aur ' + (found.length - 20));
  L.push('');
  L.push('Kya karo: FIXME pehle, TODO baad me. Har ek ko dashboard ke note me daal do.');
  return L.join('\n');
});

auto('reel-safe', 'Reel safe-zone', 'Caption ki lines do - kaunsi line UI ke neeche chhup sakti hai, woh milega.', v => {
  const L = ['Reel safe-zone:'], risky = [], ok = [];
  let y = 0;
  lines(v).forEach((l, i) => {
    const s = l.trim();
    if (!s) return;
    const est = Math.max(1, Math.ceil(s.length / 32));
    y += est;
    const pct = y * 6;
    if (pct > 60) risky.push('  - line ' + (i + 1) + ': "' + s.slice(0, 35) + '" (~' + pct + '% neeche)');
    else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | UI ke neeche ja sakti: ' + risky.length);
  risky.slice(0, 10).forEach(r => L.push(r));
  if (!risky.length && !ok.length) L.push('  Caption ki lines likho, ek line me ek.');
  L.push('');
  L.push('  Reel me neeche ~25% hissa caption aur buttons le lete hain - zaroori baat upar rakho.');
  L.push('Yaad rakho: ye andaza hai (line ki lambai se); asli reel par dekhna zaroori hai.');
  return L.join('\n');
});

auto('vehicle-audit', 'Vehicle audit', 'Store ki list aur game me maujood vehicle do - kaunsa store me hai par game me nahi, woh milega.', v => {
  const t = String(v), parts = t.split(/^\s*={3,}\s*$/m), L = ['Vehicle audit:'];
  const store = lines(parts[0] || '').map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const game = lines(parts[1] || '').map(x => x.replace(/^[-*\d.)\s]+/, '').trim().toLowerCase()).filter(Boolean);
  if (!store.length) { L.push('  Pehle store ki list, phir === line, phir game me maujood vehicle.'); return L.join('\n'); }
  const missing = store.filter(s => !game.some(g => g.includes(s.toLowerCase()) || s.toLowerCase().includes(g)));
  L.push('  Store: ' + store.length + ' | game me: ' + game.length + ' | missing: ' + missing.length);
  missing.slice(0, 15).forEach(m => L.push('  - ' + m));
  if (!missing.length) L.push('  Sab vehicle game me hain.');
  L.push('');
  L.push('Kya karo: missing vehicle pehle banao ya store se hata do - warna kharidne wala dhoka khayega.');
  return L.join('\n');
});

auto('console-cleanup', 'Console log cleanup', 'JS code paste karo - console.log lines line number ke saath mil jayengi.', v => {
  const t = String(v), L = ['Console log cleanup:'], hits = [];
  t.split('\n').forEach((l, i) => { if (/console\.(log|debug|info)\s*\(/.test(l)) hits.push('  - line ' + (i + 1) + ': ' + l.trim().slice(0, 60)); });
  L.push('  console lines: ' + hits.length);
  hits.slice(0, 15).forEach(h => L.push(h));
  if (hits.length > 15) L.push('  ...aur ' + (hits.length - 15));
  if (!hits.length) L.push('  Koi console.log nahi mila.');
  else L.push('  Kya karo: release se pehle hata do; galti se chhoota console se user ko andar ki baat dikhti hai.');
  L.push('');
  L.push('Yaad rakho: console.warn/error jaan-boojh kar rakhe ja sakte hain.');
  return L.join('\n');
});

auto('image-weight', 'Image weight budget', 'Image | KB | width lines do - kaunsi image bhaari hai aur target kya rakho.', v => {
  const L = ['Image weight budget (200 KB):'], rows = [], bad = [];
  lines(v).forEach((l, i) => {
    const p = l.split('|').map(s => s.trim());
    const kb = Number((p[1] || '').replace(/[^0-9.]/g, '')), w = Number((p[2] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(kb)) { bad.push('  - line ' + (i + 1) + ': KB nahi mila'); return; }
    rows.push({ n: p[0], kb, w });
  });
  if (!rows.length) { L.push('  Format: cover.png | 420 | 1080'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.kb, 0);
  rows.sort((a, b) => b.kb - a.kb);
  L.push('  Images: ' + rows.length + ' | total: ' + Math.round(total) + ' KB');
  rows.slice(0, 10).forEach(r => L.push('  - ' + r.n + ': ' + r.kb + ' KB' + (r.w ? ' (' + r.w + 'px)' : '') + (r.kb > 200 ? '  BHAARI - target 200 KB' : '  theek')));
  bad.slice(0, 4).forEach(b => L.push(b));
  L.push('');
  L.push('Kya karo: 1080 se chaudi image chhoti karo aur WebP me save karo - 3 GB phone par ye seedha farq deta hai.');
  return L.join('\n');
});

auto('error-triage', 'Error log triage', 'Error lines paste karo - page wise group aur count, sabse zyada pehle.', v => {
  const t = String(v), L = ['Error log triage:'], byPage = {};
  let total = 0;
  lines(t).forEach(l => {
    if (!/(error|fail|exception|warn)/i.test(l)) return;
    total++;
    const pg = (l.match(/([\w\/.-]+\.(?:html|js|json))/i) || [])[1] || (l.match(/at\s+([\w.]+)/) || [])[1] || 'pata nahi';
    byPage[pg] = (byPage[pg] || 0) + 1;
  });
  if (!total) { L.push('  Koi error line nahi mili.'); return L.join('\n'); }
  const keys = Object.keys(byPage).sort((a, b) => byPage[b] - byPage[a]);
  L.push('  Error lines: ' + total + ' | jagah: ' + keys.length);
  keys.slice(0, 10).forEach(k => L.push('  - ' + k + ': ' + byPage[k]));
  L.push('');
  L.push('Pehla kaam: ' + keys[0] + ' - sabse zyada error wahin hai.');
  return L.join('\n');
});

auto('traffic-summary', 'Traffic summary', 'Date | visits lines do - hafte ka trend, best din aur average.', v => {
  const L = ['Traffic summary:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    const d = (p[0] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!d || isNaN(n)) return;
    rows.push({ d: d[0], n });
  });
  if (!rows.length) { L.push('  Format: 2026-12-12 | 240'); return L.join('\n'); }
  rows.sort((a, b) => a.d.localeCompare(b.d));
  const total = rows.reduce((a, r) => a + r.n, 0), avg = Math.round(total / rows.length);
  const best = rows.slice().sort((a, b) => b.n - a.n)[0];
  L.push('  Din: ' + rows.length + ' | total visits: ' + total + ' | roz average: ' + avg);
  L.push('  Best din: ' + best.d + ' (' + best.n + ')');
  const half = Math.floor(rows.length / 2);
  const a1 = rows.slice(0, half).reduce((a, r) => a + r.n, 0) / Math.max(1, half);
  const a2 = rows.slice(half).reduce((a, r) => a + r.n, 0) / Math.max(1, rows.length - half);
  L.push('  Trend: ' + (a2 > a1 * 1.1 ? 'badh raha hai' : a2 < a1 * 0.9 ? 'kam ho raha hai' : 'barabar'));
  L.push('');
  L.push('Yaad rakho: ye aapke diye number ka jod hai; asli analytics se mila lo.');
  return L.join('\n');
});

auto('cert-expiry', 'Certificate expiry', 'Naam | expiry date lines do - kitne din baaki hain, sabse pehle wala upar.', v => {
  const L = ['Certificate expiry:'], rows = [];
  const now = Date.now(), day = 86400000;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = (p[1] || '').match(/\d{4}-\d{2}-\d{2}/);
    if (!p[0] || !d) return;
    rows.push({ n: p[0], left: Math.round((Date.parse(d[0]) - now) / day), d: d[0] });
  });
  if (!rows.length) { L.push('  Format: api.example.com | 2027-03-01'); return L.join('\n'); }
  rows.sort((a, b) => a.left - b.left);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + (r.left < 0 ? 'KHATAM ho gaya (' + (-r.left) + ' din pehle)' : r.left + ' din baaki') + '  [' + r.d + ']'));
  const soon = rows.filter(r => r.left >= 0 && r.left <= 30);
  if (soon.length) L.push('  30 din ke andar: ' + soon.map(r => r.n).join(', ') + ' - abhi renew karo.');
  L.push('');
  L.push('Yaad rakho: ye date aapke diye hisaab se hai; asli certificate browser me dekh sakte ho.');
  return L.join('\n');
});

auto('weekly-ops', 'Weekly ops summary', 'Hafte ki lines paste karo (kaam, upload, dikkat) - ek paragraph me hafta ban jayega.', v => {
  const t = String(v), L = ['Weekly ops summary:'];
  const rows = lines(t);
  if (!rows.length) { L.push('  Ek line me ek kaam likho.'); return L.join('\n'); }
  const done = rows.filter(l => /\b(done|ho gaya|live|complete|publish)/i.test(l));
  const bad = rows.filter(l => /\b(fail|down|error|band|ruk|pending)/i.test(l));
  L.push('  Lines: ' + rows.length + ' | kaam poore: ' + done.length + ' | dikkat: ' + bad.length);
  L.push('');
  L.push('  Hafta: is hafte ' + done.length + ' kaam poore hue' + (bad.length ? ' aur ' + bad.length + ' jagah dikkat aayi' : ' aur koi dikkat nahi aayi') + '.');
  if (done.length) L.push('  Poore hue: ' + done.slice(0, 4).map(x => x.slice(0, 40)).join('; '));
  if (bad.length) L.push('  Dikkat: ' + bad.slice(0, 4).map(x => x.slice(0, 40)).join('; '));
  L.push('');
  L.push('  Agla hafta: ' + (bad.length ? 'pehle upar wali dikkat theek karo, phir naya kaam.' : 'naya kaam shuru karo.'));
  L.push('Yaad rakho: ye aapki lines ko gin kar bana hai, AI se nahi.');
  return L.join('\n');
});
;

/* ==== auto18.js ==== */
/* Zama OS - batch 18: new unique rows #117-#126 (rules, no keys, no network) */
auto('password-strength', 'Password strength', 'Password type karo - kitna mazboot hai aur kya kam hai. Password kahin bhejta nahi, sab browser me.', v => {
  const p = String(v).trim(), L = ['Password strength:'];
  if (!p) { L.push('  Kuch likho.'); return L.join('\n'); }
  const len = p.length, kinds = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter(r => r.test(p)).length;
  const common = /^(password|123456|qwerty|admin|iloveyou|welcome|abc123|000000)/i.test(p);
  const repeat = /(.)\1{2,}/.test(p);
  let score = 0;
  if (len >= 8) score++; if (len >= 12) score++; if (len >= 16) score++;
  score += kinds - 1; if (common) score = 0; if (repeat) score--;
  const level = score >= 5 ? 'mazboot' : score >= 3 ? 'theek' : 'kamzor';
  L.push('  Lambai: ' + len + ' | tarah ke akshar: ' + kinds + '/4');
  L.push('  Level: ' + level.toUpperCase());
  if (common) L.push('  Ye password sabse aam list me hai - turant badlo.');
  if (repeat) L.push('  Ek hi akshar teen baar - badlo.');
  if (len < 12) L.push('  Lambai 12 se zyada karo - sabse bada farq yahi deta hai.');
  if (kinds < 3) L.push('  Bade akshar, ank aur ek nishan milao.');
  L.push('');
  L.push('  Password yahan kahin save nahi hota aur kisi ko nahi jata - sirf is page par gina jata hai.');
  return L.join('\n');
});

auto('word-repeat', 'Word repeat check', 'Paragraph paste karo - jo shabd baar baar aaye hain, woh ginti ke saath milenge.', v => {
  const t = String(v), L = ['Word repeat check:'];
  const words = (t.toLowerCase().match(/[a-z\u0600-\u06ff\u0900-\u097f]{3,}/g) || []);
  if (!words.length) { L.push('  Koi shabd nahi mila.'); return L.join('\n'); }
  const stop = new Set(['aur','hai','hain','ki','ka','ke','ko','se','me','mein','par','ye','yeh','wo','woh','tha','thi','the','for','the','and','with','that','this','from','have','has','are','was','were','you','your','not','but']);
  const c = {};
  words.forEach(w => { if (!stop.has(w)) c[w] = (c[w] || 0) + 1; });
  const rep = Object.entries(c).filter(([, n]) => n > 2).sort((a, b) => b[1] - a[1]);
  L.push('  Shabd: ' + words.length + ' | 2 se zyada baar: ' + rep.length);
  rep.slice(0, 10).forEach(([w, n]) => L.push('  - ' + w + ': ' + n + ' baar'));
  if (!rep.length) L.push('  Koi shabd zyada repeat nahi hua.');
  else L.push('  Kya karo: dohrne wale shabd ki jagah doosra shabd ya chhota vakya likho.');
  return L.join('\n');
});

auto('unit-convert', 'Unit convert', 'Number aur unit do (jaise 2500 MB) - KB/MB/GB aur minute/hour me badal jayega.', v => {
  const t = String(v).toLowerCase(), L = ['Unit convert:'];
  const m = t.match(/([\d.]+)\s*(kb|mb|gb|min|minute|minutes|hour|hours|hr|sec|second|seconds|gb)/);
  if (!m) { L.push('  Misal: 2500 MB, ya 95 minute'); return L.join('\n'); }
  const n = Number(m[1]), u = m[2];
  if (/kb|mb|gb/.test(u)) {
    const mb = u === 'kb' ? n / 1024 : u === 'gb' ? n * 1024 : n;
    L.push('  ' + n + ' ' + u.toUpperCase() + ' =');
    L.push('  ' + (mb * 1024).toFixed(0) + ' KB');
    L.push('  ' + mb.toFixed(2) + ' MB');
    L.push('  ' + (mb / 1024).toFixed(3) + ' GB');
    if (mb > 200) L.push('  Dhyan: 200 MB se bada data 3 GB phone par bhaari padta hai.');
  } else {
    const mins = /hour|hr/.test(u) ? n * 60 : /sec|second/.test(u) ? n / 60 : n;
    L.push('  ' + n + ' ' + u + ' =');
    L.push('  ' + Math.round(mins * 60) + ' second');
    L.push('  ' + mins.toFixed(1) + ' minute');
    L.push('  ' + (mins / 60).toFixed(2) + ' ghante');
  }
  L.push('');
  L.push('Yaad rakho: 1 GB = 1024 MB, 1 MB = 1024 KB - yahi rule use hua hai.');
  return L.join('\n');
});

auto('date-gap', 'Date gap', 'Do date do (2026-12-01 | 2026-12-25) - beech ke din, hafte aur mahine.', v => {
  const t = String(v), L = ['Date gap:'];
  const ds = t.match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (ds.length < 2) { L.push('  Do date chahiye: 2026-12-01 | 2026-12-25'); return L.join('\n'); }
  const a = Date.parse(ds[0]), b = Date.parse(ds[1]);
  if (isNaN(a) || isNaN(b)) { L.push('  Date theek nahi hai.'); return L.join('\n'); }
  const days = Math.round(Math.abs(b - a) / 86400000);
  L.push('  ' + ds[0] + ' se ' + ds[1] + ':');
  L.push('  ' + days + ' din');
  L.push('  ' + (days / 7).toFixed(1) + ' hafte');
  L.push('  ' + (days / 30.44).toFixed(1) + ' mahine');
  const wd = ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'];
  L.push('  ' + ds[0] + ' = ' + wd[new Date(a).getDay()] + ', ' + ds[1] + ' = ' + wd[new Date(b).getDay()]);
  L.push('');
  L.push('Yaad rakho: ye tareekh ka hisaab hai; chhutti ya holiday khud dekh lo.');
  return L.join('\n');
});

auto('attendance-percent', 'Attendance percent', 'Hazir | total lines do - percent aur kitne din aur chahiye (75% ke liye).', v => {
  const L = ['Attendance percent:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const a = Number((p[0] || '').replace(/[^0-9]/g, '')), t = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!t || isNaN(a)) return;
    rows.push({ a, t });
  });
  if (!rows.length) { L.push('  Format: 45 | 60  (hazir | total)'); return L.join('\n'); }
  rows.forEach(r => {
    const pct = Math.round(r.a / r.t * 100);
    let need = 0;
    if (pct < 75) { let a = r.a, t = r.t; while (a / t < 0.75 && t < 400) { a++; t++; need++; } }
    L.push('  ' + r.a + '/' + r.t + ' = ' + pct + '%' + (pct >= 75 ? '  theek' : '  kam - ' + need + ' din aur chahiye (75% ke liye)'));
  });
  L.push('');
  L.push('Yaad rakho: 75% ka rule yahan maana gaya hai; apne school ka rule alag ho sakta hai.');
  return L.join('\n');
});

auto('marks-grade', 'Marks and grade', 'Marks | total lines do - percent, grade aur kitne marks se agla grade.', v => {
  const L = ['Marks and grade:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const m = Number((p[0] || '').replace(/[^0-9.]/g, '')), t = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!t || isNaN(m)) return;
    rows.push({ m, t });
  });
  if (!rows.length) { L.push('  Format: 78 | 100'); return L.join('\n'); }
  const grade = p => p >= 90 ? 'A1' : p >= 80 ? 'A2' : p >= 70 ? 'B1' : p >= 60 ? 'B2' : p >= 50 ? 'C1' : p >= 40 ? 'C2' : 'D';
  let tot = 0, totMax = 0;
  rows.forEach(r => {
    const pct = Math.round(r.m / r.t * 100);
    tot += r.m; totMax += r.t;
    const g = grade(pct);
    const nextAt = { 'D': 40, 'C2': 50, 'C1': 60, 'B2': 70, 'B1': 80, 'A2': 90, 'A1': 101 }[g];
    L.push('  ' + r.m + '/' + r.t + ' = ' + pct + '% - grade ' + g + (nextAt <= 100 ? ' (agla grade ' + (Math.ceil(nextAt * r.t / 100) - r.m) + ' marks door)' : ''));
  });
  L.push('');
  L.push('  Total: ' + tot + '/' + totMax + ' = ' + Math.round(tot / totMax * 100) + '% - grade ' + grade(tot / totMax * 100));
  L.push('Yaad rakho: grade ka table yahan rule hai; apne board ka table alag ho sakta hai.');
  return L.join('\n');
});

auto('emi-estimate', 'EMI estimate', 'Rakam | saalana % | mahine lines do - mahine ka qist aur poora byaaj (andaza).', v => {
  const L = ['EMI estimate (andaza):'];
  const p = String(v).split('|').map(s => s.trim());
  const P = Number((p[0] || '').replace(/[^0-9.]/g, '')), r = Number((p[1] || '').replace(/[^0-9.]/g, '')), n = Number((p[2] || '').replace(/[^0-9]/g, ''));
  if (!P || !n) { L.push('  Format: 50000 | 12 | 24   (rakam | saalana % | mahine)'); return L.join('\n'); }
  const m = r / 1200;
  const emi = m > 0 ? P * m * Math.pow(1 + m, n) / (Math.pow(1 + m, n) - 1) : P / n;
  const total = emi * n, interest = total - P;
  L.push('  Rakam: ' + P.toFixed(0) + ' | saalana: ' + r + '% | mahine: ' + n);
  L.push('  Har mahine qist: ' + emi.toFixed(0));
  L.push('  Poora wapas: ' + total.toFixed(0) + ' (byaaj ' + interest.toFixed(0) + ')');
  L.push('  Byaaj ka hissa: ' + Math.round(interest / total * 100) + '%');
  L.push('');
  L.push('  Ye sirf ganit ka andaza hai - asli qist me processing fee aur rules jud sakte hain. Koi paisa yahan nahi jata.');
  return L.join('\n');
});

auto('word-count', 'Word and line count', 'Text paste karo - shabd, akshar, line aur padhne ka waqt.', v => {
  const t = String(v), L = ['Word and line count:'];
  const words = t.split(/\s+/).filter(Boolean).length;
  const chars = t.replace(/\s/g, '').length, lines = t.split('\n').filter(l => l.trim()).length;
  L.push('  Shabd: ' + words);
  L.push('  Akshar (space ke bina): ' + chars);
  L.push('  Line: ' + lines);
  L.push('  Padhne ka waqt: ~' + Math.max(1, Math.round(words / 200)) + ' minute');
  L.push('  Bolne ka waqt: ~' + Math.max(1, Math.round(words / 130)) + ' minute');
  const sentences = (t.match(/[.!?।]/g) || []).length || 1;
  L.push('  Ek vakya me average: ' + Math.round(words / sentences) + ' shabd' + (words / sentences > 25 ? ' (lamba - tod do)' : ' (theek)'));
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('duplicate-lines', 'Duplicate line finder', 'Lines paste karo - jo line do baar aayi hai, woh ginti ke saath milegi.', v => {
  const L = ['Duplicate line finder:'], map = {}, order = [];
  lines(v).forEach(l => {
    const k = l.toLowerCase().replace(/\s+/g, ' ').trim();
    if (!k) return;
    if (!map[k]) { map[k] = { n: 0, raw: l }; order.push(k); }
    map[k].n++;
  });
  const dup = order.filter(k => map[k].n > 1);
  L.push('  Lines: ' + order.length + ' | duplicate: ' + dup.length);
  dup.slice(0, 15).forEach(k => L.push('  - x' + map[k].n + ' ' + map[k].raw.slice(0, 55)));
  if (!dup.length) L.push('  Koi duplicate line nahi.');
  else L.push('  Kya karo: ek rakho, baaki hata do - warna ginti galat aayegi.');
  return L.join('\n');
});

auto('number-format', 'Number format check', 'Number lines do - Indian style (1,23,456) hai ya nahi, aur sahi roop.', v => {
  const L = ['Number format check (Indian):'], bad = [], ok = [];
  const fmt = n => { const s = String(Math.round(n)); if (s.length <= 3) return s; const last3 = s.slice(-3), rest = s.slice(0, -3); return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3; };
  lines(v).forEach(l => {
    const digits = l.replace(/[^0-9]/g, '');
    if (!digits) return;
    const n = Number(digits);
    const right = fmt(n);
    const given = (l.match(/[\d,]+/) || [''])[0];
    if (given.replace(/,/g, '') !== String(n)) { bad.push('  - ' + l.slice(0, 30) + ' -> ' + right); return; }
    if (given === right) ok.push(right);
    else bad.push('  - ' + given + ' -> ' + right);
  });
  L.push('  Theek: ' + ok.length + ' | badalna hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: 1234567 (ek line me ek number)');
  L.push('');
  L.push('Yaad rakho: Indian style me aakhri 3 ank, phir 2-2 ka group hota hai: 12,34,567.');
  return L.join('\n');
});
;

/* ==== auto19.js ==== */
/* Zama OS - batch 19: last numbered rows + new rows #127-#131 */
auto('prop-list', 'Prop list', 'Scene | props lines do - kaunse prop chahiye aur kahan, ek list ban jayegi.', v => {
  const L = ['Prop list:'], byScene = {}, all = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const props = (p[1] || '').split(',').map(s => s.trim()).filter(Boolean);
    byScene[p[0]] = props;
    props.forEach(x => { all[x] = (all[x] || 0) + 1; });
  });
  const scenes = Object.keys(byScene);
  if (!scenes.length) { L.push('  Format: Scene 1 | chair, lamp'); return L.join('\n'); }
  scenes.forEach(s => L.push('  ' + s + ': ' + (byScene[s].join(', ') || '(kuch nahi)')));
  const items = Object.keys(all);
  L.push('');
  L.push('  Total prop: ' + items.length);
  const many = Object.entries(all).filter(([, n]) => n > 1);
  if (many.length) L.push('  Do se zyada scene me: ' + many.map(([k, n]) => k + ' x' + n).join(', '));
  L.push('  Shoot se pehle: ' + items.slice(0, 10).join(', ') + (items.length > 10 ? ' ...' : ''));
  return L.join('\n');
});

auto('search-terms-report', 'Search terms report', 'Term | count lines do - top terms aur jinka result nahi aaya.', v => {
  const L = ['Search terms report:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ t: p[0], n });
  });
  if (!rows.length) { L.push('  Format: namaz | 42'); return L.join('\n'); }
  rows.sort((a, b) => b.n - a.n);
  const total = rows.reduce((a, r) => a + r.n, 0);
  L.push('  Terms: ' + rows.length + ' | total search: ' + total);
  L.push('  Top 5:');
  rows.slice(0, 5).forEach(r => L.push('  - ' + r.t + ': ' + r.n + ' (' + Math.round(r.n / total * 100) + '%)'));
  const zero = rows.filter(r => r.n === 0);
  if (zero.length) { L.push('  0 result (in par content banao):'); zero.slice(0, 8).forEach(r => L.push('  - ' + r.t)); }
  return L.join('\n');
});

auto('form-drop', 'Form drop alert', 'Step | count lines do - kahan log form chhod rahe hain, woh dikhega.', v => {
  const L = ['Form drop alert:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ s: p[0], n });
  });
  if (rows.length < 2) { L.push('  Kam se kam 2 step chahiye: Step 1 | 100'); return L.join('\n'); }
  L.push('  Steps: ' + rows.length);
  let worst = null;
  for (let i = 1; i < rows.length; i++) {
    const drop = rows[i - 1].n - rows[i].n;
    const pct = rows[i - 1].n ? Math.round(drop / rows[i - 1].n * 100) : 0;
    L.push('  ' + rows[i - 1].s + ' -> ' + rows[i].s + ': ' + drop + ' log gaye (' + pct + '%)');
    if (!worst || pct > worst.pct) worst = { s: rows[i].s, pct };
  }
  const overall = rows[0].n ? Math.round(rows[rows.length - 1].n / rows[0].n * 100) : 0;
  L.push('');
  L.push('  Shuru se aakhir tak: ' + overall + '% pahunche');
  L.push('  Sabse bada drop: ' + worst.s + ' par (' + worst.pct + '%) - wahi step pehle theek karo.');
  return L.join('\n');
});

auto('deploy-digest', 'Deploy history digest', 'Deploy | date | status lines do - fail deploys aur rollback ke candidate.', v => {
  const L = ['Deploy history digest:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    rows.push({ n: p[0], d: (p[1] || '').match(/\d{4}-\d{2}-\d{2}/)?.[0] || '', ok: /ok|success|pass|live/i.test(p[2] || '') });
  });
  if (!rows.length) { L.push('  Format: build-42 | 2026-12-12 | ok'); return L.join('\n'); }
  const fail = rows.filter(r => !r.ok);
  L.push('  Deploy: ' + rows.length + ' | fail: ' + fail.length + ' | pass rate: ' + Math.round((rows.length - fail.length) / rows.length * 100) + '%');
  if (fail.length) {
    L.push('  Fail wale:');
    fail.slice(-8).forEach(r => L.push('  - ' + r.n + (r.d ? ' (' + r.d + ')' : '')));
    const lastOk = rows.filter(r => r.ok).slice(-1)[0];
    L.push('  Rollback ke liye safe: ' + (lastOk ? lastOk.n : 'koi pass deploy nahi mila'));
  } else L.push('  Sab deploy pass.');
  return L.join('\n');
});

auto('spam-digest', 'Inbox spam digest', 'Message lines do (bhejne wala | subject) - spam aur asli ka count, simple shabdon se.', v => {
  const L = ['Inbox spam digest:'], spam = [], real = [];
  const spamWords = /(winner|prize|lakh|lottery|free money|click here|urgent|verify account|kyc|otp|loan approved|casino|bitcoin|investment)/i;
  lines(v).forEach(l => {
    if (!l.trim()) return;
    if (spamWords.test(l)) spam.push(l.slice(0, 50)); else real.push(l.slice(0, 50));
  });
  const total = spam.length + real.length;
  if (!total) { L.push('  Format: sender | subject'); return L.join('\n'); }
  L.push('  Total: ' + total + ' | spam jaise: ' + spam.length + ' (' + Math.round(spam.length / total * 100) + '%) | asli: ' + real.length);
  spam.slice(0, 8).forEach(s => L.push('  - ' + s));
  L.push('');
  L.push('  Dhyan: koi bhi message jisme OTP, password ya paisa maanga jaye - us par click na karo.');
  L.push('Yaad rakho: ye shabd dekh kar chala hai, asli spam filter nahi.');
  return L.join('\n');
});

auto('line-length', 'Line length check', 'Code paste karo - 100 akshar se lambi line line number ke saath milegi.', v => {
  const L = ['Line length check (100):'], hits = [];
  String(v).split('\n').forEach((l, i) => { if (l.length > 100) hits.push('  - line ' + (i + 1) + ': ' + l.length + ' akshar'); });
  L.push('  100 se lambi: ' + hits.length);
  hits.slice(0, 12).forEach(h => L.push(h));
  if (!hits.length) L.push('  Sab line theek hain.');
  L.push('');
  L.push('Yaad rakho: phone par 100 akshar se lambi line scroll karvati hai.');
  return L.join('\n');
});

auto('emoji-count', 'Emoji count check', 'Caption paste karo - kitne emoji hain aur kya zyada nahi ho gaye.', v => {
  const t = String(v), L = ['Emoji count:'];
  const emo = (t.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || []);
  const uniq = [...new Set(emo)];
  L.push('  Emoji: ' + emo.length + ' | alag-alag: ' + uniq.length);
  if (uniq.length) L.push('  ' + uniq.join(' '));
  if (emo.length > 12) L.push('  Bahut zyada - 6 se 8 par rakho, warna post spam lagta hai.');
  else if (!emo.length) L.push('  Ek bhi emoji nahi - ek ya do se post zinda lagta hai.');
  else L.push('  Ginti theek hai.');
  const words = t.split(/\s+/).filter(Boolean).length;
  if (words && emo.length >= 4 && emo.length / words > 0.5) L.push('  Shabdon ke hisaab se emoji zyada hain.');
  L.push('');
  L.push('Yaad rakho: ye ginti rule se hui hai, AI se nahi.');
  return L.join('\n');
});

auto('date-format', 'Date format check', 'Date lines do - sab ek hi format me hain ya nahi (YYYY-MM-DD).', v => {
  const L = ['Date format check (YYYY-MM-DD):'], bad = [], ok = [];
  lines(v).forEach((l, i) => {
    const s = l.trim();
    if (!s) return;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) { if (isNaN(Date.parse(s))) bad.push('  - line ' + (i + 1) + ': ' + s + ' (date maujood nahi)'); else ok.push(s); }
    else bad.push('  - line ' + (i + 1) + ': "' + s.slice(0, 25) + '" -> ' + (s.match(/\d{1,4}[\/.-]\d{1,2}[\/.-]\d{1,4}/) ? 'YYYY-MM-DD me likho' : 'date jaisa nahi lagta'));
  });
  L.push('  Theek: ' + ok.length + ' | theek karni hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: 2026-12-12 (ek line me ek date)');
  L.push('');
  L.push('Yaad rakho: ek hi format rakhne se sorting aur hisaab dono theek rehte hain.');
  return L.join('\n');
});

auto('phone-format', 'Phone format check', 'Phone numbers do - 10 ank, bina +91, aur duplicate numbers pakde jayenge.', v => {
  const L = ['Phone format check:'], bad = [], ok = [], seen = {}, dup = [];
  lines(v).forEach(l => {
    const s = l.trim();
    if (!s) return;
    const digits = s.replace(/[^0-9]/g, '');
    const last10 = digits.slice(-10);
    if (last10.length !== 10) { bad.push('  - "' + s.slice(0, 20) + '": 10 ank nahi (' + digits.length + ')'); return; }
    if (/^\+/.test(s) || digits.length > 10) bad.push('  - "' + s.slice(0, 20) + '": +91 ya 0 hata do -> ' + last10);
    else ok.push(last10);
    if (seen[last10]) dup.push(last10 + ' do baar'); else seen[last10] = 1;
  });
  L.push('  Theek: ' + ok.length + ' | theek karni hai: ' + bad.length + ' | duplicate: ' + dup.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  dup.slice(0, 5).forEach(d => L.push('  - ' + d));
  L.push('');
  L.push('Yaad rakho: Indian mobile 10 ank ka hota hai; number kisi ko bhejna aapka kaam hai.');
  return L.join('\n');
});

auto('numbering-check', 'Numbering check', 'Number wali list paste karo - number toota, dohra ya tarteeb se bahar hai to milega.', v => {
  const L = ['Numbering check:'], nums = [], bad = [];
  lines(v).forEach(l => {
    const m = l.match(/^\s*(\d+)[.)]/);
    if (m) nums.push(Number(m[1]));
  });
  if (!nums.length) { L.push('  Number wali list nahi mili (jaise: 1. pehla).'); return L.join('\n'); }
  L.push('  Numbers: ' + nums.length + ' | pehla: ' + nums[0] + ' | aakhri: ' + nums[nums.length - 1]);
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === nums[i - 1]) bad.push('  - ' + nums[i] + ' do baar');
    else if (nums[i] < nums[i - 1]) bad.push('  - ' + nums[i - 1] + ' ke baad ' + nums[i] + ' (tarteeb tooti)');
    else if (nums[i] !== nums[i - 1] + 1) bad.push('  - ' + nums[i - 1] + ' ke baad ' + nums[i] + ' (beech ka number chhoota)');
  }
  L.push('  Masle: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length) L.push('  Numbering theek hai.');
  return L.join('\n');
});
;

/* ==== auto20.js ==== */
/* Zama OS - batch 20: new unique rows #132-#138 */
auto('random-pick', 'Random pick', 'Ek line me ek cheez do - ek chuni jayegi, saaf hisaab ke saath. Kisi ko dhoka nahi.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const L = ['Random pick:'];
  if (items.length < 2) { L.push('  Kam se kam 2 line chahiye (ek line me ek naam).'); return L.join('\n'); }
  const pick = items[Math.floor(Math.random() * items.length)];
  L.push('  Items: ' + items.length);
  L.push('  Chuna gaya: ' + pick);
  L.push('  Tareeqa: ' + items.length + ' me se ek, barabar mauka. Har baar naya chuna jata hai.');
  L.push('');
  L.push('Yaad rakho: ye page ke andar ka random hai; koi data kahin nahi jata.');
  return L.join('\n');
});

auto('discount-calc', 'Discount calculator', 'Price | discount % lines do - kitna bachega aur kitna dena hoga.', v => {
  const L = ['Discount calculator:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const price = Number((p[0] || '').replace(/[^0-9.]/g, '')), off = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!price || isNaN(off)) return;
    rows.push({ price, off });
  });
  if (!rows.length) { L.push('  Format: 1500 | 20   (price | discount %)'); return L.join('\n'); }
  rows.forEach(r => {
    const save = r.price * r.off / 100, pay = r.price - save;
    L.push('  ' + r.price.toFixed(0) + ' par ' + r.off + '% off: bachega ' + save.toFixed(2) + ', dena ' + pay.toFixed(2));
  });
  L.push('');
  L.push('Yaad rakho: ye ganit hai; asli bill me tax ya delivery alag jud sakti hai.');
  return L.join('\n');
});

auto('split-bill', 'Split bill', 'Total | log | tip % lines do - har ek ka hissa aur tip ke saath.', v => {
  const p = String(v).split('|').map(s => s.trim());
  const total = Number((p[0] || '').replace(/[^0-9.]/g, '')), people = Number((p[1] || '').replace(/[^0-9]/g, '')), tip = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
  const L = ['Split bill:'];
  if (!total || !people) { L.push('  Format: 1200 | 4 | 10   (total | log | tip %)'); return L.join('\n'); }
  const tipAmt = total * tip / 100, grand = total + tipAmt;
  L.push('  Total: ' + total.toFixed(2) + ' | log: ' + people + ' | tip: ' + tip + '% (' + tipAmt.toFixed(2) + ')');
  L.push('  Poora: ' + grand.toFixed(2));
  L.push('  Har ek: ' + (grand / people).toFixed(2));
  const rounded = Math.ceil(grand / people);
  L.push('  Seedha number: ' + rounded + ' har ek (' + (rounded * people - grand).toFixed(2) + ' extra)');
  L.push('');
  L.push('Yaad rakho: paisa bhejna aapka kaam hai - ye sirf hisaab batata hai.');
  return L.join('\n');
});

auto('timezone-convert', 'Time zone convert', 'Time aur timezone do (jaise 19:00 IST to UTC) - badla hua waqt mil jayega.', v => {
  const t = String(v).toUpperCase(), L = ['Time zone convert:'];
  const m = t.match(/(\d{1,2})[:.](\d{2})\s*(IST|UTC|GMT|EST|PST|CET|GST|PKT)?/);
  if (!m) { L.push('  Misal: 19:00 IST to UTC'); return L.join('\n'); }
  let h = +m[1], min = +m[2];
  const from = (m[3] || 'IST');
  const off = { IST: 5.5, UTC: 0, GMT: 0, EST: -5, PST: -8, CET: 1, GST: 4, PKT: 5 }[from];
  if (off === undefined) { L.push('  Ye timezone nahi pata: ' + from + ' (IST, UTC, EST, PST, CET, GST, PKT chalte hain).'); return L.join('\n'); }
  const toM = t.match(/TO\s*(IST|UTC|GMT|EST|PST|CET|GST|PKT)/);
  const to = toM ? toM[1] : 'UTC';
  const toOff = { IST: 5.5, UTC: 0, GMT: 0, EST: -5, PST: -8, CET: 1, GST: 4, PKT: 5 }[to];
  if (toOff === undefined) { L.push('  "to" ke baad wala timezone nahi pata.'); return L.join('\n'); }
  let total = h * 60 + min - off * 60 + toOff * 60;
  total = ((total % 1440) + 1440) % 1440;
  const hh = String(Math.floor(total / 60)).padStart(2, '0'), mm = String(total % 60).padStart(2, '0');
  L.push('  ' + m[1] + ':' + m[2] + ' ' + from + ' = ' + hh + ':' + mm + ' ' + to);
  const diff = toOff - off;
  L.push('  Farq: ' + (diff >= 0 ? '+' : '') + diff + ' ghante');
  L.push('');
  L.push('Yaad rakho: daylight saving yahan nahi gina gaya; India me DST nahi hota.');
  return L.join('\n');
});

auto('json-format', 'JSON format check', 'JSON paste karo - theek hai ya nahi, aur saaf karke dikhaya jayega.', v => {
  const t = String(v).trim(), L = ['JSON format check:'];
  if (!t) { L.push('  JSON khaali hai.'); return L.join('\n'); }
  try {
    const o = JSON.parse(t);
    const pretty = JSON.stringify(o, null, 2);
    L.push('  JSON theek hai.');
    L.push('  Top level: ' + (Array.isArray(o) ? 'array (' + o.length + ' item)' : typeof o + ' (' + Object.keys(o || {}).length + ' key)'));
    L.push('  Saaf roop (pehli 12 line):');
    pretty.split('\n').slice(0, 12).forEach(l => L.push('  ' + l));
    if (pretty.split('\n').length > 12) L.push('  ...');
  } catch (e) {
    L.push('  JSON theek nahi hai: ' + (e.message || 'parse fail'));
    const pos = (e.message || '').match(/position (\d+)/);
    if (pos) { const i = +pos[1]; L.push('  Us jagah ke aas-paas: ' + JSON.stringify(t.slice(Math.max(0, i - 30), i + 30))); }
    L.push('  Aksar galtiyan: aakhri comma, bina quote ki key, ya ek bracket band nahi hua.');
  }
  return L.join('\n');
});

auto('md-table', 'Markdown table', 'CSV ya | wali lines do - markdown table ban jayegi, copy karke README me daal do.', v => {
  const rows = lines(v).map(l => l.split(l.includes('|') ? '|' : ',').map(s => s.trim()));
  const L = ['Markdown table:'];
  if (!rows.length) { L.push('  Pehli line header, baaki data.'); return L.join('\n'); }
  const cols = Math.max(...rows.map(r => r.length));
  const pad = r => { const c = r.slice(); while (c.length < cols) c.push(''); return c; };
  L.push('');
  L.push('| ' + pad(rows[0]).join(' | ') + ' |');
  L.push('|' + Array(cols).fill('---').join('|') + '|');
  rows.slice(1).forEach(r => L.push('| ' + pad(r).join(' | ') + ' |'));
  L.push('');
  L.push('  Rows: ' + (rows.length - 1) + ' | columns: ' + cols);
  L.push('Yaad rakho: ye text ko table me badla hai, AI se nahi.');
  return L.join('\n');
});

auto('text-case', 'Text case convert', 'Text do - Title, UPPER, lower aur sentence case, teeno mil jayenge.', v => {
  const t = String(v).trim(), L = ['Text case:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const title = t.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  const sent = t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase());
  L.push('  Title: ' + title.slice(0, 200));
  L.push('  UPPER: ' + t.toUpperCase().slice(0, 200));
  L.push('  lower: ' + t.toLowerCase().slice(0, 200));
  L.push('  Sentence: ' + sent.slice(0, 200));
  L.push('');
  L.push('  Shabd: ' + t.split(/\s+/).filter(Boolean).length);
  L.push('Yaad rakho: ye akshar badalta hai; Urdu/Arabic par Title case mat lagao.');
  return L.join('\n');
});
;

/* ==== auto21.js ==== */
/* Zama OS - batch 21: new unique rows #139-#147 */
auto('url-codec', 'URL encode decode', 'Text ya URL do - encode aur decode dono roop mil jayenge, copy karke use karo.', v => {
  const t = String(v).trim(), L = ['URL encode decode:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let dec = t;
  try { dec = decodeURIComponent(t.replace(/\+/g, ' ')); } catch (e) { L.push('  Decode nahi hua: ' + (e.message || 'galat % sequence')); }
  L.push('  Decoded: ' + dec.slice(0, 300));
  L.push('  Encoded: ' + encodeURIComponent(dec).slice(0, 300));
  if (dec !== t) L.push('  Farq hai - matlab input encoded tha.');
  L.push('');
  L.push('Yaad rakho: ye %XX badalta hai; space ko %20 banata hai.');
  return L.join('\n');
});

auto('base64-codec', 'Base64 encode decode', 'Text do - base64 aur wapas text, dono. Password ya private cheez yahan na daalo.', v => {
  const t = String(v), L = ['Base64:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  try { L.push('  Encoded: ' + btoa(unescape(encodeURIComponent(t))).slice(0, 300)); } catch (e) { L.push('  Encode nahi hua.'); }
  try { L.push('  Decoded (agar base64 tha): ' + decodeURIComponent(escape(atob(t.trim()))).slice(0, 300)); }
  catch (e) { L.push('  Input base64 nahi lagta.'); }
  L.push('');
  L.push('Yaad rakho: base64 chhupata nahi, sirf badalta hai - password ke liye istemal na karo.');
  return L.join('\n');
});

auto('extract-links', 'Extract links', 'Text ya HTML paste karo - saare link alag list me, duplicate hata kar.', v => {
  const t = String(v), L = ['Extract links:'];
  const links = [...new Set((t.match(/https?:\/\/[^\s"'<>)]+/g) || []))];
  L.push('  Links: ' + links.length);
  links.slice(0, 25).forEach(l => L.push('  - ' + l.slice(0, 90)));
  if (!links.length) L.push('  Koi link nahi mila.');
  const http = links.filter(l => l.startsWith('http:'));
  if (http.length) L.push('  http wale (' + http.length + ') - https karo.');
  L.push('');
  L.push('Yaad rakho: ye text se link nikalta hai; khulta hai ya nahi woh alag check hai.');
  return L.join('\n');
});

auto('extract-emails', 'Extract emails', 'Text paste karo - saare email address alag list me.', v => {
  const t = String(v), L = ['Extract emails:'];
  const mails = [...new Set((t.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || []))].map(m => m.toLowerCase());
  L.push('  Emails: ' + mails.length);
  mails.slice(0, 25).forEach(m => L.push('  - ' + m));
  if (!mails.length) L.push('  Koi email nahi mila.');
  const domains = [...new Set(mails.map(m => m.split('@')[1]))];
  if (domains.length > 1) L.push('  Domains: ' + domains.slice(0, 8).join(', '));
  L.push('');
  L.push('Yaad rakho: ye list yahin dikhti hai; kisi ko bhejna aapka kaam hai.');
  return L.join('\n');
});

auto('strip-html', 'Strip HTML', 'HTML paste karo - sirf saaf text bachega, tags hat jayenge.', v => {
  const t = String(v), L = ['Strip HTML:'];
  if (!t.trim()) { L.push('  HTML khaali hai.'); return L.join('\n'); }
  const text = t.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  L.push('  Saaf text (' + text.length + ' akshar):');
  L.push('  ' + text.slice(0, 600) + (text.length > 600 ? ' ...' : ''));
  L.push('');
  L.push('  Shabd: ' + text.split(/\s+/).filter(Boolean).length);
  L.push('Yaad rakho: ye tag hataata hai; formatting bhi chali jati hai.');
  return L.join('\n');
});

auto('sort-lines', 'Sort lines', 'Lines do - A-Z tarteeb me, aur ulte tarteeb me bhi.', v => {
  const items = lines(v).filter(Boolean);
  const L = ['Sort lines:'];
  if (!items.length) { L.push('  Lines khaali hain.'); return L.join('\n'); }
  const s = items.slice().sort((a, b) => a.localeCompare(b));
  L.push('  Lines: ' + items.length);
  L.push('  A-Z (pehli 12):');
  s.slice(0, 12).forEach(x => L.push('  ' + x.slice(0, 60)));
  L.push('  Z-A (pehli 5):');
  s.slice().reverse().slice(0, 5).forEach(x => L.push('  ' + x.slice(0, 60)));
  L.push('');
  L.push('Yaad rakho: numbers text ki tarah sort hote hain (10, 2 se pehle aayega).');
  return L.join('\n');
});

auto('slug-maker', 'Slug maker', 'Title do - URL ke liye saaf slug (chhote akshar, dash) ban jayega.', v => {
  const t = String(v).trim(), L = ['Slug maker:'];
  if (!t) { L.push('  Title khaali hai.'); return L.join('\n'); }
  const slug = t.toLowerCase().replace(/['".,!?()]/g, '').replace(/[^a-z0-9\u0600-\u06ff\u0900-\u097f]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  L.push('  Title: ' + t.slice(0, 80));
  L.push('  Slug: ' + slug);
  L.push('  Lambai: ' + slug.length + ' akshar' + (slug.length > 50 ? ' (50 se kam rakho)' : ' (theek)'));
  L.push('  File name: ' + slug + '.html');
  L.push('');
  L.push('Yaad rakho: slug ek baar tay hone ke baad badalna nahi - purane link toot jate hain.');
  return L.join('\n');
});

auto('duration-add', 'Duration add', 'Duration lines do (2h 30m, 45m) - poora waqt jod kar mil jayega.', v => {
  const L = ['Duration add:'], parts = [];
  let total = 0;
  lines(v).forEach(l => {
    const h = Number((l.match(/(\d+)\s*(h|hour|ghante)/i) || [])[1] || 0);
    const m = Number((l.match(/(\d+)\s*(m|min|minute)/i) || [])[1] || 0);
    if (!h && !m) return;
    parts.push(h + 'h ' + m + 'm');
    total += h * 60 + m;
  });
  if (!parts.length) { L.push('  Format: 2h 30m (ek line me ek)'); return L.join('\n'); }
  L.push('  Parts: ' + parts.join(' + '));
  L.push('  Poora: ' + Math.floor(total / 60) + 'h ' + (total % 60) + 'm (' + total + ' minute)');
  if (total > 180) L.push('  Dhyan: 3 ghante se zyada - beech me break rakho.');
  L.push('');
  L.push('Yaad rakho: ye jod hai; buffer ke liye 10-15 minute aur jodo.');
  return L.join('\n');
});

auto('percent-change', 'Percent change', 'Purana | naya lines do - kitna % badha ya ghata.', v => {
  const L = ['Percent change:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const a = Number((p[0] || '').replace(/[^0-9.-]/g, '')), b = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(a) || isNaN(b)) return;
    rows.push({ a, b });
  });
  if (!rows.length) { L.push('  Format: 1200 | 1500   (purana | naya)'); return L.join('\n'); }
  rows.forEach(r => {
    if (!r.a) { L.push('  ' + r.a + ' -> ' + r.b + ': purana 0 hai, % nahi nikal sakta'); return; }
    const d = (r.b - r.a) / Math.abs(r.a) * 100;
    L.push('  ' + r.a + ' -> ' + r.b + ': ' + (d >= 0 ? '+' : '') + d.toFixed(1) + '% ' + (d > 0 ? '(badha)' : d < 0 ? '(ghata)' : '(barabar)'));
  });
  L.push('');
  L.push('Yaad rakho: % purane number ke hisaab se hai, naye ke hisaab se nahi.');
  return L.join('\n');
});
;

/* ==== auto22.js ==== */
/* Zama OS - batch 22: new unique rows #148-#156 */
auto('time-until', 'Time until', 'Dates do - har date tak kitne din baaki, aaj se.', v => {
  const L = ['Time until:'], ds = String(v).match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (!ds.length) { L.push('  Misal: 2026-12-25 (ek line me ek date)'); return L.join('\n'); }
  const now = Date.now(), day = 86400000;
  ds.forEach(d => {
    const n = Math.round((Date.parse(d) - now) / day);
    L.push('  ' + d + ': ' + (n > 0 ? n + ' din baaki' : n === 0 ? 'aaj hai' : Math.abs(n) + ' din pehle nikal gaya'));
  });
  L.push('');
  L.push('Yaad rakho: ye aaj ki tareekh se gina hai (aapke device ka time).');
  return L.join('\n');
});

auto('day-of-year', 'Day of year and week', 'Date do - saal ka kaunsa din, kaunsa hafta, aur kitne din baaki.', v => {
  const t = String(v), L = ['Day of year and week:'], ds = t.match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (!ds.length) { L.push('  Misal: 2026-12-12'); return L.join('\n'); }
  const wd = ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'];
  ds.forEach(d => {
    const dt = new Date(d + 'T00:00:00');
    const start = new Date(dt.getFullYear(), 0, 1);
    const doy = Math.floor((dt - start) / 86400000) + 1;
    const week = Math.ceil((doy + start.getDay()) / 7);
    const daysInYear = ((dt.getFullYear() % 4 === 0 && dt.getFullYear() % 100 !== 0) || dt.getFullYear() % 400 === 0) ? 366 : 365;
    L.push('  ' + d + ': ' + wd[dt.getDay()] + ', saal ka din ' + doy + '/' + daysInYear + ', hafta ~' + week);
    L.push('    baaki din: ' + (daysInYear - doy));
  });
  L.push('');
  L.push('Yaad rakho: hafta number andaza hai (ISO ka niyam thoda alag hota hai).');
  return L.join('\n');
});

auto('age-calc', 'Age calculator', 'Janm tareekh do - saal, mahine aur din me umar.', v => {
  const t = String(v), L = ['Age calculator:'];
  const d = (t.match(/\d{4}-\d{2}-\d{2}/) || [])[0];
  if (!d) { L.push('  Misal: 2008-09-02'); return L.join('\n'); }
  const b = new Date(d + 'T00:00:00'), now = new Date();
  let y = now.getFullYear() - b.getFullYear(), m = now.getMonth() - b.getMonth(), dd = now.getDate() - b.getDate();
  if (dd < 0) { m--; dd += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  const days = Math.floor((now - b) / 86400000);
  L.push('  Janm: ' + d);
  L.push('  Umar: ' + y + ' saal, ' + m + ' mahine, ' + dd + ' din');
  L.push('  Kul din: ' + days + ' (' + Math.floor(days / 7) + ' hafte)');
  const next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
  if (next < now) next.setFullYear(next.getFullYear() + 1);
  L.push('  Agla janm din: ' + Math.round((next - now) / 86400000) + ' din baad');
  L.push('');
  L.push('Yaad rakho: ye device ki tareekh se gina hai.');
  return L.join('\n');
});

auto('hindi-words', 'Number in Hindi words', 'Number do - Hindi shabdon me likha hua roop (rupaye likhne ke liye).', v => {
  const t = String(v).replace(/[^0-9]/g, ''), L = ['Number in Hindi words:'];
  if (!t || t.length > 9) { L.push('  Number do (9 ank tak), jaise 12500'); return L.join('\n'); }
  const one = ['', 'ek', 'do', 'teen', 'char', 'paanch', 'chhah', 'saat', 'aath', 'nau', 'das', 'gyarah', 'barah', 'terah', 'chaudah', 'pandrah', 'solah', 'satrah', 'atharah', 'unnis'];
  const tens = ['', '', 'bees', 'tees', 'chalis', 'pachas', 'saath', 'sattar', 'assi', 'nabbe'];
  const two = n => n < 20 ? one[n] : (tens[Math.floor(n / 10)] + (n % 10 ? ' ' + one[n % 10] : ''));
  const three = n => { const h = Math.floor(n / 100), r = n % 100; return (h ? one[h] + ' sau' : '') + (r ? ' ' + two(r) : ''); };
  const num = Number(t);
  let out = '';
  if (num >= 10000000) out += three(Math.floor(num / 10000000)) + ' crore ';
  if (num >= 100000) out += three(Math.floor((num % 10000000) / 100000)) + ' lakh ';
  if (num >= 1000) out += three(Math.floor((num % 100000) / 1000)) + ' hazaar ';
  const rest = num % 1000;
  if (rest) out += three(rest);
  L.push('  ' + num + ' = ' + out.replace(/\s+/g, ' ').trim());
  L.push('  Rupaye me: ' + out.replace(/\s+/g, ' ').trim() + ' rupaye');
  L.push('');
  L.push('Yaad rakho: ye Indian system (hazaar, lakh, crore) hai - cheques aur receipt ke liye.');
  return L.join('\n');
});

auto('roman-numeral', 'Roman numerals', 'Number do (1-3999) - Roman roop, aur Roman se number bhi.', v => {
  const t = String(v).trim().toUpperCase(), L = ['Roman numerals:'];
  const map = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
  if (/^[IVXLCDM]+$/.test(t)) {
    let i = 0, n = 0;
    while (i < t.length) {
      let two = t.slice(i, i + 2), hit = map.find(m => m[1] === two);
      if (hit) { n += hit[0]; i += 2; continue; }
      hit = map.find(m => m[1] === t[i]);
      if (!hit) { L.push('  Roman theek nahi: ' + t); return L.join('\n'); }
      n += hit[0]; i++;
    }
    L.push('  ' + t + ' = ' + n);
  } else {
    const num = Number(t.replace(/[^0-9]/g, ''));
    if (!num || num > 3999) { L.push('  1 se 3999 tak ka number do.'); return L.join('\n'); }
    let n = num, out = '';
    map.forEach(([v, s]) => { while (n >= v) { out += s; n -= v; } });
    L.push('  ' + num + ' = ' + out);
  }
  L.push('');
  L.push('Yaad rakho: Roman me 3999 ke baad koi standard roop nahi hota.');
  return L.join('\n');
});

auto('base-convert', 'Number base convert', 'Number do - decimal, binary, hex aur octal, sab roop.', v => {
  const t = String(v).trim(), L = ['Number base convert:'];
  let n = NaN;
  if (/^0x[0-9a-f]+$/i.test(t)) n = parseInt(t, 16);
  else if (/^0b[01]+$/i.test(t)) n = parseInt(t.slice(2), 2);
  else n = parseInt(t.replace(/[^0-9]/g, ''), 10);
  if (isNaN(n)) { L.push('  Number do, jaise 255 ya 0xFF'); return L.join('\n'); }
  L.push('  Decimal: ' + n);
  L.push('  Binary: ' + n.toString(2));
  L.push('  Hex: ' + n.toString(16).toUpperCase());
  L.push('  Octal: ' + n.toString(8));
  L.push('  Bytes (hex pairs): ' + (n <= 0xffffff ? n.toString(16).toUpperCase().padStart(2, '0') : 'bahut bada'));
  L.push('');
  L.push('Yaad rakho: colours me hex 6 ank ka hota hai (jaise #1F6F5C).');
  return L.join('\n');
});

auto('text-diff', 'Text diff summary', 'Do text do ("===" line se alag) - kaunsi line judi aur kaunsi hati.', v => {
  const parts = String(v).split(/^\s*={3,}\s*$/m), L = ['Text diff summary:'];
  if (parts.length < 2) { L.push('  Pehla text, phir === line, phir doosra text.'); return L.join('\n'); }
  const a = lines(parts[0]), b = lines(parts[1]);
  const sa = new Set(a), sb = new Set(b);
  const added = b.filter(x => !sa.has(x)), removed = a.filter(x => !sb.has(x));
  L.push('  Pehla: ' + a.length + ' line | doosra: ' + b.length + ' line');
  L.push('  Nayi line: ' + added.length + ' | hati line: ' + removed.length + ' | wahi: ' + (a.length - removed.length));
  added.slice(0, 8).forEach(x => L.push('  + ' + x.slice(0, 55)));
  removed.slice(0, 8).forEach(x => L.push('  - ' + x.slice(0, 55)));
  if (!added.length && !removed.length) L.push('  Dono bilkul same hain.');
  L.push('');
  L.push('Yaad rakho: ye poori line milata hai; ek akshar ka farq poori line nayi dikhegi.');
  return L.join('\n');
});

auto('replace-preview', 'Find replace preview', 'Text | dhoondo | badlo - kitni jagah badla jayega, aur naya text.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Find replace preview:'];
  if (p.length < 3) { L.push('  Format: poora text | dhoondne wala | naya'); return L.join('\n'); }
  const [text, find, repl] = p;
  if (!find) { L.push('  Dhoondne wala khaali hai.'); return L.join('\n'); }
  const count = text.split(find).length - 1;
  L.push('  "' + find + '" mile: ' + count + ' jagah');
  L.push('  Naya text:');
  L.push('  ' + text.split(find).join(repl).slice(0, 400));
  if (!count) L.push('  Kuch nahi badla - shabd waisa nahi mila (bade-chhote akshar dekho).');
  L.push('');
  L.push('Yaad rakho: ye sirf dikhata hai; asli file me badalna aapka kaam hai.');
  return L.join('\n');
});

auto('line-numbers', 'Add line numbers', 'Text paste karo - har line ke aage number lag jayega, code review ke liye.', v => {
  const rows = String(v).split('\n');
  const L = ['Add line numbers:'];
  if (!String(v).trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  rows.slice(0, 40).forEach((l, i) => L.push(String(i + 1).padStart(3, ' ') + '  ' + l));
  if (rows.length > 40) L.push('... ' + (rows.length - 40) + ' line aur');
  L.push('');
  L.push('  Lines: ' + rows.length);
  return L.join('\n');
});
;

/* ==== auto23.js ==== */
/* Zama OS - batch 23: new unique rows #157-#165 */
auto('csv-to-json', 'CSV to JSON', 'CSV paste karo - JSON array ban jayega (quoted commas bhi sambhalta hai).', v => {
  const rows = lines(v), L = ['CSV to JSON:'];
  if (rows.length < 2) { L.push('  Pehli line header, uske baad data.'); return L.join('\n'); }
  const parse = line => {
    const out = []; let cur = '', q = false;
    for (const ch of line) {
      if (ch === '"') { q = !q; continue; }
      if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur.trim()); return out;
  };
  const head = parse(rows[0]);
  const data = rows.slice(1).map(r => { const c = parse(r); const o = {}; head.forEach((h, i) => { o[h || ('col' + (i + 1))] = c[i] === undefined ? '' : c[i]; }); return o; });
  L.push('  Rows: ' + data.length + ' | columns: ' + head.length);
  L.push(JSON.stringify(data, null, 2).split('\n').slice(0, 30).join('\n'));
  if (JSON.stringify(data).length > 1500) L.push('  ... (yahan sirf shuru dikhaya hai)');
  L.push('');
  L.push('Yaad rakho: numbers bhi text rahenge; JSON me number chahiye to quotes hatao.');
  return L.join('\n');
});

auto('tsv-to-csv', 'TSV to CSV', 'Tab wali lines paste karo - CSV ban jayegi, comma wale text safe rahenge.', v => {
  const rows = String(v).split('\n').filter(l => l.trim()), L = ['TSV to CSV:'];
  if (!rows.length) { L.push('  Tab se alag ki hui lines do.'); return L.join('\n'); }
  const out = rows.map(r => r.split('\t').map(c => /[",]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c).join(','));
  L.push('  Rows: ' + rows.length + ' | columns: ' + rows[0].split('\t').length);
  out.slice(0, 20).forEach(l => L.push('  ' + l.slice(0, 120)));
  if (out.length > 20) L.push('  ...aur ' + (out.length - 20) + ' row');
  L.push('');
  L.push('Yaad rakho: Excel se copy karke paste karo to tab apne aap aate hain.');
  return L.join('\n');
});

auto('column-sum', 'Column sum', 'Number lines ya column do - jod, ginti, average aur sabse bada.', v => {
  const t = String(v), L = ['Column sum:'];
  const nums = (t.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  if (!nums.length) { L.push('  Koi number nahi mila.'); return L.join('\n'); }
  const sum = nums.reduce((a, b) => a + b, 0);
  L.push('  Numbers: ' + nums.length);
  L.push('  Jod: ' + sum.toFixed(2));
  L.push('  Average: ' + (sum / nums.length).toFixed(2));
  L.push('  Sabse bada: ' + Math.max(...nums) + ' | sabse chhota: ' + Math.min(...nums));
  L.push('  Negative: ' + nums.filter(n => n < 0).length);
  L.push('');
  L.push('Yaad rakho: har number gina jata hai, chahe line me kuch aur bhi ho.');
  return L.join('\n');
});

auto('stats-basic', 'Average median min max', 'Number lines do - average, beech ka (median) aur range.', v => {
  const nums = (String(v).match(/-?\d+(\.\d+)?/g) || []).map(Number);
  const L = ['Average median min max:'];
  if (!nums.length) { L.push('  Koi number nahi mila.'); return L.join('\n'); }
  const s = nums.slice().sort((a, b) => a - b);
  const mid = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  L.push('  Ginti: ' + nums.length);
  L.push('  Average: ' + (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2));
  L.push('  Median (beech ka): ' + mid);
  L.push('  Min: ' + s[0] + ' | Max: ' + s[s.length - 1] + ' | Range: ' + (s[s.length - 1] - s[0]));
  const out = s.filter(n => Math.abs(n - mid) > (s[s.length - 1] - s[0]) / 2);
  if (out.length) L.push('  Bahar wale number: ' + out.slice(0, 6).join(', '));
  L.push('');
  L.push('Yaad rakho: ek bada number average ko upar kheench leta hai - median us waqt sach batata hai.');
  return L.join('\n');
});

auto('checklist-maker', 'Checklist maker', 'Kaam ki lines do - tick karne wali checklist ban jayegi (markdown).', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  const L = ['Checklist maker:'];
  if (!items.length) { L.push('  Ek line me ek kaam likho.'); return L.join('\n'); }
  L.push('  Items: ' + items.length);
  L.push('');
  items.forEach(x => L.push('- [ ] ' + x));
  L.push('');
  L.push('Yaad rakho: markdown me copy karo to tick ho jayega; yahan sirf list banti hai.');
  return L.join('\n');
});

auto('readability', 'Readability check', 'Paragraph paste karo - vakya ki lambai aur mushkil shabd, aasan bhasha ke liye.', v => {
  const t = String(v).trim(), L = ['Readability check:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const words = t.split(/\s+/).filter(Boolean);
  const sentences = (t.match(/[.!?।]+/g) || []).length || 1;
  const longWords = words.filter(w => w.replace(/[^A-Za-z]/g, '').length > 7);
  const avg = words.length / sentences;
  L.push('  Shabd: ' + words.length + ' | vakya: ' + sentences);
  L.push('  Ek vakya me average: ' + avg.toFixed(1) + ' shabd ' + (avg > 20 ? '(lamba - tod do)' : '(theek)'));
  L.push('  Lambe shabd (7+ akshar): ' + longWords.length + (words.length ? ' (' + Math.round(longWords.length / words.length * 100) + '%)' : ''));
  if (longWords.length) L.push('  Lambe shabd: ' + [...new Set(longWords)].slice(0, 8).join(', '));
  const level = avg > 25 ? 'mushkil' : avg > 18 ? 'theek' : 'aasan';
  L.push('  Level: ' + level);
  L.push('');
  L.push('Yaad rakho: ye ginti se andaza hai; padhne wale se poochhna sabse sach hai.');
  return L.join('\n');
});

auto('spacing-cleanup', 'Spacing cleanup', 'Text paste karo - double space, extra blank line aur line ke aakhir ka space hat jayega.', v => {
  const t = String(v), L = ['Spacing cleanup:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const before = t.length;
  const clean = t.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  L.push('  Pehle: ' + before + ' akshar, ab: ' + clean.length + ' (bache ' + (before - clean.length) + ')');
  L.push('  Saaf text:');
  clean.split('\n').slice(0, 15).forEach(l => L.push('  ' + l.slice(0, 100)));
  L.push('');
  L.push('Yaad rakho: ye sirf khali jagah theek karta hai; shabd nahi badalta.');
  return L.join('\n');
});

auto('wrap-lines', 'Wrap lines', 'Text aur width do - har line tay lambai par tootegi (message ke liye).', v => {
  const t = String(v), L = ['Wrap lines:'];
  const width = Number((t.match(/\b(\d{2,3})\b\s*$/) || [])[1] || 60);
  const body = t.replace(/\b\d{2,3}\b\s*$/, '').trim();
  if (!body) { L.push('  Text do, phir width (jaise 40).'); return L.join('\n'); }
  const words = body.split(/\s+/);
  const out = []; let line = '';
  words.forEach(w => {
    if ((line + ' ' + w).trim().length > width) { if (line) out.push(line.trim()); line = w; }
    else line += ' ' + w;
  });
  if (line.trim()) out.push(line.trim());
  L.push('  Width: ' + width + ' akshar | lines: ' + out.length);
  out.slice(0, 20).forEach(l => L.push('  ' + l));
  if (out.length > 20) L.push('  ...aur ' + (out.length - 20));
  L.push('');
  L.push('Yaad rakho: ye shabd ke beech todta hai, shabd ke andar nahi.');
  return L.join('\n');
});

auto('heading-outline', 'Heading outline', 'Markdown ya HTML ke heading do - outline aur level ki ginti.', v => {
  const t = String(v), L = ['Heading outline:'], heads = [];
  t.split('\n').forEach(l => { const m = l.match(/^(#{1,6})\s+(.+)$/); if (m) heads.push({ lv: m[1].length, t: m[2].trim() }); });
  const html = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m;
  while ((m = html.exec(t))) heads.push({ lv: +m[1], t: (m[2] || '').replace(/<[^>]+>/g, '').trim() });
  if (!heads.length) { L.push('  Koi heading nahi mili.'); return L.join('\n'); }
  heads.forEach(h => L.push('  ' + '  '.repeat(h.lv - 1) + h.lv + '. ' + h.t.slice(0, 60)));
  const counts = {};
  heads.forEach(h => { counts[h.lv] = (counts[h.lv] || 0) + 1; });
  L.push('');
  L.push('  ' + Object.entries(counts).map(([k, v]) => 'H' + k + ': ' + v).join(' | '));
  const skip = heads.some((h, i) => i && h.lv > heads[i - 1].lv + 1);
  if (skip) L.push('  Dhyan: ek jagah level chhoot gaya (H2 ke baad H4) - beech ka heading jodo.');
  return L.join('\n');
});
;

/* ==== auto24.js ==== */
/* Zama OS - batch 24: new unique rows #166-#174 */
auto('alt-length', 'Alt text length', 'HTML paste karo - alt text bahut lamba ya bahut chhota hai to milega.', v => {
  const t = String(v), L = ['Alt text length:'], bad = [], ok = [];
  const re = /<img\b[^>]*>/gi; let m;
  while ((m = re.exec(t))) {
    const tag = m[0];
    const alt = (tag.match(/\balt\s*=\s*("([^"]*)"|'([^']*)')/i) || []);
    const val = (alt[2] || alt[3] || '').trim();
    const src = (tag.match(/\bsrc\s*=\s*["']([^"']+)/i) || [])[1] || '(src nahi)';
    if (!val) { bad.push('  - ' + src.slice(0, 35) + ': alt khaali'); continue; }
    if (val.length > 125) bad.push('  - ' + src.slice(0, 30) + ': alt ' + val.length + ' akshar - chhota karo (125 tak)');
    else if (val.length < 5) bad.push('  - ' + src.slice(0, 30) + ': alt bahut chhota (' + val.length + ')');
    else ok.push(val);
  }
  L.push('  Theek: ' + ok.length + ' | theek karna hai: ' + bad.length);
  bad.slice(0, 10).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Is HTML me img nahi mili.');
  L.push('');
  L.push('Yaad rakho: alt wo baat batata hai jo tasveer dikhati hai - file ka naam nahi.');
  return L.join('\n');
});

auto('title-h1-match', 'Title vs H1', 'HTML do - title aur H1 milte hain ya nahi.', v => {
  const t = String(v), L = ['Title vs H1:'];
  const title = (t.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  const h1 = (t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1];
  if (!title) L.push('  <title> nahi mila.');
  if (!h1) L.push('  <h1> nahi mila.');
  if (!title || !h1) return L.join('\n');
  const clean = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const a = clean(title), b = clean(h1);
  const wa = new Set(a.toLowerCase().split(' ').filter(Boolean)), wb = new Set(b.toLowerCase().split(' ').filter(Boolean));
  let same = 0; wa.forEach(w => { if (wb.has(w)) same++; });
  const sim = Math.round(same / Math.max(1, Math.max(wa.size, wb.size)) * 100);
  L.push('  Title: ' + a.slice(0, 70));
  L.push('  H1: ' + b.slice(0, 70));
  L.push('  Milta hai: ' + sim + '%');
  if (sim < 40) L.push('  Alag hai - search me page ka matlab clear nahi hota. H1 ko title ke qareeb lao.');
  else L.push('  Theek hai.');
  L.push('');
  L.push('Yaad rakho: bilkul same zaroori nahi, par ek jaisa matlab hona chahiye.');
  return L.join('\n');
});

auto('duplicate-meta', 'Duplicate meta', 'Page | description lines do - do page par ek hi description hai to milega.', v => {
  const L = ['Duplicate meta:'], map = {}, dup = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2 || !p[0]) return;
    const k = (p[1] || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!k) return;
    if (map[k]) dup.push('  - "' + k.slice(0, 40) + '" -> ' + map[k] + ' aur ' + p[0]); else map[k] = p[0];
  });
  L.push('  Descriptions: ' + Object.keys(map).length + ' | duplicate: ' + dup.length);
  dup.slice(0, 10).forEach(d => L.push(d));
  if (!dup.length) L.push('  Har page ka description alag hai.');
  else L.push('  Kya karo: duplicate description search me nuksan deta hai - har page ka apna likho.');
  return L.join('\n');
});

auto('placeholder-text', 'Placeholder text finder', 'HTML ya text paste karo - lorem ipsum, "yahan likho" jaisa chhoota text milega.', v => {
  const t = String(v), L = ['Placeholder text finder:'], hits = [];
  const pats = [/lorem ipsum/i, /\bdolor sit amet\b/i, /yahan likho/i, /text here/i, /your (text|content) here/i, /\bxxx+\b/i, /\bTODO\b/i, /\bTBD\b/i, /\bplaceholder\b/i, /\bcoming soon\b/i];
  t.split('\n').forEach((l, i) => {
    if (pats.some(p => p.test(l))) hits.push('  - line ' + (i + 1) + ': ' + l.trim().slice(0, 60));
  });
  L.push('  Mile: ' + hits.length);
  hits.slice(0, 12).forEach(h => L.push(h));
  if (!hits.length) L.push('  Koi placeholder nahi mila.');
  else L.push('  Kya karo: ye text user ko dikhta hai - asli content se badlo.');
  return L.join('\n');
});

auto('content-length', 'Content length', 'Page | shabd lines do - kaunse page par bahut kam ya bahut zyada content hai.', v => {
  const L = ['Content length:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ p: p[0], n });
  });
  if (!rows.length) { L.push('  Format: /books.html | 850'); return L.join('\n'); }
  const avg = rows.reduce((a, r) => a + r.n, 0) / rows.length;
  rows.sort((a, b) => a.n - b.n);
  L.push('  Pages: ' + rows.length + ' | average: ' + Math.round(avg) + ' shabd');
  rows.forEach(r => L.push('  - ' + r.p + ': ' + r.n + (r.n < 150 ? '  (bahut kam - patla page)' : r.n > avg * 3 ? '  (bahut zyada - tod do)' : '')));
  L.push('');
  L.push('Yaad rakho: 150 shabd se kam page search me kamzor lagta hai.');
  return L.join('\n');
});

auto('image-name-check', 'Image file name check', 'Image ke naam do - space, bade akshar aur bhaari format wale mile.', v => {
  const L = ['Image file name check:'], bad = [], ok = [];
  lines(v).forEach(l => {
    const s = l.trim();
    if (!s) return;
    const probs = [];
    if (/\s/.test(s)) probs.push('space hai (dash lagao)');
    if (/[A-Z]/.test(s)) probs.push('bade akshar (sab chhote karo)');
    if (/\.(png|jpg|jpeg)$/i.test(s)) probs.push('PNG/JPG (WebP halka hota hai)');
    if (probs.length) bad.push('  - ' + s.slice(0, 40) + ': ' + probs.join(', ')); else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | theek karna hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Image ke naam likho, ek line me ek.');
  L.push('');
  L.push('Yaad rakho: naam saaf rakhne se hosting aur search dono theek rehte hain.');
  return L.join('\n');
});

auto('md-table-check', 'Markdown table check', 'Markdown table paste karo - kis row me column kam ya zyada hain.', v => {
  const rows = lines(String(v)).filter(l => l.includes('|'));
  const L = ['Markdown table check:'];
  if (rows.length < 2) { L.push('  Table ki kam se kam 2 line chahiye.'); return L.join('\n'); }
  const count = r => r.replace(/^\||\|$/g, '').split('|').length;
  const head = count(rows[0]);
  L.push('  Header me ' + head + ' column');
  let bad = 0;
  rows.forEach((r, i) => {
    if (i === 1 && /^[\s|:-]+$/.test(r)) return;
    const c = count(r);
    if (c !== head) { bad++; L.push('  - line ' + (i + 1) + ': ' + c + ' column (chahiye ' + head + ')'); }
  });
  if (!bad) L.push('  Sab row me column barabar hain.');
  L.push('');
  L.push('Yaad rakho: dusri line me |---| hona chahiye, warna table nahi banega.');
  return L.join('\n');
});

auto('footnote-check', 'Footnote check', 'Text paste karo - footnote number tarteeb me hain aur har ek ka text hai ya nahi.', v => {
  const t = String(v), L = ['Footnote check:'];
  const refs = [...new Set((t.match(/\[(\d{1,2})\]/g) || []).map(x => Number(x.replace(/\D/g, ''))))].sort((a, b) => a - b);
  const defs = (t.match(/^\s*\[?(\d{1,2})[.)\]]\s+.+$/gm) || []).map(x => Number((x.match(/\d{1,2}/) || [])[0]));
  if (!refs.length) { L.push('  Koi [1] jaisa footnote nahi mila.'); return L.join('\n'); }
  L.push('  Reference: ' + refs.join(', '));
  L.push('  Definition lines: ' + (defs.length ? defs.join(', ') : 'koi nahi'));
  const missing = refs.filter(r => !defs.includes(r));
  const extra = defs.filter(d => !refs.includes(d));
  if (missing.length) L.push('  Jinka text nahi: ' + missing.join(', '));
  if (extra.length) L.push('  Text hai par reference nahi: ' + extra.join(', '));
  const gap = refs.some((r, i) => i && r !== refs[i - 1] + 1);
  if (gap) L.push('  Number tarteeb me nahi (beech ka chhoota).');
  if (!missing.length && !extra.length && !gap) L.push('  Sab footnote theek hain.');
  return L.join('\n');
});

auto('section-report', 'Section report', 'Section | count lines do - hissa aur sabse bada section.', v => {
  const L = ['Section report:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ s: p[0], n });
  });
  if (!rows.length) { L.push('  Format: History | 647'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.n, 0);
  rows.sort((a, b) => b.n - a.n);
  L.push('  Sections: ' + rows.length + ' | total: ' + total);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.s + ': ' + r.n + ' (' + Math.round(r.n / total * 100) + '%)'));
  const tiny = rows.filter(r => r.n / total < 0.01);
  if (tiny.length) L.push('  1% se kam: ' + tiny.map(r => r.s).join(', ') + ' - inhe mila do ya hata do.');
  L.push('');
  L.push('Yaad rakho: ye aapke diye count ka hisaab hai.');
  return L.join('\n');
});
;

/* ==== auto25.js ==== */
/* Zama OS - batch 25: new unique rows #175-#181 */
auto('time-slots', 'Time slots', 'Shuru ka waqt, lambai aur kitne slot do - poori list ban jayegi.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Time slots:'];
  const start = (p[0] || '').match(/(\d{1,2}):(\d{2})/);
  const dur = Number((p[1] || '').replace(/[^0-9]/g, '')), count = Number((p[2] || '').replace(/[^0-9]/g, ''));
  if (!start || !dur || !count) { L.push('  Format: 09:00 | 30 | 6   (shuru | minute | kitne)'); return L.join('\n'); }
  let mins = +start[1] * 60 + +start[2];
  const f = m => String(Math.floor((m % 1440) / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  L.push('  Shuru: ' + f(mins) + ' | har slot ' + dur + ' minute | ' + count + ' slot');
  for (let i = 0; i < Math.min(count, 24); i++) { L.push('  ' + (i + 1) + '. ' + f(mins) + ' - ' + f(mins + dur)); mins += dur; }
  if (count > 24) L.push('  ...aur ' + (count - 24));
  L.push('');
  L.push('Yaad rakho: beech me break chahiye to slot ke beech 5-10 minute jodo.');
  return L.join('\n');
});

auto('weekday-dates', 'Weekday dates', 'Mahina do (2026-12) - us mahine ki har tareekh ka din aur kitne hain.', v => {
  const t = String(v), L = ['Weekday dates:'], m = t.match(/(\d{4})-(\d{2})/);
  if (!m) { L.push('  Misal: 2026-12'); return L.join('\n'); }
  const y = +m[1], mo = +m[2] - 1;
  const days = new Date(y, mo + 1, 0).getDate();
  const wd = ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'];
  const by = {};
  for (let d = 1; d <= days; d++) { const w = wd[new Date(y, mo, d).getDay()]; by[w] = (by[w] || []).concat(d); }
  L.push('  ' + m[1] + '-' + m[2] + ': ' + days + ' din');
  Object.entries(by).forEach(([w, ds]) => L.push('  ' + w + ' (' + ds.length + '): ' + ds.join(', ')));
  L.push('');
  L.push('  Juma ki tareekhein: ' + (by['Juma'] || []).join(', '));
  L.push('Yaad rakho: ye calendar ka hisaab hai; chhutti ka din alag hota hai.');
  return L.join('\n');
});

auto('simple-interest', 'Simple interest', 'Rakam | saalana % | saal lines do - byaaj aur poora (simple, compound nahi).', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Simple interest:'];
  const P = Number((p[0] || '').replace(/[^0-9.]/g, '')), R = Number((p[1] || '').replace(/[^0-9.]/g, '')), T = Number((p[2] || '').replace(/[^0-9.]/g, ''));
  if (!P || !T) { L.push('  Format: 10000 | 12 | 2   (rakam | saalana % | saal)'); return L.join('\n'); }
  const si = P * R * T / 100;
  L.push('  Rakam: ' + P + ' | ' + R + '% | ' + T + ' saal');
  L.push('  Byaaj: ' + si.toFixed(2));
  L.push('  Poora: ' + (P + si).toFixed(2));
  L.push('  Har saal byaaj: ' + (si / T).toFixed(2));
  L.push('');
  L.push('  Ye simple interest hai (byaaj par byaaj nahi). Bank compound lagata hai to number zyada hoga.');
  return L.join('\n');
});

auto('gst-calc', 'GST calculator', 'Rakam | GST % lines do - GST jod kar aur nikaal kar dono.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['GST calculator:'];
  const amt = Number((p[0] || '').replace(/[^0-9.]/g, '')), rate = Number((p[1] || '').replace(/[^0-9.]/g, ''));
  if (!amt || isNaN(rate)) { L.push('  Format: 1000 | 18   (rakam | GST %)'); return L.join('\n'); }
  const gst = amt * rate / 100;
  L.push('  ' + amt.toFixed(2) + ' par ' + rate + '% GST:');
  L.push('  GST: ' + gst.toFixed(2));
  L.push('  GST ke saath: ' + (amt + gst).toFixed(2));
  L.push('  Agar ' + amt.toFixed(2) + ' me GST shamil hai: asli rakam ' + (amt / (1 + rate / 100)).toFixed(2) + ', GST ' + (amt - amt / (1 + rate / 100)).toFixed(2));
  L.push('');
  L.push('Yaad rakho: ye ganit hai; asli bill me rounding aur rules alag ho sakte hain.');
  return L.join('\n');
});

auto('round-number', 'Round number', 'Number do - 10, 50, 100 par gol karke dikhaya jayega.', v => {
  const n = Number(String(v).replace(/[^0-9.-]/g, '')), L = ['Round number:'];
  if (isNaN(n)) { L.push('  Number do, jaise 1247'); return L.join('\n'); }
  L.push('  Number: ' + n);
  [10, 50, 100, 500].forEach(s => L.push('  ' + s + ' par: ' + (Math.round(n / s) * s) + '  (upar ' + (Math.ceil(n / s) * s) + ', neeche ' + (Math.floor(n / s) * s) + ')'));
  L.push('');
  L.push('Yaad rakho: paise me upar wala gol karna mehnga padta hai - dhyaan se.');
  return L.join('\n');
});

auto('ratio-simplify', 'Ratio simplify', 'Do number do (1920 | 1080) - sabse chhota ratio aur percent.', v => {
  const p = String(v).split('|').map(s => Number(s.trim())), L = ['Ratio simplify:'];
  if (!p[0] || !p[1]) { L.push('  Format: 1920 | 1080'); return L.join('\n'); }
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const g = gcd(Math.round(p[0]), Math.round(p[1]));
  L.push('  ' + p[0] + ' : ' + p[1]);
  L.push('  Sabse chhota: ' + (p[0] / g) + ' : ' + (p[1] / g));
  L.push('  Decimal: ' + (p[0] / p[1]).toFixed(3));
  L.push('  Percent: ' + (p[0] / (p[0] + p[1]) * 100).toFixed(1) + '% : ' + (p[1] / (p[0] + p[1]) * 100).toFixed(1) + '%');
  L.push('');
  L.push('Yaad rakho: screen ratio ke liye 16:9 aur 3:4 sabse aam hain.');
  return L.join('\n');
});

auto('compare-lists', 'Compare lists', 'Do list do ("===" se alag) - kya sirf pehli me hai aur kya sirf doosri me.', v => {
  const parts = String(v).split(/^\s*={3,}\s*$/m), L = ['Compare lists:'];
  if (parts.length < 2) { L.push('  Pehli list, phir === line, phir doosri list.'); return L.join('\n'); }
  const A = lines(parts[0]).map(x => x.trim()).filter(Boolean);
  const B = lines(parts[1]).map(x => x.trim()).filter(Boolean);
  const sa = new Set(A.map(x => x.toLowerCase())), sb = new Set(B.map(x => x.toLowerCase()));
  const onlyA = A.filter(x => !sb.has(x.toLowerCase())), onlyB = B.filter(x => !sa.has(x.toLowerCase()));
  const both = A.filter(x => sb.has(x.toLowerCase()));
  L.push('  Pehli: ' + A.length + ' | doosri: ' + B.length + ' | dono me: ' + both.length);
  if (onlyA.length) { L.push('  Sirf pehli me (' + onlyA.length + '):'); onlyA.slice(0, 10).forEach(x => L.push('  - ' + x.slice(0, 50))); }
  if (onlyB.length) { L.push('  Sirf doosri me (' + onlyB.length + '):'); onlyB.slice(0, 10).forEach(x => L.push('  - ' + x.slice(0, 50))); }
  if (!onlyA.length && !onlyB.length) L.push('  Dono list bilkul same hain.');
  L.push('');
  L.push('Yaad rakho: bade-chhote akshar ek maane gaye hain.');
  return L.join('\n');
});
;

/* ==== auto26.js ==== */
/* Zama OS - batch 26: new unique rows #182-#190 */
auto('split-chunks', 'Split into chunks', 'Lamba text aur akshar limit do - tukdon me bat kar diya jayega.', v => {
  const t = String(v), L = ['Split into chunks:'];
  const limit = Number((t.match(/\b(\d{2,4})\b\s*$/) || [])[1] || 500);
  const body = t.replace(/\b\d{2,4}\b\s*$/, '').trim();
  if (!body) { L.push('  Text do, phir limit (jaise 300).'); return L.join('\n'); }
  const words = body.split(/\s+/);
  const chunks = []; let cur = '';
  words.forEach(w => {
    if ((cur + ' ' + w).trim().length > limit) { if (cur) chunks.push(cur.trim()); cur = w; }
    else cur += ' ' + w;
  });
  if (cur.trim()) chunks.push(cur.trim());
  L.push('  Limit: ' + limit + ' akshar | tukde: ' + chunks.length);
  chunks.forEach((c, i) => L.push('  --- ' + (i + 1) + ' (' + c.length + ' akshar) ---\n  ' + c.slice(0, 300)));
  L.push('');
  L.push('Yaad rakho: tukde shabd ke beech se tootte hain, aadha shabd nahi kat-ta.');
  return L.join('\n');
});

auto('numeric-sort', 'Numeric sort', 'Number wali lines do - asli number ke hisaab se tarteeb (1, 2, 10, 100).', v => {
  const items = lines(v).map(x => x.trim()).filter(Boolean);
  const L = ['Numeric sort:'];
  if (!items.length) { L.push('  Lines khaali hain.'); return L.join('\n'); }
  const num = s => { const m = s.match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : Infinity; };
  const s = items.slice().sort((a, b) => num(a) - num(b));
  const noNum = s.filter(x => num(x) === Infinity).length;
  L.push('  Lines: ' + items.length + (noNum ? ' (bina number: ' + noNum + ')' : ''));
  s.slice(0, 20).forEach(x => L.push('  ' + x.slice(0, 60)));
  if (s.length > 20) L.push('  ...aur ' + (s.length - 20));
  L.push('');
  L.push('Yaad rakho: har line ka pehla number liya jata hai; bina number wali lines aakhir me.');
  return L.join('\n');
});

auto('extract-numbers', 'Extract numbers', 'Text paste karo - saare number nikal kar jod aur ginti ke saath.', v => {
  const t = String(v), L = ['Extract numbers:'];
  const nums = (t.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  if (!nums.length) { L.push('  Koi number nahi mila.'); return L.join('\n'); }
  L.push('  Numbers: ' + nums.length);
  L.push('  List: ' + nums.slice(0, 30).join(', ') + (nums.length > 30 ? ' ...' : ''));
  L.push('  Jod: ' + nums.reduce((a, b) => a + b, 0).toFixed(2));
  L.push('  Sabse bada: ' + Math.max(...nums) + ' | sabse chhota: ' + Math.min(...nums));
  L.push('');
  L.push('Yaad rakho: tareekh ke number bhi gin lete hain - 2026 bhi list me aayega.');
  return L.join('\n');
});

auto('words-per-line', 'Words per line', 'Text do - har line me kitne shabd, sabse lambi line kaun.', v => {
  const rows = String(v).split('\n'), L = ['Words per line:'];
  if (!String(v).trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let worst = { i: 0, n: 0 };
  rows.forEach((l, i) => {
    const n = l.split(/\s+/).filter(Boolean).length;
    if (n > worst.n) worst = { i: i + 1, n };
    if (i < 25) L.push('  line ' + (i + 1) + ': ' + n + ' shabd' + (n > 25 ? '  (lamba - tod do)' : ''));
  });
  if (rows.length > 25) L.push('  ...aur ' + (rows.length - 25) + ' line');
  L.push('');
  L.push('  Sabse lambi line: ' + worst.i + ' (' + worst.n + ' shabd)');
  return L.join('\n');
});

auto('longest-line', 'Longest line', 'Text do - sabse lambi line aur uski lambai, akshar me.', v => {
  const rows = String(v).split('\n'), L = ['Longest line:'];
  if (!String(v).trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let best = { i: 0, n: 0, t: '' };
  rows.forEach((l, i) => { if (l.length > best.n) best = { i: i + 1, n: l.length, t: l }; });
  L.push('  Sabse lambi: line ' + best.i + ', ' + best.n + ' akshar');
  L.push('  ' + best.t.slice(0, 200) + (best.t.length > 200 ? ' ...' : ''));
  const avg = rows.reduce((a, l) => a + l.length, 0) / rows.length;
  L.push('  Average line: ' + Math.round(avg) + ' akshar');
  const long = rows.filter(l => l.length > 100).length;
  if (long) L.push('  100+ akshar wali lines: ' + long);
  L.push('');
  L.push('Yaad rakho: mobile par 60-80 akshar se lambi line padhna mushkil hota hai.');
  return L.join('\n');
});

auto('bracket-check', 'Bracket check', 'Code ya text do - bracket (), [], {} barabar khule-band hain ya nahi.', v => {
  const t = String(v), L = ['Bracket check:'], stack = [], errs = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  let line = 1;
  for (const ch of t) {
    if (ch === '\n') line++;
    if ('([{'.includes(ch)) stack.push({ ch, line });
    else if (')]}'.includes(ch)) {
      const top = stack.pop();
      if (!top) errs.push('  - line ' + line + ': "' + ch + '" band hua par khula nahi');
      else if (top.ch !== pairs[ch]) errs.push('  - line ' + line + ': "' + ch + '" ke liye "' + top.ch + '" khula tha (line ' + top.line + ')');
    }
  }
  stack.forEach(s => errs.push('  - line ' + s.line + ': "' + s.ch + '" khula reh gaya'));
  L.push('  Masle: ' + errs.length);
  errs.slice(0, 12).forEach(e => L.push(e));
  if (!errs.length) L.push('  Sab bracket theek band hain.');
  L.push('');
  L.push('Yaad rakho: string ke andar ke bracket bhi gine jate hain - isliye ginti thodi alag aa sakti hai.');
  return L.join('\n');
});

auto('indent-check', 'Indentation check', 'Code paste karo - tab aur space ka mix, aur ajeeb indentation milega.', v => {
  const rows = String(v).split('\n'), L = ['Indentation check:'];
  const tabs = rows.filter(l => /^\t/.test(l)).length;
  const spaces = rows.filter(l => /^ +/.test(l)).length;
  const odd = [];
  rows.forEach((l, i) => {
    const m = l.match(/^( +)/);
    if (m && m[1].length % 2 !== 0) odd.push('  - line ' + (i + 1) + ': ' + m[1].length + ' space (2 ke multiple nahi)');
  });
  L.push('  Tab se shuru: ' + tabs + ' | space se: ' + spaces);
  if (tabs && spaces) L.push('  DONO mile hain - ek chuno (space behtar hai).');
  if (odd.length) { L.push('  Ajeeb indentation:'); odd.slice(0, 10).forEach(o => L.push(o)); }
  if (!tabs && !spaces) L.push('  Koi indentation nahi mili.');
  L.push('');
  L.push('Yaad rakho: mix karne se git me poori file badli dikhti hai.');
  return L.join('\n');
});

auto('contrast-check', 'Contrast check', 'Do colour do (#111111 | #FFFFFF) - padhne layak contrast hai ya nahi.', v => {
  const L = ['Contrast check:'], hex = (String(v).match(/#?[0-9a-f]{6}/gi) || []).map(h => h.replace('#', ''));
  if (hex.length < 2) { L.push('  Do hex colour do: #111111 | #FFFFFF'); return L.join('\n'); }
  const lum = h => {
    const c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const a = lum(hex[0]), b = lum(hex[1]);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  L.push('  #' + hex[0] + ' aur #' + hex[1]);
  L.push('  Contrast: ' + ratio.toFixed(2) + ':1');
  L.push('  ' + (ratio >= 4.5 ? 'Theek - chhota text bhi padha ja sakta hai.' : ratio >= 3 ? 'Sirf bade text ke liye theek (18px+).' : 'Kam - text mushkil se dikhega.'));
  L.push('');
  L.push('Yaad rakho: 4.5:1 standard hai; dhoop me phone par 7:1 behtar rehta hai.');
  return L.join('\n');
});

auto('shade-maker', 'Colour shades', 'Ek hex colour do - halke aur gehre roop (hover, border ke liye).', v => {
  const L = ['Colour shades:'], h = (String(v).match(/#?[0-9a-f]{6}/i) || [])[0];
  if (!h) { L.push('  Misal: #1F6F5C'); return L.join('\n'); }
  const hex = h.replace('#', ''), rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  const mix = (c, target, amt) => Math.round(c + (target - c) * amt).toString(16).padStart(2, '0');
  const shade = (amt, target) => '#' + rgb.map(c => mix(c, target, amt)).join('').toUpperCase();
  L.push('  Base: #' + hex.toUpperCase());
  L.push('  Halka 20%: ' + shade(0.2, 255));
  L.push('  Halka 40%: ' + shade(0.4, 255));
  L.push('  Gehra 20%: ' + shade(0.2, 0));
  L.push('  Gehra 40%: ' + shade(0.4, 0));
  L.push('');
  L.push('  Hover ke liye 20% gehra, border ke liye 40% halka use karo.');
  return L.join('\n');
});
;

/* ==== auto27.js ==== */
/* Zama OS - batch 27: new unique rows #191-#200 */
auto('dup-names', 'Duplicate names', 'Naam ki list do - ek jaise naam (bade-chhote akshar ka farq) pakde jayenge.', v => {
  const items = lines(v).map(x => x.trim()).filter(Boolean), L = ['Duplicate names:'], map = {};
  items.forEach(x => { const k = x.toLowerCase().replace(/\s+/g, ' '); map[k] = map[k] || []; map[k].push(x); });
  const dup = Object.entries(map).filter(([, a]) => a.length > 1);
  L.push('  Naam: ' + items.length + ' | alag: ' + Object.keys(map).length + ' | duplicate: ' + dup.length);
  dup.slice(0, 12).forEach(([k, a]) => L.push('  - ' + a.join(' / ')));
  if (!dup.length) L.push('  Koi naam do baar nahi.');
  L.push('');
  L.push('Yaad rakho: "Ali" aur "ali" ek mane gaye hain; spelling ka chhota farq pakda nahi jayega.');
  return L.join('\n');
});

auto('csv-sort-column', 'CSV sort by column', 'CSV aur column number do - us column ke hisaab se tarteeb (number ho to number se).', v => {
  const t = String(v), L = ['CSV sort by column:'];
  const colNum = Number((t.match(/column\s*(\d+)/i) || [])[1] || 1);
  const rows = lines(t).filter(l => !/^column\s*\d+/i.test(l));
  if (rows.length < 2) { L.push('  CSV do, aur neeche "column 2" likho.'); return L.join('\n'); }
  const parse = line => line.split(',').map(s => s.trim());
  const head = parse(rows[0]), data = rows.slice(1).map(parse);
  const idx = colNum - 1;
  if (idx >= head.length) { L.push('  Column ' + colNum + ' maujood nahi (header me ' + head.length + ' column).'); return L.join('\n'); }
  const num = s => { const n = Number(String(s).replace(/[^0-9.-]/g, '')); return isNaN(n) ? Infinity : n; };
  data.sort((a, b) => { const x = a[idx] || '', y = b[idx] || ''; const nx = num(x), ny = num(y); if (nx !== Infinity || ny !== Infinity) return nx - ny; return x.localeCompare(y); });
  L.push('  Column ' + colNum + ' (' + head[idx] + ') se tarteeb | rows: ' + data.length);
  L.push('  ' + head.join(' | '));
  data.slice(0, 15).forEach(r => L.push('  ' + r.join(' | ')));
  if (data.length > 15) L.push('  ...aur ' + (data.length - 15));
  L.push('');
  L.push('Yaad rakho: number jaisa column number se, warna A-Z.');
  return L.join('\n');
});

auto('filter-rows', 'Filter rows', 'CSV do, phir "filter: shabd" - sirf woh rows bachengi jisme woh shabd hai.', v => {
  const t = String(v), L = ['Filter rows:'];
  const m = t.match(/filter\s*:\s*(.+)$/im);
  const word = m ? m[1].trim().toLowerCase() : '';
  const rows = lines(t).filter(l => !/^filter\s*:/i.test(l));
  if (!rows.length || !word) { L.push('  CSV do, aakhir me "filter: shabd" likho.'); return L.join('\n'); }
  const keep = rows.filter(r => r.toLowerCase().includes(word));
  const headerHit = rows.length && keep.length && keep[0] === rows[0];
  L.push('  "' + word + '" wali rows: ' + Math.max(0, keep.length - (headerHit ? 1 : 0)) + ' / ' + Math.max(0, rows.length - 1) + ' (header ke bina)');
  keep.slice(0, 20).forEach(r => L.push('  ' + r.slice(0, 90)));
  if (!keep.length) L.push('  Koi row nahi mili.');
  L.push('');
  L.push('Yaad rakho: har column me dhoondha jata hai, bade-chhote akshar ka farq nahi.');
  return L.join('\n');
});

auto('count-unique', 'Count unique values', 'Lines do - kitne alag value hain aur kaunsa kitni baar aaya.', v => {
  const items = lines(v).map(x => x.trim()).filter(Boolean), L = ['Count unique values:'], map = {};
  items.forEach(x => { map[x.toLowerCase()] = (map[x.toLowerCase()] || 0) + 1; });
  const keys = Object.keys(map).sort((a, b) => map[b] - map[a]);
  L.push('  Lines: ' + items.length + ' | alag: ' + keys.length);
  keys.slice(0, 15).forEach(k => L.push('  - ' + k + ': ' + map[k]));
  if (keys.length > 15) L.push('  ...aur ' + (keys.length - 15));
  L.push('');
  L.push('Yaad rakho: bade-chhote akshar ek mane gaye hain.');
  return L.join('\n');
});

auto('pivot-count', 'Pivot count', 'Category | value lines do - har category me kitne, table ban jayegi.', v => {
  const L = ['Pivot count:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const k = p[0], val = p[1] || '(khaali)';
    map[k] = map[k] || {};
    map[k][val] = (map[k][val] || 0) + 1;
  });
  const cats = Object.keys(map);
  if (!cats.length) { L.push('  Format: History | Urdu'); return L.join('\n'); }
  const vals = [...new Set(cats.flatMap(c => Object.keys(map[c])))];
  L.push('  Categories: ' + cats.length + ' | values: ' + vals.length);
  L.push('  Category | ' + vals.join(' | ') + ' | total');
  cats.forEach(c => {
    const tot = Object.values(map[c]).reduce((a, b) => a + b, 0);
    L.push('  ' + c + ' | ' + vals.map(v => map[c][v] || 0).join(' | ') + ' | ' + tot);
  });
  L.push('');
  L.push('Yaad rakho: ye aapki lines ka gin-ti hai.');
  return L.join('\n');
});

auto('subject-length', 'Email subject length', 'Subject lines do - 60 akshar se lambi aur khaali wali milegi.', v => {
  const L = ['Email subject length:'], bad = [], ok = [];
  lines(v).forEach((l, i) => {
    const s = l.trim();
    if (!s) return;
    if (s.length > 60) bad.push('  - ' + s.length + ' akshar: ' + s.slice(0, 50) + '...');
    else if (s.length < 8) bad.push('  - bahut chhota (' + s.length + '): ' + s);
    else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | theek karna hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Subject lines likho, ek line me ek.');
  L.push('');
  L.push('Yaad rakho: phone par 35-40 akshar hi dikhte hain; zaroori baat shuru me rakho.');
  return L.join('\n');
});

auto('sentence-lengths', 'Sentence lengths', 'Paragraph do - har vakya ki lambai, lamba wala nishan ke saath.', v => {
  const t = String(v).trim(), L = ['Sentence lengths:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const parts = t.split(/(?<=[.!?।])\s+/).filter(Boolean);
  const lens = parts.map(s => s.split(/\s+/).filter(Boolean).length);
  L.push('  Vakya: ' + parts.length + ' | average: ' + (lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(1) + ' shabd');
  parts.forEach((s, i) => L.push('  ' + (i + 1) + '. ' + lens[i] + ' shabd' + (lens[i] > 25 ? '  LAMBA - tod do' : '') + ': ' + s.slice(0, 55)));
  L.push('');
  L.push('Yaad rakho: 25 shabd se lamba vakya phone par mushkil lagta hai.');
  return L.join('\n');
});

auto('find-dates', 'Find dates', 'Text paste karo - saari tareekhein nikal kar ek format me.', v => {
  const t = String(v), L = ['Find dates:'];
  const found = t.match(/\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g) || [];
  const uniq = [...new Set(found)];
  if (!uniq.length) { L.push('  Koi tareekh nahi mili.'); return L.join('\n'); }
  L.push('  Tareekhein: ' + uniq.length);
  uniq.slice(0, 20).forEach(d => {
    const norm = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    L.push('  - ' + d + (norm ? '' : '  -> YYYY-MM-DD me badlo'));
  });
  L.push('');
  L.push('Yaad rakho: 12/12/2026 aur 2026-12-12 dono pakde jate hain, par format alag hai.');
  return L.join('\n');
});

auto('extract-hashtags', 'Extract hashtags', 'Text paste karo - saare hashtag alag list me, ginti ke saath.', v => {
  const t = String(v), L = ['Extract hashtags:'];
  const tags = (t.match(/#[^\s#,]+/g) || []);
  const uniq = [...new Set(tags.map(x => x.toLowerCase()))];
  L.push('  Hashtag: ' + tags.length + ' | alag: ' + uniq.length);
  uniq.slice(0, 30).forEach(x => L.push('  - ' + x));
  if (!tags.length) L.push('  Koi hashtag nahi mila.');
  L.push('');
  L.push('Yaad rakho: ye nikalta hai; kaunsa chalega woh data batata hai.');
  return L.join('\n');
});

auto('extract-mentions', 'Extract mentions', 'Text paste karo - @ ke saath likhe naam alag list me.', v => {
  const t = String(v), L = ['Extract mentions:'];
  const ms = (t.match(/@[A-Za-z0-9._]+/g) || []);
  const uniq = [...new Set(ms)];
  L.push('  Mentions: ' + ms.length + ' | alag: ' + uniq.length);
  uniq.slice(0, 30).forEach(x => L.push('  - ' + x));
  if (!ms.length) L.push('  Koi @ mention nahi mila.');
  L.push('');
  L.push('Yaad rakho: email ke @ wale hisse bhi aa sakte hain - list dekh lo.');
  return L.join('\n');
});
;

/* ==== auto28.js ==== */
/* Zama OS - batch 28: new unique rows #201-#210 */
auto('json-keys', 'JSON keys list', 'JSON paste karo - saari keys aur unke type, ek list me.', v => {
  const L = ['JSON keys:'];
  let o;
  try { o = JSON.parse(String(v)); } catch (e) { L.push('  JSON theek nahi: ' + (e.message || 'parse fail')); return L.join('\n'); }
  const rows = [];
  const walk = (x, path) => {
    if (Array.isArray(x)) { if (x.length) walk(x[0], path + '[]'); return; }
    if (x && typeof x === 'object') { Object.keys(x).forEach(k => { const p = path ? path + '.' + k : k; rows.push(p + ': ' + (Array.isArray(x[k]) ? 'array(' + x[k].length + ')' : typeof x[k])); walk(x[k], p); }); return; }
  };
  walk(o, '');
  L.push('  Keys: ' + rows.length);
  rows.slice(0, 30).forEach(r => L.push('  - ' + r));
  if (rows.length > 30) L.push('  ...aur ' + (rows.length - 30));
  L.push('');
  L.push('Yaad rakho: array me sirf pehla item dekha jata hai.');
  return L.join('\n');
});

auto('json-to-md', 'JSON to markdown table', 'JSON array paste karo - markdown table ban jayegi (README ke liye).', v => {
  const L = ['JSON to markdown table:'];
  let d;
  try { d = JSON.parse(String(v)); } catch (e) { L.push('  JSON theek nahi: ' + (e.message || 'parse fail')); return L.join('\n'); }
  if (!Array.isArray(d)) d = [d];
  if (!d.length) { L.push('  Array khaali hai.'); return L.join('\n'); }
  const cols = [];
  d.forEach(o => Object.keys(o || {}).forEach(k => { if (!cols.includes(k)) cols.push(k); }));
  L.push('| ' + cols.join(' | ') + ' |');
  L.push('|' + cols.map(() => '---').join('|') + '|');
  d.slice(0, 25).forEach(o => L.push('| ' + cols.map(c => String((o || {})[c] === undefined ? '' : (o || {})[c]).replace(/\|/g, '/')).join(' | ') + ' |'));
  if (d.length > 25) L.push('... (yahan pehli 25 row)');
  L.push('');
  L.push('  Rows: ' + d.length + ' | columns: ' + cols.length);
  return L.join('\n');
});

auto('csv-pick-columns', 'CSV pick columns', 'CSV do, phir "columns: 1,3" - sirf woh column bachenge.', v => {
  const t = String(v), L = ['CSV pick columns:'];
  const m = t.match(/columns?\s*:\s*([0-9,\s]+)/i);
  const rows = lines(t).filter(l => !/^columns?\s*:/i.test(l));
  if (!m || !rows.length) { L.push('  CSV do, aakhir me "columns: 1,3" likho.'); return L.join('\n'); }
  const want = m[1].split(',').map(x => Number(x.trim()) - 1).filter(i => i >= 0);
  const out = rows.map(r => { const c = r.split(',').map(s => s.trim()); return want.map(i => c[i] === undefined ? '' : c[i]).join(','); });
  L.push('  Columns: ' + want.map(i => i + 1).join(', ') + ' | rows: ' + out.length);
  out.slice(0, 20).forEach(r => L.push('  ' + r.slice(0, 100)));
  if (out.length > 20) L.push('  ...aur ' + (out.length - 20));
  L.push('');
  L.push('Yaad rakho: column number 1 se shuru hota hai.');
  return L.join('\n');
});

auto('csv-rename', 'CSV rename columns', 'CSV do, phir "rename: old=new" lines - header badal jayega.', v => {
  const t = String(v), L = ['CSV rename columns:'], rows = t.split('\n').filter(l => l.trim());
  const map = {};
  rows.forEach(l => { const m = l.match(/^rename\s*:\s*(\S+)\s*=\s*(\S+)/i); if (m) map[m[1].toLowerCase()] = m[2]; });
  const data = rows.filter(l => !/^rename\s*:/i.test(l));
  if (!data.length || !Object.keys(map).length) { L.push('  CSV do, phir "rename: old=new" lines.'); return L.join('\n'); }
  const head = data[0].split(',').map(s => s.trim());
  const newHead = head.map(h => map[h.toLowerCase()] || h);
  L.push('  Header: ' + head.join(', ') + '  ->  ' + newHead.join(', '));
  L.push('  Badle: ' + head.filter((h, i) => h !== newHead[i]).length + ' column');
  L.push('');
  L.push('  ' + newHead.join(','));
  data.slice(1, 10).forEach(r => L.push('  ' + r));
  return L.join('\n');
});

auto('csv-empty-cells', 'CSV empty cells', 'CSV do - kis row ke kis column me kuch nahi likha.', v => {
  const rows = lines(v), L = ['CSV empty cells:'];
  if (rows.length < 2) { L.push('  Pehli line header, uske baad data.'); return L.join('\n'); }
  const head = rows[0].split(',').map(s => s.trim());
  let bad = 0;
  rows.slice(1).forEach((r, i) => {
    const c = r.split(',').map(s => s.trim());
    const empties = head.map((h, j) => (c[j] || '') === '' ? h : null).filter(Boolean);
    if (empties.length) { bad++; L.push('  - line ' + (i + 2) + ': khaali - ' + empties.join(', ')); }
  });
  L.push('  Khaali cell wali rows: ' + bad + ' / ' + (rows.length - 1));
  if (!bad) L.push('  Sab cell bhare hue hain.');
  L.push('');
  L.push('Yaad rakho: khaali cell upload se pehle bharo, warna data adhura jata hai.');
  return L.join('\n');
});

auto('group-sum', 'Group sum', 'Category | amount lines do - har category ka jod aur hissa.', v => {
  const L = ['Group sum:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    map[p[0]] = (map[p[0]] || 0) + n;
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: History | 1200'); return L.join('\n'); }
  const total = keys.reduce((a, k) => a + map[k], 0);
  keys.sort((a, b) => map[b] - map[a]).forEach(k => L.push('  ' + k + ': ' + map[k].toFixed(2) + ' (' + Math.round(map[k] / total * 100) + '%)'));
  L.push('');
  L.push('  Total: ' + total.toFixed(2));
  return L.join('\n');
});

auto('top-n', 'Top N by value', 'Name | number lines do, phir "top: 5" - sabse bade 5.', v => {
  const t = String(v), L = ['Top N by value:'];
  const m = t.match(/top\s*:\s*(\d+)/i), n = m ? Number(m[1]) : 5;
  const rows = [];
  lines(t).forEach(l => {
    if (/^top\s*:/i.test(l)) return;
    const p = l.split('|').map(s => s.trim());
    const v2 = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(v2)) return;
    rows.push({ n: p[0], v: v2 });
  });
  if (!rows.length) { L.push('  Format: Ali | 120  (aur neeche "top: 5")'); return L.join('\n'); }
  rows.sort((a, b) => b.v - a.v);
  L.push('  Top ' + n + ' (kul ' + rows.length + '):');
  rows.slice(0, n).forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': ' + r.v));
  L.push('');
  L.push('  Sabse neeche: ' + rows[rows.length - 1].n + ' (' + rows[rows.length - 1].v + ')');
  return L.join('\n');
});

auto('percent-of-total', 'Percent of total', 'Name | number lines do - har ek ka hissa percent me.', v => {
  const L = ['Percent of total:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (!rows.length) { L.push('  Format: Ali | 120'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.v, 0);
  rows.sort((a, b) => b.v - a.v).forEach(r => L.push('  ' + r.n + ': ' + r.v + ' = ' + (total ? (r.v / total * 100).toFixed(1) : '0') + '%'));
  L.push('');
  L.push('  Total: ' + total + (Math.abs(total - 100) > 0.01 ? ' (100 nahi hai - percent ka jod check karo)' : ''));
  return L.join('\n');
});

auto('csv-dupe-keys', 'CSV duplicate keys', 'CSV do - pehle column (key) me jo do baar aaya, woh milega.', v => {
  const rows = lines(v), L = ['CSV duplicate keys:'];
  /* wakya vs data: CSV me pehli line me comma hona chahiye. Warna "Key column: <poora wakya>"
     dikhta tha aur user ko lagta tha app ne galat samjha - saaf batao ki data chahiye. */
  if (!rows.length || !rows[0].includes(',')) {
    return 'CSV duplicate keys:\n' +
      '  Yeh data nahi, wakya (sentence) lagta hai - isliye koi key column nahi banaya.\n' +
      '  Neeche "Data (optional)" box me asli CSV paste karo: pehli line header, comma se alag.';
  }
  if (rows.length < 2) { L.push('  Pehli line header, uske baad data.'); return L.join('\n'); }
  const head = rows[0].split(',').map(s => s.trim()), map = {};
  rows.slice(1).forEach((r, i) => {
    const key = (r.split(',')[0] || '').trim().toLowerCase();
    if (!key) return;
    map[key] = map[key] || [];
    map[key].push(i + 2);
  });
  const dup = Object.entries(map).filter(([, lines2]) => lines2.length > 1);
  L.push('  Key column: ' + head[0] + ' | duplicate: ' + dup.length);
  dup.slice(0, 12).forEach(([k, ls]) => L.push('  - "' + k + '" line ' + ls.join(', ')));
  if (!dup.length) L.push('  Koi key do baar nahi.');
  L.push('');
  L.push('Yaad rakho: key ke bade-chhote akshar ek mane gaye hain.');
  return L.join('\n');
});

auto('csv-merge', 'CSV merge by key', 'Do CSV do ("===" se alag) - pehle column par mila kar ek table.', v => {
  const parts = String(v).split(/^\s*={3,}\s*$/m), L = ['CSV merge by key:'];
  if (parts.length < 2) { L.push('  Pehla CSV, phir === line, phir doosra CSV.'); return L.join('\n'); }
  const read = s => { const rows = lines(s); const head = (rows[0] || '').split(',').map(x => x.trim()); const map = {}; rows.slice(1).forEach(r => { const c = r.split(',').map(x => x.trim()); if (c[0]) map[c[0].toLowerCase()] = c; }); return { head, map }; };
  const A = read(parts[0]), B = read(parts[1]);
  const keys = [...new Set([...Object.keys(A.map), ...Object.keys(B.map)])];
  L.push('  ' + A.head.join(',') + ',' + B.head.slice(1).join(','));
  let both = 0;
  keys.slice(0, 25).forEach(k => {
    const a = A.map[k] || [k], b = B.map[k] || [];
    if (A.map[k] && B.map[k]) both++;
    L.push('  ' + a.join(',') + ',' + (b.length ? b.slice(1).join(',') : '(nahi mila)'));
  });
  L.push('');
  L.push('  Keys: ' + keys.length + ' | dono me mile: ' + both);
  return L.join('\n');
});
;

/* ==== auto29.js ==== */
/* Zama OS - batch 29: new unique rows #211-#220 */
auto('word-frequency', 'Word frequency', 'Text do - sabse zyada aane wale 10 shabd, ginti ke saath.', v => {
  const t = String(v).toLowerCase(), L = ['Word frequency:'];
  const stop = new Set(['aur','hai','hain','ki','ka','ke','ko','se','me','mein','par','ye','yeh','wo','woh','tha','thi','the','for','the','and','with','that','this','from','have','has','are','was','were','you','your','not','but','is','it','to','of','in','on','a','an']);
  const words = (t.match(/[a-z\u0600-\u06ff\u0900-\u097f]{2,}/g) || []).filter(w => !stop.has(w));
  if (!words.length) { L.push('  Koi shabd nahi mila.'); return L.join('\n'); }
  const c = {};
  words.forEach(w => { c[w] = (c[w] || 0) + 1; });
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10);
  L.push('  Shabd: ' + words.length + ' | alag: ' + Object.keys(c).length);
  top.forEach(([w, n], i) => L.push('  ' + (i + 1) + '. ' + w + ': ' + n));
  L.push('');
  L.push('Yaad rakho: aam shabd (aur, hai) hata diye gaye hain.');
  return L.join('\n');
});

auto('char-frequency', 'Character frequency', 'Text do - kaunsa akshar kitni baar aaya (space chhod kar).', v => {
  const t = String(v).toLowerCase().replace(/\s/g, ''), L = ['Character frequency:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const c = {};
  for (const ch of t) c[ch] = (c[ch] || 0) + 1;
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 12);
  L.push('  Akshar: ' + t.length + ' | alag: ' + Object.keys(c).length);
  top.forEach(([ch, n]) => L.push('  "' + ch + '": ' + n));
  L.push('');
  L.push('Yaad rakho: ye sirf ginti hai; matlab nahi batata.');
  return L.join('\n');
});

auto('vowel-count', 'Vowel and consonant count', 'English text do - vowel, consonant, ank aur khaali jagah ki ginti.', v => {
  const t = String(v), L = ['Vowel and consonant count:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const vowels = (t.match(/[aeiou]/gi) || []).length, cons = (t.match(/[bcdfghjklmnpqrstvwxyz]/gi) || []).length;
  const digits = (t.match(/[0-9]/g) || []).length, spaces = (t.match(/\s/g) || []).length;
  L.push('  Vowel: ' + vowels + ' | consonant: ' + cons);
  L.push('  Ank: ' + digits + ' | khaali jagah: ' + spaces);
  L.push('  Kul akshar: ' + t.length);
  if (vowels + cons) L.push('  Vowel ka hissa: ' + Math.round(vowels / (vowels + cons) * 100) + '%');
  L.push('');
  L.push('Yaad rakho: ye sirf English akshar ginta hai; Urdu/Arabic alag hain.');
  return L.join('\n');
});

auto('reverse-words', 'Reverse word order', 'Text do - shabd ulte tarteeb me, akshar wahi.', v => {
  const t = String(v).trim(), L = ['Reverse word order:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const words = t.split(/\s+/);
  L.push('  Ulta: ' + words.slice().reverse().join(' ').slice(0, 300));
  L.push('  Har line ka ulta:');
  t.split('\n').slice(0, 5).forEach(l => L.push('  ' + l.trim().split(/\s+/).reverse().join(' ').slice(0, 120)));
  L.push('');
  L.push('Yaad rakho: shabd ke andar ke akshar nahi badalte.');
  return L.join('\n');
});

auto('swap-case', 'Swap case', 'Text do - bade akshar chhote aur chhote bade ho jayenge.', v => {
  const t = String(v), L = ['Swap case:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const swapped = t.replace(/[A-Za-z]/g, c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
  L.push('  ' + swapped.slice(0, 400));
  L.push('');
  L.push('  Bade akshar the: ' + (t.match(/[A-Z]/g) || []).length + ' | chhote the: ' + (t.match(/[a-z]/g) || []).length);
  L.push('Yaad rakho: ye sirf English akshar badalta hai.');
  return L.join('\n');
});

auto('remove-dup-words', 'Remove duplicate words', 'Text do - ek hi shabd lagatar do baar ho to ek ho jayega.', v => {
  const t = String(v), L = ['Remove duplicate words:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let removed = 0;
  const out = t.split(/\s+/).filter((w, i, arr) => {
    if (i && w.toLowerCase() === arr[i - 1].toLowerCase()) { removed++; return false; }
    return true;
  }).join(' ');
  L.push('  Hate: ' + removed + ' dohre shabd');
  L.push('  ' + out.slice(0, 400));
  L.push('');
  L.push('Yaad rakho: sirf lagatar dohre shabd hatte hain, door wale nahi.');
  return L.join('\n');
});

auto('capitalize-sentences', 'Capitalize sentences', 'Text do - har vakya ka pehla akshar bada ho jayega.', v => {
  const t = String(v), L = ['Capitalize sentences:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const out = t.toLowerCase().replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, m => m.toUpperCase());
  L.push('  ' + out.slice(0, 400));
  const bad = (t.match(/[.!?]\s+[a-z]/g) || []).length;
  L.push('');
  L.push('  Chhote akshar se shuru vakya the: ' + bad);
  L.push('Yaad rakho: naam aur jagah ke naam bhi chhote ho jayenge - unhe haath se theek karo.');
  return L.join('\n');
});

auto('trim-lines', 'Trim line edges', 'Text do - har line ke shuru aur aakhir ka extra space hat jayega.', v => {
  const t = String(v), L = ['Trim line edges:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const before = t.length;
  const out = t.split('\n').map(l => l.trim()).join('\n');
  L.push('  Hate akshar: ' + (before - out.length));
  L.push('  ' + out.split('\n').slice(0, 15).join('\n  ').slice(0, 400));
  L.push('');
  L.push('Yaad rakho: beech ke space ko haath nahi lagaya - wo spacing cleanup karta hai.');
  return L.join('\n');
});

auto('tabs-to-spaces', 'Tabs to spaces', 'Code do - tab ki jagah space (2 ya 4) lag jayenge.', v => {
  const t = String(v), L = ['Tabs to spaces:'];
  const width = Number((t.match(/spaces?\s*:?\s*(\d)/i) || [])[1] || 2);
  const body = t.replace(/spaces?\s*:?\s*\d/i, '');
  if (!body.trim()) { L.push('  Code do, aakhir me "spaces: 4" likho.'); return L.join('\n'); }
  const tabs = (body.match(/\t/g) || []).length;
  const out = body.split('\n').map(l => l.replace(/\t/g, ' '.repeat(width))).join('\n');
  L.push('  Tab the: ' + tabs + ' | ab ' + width + ' space har tab');
  L.push('  ' + out.split('\n').slice(0, 12).join('\n  ').slice(0, 400));
  L.push('');
  L.push('Yaad rakho: git me tab/space mix karne se poori file badli dikhti hai.');
  return L.join('\n');
});

auto('line-trim-list', 'Clean list lines', 'List do - khaali line, extra space aur number hata kar saaf list.', v => {
  const items = String(v).split('\n').map(l => l.replace(/^[\s\-*\d.)]+/, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const L = ['Clean list lines:'];
  if (!items.length) { L.push('  List khaali hai.'); return L.join('\n'); }
  L.push('  Saaf items: ' + items.length);
  items.slice(0, 25).forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x.slice(0, 70)));
  if (items.length > 25) L.push('  ...aur ' + (items.length - 25));
  L.push('');
  L.push('Yaad rakho: number aur bullet hata diye gaye hain; text wahi hai.');
  return L.join('\n');
});
;

/* ==== auto30.js ==== */
/* Zama OS - batch 30: new unique rows #221-#231 */
auto('checksum', 'Checksum', 'Text do - chhota checksum number, do copy same hain ya nahi jaanchne ke liye.', v => {
  const t = String(v), L = ['Checksum:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  let sum = 0;
  for (let i = 0; i < t.length; i++) sum = (sum * 31 + t.charCodeAt(i)) % 2147483647;
  L.push('  Akshar: ' + t.length);
  L.push('  Checksum: ' + sum.toString(16).toUpperCase());
  L.push('  Simple jod: ' + [...t].reduce((a, c) => a + c.charCodeAt(0), 0));
  L.push('');
  L.push('Yaad rakho: ye sirf tulna ke liye hai - password ya suraksha ke liye nahi.');
  return L.join('\n');
});

auto('random-range', 'Random number', 'Do number do (1 | 100) - beech ka random number, aur kuch aur nikalne ke liye.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.-]/g, ''))), L = ['Random number:'];
  if (isNaN(p[0]) || isNaN(p[1])) { L.push('  Format: 1 | 100'); return L.join('\n'); }
  const lo = Math.min(p[0], p[1]), hi = Math.max(p[0], p[1]);
  L.push('  Range: ' + lo + ' se ' + hi);
  L.push('  Number: ' + (lo + Math.floor(Math.random() * (hi - lo + 1))));
  L.push('  Teesre: ' + [1, 2, 3].map(() => lo + Math.floor(Math.random() * (hi - lo + 1))).join(', '));
  L.push('');
  L.push('Yaad rakho: ye page ke andar ka random hai, koi data bahar nahi jata.');
  return L.join('\n');
});

auto('dice-roll', 'Dice roll', 'Kitne dice aur kitne side do (2d6) - har roll aur jod.', v => {
  const m = String(v).match(/(\d+)\s*d\s*(\d+)/i), L = ['Dice roll:'];
  if (!m) { L.push('  Misal: 2d6 (do dice, chhah side)'); return L.join('\n'); }
  const n = Math.min(20, +m[1]), sides = Math.min(100, +m[2]);
  const rolls = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides));
  L.push('  ' + n + 'd' + sides + ': ' + rolls.join(', '));
  L.push('  Jod: ' + rolls.reduce((a, b) => a + b, 0));
  L.push('  Sabse bada: ' + Math.max(...rolls) + ' | sabse chhota: ' + Math.min(...rolls));
  L.push('');
  L.push('Yaad rakho: har roll barabar mauka - pichle roll se agla nahi badalta.');
  return L.join('\n');
});

auto('coin-flips', 'Coin flips', 'Kitni baar do (10) - heads aur tails ka hisaab.', v => {
  const n = Math.min(200, Number(String(v).replace(/[^0-9]/g, '')) || 10), L = ['Coin flips:'];
  const flips = Array.from({ length: n }, () => Math.random() < 0.5 ? 'H' : 'T');
  L.push('  Flips: ' + n);
  L.push('  ' + flips.join(' '));
  L.push('  Heads: ' + flips.filter(f => f === 'H').length + ' | Tails: ' + flips.filter(f => f === 'T').length);
  L.push('');
  L.push('Yaad rakho: lambi streak aa sakti hai - 5 baar ek hi taraf aana normal hai.');
  return L.join('\n');
});

auto('pick-random', 'Pick random items', 'Lines do, phir "pick: 3" - 3 random items chune jayenge.', v => {
  const t = String(v), L = ['Pick random items:'];
  const m = t.match(/pick\s*:\s*(\d+)/i), n = m ? +m[1] : 1;
  const items = lines(t).filter(l => !/^pick\s*:/i.test(l)).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean);
  if (!items.length) { L.push('  Lines do, aakhir me "pick: 3".'); return L.join('\n'); }
  const picked = items.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(n, items.length));
  L.push('  Items: ' + items.length + ' | chune: ' + picked.length);
  picked.forEach((p, i) => L.push('  ' + (i + 1) + '. ' + p));
  L.push('');
  L.push('Yaad rakho: bina dohrai, ek item ek baar.');
  return L.join('\n');
});

auto('shuffle-list', 'Shuffle list', 'Lines do - tarteeb random ho jayegi (naam ya kaam ke liye).', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Shuffle list:'];
  if (!items.length) { L.push('  Lines khaali hain.'); return L.join('\n'); }
  const sh = items.slice().sort(() => Math.random() - 0.5);
  L.push('  Items: ' + items.length);
  sh.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x.slice(0, 70)));
  L.push('');
  L.push('Yaad rakho: har baar nayi tarteeb milegi.');
  return L.join('\n');
});

auto('random-date', 'Random date', 'Do date do (2026-01-01 | 2026-12-31) - beech ki random tareekh.', v => {
  const L = ['Random date:'], ds = String(v).match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (ds.length < 2) { L.push('  Do date do: 2026-01-01 | 2026-12-31'); return L.join('\n'); }
  const a = Date.parse(ds[0]), b = Date.parse(ds[1]);
  const lo = Math.min(a, b), hi = Math.max(a, b), day = 86400000;
  const pick = () => new Date(lo + Math.floor(Math.random() * ((hi - lo) / day + 1)) * day).toISOString().slice(0, 10);
  L.push('  Range: ' + ds[0] + ' se ' + ds[1]);
  L.push('  Tareekh: ' + pick());
  L.push('  Teen aur: ' + [1, 2, 3].map(pick).join(', '));
  L.push('');
  L.push('Yaad rakho: ye random hai - koi chhutti ya waqt dekh kar nahi chunta.');
  return L.join('\n');
});

auto('minutes-to-time', 'Minutes to time', 'Minutes do (135) - ghante:minute:second me badal jayega.', v => {
  const n = Number(String(v).replace(/[^0-9.]/g, '')), L = ['Minutes to time:'];
  if (isNaN(n)) { L.push('  Minutes do, jaise 135'); return L.join('\n'); }
  const total = Math.round(n * 60);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  L.push('  ' + n + ' minute = ' + h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  L.push('  Bina second: ' + h + ' ghante ' + m + ' minute');
  if (n >= 60) L.push('  Dhyan: ' + Math.floor(n / 60) + ' ghante - beech me break rakho.');
  L.push('');
  L.push('Yaad rakho: ye 60 minute = 1 ghanta ka rule hai.');
  return L.join('\n');
});

auto('lap-splits', 'Lap splits', 'Timestamp list do (00:00, 02:30, 05:10) - har lap ka waqt.', v => {
  const L = ['Lap splits:'], ts = String(v).match(/\d{1,2}:\d{2}(:\d{2})?/g) || [];
  if (ts.length < 2) { L.push('  Kam se kam 2 timestamp do: 00:00, 02:30'); return L.join('\n'); }
  const sec = t => { const p = t.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  let prev = sec(ts[0]);
  L.push('  Start: ' + ts[0]);
  ts.slice(1).forEach((t, i) => {
    const now = sec(t);
    L.push('  Lap ' + (i + 1) + ': ' + fmt(now - prev) + '  (kul ' + fmt(now) + ')');
    prev = now;
  });
  L.push('');
  L.push('  Total: ' + fmt(prev - sec(ts[0])) + ' | lap: ' + (ts.length - 1));
  return L.join('\n');
});

auto('avg-lap', 'Average lap time', 'Lap ke waqt do (1:45, 1:50) - average, sabse tez aur sabse slow.', v => {
  const L = ['Average lap time:'], ts = String(v).match(/\d{1,2}:\d{2}(:\d{2})?/g) || [];
  if (!ts.length) { L.push('  Lap ke waqt do: 1:45, 1:50'); return L.join('\n'); }
  const sec = t => { const p = t.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const arr = ts.map(sec);
  const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
  L.push('  Lap: ' + arr.length + ' | average: ' + fmt(avg));
  L.push('  Sabse tez: ' + fmt(Math.min(...arr)) + ' | sabse slow: ' + fmt(Math.max(...arr)));
  L.push('  Farq: ' + fmt(Math.max(...arr) - Math.min(...arr)));
  const steady = (Math.max(...arr) - Math.min(...arr)) <= avg * 0.1;
  L.push('  ' + (steady ? 'Lap barabar hain - achi baat.' : 'Lap me farq zyada hai - pehla lap slow tha ya thakaan.'));
  L.push('');
  L.push('Yaad rakho: pehla lap hamesha thoda slow hota hai.');
  return L.join('\n');
});

auto('streak-count', 'Streak count', 'Date lines do - lagatar din ka sabse lamba streak.', v => {
  const L = ['Streak count:'];
  const ds = [...new Set((String(v).match(/\d{4}-\d{2}-\d{2}/g) || []))].sort();
  if (!ds.length) { L.push('  Date lines do (YYYY-MM-DD), ek line me ek.'); return L.join('\n'); }
  const day = 86400000;
  let best = 1, cur = 1, bestEnd = ds[0];
  for (let i = 1; i < ds.length; i++) {
    const gap = Math.round((Date.parse(ds[i]) - Date.parse(ds[i - 1])) / day);
    if (gap === 1) { cur++; if (cur > best) { best = cur; bestEnd = ds[i]; } }
    else cur = 1;
  }
  L.push('  Din: ' + ds.length + ' | sabse lamba streak: ' + best + ' din');
  L.push('  Khatam hua: ' + bestEnd);
  const gaps = [];
  for (let i = 1; i < ds.length; i++) { const g = Math.round((Date.parse(ds[i]) - Date.parse(ds[i - 1])) / day); if (g > 1) gaps.push(g - 1); }
  if (gaps.length) L.push('  Chhoote din: ' + gaps.reduce((a, b) => a + b, 0) + ' (' + gaps.length + ' jagah)');
  L.push('');
  L.push('Yaad rakho: ek din chhoota to streak toot jata hai.');
  return L.join('\n');
});
;

/* ==== auto31.js ==== */
/* Zama OS - batch 31: new unique rows #231-#240 */
auto('add-days', 'Add days to date', 'Date aur din do (2026-12-12 | 45) - nayi tareekh aur uska din.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Add days to date:'];
  const d = (p[0] || '').match(/\d{4}-\d{2}-\d{2}/), n = Number((p[1] || '').replace(/[^0-9-]/g, ''));
  if (!d || isNaN(n)) { L.push('  Format: 2026-12-12 | 45'); return L.join('\n'); }
  const dt = new Date(d[0] + 'T00:00:00');
  dt.setDate(dt.getDate() + n);
  const wd = ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'];
  L.push('  ' + d[0] + (n >= 0 ? ' + ' : ' ') + n + ' din = ' + dt.toISOString().slice(0, 10));
  L.push('  Din: ' + wd[dt.getDay()]);
  L.push('');
  L.push('Yaad rakho: mahine ka aakhri din apne aap sambhal liya jata hai.');
  return L.join('\n');
});

auto('business-days', 'Business days', 'Do date do - beech ke kaam ke din (Saturday-Chutti chhod kar).', v => {
  const L = ['Business days:'], ds = String(v).match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (ds.length < 2) { L.push('  Do date do: 2026-12-01 | 2026-12-31'); return L.join('\n'); }
  let a = Date.parse(ds[0]), b = Date.parse(ds[1]);
  if (a > b) { const t = a; a = b; b = t; }
  const day = 86400000;
  let total = 0, work = 0;
  for (let t = a; t <= b; t += day) { total++; const w = new Date(t).getDay(); if (w !== 0 && w !== 6) work++; }
  L.push('  ' + ds[0] + ' se ' + ds[1]);
  L.push('  Kul din: ' + total);
  L.push('  Kaam ke din: ' + work + ' | chhutti (Sat/Sun): ' + (total - work));
  L.push('  Hafte: ' + (total / 7).toFixed(1));
  L.push('');
  L.push('Yaad rakho: sirf Saturday-Chutti chhodi gayi hai; tyohar alag hain.');
  return L.join('\n');
});

auto('leap-year', 'Leap year check', 'Saal do - leap year hai ya nahi, aur February me kitne din.', v => {
  const L = ['Leap year check:'], years = (String(v).match(/\d{4}/g) || []);
  if (!years.length) { L.push('  Saal do, jaise 2026'); return L.join('\n'); }
  years.forEach(y => {
    const n = +y, leap = (n % 4 === 0 && n % 100 !== 0) || n % 400 === 0;
    L.push('  ' + n + ': ' + (leap ? 'haan, leap year (366 din, February 29)' : 'nahi (365 din, February 28)'));
  });
  L.push('');
  L.push('Yaad rakho: 4 se divide hone chahiye, par 100 wale saal sirf 400 se divide hone par leap hote hain.');
  return L.join('\n');
});

auto('month-grid', 'Month calendar', 'Mahina do (2026-12) - poora calendar, hafte ke hisaab se.', v => {
  const t = String(v), L = ['Month calendar:'], m = t.match(/(\d{4})-(\d{2})/);
  if (!m) { L.push('  Misal: 2026-12'); return L.join('\n'); }
  const y = +m[1], mo = +m[2] - 1, days = new Date(y, mo + 1, 0).getDate();
  const first = new Date(y, mo, 1).getDay();
  L.push('  ' + m[1] + '-' + m[2]);
  L.push('  It  So  Ma  Bu  Ju  Ju  Ha');
  let row = '  ' + '    '.repeat(first);
  for (let d = 1; d <= days; d++) {
    row += String(d).padStart(2, ' ') + '  ';
    if ((first + d) % 7 === 0) { L.push(row.trimEnd()); row = '  '; }
  }
  if (row.trim()) L.push(row.trimEnd());
  L.push('');
  L.push('  Din: ' + days + ' | 1 tareekh: ' + ['Itwar', 'Somwar', 'Mangalwar', 'Budhwar', 'Jumeraat', 'Juma', 'Hafta'][first]);
  return L.join('\n');
});

auto('time-difference', 'Time difference', 'Do waqt do (09:15 | 17:45) - beech ke ghante aur minute.', v => {
  const L = ['Time difference:'], ts = String(v).match(/\d{1,2}:\d{2}/g) || [];
  if (ts.length < 2) { L.push('  Do waqt do: 09:15 | 17:45'); return L.join('\n'); }
  const mins = t => { const p = t.split(':').map(Number); return p[0] * 60 + p[1]; };
  let a = mins(ts[0]), b = mins(ts[1]);
  if (b < a) b += 1440;
  const diff = b - a;
  L.push('  ' + ts[0] + ' se ' + ts[1]);
  L.push('  ' + Math.floor(diff / 60) + ' ghante ' + (diff % 60) + ' minute (' + diff + ' minute)');
  if (b >= 1440) L.push('  (agle din khatam hua)');
  L.push('  Aadha waqt: ' + Math.floor(diff / 2 / 60) + 'h ' + (Math.floor(diff / 2) % 60) + 'm');
  L.push('');
  L.push('Yaad rakho: ye ghadi ka hisaab hai, tareekh nahi badalti.');
  return L.join('\n');
});

auto('ordinal', 'Ordinal numbers', 'Number do (21) - 21st jaisa roop, list ke liye.', v => {
  const L = ['Ordinal numbers:'], nums = (String(v).match(/\d+/g) || []).slice(0, 20).map(Number);
  if (!nums.length) { L.push('  Number do, jaise 1, 2, 3, 21'); return L.join('\n'); }
  const ord = n => { const s = ['th', 'st', 'nd', 'rd'], v2 = n % 100; return n + (s[(v2 - 20) % 10] || s[v2] || s[0]); };
  nums.forEach(n => L.push('  ' + n + ' -> ' + ord(n)));
  L.push('');
  L.push('Yaad rakho: 11, 12, 13 me "th" lagta hai (11th, 12th, 13th).');
  return L.join('\n');
});

auto('number-words-en', 'Number words English', 'Number do - English shabdon me (invoice aur cheque ke liye).', v => {
  const t = String(v).replace(/[^0-9]/g, ''), L = ['Number words English:'];
  if (!t || t.length > 9) { L.push('  Number do (9 ank tak), jaise 12500'); return L.join('\n'); }
  const one = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const two = n => n < 20 ? one[n] : tens[Math.floor(n / 10)] + (n % 10 ? '-' + one[n % 10] : '');
  const three = n => { const h = Math.floor(n / 100), r = n % 100; return (h ? one[h] + ' hundred' : '') + (r ? ' ' + two(r) : ''); };
  const num = Number(t);
  let out = '';
  if (num >= 10000000) out += three(Math.floor(num / 10000000)) + ' crore ';
  if (num >= 100000) out += three(Math.floor((num % 10000000) / 100000)) + ' lakh ';
  if (num >= 1000) out += three(Math.floor((num % 100000) / 1000)) + ' thousand ';
  if (num % 1000) out += three(num % 1000);
  L.push('  ' + num + ' = ' + out.replace(/\s+/g, ' ').trim());
  L.push('  Rupees me: ' + out.replace(/\s+/g, ' ').trim() + ' rupees only');
  L.push('');
  L.push('Yaad rakho: Indian system (lakh, crore) use hua hai.');
  return L.join('\n');
});

auto('date-validate', 'Date validate', 'Date lines do - asli tareekh hai ya nahi (31 Feb jaisi galat).', v => {
  const L = ['Date validate:'], ds = String(v).match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (!ds.length) { L.push('  Date lines do (YYYY-MM-DD).'); return L.join('\n'); }
  ds.forEach(d => {
    const [y, m, day] = d.split('-').map(Number);
    const dim = new Date(y, m, 0).getDate();
    if (m < 1 || m > 12) L.push('  - ' + d + ': mahina galat (' + m + ')');
    else if (day < 1 || day > dim) L.push('  - ' + d + ': din galat (' + m + ' mahine me ' + dim + ' din hain)');
    else L.push('  - ' + d + ': theek');
  });
  L.push('');
  L.push('Yaad rakho: ye calendar ka niyam hai; format YYYY-MM-DD hona chahiye.');
  return L.join('\n');
});

auto('month-name', 'Month name', 'Mahina number do (12) - naam, kitne din aur kaunsa season.', v => {
  const L = ['Month name:'], nums = (String(v).match(/\d{1,2}/g) || []).map(Number);
  if (!nums.length) { L.push('  Mahina number do, jaise 12'); return L.join('\n'); }
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  nums.forEach(n => {
    if (n < 1 || n > 12) { L.push('  ' + n + ': galat mahina (1-12)'); return; }
    L.push('  ' + n + ' -> ' + names[n - 1] + ' (' + days[n - 1] + ' din)');
  });
  L.push('');
  L.push('Yaad rakho: February leap year me 29 din ka hota hai.');
  return L.join('\n');
});

auto('time-add', 'Add time', 'Waqt aur minute do (09:30 | 95) - naya waqt aur agla din.', v => {
  const p = String(v).split('|').map(s => s.trim()), L = ['Add time:'];
  const t = (p[0] || '').match(/(\d{1,2}):(\d{2})/), add = Number((p[1] || '').replace(/[^0-9-]/g, ''));
  if (!t || isNaN(add)) { L.push('  Format: 09:30 | 95'); return L.join('\n'); }
  let total = +t[1] * 60 + +t[2] + add;
  const days = Math.floor(total / 1440);
  total = ((total % 1440) + 1440) % 1440;
  L.push('  ' + t[0] + ' + ' + add + ' minute = ' + String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0'));
  if (days) L.push('  (' + days + ' din aage)');
  L.push('');
  L.push('Yaad rakho: 24 ghante poore hone par agla din shuru hota hai.');
  return L.join('\n');
});
;

/* ==== auto32.js ==== */
/* Zama OS - batch 32: new unique rows #241-#250 */
auto('longest-word', 'Longest word', 'Text do - sabse lamba shabd aur uski lambai.', v => {
  const t = String(v), L = ['Longest word:'];
  const words = (t.match(/[A-Za-z\u0600-\u06ff\u0900-\u097f]+/g) || []);
  if (!words.length) { L.push('  Koi shabd nahi mila.'); return L.join('\n'); }
  const sorted = words.slice().sort((a, b) => b.length - a.length);
  L.push('  Shabd: ' + words.length);
  L.push('  Sabse lamba: "' + sorted[0] + '" (' + sorted[0].length + ' akshar)');
  L.push('  Agle: ' + sorted.slice(1, 4).map(w => w + '(' + w.length + ')').join(', '));
  L.push('  Average lambai: ' + (words.reduce((a, w) => a + w.length, 0) / words.length).toFixed(1));
  L.push('');
  L.push('Yaad rakho: sirf ginti hai; matlab nahi dekhta.');
  return L.join('\n');
});

auto('word-length-histogram', 'Word length histogram', 'Text do - kitne shabd 1, 2, 3, 4+ akshar ke hain, bars ke saath.', v => {
  const t = String(v), L = ['Word length histogram:'];
  const words = (t.match(/[A-Za-z\u0600-\u06ff\u0900-\u097f]+/g) || []);
  if (!words.length) { L.push('  Koi shabd nahi mila.'); return L.join('\n'); }
  const buckets = { '1-2': 0, '3-4': 0, '5-6': 0, '7-8': 0, '9+': 0 };
  words.forEach(w => { const n = w.length; if (n <= 2) buckets['1-2']++; else if (n <= 4) buckets['3-4']++; else if (n <= 6) buckets['5-6']++; else if (n <= 8) buckets['7-8']++; else buckets['9+']++; });
  const max = Math.max(...Object.values(buckets));
  Object.entries(buckets).forEach(([k, n]) => L.push('  ' + k.padEnd(4) + ' ' + '#'.repeat(Math.round(n / Math.max(1, max) * 20)).padEnd(20) + ' ' + n));
  L.push('');
  L.push('  Kul shabd: ' + words.length);
  L.push('Yaad rakho: lambe shabd padhne me bhaari lagte hain - aasan bhasha me kam karo.');
  return L.join('\n');
});

auto('sentences-to-bullets', 'Sentences to bullets', 'Paragraph do - har vakya alag bullet ban jayega.', v => {
  const t = String(v).trim(), L = ['Sentences to bullets:'];
  if (!t) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const parts = t.split(/(?<=[.!?।])\s+/).map(s => s.trim()).filter(Boolean);
  L.push('  Vakya: ' + parts.length);
  parts.forEach(s => L.push('- ' + s));
  L.push('');
  L.push('Yaad rakho: har vakya ek point - agar do baatein ek vakya me hain to tod do.');
  return L.join('\n');
});

auto('paragraph-stats', 'Paragraph stats', 'Text do - har paragraph ke shabd aur sabse bada paragraph.', v => {
  const t = String(v), L = ['Paragraph stats:'];
  if (!t.trim()) { L.push('  Text khaali hai.'); return L.join('\n'); }
  const paras = t.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  let best = { i: 0, n: 0 };
  paras.forEach((p, i) => {
    const n = p.split(/\s+/).filter(Boolean).length;
    if (n > best.n) best = { i: i + 1, n };
    L.push('  Para ' + (i + 1) + ': ' + n + ' shabd, ' + p.length + ' akshar');
  });
  L.push('');
  L.push('  Sabse bada: para ' + best.i + ' (' + best.n + ' shabd)' + (best.n > 150 ? ' - tod do' : ''));
  return L.join('\n');
});

auto('bullets-to-numbers', 'Bullets to numbers', 'Bullet list do - numbered list ban jayegi.', v => {
  const items = lines(v).map(x => x.replace(/^[\s\-*•]+/, '').trim()).filter(Boolean), L = ['Bullets to numbers:'];
  if (!items.length) { L.push('  Bullet list do.'); return L.join('\n'); }
  L.push('  Items: ' + items.length);
  items.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x));
  L.push('');
  L.push('Yaad rakho: tarteeb wahi rehti hai, sirf nishan badalta hai.');
  return L.join('\n');
});

auto('percent-bar', 'Percent bar', 'Percent do (65) - blocks wala bar, message ya report ke liye.', v => {
  const n = Number(String(v).replace(/[^0-9.]/g, '')), L = ['Percent bar:'];
  if (isNaN(n)) { L.push('  Percent do, jaise 65'); return L.join('\n'); }
  const p = Math.max(0, Math.min(100, n)), filled = Math.round(p / 5);
  L.push('  ' + '█'.repeat(filled) + '░'.repeat(20 - filled) + '  ' + p + '%');
  L.push('  Chhota: ' + '#'.repeat(filled) + '-' .repeat(20 - filled) + ' ' + p + '%');
  L.push('');
  L.push('  Baaki: ' + (100 - p).toFixed(0) + '%');
  L.push('Yaad rakho: har block 5% ka hai.');
  return L.join('\n');
});

auto('truncate-text', 'Truncate text', 'Text aur limit do (text ... 40) - shabd ke beech se kaat kar "..." lagayega.', v => {
  const t = String(v), L = ['Truncate text:'];
  const limit = Number((t.match(/\b(\d{2,3})\b\s*$/) || [])[1] || 60);
  const body = t.replace(/\b\d{2,3}\b\s*$/, '').trim();
  if (!body) { L.push('  Text do, phir limit (jaise 40).'); return L.join('\n'); }
  if (body.length <= limit) { L.push('  Text pehle se chhota hai (' + body.length + ' akshar).'); L.push('  ' + body); return L.join('\n'); }
  let cut = body.slice(0, limit);
  const sp = cut.lastIndexOf(' ');
  if (sp > limit * 0.6) cut = cut.slice(0, sp);
  L.push('  Limit: ' + limit + ' | asli: ' + body.length);
  L.push('  ' + cut + '...');
  L.push('');
  L.push('Yaad rakho: shabd ke beech se nahi kaata - adhura shabd nahi milega.');
  return L.join('\n');
});

auto('pad-text', 'Pad text', 'Text aur width do, phir "left" ya "right" - line barabar lambai ki ban jayegi.', v => {
  const t = String(v), L = ['Pad text:'];
  const side = /right/i.test(t) ? 'right' : 'left';
  const width = Number((t.match(/\b(\d{1,3})\b/) || [])[1] || 20);
  const body = t.replace(/\b\d{1,3}\b/, '').replace(/left|right/gi, '').trim();
  if (!body) { L.push('  Text, width aur left/right do (jaise: kitab 20 right).'); return L.join('\n'); }
  const padded = side === 'right' ? body.padStart(width) : body.padEnd(width);
  L.push('  "' + padded + '|"  (' + padded.length + ' akshar)');
  L.push('  Side: ' + side + ' | width: ' + width);
  L.push('');
  L.push('Yaad rakho: table align karne ke liye - monospace font me hi seedha dikhta hai.');
  return L.join('\n');
});

auto('compare-numbers', 'Compare numbers', 'Do number do (120 | 150) - bada kaun, farq kitna aur percent.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.-]/g, ''))), L = ['Compare numbers:'];
  if (isNaN(p[0]) || isNaN(p[1])) { L.push('  Format: 120 | 150'); return L.join('\n'); }
  const [a, b] = p;
  L.push('  ' + a + ' aur ' + b);
  L.push('  ' + (a === b ? 'barabar hain' : (a > b ? a + ' bada hai' : b + ' bada hai')));
  L.push('  Farq: ' + Math.abs(a - b).toFixed(2));
  if (a) L.push('  Percent: ' + ((b - a) / Math.abs(a) * 100).toFixed(1) + '%');
  L.push('  Average: ' + ((a + b) / 2).toFixed(2));
  L.push('');
  L.push('Yaad rakho: percent purane number (pehla) ke hisaab se hai.');
  return L.join('\n');
});

auto('indent-block', 'Indent block', 'Text aur space do (4) - poori line ke aage space lag jayenge (quote ke liye).', v => {
  const t = String(v), L = ['Indent block:'];
  const n = Number((t.match(/\b(\d)\b/) || [])[1] || 4);
  const body = t.replace(/\b\d\b/, '').trim();
  if (!body) { L.push('  Text do, phir space ki ginti (jaise 4).'); return L.join('\n'); }
  const out = body.split('\n').map(l => ' '.repeat(n) + l).join('\n');
  L.push('  ' + n + ' space har line ke aage');
  L.push(out.split('\n').slice(0, 12).join('\n'));
  L.push('');
  L.push('Yaad rakho: markdown me 4 space se quote block banta hai.');
  return L.join('\n');
});
;

/* ==== auto33.js ==== */
/* Zama OS - batch 33: new unique rows #251-#260 */
auto('digit-sum', 'Digit sum', 'Number do - uske ank jod kar, aur ank ki ginti.', v => {
  const t = String(v).replace(/[^0-9]/g, ''), L = ['Digit sum:'];
  if (!t) { L.push('  Number do, jaise 12345'); return L.join('\n'); }
  let n = t, steps = 0, cur = [...t].reduce((a, c) => a + Number(c), 0);
  L.push('  Number: ' + t + ' (' + t.length + ' ank)');
  L.push('  Ank ka jod: ' + cur);
  while (cur > 9 && steps < 10) { cur = String(cur).split('').reduce((a, c) => a + Number(c), 0); steps++; }
  if (steps) L.push('  Ek ank tak: ' + cur);
  L.push('');
  L.push('Yaad rakho: ye ginti hai; 9 se divide ka niyam isi par bana hai.');
  return L.join('\n');
});

auto('palindrome-check', 'Palindrome check', 'Shabd ya line do - ulta karne par wahi rehta hai ya nahi.', v => {
  const t = String(v).trim(), L = ['Palindrome check:'];
  if (!t) { L.push('  Shabd do, jaise madam'); return L.join('\n'); }
  const clean = t.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff\u0900-\u097f]/g, '');
  const rev = [...clean].reverse().join('');
  L.push('  "' + t.slice(0, 60) + '"');
  L.push('  Saaf roop: ' + clean.slice(0, 60));
  L.push('  Ulta: ' + rev.slice(0, 60));
  L.push('  ' + (clean === rev ? 'Haan - palindrome hai.' : 'Nahi - ulta alag hai.'));
  L.push('');
  L.push('Yaad rakho: space aur nishan hata kar dekha jata hai.');
  return L.join('\n');
});

auto('anagram-check', 'Anagram check', 'Do shabd do (listen | silent) - ek hi akshar se bane hain ya nahi.', v => {
  const p = String(v).split('|').map(s => s.trim().toLowerCase().replace(/[^a-z]/g, '')), L = ['Anagram check:'];
  if (p.length < 2 || !p[0] || !p[1]) { L.push('  Do shabd do: listen | silent'); return L.join('\n'); }
  const sort = s => [...s].sort().join('');
  L.push('  ' + p[0] + ' (' + p[0].length + ') aur ' + p[1] + ' (' + p[1].length + ')');
  L.push('  ' + (sort(p[0]) === sort(p[1]) ? 'Haan - anagram hain (ek hi akshar).' : 'Nahi - akshar alag hain.'));
  L.push('');
  L.push('Yaad rakho: sirf English akshar gine jate hain.');
  return L.join('\n');
});

auto('vowels-per-word', 'Vowels per word', 'Text do - har shabd me kitne vowel, sabse zyada wala pehle.', v => {
  const t = String(v), L = ['Vowels per word:'];
  const words = (t.match(/[A-Za-z]+/g) || []);
  if (!words.length) { L.push('  English shabd do.'); return L.join('\n'); }
  const rows = words.map(w => ({ w, n: (w.match(/[aeiou]/gi) || []).length }));
  const max = rows.slice().sort((a, b) => b.n - a.n)[0];
  L.push('  Shabd: ' + words.length);
  L.push('  Sabse zyada vowel: "' + max.w + '" (' + max.n + ')');
  rows.slice(0, 10).forEach(r => L.push('  - ' + r.w + ': ' + r.n));
  L.push('');
  L.push('Yaad rakho: sirf a, e, i, o, u gine jate hain.');
  return L.join('\n');
});

auto('initials', 'Initials', 'Naam ki lines do - har naam ke initials (AS jaisa).', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Initials:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  items.forEach(n => {
    const ini = n.split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase()).join('');
    L.push('  ' + n + ' -> ' + ini);
  });
  L.push('');
  L.push('  Naam: ' + items.length);
  L.push('Yaad rakho: beech ke naam bhi shamil hote hain.');
  return L.join('\n');
});

auto('name-case', 'Name case fix', 'Naam ki lines do - ALL CAPS ya sab chhote naam theek ho jayenge.', v => {
  const items = lines(v).map(x => x.trim()).filter(Boolean), L = ['Name case fix:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  items.forEach(n => {
    const fixed = n.toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
    L.push('  ' + n + ' -> ' + fixed + (n !== fixed ? '' : '  (pehle se theek)'));
  });
  L.push('');
  L.push('  Naam: ' + items.length);
  L.push('Yaad rakho: "al-" jaise hisse bhi theek hote hain, par khaas spelling aap hi jaancho.');
  return L.join('\n');
});

auto('sort-by-surname', 'Sort by surname', 'Poora naam lines do - aakhri naam ke hisaab se tarteeb.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Sort by surname:'];
  if (!items.length) { L.push('  Poora naam likho, ek line me ek.'); return L.join('\n'); }
  const key = n => { const p = n.split(/\s+/); return (p[p.length - 1] || n).toLowerCase(); };
  items.slice().sort((a, b) => key(a).localeCompare(key(b))).forEach((n, i) => L.push('  ' + (i + 1) + '. ' + n + '  [' + key(n) + ']'));
  L.push('');
  L.push('  Naam: ' + items.length);
  L.push('Yaad rakho: aakhri shabd ko surname maana gaya hai.');
  return L.join('\n');
});

auto('group-by-letter', 'Group by first letter', 'Naam ki lines do - pehle akshar ke hisaab se group.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Group by first letter:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  const map = {};
  items.forEach(n => { const k = n[0].toUpperCase(); map[k] = (map[k] || []).concat(n); });
  Object.keys(map).sort().forEach(k => L.push('  ' + k + ' (' + map[k].length + '): ' + map[k].join(', ')));
  L.push('');
  L.push('  Naam: ' + items.length + ' | group: ' + Object.keys(map).length);
  return L.join('\n');
});

auto('letter-count', 'Letter count per first letter', 'Naam ki lines do - har pehle akshar par kitne naam, bar ke saath.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Letter count per first letter:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  const map = {};
  items.forEach(n => { const k = n[0].toUpperCase(); map[k] = (map[k] || 0) + 1; });
  const max = Math.max(...Object.values(map));
  Object.entries(map).sort((a, b) => b[1] - a[1]).forEach(([k, n]) => L.push('  ' + k + ' ' + '#'.repeat(Math.round(n / max * 15)).padEnd(15) + ' ' + n));
  L.push('');
  L.push('  Naam: ' + items.length);
  L.push('Yaad rakho: sirf pehla akshar dekha jata hai.');
  return L.join('\n');
});

auto('name-length', 'Name length check', 'Naam ki lines do - bahut lamba ya bahut chhota naam milega.', v => {
  const items = lines(v).map(x => x.replace(/^[-*\d.)\s]+/, '').trim()).filter(Boolean), L = ['Name length check:'];
  if (!items.length) { L.push('  Naam likho, ek line me ek.'); return L.join('\n'); }
  let long = 0, short = 0;
  items.forEach(n => {
    const len = n.replace(/\s/g, '').length;
    if (len > 30) { long++; L.push('  - lamba (' + len + '): ' + n); }
    else if (len < 3) { short++; L.push('  - chhota (' + len + '): ' + n); }
  });
  L.push('  Naam: ' + items.length + ' | lamba: ' + long + ' | chhota: ' + short);
  if (!long && !short) L.push('  Sab naam theek lambai ke hain.');
  L.push('');
  L.push('Yaad rakho: mobile ke card me 30 akshar se lamba naam kat jata hai.');
  return L.join('\n');
});
;

/* ==== auto34.js ==== */
/* Zama OS - batch 34: new unique rows #261-#270 */
auto('column-diff', 'Column difference', 'Do number column do (a | b) - har row ka farq aur jod.', v => {
  const L = ['Column difference:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => Number(s.replace(/[^0-9.-]/g, '')));
    if (isNaN(p[0]) || isNaN(p[1])) return;
    rows.push({ a: p[0], b: p[1] });
  });
  if (!rows.length) { L.push('  Format: 120 | 100 (ek line me ek jodi)'); return L.join('\n'); }
  let sa = 0, sb = 0;
  rows.forEach((r, i) => { sa += r.a; sb += r.b; L.push('  ' + (i + 1) + '. ' + r.a + ' - ' + r.b + ' = ' + (r.a - r.b).toFixed(2)); });
  L.push('');
  L.push('  Pehla jod: ' + sa.toFixed(2) + ' | doosra: ' + sb.toFixed(2) + ' | farq: ' + (sa - sb).toFixed(2));
  return L.join('\n');
});

auto('column-multiply', 'Column multiply', 'Qty aur rate do (2 | 150) - har row ka amount aur total.', v => {
  const L = ['Column multiply:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => Number(s.replace(/[^0-9.-]/g, '')));
    if (isNaN(p[0]) || isNaN(p[1])) return;
    rows.push({ q: p[0], r: p[1] });
  });
  if (!rows.length) { L.push('  Format: 2 | 150 (qty | rate)'); return L.join('\n'); }
  rows.forEach((x, i) => { const amt = x.q * x.r; total += amt; L.push('  ' + (i + 1) + '. ' + x.q + ' x ' + x.r + ' = ' + amt.toFixed(2)); });
  L.push('');
  L.push('  Total: ' + total.toFixed(2) + ' | rows: ' + rows.length);
  L.push('Yaad rakho: ye ganit hai; bill me tax alag judta hai.');
  return L.join('\n');
});

auto('running-total', 'Running total', 'Number lines do - har line ke baad ka jod (cumulative).', v => {
  const nums = (String(v).match(/-?\d+(\.\d+)?/g) || []).map(Number), L = ['Running total:'];
  if (!nums.length) { L.push('  Number lines do.'); return L.join('\n'); }
  let run = 0;
  nums.forEach((n, i) => { run += n; L.push('  ' + (i + 1) + '. ' + n + ' -> ' + run.toFixed(2)); });
  L.push('');
  L.push('  Aakhir: ' + run.toFixed(2) + ' | numbers: ' + nums.length);
  return L.join('\n');
});

auto('share-bar-table', 'Share bar table', 'Name | number lines do - har ek ka percent bar ke saath.', v => {
  const L = ['Share bar table:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (!rows.length) { L.push('  Format: Ali | 120'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.v, 0);
  rows.sort((a, b) => b.v - a.v).forEach(r => {
    const pct = total ? r.v / total * 100 : 0;
    L.push('  ' + r.n.padEnd(14) + String(Math.round(pct)).padStart(3) + '% ' + '#'.repeat(Math.round(pct / 5)).padEnd(20) + ' ' + r.v);
  });
  L.push('');
  L.push('  Total: ' + total);
  return L.join('\n');
});

auto('outlier-rows', 'Outlier rows', 'Name | number lines do - average se bahut door wale rows.', v => {
  const L = ['Outlier rows:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (rows.length < 3) { L.push('  Kam se kam 3 row chahiye (Name | number).'); return L.join('\n'); }
  const avg = rows.reduce((a, r) => a + r.v, 0) / rows.length;
  const sd = Math.sqrt(rows.reduce((a, r) => a + Math.pow(r.v - avg, 2), 0) / rows.length);
  L.push('  Rows: ' + rows.length + ' | average: ' + avg.toFixed(2) + ' | failav: ' + sd.toFixed(2));
  const out = rows.filter(r => Math.abs(r.v - avg) > sd * 2);
  if (out.length) { L.push('  Door wale rows:'); out.slice(0, 10).forEach(r => L.push('  - ' + r.n + ': ' + r.v + ' (average se ' + (r.v - avg).toFixed(1) + ')')); }
  else L.push('  Koi row average se bahut door nahi.');
  L.push('');
  L.push('Yaad rakho: ye ganit ka andaza hai - wajah khud dekhni hoti hai.');
  return L.join('\n');
});

auto('fill-sequence', 'Fill sequence', 'Number wali list do - chhoote number bhar kar poori tarteeb.', v => {
  const nums = (String(v).match(/\d+/g) || []).map(Number), L = ['Fill sequence:'];
  if (!nums.length) { L.push('  Number lines do.'); return L.join('\n'); }
  const uniq = [...new Set(nums)].sort((a, b) => a - b);
  const out = [];
  for (let i = uniq[0]; i <= uniq[uniq.length - 1]; i++) out.push(i);
  L.push('  Mile: ' + uniq.length + ' | poora: ' + out.length);
  L.push('  Tarteeb: ' + out.join(', ').slice(0, 300));
  const missing = out.filter(n => !uniq.includes(n));
  if (missing.length) L.push('  Bhare gaye: ' + missing.length);
  L.push('');
  L.push('Yaad rakho: sirf sabse chhote aur sabse bade ke beech bhara jata hai.');
  return L.join('\n');
});

auto('above-threshold', 'Rows above threshold', 'Name | number lines do, phir "above: 100" - us se zyada wale rows.', v => {
  const t = String(v), L = ['Rows above threshold:'];
  const m = t.match(/above\s*:\s*(-?\d+(\.\d+)?)/i);
  const cut = m ? Number(m[1]) : 0;
  const rows = [];
  lines(t).forEach(l => {
    if (/^above\s*:/i.test(l)) return;
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (!rows.length) { L.push('  Format: Ali | 120 (aur neeche "above: 100")'); return L.join('\n'); }
  const keep = rows.filter(r => r.v > cut);
  L.push('  Threshold: ' + cut + ' | upar: ' + keep.length + ' / ' + rows.length);
  keep.sort((a, b) => b.v - a.v).slice(0, 20).forEach(r => L.push('  - ' + r.n + ': ' + r.v));
  if (!keep.length) L.push('  Koi row threshold se upar nahi.');
  return L.join('\n');
});

auto('join-columns', 'Join columns', 'Do column do (naam | email) - ek column me jod diye jayenge.', v => {
  const t = String(v), L = ['Join columns:'];
  const sep = (t.match(/sep\s*:\s*(\S+)/i) || [])[1] || ' ';
  const rows = lines(t).filter(l => !/^sep\s*:/i.test(l));
  if (!rows.length) { L.push('  Do column do: Ali | ali@example.com (aur chaho to "sep: -")'); return L.join('\n'); }
  L.push('  Separator: "' + sep + '"');
  rows.slice(0, 20).forEach(r => {
    const p = r.split('|').map(s => s.trim());
    L.push('  ' + p.filter(Boolean).join(sep));
  });
  L.push('');
  L.push('  Rows: ' + rows.length);
  return L.join('\n');
});

auto('split-column', 'Split column', 'Lines do - har line ko "|" ya comma par do hisson me tod dega.', v => {
  const t = String(v), L = ['Split column:'];
  const sep = t.includes('|') ? '|' : ',';
  const rows = lines(t);
  if (!rows.length) { L.push('  Lines do, jisme "|" ya comma ho.'); return L.join('\n'); }
  L.push('  Separator: "' + sep + '" | rows: ' + rows.length);
  rows.slice(0, 20).forEach(r => {
    const p = r.split(sep).map(s => s.trim());
    L.push('  ' + (p[0] || '') + '  ->  ' + (p.slice(1).join(sep) || '(kuch nahi)'));
  });
  L.push('');
  L.push('Yaad rakho: pehla hissa alag, baaki sab doosra hissa.');
  return L.join('\n');
});

auto('count-by-date', 'Count by date', 'Date | value lines do - har tareekh par kitni entries.', v => {
  const L = ['Count by date:'], map = {};
  lines(v).forEach(l => {
    const d = (l.match(/\d{4}-\d{2}-\d{2}/) || [])[0];
    if (!d) return;
    map[d] = (map[d] || 0) + 1;
  });
  const keys = Object.keys(map).sort();
  if (!keys.length) { L.push('  Format: 2026-12-12 | kitab'); return L.join('\n'); }
  keys.forEach(k => L.push('  ' + k + ': ' + map[k]));
  L.push('');
  L.push('  Din: ' + keys.length + ' | total entries: ' + Object.values(map).reduce((a, b) => a + b, 0));
  const busiest = keys.sort((a, b) => map[b] - map[a])[0];
  L.push('  Sabse zyada: ' + busiest + ' (' + map[busiest] + ')');
  return L.join('\n');
});
;

/* ==== auto35.js ==== */
/* Zama OS - batch 35: new unique rows #271-#280 */
auto('mcq-check', 'MCQ answer check', 'Sawal | aapka jawab | sahi jawab lines do - score aur galat list.', v => {
  const L = ['MCQ answer check:'], wrong = [];
  let n = 0, right = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    n++;
    if ((p[1] || '').toUpperCase() === (p[2] || '').toUpperCase()) right++;
    else wrong.push('  - ' + p[0].slice(0, 40) + ': aap ' + (p[1] || '?') + ', sahi ' + (p[2] || '?'));
  });
  if (!n) { L.push('  Format: Sawal 1 | B | C'); return L.join('\n'); }
  L.push('  Sahi: ' + right + ' / ' + n + ' (' + Math.round(right / n * 100) + '%)');
  if (wrong.length) { L.push('  Galat:'); wrong.slice(0, 12).forEach(w => L.push(w)); }
  else L.push('  Sab sahi - agla topic lo.');
  L.push('');
  L.push('Yaad rakho: A aur a ek maane gaye hain.');
  return L.join('\n');
});

auto('negative-marking', 'Negative marking score', 'Sahi | galat | total lines do - negative marking ke saath score.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.-]/g, ''))), L = ['Negative marking score:'];
  if (p.length < 2 || isNaN(p[0]) || isNaN(p[1])) { L.push('  Format: 40 | 10 | 60  (sahi | galat | total)'); return L.join('\n'); }
  const right = p[0], wrong = p[1], total = p[2] || (right + wrong);
  const plus = 1, minus = 0.25;
  const score = right * plus - wrong * minus;
  const max = total * plus;
  L.push('  Sahi: ' + right + ' | galat: ' + wrong + ' | chhode: ' + Math.max(0, total - right - wrong));
  L.push('  Score: ' + score.toFixed(2) + ' / ' + max + '  (+' + plus + ', -' + minus + ')');
  L.push('  Percent: ' + (max ? (score / max * 100).toFixed(1) : '0') + '%');
  const breakEven = Math.round(plus / minus);
  L.push('  ' + breakEven + ' galat = 1 sahi ke barabar - andaaza lagao, phir jawab do.');
  L.push('');
  L.push('Yaad rakho: marking scheme yahan 1 aur -0.25 hai; apne paper ka rule alag ho sakta hai.');
  return L.join('\n');
});

auto('time-per-question', 'Time per question', 'Sawal aur minute do (60 | 90) - har sawal par kitna waqt.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.]/g, ''))), L = ['Time per question:'];
  if (!p[0] || !p[1]) { L.push('  Format: 60 | 90  (sawal | minute)'); return L.join('\n'); }
  const q = p[0], mins = p[1], sec = mins * 60 / q;
  L.push('  Sawal: ' + q + ' | waqt: ' + mins + ' minute');
  L.push('  Har sawal: ' + sec.toFixed(1) + ' second');
  L.push('  Aasan sawal: ' + Math.round(sec * 0.6) + 's | mushkil: ' + Math.round(sec * 1.8) + 's');
  L.push('  Aakhri 10% waqt check karne ke liye rakho: ' + (mins * 0.1).toFixed(0) + ' minute');
  L.push('');
  L.push('Yaad rakho: ye barabar baantne ka hisaab hai; mushkil sawal zyada lete hain.');
  return L.join('\n');
});

auto('score-improve', 'Score improvement', 'Purana | naya score lines do - kitna sudhra aur target se door.', v => {
  const p = String(v).split('|').map(s => Number(s.replace(/[^0-9.-]/g, ''))), L = ['Score improvement:'];
  if (isNaN(p[0]) || isNaN(p[1])) { L.push('  Format: 45 | 58 | 80  (purana | naya | target)'); return L.join('\n'); }
  const [a, b, target] = p;
  L.push('  ' + a + ' -> ' + b + ' (' + (b - a >= 0 ? '+' : '') + (b - a) + ' marks)');
  if (a) L.push('  Sudhaar: ' + ((b - a) / a * 100).toFixed(1) + '%');
  if (target) L.push('  Target ' + target + ': ' + Math.max(0, target - b) + ' marks baaki');
  L.push('  ' + (b > a ? 'Behtar hua - wahi tarika jaari rakho.' : b === a ? 'Barabar raha - tarika badlo.' : 'Kam hua - wajah likho aur agle test me theek karo.'));
  L.push('');
  L.push('Yaad rakho: ek test se trend nahi banta; 3 test dekh kar faisla karo.');
  return L.join('\n');
});

auto('revision-countdown', 'Revision countdown', 'Topic | din lines do - har topic ko kitne din milenge.', v => {
  const L = ['Revision countdown:'], rows = [];
  let days = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const d = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0]) return;
    if (d) days = Math.max(days, d);
    else rows.push({ t: p[0], w: 0 });
  });
  const topics = lines(v).map(l => l.split('|')[0].trim()).filter(Boolean);
  if (!topics.length) { L.push('  Format: Trigonometry | 10  (topic | kul din)'); return L.join('\n'); }
  if (!days) { L.push('  Ek line me kul din bhi do, jaise: Trigonometry | 10'); return L.join('\n'); }
  const per = days / topics.length;
  L.push('  Topic: ' + topics.length + ' | din: ' + days);
  topics.forEach((t, i) => L.push('  ' + (i + 1) + '. ' + t + ': ' + per.toFixed(1) + ' din'));
  L.push('');
  L.push('  Har topic ke liye ~' + Math.round(per * 60) + ' minute - ek baithak me ek topic.');
  L.push('Yaad rakho: aakhri 2 din sirf dohrane ke liye rakho.');
  return L.join('\n');
});

auto('question-coverage', 'Question coverage', 'Chapter | kitne sawal lines do - kis chapter par kaam baaki hai.', v => {
  const L = ['Question coverage:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ c: p[0], n });
  });
  if (!rows.length) { L.push('  Format: Trigonometry | 12'); return L.join('\n'); }
  const total = rows.reduce((a, r) => a + r.n, 0);
  rows.sort((a, b) => a.n - b.n);
  L.push('  Chapters: ' + rows.length + ' | total sawal: ' + total);
  rows.forEach(r => L.push('  - ' + r.c + ': ' + r.n + ' (' + Math.round(r.n / total * 100) + '%)' + (r.n < total / rows.length * 0.5 ? '  KAM - yahan sawal banao' : '')));
  L.push('');
  L.push('Yaad rakho: har chapter me barabar sawal hone chahiye, warna ek topic chhoot jayega.');
  return L.join('\n');
});

auto('difficulty-mix', 'Difficulty mix', 'Sawal | easy/medium/hard lines do - mix theek hai ya nahi.', v => {
  const L = ['Difficulty mix:'], map = { easy: 0, medium: 0, hard: 0 }, other = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim().toLowerCase());
    const k = (p[1] || '');
    if (map[k] !== undefined) map[k]++;
    else if (p[0]) other.push(p[0]);
  });
  const total = map.easy + map.medium + map.hard;
  if (!total) { L.push('  Format: Sawal 1 | easy'); return L.join('\n'); }
  L.push('  Total: ' + total);
  Object.entries(map).forEach(([k, n]) => L.push('  ' + k + ': ' + n + ' (' + Math.round(n / total * 100) + '%)'));
  const ok = map.easy / total >= 0.3 && map.easy / total <= 0.5 && map.hard / total <= 0.3;
  L.push('  ' + (ok ? 'Mix theek hai (30-50% aasan, 30% tak mushkil).' : 'Mix bigad gaya - aasan aur mushkil ka hissa theek karo.'));
  if (other.length) L.push('  Pehchaan nahi aaye: ' + other.slice(0, 6).join(', '));
  return L.join('\n');
});

auto('study-log', 'Study log summary', 'Subject | minute lines do - har subject ka waqt aur hissa.', v => {
  const L = ['Study log summary:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const m = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(m)) return;
    map[p[0]] = (map[p[0]] || 0) + m;
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: Maths | 45'); return L.join('\n'); }
  const total = keys.reduce((a, k) => a + map[k], 0);
  keys.sort((a, b) => map[b] - map[a]).forEach(k => L.push('  ' + k + ': ' + map[k] + ' minute (' + Math.round(map[k] / total * 100) + '%)'));
  L.push('');
  L.push('  Total: ' + total + ' minute (' + (total / 60).toFixed(1) + ' ghante)');
  L.push('  Sabse kam: ' + keys[keys.length - 1] + ' - agle hafte usko thoda zyada do.');
  return L.join('\n');
});

auto('flashcards', 'Flashcards', 'Sawal | jawab lines do - dohrane ke liye card format me.', v => {
  const L = ['Flashcards:'], cards = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    cards.push({ q: p[0], a: p[1] || '' });
  });
  if (!cards.length) { L.push('  Format: Sawal | Jawab'); return L.join('\n'); }
  L.push('  Cards: ' + cards.length);
  cards.forEach((c, i) => L.push('  [' + (i + 1) + '] ' + c.q + '  =>  ' + (c.a || '(jawab khaali)')));
  const empty = cards.filter(c => !c.a).length;
  if (empty) L.push('  ' + empty + ' card me jawab khaali hai - bharo.');
  L.push('');
  L.push('Yaad rakho: card par chhota jawab rakho, poora paragraph nahi.');
  return L.join('\n');
});

auto('answer-length', 'Answer length check', 'Sawal | jawab lines do - jawab bahut chhota ya bahut lamba hai to milega.', v => {
  const L = ['Answer length check:'], bad = [];
  let n = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    n++;
    const len = (p[1] || '').length;
    if (len < 15) bad.push('  - ' + p[0].slice(0, 35) + ': jawab ' + len + ' akshar - bahut chhota');
    else if (len > 400) bad.push('  - ' + p[0].slice(0, 35) + ': jawab ' + len + ' akshar - bahut lamba');
  });
  if (!n) { L.push('  Format: Sawal | Jawab'); return L.join('\n'); }
  L.push('  Answers: ' + n + ' | theek karna hai: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length) L.push('  Sab jawab theek lambai ke hain.');
  L.push('');
  L.push('Yaad rakho: 2-4 line ka jawab exam ke liye theek rehta hai.');
  return L.join('\n');
});
;

/* ==== auto36.js ==== */
/* Zama OS - batch 36: new unique rows #281-#290 (file lists) */
auto('upload-plan', 'Upload plan', 'Kitab | roz kitne lines do - kis din kaun si kitab, plan ban jayega.', v => {
  const L = ['Upload plan:'], items = [];
  let perDay = 5;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0]) return;
    if (p[0].toLowerCase() === 'roz' && n) { perDay = n; return; }
    items.push(p[0]);
  });
  if (!items.length) { L.push('  Kitab ki lines do, aur "roz | 5" bhi likh sakte ho.'); return L.join('\n'); }
  const days = Math.ceil(items.length / perDay);
  L.push('  Kitab: ' + items.length + ' | roz: ' + perDay + ' | din: ' + days);
  for (let d = 0; d < Math.min(days, 10); d++) {
    const batch = items.slice(d * perDay, (d + 1) * perDay);
    L.push('  Din ' + (d + 1) + ': ' + batch.join(', '));
  }
  if (days > 10) L.push('  ...aur ' + (days - 10) + ' din');
  L.push('');
  L.push('Yaad rakho: roz thoda karna behtar hai - ek din me sab karke thakna nahi.');
  return L.join('\n');
});

auto('reading-order', 'Reading order', 'Series ke naam aur jild number do (naam | jild) - padhne ki tarteeb aur chhoote number.', v => {
  const L = ['Reading order:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], v: n });
  });
  if (!rows.length) { L.push('  Format: Al-Kafi | 2'); return L.join('\n'); }
  rows.sort((a, b) => a.v - b.v);
  L.push('  Tarteeb:');
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ' (jild ' + r.v + ')'));
  const nums = rows.map(r => r.v), missing = [];
  for (let i = nums[0]; i <= nums[nums.length - 1]; i++) if (!nums.includes(i)) missing.push(i);
  if (missing.length) L.push('  Chhoote jild: ' + missing.join(', '));
  L.push('');
  L.push('Yaad rakho: jild number se tarteeb banti hai, naam se nahi.');
  return L.join('\n');
});

auto('filename-length', 'File name length', 'File ke naam do - bahut lambe naam milega (phone aur hosting ke liye).', v => {
  const L = ['File name length:'], bad = [], ok = [];
  lines(v).forEach(l => {
    const s = l.trim();
    if (!s) return;
    if (s.length > 80) bad.push('  - ' + s.length + ' akshar: ' + s.slice(0, 50) + '...');
    else ok.push(s);
  });
  L.push('  Theek: ' + ok.length + ' | bahut lambe: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  File ke naam likho, ek line me ek.');
  L.push('');
  L.push('Yaad rakho: 80 akshar se lamba naam WhatsApp par kat jata hai.');
  return L.join('\n');
});

auto('duplicate-filenames', 'Duplicate file names', 'File path lines do - alag folder me ek hi naam wali file milegi.', v => {
  const L = ['Duplicate file names:'], map = {};
  lines(v).forEach(l => {
    const p = l.trim();
    if (!p) return;
    const base = p.split('/').pop().toLowerCase();
    map[base] = (map[base] || []).concat(p);
  });
  const dup = Object.entries(map).filter(([, a]) => a.length > 1);
  L.push('  Files: ' + Object.keys(map).length + ' naam | duplicate: ' + dup.length);
  dup.slice(0, 10).forEach(([k, a]) => { L.push('  - ' + k); a.slice(0, 3).forEach(x => L.push('      ' + x.slice(0, 60))); });
  if (!dup.length) L.push('  Har file ka naam alag hai.');
  L.push('');
  L.push('Yaad rakho: alag folder me same naam upload par purani file overwrite ho sakti hai.');
  return L.join('\n');
});

auto('path-depth', 'Folder depth', 'File path lines do - kitni folder gehri hai, aur bahut gehri wali.', v => {
  const L = ['Folder depth:'], deep = [];
  let max = 0;
  lines(v).forEach(l => {
    const p = l.trim();
    if (!p) return;
    const d = (p.match(/\//g) || []).length;
    if (d > max) max = d;
    if (d >= 4) deep.push('  - ' + p.slice(0, 60) + ' (' + d + ' folder)');
  });
  L.push('  Sabse gehri: ' + max + ' folder');
  if (deep.length) { L.push('  Bahut gehri paths:'); deep.slice(0, 10).forEach(x => L.push(x)); }
  else L.push('  Sab path theek gehri hain.');
  L.push('');
  L.push('Yaad rakho: 3 folder se zyada gehri path yaad rakhna mushkil hota hai.');
  return L.join('\n');
});

auto('extension-sort', 'Sort by extension', 'File ke naam do - extension ke hisaab se group aur ginti.', v => {
  const L = ['Sort by extension:'], map = {};
  lines(v).forEach(l => {
    const s = l.trim();
    if (!s) return;
    const m = s.match(/\.([a-z0-9]+)$/i);
    const ext = m ? m[1].toLowerCase() : '(koi nahi)';
    map[ext] = (map[ext] || []).concat(s);
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  File ke naam likho, ek line me ek.'); return L.join('\n'); }
  keys.sort((a, b) => map[b].length - map[a].length).forEach(k => {
    L.push('  ' + k + ' (' + map[k].length + '): ' + map[k].slice(0, 4).join(', ') + (map[k].length > 4 ? ' ...' : ''));
  });
  L.push('');
  L.push('  Files: ' + keys.reduce((a, k) => a + map[k].length, 0) + ' | tarah: ' + keys.length);
  return L.join('\n');
});

auto('group-by-folder', 'Group by folder', 'File path lines do - har folder me kaun si file hai.', v => {
  const L = ['Group by folder:'], map = {};
  lines(v).forEach(l => {
    const p = l.trim();
    if (!p) return;
    const i = p.lastIndexOf('/');
    const folder = i >= 0 ? p.slice(0, i) : '(root)';
    map[folder] = (map[folder] || []).concat(p.slice(i + 1));
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  File path likho, jaise books/urdu/a.pdf'); return L.join('\n'); }
  keys.sort().forEach(k => L.push('  ' + k + ' (' + map[k].length + '): ' + map[k].slice(0, 5).join(', ') + (map[k].length > 5 ? ' ...' : '')));
  L.push('');
  L.push('  Folders: ' + keys.length + ' | files: ' + keys.reduce((a, k) => a + map[k].length, 0));
  return L.join('\n');
});

auto('size-by-type', 'Size by type', 'File | size KB lines do - har type ka total size aur hissa.', v => {
  const L = ['Size by type:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const kb = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(kb)) return;
    const m = p[0].match(/\.([a-z0-9]+)$/i);
    const ext = m ? m[1].toLowerCase() : '(koi nahi)';
    map[ext] = (map[ext] || 0) + kb;
  });
  const keys = Object.keys(map);
  if (!keys.length) { L.push('  Format: kitab.pdf | 4200'); return L.join('\n'); }
  const total = keys.reduce((a, k) => a + map[k], 0);
  keys.sort((a, b) => map[b] - map[a]).forEach(k => L.push('  ' + k + ': ' + Math.round(map[k]) + ' KB (' + Math.round(map[k] / total * 100) + '%)'));
  L.push('');
  L.push('  Total: ' + Math.round(total) + ' KB (' + (total / 1024).toFixed(1) + ' MB)');
  L.push('Yaad rakho: PDF sabse bhaari hota hai - usi par pehle kaam karo.');
  return L.join('\n');
});

auto('bulk-rename', 'Bulk rename preview', 'File ke naam do, phir "prefix: kitab" - naye naam ki jhalak.', v => {
  const t = String(v), L = ['Bulk rename preview:'];
  const pm = t.match(/prefix\s*:\s*(\S+)/i);
  const prefix = pm ? pm[1] : '';
  const files = lines(t).filter(l => !/^prefix\s*:/i.test(l)).map(x => x.trim()).filter(Boolean);
  if (!files.length) { L.push('  File ke naam do, aur "prefix: kitab" likho.'); return L.join('\n'); }
  L.push('  Prefix: "' + prefix + '" | files: ' + files.length);
  files.slice(0, 15).forEach((f, i) => {
    const m = f.match(/\.([a-z0-9]+)$/i), ext = m ? '.' + m[1] : '';
    const base = f.replace(/\.[a-z0-9]+$/i, '');
    L.push('  ' + f + '  ->  ' + prefix + '-' + String(i + 1).padStart(3, '0') + '-' + base.slice(0, 30) + ext);
  });
  if (files.length > 15) L.push('  ...aur ' + (files.length - 15));
  L.push('');
  L.push('Yaad rakho: ye sirf dikhata hai; asli naam badalna aapka kaam hai - pehle backup lo.');
  return L.join('\n');
});

auto('extension-mismatch', 'Extension mismatch', 'File | asli type lines do - naam aur asli type mel khate hain ya nahi.', v => {
  const L = ['Extension mismatch:'], bad = [], ok = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const ext = (p[0].match(/\.([a-z0-9]+)$/i) || [])[1];
    const real = (p[1] || '').toLowerCase().replace(/^\./, '');
    if (!ext) { bad.push('  - ' + p[0] + ': extension nahi hai'); return; }
    if (!real) { bad.push('  - ' + p[0] + ': asli type nahi likha'); return; }
    if (ext.toLowerCase() === real) ok.push(p[0]);
    else bad.push('  - ' + p[0] + ': naam ' + ext + ' par asli ' + real);
  });
  L.push('  Theek: ' + ok.length + ' | mel nahi: ' + bad.length);
  bad.slice(0, 12).forEach(b => L.push(b));
  if (!bad.length && !ok.length) L.push('  Format: kitab.pdf | pdf');
  L.push('');
  L.push('Yaad rakho: galat extension se file khulti nahi - upload se pehle theek karo.');
  return L.join('\n');
});
;

/* ==== auto37.js ==== */
/* Zama OS - batch 37: new unique rows #291-#300 (grocery + kitchen) */
auto('grocery-category', 'Grocery list by section', 'Saaman ki lines do - list market ke section ke hisab se, taaki bina bhaag-daud khareedo.', v => {
  const L = ['Grocery list:'], map = {};
  const sec = [
    { k: 'Sabzi', w: ['tamatar', 'pyaz', 'aloo', 'dhania', 'mirch', 'adrak', 'lehsun', 'gobhi', 'palak', 'bhindi', 'kheera', 'nimbu'] },
    { k: 'Daal-Chawal', w: ['daal', 'chawal', 'atta', 'maida', 'besan', 'suji', 'chana', 'rajma', 'poha'] },
    { k: 'Masala', w: ['namak', 'haldi', 'mirch powder', 'dhania powder', 'garam masala', 'jeera', 'tej patta', 'elaichi'] },
    { k: 'Tel-Ghee', w: ['tel', 'oil', 'ghee', 'butter', 'vanaspati'] },
    { k: 'Doodh', w: ['doodh', 'dahi', 'paneer', 'cream', 'chaach'] },
    { k: 'Saaf-safai', w: ['sabun', 'surf', 'phenol', 'brush', 'towel', 'shampoo', 'paste'] }
  ];
  let n = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    n++;
    const low = t.toLowerCase();
    let s = 'Baaki';
    for (const g of sec) if (g.w.some(w => low.includes(w))) { s = g.k; break; }
    (map[s] = map[s] || []).push(t);
  });
  if (!n) { L.push('  Ek line me ek saaman likho, jaise: tamatar 1 kg'); return L.join('\n'); }
  const order = sec.map(g => g.k).concat('Baaki');
  order.forEach(k => {
    if (!map[k]) return;
    L.push('  ' + k + ' (' + map[k].length + '):');
    map[k].forEach(x => L.push('    - ' + x));
  });
  L.push('');
  L.push('Total ' + n + ' saaman. Yaad rakho: list banake jao to bina zaroorat ka saaman kam aata hai.');
  return L.join('\n');
});

auto('recipe-scale', 'Recipe scale', 'Recipe kisi ke liye hai aur aapko kitne logon ko banana hai - saaman naye naap me.', v => {
  const L = ['Recipe scale:'], rows = [];
  let from = 4, to = 4;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const m = t.match(/^(\d+)\s*(?:se|se\s+|log\s*)?\s*\|?\s*(\d+)?/i);
    if (/^log\b/i.test(t) || /se\s*\d+/i.test(t)) {
      const p = t.replace(/[^0-9|]/g, ' ').trim().split(/\s+/).map(Number).filter(x => !isNaN(x));
      if (p.length >= 2) { from = p[0]; to = p[1]; }
      else if (p.length === 1) { to = p[0]; }
      return;
    }
    const parts = t.split('|').map(s => s.trim());
    if (parts.length >= 3) rows.push({ q: parts[0], u: parts[1], i: parts[2] });
    else if (parts.length === 2) rows.push({ q: parts[0], u: '', i: parts[1] });
    else if (m && !isNaN(Number(m[1])) && parts.length === 1 && /^[0-9]/.test(t) && /[a-z]/i.test(t)) {
      const q = t.match(/^([0-9.]+)\s*(.*)$/);
      rows.push({ q: q[1], u: '', i: q[2] });
    }
  });
  if (!rows.length) { L.push('  Pehli line: log 4 se 6 | phir: 2 | cup | chawal'); return L.join('\n'); }
  const f = Math.max(1, from || 4), k = (to || f) / f;
  L.push('  Pehle ' + f + ' logon ke liye tha, ab ' + (to || f) + ' logon ke liye (' + (Math.round(k * 100) / 100) + 'x)');
  rows.forEach(r => {
    const n = Number(r.q);
    const val = isNaN(n) ? r.q : String(Math.round(n * k * 100) / 100);
    L.push('  - ' + val + (r.u ? ' ' + r.u : '') + ' ' + r.i);
  });
  L.push('');
  L.push('Yaad rakho: masala thoda kam se shuru karo - namak baad me badha sakte ho, kam nahi kar sakte.');
  return L.join('\n');
});

auto('meal-budget', 'Meal budget', 'Saaman | price lines do - ek meal ka kharcha aur ek plate ka hisaab.', v => {
  const L = ['Meal budget:'], items = [];
  let plates = 4, total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    if (/^(plate|log|logon)/i.test(p[0])) { const n = Number(p[1].replace(/[^0-9]/g, '')); if (n) plates = n; return; }
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(price)) return;
    items.push({ n: p[0], p: price });
    total += price;
  });
  if (!items.length) { L.push('  Format: tel | 40  (aur "plate | 4" bhi likh sakte ho)'); return L.join('\n'); }
  L.push('  Saaman: ' + items.length + ' | kharcha: Rs ' + total);
  items.sort((a, b) => b.p - a.p).forEach(i => L.push('  - ' + i.n + ': Rs ' + i.p + ' (' + Math.round(i.p / total * 100) + '%)'));
  L.push('  Ek plate: Rs ' + Math.round(total / plates) + ' (' + plates + ' plate)');
  L.push('');
  L.push('Sabse bhaari: ' + items[0].n + ' (Rs ' + items[0].p + '). Wahi sabse pehle kam karne layak hai.');
  return L.join('\n');
});

auto('unit-price', 'Price per kg / litre', 'Saaman | price | weight lines do - kaun sasta hai, per kg/litre hisaab se.', v => {
  const L = ['Price per kg/litre:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    const q = p[2].toLowerCase();
    const num = Number(q.replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(price) || isNaN(num) || !num) return;
    let kg = num;
    if (/g\b|gram/.test(q) && !/kg/.test(q)) kg = num / 1000;
    if (/ml\b/.test(q)) kg = num / 1000;
    rows.push({ n: p[0], price, kg, per: price / kg, unit: /ml|litre|l\b/.test(q) ? 'litre' : 'kg' });
  });
  if (!rows.length) { L.push('  Format: chawal 5kg | 350 | 5kg'); return L.join('\n'); }
  rows.sort((a, b) => a.per - b.per);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': Rs ' + Math.round(r.per) + ' per ' + r.unit + ' (Rs ' + r.price + ' / ' + r.kg + ' ' + r.unit + ')'));
  if (rows.length > 1) {
    const gap = rows[rows.length - 1].per - rows[0].per;
    L.push('');
    L.push('Sabse sasta: ' + rows[0].n + '. Sabse mehnga: ' + rows[rows.length - 1].n + '. Fark Rs ' + Math.round(gap) + ' per ' + rows[0].unit + '.');
  }
  return L.join('\n');
});

auto('pantry-gap', 'Pantry gap', 'Recipe ka saaman | ghar me jo hai lines do - kya lana hai.', v => {
  const L = ['Pantry gap:'];
  let have = [];
  const need = [];
  let inHave = false;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    if (/^(ghar|pas|hai|available)/i.test(t) && !t.includes('|')) { inHave = true; return; }
    if (t.includes('|') && !inHave) { t.split('|').forEach(x => { if (x.trim()) need.push(x.trim()); }); return; }
    if (inHave) have.push(t.toLowerCase());
    else need.push(t.trim());
  });
  if (!need.length) { L.push('  Pehle recipe ka saaman likho, phir "ghar" line, phir jo ghar me hai.'); return L.join('\n'); }
  const missing = need.filter(n => !have.some(h => h.includes(n.toLowerCase()) || n.toLowerCase().includes(h)));
  L.push('  Chahiye: ' + need.length + ' | ghar me: ' + have.length + ' | lana hai: ' + missing.length);
  if (missing.length) { L.push('  Lana hai:'); missing.forEach(m => L.push('    - ' + m)); }
  else L.push('  Sab kuch ghar me hai - market jaane ki zaroorat nahi.');
  const extra = have.filter(h => !need.some(n => n.toLowerCase().includes(h) || h.includes(n.toLowerCase())));
  if (extra.length) L.push('  Ghar me extra: ' + extra.slice(0, 6).join(', '));
  return L.join('\n');
});

auto('cook-order', 'Cooking order', 'Dish | minute lines do - kaunsi dish kab chadhaani hai, sab saath taiyaar.', v => {
  const L = ['Cooking order:'], d = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const m = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(m) || !m) return;
    d.push({ n: p[0], m });
  });
  if (!d.length) { L.push('  Format: chawal | 25'); return L.join('\n'); }
  d.sort((a, b) => b.m - a.m);
  const longest = d[0].m;
  L.push('  Sabse lambi dish: ' + d[0].n + ' (' + longest + ' min)');
  d.forEach(x => L.push('  - ' + x.n + ' (' + x.m + ' min): ' + (longest - x.m) + ' min baad chadhao'));
  L.push('');
  L.push('Yaad rakho: jo sabse lambi hai wo pehle, aur jo jaldi banti hai wo aakhir me - tabhi sab garam milega.');
  return L.join('\n');
});

auto('serve-plan', 'Serve time plan', 'Khana kab serve karna hai aur har dish ka minute - kab shuru karo.', v => {
  const L = ['Serve time plan:'], d = [];
  let serve = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const tm = t.match(/^serve\s*\|?\s*([0-9]{1,2})[:.]([0-9]{2})/i);
    if (tm) { serve = tm[1].padStart(2, '0') + ':' + tm[2]; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const m = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(m) || !m) return;
    d.push({ n: p[0], m });
  });
  if (!d.length) { L.push('  Pehli line: serve | 20:30 | phir: chawal | 25'); return L.join('\n'); }
  if (!serve) { L.push('  "serve | 20:30" line bhi likho.'); return L.join('\n'); }
  const [sh, sm] = serve.split(':').map(Number);
  let base = sh * 60 + sm;
  d.sort((a, b) => b.m - a.m);
  d.forEach(x => {
    const start = base - x.m;
    const h = Math.floor(((start % 1440) + 1440) % 1440 / 60), mi = ((start % 60) + 60) % 60;
    L.push('  - ' + x.n + ' (' + x.m + ' min): ' + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + ' baje shuru');
  });
  L.push('');
  L.push('Serve: ' + serve + '. 5 min pehle table laga lo.');
  return L.join('\n');
});

auto('leftover-plan', 'Leftover plan', 'Kitna bana (plate) aur kitne log - kitna bachega, agle din ka plan.', v => {
  const L = ['Leftover plan:'], rows = [];
  let people = 4;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    if (/^(log|logon|people)/i.test(p[0])) { const n = Number(p[1].replace(/[^0-9]/g, '')); if (n) people = n; return; }
    const n = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], q: n });
  });
  if (!rows.length) { L.push('  Format: chawal | 6   (plate me) aur "log | 4"'); return L.join('\n'); }
  L.push('  Log: ' + people);
  rows.forEach(r => {
    const per = r.q / people, left = r.q - people;
    L.push('  - ' + r.n + ': ' + r.q + ' plate, ek aadmi ko ' + (Math.round(per * 100) / 100) + ' plate' + (left > 0 ? ', bachega ' + left + ' plate' : ', thoda kam hai'));
  });
  const tot = rows.reduce((a, b) => a + b.q, 0), totLeft = tot - people * rows.length;
  L.push('');
  L.push(totLeft > 0 ? 'Total bachega lagbhag ' + totLeft + ' plate - agle din ka ek meal ban jayega. Fridge me rakho, 2 din me kha lo.' : 'Sab kharch ho jayega - kuch bachane ke liye pehle nikaal lo.');
  return L.join('\n');
});

auto('weekly-menu', 'Weekly menu', 'Dish ki lines aur din - hafte ka menu bina repeat.', v => {
  const L = ['Weekly menu:'], d = [];
  let days = 7;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const dm = t.match(/^din\s*\|?\s*(\d+)/i);
    if (dm) { days = Number(dm[1]) || 7; return; }
    d.push(t);
  });
  if (!d.length) { L.push('  Ek line me ek dish. "din | 7" se din badal sakte ho.'); return L.join('\n'); }
  const names = ['Somvar', 'Mangalvar', 'Budhvar', 'Guruvar', 'Shukravar', 'Shanivar', 'Ravivar'];
  L.push('  Dish: ' + d.length + ' | din: ' + days);
  for (let i = 0; i < days; i++) L.push('  ' + names[i % 7] + ': ' + d[i % d.length] + (i >= d.length ? ' (repeat)' : ''));
  if (d.length < days) L.push('  ' + (days - d.length) + ' din repeat honge - 2-3 dish aur likho to poora hafta naya rahega.');
  return L.join('\n');
});

auto('pack-count', 'Pack count', 'Ek aadmi ka naap, log, aur pack size - kitne pack lene hain.', v => {
  const L = ['Pack count:'], rows = [];
  let people = 4;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    if (/^(log|logon|people)/i.test(p[0])) { const n = Number(p[1].replace(/[^0-9]/g, '')); if (n) people = n; return; }
    const per = Number(p[1].replace(/[^0-9.]/g, ''));
    const pack = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(per)) return;
    rows.push({ n: p[0], per, pack: isNaN(pack) ? 0 : pack, u: (p[3] || '') });
  });
  if (!rows.length) { L.push('  Format: chawal | 150 | 5000 | g  (ek aadmi ka naap, pack size)'); return L.join('\n'); }
  L.push('  Log: ' + people);
  rows.forEach(r => {
    const need = r.per * people;
    if (r.pack) {
      const packs = Math.ceil(need / r.pack);
      L.push('  - ' + r.n + ': chahiye ' + need + r.u + ' | ' + packs + ' pack (' + (packs * r.pack) + r.u + ')');
    } else L.push('  - ' + r.n + ': chahiye ' + need + r.u + ' (pack size nahi diya)');
  });
  L.push('');
  L.push('Yaad rakho: pack size se thoda zyada lena padta hai - kam padne se behtar hai.');
  return L.join('\n');
});
;

/* ==== auto38.js ==== */
/* Zama OS - batch 38: new unique rows #301-#310 (phone data, battery, storage) */
auto('data-plan', 'Data plan', 'Kitna data bacha hai aur kitne din - roz kitna chala sakte ho.', v => {
  const L = ['Data plan:'], rows = [];
  let left = 0, days = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const gb = t.match(/^(bacha|left|data)\s*\|?\s*([0-9.]+)\s*(gb|mb)?/i);
    if (gb) { left = Number(gb[2]) * (/mb/i.test(gb[3] || '') ? 1 / 1024 : 1); return; }
    const dy = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (dy) { days = Number(dy[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (p[0] && !isNaN(n)) rows.push({ n: p[0], m: n });
  });
  if (!left || !days) { L.push('  "bacha | 2.5 gb" aur "din | 12" lines do. App bhi likh sakte ho: youtube | 400'); return L.join('\n'); }
  const perDay = left / days;
  L.push('  Bacha: ' + (Math.round(left * 100) / 100) + ' GB | din: ' + days);
  L.push('  Roz: ' + (Math.round(perDay * 1024)) + ' MB');
  if (rows.length) {
    const tot = rows.reduce((a, b) => a + b.m, 0);
    L.push('  Aapke app (roz MB):');
    rows.sort((a, b) => b.m - a.m).forEach(r => L.push('    - ' + r.n + ': ' + r.m + ' MB'));
    L.push('  Total: ' + tot + ' MB/din');
    if (tot > perDay * 1024) L.push('  ' + (Math.round((tot - perDay * 1024) * 10) / 10) + ' MB zyada chal raha hai - ' + rows[0].n + ' par lagaam lagao.');
    else L.push('  ' + (Math.round(perDay * 1024 - tot)) + ' MB bach raha hai roz.');
  }
  L.push('');
  L.push('Yaad rakho: video sabse zyada data khaata hai. YouTube par 480p rakho to aadha bach jayega.');
  return L.join('\n');
});

auto('battery-hours', 'Battery hours', 'Battery % aur ghante me kitna % girta hai - kitni der chalega.', v => {
  const L = ['Battery hours:'], rows = [];
  let pct = 0, drain = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const b = t.match(/^(battery|charge|bacha)\s*\|?\s*(\d+)\s*%?/i);
    if (b) { pct = Number(b[2]); return; }
    const d = t.match(/^(drain|girta|kharch)\s*\|?\s*([0-9.]+)/i);
    if (d) { drain = Number(d[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (p[0] && !isNaN(n) && n) rows.push({ n: p[0], d: n });
  });
  if (!pct || !drain) { L.push('  "battery | 40" aur "drain | 8" (ghante me 8%) do.'); return L.join('\n'); }
  const hours = pct / drain;
  L.push('  Battery: ' + pct + '% | gir rahi: ' + drain + '% per ghanta');
  L.push('  Chalega lagbhag: ' + (Math.round(hours * 10) / 10) + ' ghante');
  const usable = Math.max(0, pct - 15);
  L.push('  15% tak: ' + (Math.round(usable / drain * 10) / 10) + ' ghante');
  if (rows.length) {
    L.push('  Sabse zyada khaane wale app:');
    rows.sort((a, b) => b.d - a.d).slice(0, 4).forEach(r => L.push('    - ' + r.n + ': ' + r.d + '% per ghanta'));
    const rest = drain - rows[0].d;
    if (rest >= 1) L.push('  ' + rows[0].n + ' band karo to ' + (Math.round(pct / rest * 10) / 10) + ' ghante tak chalega (' + (Math.round((pct / rest - hours) * 10) / 10) + ' ghante zyada).');
    else L.push('  ' + rows[0].n + ' hi sabse bada kharch hai - usko band karo to battery kaafi der chalegi.');
  }
  L.push('');
  L.push('Bachane ke liye: brightness kam, location band, aur background app band.');
  return L.join('\n');
});

auto('storage-free', 'Storage cleanup', 'Folder | MB lines do - kya delete karo, kitni jagah bachegi.', v => {
  const L = ['Storage cleanup:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], m: n });
    total += n;
  });
  if (!rows.length) { L.push('  Format: WhatsApp media | 3200'); return L.join('\n'); }
  rows.sort((a, b) => b.m - a.m);
  L.push('  Total: ' + (Math.round(total / 1024 * 10) / 10) + ' GB (' + rows.length + ' jagah)');
  L.push('  Pehle yahan se hatao:');
  let freed = 0;
  rows.slice(0, 3).forEach(r => { freed += r.m; L.push('    - ' + r.n + ': ' + r.m + ' MB (' + Math.round(r.m / total * 100) + '%)'); });
  L.push('  Top 3 se: ' + (Math.round(freed / 1024 * 10) / 10) + ' GB free');
  L.push('');
  L.push('Yaad rakho: delete se pehle dekh lo ki koi zaroori cheez nahi hai. WhatsApp media me purani videos sabse bhaari hoti hain.');
  return L.join('\n');
});

auto('photo-fit', 'Photos that fit', 'Ek photo ka MB aur bachi jagah - aur kitni photo aa sakti hai.', v => {
  const L = ['Photos that fit:'];
  let avg = 0, free = 0, freeUnit = 'MB';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(photo|tasveer|avg)\s*\|?\s*([0-9.]+)\s*(mb)?/i);
    if (a) { avg = Number(a[2]); return; }
    const f = t.match(/^(free|bachi|jagah)\s*\|?\s*([0-9.]+)\s*(gb|mb)?/i);
    if (f) { free = Number(f[2]); freeUnit = /gb/i.test(f[3] || '') ? 'GB' : 'MB'; return; }
  });
  if (!avg || !free) { L.push('  "photo | 3" (MB) aur "free | 2 gb" do.'); return L.join('\n'); }
  const freeMB = freeUnit === 'GB' ? free * 1024 : free;
  const n = Math.floor(freeMB / avg);
  L.push('  Ek photo: ' + avg + ' MB | bachi jagah: ' + free + ' ' + freeUnit);
  L.push('  Aa sakti hain: ' + n + ' photo');
  L.push('  Ek mahine me roz 5 photo: ' + Math.floor(n / 150) + ' mahine');
  L.push('');
  L.push('Yaad rakho: photo ka size kam karne ke liye camera me quality "medium" rakho - aadhi jagah bach jati hai.');
  return L.join('\n');
});

auto('download-time', 'Download time', 'File ka MB aur speed Mbps - kitna time lagega.', v => {
  const L = ['Download time:'], rows = [];
  let speed = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const s = t.match(/^(speed|net|mbps)\s*\|?\s*([0-9.]+)/i);
    if (s) { speed = Number(s[2]); return; }
    const p = t.split('|').map(x => x.trim());
    const mb = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const unit = /gb/i.test(p[1] || '') ? 1024 : 1;
    if (p[0] && !isNaN(mb)) rows.push({ n: p[0], mb: mb * unit });
  });
  if (!rows.length || !speed) { L.push('  "speed | 4" (Mbps) aur phir: video | 700 (MB)'); return L.join('\n'); }
  const mbps = speed / 8;
  L.push('  Speed: ' + speed + ' Mbps (asli ' + (Math.round(mbps * 100) / 100) + ' MB/s)');
  rows.forEach(r => {
    const sec = r.mb / mbps;
    const txt = sec < 60 ? Math.round(sec) + ' second' : sec < 3600 ? Math.round(sec / 60) + ' minute' : (Math.round(sec / 360) / 10) + ' ghanta';
    L.push('  - ' + r.n + ' (' + Math.round(r.mb) + ' MB): ' + txt);
  });
  L.push('');
  L.push('Yaad rakho: 4G par asli speed aadhi milti hai. Raat me download karo to signal behtar milta hai.');
  return L.join('\n');
});

auto('screen-split', 'Screen time split', 'App | minute lines do - din ka kitna hissa kahan gaya.', v => {
  const L = ['Screen time split:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], m: n });
    total += n;
  });
  if (!rows.length) { L.push('  Format: YouTube | 120   (minute me)'); return L.join('\n'); }
  rows.sort((a, b) => b.m - a.m);
  const day = 24 * 60;
  L.push('  Total: ' + Math.floor(total / 60) + ' ghanta ' + (total % 60) + ' minute (' + (Math.round(total / day * 1000) / 10) + '% din)');
  rows.forEach(r => {
    const bar = '#'.repeat(Math.max(1, Math.round(r.m / total * 20)));
    L.push('  ' + r.n + ': ' + r.m + ' min ' + bar);
  });
  L.push('');
  L.push('Sabse zyada: ' + rows[0].n + '. Roz 20 minute kam karo to mahine me ' + Math.round(rows[0].m * 30 / 60) + ' ghante bach jayenge.');
  return L.join('\n');
});

auto('recharge-compare', 'Recharge compare', 'Plan | price | din | GB lines do - per din aur per GB kaun sasta.', v => {
  const L = ['Recharge compare:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 4) return;
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    const days = Number(p[2].replace(/[^0-9.]/g, ''));
    const gb = Number(p[3].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(price) || !days) return;
    rows.push({ n: p[0], price, days, gb, perDay: price / days, perGB: gb ? price / gb : 0 });
  });
  if (!rows.length) { L.push('  Format: Plan 299 | 299 | 28 | 1.5'); return L.join('\n'); }
  rows.forEach(r => L.push('  ' + r.n + ': Rs ' + r.price + ' | ' + r.days + ' din | Rs ' + (Math.round(r.perDay * 100) / 100) + '/din' + (r.perGB ? ' | Rs ' + Math.round(r.perGB) + '/GB' : '')));
  rows.sort((a, b) => a.perDay - b.perDay);
  L.push('');
  L.push('Roz ke hisaab se sabse sasta: ' + rows[0].n + ' (Rs ' + (Math.round(rows[0].perDay * 100) / 100) + ' per din).');
  const byGB = rows.filter(r => r.gb).sort((a, b) => a.perGB - b.perGB);
  if (byGB.length) L.push('Data ke hisaab se sabse sasta: ' + byGB[0].n + ' (Rs ' + Math.round(byGB[0].perGB) + ' per GB).');
  L.push('Yaad rakho: sasta plan tabhi lo jab poora mahina chalana ho - beech me band ho gaya to paisa doob jata hai.');
  return L.join('\n');
});

auto('update-check', 'Update space check', 'Update ka MB aur free MB - ho payega ya kitna khaali karna hai.', v => {
  const L = ['Update space check:'], rows = [];
  let need = 0, free = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const n = t.match(/^(update|need|chahiye)\s*\|?\s*([0-9.]+)\s*(mb|gb)?/i);
    if (n) { need = Number(n[2]) * (/gb/i.test(n[3] || '') ? 1024 : 1); return; }
    const f = t.match(/^(free|bacha|jagah)\s*\|?\s*([0-9.]+)\s*(mb|gb)?/i);
    if (f) { free = Number(f[2]) * (/gb/i.test(f[3] || '') ? 1024 : 1); return; }
    const p = t.split('|').map(x => x.trim());
    const m = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (p[0] && !isNaN(m)) rows.push({ n: p[0], m });
  });
  if (!need || !free) { L.push('  "update | 800" (MB) aur "free | 500" (MB) do.'); return L.join('\n'); }
  const want = need * 1.5;
  L.push('  Update: ' + Math.round(need) + ' MB | free: ' + Math.round(free) + ' MB');
  L.push('  Update ko chahiye lagbhag: ' + Math.round(want) + ' MB (install ke liye extra)');
  if (free >= want) L.push('  Ho jayega. Update kar sakte ho.');
  else {
    L.push('  ' + Math.round(want - free) + ' MB aur khaali karna hoga.');
    if (rows.length) {
      rows.sort((a, b) => b.m - a.m);
      let got = 0, use = [];
      for (const r of rows) { if (got >= want - free) break; got += r.m; use.push(r.n + ' (' + r.m + ' MB)'); }
      L.push('  Inhe hatao: ' + use.join(', '));
      L.push('  Milega: ' + got + ' MB');
    }
  }
  L.push('');
  L.push('Yaad rakho: update ke waqt phone charge par rakho aur Wi-Fi use karo.');
  return L.join('\n');
});

auto('hotspot-cost', 'Hotspot data cost', 'Ghante me data aur kitne ghante - total aur limit ke andar hai ya nahi.', v => {
  const L = ['Hotspot data cost:'];
  let perHour = 0, hours = 0, limit = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(per\s*ghanta|per\s*hour|rate)\s*\|?\s*([0-9.]+)/i);
    if (p) { perHour = Number(p[2]); return; }
    const h = t.match(/^(ghante|hours|use)\s*\|?\s*([0-9.]+)/i);
    if (h) { hours = Number(h[2]); return; }
    const li = t.match(/^(limit|plan)\s*\|?\s*([0-9.]+)\s*(gb)?/i);
    if (li) { limit = Number(li[2]) * (/gb/i.test(li[3] || '') ? 1024 : 1); return; }
  });
  if (!perHour || !hours) { L.push('  "per ghanta | 300" (MB) aur "ghante | 4" do. "limit | 1.5 gb" bhi likh sakte ho.'); return L.join('\n'); }
  const used = perHour * hours;
  L.push('  ' + perHour + ' MB per ghanta x ' + hours + ' ghante = ' + (used >= 1024 ? (Math.round(used / 102.4) / 10) + ' GB' : Math.round(used) + ' MB'));
  if (limit) {
    L.push('  Limit: ' + (Math.round(limit / 102.4) / 10) + ' GB');
    if (used > limit) L.push('  Limit se ' + Math.round(used - limit) + ' MB zyada - plan kat jayega.');
    else L.push('  Bacha: ' + Math.round(limit - used) + ' MB (' + Math.floor((limit - used) / perHour) + ' ghante aur)');
  }
  L.push('');
  L.push('Yaad rakho: hotspot par video mat chalao - ek ghante me GB nikal jata hai. Sirf kaam ke liye on karo.');
  return L.join('\n');
});

auto('offline-plan', 'Offline video size', 'Video ka minute aur quality - download me kitna data lagega.', v => {
  const L = ['Offline video size:'];
  const rate = { '144p': 3, '240p': 5, '360p': 9, '480p': 15, '720p': 30, '1080p': 60 };
  let mins = 0;
  const q = [];
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const m = t.match(/^(video|minute|min)\s*\|?\s*([0-9.]+)/i);
    if (m) { mins = Number(m[2]); return; }
    const qq = t.match(/(144p|240p|360p|480p|720p|1080p)/i);
    if (qq) { q.push(qq[1].toLowerCase()); return; }
    const n = Number(t.replace(/[^0-9.]/g, ''));
    if (!isNaN(n) && n) mins = n;
  });
  if (!mins) { L.push('  "video | 45" (minute) do, aur quality: 360p 480p 720p'); return L.join('\n'); }
  const list = q.length ? q : ['360p', '480p', '720p'];
  L.push('  Video: ' + mins + ' minute');
  list.forEach(k => {
    if (!rate[k]) return;
    const mb = rate[k] * mins;
    L.push('  - ' + k + ': ' + (mb >= 1024 ? (Math.round(mb / 102.4) / 10) + ' GB' : Math.round(mb) + ' MB'));
  });
  L.push('');
  L.push('Yaad rakho: 360p par lecture saaf padha ja sakta hai - aadha data bach jata hai.');
  return L.join('\n');
});
;

/* ==== auto39.js ==== */
/* Zama OS - batch 39: new unique rows #311-#320 (paisa ka hisaab) */
auto('budget-split', 'Budget split', 'Kamai aur kharch ki lines - kis cheez par kitna ja raha hai, kahan zyada.', v => {
  const L = ['Budget split:'], rows = [];
  let income = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    if (/^(kamai|income|tankha|salary|jebkharch)/i.test(p[0])) { income = n; return; }
    rows.push({ n: p[0], m: n });
  });
  if (!rows.length) { L.push('  Pehli line: kamai | 8000 | phir: khana | 3000'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.m, 0);
  const base = income || tot;
  rows.sort((a, b) => b.m - a.m);
  L.push('  ' + (income ? 'Kamai: Rs ' + income + ' | ' : '') + 'Kharch: Rs ' + tot);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.m + ' (' + Math.round(r.m / base * 100) + '%)'));
  if (income) {
    const left = income - tot;
    L.push('');
    L.push(left >= 0 ? 'Bachta hai: Rs ' + left + ' (' + Math.round(left / income * 100) + '%)' : 'Kharch ' + Math.abs(left) + ' Rs zyada hai kamai se.');
  }
  L.push('Sabse bada kharch: ' + rows[0].n + ' (Rs ' + rows[0].m + '). Yahan se kami karo to sabse jyada fark padega.');
  return L.join('\n');
});

auto('savings-goal', 'Savings goal', 'Kitna chahiye, kitna jama hai, roz/mahine kitna bachata hai - kab poora hoga.', v => {
  const L = ['Savings goal:'];
  let target = 0, saved = 0, perMonth = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(target|chahiye|goal)\s*\|?\s*([0-9.]+)/i);
    if (a) { target = Number(a[2]); return; }
    const b = t.match(/^(jama|saved|hai)\s*\|?\s*([0-9.]+)/i);
    if (b) { saved = Number(b[2]); return; }
    const c = t.match(/^(mahine|month|roz)\s*\|?\s*([0-9.]+)/i);
    if (c) { perMonth = Number(c[2]) * (/roz/i.test(c[1]) ? 30 : 1); return; }
  });
  if (!target || !perMonth) { L.push('  "target | 5000", "jama | 1200", "mahine | 500" lines do.'); return L.join('\n'); }
  const left = Math.max(0, target - saved);
  L.push('  Target: Rs ' + target + ' | jama: Rs ' + saved + ' | bacha: Rs ' + left);
  L.push('  Har mahine: Rs ' + Math.round(perMonth));
  if (!left) { L.push('  Poora ho gaya. Ab agli cheez ke liye bachao.'); return L.join('\n'); }
  const months = Math.ceil(left / perMonth);
  L.push('  Lagega: ' + months + ' mahine (lagbhag ' + (Math.round(months / 12 * 10) / 10) + ' saal)');
  L.push('  Roz: Rs ' + Math.round(perMonth / 30) + ' bachana hoga');
  if (months > 12) L.push('  ' + months + ' mahine lamba hai - mahine ka amount badhao ya target chhota karo.');
  L.push('');
  L.push('Yaad rakho: jo paisa bachaya wo alag jagah rakho, warna kharch ho jata hai.');
  return L.join('\n');
});

auto('udhaar-ledger', 'Udhaar ledger', 'Naam | amount lines - kisko dena hai, kisse lena hai, net kya hai.', v => {
  const L = ['Udhaar ledger:'], map = {};
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    let n = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    if (/^-/.test(p[1]) || /(diya|di|de diya|pay kiya)/i.test(p[1])) n = -n;
    map[p[0]] = (map[p[0]] || 0) + n;
  });
  const names = Object.keys(map);
  if (!names.length) { L.push('  Format: Ali | 500  (usne diya) aur Raza | -300 (maine diya)'); return L.join('\n'); }
  let net = 0;
  L.push('  Lene hain (unse):');
  let any = false;
  names.forEach(k => { if (map[k] > 0) { L.push('    - ' + k + ': Rs ' + map[k]); net += map[k]; any = true; } });
  if (!any) L.push('    - koi nahi');
  L.push('  Dene hain (unko):');
  any = false;
  names.forEach(k => { if (map[k] < 0) { L.push('    - ' + k + ': Rs ' + Math.abs(map[k])); net += map[k]; any = true; } });
  if (!any) L.push('    - koi nahi');
  L.push('');
  L.push(net === 0 ? 'Hisaab barabar hai.' : net > 0 ? 'Net: Rs ' + net + ' aapko milne hain.' : 'Net: Rs ' + Math.abs(net) + ' aapko dene hain.');
  L.push('Yaad rakho: har udhaar likh lo - yaad rakhne par bharosa kam hota hai, likhne par hisaab saaf rehta hai.');
  return L.join('\n');
});

auto('subscription-total', 'Subscription total', 'Service | price | mahine lines - saal ka total aur sabse bhaari.', v => {
  const L = ['Subscription total:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    const per = Number((p[2] || '1').replace(/[^0-9.]/g, '')) || 1;
    const yearly = /saal|year/i.test(p[2] || '') ? price : price * (12 / per);
    if (!p[0] || isNaN(price)) return;
    rows.push({ n: p[0], price, per, yearly });
  });
  if (!rows.length) { L.push('  Format: Netflix | 199 | 1   (mahine me)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.yearly, 0);
  rows.sort((a, b) => b.yearly - a.yearly);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.price + ' per ' + r.per + ' mahina = Rs ' + Math.round(r.yearly) + '/saal'));
  L.push('');
  L.push('Saal ka total: Rs ' + Math.round(tot) + ' (mahine ka ' + Math.round(tot / 12) + ')');
  L.push('Sabse bhaari: ' + rows[0].n + ' - band karo to saal ke Rs ' + Math.round(rows[0].yearly) + ' bach jayenge.');
  L.push('Yaad rakho: chhoti chhoti fees milkar badi ban jati hain. Jo mahine me ek baar bhi na chala, wo band kar do.');
  return L.join('\n');
});

auto('daily-limit', 'Daily spending limit', 'Mahine ka paisa, kitne din bache, kitna kharch ho gaya - roz kitna chala sakte ho.', v => {
  const L = ['Daily spending limit:'];
  let total = 0, daysLeft = 0, spent = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(kul|total|mahine|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { total = Number(a[2]); return; }
    const b = t.match(/^(din|days)\s*\|?\s*([0-9.]+)/i);
    if (b) { daysLeft = Number(b[2]); return; }
    const c = t.match(/^(kharch|spent|gaya)\s*\|?\s*([0-9.]+)/i);
    if (c) { spent = Number(c[2]); return; }
  });
  if (!total || !daysLeft) { L.push('  "total | 3000", "din | 12", "kharch | 1800" lines do.'); return L.join('\n'); }
  const left = total - spent;
  L.push('  Paisa: Rs ' + total + ' | kharch: Rs ' + spent + ' | bacha: Rs ' + left);
  L.push('  Din bache: ' + daysLeft);
  if (left <= 0) { L.push('  Paisa khatam. ' + daysLeft + ' din nikalna hai bina kharch ke - ghar ka khana, paani, aur paidal.'); return L.join('\n'); }
  const perDay = left / daysLeft;
  L.push('  Roz chala sakte ho: Rs ' + Math.floor(perDay));
  L.push('  Ek hafte me: Rs ' + Math.floor(perDay * 7));
  if (perDay < 50) L.push('  Bahut kam hai - sirf zaroori cheez par kharch karo.');
  L.push('');
  L.push('Yaad rakho: roz ka hisaab rakho to mahine ke aakhir me paisa nahi phasta.');
  return L.join('\n');
});

auto('bill-split-uneven', 'Bill split by share', 'Bill aur log with share (adult 2, bachcha 1) - kis ko kitna dena hai.', v => {
  const L = ['Bill split by share:'], rows = [];
  let bill = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const b = t.match(/^(bill|total|kharch)\s*\|?\s*([0-9.]+)/i);
    if (b) { bill = Number(b[2]); return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const share = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(share) || !share) return;
    rows.push({ n: p[0], s: share });
  });
  if (!bill || !rows.length) { L.push('  "bill | 1200" aur phir: Ali | 2   (share)'); return L.join('\n'); }
  const totShare = rows.reduce((a, b) => a + b.s, 0);
  const per = bill / totShare;
  L.push('  Bill: Rs ' + bill + ' | share total: ' + totShare);
  L.push('  Ek share: Rs ' + (Math.round(per * 100) / 100));
  rows.forEach(r => L.push('  - ' + r.n + ' (' + r.s + ' share): Rs ' + Math.round(r.s * per)));
  L.push('');
  L.push('Yaad rakho: bachche ka share aadha rakho to hisaab sabko theek lagta hai - baad me shikayat nahi hoti.');
  return L.join('\n');
});

auto('cash-vs-online', 'Cash vs online', 'Cash par discount aur online par extra fee - kaun sasta padta hai.', v => {
  const L = ['Cash vs online:'];
  let price = 0, disc = 0, fee = 0, cashback = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(price|daam|rate)\s*\|?\s*([0-9.]+)/i);
    if (a) { price = Number(a[2]); return; }
    const b = t.match(/^(discount|cash\s*discount|chhoot)\s*\|?\s*([0-9.]+)/i);
    if (b) { disc = Number(b[2]); return; }
    const c = t.match(/^(fee|extra|charge)\s*\|?\s*([0-9.]+)/i);
    if (c) { fee = Number(c[2]); return; }
    const d = t.match(/^(cashback|wapas)\s*\|?\s*([0-9.]+)/i);
    if (d) { cashback = Number(d[2]); return; }
  });
  if (!price) { L.push('  "price | 1000", "discount | 5" (%), "fee | 2" (%), "cashback | 30" (Rs)'); return L.join('\n'); }
  const cash = price - price * disc / 100;
  const online = price + price * fee / 100 - cashback;
  L.push('  Daam: Rs ' + price);
  L.push('  Cash: Rs ' + Math.round(cash) + (disc ? ' (' + disc + '% discount)' : ''));
  L.push('  Online: Rs ' + Math.round(online) + (fee ? ' (+' + fee + '% fee)' : '') + (cashback ? ' (-Rs ' + cashback + ' cashback)' : ''));
  const gap = Math.abs(cash - online);
  L.push('');
  L.push(gap < 1 ? 'Dono barabar hain.' : (cash < online ? 'Cash sasta hai' : 'Online sasta hai') + ' - Rs ' + Math.round(gap) + ' ka fark.');
  L.push('Yaad rakho: cashback mahine baad milta hai, discount turant - turant bacha paisa behtar hai.');
  return L.join('\n');
});

auto('refund-check', 'Refund check', 'Kitna diya, kitna wapas mila, kab tak - kitna baaki hai.', v => {
  const L = ['Refund check:'], rows = [];
  let pending = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const paid = Number(p[1].replace(/[^0-9.]/g, ''));
    const got = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(paid)) return;
    const left = paid - (isNaN(got) ? 0 : got);
    rows.push({ n: p[0], paid, got: isNaN(got) ? 0 : got, left });
    if (left > 0) pending += left;
  });
  if (!rows.length) { L.push('  Format: order 12 | 500 | 0   (diya | wapas mila)'); return L.join('\n'); }
  rows.forEach(r => L.push('  - ' + r.n + ': diya Rs ' + r.paid + ', mila Rs ' + r.got + (r.left > 0 ? ', baaki Rs ' + r.left : ' - poora mil gaya')));
  L.push('');
  L.push(pending > 0 ? 'Total baaki: Rs ' + pending + '. 7 din se zyada ho gaya to likhkar shikayat bhejo.' : 'Sab refund mil gaya.');
  L.push('Yaad rakho: refund ka message aur order number sambhal ke rakho - bina uske shikayat nahi banti.');
  return L.join('\n');
});

auto('wage-days', 'Wage by days', 'Roz ka paisa aur kitne din kaam - total, hafte ka, mahine ka.', v => {
  const L = ['Wage by days:'];
  let rate = 0, days = 0, extra = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(roz|rate|din\s*ka|wage)\s*\|?\s*([0-9.]+)/i);
    if (a) { rate = Number(a[2]); return; }
    const b = t.match(/^(din|days)\s*\|?\s*([0-9.]+)/i);
    if (b) { days = Number(b[2]); return; }
    const c = t.match(/^(extra|upar|bonus)\s*\|?\s*([0-9.]+)/i);
    if (c) { extra = Number(c[2]); return; }
  });
  if (!rate || !days) { L.push('  "roz | 400" aur "din | 22" lines do.'); return L.join('\n'); }
  const tot = rate * days + extra;
  L.push('  Roz: Rs ' + rate + ' x ' + days + ' din' + (extra ? ' + Rs ' + extra + ' extra' : ''));
  L.push('  Total: Rs ' + tot);
  L.push('  Hafte ka (6 din): Rs ' + rate * 6);
  L.push('  Mahine ka (26 din): Rs ' + rate * 26);
  L.push('');
  L.push('Din ke hisaab se ' + Math.round(tot / days) + ' Rs roz. Yaad rakho: bina kaam ke din bhi likho - pata chalta hai mahina kitna chhota hai.');
  return L.join('\n');
});

auto('goal-priority', 'Goal priority', 'Cheez | cost | zaroorat (1-5) lines - kis cheez ke liye pehle bachao.', v => {
  const L = ['Goal priority:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const cost = Number(p[1].replace(/[^0-9.]/g, ''));
    const imp = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost) || !cost) return;
    rows.push({ n: p[0], cost, imp: isNaN(imp) ? 3 : Math.min(5, Math.max(1, imp)) });
  });
  if (!rows.length) { L.push('  Format: naya phone | 12000 | 4'); return L.join('\n'); }
  rows.forEach(r => r.score = r.imp / r.cost * 1000);
  rows.sort((a, b) => b.score - a.score);
  L.push('  Tarteeb (zaroorat pehle, phir sasta):');
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': Rs ' + r.cost + ' | zaroorat ' + r.imp + '/5'));
  const tot = rows.reduce((a, b) => a + b.cost, 0);
  L.push('');
  L.push('Sab milakar: Rs ' + tot + '. Pehle ' + rows[0].n + ' ke liye bachao - ek waqt me ek cheez.');
  return L.join('\n');
});
;

/* ==== auto40.js ==== */
/* Zama OS - batch 40: new unique rows #321-#330 (library lending) */
auto('issue-log', 'Issue log', 'Kitab | member | kitne din pehle di - kab lautni hai, late hai ya nahi.', v => {
  const L = ['Issue log:'], rows = [];
  let limit = 14;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const lim = t.match(/^(limit|din\s*ki|chhutti)\s*\|?\s*(\d+)/i);
    if (lim) { limit = Number(lim[2]) || 14; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const days = Number(p[2].replace(/[^0-9]/g, ''));
    if (!p[0] || !p[1] || isNaN(days)) return;
    rows.push({ b: p[0], m: p[1], d: days });
  });
  if (!rows.length) { L.push('  Format: Al-Kafi jild 1 | Ali | 9   (kitne din pehle di)'); return L.join('\n'); }
  L.push('  Limit: ' + limit + ' din');
  rows.sort((a, b) => b.d - a.d);
  rows.forEach(r => {
    const left = limit - r.d;
    L.push('  - ' + r.b + ' -> ' + r.m + ': ' + r.d + ' din, ' + (left >= 0 ? left + ' din bache' : Math.abs(left) + ' din late'));
  });
  const late = rows.filter(r => r.d > limit);
  L.push('');
  L.push(late.length ? late.length + ' kitab late hain. Inko pehle yaad dilao.' : 'Koi kitab late nahi hai.');
  return L.join('\n');
});

auto('fine-calc', 'Library fine', 'Member | late din | rate lines - kis par kitna fine bana.', v => {
  const L = ['Library fine:'], rows = [];
  let rate = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const r = t.match(/^(rate|fine)\s*\|?\s*([0-9.]+)/i);
    if (r) { rate = Number(r[2]) || 1; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const days = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ n: p[0], d: days });
  });
  if (!rows.length) { L.push('  "rate | 1" (Rs per din) aur phir: Ali | 6'); return L.join('\n'); }
  let tot = 0;
  rows.sort((a, b) => b.d - a.d).forEach(r => {
    const f = r.d * rate;
    tot += f;
    L.push('  - ' + r.n + ': ' + r.d + ' din late x Rs ' + rate + ' = Rs ' + f);
  });
  L.push('');
  L.push('Total fine: Rs ' + tot);
  L.push('Yaad rakho: fine ka rule pehle se likh kar laga do - baad me kisi ko bura nahi lagta.');
  return L.join('\n');
});

auto('overdue-list', 'Overdue list', 'Member | kitab | late din lines - sabse pehle kisko yaad dilana hai.', v => {
  const L = ['Overdue list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const days = Number(p[2].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ m: p[0], b: p[1], d: days });
  });
  if (!rows.length) { L.push('  Format: Ali | Al-Kafi | 8   (kitne din late)'); return L.join('\n'); }
  const byMember = {};
  rows.forEach(r => (byMember[r.m] = byMember[r.m] || []).push(r));
  const list = Object.keys(byMember).map(m => ({ m, books: byMember[m], max: Math.max.apply(null, byMember[m].map(x => x.d)) }));
  list.sort((a, b) => b.max - a.max);
  list.forEach(x => {
    L.push('  ' + x.m + ' (' + x.books.length + ' kitab, sabse zyada ' + x.max + ' din late):');
    x.books.forEach(b => L.push('    - ' + b.b + ': ' + b.d + ' din'));
  });
  L.push('');
  L.push('Pehle ' + list[0].m + ' ko message karo - sabse purani late kitab unke paas hai.');
  return L.join('\n');
});

auto('membership-expiry', 'Membership expiry', 'Member | shuru se kitne mahine pehle | kitne mahine ka - kab khatam.', v => {
  const L = ['Membership expiry:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const months = Number((p[2] || '12').replace(/[^0-9]/g, '')) || 12;
    const started = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(started)) return;
    rows.push({ n: p[0], left: months - started, months });
  });
  if (!rows.length) { L.push('  Format: Ali | 11 | 12   (11 mahine pehle shuru, 12 mahine ka)'); return L.join('\n'); }
  rows.sort((a, b) => a.left - b.left);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + (r.left > 0 ? r.left + ' mahine bache' : r.left === 0 ? 'is mahine khatam' : Math.abs(r.left) + ' mahine pehle khatam ho gaya')));
  const done = rows.filter(r => r.left <= 1);
  L.push('');
  L.push(done.length ? done.length + ' member ka renewal is mahine karna hai.' : 'Sab ki membership theek hai.');
  return L.join('\n');
});

auto('catalog-gaps', 'Catalogue number gaps', 'Accession numbers ki lines - kaunse number chhoot gaye.', v => {
  const L = ['Catalogue number gaps:'], nums = [];
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const rng = t.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rng) {
      const a = Number(rng[1]), b = Number(rng[2]);
      for (let i = Math.min(a, b); i <= Math.max(a, b) && i - Math.min(a, b) < 500; i++) nums.push(i);
      return;
    }
    const parts = t.split(/[^0-9]+/).filter(Boolean);
    parts.forEach(p => { const n = Number(p); if (!isNaN(n)) nums.push(n); });
  });
  if (!nums.length) { L.push('  Ek line me ek number, ya range: 1-50'); return L.join('\n'); }
  const uniq = Array.from(new Set(nums)).sort((a, b) => a - b);
  const missing = [];
  for (let i = uniq[0]; i <= uniq[uniq.length - 1]; i++) if (!uniq.includes(i)) missing.push(i);
  L.push('  Number: ' + uniq.length + ' | sabse chhota: ' + uniq[0] + ' | sabse bada: ' + uniq[uniq.length - 1]);
  L.push('  Chhoote hue: ' + missing.length);
  if (missing.length) {
    const show = missing.slice(0, 20);
    L.push('  ' + show.join(', ') + (missing.length > 20 ? ' ...aur ' + (missing.length - 20) + ' aur' : ''));
  } else L.push('  Ek bhi number nahi chhoota - register poora hai.');
  L.push('');
  L.push('Yaad rakho: chhoota number ya to kitab register me nahi likhi, ya kitab gayab hai. Dono check karo.');
  return L.join('\n');
});

auto('shelf-plan', 'Shelf plan', 'Category | kitab | per shelf lines - kis almari me kitni shelf chahiye.', v => {
  const L = ['Shelf plan:'], rows = [];
  let cap = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const c = t.match(/^(per\s*shelf|shelf\s*me|capacity)\s*\|?\s*(\d+)/i);
    if (c) { cap = Number(c[2]) || 30; return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], b: n });
  });
  if (!rows.length) { L.push('  "per shelf | 30" aur phir: Urdu | 420'); return L.join('\n'); }
  let tot = 0, shelves = 0;
  rows.sort((a, b) => b.b - a.b).forEach(r => {
    const s = Math.ceil(r.b / cap);
    tot += r.b; shelves += s;
    L.push('  - ' + r.n + ': ' + r.b + ' kitab -> ' + s + ' shelf (' + (r.b % cap || cap) + ' aakhri shelf me)');
  });
  L.push('');
  L.push('Total: ' + tot + ' kitab | ' + shelves + ' shelf | ek shelf me ' + cap);
  L.push('Yaad rakho: 10% jagah khaali rakho - nayi kitab ke liye. Poori shelf bharne par nayi kitab rakhne ki jagah nahi bachti.');
  return L.join('\n');
});

auto('book-age', 'Book age', 'Kitab | kitne saal pehle aayi lines - purani kitab aur kitni badalni chahiye.', v => {
  const L = ['Book age:'], rows = [];
  let old = 10;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const o = t.match(/^(purani|old|se\s*zyada)\s*\|?\s*(\d+)/i);
    if (o) { old = Number(o[2]) || 10; return; }
    const p = t.split('|').map(s => s.trim());
    const y = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(y)) return;
    rows.push({ n: p[0], y });
  });
  if (!rows.length) { L.push('  Format: Al-Kafi | 12   (12 saal pehle aayi)'); return L.join('\n'); }
  rows.sort((a, b) => b.y - a.y);
  const oldOnes = rows.filter(r => r.y >= old);
  L.push('  Kitab: ' + rows.length + ' | ' + old + ' saal se purani: ' + oldOnes.length);
  L.push('  Sabse purani:');
  rows.slice(0, 5).forEach(r => L.push('    - ' + r.n + ': ' + r.y + ' saal'));
  const avg = Math.round(rows.reduce((a, b) => a + b.y, 0) / rows.length);
  L.push('  Aausat umar: ' + avg + ' saal');
  L.push('');
  L.push(oldOnes.length ? 'Purani kitabon ki jild check karo - 10 saal se zyada par kaagaz kamzor ho jata hai.' : 'Sab kitab theek umar ki hain.');
  return L.join('\n');
});

auto('demand-list', 'Demand list', 'Kitab | kitni baar di lines - sabse zyada maangi gayi aur jo kabhi nahi gayi.', v => {
  const L = ['Demand list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: Al-Kafi | 14   (14 baar di gayi)'); return L.join('\n'); }
  rows.sort((a, b) => b.c - a.c);
  const tot = rows.reduce((a, b) => a + b.c, 0) || 1;
  L.push('  Sabse zyada maangi:');
  rows.slice(0, 5).forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': ' + r.c + ' baar (' + Math.round(r.c / tot * 100) + '%)'));
  const dead = rows.filter(r => r.c === 0);
  L.push('');
  if (dead.length) L.push(dead.length + ' kitab kabhi nahi gayi: ' + dead.slice(0, 6).map(x => x.n).join(', ') + (dead.length > 6 ? ' ...' : ''));
  L.push('Yaad rakho: jo kitab maangi jati hai uski 2 copy rakho; jo kabhi nahi jati use display par rakho taaki log dekhein.');
  return L.join('\n');
});

auto('return-reminder', 'Return reminder draft', 'Member | kitab | late din lines - bhejne ke liye message ka draft.', v => {
  const L = ['Return reminder draft:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const days = Number(p[2].replace(/[^0-9]/g, ''));
    if (!p[0] || !p[1] || isNaN(days)) return;
    rows.push({ m: p[0], b: p[1], d: days });
  });
  if (!rows.length) { L.push('  Format: Ali | Al-Kafi | 6'); return L.join('\n'); }
  rows.forEach(r => {
    L.push('--- ' + r.m + ' ke liye ---');
    L.push('Assalamu alaikum ' + r.m + ',');
    L.push('Aapke paas "' + r.b + '" hai, jo ' + r.d + ' din late ho gayi hai.');
    L.push('Library ke liye wapas kar dein taaki doosre bhai padh sakein. Shukriya.');
    L.push('');
  });
  L.push('Ye draft hai - bhejne se pehle naam aur kitab check karo. Bhejna aapka kaam hai.');
  return L.join('\n');
});

auto('member-dues', 'Member dues', 'Member | kitab bahar | fine lines - kiske paas kitna baaki hai.', v => {
  const L = ['Member dues:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const books = Number(p[1].replace(/[^0-9]/g, ''));
    const fine = Number((p[2] || '0').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(books)) return;
    rows.push({ n: p[0], b: books, f: isNaN(fine) ? 0 : fine });
  });
  if (!rows.length) { L.push('  Format: Ali | 2 | 30   (2 kitab bahar, Rs 30 fine)'); return L.join('\n'); }
  let tb = 0, tf = 0;
  rows.sort((a, b) => b.f - a.f || b.b - a.b).forEach(r => {
    tb += r.b; tf += r.f;
    L.push('  - ' + r.n + ': ' + r.b + ' kitab | fine Rs ' + r.f);
  });
  L.push('');
  L.push('Total: ' + tb + ' kitab bahar | fine Rs ' + tf);
  L.push('Yaad rakho: fine lene se pehle ek baar member se baat karo - kabhi kitab wapas kar di hoti hai aur entry nahi hui.');
  return L.join('\n');
});
;

/* ==== auto41.js ==== */
/* Zama OS - batch 41: new unique rows #331-#340 (event planning) */
auto('event-budget', 'Event budget', 'Saaman | kharch lines aur kitne log - total aur per head.', v => {
  const L = ['Event budget:'], rows = [];
  let heads = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const h = t.match(/^(log|head|aadmi|mehman)\s*\|?\s*(\d+)/i);
    if (h) { heads = Number(h[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: khana | 2500   (aur "log | 60")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c + ' (' + Math.round(r.c / tot * 100) + '%)'));
  L.push('');
  L.push('Total: Rs ' + tot);
  if (heads) L.push('Per head: Rs ' + Math.round(tot / heads) + ' (' + heads + ' log)');
  L.push('Sabse bada: ' + rows[0].n + '. Yahan 10% kam karo to Rs ' + Math.round(rows[0].c / 10) + ' bach jayenge.');
  return L.join('\n');
});

auto('headcount-food', 'Food for headcount', 'Kitne log aur per plate - kitni plate banani hai, thoda extra ke saath.', v => {
  const L = ['Food for headcount:'];
  let heads = 0, perPlate = 0, extraPct = 10;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const h = t.match(/^(log|head|aadmi|mehman)\s*\|?\s*(\d+)/i);
    if (h) { heads = Number(h[2]); return; }
    const p = t.match(/^(per\s*plate|ek\s*plate|plate)\s*\|?\s*([0-9.]+)/i);
    if (p) { perPlate = Number(p[2]); return; }
    const e = t.match(/^(extra|upar)\s*\|?\s*(\d+)/i);
    if (e) { extraPct = Number(e[2]); return; }
  });
  if (!heads) { L.push('  "log | 60" do. "per plate | 120" (gram) aur "extra | 10" (%) bhi likh sakte ho.'); return L.join('\n'); }
  const withExtra = Math.ceil(heads * (1 + extraPct / 100));
  L.push('  Log: ' + heads + ' | extra: ' + extraPct + '% -> ' + withExtra + ' plate');
  if (perPlate) {
    const gram = withExtra * perPlate;
    L.push('  Per plate ' + perPlate + 'g -> ' + (Math.round(gram / 100) / 10) + ' kg');
    L.push('  Chawal lagbhag: ' + (Math.round(gram * 0.4 / 100) / 10) + ' kg | sabzi: ' + (Math.round(gram * 0.6 / 100) / 10) + ' kg');
  }
  L.push('');
  L.push('Yaad rakho: 10% extra rakho - aakhri me log aa jate hain. Bach jaye to ghar ka khana, kam pade to sharminda hona padta hai.');
  return L.join('\n');
});

auto('setup-checklist', 'Setup checklist', 'Kaam ka naam likho (majlis, class, meeting) - taiyari ki list.', v => {
  const L = ['Setup checklist:'], tasks = [];
  const raw = lines(v).join(' ').toLowerCase();
  const kind = /majlis|julus|programme/i.test(raw) ? 'majlis' : /class|padhai|lesson/i.test(raw) ? 'class' : /meeting|baithak/i.test(raw) ? 'meeting' : '';
  const base = {
    majlis: ['Safai aur farsh', 'Chair aur masla rakhna', 'Sound system aur mic test', 'Paani aur gilas', 'Kitab aur tabla', 'Parcha/print', 'Aane wale ka intezaam', 'Vidai par khana'],
    class: ['Board aur marker', 'Kitab aur copy check', 'Chair ka intezaam', 'Attendance register', 'Homework check list', 'Paani', 'Agli class ka topic'],
    meeting: ['Agenda likhna', 'Log ko time par bulana', 'Chair ka intezaam', 'Kaagaz aur pen', 'Pichli meeting ke kaam', 'Agli meeting ki date']
  };
  const list = base[kind] || ['Kaam ki list banao', 'Jagah check karo', 'Log ko time batao', 'Zaroori saaman', 'Paisa aur hisaab', 'Photo ya record', 'Aakhir me safai'];
  L.push('  ' + (kind ? kind.charAt(0).toUpperCase() + kind.slice(1) : 'Aam') + ' ki taiyari:');
  list.forEach((t, i) => L.push('  ' + (i + 1) + '. [ ] ' + t));
  L.push('');
  L.push('Jo kaam ho gaya uske aage [x] laga do. Kaam kisi ko baant do - akele sab yaad rakhna mushkil hota hai.');
  return L.join('\n');
});

auto('task-owner', 'Task owner list', 'Kaam | kiska naam | kitne din lines - kaun kya karega, kab tak.', v => {
  const L = ['Task owner list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const days = Number((p[2] || '').replace(/[^0-9]/g, ''));
    if (!p[0]) return;
    rows.push({ t: p[0], o: p[1], d: isNaN(days) ? null : days });
  });
  if (!rows.length) { L.push('  Format: safai | Ali | 2   (2 din me)'); return L.join('\n'); }
  const byPerson = {};
  rows.forEach(r => (byPerson[r.o] = byPerson[r.o] || []).push(r));
  Object.keys(byPerson).sort().forEach(k => {
    L.push('  ' + k + ' (' + byPerson[k].length + ' kaam):');
    byPerson[k].forEach(r => L.push('    - ' + r.t + (r.d !== null ? ' (' + r.d + ' din me)' : '')));
  });
  const soon = rows.filter(r => r.d !== null).sort((a, b) => a.d - b.d);
  if (soon.length) {
    L.push('');
    L.push('Sabse pehle: ' + soon[0].t + ' - ' + soon[0].o + ' (' + soon[0].d + ' din)');
  }
  L.push('Yaad rakho: kaam likh kar naam ke saath do - "sab milke karenge" me kaam nahi hota.');
  return L.join('\n');
});

auto('invite-count', 'Invite count', 'Ghar | log lines - kitne invite, kitne message bhejne hain.', v => {
  const L = ['Invite count:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: Sharma ji | 4   (4 log)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': ' + r.c + ' log'));
  L.push('');
  L.push('Total: ' + tot + ' log | ' + rows.length + ' ghar/message');
  L.push('Cards ya message: ' + rows.length + ' (ek ghar ek message)');
  L.push('Yaad rakho: message me din, waqt aur jagah saaf likho - baad me phone karne ki zaroorat nahi padegi.');
  return L.join('\n');
});

auto('seating-plan', 'Seating plan', 'Log, ek row me kitne, kitni row - jagah ka hisaab.', v => {
  const L = ['Seating plan:'];
  let people = 0, perRow = 10, width = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]); return; }
    const r = t.match(/^(per\s*row|ek\s*row|row)\s*\|?\s*(\d+)/i);
    if (r) { perRow = Number(r[2]) || 10; return; }
    const w = t.match(/^(jagah|space|chaudai)\s*\|?\s*([0-9.]+)/i);
    if (w) { width = Number(w[2]); return; }
  });
  if (!people) { L.push('  "log | 60" do. "per row | 10" aur "jagah | 20" (feet) bhi likh sakte ho.'); return L.join('\n'); }
  const rows = Math.ceil(people / perRow);
  L.push('  Log: ' + people + ' | ek row me: ' + perRow);
  L.push('  Row chahiye: ' + rows + ' (aakhri row me ' + (people % perRow || perRow) + ' log)');
  if (width) {
    const perRowFt = width / rows;
    L.push('  ' + width + ' feet me: har row ko ' + (Math.round(perRowFt * 10) / 10) + ' feet');
    if (perRowFt < 2.5) L.push('  Jagah kam hai - ek row me log kam karo ya rows badhao.');
  }
  L.push('');
  L.push('Yaad rakho: har aadmi ke liye 2.5 feet chaudai rakho, aur aage-peeche chalne ke liye 3 feet khaali.');
  return L.join('\n');
});

auto('volunteer-shift', 'Volunteer shifts', 'Kitne log, kitne ghante, ek shift kitni - kaun kab.', v => {
  const L = ['Volunteer shifts:'];
  let people = 0, hours = 0, shift = 2;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(log|volunteer|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]); return; }
    const h = t.match(/^(ghante|hours|total)\s*\|?\s*([0-9.]+)/i);
    if (h) { hours = Number(h[2]); return; }
    const s = t.match(/^(shift|ek\s*shift)\s*\|?\s*([0-9.]+)/i);
    if (s) { shift = Number(s[2]) || 2; return; }
  });
  if (!people || !hours) { L.push('  "log | 6", "ghante | 8", "shift | 2" lines do.'); return L.join('\n'); }
  const totalSlots = Math.ceil(hours / shift);
  L.push('  Log: ' + people + ' | ghante: ' + hours + ' | shift: ' + shift + ' ghanta');
  L.push('  Shift chahiye: ' + totalSlots + ' (har waqt ' + Math.ceil(people / totalSlots) + ' log)');
  for (let i = 0; i < totalSlots; i++) L.push('  Shift ' + (i + 1) + ': ghanta ' + (i * shift) + ' se ' + Math.min(hours, (i + 1) * shift) + ' tak');
  L.push('');
  L.push(people >= totalSlots ? 'Har shift me lagbhag ' + Math.floor(people / totalSlots) + ' se ' + Math.ceil(people / totalSlots) + ' log - sabko aaram milega.' : 'Log kam hain - kuch ko 2 shift karni padengi. Pehle se bata do.');
  return L.join('\n');
});

auto('print-count', 'Print count', 'Page, copy, aur kitne page ek side - kitne sheet lagegi.', v => {
  const L = ['Print count:'];
  let pages = 0, copies = 1, perSide = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (p) { pages = Number(p[2]); return; }
    const c = t.match(/^(copy|nakal|print)\s*\|?\s*(\d+)/i);
    if (c) { copies = Number(c[2]) || 1; return; }
    const s = t.match(/^(side|dono\s*taraf|both)\s*\|?\s*(\d)/i);
    if (s) { perSide = Number(s[2]) === 2 ? 2 : 1; return; }
  });
  if (!pages) { L.push('  "page | 12", "copy | 40", "side | 2" lines do.'); return L.join('\n'); }
  const sheetsPerCopy = Math.ceil(pages / perSide);
  const total = sheetsPerCopy * copies;
  L.push('  Page: ' + pages + ' | copy: ' + copies + ' | ' + (perSide === 2 ? 'dono taraf' : 'ek taraf'));
  L.push('  Ek copy me sheet: ' + sheetsPerCopy);
  L.push('  Total sheet: ' + total + ' (' + Math.ceil(total / 500) + ' ream)');
  L.push('');
  L.push('Yaad rakho: dono taraf print karne se aadha kaagaz bachta hai - library ke parche ke liye yahi karo.');
  return L.join('\n');
});

auto('follow-up-list', 'Follow-up list', 'Kaam | ho gaya ya nahi (haan/nahi) - kya abhi baaki hai.', v => {
  const L = ['Follow-up list:'], done = [], left = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    const st = (p[1] || '').toLowerCase();
    if (/^(haan|han|yes|ho gaya|done|1)$/.test(st)) done.push(p[0]);
    else left.push(p[0]);
  });
  if (!done.length && !left.length) { L.push('  Format: Ali ko call | nahi'); return L.join('\n'); }
  L.push('  Baaki (' + left.length + '):');
  if (left.length) left.forEach(x => L.push('    - [ ] ' + x));
  else L.push('    - kuch nahi, sab ho gaya');
  L.push('  Ho gaya (' + done.length + '):');
  if (done.length) done.forEach(x => L.push('    - [x] ' + x));
  else L.push('    - abhi kuch nahi');
  L.push('');
  L.push(left.length ? 'Pehla kaam: ' + left[0] + '. Ek waqt me ek - sab ek saath karne se kuch poora nahi hota.' : 'Sab kaam poore - agla kaam socho.');
  return L.join('\n');
});

auto('transport-plan', 'Transport plan', 'Log, gaadi me kitne baithte hain, kitne trip - kitni gaadi chahiye.', v => {
  const L = ['Transport plan:'];
  let people = 0, perTrip = 4, trips = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]); return; }
    const c = t.match(/^(gaadi|car|per\s*gaadi)\s*\|?\s*(\d+)/i);
    if (c) { perTrip = Number(c[2]) || 4; return; }
    const tr = t.match(/^(trip|chakkar)\s*\|?\s*(\d+)/i);
    if (tr) { trips = Number(tr[2]) || 1; return; }
  });
  if (!people) { L.push('  "log | 24", "gaadi | 4" (ek gaadi me log), "trip | 2" lines do.'); return L.join('\n'); }
  const perRound = perTrip * trips;
  const cars = Math.ceil(people / perRound);
  L.push('  Log: ' + people + ' | ek gaadi me: ' + perTrip + ' | trip: ' + trips);
  L.push('  Ek gaadi ek round me le ja sakti hai: ' + perRound + ' log');
  L.push('  Gaadi chahiye: ' + cars);
  L.push('  Ek hi gaadi se ' + Math.ceil(people / perTrip) + ' chakkar lagenge');
  L.push('');
  L.push('Yaad rakho: chhote bachche aur buzurg aage ki gaadi me - unhe intezaar nahi karana.');
  return L.join('\n');
});
;

/* ==== auto42.js ==== */
/* Zama OS - batch 42: new unique rows #341-#350 (safar ka plan) */
auto('trip-budget', 'Trip budget', 'Safar ke kharch ki lines - total aur per din.', v => {
  const L = ['Trip budget:'], rows = [];
  let days = 0, people = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]) || 1; return; }
    const r = t.split('|').map(s => s.trim());
    const n = Number((r[1] || '').replace(/[^0-9.]/g, ''));
    if (!r[0] || isNaN(n)) return;
    rows.push({ n: r[0], c: n });
  });
  if (!rows.length) { L.push('  Format: bus | 400   (aur "din | 3", "log | 2")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Total: Rs ' + tot);
  if (days) L.push('Per din: Rs ' + Math.round(tot / days) + ' | per aadmi: Rs ' + Math.round(tot / people));
  L.push('Sabse bada: ' + rows[0].n + ' (Rs ' + rows[0].c + '). Isi par pehle socho.');
  return L.join('\n');
});

auto('packing-list', 'Packing list', 'Kitne din ka safar aur mausam - kya le jana hai.', v => {
  const L = ['Packing list:'];
  let days = 2;
  let weather = 'aam';
  const raw = lines(v).join(' ').toLowerCase();
  const dm = raw.match(/(\d+)\s*(din|days)/);
  if (dm) days = Number(dm[1]) || 2;
  if (/barish|rain|monsoon/.test(raw)) weather = 'barish';
  else if (/garmi|garm|summer|heat/.test(raw)) weather = 'garmi';
  else if (/sardi|thand|winter|cold/.test(raw)) weather = 'sardi';
  const base = ['Kapde ' + Math.min(4, days) + ' jodi', 'Brush, sabun, towel', 'Paani ki bottle', 'Mobile charger aur power bank', 'Paisa (thoda cash alag jeb me)', 'Zaroori dawai', 'ID card ki copy', 'Kitab ya kaam'];
  const extra = weather === 'barish' ? ['Chhata ya raincoat', 'Jute me jane wali chappal', 'Mobile ke liye plastic bag'] : weather === 'garmi' ? ['Topi ya gamcha', 'Namak-chini ka ghol', 'Halke kapde'] : weather === 'sardi' ? ['Jacket ya shawl', 'Mota moza', 'Kambal'] : ['Ek halka shawl - raat me kaam aata hai'];
  L.push('  ' + days + ' din ka safar | mausam: ' + weather);
  base.concat(extra).forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  L.push('');
  L.push('Jaane se pehle: charger, paisa, ID - teen cheez check karo. Wapas aate waqt bhi.');
  return L.join('\n');
});

auto('trip-days', 'Trip day plan', 'Kitne din, kitni jagah - har din kitni jagah, kitna aaram.', v => {
  const L = ['Trip day plan:'];
  let days = 0;
  const places = [];
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    places.push(t);
  });
  if (!days || !places.length) { L.push('  "din | 3" aur phir ek line me ek jagah.'); return L.join('\n'); }
  const per = Math.ceil(places.length / days);
  L.push('  Din: ' + days + ' | jagah: ' + places.length + ' | roz: ' + per);
  for (let i = 0; i < days; i++) {
    const batch = places.slice(i * per, (i + 1) * per);
    L.push('  Din ' + (i + 1) + ': ' + (batch.length ? batch.join(', ') : 'aaram / ghoomna'));
  }
  L.push('');
  L.push('Yaad rakho: roz 3 se zyada jagah mat rakho - safar me hi din nikal jata hai aur kuch theek se nahi dekha jata.');
  return L.join('\n');
});

auto('fare-split', 'Fare split', 'Kiraya aur log - kis ko kitna dena hai, chhutte paise ke saath.', v => {
  const L = ['Fare split:'];
  let fare = 0, people = 1, extra = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const f = t.match(/^(kiraya|fare|total|bus)\s*\|?\s*([0-9.]+)/i);
    if (f) { fare = Number(f[2]); return; }
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]) || 1; return; }
    const e = t.match(/^(extra|khana|chai)\s*\|?\s*([0-9.]+)/i);
    if (e) { extra = Number(e[2]); return; }
  });
  if (!fare) { L.push('  "kiraya | 400", "log | 3", "extra | 60" lines do.'); return L.join('\n'); }
  const tot = fare + extra;
  const each = Math.floor(tot / people);
  const rem = tot - each * people;
  L.push('  Kiraya: Rs ' + fare + (extra ? ' + Rs ' + extra : '') + ' | total: Rs ' + tot);
  L.push('  Har aadmi: Rs ' + each + (rem ? ' (+ Rs ' + rem + ' kisi ek se)' : ''));
  L.push('  Sabse zyada: Rs ' + (each + rem) + ' | sabse kam: Rs ' + each);
  L.push('');
  L.push('Yaad rakho: chhutte paise ka hisaab pehle likh lo - baad me "maine diye the" wali baat nahi hoti.');
  return L.join('\n');
});

auto('bus-timing', 'Bus timing plan', 'Bus ka waqt aur pahunchne ka waqt - kitna pehle nikalna hai.', v => {
  const L = ['Bus timing plan:'], trips = [];
  let before = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const b = t.match(/^(pehle|before)\s*\|?\s*(\d+)/i);
    if (b) { before = Number(b[2]); return; }
    const m = t.match(/([0-9]{1,2})[:.]([0-9]{2})/);
    if (m) {
      const mins = Number(m[1]) * 60 + Number(m[2]);
      trips.push({ txt: t, mins });
    }
  });
  if (!trips.length) { L.push('  Bus ke waqt likho, jaise: 14:30 bus | "pehle | 40" bhi likh sakte ho.'); return L.join('\n'); }
  trips.sort((a, b) => a.mins - b.mins);
  trips.forEach(x => {
    const leave = x.mins - before;
    const h = Math.floor(((leave % 1440) + 1440) % 1440 / 60), mi = ((leave % 60) + 60) % 60;
    L.push('  ' + x.txt + ' -> ghar se ' + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + ' niklo');
  });
  L.push('');
  L.push('  Bus se ' + before + ' minute pehle pahuncho - seat aur sans lene ka waqt milta hai.');
  L.push('Yaad rakho: bus late bhi ho sakti hai - paani aur ek kitab saath rakho.');
  return L.join('\n');
});

auto('night-count', 'Nights and rooms', 'Kitne log, kitni raat, ek room me kitne - kitne room chahiye.', v => {
  const L = ['Nights and rooms:'];
  let people = 0, nights = 1, perRoom = 3, rate = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]); return; }
    const n = t.match(/^(raat|night|nights)\s*\|?\s*(\d+)/i);
    if (n) { nights = Number(n[2]) || 1; return; }
    const r = t.match(/^(room\s*me|per\s*room)\s*\|?\s*(\d+)/i);
    if (r) { perRoom = Number(r[2]) || 3; return; }
    const rt = t.match(/^(rate|kiraya)\s*\|?\s*([0-9.]+)/i);
    if (rt) { rate = Number(rt[2]); return; }
  });
  if (!people) { L.push('  "log | 8", "raat | 2", "room me | 3", "rate | 800" lines do.'); return L.join('\n'); }
  const rooms = Math.ceil(people / perRoom);
  L.push('  Log: ' + people + ' | raat: ' + nights + ' | ek room me: ' + perRoom);
  L.push('  Room chahiye: ' + rooms + ' | room-nights: ' + rooms * nights);
  if (rate) L.push('  Kharcha: Rs ' + rooms * nights * rate + ' (Rs ' + rate + ' per room per raat)');
  L.push('');
  L.push('Yaad rakho: room book karne se pehle pooch lo ki ek room me extra bed milegi ya nahi - warna floor par sona padta hai.');
  return L.join('\n');
});

auto('distance-time', 'Distance and time', 'Kitne km aur speed - kitna waqt lagega, nikalne ka waqt.', v => {
  const L = ['Distance and time:'];
  let km = 0, speed = 0, at = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const k = t.match(/^(km|doori|distance)\s*\|?\s*([0-9.]+)/i);
    if (k) { km = Number(k[2]); return; }
    const s = t.match(/^(speed|raftar)\s*\|?\s*([0-9.]+)/i);
    if (s) { speed = Number(s[2]); return; }
    const a = t.match(/([0-9]{1,2})[:.]([0-9]{2})/);
    if (a) at = a[1].padStart(2, '0') + ':' + a[2];
  });
  if (!km || !speed) { L.push('  "km | 45", "speed | 30" (km per ghanta) aur waqt bhi likh sakte ho: 09:30'); return L.join('\n'); }
  const hours = km / speed;
  const mins = Math.round(hours * 60);
  L.push('  Doori: ' + km + ' km | raftar: ' + speed + ' km/h');
  L.push('  Waqt: ' + (mins >= 60 ? Math.floor(mins / 60) + ' ghanta ' + (mins % 60) + ' minute' : mins + ' minute'));
  L.push('  Aaram ke saath: ' + Math.round(mins * 1.25) + ' minute (25% extra)');
  if (at) {
    const [h, m] = at.split(':').map(Number);
    const arr = h * 60 + m + Math.round(mins * 1.25);
    L.push('  ' + at + ' nikle to pahunchoge: ' + String(Math.floor(((arr % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((arr % 60) + 60) % 60).padStart(2, '0'));
  }
  L.push('');
  L.push('Yaad rakho: gaon ke raste aur traffic ke liye 25% extra waqt lo - late hone se behtar jaldi nikalna hai.');
  return L.join('\n');
});

auto('trip-checklist', 'Trip checklist', 'Jaane se pehle aur wapas aane par - kya check karna hai.', v => {
  const L = ['Trip checklist:'];
  let days = 1;
  const raw = lines(v).join(' ').toLowerCase();
  const dm = raw.match(/(\d+)\s*(din|days)/);
  if (dm) days = Number(dm[1]) || 1;
  const before = ['Ghar ki chaabi kisi ko do', 'Mobile charge 100%', 'Paisa aur ID', 'Ticket confirm hai?', 'Ghar walon ko waqt batao', 'Battery aur charger'];
  const after = ['Ghar pahunch kar message karo', 'Saaman gin lo - kuch chhoota nahi?', 'Kharcha likh lo', 'Kapde dho lo', 'Agli baar ke liye note banao'];
  L.push('  Safar: ' + days + ' din');
  L.push('  Jaane se pehle:');
  before.forEach(x => L.push('  [ ] ' + x));
  L.push('  Wapas aakar:');
  after.forEach(x => L.push('  [ ] ' + x));
  L.push('');
  L.push('Sabse zaroori: ghar walon ko pahunchne ki khabar do - unhe intezaar rahta hai.');
  return L.join('\n');
});

auto('cost-per-day', 'Cost per day', 'Do safar ke kharch aur din - kaun sasta padta hai roz ke hisaab se.', v => {
  const L = ['Cost per day:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const cost = Number(p[1].replace(/[^0-9.]/g, ''));
    const days = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost) || !days) return;
    rows.push({ n: p[0], cost, days, per: cost / days });
  });
  if (!rows.length) { L.push('  Format: Manali | 8000 | 4   (kharch | din)'); return L.join('\n'); }
  rows.sort((a, b) => a.per - b.per);
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': Rs ' + r.cost + ' / ' + r.days + ' din = Rs ' + Math.round(r.per) + ' per din'));
  L.push('');
  L.push('Roz ke hisaab se sasta: ' + rows[0].n + '. Lekin din bhi dekho - kam din me ghoomne ka mauka bhi kam hota hai.');
  return L.join('\n');
});

auto('fuel-cost', 'Fuel cost', 'Km, mileage aur petrol ka daam - kitna tel lagega, kitna paisa.', v => {
  const L = ['Fuel cost:'];
  let km = 0, mileage = 0, price = 0, people = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const k = t.match(/^(km|doori)\s*\|?\s*([0-9.]+)/i);
    if (k) { km = Number(k[2]); return; }
    const m = t.match(/^(mileage|average)\s*\|?\s*([0-9.]+)/i);
    if (m) { mileage = Number(m[2]); return; }
    const p = t.match(/^(daam|price|petrol)\s*\|?\s*([0-9.]+)/i);
    if (p) { price = Number(p[2]); return; }
    const n = t.match(/^(log|people)\s*\|?\s*(\d+)/i);
    if (n) { people = Number(n[2]) || 1; return; }
  });
  if (!km || !mileage || !price) { L.push('  "km | 80", "mileage | 45", "daam | 105" lines do.'); return L.join('\n'); }
  const litres = km / mileage;
  const cost = litres * price;
  L.push('  ' + km + ' km | mileage ' + mileage + ' km/l | petrol Rs ' + price + '/l');
  L.push('  Tel: ' + (Math.round(litres * 100) / 100) + ' litre');
  L.push('  Kharcha: Rs ' + Math.round(cost));
  L.push('  Per aadmi: Rs ' + Math.round(cost / people) + ' (' + people + ' log)');
  L.push('');
  L.push('Yaad rakho: aane-jaane ka hisaab double karo, aur 10% extra tel rakho - raste me pump door milta hai.');
  return L.join('\n');
});
;

/* ==== auto43.js ==== */
/* Zama OS - batch 43: new unique rows #351-#360 (ghar ka hisaab) */
auto('power-bill', 'Bijli bill by slab', 'Kitne unit lage - slab ke hisaab se bill.', v => {
  const L = ['Bijli bill by slab:'], units = [];
  let used = 0, fixed = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const u = t.match(/^(unit|units|lage)\s*\|?\s*([0-9.]+)/i);
    if (u) { used = Number(u[2]); return; }
    const f = t.match(/^(fixed|meter|rent)\s*\|?\s*([0-9.]+)/i);
    if (f) { fixed = Number(f[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const a = Number((p[0] || '').replace(/[^0-9.]/g, ''));
    const b = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!isNaN(a) && !isNaN(b) && b) units.push({ up: a, rate: b });
  });
  if (!used) { L.push('  "unit | 120" do, aur slab lines: 100 | 3.5'); return L.join('\n'); }
  if (!units.length) units = [{ up: 100, rate: 3.5 }, { up: 300, rate: 5 }, { up: 99999, rate: 6.5 }];
  units.sort((a, b) => a.up - b.up);
  let left = used, prev = 0, tot = 0;
  L.push('  Unit: ' + used);
  units.forEach(s => {
    if (left <= 0) return;
    const band = Math.min(left, s.up - prev);
    if (band <= 0) return;
    const cost = band * s.rate;
    tot += cost;
    L.push('  ' + band + ' unit x Rs ' + s.rate + ' = Rs ' + Math.round(cost));
    left -= band;
    prev = s.up;
  });
  if (left > 0) { const c = left * units[units.length - 1].rate; tot += c; L.push('  ' + left + ' unit x Rs ' + units[units.length - 1].rate + ' = Rs ' + Math.round(c)); }
  L.push('');
  L.push('Total: Rs ' + Math.round(tot + fixed) + (fixed ? ' (fixed Rs ' + fixed + ' ke saath)' : ''));
  L.push('Yaad rakho: har extra unit mehnga padta hai - pankha chalne se pehle light band karo.');
  return L.join('\n');
});

auto('appliance-cost', 'Appliance running cost', 'Kitna watt, roz kitne ghante - mahine ka unit aur paisa.', v => {
  const L = ['Appliance running cost:'], rows = [];
  let rate = 7, days = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const r = t.match(/^(rate|unit\s*ka)\s*\|?\s*([0-9.]+)/i);
    if (r) { rate = Number(r[2]) || 7; return; }
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 30; return; }
    const p = t.split('|').map(s => s.trim());
    const w = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const h = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(w) || isNaN(h)) return;
    rows.push({ n: p[0], w, h });
  });
  if (!rows.length) { L.push('  Format: pankha | 75 | 8   (watt | ghante roz)'); return L.join('\n'); }
  let tu = 0, tc = 0;
  rows.forEach(r => {
    const u = r.w * r.h * days / 1000;
    tu += u; tc += u * rate;
    L.push('  - ' + r.n + ': ' + r.w + 'W x ' + r.h + ' ghanta = ' + (Math.round(u * 10) / 10) + ' unit = Rs ' + Math.round(u * rate));
  });
  L.push('');
  L.push('Mahine ke ' + days + ' din me: ' + (Math.round(tu * 10) / 10) + ' unit | Rs ' + Math.round(tc));
  L.push('Sabse bhaari: ' + rows.sort((a, b) => (b.w * b.h) - (a.w * a.h))[0].n + '. Iska ghanta kam karo to sabse jyada bachega.');
  return L.join('\n');
});

auto('inverter-backup', 'Inverter backup', 'Battery Ah, volt aur load watt - kitni der chalega.', v => {
  const L = ['Inverter backup:'];
  let ah = 0, volt = 12, load = 0, eff = 0.8;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(battery|ah)\s*\|?\s*([0-9.]+)/i);
    if (a) { ah = Number(a[2]); return; }
    const vv = t.match(/^(volt|v)\s*\|?\s*([0-9.]+)/i);
    if (vv) { volt = Number(vv[2]) || 12; return; }
    const lo = t.match(/^(load|bhara|watt)\s*\|?\s*([0-9.]+)/i);
    if (lo) { load = Number(lo[2]); return; }
  });
  if (!ah || !load) { L.push('  "battery | 100" (Ah), "volt | 12", "load | 200" (watt) lines do.'); return L.join('\n'); }
  const wh = ah * volt * eff;
  const hours = wh / load;
  L.push('  Battery: ' + ah + 'Ah x ' + volt + 'V = ' + Math.round(wh) + 'Wh (80% asli)');
  L.push('  Load: ' + load + 'W');
  L.push('  Chalega: ' + (Math.round(hours * 10) / 10) + ' ghanta');
  L.push('  Kam load par: 100W -> ' + (Math.round(wh / 100 * 10) / 10) + ' ghanta | 300W -> ' + (Math.round(wh / 300 * 10) / 10) + ' ghanta');
  L.push('');
  L.push('Yaad rakho: bijli jaate hi pankha aur light rakho, fridge aur press baad me - warna battery jaldi khatam hoti hai.');
  return L.join('\n');
});

auto('gas-days', 'Gas cylinder days', 'Cylinder kab aaya aur kitna laga - kitne din aur chalega.', v => {
  const L = ['Gas cylinder days:'];
  let days = 0, used = 0, cost = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    const u = t.match(/^(laga|used|kharch)\s*\|?\s*([0-9.]+)/i);
    if (u) { used = Number(u[2]); return; }
    const c = t.match(/^(daam|cost|price)\s*\|?\s*([0-9.]+)/i);
    if (c) { cost = Number(c[2]); return; }
  });
  if (!days || !used) { L.push('  "din | 18" (kitne din pehle aaya) aur "laga | 40" (% khatam) do.'); return L.join('\n'); }
  const perDay = used / days;
  const leftPct = 100 - used;
  const more = leftPct / perDay;
  L.push('  ' + days + ' din me ' + used + '% gaya (roz ' + (Math.round(perDay * 100) / 100) + '%)');
  L.push('  Bacha: ' + Math.round(leftPct) + '% | chalega: ' + Math.round(more) + ' din aur');
  if (cost) L.push('  Roz ka kharcha: Rs ' + (Math.round(cost / (days + more) * 100) / 100));
  L.push('');
  L.push(more < 7 ? 'Ek hafte se kam - booking kar do.' : 'Theek hai. Yaad rakho: dheemi aanch aur dhak kar pakane se gas bachta hai.');
  return L.join('\n');
});

auto('ration-days', 'Ration days', 'Kitna bacha aur roz kitna lagta hai - kitne din chalega.', v => {
  const L = ['Ration days:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const left = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const per = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(left) || isNaN(per) || !per) return;
    rows.push({ n: p[0], left, per, days: left / per });
  });
  if (!rows.length) { L.push('  Format: chawal | 8 | 0.5   (8 kg bacha, roz 0.5 kg)'); return L.join('\n'); }
  rows.sort((a, b) => a.days - b.days);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.left + ' bacha, roz ' + r.per + ' -> ' + Math.floor(r.days) + ' din'));
  L.push('');
  L.push('Sabse pehle khatam: ' + rows[0].n + ' (' + Math.floor(rows[0].days) + ' din). Wahi list me pehle likho.');
  return L.join('\n');
});

auto('water-tank', 'Water tank days', 'Tank kitne litre, kitne log, roz kitna - kitne din chalega.', v => {
  const L = ['Water tank days:'];
  let litres = 0, people = 0, perPerson = 40;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const li = t.match(/^(tank|litre|capacity)\s*\|?\s*([0-9.]+)/i);
    if (li) { litres = Number(li[2]); return; }
    const p = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i);
    if (p) { people = Number(p[2]); return; }
    const pp = t.match(/^(per\s*log|roz\s*per)\s*\|?\s*([0-9.]+)/i);
    if (pp) { perPerson = Number(pp[2]) || 40; return; }
  });
  if (!litres || !people) { L.push('  "tank | 1000" (litre) aur "log | 6" do. "per log | 40" bhi likh sakte ho.'); return L.join('\n'); }
  const daily = people * perPerson;
  const days = litres / daily;
  L.push('  Tank: ' + litres + ' litre | log: ' + people + ' | roz: ' + daily + ' litre');
  L.push('  Chalega: ' + (Math.round(days * 10) / 10) + ' din');
  L.push('  Ek hafte me chahiye: ' + daily * 7 + ' litre');
  L.push('');
  L.push(days < 2 ? 'Do din se kam - tank bharwa lo. Nahane ka paani kam karo.' : 'Theek hai. Yaad rakho: nal band karna aur bucket se nahana sabse zyada paani bachata hai.');
  return L.join('\n');
});

auto('repair-log', 'Repair log', 'Cheez | kitne din pehle toota | kharcha - kya pehle theek karana hai.', v => {
  const L = ['Repair log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const days = Number(p[1].replace(/[^0-9]/g, ''));
    const cost = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ n: p[0], d: days, c: isNaN(cost) ? 0 : cost });
  });
  if (!rows.length) { L.push('  Format: pankha | 12 | 0   (kitne din se kharab, kharcha)'); return L.join('\n'); }
  rows.sort((a, b) => b.d - a.d);
  L.push('  Sabse purana kharab:');
  rows.slice(0, 5).forEach(r => L.push('    - ' + r.n + ': ' + r.d + ' din se' + (r.c ? ' (Rs ' + r.c + ' laga)' : '')));
  const tot = rows.reduce((a, b) => a + b.c, 0);
  const old = rows.filter(r => r.d >= 30);
  L.push('');
  L.push('Kul kharcha: Rs ' + tot + (old.length ? ' | ' + old.length + ' cheez 1 mahine se kharab - naya lena behtar ho sakta hai' : ''));
  L.push('Yaad rakho: chhoti kharabi ko chhodo to badi ban jati hai - 1 mahine se zyada mat chhodo.');
  return L.join('\n');
});

auto('cleaning-rotation', 'Cleaning rotation', 'Kaam aur log - kis hafte kaun karega.', v => {
  const L = ['Cleaning rotation:'];
  const tasks = [], people = [];
  let weeks = 4;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const w = t.match(/^(hafte|weeks)\s*\|?\s*(\d+)/i);
    if (w) { weeks = Number(w[2]) || 4; return; }
    if (/^(log|naam|people)\s*\|/i.test(t)) { t.split('|').slice(1).forEach(x => { if (x.trim()) people.push(x.trim()); }); return; }
    tasks.push(t);
  });
  if (!tasks.length) { L.push('  Kaam ki lines likho (jhadu, bartan, safai) aur "log | Ali | Raza" bhi.'); return L.join('\n'); }
  if (!people.length) people.push('Aap');
  L.push('  Kaam: ' + tasks.length + ' | log: ' + people.length + ' | hafte: ' + weeks);
  for (let w = 0; w < weeks; w++) {
    L.push('  Hafte ' + (w + 1) + ':');
    tasks.forEach((t, i) => L.push('    - ' + t + ': ' + people[(i + w) % people.length]));
  }
  L.push('');
  L.push('Yaad rakho: badal-badal kar kaam karne se kisi ko lagta nahi ki sab unhi par hai.');
  return L.join('\n');
});

auto('bill-due', 'Bill due reminder', 'Bill | kitne din baaki lines - kaunsa bill pehle bharna hai.', v => {
  const L = ['Bill due reminder:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const days = Number(p[1].replace(/[^0-9.-]/g, ''));
    const amt = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ n: p[0], d: days, a: isNaN(amt) ? 0 : amt });
  });
  if (!rows.length) { L.push('  Format: bijli | 5 | 640   (kitne din baaki, amount)'); return L.join('\n'); }
  rows.sort((a, b) => a.d - b.d);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + (r.d < 0 ? Math.abs(r.d) + ' din late' : r.d + ' din baaki') + (r.a ? ' | Rs ' + r.a : '')));
  const tot = rows.reduce((a, b) => a + b.a, 0);
  const late = rows.filter(r => r.d < 0);
  L.push('');
  L.push('Total: Rs ' + tot + (late.length ? ' | ' + late.length + ' bill late - late fee lag sakti hai' : ''));
  L.push('Yaad rakho: late fee aur connection katne ka khatra hai - jo sabse pehle due hai wahi pehle bharo.');
  return L.join('\n');
});

auto('pump-time', 'Pump fill time', 'Tank kitne litre aur pump kitna deta hai - kitne minute chalana hai.', v => {
  const L = ['Pump fill time:'];
  let litres = 0, rate = 0, watt = 0, unitRate = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const li = t.match(/^(tank|litre)\s*\|?\s*([0-9.]+)/i);
    if (li) { litres = Number(li[2]); return; }
    const r = t.match(/^(pump|rate|per\s*minute)\s*\|?\s*([0-9.]+)/i);
    if (r) { rate = Number(r[2]); return; }
    const w = t.match(/^(watt|motor)\s*\|?\s*([0-9.]+)/i);
    if (w) { watt = Number(w[2]); return; }
    const u = t.match(/^(unit|bijli)\s*\|?\s*([0-9.]+)/i);
    if (u) { unitRate = Number(u[2]); return; }
  });
  if (!litres || !rate) { L.push('  "tank | 1000" (litre) aur "pump | 40" (litre per minute) do.'); return L.join('\n'); }
  const mins = litres / rate;
  L.push('  Tank: ' + litres + ' litre | pump: ' + rate + ' litre/minute');
  L.push('  Chalana hai: ' + Math.ceil(mins) + ' minute');
  if (watt) {
    const units = watt * (mins / 60) / 1000;
    L.push('  Bijli: ' + (Math.round(units * 100) / 100) + ' unit' + (unitRate ? ' = Rs ' + (Math.round(units * unitRate * 100) / 100) : ''));
  }
  L.push('');
  L.push('Yaad rakho: pump chalte waqt koi nal khula na ho - warna paani aur bijli dono barbaad.');
  return L.join('\n');
});
;

/* ==== auto44.js ==== */
/* Zama OS - batch 44: new unique rows #361-#370 (kaagaz aur form) */
auto('doc-checklist', 'Document checklist', 'Kaam likho (admission, scholarship, bank, library) - kaunse kaagaz chahiye.', v => {
  const L = ['Document checklist:'];
  const raw = lines(v).join(' ').toLowerCase();
  const kind = /scholarship|chhatravritti|wazifa/i.test(raw) ? 'scholarship' : /bank|khata|account/i.test(raw) ? 'bank' : /admission|dakhila|school|college/i.test(raw) ? 'admission' : /library|kitab/i.test(raw) ? 'library' : '';
  const sets = {
    scholarship: ['Aadhaar card ki copy', 'Bank passbook ki copy', 'Pichle saal ki marksheet', 'School ka bonafide', 'Aay praman patra (income certificate)', 'Caste certificate (agar lagu ho)', 'Passport photo 2', 'Mobile number jo Aadhaar se juda ho'],
    bank: ['Aadhaar card', 'PAN card ya form 60', 'Passport photo 2', 'Ghar ka pata proof', 'Mobile number', 'Shuru ka jama paisa'],
    admission: ['Janm praman patra (date of birth)', 'Pichli class ki marksheet', 'Transfer certificate', 'Aadhaar card', 'Passport photo 4', 'Caste certificate (agar lagu ho)', 'Aay praman patra'],
    library: ['Aadhaar card ki copy', 'Passport photo 1', 'Mobile number', 'Ghar ka pata', 'Member fees (agar ho)']
  };
  const list = sets[kind] || ['Aadhaar card', 'Passport photo 2', 'Marksheet', 'Ghar ka pata proof', 'Mobile number'];
  L.push('  ' + (kind ? kind.charAt(0).toUpperCase() + kind.slice(1) : 'Aam kaam') + ' ke kaagaz:');
  list.forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  L.push('');
  L.push('Photo aur copy pehle se karwa lo - office me dukaan band milti hai. Har kaagaz ki 2 copy rakho.');
  return L.join('\n');
});

auto('application-draft', 'Application draft', 'Kis baare me likhna hai (chhutti, scholarship, shikayat) - khat ka draft.', v => {
  const L = ['Application draft:'];
  const raw = lines(v).join(' ').toLowerCase();
  let kind = 'aam', to = 'Adhyaksh Mahoday', body = [];
  if (/chhutti|leave|bimar|bimari/i.test(raw)) {
    kind = 'chhutti';
    body = ['Mujhe 3 din ki chhutti chahiye kyunki tabiyat theek nahi hai.', 'Main chhutti ke baad poora kaam pura karunga.'];
  } else if (/scholarship|wazifa|chhatravritti/i.test(raw)) {
    kind = 'scholarship';
    body = ['Main is school me class 10 me padhta hoon.', 'Meri family ki aay kam hai, isliye scholarship ke liye aavedan kar raha hoon.', 'Saare kaagaz saath laga raha hoon.'];
  } else if (/shikayat|complaint|problem|kharab/i.test(raw)) {
    kind = 'shikayat';
    body = ['Main aapka dhyan is samasya ki taraf khinchta hoon.', 'Ye samasya kai din se hai aur ab theek karna zaroori hai.', 'Kripya jaldi se hal karne ki kripa karein.'];
  } else {
    body = ['Main aapko is baare me likh raha hoon.', 'Kripya meri baat par dhyan dein.'];
  }
  L.push('  ' + kind + ' ka draft:');
  L.push('  Seva me,');
  L.push('  ' + to);
  L.push('  Vishay: ' + (kind === 'chhutti' ? 'Chhutti ke liye aavedan' : kind === 'scholarship' ? 'Scholarship ke liye aavedan' : kind === 'shikayat' ? 'Shikayat' : 'Aavedan'));
  L.push('');
  body.forEach(b => L.push('  ' + b));
  L.push('');
  L.push('  Dhanyavad.');
  L.push('  [Aapka naam], [class], [school], [date], [mobile]');
  L.push('');
  L.push('Ye draft hai - naam, class aur tareekh apne hisaab se bharo. Bhejna aapka kaam hai.');
  return L.join('\n');
});

auto('doc-expiry', 'Document expiry', 'Kaagaz | kitne mahine baaki lines - kya jaldi renew karana hai.', v => {
  const L = ['Document expiry:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const months = Number(p[1].replace(/[^0-9.-]/g, ''));
    if (!p[0] || isNaN(months)) return;
    rows.push({ n: p[0], m: months });
  });
  if (!rows.length) { L.push('  Format: bank passbook | 3   (kitne mahine baaki)'); return L.join('\n'); }
  rows.sort((a, b) => a.m - b.m);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + (r.m < 0 ? Math.abs(r.m) + ' mahine pehle khatam' : r.m + ' mahine baaki')));
  const soon = rows.filter(r => r.m <= 2);
  L.push('');
  L.push(soon.length ? soon.length + ' kaagaz 2 mahine ke andar khatam - pehle wahi renew karo.' : 'Sab kaagaz theek hain.');
  L.push('Yaad rakho: renew karne me 1-2 hafte lagte hain - aakhri din mat ruko.');
  return L.join('\n');
});

auto('photocopy-count', 'Photocopy count', 'Kaagaz | kitni copy lines - kitne page photocopy karane hain.', v => {
  const L = ['Photocopy count:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const pages = Number(p[1].replace(/[^0-9]/g, ''));
    const copies = Number((p[2] || '1').replace(/[^0-9]/g, '')) || 1;
    if (!p[0] || isNaN(pages)) return;
    rows.push({ n: p[0], p: pages, c: copies });
    total += pages * copies;
  });
  if (!rows.length) { L.push('  Format: aadhaar | 2 | 3   (2 page, 3 copy)'); return L.join('\n'); }
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.p + ' page x ' + r.c + ' copy = ' + r.p * r.c + ' sheet'));
  L.push('');
  L.push('Total: ' + total + ' sheet (' + Math.ceil(total / 2) + ' kaagaz dono taraf)');
  L.push('Yaad rakho: 2-3 extra copy banao - ek kharab ho jaye to dobara dukaan nahi jaana pade.');
  return L.join('\n');
});

auto('name-spelling-check', 'Name spelling check', 'Naam ki lines (har kaagaz par jo likha hai) - kahin spelling alag to nahi.', v => {
  const L = ['Name spelling check:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2 || !p[1]) return;
    rows.push({ n: p[1], d: p[0] });
  });
  if (!rows.length) { L.push('  Format: aadhaar | Mohd Zama'); return L.join('\n'); }
  const count = {};
  rows.forEach(r => { const k = r.n.toLowerCase().replace(/\s+/g, ' '); count[k] = (count[k] || 0) + 1; });
  const keys = Object.keys(count).sort((a, b) => count[b] - count[a]);
  L.push('  Alag-alag spelling: ' + keys.length);
  keys.forEach(k => {
    L.push('  - "' + k + '": ' + count[k] + ' kaagaz');
    rows.filter(r => r.n.toLowerCase().replace(/\s+/g, ' ') === k).forEach(r => L.push('      ' + r.d));
  });
  L.push('');
  L.push(keys.length > 1 ? 'Spelling alag hai - jo sabse zyada kaagaz par hai wahi sahi maana jayega. Baaki jagah wahi likhwao.' : 'Sab jagah spelling ek jaisi hai.');
  return L.join('\n');
});

auto('address-format', 'Address in one line', 'Pata ki lines - form me bharne ke liye ek line ka pata.', v => {
  const L = ['Address in one line:'], parts = [];
  lines(v).forEach(l => { const t = l.trim(); if (t) parts.push(t); });
  if (!parts.length) { L.push('  Ghar, mohalla, gaon, post, zila, pin - ek-ek line me likho.'); return L.join('\n'); }
  const line = parts.join(', ');
  L.push('  Ek line me:');
  L.push('  ' + line);
  L.push('');
  L.push('  Akshar: ' + line.length + (line.length > 120 ? ' - bahut lamba, chhota karo' : ' - theek hai'));
  L.push('  Pin code mila: ' + (/[0-9]{6}/.test(line) ? 'haan' : 'nahi - 6 ank ka pin zaroor likho'));
  L.push('  Mobile mila: ' + (/[6-9][0-9]{9}/.test(line.replace(/[^0-9]/g, '')) ? 'haan' : 'nahi'));
  L.push('');
  L.push('Yaad rakho: form me pata hamesha ek hi tarah likho - bank, school aur Aadhaar me alag pata hone se dikkat aati hai.');
  return L.join('\n');
});

auto('signature-count', 'Signature count', 'Kaagaz | kitne page | kitne sign lines - kitni baar sign karna hai.', v => {
  const L = ['Signature count:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const pages = Number(p[1].replace(/[^0-9]/g, ''));
    const signs = Number((p[2] || '1').replace(/[^0-9]/g, '')) || 1;
    if (!p[0] || isNaN(pages)) return;
    rows.push({ n: p[0], p: pages, s: signs });
    total += signs;
  });
  if (!rows.length) { L.push('  Format: form | 4 | 2   (4 page, 2 jagah sign)'); return L.join('\n'); }
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.p + ' page, ' + r.s + ' sign'));
  L.push('');
  L.push('Total sign: ' + total);
  L.push('Yaad rakho: sign karne se pehle poora form padho - khaali jagah chhodna sabse badi galti hai.');
  return L.join('\n');
});

auto('fee-deadline', 'Fee deadline', 'Fees | kitne din baaki | amount lines - kaunsi fees pehle bharni hai.', v => {
  const L = ['Fee deadline:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const days = Number(p[1].replace(/[^0-9.-]/g, ''));
    const amt = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ n: p[0], d: days, a: isNaN(amt) ? 0 : amt });
  });
  if (!rows.length) { L.push('  Format: school fees | 6 | 1200'); return L.join('\n'); }
  rows.sort((a, b) => a.d - b.d);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + (r.d < 0 ? Math.abs(r.d) + ' din late' : r.d + ' din baaki') + (r.a ? ' | Rs ' + r.a : '')));
  const tot = rows.reduce((a, b) => a + b.a, 0);
  L.push('');
  L.push('Total: Rs ' + tot);
  L.push('Yaad rakho: late fee se bachne ke liye pehli tareekh se 3 din pehle jama karo - line lambi hoti hai.');
  return L.join('\n');
});

auto('missing-docs', 'Missing documents', 'Chahiye | ghar me hai lines - kya banana ya lana hai.', v => {
  const L = ['Missing documents:'];
  const need = [], have = [];
  let inHave = false;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    if (/^(ghar|pas|hai|jama)/i.test(t) && !t.includes('|')) { inHave = true; return; }
    if (inHave) { t.split('|').forEach(x => { if (x.trim()) have.push(x.trim().toLowerCase()); }); return; }
    t.split('|').forEach(x => { if (x.trim()) need.push(x.trim()); });
  });
  if (!need.length) { L.push('  Pehle chahiye wale kaagaz likho, phir "ghar" line, phir jo hai.'); return L.join('\n'); }
  const missing = need.filter(n => !have.some(h => h.includes(n.toLowerCase()) || n.toLowerCase().includes(h)));
  L.push('  Chahiye: ' + need.length + ' | hai: ' + (need.length - missing.length) + ' | missing: ' + missing.length);
  if (missing.length) { L.push('  Ye banana/lana hai:'); missing.forEach(m => L.push('    - [ ] ' + m)); }
  else L.push('  Sab kaagaz hain - file lagao aur jaao.');
  L.push('');
  L.push('Yaad rakho: missing kaagaz office me pata chalne se behtar ghar par pata chalna hai.');
  return L.join('\n');
});

auto('doc-set-order', 'Document file order', 'Kaagaz ki lines - file me kis tarteeb se lagao.', v => {
  const L = ['Document file order:'], docs = [];
  lines(v).forEach(l => { const t = l.trim(); if (t) docs.push(t); });
  if (!docs.length) { L.push('  Ek line me ek kaagaz ka naam.'); return L.join('\n'); }
  const rank = t => {
    const s = t.toLowerCase();
    if (/form|aavedan|application/.test(s)) return 1;
    if (/photo|tasveer/.test(s)) return 2;
    if (/aadhaar|id|pan/.test(s)) return 3;
    if (/marksheet|praman|certificate|bonafide/.test(s)) return 4;
    if (/bank|passbook|khata/.test(s)) return 5;
    if (/fee|receipt|paisa/.test(s)) return 6;
    return 7;
  };
  docs.sort((a, b) => rank(a) - rank(b));
  L.push('  File me is tarteeb se:');
  docs.forEach((d, i) => L.push('  ' + (i + 1) + '. ' + d));
  L.push('');
  L.push('Yaad rakho: form sabse upar, photo form par chipki hui, aur kaagaz uske baad - clerk ko dhoondhna nahi padta.');
  return L.join('\n');
});
;

/* ==== auto45.js ==== */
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
;

/* ==== auto46.js ==== */
/* Zama OS - batch 46: new unique rows #381-#390 (dukaan ka hisaab) */
auto('sale-summary', 'Sale summary', 'Saaman | kitna bika | daam lines - total sale aur sabse zyada bikne wala.', v => {
  const L = ['Sale summary:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    const pr = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q) || isNaN(pr)) return;
    rows.push({ n: p[0], q, pr, amt: q * pr });
  });
  if (!rows.length) { L.push('  Format: sabun | 12 | 35   (kitna | daam)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.amt, 0);
  rows.sort((a, b) => b.amt - a.amt);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' x Rs ' + r.pr + ' = Rs ' + r.amt + ' (' + Math.round(r.amt / tot * 100) + '%)'));
  L.push('');
  L.push('Total sale: Rs ' + tot);
  L.push('Sabse zyada: ' + rows[0].n + ' (Rs ' + rows[0].amt + '). Iski stock poori rakho.');
  return L.join('\n');
});

auto('profit-margin', 'Profit margin', 'Saaman | lagat | bikri lines - kitna munafa, kitna % (markup ke saath).', v => {
  const L = ['Profit margin:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const cost = Number(p[1].replace(/[^0-9.]/g, ''));
    const sell = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost) || isNaN(sell) || !cost) return;
    rows.push({ n: p[0], c: cost, s: sell, p: sell - cost, pct: (sell - cost) / sell * 100, mark: (sell - cost) / cost * 100 });
  });
  if (!rows.length) { L.push('  Format: sabun | 25 | 35   (lagat | bikri)'); return L.join('\n'); }
  rows.sort((a, b) => b.pct - a.pct);
  rows.forEach(r => L.push('  - ' + r.n + ': munafa Rs ' + Math.round(r.p) + ' | margin ' + Math.round(r.pct) + '% | markup ' + Math.round(r.mark) + '%'));
  L.push('');
  const low = rows.filter(r => r.pct < 10);
  L.push(low.length ? low.length + ' saaman par 10% se kam margin - daam badhao ya lagat kam karo.' : 'Sab par theek margin hai.');
  L.push('Yaad rakho: margin bikri ke hisaab se hota hai, lagat ke nahi - dono ko alag mat milao.');
  return L.join('\n');
});

auto('stock-value', 'Stock value', 'Saaman | kitne hain | lagat lines - kitna paisa stock me phansa hai.', v => {
  const L = ['Stock value:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    const c = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q) || isNaN(c)) return;
    rows.push({ n: p[0], q, c, v: q * c });
  });
  if (!rows.length) { L.push('  Format: sabun | 40 | 25   (kitne | lagat)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.v, 0);
  rows.sort((a, b) => b.v - a.v);
  rows.slice(0, 5).forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' x Rs ' + r.c + ' = Rs ' + r.v + ' (' + Math.round(r.v / tot * 100) + '%)'));
  L.push('');
  L.push('Total stock value: Rs ' + tot);
  L.push('Sabse zyada paisa ' + rows[0].n + ' me phansa hai - wahi pehle bikwao.');
  return L.join('\n');
});

auto('reorder-level', 'Reorder level', 'Saaman | stock | roz bikta lines - kitne din chalega, kya mangana hai.', v => {
  const L = ['Reorder level:'], rows = [];
  let lead = 3;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const ld = t.match(/^(mangane|lead|aane)\s*\|?\s*(\d+)/i);
    if (ld) { lead = Number(ld[2]) || 3; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const stock = Number(p[1].replace(/[^0-9.]/g, ''));
    const per = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(stock) || !per) return;
    rows.push({ n: p[0], s: stock, per, days: stock / per });
  });
  if (!rows.length) { L.push('  Format: sabun | 20 | 4   (stock | roz bikta)'); return L.join('\n'); }
  rows.sort((a, b) => a.days - b.days);
  L.push('  Maal aane me: ' + lead + ' din');
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.s + ' bacha, roz ' + r.per + ' -> ' + Math.floor(r.days) + ' din' + (r.days <= lead ? '  <-- ABHI MANGANA HAI' : '')));
  const now = rows.filter(r => r.days <= lead);
  L.push('');
  L.push(now.length ? now.length + ' saaman abhi mangana hai: ' + now.map(x => x.n).join(', ') : 'Kuch mangane ki zaroorat nahi.');
  L.push('Yaad rakho: maal aane me din lagte hain - stock khatam hone se pehle order karo.');
  return L.join('\n');
});

auto('cash-upi-split', 'Cash and UPI split', 'Din | cash | upi lines - total, aur cash ka hisaab milta hai ya nahi.', v => {
  const L = ['Cash and UPI split:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const cash = Number(p[1].replace(/[^0-9.]/g, ''));
    const upi = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cash) || isNaN(upi)) return;
    rows.push({ n: p[0], c: cash, u: upi });
  });
  if (!rows.length) { L.push('  Format: Somvar | 1200 | 800'); return L.join('\n'); }
  let tc = 0, tu = 0;
  rows.forEach(r => { tc += r.c; tu += r.u; L.push('  - ' + r.n + ': cash Rs ' + r.c + ' | UPI Rs ' + r.u + ' | total Rs ' + (r.c + r.u)); });
  L.push('');
  L.push('Cash: Rs ' + tc + ' | UPI: Rs ' + tu + ' | total: Rs ' + (tc + tu));
  L.push('Cash ka hissa: ' + Math.round(tc / (tc + tu || 1) * 100) + '%');
  L.push('Yaad rakho: din ke aakhir me galla gino - cash kam nikla to wahi din pata karo.');
  return L.join('\n');
});

auto('wastage-log', 'Wastage log', 'Saaman | kitna kharab | lagat lines - kitna paisa barbaad hua.', v => {
  const L = ['Wastage log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    const c = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q) || isNaN(c)) return;
    rows.push({ n: p[0], q, c, v: q * c });
  });
  if (!rows.length) { L.push('  Format: doodh | 2 | 50   (kitna kharab | lagat)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.v, 0);
  rows.sort((a, b) => b.v - a.v);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' x Rs ' + r.c + ' = Rs ' + r.v));
  L.push('');
  L.push('Total barbaad: Rs ' + tot);
  L.push('Sabse zyada: ' + rows[0].n + '. Iska order kam karo ya jaldi bikwao.');
  L.push('Yaad rakho: kharab hone wala saaman din ke aakhir me sasta bech do - poora doobne se aadha nuksan bhala hai.');
  return L.join('\n');
});

auto('price-list', 'Selling price list', 'Saaman | lagat | margin % lines - bikri ka daam nikaalo.', v => {
  const L = ['Selling price list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const cost = Number(p[1].replace(/[^0-9.]/g, ''));
    const m = Number((p[2] || '20').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost) || !cost) return;
    const margin = isNaN(m) || !m ? 20 : m;
    rows.push({ n: p[0], c: cost, m: margin, s: Math.ceil(cost / (1 - margin / 100)) });
  });
  if (!rows.length) { L.push('  Format: sabun | 25 | 25   (lagat | margin %)'); return L.join('\n'); }
  rows.forEach(r => L.push('  - ' + r.n + ': lagat Rs ' + r.c + ' -> bikri Rs ' + r.s + ' (margin ' + r.m + '%, munafa Rs ' + (r.s - r.c) + ')'));
  L.push('');
  L.push('Yaad rakho: daam poore ank me rakho - chhutte paise ka hisaab rakhna mushkil hota hai.');
  return L.join('\n');
});

auto('daily-total', 'Daily sales total', 'Din | sale lines - best din, average aur kamzori ka din.', v => {
  const L = ['Daily sales total:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const amt = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(amt)) return;
    rows.push({ n: p[0], a: amt });
  });
  if (!rows.length) { L.push('  Format: Somvar | 1800'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.a, 0), avg = tot / rows.length;
  const sorted = rows.slice().sort((a, b) => b.a - a.a);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.a + ' (' + (r.a >= avg ? '+' : '') + Math.round((r.a - avg) / (avg || 1) * 100) + '% average se)'));
  L.push('');
  L.push('Total: Rs ' + tot + ' | roz ka average: Rs ' + Math.round(avg));
  L.push('Best: ' + sorted[0].n + ' (Rs ' + sorted[0].a + ') | sabse kam: ' + sorted[sorted.length - 1].n + ' (Rs ' + sorted[sorted.length - 1].a + ')');
  L.push('Yaad rakho: kam wale din ka kaaran dhoondho - bazaar band tha, barish thi, ya maal khatam?');
  return L.join('\n');
});

auto('discount-impact', 'Discount impact', 'Daam | discount % | kitna bikta lines - kam daam par kitna munafa.', v => {
  const L = ['Discount impact:'], rows = [];
  let cost = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const c = t.match(/^(lagat|cost)\s*\|?\s*([0-9.]+)/i);
    if (c) { cost = Number(c[2]); return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    const disc = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(price) || isNaN(disc)) return;
    rows.push({ n: p[0], price, disc, qty: Number((p[3] || '0').replace(/[^0-9]/g, '')) || 0 });
  });
  if (!rows.length) { L.push('  "lagat | 25" aur phir: plan A | 35 | 10 | 40   (daam | discount % | kitna bikta)'); return L.join('\n'); }
  rows.forEach(r => {
    const newPrice = r.price * (1 - r.disc / 100);
    const perUnit = cost ? newPrice - cost : 0;
    L.push('  - ' + r.n + ': Rs ' + Math.round(newPrice) + ' par ' + r.qty + ' bikta' + (cost ? ' | munafa Rs ' + Math.round(perUnit * r.qty) : ' | total Rs ' + Math.round(newPrice * r.qty)));
  });
  if (cost) {
    const best = rows.slice().sort((a, b) => (b.price * (1 - b.disc / 100) - cost) * b.qty - (a.price * (1 - a.disc / 100) - cost) * a.qty)[0];
    L.push('');
    L.push('Sabse zyada munafa: ' + best.n + '. Discount dene se pehle lagat dekho - kam daam par zyada bikri se nuksan bhi ho sakta hai.');
  }
  return L.join('\n');
});

auto('stock-variance', 'Stock variance', 'Saaman | kitaab me | ginti me lines - kitna farak hai.', v => {
  const L = ['Stock variance:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const book = Number(p[1].replace(/[^0-9.]/g, ''));
    const count = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(book) || isNaN(count)) return;
    rows.push({ n: p[0], b: book, c: count, d: count - book });
  });
  if (!rows.length) { L.push('  Format: sabun | 40 | 37   (kitaab me | ginti me)'); return L.join('\n'); }
  const short = rows.filter(r => r.d < 0), extra = rows.filter(r => r.d > 0);
  rows.forEach(r => L.push('  - ' + r.n + ': kitaab ' + r.b + ', ginti ' + r.c + (r.d === 0 ? ' - barabar' : r.d < 0 ? ' - ' + Math.abs(r.d) + ' KAM' : ' - ' + r.d + ' zyada')));
  L.push('');
  L.push('Kam: ' + short.length + ' | zyada: ' + extra.length + ' | barabar: ' + (rows.length - short.length - extra.length));
  L.push(short.length ? 'Kam wale saaman ki jaanch karo - chori, galat entry ya adhoora bill ho sakta hai.' : 'Koi kami nahi mili.');
  return L.join('\n');
});
;

/* ==== auto47.js ==== */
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
;

/* ==== auto48.js ==== */
/* Zama OS - batch 48: new unique rows #401-#410 (kheti ka hisaab) */
auto('seed-rate', 'Seed rate', 'Kitne acre aur beej ki dar - kitna beej chahiye, kitne ka.', v => {
  const L = ['Seed rate:'];
  let acres = 0, perAcre = 0, price = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(acre|zameen|rakba)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]); return; }
    const p = t.match(/^(beej|seed)\s*\|?\s*([0-9.]+)/i);
    if (p) { perAcre = Number(p[2]); return; }
    const r = t.match(/^(daam|rate|price)\s*\|?\s*([0-9.]+)/i);
    if (r) { price = Number(r[2]); return; }
  });
  if (!acres || !perAcre) { L.push('  "acre | 2", "beej | 8" (kg per acre) lines do. "daam | 60" (per kg) bhi.'); return L.join('\n'); }
  const need = acres * perAcre;
  L.push('  Zameen: ' + acres + ' acre | beej: ' + perAcre + ' kg/acre');
  L.push('  Beej chahiye: ' + need + ' kg');
  L.push('  Bori (50 kg): ' + (Math.round(need / 50 * 10) / 10));
  if (price) L.push('  Kharcha: Rs ' + Math.round(need * price));
  L.push('');
  L.push('Yaad rakho: 5% extra beej rakho - kuch jagah dobara bona pad sakta hai.');
  return L.join('\n');
});

auto('urea-bags', 'Fertiliser bags', 'Acre aur dose - kitni bori khad chahiye.', v => {
  const L = ['Fertiliser bags:'];
  let acres = 0, dose = 0, bag = 45, price = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]); return; }
    const d = t.match(/^(dose|khad|per\s*acre)\s*\|?\s*([0-9.]+)/i);
    if (d) { dose = Number(d[2]); return; }
    const b = t.match(/^(bori|bag)\s*\|?\s*([0-9.]+)/i);
    if (b) { bag = Number(b[2]) || 45; return; }
    const p = t.match(/^(daam|rate|price)\s*\|?\s*([0-9.]+)/i);
    if (p) { price = Number(p[2]); return; }
  });
  if (!acres || !dose) { L.push('  "acre | 2", "dose | 50" (kg per acre) lines do.'); return L.join('\n'); }
  const need = acres * dose;
  L.push('  Zameen: ' + acres + ' acre | dose: ' + dose + ' kg/acre');
  L.push('  Kul khad: ' + need + ' kg');
  L.push('  Bori (' + bag + ' kg): ' + Math.ceil(need / bag));
  if (price) L.push('  Kharcha: Rs ' + Math.round(Math.ceil(need / bag) * price));
  L.push('');
  L.push('Yaad rakho: khad do baar me do - poori ek baar me dena faydemand nahi hota.');
  return L.join('\n');
});

auto('irrigation-plan', 'Irrigation plan', 'Fasal ke din aur paani ka gap - kitni baar paani dena hai.', v => {
  const L = ['Irrigation plan:'];
  let days = 0, gap = 0, first = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days|fasal)\s*\|?\s*([0-9]+)/i);
    if (d) { days = Number(d[2]); return; }
    const g = t.match(/^(gap|paani|interval)\s*\|?\s*([0-9]+)/i);
    if (g) { gap = Number(g[2]); return; }
    const f = t.match(/^(pehla|first)\s*\|?\s*([0-9]+)/i);
    if (f) { first = Number(f[2]); return; }
  });
  if (!days || !gap) { L.push('  "din | 120" (fasal ke din) aur "gap | 12" (kitne din me paani) do.'); return L.join('\n'); }
  const start = first || gap;
  let count = 0;
  L.push('  Fasal: ' + days + ' din | paani ka gap: ' + gap + ' din');
  for (let d = start; d <= days; d += gap) { count++; if (count <= 12) L.push('  Baar ' + count + ': din ' + d); }
  L.push('  Kul: ' + count + ' baar paani');
  L.push('');
  L.push('Yaad rakho: barish ho jaye to gap badha do - paani dena bhi kharcha hai, aur zyada paani se jad sad jati hai.');
  return L.join('\n');
});

auto('yield-estimate', 'Yield estimate', 'Acre aur paidawar - kitna anaj, kitna paisa.', v => {
  const L = ['Yield estimate:'];
  let acres = 0, perAcre = 0, price = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]); return; }
    const p = t.match(/^(paidawar|yield|per\s*acre)\s*\|?\s*([0-9.]+)/i);
    if (p) { perAcre = Number(p[2]); return; }
    const r = t.match(/^(daam|rate|price)\s*\|?\s*([0-9.]+)/i);
    if (r) { price = Number(r[2]); return; }
  });
  if (!acres || !perAcre) { L.push('  "acre | 2", "paidawar | 18" (quintal per acre) lines do.'); return L.join('\n'); }
  const tot = acres * perAcre;
  L.push('  Zameen: ' + acres + ' acre | paidawar: ' + perAcre + ' quintal/acre');
  L.push('  Kul: ' + (Math.round(tot * 10) / 10) + ' quintal (' + Math.round(tot * 100) + ' kg)');
  if (price) {
    L.push('  Rate Rs ' + price + '/quintal -> Rs ' + Math.round(tot * price));
    L.push('  Ghar ke liye 2 quintal nikaal lo to: Rs ' + Math.round(Math.max(0, tot - 2) * price));
  }
  L.push('');
  L.push('Yaad rakho: bori ka vajan khud tolo - mandi me vajan par hi sabse zyada jhagda hota hai.');
  return L.join('\n');
});

auto('crop-cost', 'Crop cost', 'Kharch ki lines aur acre - per acre lagat aur breakeven rate.', v => {
  const L = ['Crop cost:'], rows = [];
  let acres = 1, yieldQ = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]) || 1; return; }
    const y = t.match(/^(paidawar|yield)\s*\|?\s*([0-9.]+)/i);
    if (y) { yieldQ = Number(y[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: beej | 1200   (aur "acre | 2", "paidawar | 18")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Kul kharcha: Rs ' + tot + ' | per acre: Rs ' + Math.round(tot / acres));
  if (yieldQ) L.push('  Breakeven rate: Rs ' + Math.round(tot / (yieldQ * acres)) + ' per quintal (isse kam bika to nuksan)');
  L.push('Sabse bada kharch: ' + rows[0].n + '. Yahan bachat dekho.');
  return L.join('\n');
});

auto('mandi-compare', 'Mandi compare', 'Mandi | rate | doori | kharcha lines - kahan bechna faydemand.', v => {
  const L = ['Mandi compare:'], rows = [];
  let quintal = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const q = t.match(/^(quintal|kitna)\s*\|?\s*([0-9.]+)/i);
    if (q) { quintal = Number(q[2]) || 1; return; }
    const p = t.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const rate = Number(p[1].replace(/[^0-9.]/g, ''));
    const cost = Number((p[3] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(rate)) return;
    rows.push({ n: p[0], rate, km: p[2] || '-', cost: isNaN(cost) ? 0 : cost, net: rate * quintal - (isNaN(cost) ? 0 : cost) });
  });
  if (!rows.length) { L.push('  Format: Akbarpur | 2100 | 12 km | 400   (rate | doori | aane-jaane ka kharcha)'); return L.join('\n'); }
  rows.sort((a, b) => b.net - a.net);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.rate + '/quintal, ' + r.km + ', kharcha Rs ' + r.cost + ' -> net Rs ' + Math.round(r.net)));
  L.push('');
  L.push(quintal + ' quintal par sabse faydemand: ' + rows[0].n + ' (net Rs ' + Math.round(rows[0].net) + ').');
  L.push('Yaad rakho: door mandi ka zyada rate aane-jaane ke kharch se kam pad sakta hai - hisaab karke jao.');
  return L.join('\n');
});

auto('spray-mix', 'Spray mix', 'Tank kitne litre aur dose - kitna dawai daalna hai, kitne tank.', v => {
  const L = ['Spray mix:'];
  let tank = 0, dose = 0, area = 0, perAcre = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const tk = t.match(/^(tank|pichkari)\s*\|?\s*([0-9.]+)/i);
    if (tk) { tank = Number(tk[2]); return; }
    const d = t.match(/^(dose|dawai)\s*\|?\s*([0-9.]+)/i);
    if (d) { dose = Number(d[2]); return; }
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const pa = t.match(/^(per\s*acre|tank\s*per\s*acre)\s*\|?\s*([0-9.]+)/i);
    if (pa) { perAcre = Number(pa[2]); return; }
  });
  if (!tank || !dose) { L.push('  "tank | 15" (litre), "dose | 2" (ml per litre) lines do.'); return L.join('\n'); }
  const ml = tank * dose;
  L.push('  Tank: ' + tank + ' litre | dose: ' + dose + ' ml per litre');
  L.push('  Ek tank me dawai: ' + (Math.round(ml * 10) / 10) + ' ml');
  if (area && perAcre) {
    const tanks = Math.ceil(area * perAcre);
    L.push('  ' + area + ' acre ke liye ' + tanks + ' tank | kul dawai: ' + (Math.round(tanks * ml / 100) / 10) + ' litre');
  }
  L.push('');
  L.push('Yaad rakho: dawai napne ke liye naapne wala cup rakho - andaze se dawai zyada dalne se fasal jal sakti hai.');
  return L.join('\n');
});

auto('plot-area', 'Plot area', 'Lambi aur chaudi (feet me) - kitna area, acre me kitna.', v => {
  const L = ['Plot area:'];
  let len = 0, wid = 0, sides = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(kitni\s*jagah|plots|sides)\s*\|?\s*(\d+)/i);
    if (c) { sides = Number(c[2]); return; }
  });
  if (!len || !wid) { L.push('  "lambi | 60" aur "chaudi | 40" (feet me) likho.'); return L.join('\n'); }
  const sqft = len * wid, sqm = sqft * 0.0929;
  const plots = sides || 1;
  L.push('  ' + len + ' x ' + wid + ' feet = ' + sqft + ' sq feet');
  L.push('  Sq metre: ' + (Math.round(sqm * 10) / 10) + ' | acre: ' + (Math.round(sqft / 43560 * 1000) / 1000));
  if (plots > 1) L.push('  ' + plots + ' barabar hisse: har hissa ' + Math.round(sqft / plots) + ' sq feet');
  L.push('');
  L.push('Yaad rakho: gaon me bigha ka naap jagah-jagah alag hota hai - kharid-bikri me patwari se likha naap hi maano.');
  return L.join('\n');
});

auto('sowing-window', 'Sowing to harvest', 'Bone ki tareekh aur fasal ke din - katai kab.', v => {
  const L = ['Sowing to harvest:'];
  let days = 0, date = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days|fasal)\s*\|?\s*([0-9]+)/i);
    if (d) { days = Number(d[2]); return; }
    const m = t.match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);
    if (m) { date = m[0]; return; }
  });
  if (!days || !date) { L.push('  "din | 120" aur bone ki tareekh likho, jaise: 15/11/2026'); return L.join('\n'); }
  const parts = date.split(/[\/.-]/).map(Number);
  let d = parts[0], mo = parts[1] - 1;
  let y = parts[2] ? (parts[2] < 100 ? 2000 + parts[2] : parts[2]) : new Date().getFullYear();
  const start = new Date(y, mo, d);
  const end = new Date(start.getTime() + days * 86400000);
  const mid = new Date(start.getTime() + Math.round(days / 2) * 86400000);
  const fmt = x => x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear();
  L.push('  Bona: ' + fmt(start) + ' | fasal: ' + days + ' din');
  L.push('  Katai lagbhag: ' + fmt(end));
  L.push('  Beech ka paani/khad ka waqt: ' + fmt(mid) + ' ke aas-paas');
  L.push('');
  L.push('Yaad rakho: mausam ke hisaab se 7-10 din aage-peeche ho sakta hai - fasal dekh kar faisla karo, sirf tareekh par nahi.');
  return L.join('\n');
});

auto('labour-cost', 'Labour cost', 'Kitne mazdoor, din ka kiraya, kitne din - total aur per acre.', v => {
  const L = ['Labour cost:'];
  let workers = 0, wage = 0, days = 0, acres = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const w = t.match(/^(mazdoor|labour|log)\s*\|?\s*(\d+)/i);
    if (w) { workers = Number(w[2]); return; }
    const g = t.match(/^(kiraya|wage|din\s*ka)\s*\|?\s*([0-9.]+)/i);
    if (g) { wage = Number(g[2]); return; }
    const d = t.match(/^(din|days)\s*\|?\s*([0-9.]+)/i);
    if (d) { days = Number(d[2]); return; }
    const a = t.match(/^(acre|zameen)\s*\|?\s*([0-9.]+)/i);
    if (a) { acres = Number(a[2]); return; }
  });
  if (!workers || !wage || !days) { L.push('  "mazdoor | 6", "kiraya | 400", "din | 2" lines do.'); return L.join('\n'); }
  const tot = workers * wage * days;
  L.push('  ' + workers + ' mazdoor x Rs ' + wage + ' x ' + days + ' din');
  L.push('  Total: Rs ' + tot);
  if (acres) L.push('  Per acre: Rs ' + Math.round(tot / acres));
  L.push('  Ek mazdoor ka hissa: Rs ' + Math.round(tot / workers));
  L.push('');
  L.push('Yaad rakho: kaam ke baad turant paisa do aur khana-paani ka intezaam rakho - agali baar wahi log aate hain.');
  return L.join('\n');
});
;

/* ==== auto49.js ==== */
/* Zama OS - batch 49: new unique rows #411-#420 (ghar banane ka hisaab) */
auto('paint-litres', 'Paint litres', 'Kamre ka naap aur coat - kitna paint chahiye.', v => {
  const L = ['Paint litres:'];
  let len = 0, wid = 0, hgt = 10, coats = 2, area = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(unchai|height)\s*\|?\s*([0-9.]+)/i);
    if (c) { hgt = Number(c[2]); return; }
    const d = t.match(/^(coat|coats)\s*\|?\s*(\d+)/i);
    if (d) { coats = Number(d[2]) || 2; return; }
    const e = t.match(/^(area|jagah)\s*\|?\s*([0-9.]+)/i);
    if (e) { area = Number(e[2]); return; }
  });
  if (len && wid) {
    const wall = 2 * (len + wid) * hgt;
    area = wall + (len * wid);
    L.push('  Kamra: ' + len + ' x ' + wid + ' x ' + hgt + ' feet');
    L.push('  Deewar: ' + Math.round(wall) + ' sq ft | chhat: ' + Math.round(len * wid) + ' sq ft');
  }
  if (!area) { L.push('  Kamre ka naap do (lambi | 12, chaudi | 10, unchai | 10) ya seedha "area | 500" (sq ft).'); return L.join('\n'); }
  const paintable = area * 0.85;
  const litres = paintable * coats / 120;
  L.push('  Paint hone wali jagah: ' + Math.round(paintable) + ' sq ft (khidki-darwaza chhod kar)');
  L.push('  ' + coats + ' coat ke liye: ' + (Math.round(litres * 10) / 10) + ' litre');
  L.push('  Botal (4 litre): ' + Math.ceil(litres / 4) + ' | (10 litre): ' + Math.ceil(litres / 10));
  L.push('');
  L.push('Yaad rakho: putty aur primer alag se lagta hai - sirf paint ka hisaab kaafi nahi hota.');
  return L.join('\n');
});

auto('tile-count', 'Tile count', 'Jagah ka naap aur tile ka size - kitni tile chahiye.', v => {
  const L = ['Tile count:'];
  let area = 0, len = 0, wid = 0, tw = 0, th = 0, waste = 8;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(area|jagah|floor)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const b = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (b) { len = Number(b[2]); return; }
    const c = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (c) { wid = Number(c[2]); return; }
    const d = t.match(/^(tile)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (d) { tw = Number(d[2]); th = Number(d[3]); return; }
    const e = t.match(/^(waste|extra)\s*\|?\s*(\d+)/i);
    if (e) { waste = Number(e[2]); return; }
  });
  if (!area && len && wid) area = len * wid;
  if (!area || !tw || !th) { L.push('  "lambi | 10", "chaudi | 8", "tile | 2 x 2" (feet) lines do.'); return L.join('\n'); }
  const per = tw * th;
  const base = area / per;
  const total = Math.ceil(base * (1 + waste / 100));
  L.push('  Jagah: ' + area + ' sq ft | tile: ' + tw + ' x ' + th + ' feet (' + per + ' sq ft)');
  L.push('  Bina waste: ' + Math.ceil(base) + ' tile');
  L.push('  ' + waste + '% waste ke saath: ' + total + ' tile');
  L.push('  Box (4 tile): ' + Math.ceil(total / 4));
  L.push('');
  L.push('Yaad rakho: katai aur tootne ke liye 8-10% extra lo - baad me wahi tile milna mushkil hota hai.');
  return L.join('\n');
});

auto('cement-bags', 'Cement bags', 'Kaam ka naap aur mix - kitni bori cement aur kitni ret.', v => {
  const L = ['Cement bags:'];
  let vol = 0, ratio = '1:4', area = 0, thick = 4;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const vv = t.match(/^(volume|ghana)\s*\|?\s*([0-9.]+)/i);
    if (vv) { vol = Number(vv[2]); return; }
    const r = t.match(/^(mix|ratio)\s*\|?\s*([0-9:.]+)/i);
    if (r) { ratio = r[2]; return; }
    const a = t.match(/^(area|jagah)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const th = t.match(/^(motai|thickness)\s*\|?\s*([0-9.]+)/i);
    if (th) { thick = Number(th[2]); return; }
  });
  if (area && !vol) vol = area * (thick / 12) / 35.3;
  if (!vol) { L.push('  "volume | 100" (cubic feet) ya "area | 200" + "motai | 4" (inch) do.'); return L.join('\n'); }
  const parts = ratio.split(':').map(Number);
  const cementPart = parts[0] || 1, sandPart = parts[1] || 4;
  const dry = vol * 1.54;
  const cementVol = dry * cementPart / (cementPart + sandPart + (parts[2] || 0));
  const bags = cementVol / 1.226;
  L.push('  Kaam: ' + (Math.round(vol * 100) / 100) + ' cubic feet | mix ' + ratio);
  L.push('  Cement: ' + Math.ceil(bags) + ' bori (50 kg)');
  L.push('  Ret: ' + (Math.round(vol * sandPart / (cementPart + sandPart) * 10) / 10) + ' cubic feet');
  L.push('');
  L.push('Yaad rakho: bori ki ginti se zyada mix ka naap maayne rakhta hai - mistri se ratio confirm kar lo.');
  return L.join('\n');
});

auto('brick-count', 'Brick count', 'Deewar ka naap - kitni eent chahiye.', v => {
  const L = ['Brick count:'];
  let area = 0, len = 0, hgt = 0, thick = 9, waste = 5;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(area|jagah)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const b = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (b) { len = Number(b[2]); return; }
    const c = t.match(/^(unchai|height)\s*\|?\s*([0-9.]+)/i);
    if (c) { hgt = Number(c[2]); return; }
    const d = t.match(/^(motai|thickness|deewar)\s*\|?\s*([0-9.]+)/i);
    if (d) { thick = Number(d[2]); return; }
    const e = t.match(/^(waste|extra)\s*\|?\s*(\d+)/i);
    if (e) { waste = Number(e[2]); return; }
  });
  if (!area && len && hgt) area = len * hgt;
  if (!area) { L.push('  "lambi | 20", "unchai | 10" (feet) aur "motai | 9" (inch) do.'); return L.join('\n'); }
  const perSqft = thick >= 9 ? 13.5 : 6.75;
  const bricks = Math.ceil(area * perSqft * (1 + waste / 100));
  L.push('  Deewar: ' + area + ' sq ft | motai: ' + thick + ' inch');
  L.push('  Eent: ' + bricks + ' (' + waste + '% extra ke saath)');
  L.push('  1000 eent ke hisaab se: ' + (Math.round(bricks / 100) / 10) + ' hazaar');
  L.push('  Cement (lagbhag): ' + Math.ceil(area * 0.03) + ' bori');
  L.push('');
  L.push('Yaad rakho: eent ka naap jagah-jagah alag hota hai - mangane se pehle 10 eent naap kar dekho.');
  return L.join('\n');
});

auto('wall-area', 'Wall area', 'Kamre ka naap aur darwaze-khidki - paint karne wali deewar.', v => {
  const L = ['Wall area:'];
  let len = 0, wid = 0, hgt = 10, doors = 1, windows = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(unchai|height)\s*\|?\s*([0-9.]+)/i);
    if (c) { hgt = Number(c[2]); return; }
    const d = t.match(/^(darwaza|door)\s*\|?\s*(\d+)/i);
    if (d) { doors = Number(d[2]); return; }
    const e = t.match(/^(khidki|window)\s*\|?\s*(\d+)/i);
    if (e) { windows = Number(e[2]); return; }
  });
  if (!len || !wid) { L.push('  "lambi | 12", "chaudi | 10", "unchai | 10" (feet) lines do.'); return L.join('\n'); }
  const gross = 2 * (len + wid) * hgt;
  const cuts = doors * 21 + windows * 12;
  L.push('  Kamra: ' + len + ' x ' + wid + ' x ' + hgt + ' feet');
  L.push('  Chaaron deewar: ' + Math.round(gross) + ' sq ft');
  L.push('  Darwaza (' + doors + ') aur khidki (' + windows + ') ghata kar: ' + Math.round(gross - cuts) + ' sq ft');
  L.push('  Chhat alag: ' + Math.round(len * wid) + ' sq ft');
  L.push('');
  L.push('Yaad rakho: deewar ka naap lete waqt almari ke peeche ki jagah bhi ginti me lo - paint wahan bhi lagta hai.');
  return L.join('\n');
});

auto('plaster-sand', 'Plaster material', 'Plaster ka area aur motai - cement aur ret.', v => {
  const L = ['Plaster material:'];
  let area = 0, thick = 12, ratio = 6;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(area|jagah)\s*\|?\s*([0-9.]+)/i);
    if (a) { area = Number(a[2]); return; }
    const b = t.match(/^(motai|thickness)\s*\|?\s*([0-9.]+)/i);
    if (b) { thick = Number(b[2]); return; }
    const c = t.match(/^(ratio|mix)\s*\|?\s*(\d+)/i);
    if (c) { ratio = Number(c[2]) || 6; return; }
  });
  if (!area) { L.push('  "area | 500" (sq ft), "motai | 12" (mm) aur "ratio | 6" (1:6) do.'); return L.join('\n'); }
  const vol = area * (thick / 1000) * 0.0929 * 35.3 * 1.3;
  const cementVol = vol / (1 + ratio);
  const bags = cementVol / 1.226;
  L.push('  Area: ' + area + ' sq ft | motai: ' + thick + ' mm | mix 1:' + ratio);
  L.push('  Cement: ' + Math.ceil(bags) + ' bori');
  L.push('  Ret: ' + (Math.round(vol * ratio / (1 + ratio) * 10) / 10) + ' cubic feet (' + Math.ceil(vol * ratio / (1 + ratio) / 100 * 10) / 10 + ' trolley)');
  L.push('');
  L.push('Yaad rakho: plaster se pehle deewar par paani chhidko - sukhi deewar par plaster tod deta hai.');
  return L.join('\n');
});

auto('room-fit', 'Room fit check', 'Kamre ka naap aur saaman - andar aayega ya nahi.', v => {
  const L = ['Room fit check:'];
  let len = 0, wid = 0;
  const items = [];
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const l2 = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const w2 = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(l2) || isNaN(w2)) return;
    items.push({ n: p[0], l: l2, w: w2 });
  });
  if (!len || !wid || !items.length) { L.push('  "lambi | 10", "chaudi | 8" aur phir: palang | 6 | 4'); return L.join('\n'); }
  const area = len * wid;
  let used = 0;
  L.push('  Kamra: ' + len + ' x ' + wid + ' feet (' + area + ' sq ft)');
  items.forEach(it => {
    const a = it.l * it.w;
    used += a;
    const fits = it.l <= Math.max(len, wid) && it.w <= Math.min(len, wid);
    L.push('  - ' + it.n + ' (' + it.l + ' x ' + it.w + '): ' + (fits ? 'deewar ke saath aayega' : 'seedha nahi aayega - ghumana padega ya bahar'));
  });
  L.push('');
  L.push('Saaman ka area: ' + used + ' sq ft (' + Math.round(used / area * 100) + '% kamre ka)');
  L.push(used / area > 0.6 ? 'Bahut bhara hoga - chalne ki jagah kam bachegi. Ek cheez hatao.' : 'Chalne ki jagah bachegi.');
  return L.join('\n');
});

auto('pipe-length', 'Pipe length', 'Kitni doori aur fittings - kitni pipe chahiye.', v => {
  const L = ['Pipe length:'];
  let run = 0, fittings = 0, perPiece = 10, waste = 10;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(doori|run|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { run = Number(a[2]); return; }
    const b = t.match(/^(fittings|mod|joint)\s*\|?\s*(\d+)/i);
    if (b) { fittings = Number(b[2]); return; }
    const c = t.match(/^(piece|pipe)\s*\|?\s*([0-9.]+)/i);
    if (c) { perPiece = Number(c[2]) || 10; return; }
    const d = t.match(/^(waste|extra)\s*\|?\s*(\d+)/i);
    if (d) { waste = Number(d[2]); return; }
  });
  if (!run) { L.push('  "doori | 40" (feet) aur "fittings | 6" lines do.'); return L.join('\n'); }
  const total = run * (1 + waste / 100);
  L.push('  Doori: ' + run + ' feet | fittings: ' + fittings + ' | ' + waste + '% extra');
  L.push('  Pipe chahiye: ' + (Math.round(total * 10) / 10) + ' feet');
  L.push('  ' + perPiece + ' feet ki pipe: ' + Math.ceil(total / perPiece) + ' piece');
  L.push('  Mod/joint: ' + (fittings || Math.ceil(run / 8)) + ' (aur 2 extra)');
  L.push('');
  L.push('Yaad rakho: har mod par pipe thoda kam padta hai - naap ke waqt mod ki jagah bhi ginti me lo.');
  return L.join('\n');
});

auto('wiring-points', 'Wiring points', 'Kamre aur har kamre me kitne point - kul point aur wire.', v => {
  const L = ['Wiring points:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], c: n });
  });
  if (!rows.length) { L.push('  Format: kamra | 4   (kitne point)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.c + ' point'));
  L.push('');
  L.push('Kul point: ' + tot);
  L.push('Wire lagbhag: ' + Math.round(tot * 8) + ' metre (ek point par 8 metre hisaab se)');
  L.push('Switch board: ' + Math.ceil(tot / 3) + ' | switch: ' + tot);
  L.push('');
  L.push('Yaad rakho: har kamre me ek extra point chhod do - baad me cooler ya charger ke liye kaam aata hai.');
  return L.join('\n');
});

auto('labour-days', 'Labour days', 'Kaam ka naap aur ek din me kitna hota hai - kitne din lagega.', v => {
  const L = ['Labour days:'], rows = [];
  const rates = { 'paint': 120, 'plaster': 100, 'tile': 60, 'eent': 40, 'brick': 40, 'cement': 30 };
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q)) return;
    const key = Object.keys(rates).find(k => p[0].toLowerCase().includes(k));
    const perDay = Number((p[2] || '').replace(/[^0-9.]/g, '')) || (key ? rates[key] : 80);
    rows.push({ n: p[0], q, per: perDay, days: q / perDay });
  });
  if (!rows.length) { L.push('  Format: paint 500 sq ft | 500 | 120   (kaam | naap | ek din me kitna)'); return L.join('\n'); }
  let tot = 0;
  rows.forEach(r => { tot += r.days; L.push('  - ' + r.n + ': ' + r.q + ' / ' + r.per + ' per din = ' + Math.ceil(r.days) + ' din'); });
  L.push('');
  L.push('Kul: ' + Math.ceil(tot) + ' din (ek mazdoor)');
  L.push('2 mazdoor: ' + Math.ceil(tot / 2) + ' din | 3 mazdoor: ' + Math.ceil(tot / 3) + ' din');
  L.push('Yaad rakho: mazdoor jitne zyada, kaam utna hi tez nahi hota - chhoti jagah me 2 se zyada nahi lagao.');
  return L.join('\n');
});
;

/* ==== auto50.js ==== */
/* Zama OS - batch 50: new unique rows #421-#430 (kaam aur naukri) */
auto('resume-draft', 'Resume draft', 'Naam, padhai, kaam, skill lines - saaf resume ka draft.', v => {
  const L = [];
  let name = '', cls = '', phone = '', place = '';
  const edu = [], work = [], skills = [];
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.split('|').map(s => s.trim());
    if (p.length === 2) {
      const k = p[0].toLowerCase();
      if (/naam|name/.test(k)) { name = p[1]; return; }
      if (/padhai|class|school/.test(k)) { cls = p[1]; return; }
      if (/mobile|phone|number/.test(k)) { phone = p[1]; return; }
      if (/gaon|city|pata|address/.test(k)) { place = p[1]; return; }
      if (/kaam|job|experience/.test(k)) { work.push(p[1]); return; }
      if (/skill|hunur/.test(k)) { skills.push(p[1]); return; }
      edu.push(p[0] + ' - ' + p[1]);
      return;
    }
    if (/^skill/i.test(t)) { t.replace(/^skill[s]?\s*:?\s*/i, '').split(',').forEach(s => { if (s.trim()) skills.push(s.trim()); }); return; }
    if (/^kaam/i.test(t)) { skills.push(t.replace(/^kaam\s*:?\s*/i, '')); return; }
    edu.push(t);
  });
  if (!name) { L.push('  "naam | Mohd Zama" jaisi lines likho. "padhai | Class 10", "skill | computer, typing" bhi.'); return L.join('\n'); }
  L.push(name);
  if (place) L.push(place);
  if (phone) L.push('Mobile: ' + phone);
  L.push('');
  L.push('PADHAI');
  (edu.length ? edu : [cls || 'Class 10']).forEach(x => L.push('- ' + x));
  if (work.length) { L.push(''); L.push('KAAM KA TAJURBA'); work.forEach(x => L.push('- ' + x)); }
  if (skills.length) { L.push(''); L.push('HUNUR'); skills.forEach(x => L.push('- ' + x)); }
  L.push('');
  L.push('Ye draft hai - apne naam, number aur sach likho. Resume me jhooth kabhi mat likho, baat me pakda jata hai.');
  return L.join('\n');
});

auto('app-tracker', 'Application tracker', 'Company | kaam | kitne din pehle lines - kahan jawab aana baaki hai.', v => {
  const L = ['Application tracker:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const days = Number(p[2].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(days)) return;
    rows.push({ c: p[0], r: p[1] || '-', d: days, s: (p[3] || '').toLowerCase() });
  });
  if (!rows.length) { L.push('  Format: Sharma Traders | helper | 6 | jawab nahi'); return L.join('\n'); }
  rows.sort((a, b) => b.d - a.d);
  const waiting = rows.filter(r => !/haan|mil|select|chhod|no/.test(r.s));
  rows.forEach(r => L.push('  - ' + r.c + ' (' + r.r + '): ' + r.d + ' din' + (r.s ? ' | ' + r.s : ' | jawab nahi')));
  L.push('');
  L.push('Kul: ' + rows.length + ' | jawab ka intezaar: ' + waiting.length);
  const old = waiting.filter(r => r.d >= 7);
  if (old.length) L.push(old.length + ' jagah 7 din se zyada ho gaye - ek baar phone karke pooch lo.');
  L.push('Yaad rakho: hafte me ek baar sabko yaad dilao - bhool jane se kaam nahi milta.');
  return L.join('\n');
});

auto('interview-checklist', 'Interview checklist', 'Kaam ka type - kya taiyar karo, kya le jao.', v => {
  const L = ['Interview checklist:'];
  const raw = lines(v).join(' ').toLowerCase();
  const kind = /dukaan|shop|sales|counter/.test(raw) ? 'dukaan' : /computer|typing|data|office/.test(raw) ? 'office' : /school|tuition|padha/.test(raw) ? 'padhai' : '';
  const base = ['Apne baare me 2 minute bolne ki taiyari', 'Kaam kyun chahiye - saaf jawab', 'Pichli padhai ya kaam ki baat', 'Sawaal jo unse poochne hain', 'Mobile silent, saaf kapde', '20 minute pehle pahunchna'];
  const extra = kind === 'dukaan' ? ['Grahak se baat karne ka tareeka', 'Hisaab aur ginti ka abhyas', 'Dukaan ka samay aur chhutti poochna'] : kind === 'office' ? ['Typing speed batao', 'Computer me kya aata hai - list', 'Email likhne ka sample'] : kind === 'padhai' ? ['Kaunsi class padha sakte ho', 'Ek topic 5 minute me samjhao', 'Bachchon se kaise baat karoge'] : ['Kaam ke ghante poochna', 'Paisa kab milega - poochna', 'Kaam kya hoga - likhwa lo'];
  const docs = ['Aadhaar card', 'Passport photo 2', 'Marksheet ki copy', 'Ek pen aur copy'];
  L.push('  ' + (kind ? kind + ' ke kaam ke liye' : 'Aam taiyari'));
  base.concat(extra).forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  L.push('  Saath le jao:');
  docs.forEach(x => L.push('  [ ] ' + x));
  L.push('');
  L.push('Yaad rakho: "mujhe kuch nahi aata, par seekh lunga" kehna kamzori nahi - sach bolna sabse zyada kaam aata hai.');
  return L.join('\n');
});

auto('skill-gap', 'Skill gap', 'Kaam ke liye chahiye | mujhme hai lines - kya seekhna hai.', v => {
  const L = ['Skill gap:'];
  const need = [], have = [];
  let inHave = false;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    if (/^(mere|mujhme|hai)\b/i.test(t) && !t.includes('|')) { inHave = true; return; }
    if (inHave) { t.split('|').forEach(x => { if (x.trim()) have.push(x.trim().toLowerCase()); }); return; }
    t.split('|').forEach(x => { if (x.trim()) need.push(x.trim()); });
  });
  if (!need.length) { L.push('  Pehle chahiye wali skill likho, phir "mere paas" line, phir jo aati hai.'); return L.join('\n'); }
  const missing = need.filter(n => !have.some(h => h.includes(n.toLowerCase()) || n.toLowerCase().includes(h)));
  L.push('  Chahiye: ' + need.length + ' | hai: ' + (need.length - missing.length));
  if (missing.length) { L.push('  Seekhna hai:'); missing.forEach(m => L.push('    - ' + m)); }
  else L.push('  Sab skill hai - confidence se apply karo.');
  L.push('');
  L.push(missing.length ? 'Sabse pehle ' + missing[0] + ' - 15 din roz 1 ghanta kaafi hai basic seekhne ke liye.' : 'Ab sirf apply karna baaki hai.');
  return L.join('\n');
});

auto('wage-compare', 'Two jobs compare', 'Kaam | mahine ka paisa | roz ghante | aane-jaane ka kharcha - per ghanta hisaab.', v => {
  const L = ['Two jobs compare:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 4) return;
    const pay = Number(p[1].replace(/[^0-9.]/g, ''));
    const hours = Number(p[2].replace(/[^0-9.]/g, ''));
    const cost = Number((p[3] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(pay) || !hours) return;
    const days = 26;
    const net = pay - (isNaN(cost) ? 0 : cost);
    rows.push({ n: p[0], pay, hours, cost: isNaN(cost) ? 0 : cost, net, perHour: net / (hours * days) });
  });
  if (!rows.length) { L.push('  Format: Sharma Traders | 9000 | 9 | 600   (paisa | roz ghante | mahine ka kharcha)'); return L.join('\n'); }
  rows.sort((a, b) => b.perHour - a.perHour);
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.pay + ' - kharcha Rs ' + r.cost + ' = Rs ' + r.net + ' | ' + r.hours + ' ghanta roz = Rs ' + (Math.round(r.perHour * 10) / 10) + ' per ghanta'));
  L.push('');
  L.push('Per ghanta sabse behtar: ' + rows[0].n + '. Yaad rakho: kam ghante wali naukri me padhai ka waqt milta hai - wo bhi hisaab me lo.');
  return L.join('\n');
});

auto('travel-to-work', 'Travel to work cost', 'Doori, kiraya aur kamai - mahine ka safar aur uska hissa.', v => {
  const L = ['Travel to work cost:'];
  let fare = 0, days = 26, salary = 0, km = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(kiraya|fare|aana|jana)\s*\|?\s*([0-9.]+)/i);
    if (a) { fare = Number(a[2]); return; }
    const b = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (b) { days = Number(b[2]) || 26; return; }
    const c = t.match(/^(kamai|salary|tankha)\s*\|?\s*([0-9.]+)/i);
    if (c) { salary = Number(c[2]); return; }
    const d = t.match(/^(doori|km)\s*\|?\s*([0-9.]+)/i);
    if (d) { km = Number(d[2]); return; }
  });
  if (!fare) { L.push('  "kiraya | 30" (ek taraf) aur "kamai | 9000" lines do.'); return L.join('\n'); }
  const month = fare * 2 * days;
  L.push('  Ek taraf: Rs ' + fare + ' | din: ' + days);
  L.push('  Mahine ka safar: Rs ' + month);
  if (km) L.push('  Doori: ' + km + ' km ek taraf | mahine me ' + km * 2 * days + ' km');
  if (salary) L.push('  Kamai ka ' + Math.round(month / salary * 100) + '% sirf aane-jaane me');
  L.push('');
  L.push('Yaad rakho: mahine ka pass lene se 20-30% bach jata hai - bus wale se ek baar pooch lo.');
  return L.join('\n');
});

auto('call-script', 'Phone call script', 'Kaam ka type - phone par kya bolna hai, tayyar script.', v => {
  const L = ['Phone call script:'];
  const raw = lines(v).join(' ').toLowerCase();
  const kind = /dukaan|shop|helper/.test(raw) ? 'dukaan' : /tuition|padha|school/.test(raw) ? 'padhai' : /computer|office|data/.test(raw) ? 'office' : 'aam';
  L.push('  ' + kind + ' ke liye:');
  L.push('  1. "Assalamu alaikum, mera naam [naam] hai."');
  L.push('  2. "Aapke yahan kaam ki zaroorat thi - kya abhi khaali jagah hai?"');
  if (kind === 'dukaan') L.push('  3. "Main dukaan ka kaam, saaman rakhna aur grahak se baat kar sakta hoon."');
  else if (kind === 'padhai') L.push('  3. "Main class 10 tak padha hoon, bachchon ko padha sakta hoon."');
  else if (kind === 'office') L.push('  3. "Computer aur typing aati hai, hisaab rakh sakta hoon."');
  else L.push('  3. "Main mehnat karne ko taiyar hoon aur seekhne ka mann hai."');
  L.push('  4. "Kab aa kar baat kar sakta hoon?"');
  L.push('  5. "Shukriya, main [din] aa jaunga."');
  L.push('');
  L.push('Call se pehle: naam, umar, padhai aur kaam ka waqt likh lo. Shor ki jagah se call karo, dheere aur saaf bolo.');
  return L.join('\n');
});

auto('work-shift-plan', 'Duty shift plan', 'Kaam ke ghante aur aaram - hafte ka schedule.', v => {
  const L = ['Duty shift plan:'];
  let start = '09:00', hours = 9, days = 6, off = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const s = t.match(/^(shuru|start)\s*\|?\s*([0-9]{1,2})[:.]([0-9]{2})/i);
    if (s) { start = s[2].padStart(2, '0') + ':' + s[3]; return; }
    const h = t.match(/^(ghante|hours)\s*\|?\s*([0-9.]+)/i);
    if (h) { hours = Number(h[2]); return; }
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 6; return; }
    const o = t.match(/^(chhutti|off)\s*\|?\s*(.+)/i);
    if (o) { off = o[2]; return; }
  });
  const [sh, sm] = start.split(':').map(Number);
  const end = sh * 60 + sm + hours * 60;
  const fmt = m => String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((m % 60) + 60) % 60).padStart(2, '0');
  L.push('  Duty: ' + start + ' se ' + fmt(end) + ' (' + hours + ' ghanta)');
  L.push('  Hafte me: ' + days + ' din' + (off ? ' | chhutti: ' + off : ''));
  L.push('  Hafte ke ghante: ' + hours * days);
  L.push('  Ghar pahunch kar aaram: ' + fmt(end + 30) + ' ke baad');
  L.push('  Sone ka waqt (7 ghanta neend): ' + fmt(end + 30 + 60 * 3) + ' ke aas-paas');
  L.push('');
  L.push('Yaad rakho: ' + (hours * days > 48 ? 'hafte me ' + hours * days + ' ghante zyada hai - ek din ki chhutti ki baat karo.' : 'ghante theek hain, neend poori rakho.'));
  return L.join('\n');
});

auto('overtime-calc', 'Overtime pay', 'Ghante, rate aur extra ka guna - kitna banta hai.', v => {
  const L = ['Overtime pay:'];
  let rate = 0, extra = 0, mult = 1.5, days = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const r = t.match(/^(rate|ghante\s*ka|per\s*hour)\s*\|?\s*([0-9.]+)/i);
    if (r) { rate = Number(r[2]); return; }
    const e = t.match(/^(extra|overtime|upar)\s*\|?\s*([0-9.]+)/i);
    if (e) { extra = Number(e[2]); return; }
    const m = t.match(/^(guna|multiplier|duna)\s*\|?\s*([0-9.]+)/i);
    if (m) { mult = Number(m[2]) || 1.5; return; }
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 1; return; }
  });
  if (!rate || !extra) { L.push('  "rate | 60" (ghante ka), "extra | 3" (extra ghante) lines do.'); return L.join('\n'); }
  const normal = rate * extra * days;
  const withMult = normal * mult;
  L.push('  Ghante ka: Rs ' + rate + ' | extra ghante: ' + extra + (days > 1 ? ' x ' + days + ' din' : ''));
  L.push('  Normal hisaab: Rs ' + normal);
  L.push('  ' + mult + 'x guna ke saath: Rs ' + Math.round(withMult));
  L.push('  Fark: Rs ' + Math.round(withMult - normal));
  L.push('');
  L.push('Yaad rakho: overtime ka rate pehle se likhwa lo - baad me "aisa hi hota hai" keh kar kam de dete hain.');
  return L.join('\n');
});

auto('experience-log', 'Experience log', 'Kaam | kitne mahine lines - form bharne ke liye kul tajurba.', v => {
  const L = ['Experience log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const months = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(months)) return;
    rows.push({ n: p[0], m: months });
  });
  if (!rows.length) { L.push('  Format: Sharma Traders (helper) | 8'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.m, 0);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.m + ' mahine'));
  L.push('');
  L.push('Kul tajurba: ' + tot + ' mahine (' + (Math.round(tot / 12 * 10) / 10) + ' saal)');
  L.push('Form me likho: ' + Math.floor(tot / 12) + ' saal ' + (tot % 12) + ' mahina');
  L.push('Yaad rakho: har kaam ka tajurba ginti me aata hai - dukaan ka kaam bhi grahak se baat karna sikhata hai.');
  return L.join('\n');
});
;

/* ==== auto51.js ==== */
/* Zama OS - batch 51: new unique rows #431-#440 (bachat aur byaaj) */
auto('rd-maturity', 'RD maturity', 'Roz/mahine kitna jama aur kitne mahine - byaaj ke saath kitna milega.', v => {
  const L = ['RD maturity:'];
  let monthly = 0, months = 0, rate = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(jama|monthly|mahina\s*paisa|rd)\s*\|?\s*([0-9.]+)/i);
    if (a) { monthly = Number(a[2]); return; }
    const b = t.match(/^(mahine|months|kitne)\s*\|?\s*(\d+)/i);
    if (b) { months = Number(b[2]); return; }
    const c = t.match(/^(byaaj|rate|interest)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
  });
  if (!monthly || !months) { L.push('  "jama | 500" (mahine ka), "mahine | 24", "byaaj | 6.5" (%) lines do.'); return L.join('\n'); }
  const r = rate / 1200;
  let total = 0;
  for (let i = 0; i < months; i++) total += monthly * Math.pow(1 + r, months - i);
  const invested = monthly * months;
  L.push('  Har mahine: Rs ' + monthly + ' x ' + months + ' mahine = Rs ' + invested);
  L.push('  Byaaj ' + rate + '% par maturity: Rs ' + Math.round(total));
  L.push('  Munafa: Rs ' + Math.round(total - invested));
  L.push('');
  L.push('Yaad rakho: RD me byaaj chhota lagta hai par paisa bachta hai - ghante me nikaalne ki aadat chhoot jati hai.');
  return L.join('\n');
});

auto('compound-growth', 'Compound growth', 'Paisa, byaaj aur saal - chakravridhi se kitna banega.', v => {
  const L = ['Compound growth:'];
  let amount = 0, rate = 0, years = 0, times = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(paisa|amount|rakam)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate|interest)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (c) { years = Number(c[2]); return; }
    const d = t.match(/^(baar|times|kitni\s*baar)\s*\|?\s*(\d+)/i);
    if (d) { times = Number(d[2]) || 1; return; }
  });
  if (!amount || !rate || !years) { L.push('  "paisa | 10000", "byaaj | 8", "saal | 5" lines do. "baar | 4" (saal me kitni baar byaaj judta hai) bhi.'); return L.join('\n'); }
  const final = amount * Math.pow(1 + rate / (100 * times), times * years);
  const simple = amount * (1 + rate * years / 100);
  L.push('  Paisa: Rs ' + amount + ' | byaaj: ' + rate + '% | saal: ' + years);
  L.push('  Chakravridhi se: Rs ' + Math.round(final));
  L.push('  Sadharan byaaj se: Rs ' + Math.round(simple));
  L.push('  Fark: Rs ' + Math.round(final - simple));
  L.push('');
  L.push('Yaad rakho: jitna lamba samay, utna bada fark - 10 saal me chakravridhi sadharan se kaafi aage nikal jata hai.');
  return L.join('\n');
});

auto('sip-estimate', 'Monthly investment growth', 'Har mahine kitna lagana hai aur kitne saal - anumanit paisa.', v => {
  const L = ['Monthly investment growth:'];
  let monthly = 0, years = 0, rate = 12;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(mahine|monthly|sip)\s*\|?\s*([0-9.]+)/i);
    if (a) { monthly = Number(a[2]); return; }
    const b = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (b) { years = Number(b[2]); return; }
    const c = t.match(/^(byaaj|return|rate)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
  });
  if (!monthly || !years) { L.push('  "mahine | 500", "saal | 10", "byaaj | 12" lines do.'); return L.join('\n'); }
  const r = rate / 1200, n = years * 12;
  const fv = monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  const invested = monthly * n;
  L.push('  Har mahine: Rs ' + monthly + ' | saal: ' + years + ' | byaaj: ' + rate + '%');
  L.push('  Lagaya: Rs ' + invested);
  L.push('  Ban sakta hai: Rs ' + Math.round(fv));
  L.push('  Munafa: Rs ' + Math.round(fv - invested));
  L.push('');
  L.push('Ye anuman hai - byaaj ka rate badalta rehta hai. Yaad rakho: jo paisa 5 saal se kam ke liye chahiye, wo yahan mat lagao.');
  return L.join('\n');
});

auto('inflation-value', 'Money value later', 'Aaj ka paisa, mahngai aur saal - baad me kitne ke barabar.', v => {
  const L = ['Money value later:'];
  let amount = 0, infl = 6, years = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(paisa|amount|aaj)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(mahngai|inflation)\s*\|?\s*([0-9.]+)/i);
    if (b) { infl = Number(b[2]); return; }
    const c = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (c) { years = Number(c[2]); return; }
  });
  if (!amount || !years) { L.push('  "paisa | 1000" aur "saal | 10" lines do. "mahngai | 6" (%) bhi.'); return L.join('\n'); }
  const value = amount / Math.pow(1 + infl / 100, years);
  const needed = amount * Math.pow(1 + infl / 100, years);
  L.push('  Aaj Rs ' + amount + ' | mahngai: ' + infl + '% | saal: ' + years);
  L.push('  ' + years + ' saal baad us paisa ki value: Rs ' + Math.round(value) + ' ke barabar');
  L.push('  Aaj ka Rs ' + amount + ' ka saaman ' + years + ' saal baad: Rs ' + Math.round(needed) + ' ka hoga');
  L.push('');
  L.push('Yaad rakho: paisa godown me rakhne se ghatta hai - bachat ka byaaj mahngai se zyada hona chahiye.');
  return L.join('\n');
});

auto('goal-monthly', 'Monthly saving for a goal', 'Target, saal aur byaaj - har mahine kitna bachana hai.', v => {
  const L = ['Monthly saving for a goal:'];
  let target = 0, years = 0, rate = 7, have = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(target|chahiye|goal)\s*\|?\s*([0-9.]+)/i);
    if (a) { target = Number(a[2]); return; }
    const b = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (b) { years = Number(b[2]); return; }
    const c = t.match(/^(byaaj|rate|interest)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
    const d = t.match(/^(jama|hai|saved)\s*\|?\s*([0-9.]+)/i);
    if (d) { have = Number(d[2]); return; }
  });
  if (!target || !years) { L.push('  "target | 50000", "saal | 5", "byaaj | 7" lines do. "jama | 5000" bhi.'); return L.join('\n'); }
  const r = rate / 1200, n = years * 12;
  const fvHave = have * Math.pow(1 + r, n);
  const need = Math.max(0, target - fvHave);
  const monthly = need / (((Math.pow(1 + r, n) - 1) / r) * (1 + r));
  L.push('  Target: Rs ' + target + ' | saal: ' + years + ' | byaaj: ' + rate + '%');
  if (have) L.push('  Jama Rs ' + have + ' badh kar: Rs ' + Math.round(fvHave));
  L.push('  Har mahine bachana hoga: Rs ' + Math.ceil(monthly));
  L.push('  Bina byaaj: Rs ' + Math.ceil(need / n) + ' per mahina');
  L.push('');
  L.push('Yaad rakho: pehle mahine ka paisa sabse zyada kaam karta hai - jitni jaldi shuru, utna aasan.');
  return L.join('\n');
});

auto('loan-total', 'Loan total cost', 'Kitna liya, byaaj aur saal - wapas kitna dena hai.', v => {
  const L = ['Loan total cost:'];
  let amount = 0, rate = 0, years = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(loan|liya|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate|interest)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (c) { years = Number(c[2]); return; }
  });
  if (!amount || !rate || !years) { L.push('  "loan | 50000", "byaaj | 12", "saal | 2" lines do.'); return L.join('\n'); }
  const r = rate / 1200, n = years * 12;
  const emi = amount * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  L.push('  Loan: Rs ' + amount + ' | byaaj: ' + rate + '% | saal: ' + years);
  L.push('  Mahine ki kist: Rs ' + Math.round(emi));
  L.push('  Kul wapas: Rs ' + Math.round(total));
  L.push('  Sirf byaaj: Rs ' + Math.round(total - amount) + ' (' + Math.round((total - amount) / amount * 100) + '%)');
  L.push('');
  L.push('Yaad rakho: jitni lambi avadhi, utna zyada byaaj - chhoti avadhi me kist bhaari lagti hai par kul kam hota hai.');
  return L.join('\n');
});

auto('prepay-saving', 'Prepayment saving', 'Loan, kist aur jaldi dene se kitna byaaj bachega (anuman).', v => {
  const L = ['Prepayment saving:'];
  let amount = 0, rate = 0, months = 0, extra = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(loan|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (c) { months = Number(c[2]); return; }
    const d = t.match(/^(jaldi|prepay|extra)\s*\|?\s*([0-9.]+)/i);
    if (d) { extra = Number(d[2]); return; }
  });
  if (!amount || !rate || !months || !extra) { L.push('  "loan | 50000", "byaaj | 12", "mahine | 24", "jaldi | 5000" lines do.'); return L.join('\n'); }
  const r = rate / 1200;
  const emi = amount * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
  const baseTotal = emi * months;
  let bal = amount, paid = 0, m = 0;
  while (bal > 0 && m < 600) {
    const interest = bal * r;
    let pay = emi + (m === 0 ? extra : 0);
    if (pay > bal + interest) pay = bal + interest;
    bal = bal + interest - pay;
    paid += pay;
    m++;
  }
  L.push('  Loan: Rs ' + amount + ' | byaaj ' + rate + '% | kist: Rs ' + Math.round(emi));
  L.push('  Bina jaldi: Rs ' + Math.round(baseTotal) + ' (' + months + ' mahine)');
  L.push('  Pehle mahine Rs ' + extra + ' jaldi dene se: Rs ' + Math.round(paid) + ' (' + m + ' mahine)');
  L.push('  Bachat: Rs ' + Math.round(baseTotal - paid) + ' | ' + (months - m) + ' mahine pehle khatam');
  L.push('');
  L.push('Ye anuman hai - bank ka niyam alag ho sakta hai. Yaad rakho: jaldi dena sabse pehle byaaj par lagta hai, isliye fayda hota hai.');
  return L.join('\n');
});

auto('interest-compare', 'Compare two rates', 'Do jagah ka byaaj aur saal - kahan kitna zyada milega.', v => {
  const L = ['Compare two rates:'], rows = [];
  let amount = 0, years = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(paisa|amount|rakam)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const y = t.match(/^(saal|years)\s*\|?\s*([0-9.]+)/i);
    if (y) { years = Number(y[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const rate = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(rate)) return;
    rows.push({ n: p[0], rate });
  });
  if (!amount || !rows.length) { L.push('  "paisa | 10000", "saal | 3" aur phir: bank | 7'); return L.join('\n'); }
  rows.forEach(r => { r.final = amount * Math.pow(1 + r.rate / 100, years); });
  rows.sort((a, b) => b.final - a.final);
  rows.forEach(r => L.push('  - ' + r.n + ' (' + r.rate + '%): Rs ' + Math.round(r.final)));
  L.push('');
  L.push('Sabse behtar: ' + rows[0].n + '. Doosre se Rs ' + Math.round(rows[0].final - (rows[1] ? rows[1].final : rows[0].final)) + ' zyada.');
  L.push('Yaad rakho: 1-2% ka fark chhota lagta hai par saalon me bada ban jata hai - aur jokhim bhi dekhna zaroori hai.');
  return L.join('\n');
});

auto('monthly-interest', 'Monthly interest cost', 'Udhaar, byaaj aur mahine - har mahine kitna byaaj banta hai.', v => {
  const L = ['Monthly interest cost:'];
  let amount = 0, rate = 0, months = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(udhaar|loan|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate|per\s*mahina)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (c) { months = Number(c[2]) || 1; return; }
  });
  if (!amount || !rate) { L.push('  "udhaar | 10000", "byaaj | 2" (mahine ka %) lines do.'); return L.join('\n'); }
  const perMonth = amount * rate / 100;
  L.push('  Udhaar: Rs ' + amount + ' | byaaj: ' + rate + '% per mahina');
  L.push('  Har mahine byaaj: Rs ' + Math.round(perMonth));
  L.push('  ' + months + ' mahine me: Rs ' + Math.round(perMonth * months) + ' (asal alag)');
  L.push('  Saal ka byaaj: Rs ' + Math.round(perMonth * 12) + ' (' + Math.round(rate * 12) + '% saal ka)');
  L.push('');
  L.push('Yaad rakho: mahine ka byaaj sunne me chhota lagta hai - saal me jod kar dekho, tab asli bojh pata chalta hai.');
  return L.join('\n');
});

auto('yearly-growth', 'Year by year growth', 'Paisa, byaaj aur saal - har saal kitna banega.', v => {
  const L = ['Year by year growth:'];
  let amount = 0, rate = 0, years = 0, add = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(byaaj|rate)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(saal|years)\s*\|?\s*(\d+)/i);
    if (c) { years = Number(c[2]); return; }
    const d = t.match(/^(saal\s*me|add|aur)\s*\|?\s*([0-9.]+)/i);
    if (d) { add = Number(d[2]); return; }
  });
  if (!amount || !rate || !years) { L.push('  "paisa | 10000", "byaaj | 8", "saal | 5" lines do. "saal me | 5000" (har saal aur jama) bhi.'); return L.join('\n'); }
  let bal = amount;
  for (let y = 1; y <= Math.min(years, 20); y++) {
    bal = bal * (1 + rate / 100) + add;
    L.push('  Saal ' + y + ': Rs ' + Math.round(bal));
  }
  L.push('');
  L.push('Kul jama: Rs ' + (amount + add * years) + ' | ' + years + ' saal baad: Rs ' + Math.round(bal));
  L.push('Yaad rakho: har saal thoda aur jama karne se byaaj bhi badhta hai - ye chhoti aadat sabse badi madad karti hai.');
  return L.join('\n');
});
;

/* ==== auto52.js ==== */
/* Zama OS - batch 52: new unique rows #441-#450 (chhat ka bageecha) */
auto('watering-schedule', 'Watering schedule', 'Paudhe, mausam aur kitne din - kab paani dena hai.', v => {
  const L = ['Watering schedule:'];
  let plants = 0, days = 30, season = 'aam', gap = 0;
  const raw = lines(v).join(' ').toLowerCase();
  const p = raw.match(/(\d+)\s*(paudh|plant|gamla|pot)/);
  if (p) plants = Number(p[1]);
  const d = raw.match(/(\d+)\s*(din|day)/);
  if (d) days = Number(d[1]);
  if (/garmi|summer|garm/.test(raw)) season = 'garmi';
  else if (/sardi|winter|thand/.test(raw)) season = 'sardi';
  else if (/barish|monsoon/.test(raw)) season = 'barish';
  gap = season === 'garmi' ? 1 : season === 'sardi' ? 4 : season === 'barish' ? 5 : 2;
  if (!plants) { L.push('  "6 paudhe" aur "30 din" likho, aur mausam (garmi/sardi/barish).'); return L.join('\n'); }
  const times = Math.floor(days / gap);
  L.push('  Paudhe: ' + plants + ' | din: ' + days + ' | mausam: ' + season);
  L.push('  Paani: har ' + gap + ' din -> ' + times + ' baar');
  L.push('  Ek baar me: ' + plants + ' gamla, lagbhag ' + (Math.round(plants * 0.5 * 10) / 10) + ' litre');
  L.push('  Kul paani: ' + Math.round(times * plants * 0.5) + ' litre');
  L.push('');
  L.push('Yaad rakho: subah ya shaam me paani do - dopahar me dhoop me paani dene se jad jal jati hai.');
  return L.join('\n');
});

auto('pot-soil-mix', 'Pot soil mix', 'Kitne gamle aur kitna litre mitti - mix ka hisaab.', v => {
  const L = ['Pot soil mix:'];
  let pots = 0, litres = 5;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(gamla|pot|kitne)\s*\|?\s*(\d+)/i);
    if (p) { pots = Number(p[2]); return; }
    const li = t.match(/^(litre|size|naap)\s*\|?\s*([0-9.]+)/i);
    if (li) { litres = Number(li[2]) || 5; return; }
  });
  if (!pots) { L.push('  "gamla | 10" aur "litre | 5" (ek gamle ka naap) likho.'); return L.join('\n'); }
  const total = pots * litres;
  L.push('  Gamle: ' + pots + ' x ' + litres + ' litre = ' + total + ' litre mitti');
  L.push('  Mitti (50%): ' + Math.round(total * 0.5) + ' litre');
  L.push('  Compost (30%): ' + Math.round(total * 0.3) + ' litre');
  L.push('  Ret (20%): ' + Math.round(total * 0.2) + ' litre');
  L.push('  Bori (40 litre): ' + Math.ceil(total / 40));
  L.push('');
  L.push('Yaad rakho: gamle me neeche ched zaroor rakho - paani rukne se jad sad jati hai.');
  return L.join('\n');
});

auto('seed-count', 'Seed count', 'Kitne paudhe chahiye aur kitna ugta hai - kitne beej bone.', v => {
  const L = ['Seed count:'];
  let want = 0, germ = 80, per = 2;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const w = t.match(/^(paudhe|plants|chahiye)\s*\|?\s*(\d+)/i);
    if (w) { want = Number(w[2]); return; }
    const g = t.match(/^(ugta|germination|percent)\s*\|?\s*(\d+)/i);
    if (g) { germ = Number(g[2]) || 80; return; }
    const p = t.match(/^(ek\s*jagah|per\s*hole|beej)\s*\|?\s*(\d+)/i);
    if (p) { per = Number(p[2]) || 2; return; }
  });
  if (!want) { L.push('  "paudhe | 20" likho. "ugta | 80" (%) aur "beej | 2" (ek jagah) bhi.'); return L.join('\n'); }
  const need = Math.ceil(want / (germ / 100));
  L.push('  Chahiye paudhe: ' + want + ' | ugne ka hissa: ' + germ + '%');
  L.push('  Beej bone honge: ' + need);
  L.push('  ' + per + ' beej ek jagah -> ' + need * per + ' beej');
  L.push('  Packet (50 beej): ' + Math.ceil(need * per / 50));
  L.push('');
  L.push('Yaad rakho: thoda extra beejo - sab beej nahi ugte, aur kuch paudhe toot bhi jate hain.');
  return L.join('\n');
});

auto('plant-spacing', 'Plant spacing', 'Jagah ka naap aur paudhon ke beech doori - kitne paudhe aayenge.', v => {
  const L = ['Plant spacing:'];
  let len = 0, wid = 0, space = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(doori|space|gap)\s*\|?\s*([0-9.]+)/i);
    if (c) { space = Number(c[2]) || 1; return; }
  });
  if (!len || !wid) { L.push('  "lambi | 6", "chaudi | 3" (feet) aur "doori | 1" (feet) likho.'); return L.join('\n'); }
  const rows = Math.floor(len / space), cols = Math.floor(wid / space);
  L.push('  Jagah: ' + len + ' x ' + wid + ' feet | doori: ' + space + ' feet');
  L.push('  Ek line me: ' + cols + ' paudhe | line: ' + rows);
  L.push('  Kul paudhe: ' + rows * cols);
  L.push('  Beeji/seedling: ' + Math.ceil(rows * cols * 1.2) + ' (20% extra)');
  L.push('');
  L.push('Yaad rakho: doori kam rakhne se paudhe ek doosre ki roshni aur khaad cheen lete hain - kam paudhe, achhi fasal.');
  return L.join('\n');
});

auto('compost-mix', 'Compost batch', 'Kitna kachra aur kitne hafte - compost kab taiyar.', v => {
  const L = ['Compost batch:'];
  let kg = 0, weeks = 8, wet = 60;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const k = t.match(/^(kachra|waste|kg)\s*\|?\s*([0-9.]+)/i);
    if (k) { kg = Number(k[2]); return; }
    const w = t.match(/^(hafte|weeks)\s*\|?\s*(\d+)/i);
    if (w) { weeks = Number(w[2]) || 8; return; }
    const p = t.match(/^(gila|wet)\s*\|?\s*(\d+)/i);
    if (p) { wet = Number(p[2]) || 60; return; }
  });
  if (!kg) { L.push('  "kachra | 20" (kg) likho. "hafte | 8" aur "gila | 60" (%) bhi.'); return L.join('\n'); }
  L.push('  Kachra: ' + kg + ' kg | samay: ' + weeks + ' hafte');
  L.push('  Gila kachra (sabzi chhilka): ' + Math.round(kg * wet / 100) + ' kg');
  L.push('  Sookha kachra (patti, gobar): ' + Math.round(kg * (100 - wet) / 100) + ' kg');
  L.push('  Taiyar compost: lagbhag ' + (Math.round(kg * 0.3 * 10) / 10) + ' kg');
  L.push('  Palto: hafte me ek baar, kul ' + Math.ceil(weeks) + ' baar');
  L.push('');
  L.push('Yaad rakho: gila aur sookha barabar milao - zyada gila ho to badbu aati hai, zyada sookha ho to kuch banta nahi.');
  return L.join('\n');
});

auto('harvest-days', 'Harvest date', 'Bone ki tareekh aur fasal ke din - kab todna hai.', v => {
  const L = ['Harvest date:'];
  let days = 0, date = '';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days|fasal)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    const m = t.match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/);
    if (m) date = m[0];
  });
  if (!days || !date) { L.push('  "din | 45" aur bone ki tareekh (jaise 10/01/2027) likho.'); return L.join('\n'); }
  const parts = date.split(/[\/.-]/).map(Number);
  const y = parts[2] ? (parts[2] < 100 ? 2000 + parts[2] : parts[2]) : new Date().getFullYear();
  const start = new Date(y, parts[1] - 1, parts[0]);
  const end = new Date(start.getTime() + days * 86400000);
  const fmt = x => x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear();
  L.push('  Bona: ' + fmt(start) + ' | din: ' + days);
  L.push('  Todne ka waqt: ' + fmt(end) + ' ke aas-paas');
  L.push('  Paani/khaad ka aakhri waqt: ' + fmt(new Date(start.getTime() + Math.round(days * 0.7) * 86400000)));
  L.push('');
  L.push('Yaad rakho: sabzi jaldi tod lo - zyada pakne se phool aur fasal kharab ho jati hai.');
  return L.join('\n');
});

auto('pot-count', 'Pots that fit', 'Chhat ka naap aur gamle ka size - kitne gamle aayenge.', v => {
  const L = ['Pots that fit:'];
  let len = 0, wid = 0, pot = 1, gap = 0.5;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambi|length)\s*\|?\s*([0-9.]+)/i);
    if (a) { len = Number(a[2]); return; }
    const b = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (b) { wid = Number(b[2]); return; }
    const c = t.match(/^(gamla|pot)\s*\|?\s*([0-9.]+)/i);
    if (c) { pot = Number(c[2]) || 1; return; }
    const d = t.match(/^(doori|gap)\s*\|?\s*([0-9.]+)/i);
    if (d) { gap = Number(d[2]); return; }
  });
  if (!len || !wid) { L.push('  "lambi | 10", "chaudi | 4" (feet), "gamla | 1" (feet) likho.'); return L.join('\n'); }
  const step = pot + gap;
  const rows = Math.max(1, Math.floor(len / step)), cols = Math.max(1, Math.floor(wid / step));
  L.push('  Chhat: ' + len + ' x ' + wid + ' feet | gamla: ' + pot + ' feet + ' + gap + ' doori');
  L.push('  Ek line me: ' + cols + ' | line: ' + rows);
  L.push('  Kul gamle: ' + rows * cols);
  L.push('  Wazan (mitti ke saath, 8 kg per gamla): ' + rows * cols * 8 + ' kg');
  L.push('');
  L.push('Yaad rakho: chhat par wazan ki seema hoti hai - 10 gamle se zyada ho to ek jagah par mat rakho.');
  return L.join('\n');
});

auto('water-amount', 'Water per pot', 'Gamle ka size aur mausam - ek baar me kitna paani.', v => {
  const L = ['Water per pot:'];
  let litres = 0, pots = 1, season = 'aam';
  const raw = lines(v).join(' ').toLowerCase();
  const l = raw.match(/([0-9.]+)\s*(litre|ltr)/);
  if (l) litres = Number(l[1]);
  const p = raw.match(/(\d+)\s*(gamla|pot|paudh)/);
  if (p) pots = Number(p[1]);
  if (/garmi|summer/.test(raw)) season = 'garmi';
  else if (/sardi|winter/.test(raw)) season = 'sardi';
  if (!litres) { L.push('  Gamle ka naap likho, jaise: "5 litre", aur kitne gamle: "10 gamla". Mausam bhi.'); return L.join('\n'); }
  const base = litres * 0.1;
  const factor = season === 'garmi' ? 1.3 : season === 'sardi' ? 0.7 : 1;
  const per = base * factor;
  L.push('  Gamla: ' + litres + ' litre | gamle: ' + pots + ' | mausam: ' + season);
  L.push('  Ek gamle ko: ' + (Math.round(per * 100) / 100) + ' litre');
  L.push('  Sabko ek baar me: ' + (Math.round(per * pots * 100) / 100) + ' litre');
  L.push('  Mahine me (har 2 din): ' + (Math.round(per * pots * 15 * 10) / 10) + ' litre');
  L.push('');
  L.push('Yaad rakho: paani dene se pehle mitti ungli se check karo - gili ho to aaj mat do.');
  return L.join('\n');
});

auto('plant-cost', 'Plant cost', 'Gamla, mitti, beej, paudha - shuru me kitna kharch.', v => {
  const L = ['Plant cost:'], rows = [];
  let pots = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(gamle|pots)\s*\|?\s*(\d+)/i);
    if (p) { pots = Number(p[2]) || 1; return; }
    const a = t.split('|').map(s => s.trim());
    const cost = Number((a[1] || '').replace(/[^0-9.]/g, ''));
    if (!a[0] || isNaN(cost)) return;
    rows.push({ n: a[0], c: cost });
  });
  if (!rows.length) { L.push('  Format: gamla | 40   (aur "gamle | 10")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Shuru ka kharcha: Rs ' + tot + ' | per gamla: Rs ' + Math.round(tot / pots));
  L.push('Sabse bhaari: ' + rows[0].n + '. Gamle purane bartan se bhi kaam chal jate hain - ched kar lo.');
  L.push('');
  L.push('Yaad rakho: pehle 5-6 paudhe se shuru karo - jo chal jaye to badhao.');
  return L.join('\n');
});

auto('season-list', 'What to plant now', 'Mausam aur jagah - kaunse paudhe lagane chahiye.', v => {
  const L = ['What to plant now:'];
  const raw = lines(v).join(' ').toLowerCase();
  const season = /garmi|summer|garm/.test(raw) ? 'garmi' : /sardi|winter|thand/.test(raw) ? 'sardi' : /barish|monsoon/.test(raw) ? 'barish' : '';
  const space = /chhat|terrace|balcony|gamla/.test(raw) ? 'gamla' : /zameen|khet|ground/.test(raw) ? 'zameen' : 'gamla';
  const lists = {
    garmi: ['tulsi', 'pudina', 'mirch', 'baingan', 'bhindi', 'kheera', 'lauki'],
    sardi: ['palak', 'dhania', 'methi', 'mooli', 'gajar', 'matar', 'tomatar'],
    barish: ['bhindi', 'lauki', 'kaddu', 'arbi', 'mirch', 'tulsi'],
    '': ['tulsi', 'pudina', 'dhania', 'mirch', 'tomatar', 'gudhal']
  };
  const list = lists[season] || lists[''];
  L.push('  Mausam: ' + (season || 'koi nahi bataya') + ' | jagah: ' + space);
  list.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x));
  L.push('');
  L.push(space === 'gamla' ? 'Gamle me: 8-10 inch ka gamla lo, aur roz 4-5 ghante dhoop wali jagah rakho.' : 'Zameen me: paani nikalne ka rasta rakho - geeli mitti me jad sad jati hai.');
  L.push('Yaad rakho: jo mausam ka nahi hota, wo ugta nahi - beej ka paisa barbaad hota hai.');
  return L.join('\n');
});
;

/* ==== auto53.js ==== */
/* Zama OS - batch 53: new unique rows #451-#460 (kapde aur silai) */
auto('cloth-needed', 'Cloth needed', 'Kya banana hai aur size - kitna metre kapda chahiye.', v => {
  const L = ['Cloth needed:'];
  const raw = lines(v).join(' ').toLowerCase();
  let items = [];
  const list = [
    { k: /kurti|kameez|shirt/, n: 'kurti/shirt', m: 2.5 },
    { k: /pant|pajama|pyjama/, n: 'pant', m: 1.5 },
    { k: /kurta/, n: 'kurta', m: 2.8 },
    { k: /salwar|payjama/, n: 'salwar', m: 2.2 },
    { k: /dupatta/, n: 'dupatta', m: 2.2 },
    { k: /chadar|chaddar/, n: 'chadar', m: 3 },
    { k: /pillow|takiya/, n: 'takiya ka cover', m: 0.8 },
    { k: /parda|curtain/, n: 'parda', m: 4 }
  ];
  let size = 1;
  if (/\bxl\b|extra large/.test(raw)) size = 1.2;
  else if (/\bl\b|large|bada/.test(raw)) size = 1.1;
  else if (/\bs\b|small|chhota/.test(raw)) size = 0.9;
  list.forEach(x => { if (x.k.test(raw)) items.push(x); });
  if (!items.length) { L.push('  Kya banana hai likho: kurti, pant, salwar, parda. Size bhi: S, L, XL.'); return L.join('\n'); }
  let tot = 0;
  items.forEach(x => { const m = x.m * size; tot += m; L.push('  - ' + x.n + ': ' + (Math.round(m * 10) / 10) + ' metre'); });
  L.push('');
  L.push('Kul kapda: ' + (Math.round(tot * 10) / 10) + ' metre (10% extra ke saath ' + (Math.round(tot * 1.1 * 10) / 10) + ')');
  L.push('Yaad rakho: kapde ki chaudai 36 inch se kam ho to zyada metre lagega - dukaan par chaudai zaroor pooch lo.');
  return L.join('\n');
});

auto('size-chart', 'Size from measurements', 'Seena, kamar aur lambai (inch) - kaunsa size hai.', v => {
  const L = ['Size from measurements:'];
  let chest = 0, waist = 0, hip = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(seena|chest)\s*\|?\s*([0-9.]+)/i);
    if (a) { chest = Number(a[2]); return; }
    const b = t.match(/^(kamar|waist)\s*\|?\s*([0-9.]+)/i);
    if (b) { waist = Number(b[2]); return; }
    const c = t.match(/^(hip|koolha)\s*\|?\s*([0-9.]+)/i);
    if (c) { hip = Number(c[2]); return; }
  });
  if (!chest) { L.push('  "seena | 38", "kamar | 32" (inch) likho.'); return L.join('\n'); }
  const chart = [['S', 34, 28], ['M', 36, 30], ['L', 38, 32], ['XL', 40, 34], ['XXL', 42, 36]];
  let pick = chart[chart.length - 1];
  for (const c of chart) { if (chest <= c[1] + 2) { pick = c; break; } }
  L.push('  Seena: ' + chest + ' | kamar: ' + waist + (hip ? ' | hip: ' + hip : '') + ' inch');
  L.push('  Size: ' + pick[0] + ' (seena ' + pick[1] + ', kamar ' + pick[2] + ')');
  L.push('  Silai me bolne ke liye: seena ' + chest + ', kamar ' + (waist || pick[2]) + ', lambai apne hisaab se');
  L.push('');
  L.push('Yaad rakho: naap kapde pehen kar lo, aur measuring tape dheela na rakho - dheela naap se kapda bada ban jata hai.');
  return L.join('\n');
});

auto('stitch-cost', 'Stitching bill', 'Kaam | rate lines - silai ka kul bill.', v => {
  const L = ['Stitching bill:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const q = Number((p[1] || '1').replace(/[^0-9]/g, '')) || 1;
    const rate = Number((p[2] || p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(rate)) return;
    rows.push({ n: p[0], q, rate, amt: q * rate });
  });
  if (!rows.length) { L.push('  Format: kurti | 2 | 250   (kitne | ek ka rate)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.amt, 0);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' x Rs ' + r.rate + ' = Rs ' + r.amt));
  L.push('');
  L.push('Kul: Rs ' + tot);
  L.push('  Advance (aadha): Rs ' + Math.round(tot / 2) + ' | baaki: Rs ' + (tot - Math.round(tot / 2)));
  L.push('Yaad rakho: rate aur taiyari ki tareekh pehle likhwa lo - kaam ke baad rate badalna aam baat hai.');
  return L.join('\n');
});

auto('cloth-cost', 'Cloth plus stitching', 'Kapda ka kharcha aur silai - kul kitna lagega.', v => {
  const L = ['Cloth plus stitching:'];
  let metres = 0, rate = 0, stitch = 0, items = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(metre|kapda|cloth)\s*\|?\s*([0-9.]+)/i);
    if (a) { metres = Number(a[2]); return; }
    const b = t.match(/^(rate|daam|per\s*metre)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(silai|stitch|stitching)\s*\|?\s*([0-9.]+)/i);
    if (c) { stitch = Number(c[2]); return; }
    const d = t.match(/^(kitne|items)\s*\|?\s*(\d+)/i);
    if (d) { items = Number(d[2]) || 1; return; }
  });
  if (!metres || !rate) { L.push('  "metre | 2.5", "rate | 180", "silai | 250" lines do.'); return L.join('\n'); }
  const cloth = metres * rate;
  const tot = cloth + stitch;
  L.push('  Kapda: ' + metres + ' metre x Rs ' + rate + ' = Rs ' + Math.round(cloth));
  L.push('  Silai: Rs ' + stitch);
  L.push('  Ek kapde ka total: Rs ' + Math.round(tot));
  if (items > 1) L.push('  ' + items + ' kapde: Rs ' + Math.round(tot * items));
  L.push('');
  L.push('Yaad rakho: sasta kapda mehnga pad jata hai agar dhone par rang chhoot jaye - pehle thoda kapda dho kar dekho.');
  return L.join('\n');
});

auto('kapde-rotation', 'Clothes wash cycle', 'Kitne kapde aur roz kitne badalte ho - dhulai kab.', v => {
  const L = ['Clothes wash cycle:'];
  let sets = 0, perDay = 1, people = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(kapde|sets|jodi)\s*\|?\s*(\d+)/i);
    if (a) { sets = Number(a[2]); return; }
    const b = t.match(/^(roz|per\s*day|badalte)\s*\|?\s*([0-9.]+)/i);
    if (b) { perDay = Number(b[2]) || 1; return; }
    const c = t.match(/^(log|people)\s*\|?\s*(\d+)/i);
    if (c) { people = Number(c[2]) || 1; return; }
  });
  if (!sets) { L.push('  "kapde | 4" (kitne jode), "roz | 1", "log | 3" lines do.'); return L.join('\n'); }
  const daily = perDay * people;
  const cycle = Math.floor(sets * people / daily);
  L.push('  Kapde: ' + sets + ' jodi x ' + people + ' log | roz: ' + daily + ' jodi');
  L.push('  Dhulai har: ' + cycle + ' din me ek baar');
  L.push('  Hafte me: ' + Math.ceil(7 / Math.max(1, cycle)) + ' baar dhulai');
  L.push('');
  L.push(cycle <= 2 ? 'Kapde kam hain - 2 jodi aur rakho, warna roz dhona padega.' : 'Theek hai. Yaad rakho: ek din pehne kapde ko dhoop me hang kar do, dobara pehen sakte ho.');
  return L.join('\n');
});

auto('detergent-use', 'Detergent use', 'Packet kitne gram aur ek dhulai me kitna - kitni dhulai chalega.', v => {
  const L = ['Detergent use:'];
  let grams = 0, perWash = 0, price = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(packet|gram|kg)\s*\|?\s*([0-9.]+)/i);
    if (a) { grams = /kg/i.test(t) ? Number(a[2]) * 1000 : Number(a[2]); return; }
    const b = t.match(/^(dhulai|per\s*wash|ek\s*baar)\s*\|?\s*([0-9.]+)/i);
    if (b) { perWash = Number(b[2]); return; }
    const c = t.match(/^(daam|price|rate)\s*\|?\s*([0-9.]+)/i);
    if (c) { price = Number(c[2]); return; }
  });
  if (!grams || !perWash) { L.push('  "packet | 1000" (gram), "dhulai | 40" (gram per wash) lines do.'); return L.join('\n'); }
  const washes = Math.floor(grams / perWash);
  L.push('  Packet: ' + grams + ' gram | ek dhulai: ' + perWash + ' gram');
  L.push('  Kitni dhulai: ' + washes);
  L.push('  Hafte me 2 dhulai -> ' + (Math.round(washes / 2 / 4.3 * 10) / 10) + ' mahine');
  if (price) L.push('  Ek dhulai ka kharcha: Rs ' + (Math.round(price / washes * 100) / 100));
  L.push('');
  L.push('Yaad rakho: zyada powder daalne se kapde saaf zyada nahi hote - jhaag bacha reh jata hai aur kapda jaldi phatta hai.');
  return L.join('\n');
});

auto('uniform-count', 'Uniform count', 'School ke din aur dhulai - kitni uniform chahiye.', v => {
  const L = ['Uniform count:'];
  let days = 6, washGap = 2, sets = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (a) { days = Number(a[2]) || 6; return; }
    const b = t.match(/^(dhulai|wash|gap)\s*\|?\s*(\d+)/i);
    if (b) { washGap = Number(b[2]) || 2; return; }
    const c = t.match(/^(kapde|sets|hai)\s*\|?\s*(\d+)/i);
    if (c) { sets = Number(c[2]); return; }
  });
  const need = Math.ceil(days / washGap) + 1;
  L.push('  School ke din: ' + days + ' | dhulai har: ' + washGap + ' din');
  L.push('  Uniform chahiye: ' + need + ' jodi (ek extra ke saath)');
  if (sets) L.push(sets >= need ? '  Aapke paas ' + sets + ' jodi hain - poora hafta chal jayega.' : '  ' + (need - sets) + ' jodi aur chahiye.');
  L.push('  Yaad rakho: 2 jodi se kaam chal jata hai agar roz dhulai ho - par barish me sukhega nahi, isliye 3 rakho.');
  return L.join('\n');
});

auto('fabric-shrink', 'Shrink after wash', 'Kapde ki lambai aur sikudan - dhone ke baad kitna bachega.', v => {
  const L = ['Shrink after wash:'];
  let length = 0, shrink = 5, washes = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(lambai|length|metre)\s*\|?\s*([0-9.]+)/i);
    if (a) { length = Number(a[2]); return; }
    const b = t.match(/^(sikudan|shrink)\s*\|?\s*([0-9.]+)/i);
    if (b) { shrink = Number(b[2]); return; }
    const c = t.match(/^(dhulai|wash)\s*\|?\s*(\d+)/i);
    if (c) { washes = Number(c[2]) || 1; return; }
  });
  if (!length) { L.push('  "lambai | 2.5" (metre) aur "sikudan | 5" (%) lines do.'); return L.join('\n'); }
  const first = length * (1 - shrink / 100);
  const after = length * (1 - shrink / 100) * (1 - shrink / 200);
  L.push('  Lambai: ' + length + ' metre | sikudan: ' + shrink + '%');
  L.push('  Pehli dhulai ke baad: ' + (Math.round(first * 100) / 100) + ' metre');
  L.push('  3-4 dhulai ke baad: ' + (Math.round(after * 100) / 100) + ' metre');
  L.push('  Isliye kapda lena: ' + (Math.round(length * 1.08 * 100) / 100) + ' metre (8% extra)');
  L.push('');
  L.push('Yaad rakho: silai se pehle kapda dho lo - pehle dhome se kapda sikud jata hai aur sila kapda chhota ho jata hai.');
  return L.join('\n');
});

auto('alteration-list', 'Alteration list', 'Cheez | kya karna hai lines - tailor ko dene wali list.', v => {
  const L = ['Alteration list:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    rows.push({ n: p[0], w: p[1], when: p[2] || '' });
  });
  if (!rows.length) { L.push('  Format: kurti | lambai kam 2 inch | 3 din'); return L.join('\n'); }
  L.push('  ' + rows.length + ' kaam:');
  rows.forEach((r, i) => L.push('  ' + (i + 1) + '. ' + r.n + ': ' + r.w + (r.when ? ' (' + r.when + ')' : '')));
  const urgent = rows.filter(r => /kal|aaj|jaldi|1 din|2 din/i.test(r.when));
  L.push('');
  L.push(urgent.length ? urgent.length + ' kaam jaldi wale hain - pehle wahi do.' : 'Sab kaam normal tareeke se.');
  L.push('Yaad rakho: naap ke waqt kapda pehen kar jao - zubaani "thoda chhota" karne se kapda kharab hota hai.');
  return L.join('\n');
});

auto('pattern-pieces', 'Pieces from cloth', 'Kapde ki lambai aur tukdon ka naap - kitne tukde aayenge, kitna bachega.', v => {
  const L = ['Pieces from cloth:'];
  let cloth = 0, piece = 0, count = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(kapda|cloth|lambai)\s*\|?\s*([0-9.]+)/i);
    if (a) { cloth = Number(a[2]); return; }
    const b = t.match(/^(tukda|piece|naap)\s*\|?\s*([0-9.]+)/i);
    if (b) { piece = Number(b[2]); return; }
    const c = t.match(/^(kitne|count)\s*\|?\s*(\d+)/i);
    if (c) { count = Number(c[2]); return; }
  });
  if (!cloth || !piece) { L.push('  "kapda | 3" (metre) aur "tukda | 0.8" (ek tukde ka naap) likho.'); return L.join('\n'); }
  const fits = Math.floor(cloth / piece);
  L.push('  Kapda: ' + cloth + ' metre | ek tukda: ' + piece + ' metre');
  L.push('  Aayenge: ' + fits + ' tukde');
  L.push('  Bachega: ' + (Math.round((cloth - fits * piece) * 100) / 100) + ' metre');
  if (count) L.push(count <= fits ? '  ' + count + ' tukde chahiye - poore aayenge.' : '  ' + count + ' tukde chahiye - ' + (count - fits) + ' ke liye aur kapda lagega (' + (Math.round((count * piece - cloth) * 100) / 100) + ' metre).');
  L.push('');
  L.push('Yaad rakho: har tukde me silai ke liye 2 inch extra chhodo - warna jodne ki jagah nahi bachti.');
  return L.join('\n');
});
;

/* ==== auto54.js ==== */
/* Zama OS - batch 54: new unique rows #461-#470 (doodh aur pashu ka hisaab) */
auto('milk-income', 'Milk income', 'Kitne litre roz aur rate - mahine ki kamai.', v => {
  const L = ['Milk income:'];
  let litres = 0, rate = 0, days = 30, animals = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(litre|doodh)\s*\|?\s*([0-9.]+)/i);
    if (a) { litres = Number(a[2]); return; }
    const b = t.match(/^(rate|daam|bhav)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (c) { days = Number(c[2]) || 30; return; }
    const d = t.match(/^(pashu|animal|gai|bhains)\s*\|?\s*(\d+)/i);
    if (d) { animals = Number(d[2]) || 1; return; }
  });
  if (!litres || !rate) { L.push('  "litre | 8" (roz) aur "rate | 45" lines do. "pashu | 2" bhi.'); return L.join('\n'); }
  const day = litres * rate;
  L.push('  Roz: ' + litres + ' litre x Rs ' + rate + ' = Rs ' + Math.round(day));
  L.push('  ' + days + ' din me: Rs ' + Math.round(day * days));
  if (animals > 1) L.push('  Ek pashu par: ' + (Math.round(litres / animals * 10) / 10) + ' litre roz');
  L.push('');
  L.push('Yaad rakho: jo doodh ghar me lagta hai use alag likho - warna hisaab me kamai zyada dikhti hai.');
  return L.join('\n');
});

auto('feed-cost', 'Feed cost', 'Chara ki lines - mahine ka kharcha aur sabse bhaari.', v => {
  const L = ['Feed cost:'], rows = [];
  let days = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 30; return; }
    const p = t.split('|').map(s => s.trim());
    const cost = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const per = /din|day/i.test(p[2] || '') ? 'din' : 'mahina';
    if (!p[0] || isNaN(cost)) return;
    rows.push({ n: p[0], c: per === 'din' ? cost * days : cost });
  });
  if (!rows.length) { L.push('  Format: chara | 6000   (mahine ka) ya: doodh | 200 | din'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + Math.round(r.c) + ' (' + Math.round(r.c / tot * 100) + '%)'));
  L.push('');
  L.push(days + ' din ka kul: Rs ' + Math.round(tot) + ' | roz: Rs ' + Math.round(tot / days));
  L.push('Sabse bada kharch: ' + rows[0].n + '. Yahan bachat ka mauka hai.');
  return L.join('\n');
});

auto('milk-cost-per-litre', 'Cost per litre', 'Kharcha aur doodh - ek litre doodh kitne me padta hai.', v => {
  const L = ['Cost per litre:'];
  let cost = 0, litres = 0, rate = 0, days = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(kharcha|cost|kharch)\s*\|?\s*([0-9.]+)/i);
    if (a) { cost = Number(a[2]); return; }
    const b = t.match(/^(litre|doodh)\s*\|?\s*([0-9.]+)/i);
    if (b) { litres = Number(b[2]); return; }
    const c = t.match(/^(rate|bhav|daam)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 30; return; }
  });
  if (!cost || !litres) { L.push('  "kharcha | 6000" (mahine ka) aur "litre | 8" (roz) lines do.'); return L.join('\n'); }
  const monthLitres = litres * days;
  const perLitre = cost / monthLitres;
  L.push('  Kharcha: Rs ' + cost + ' | doodh: ' + litres + ' litre roz = ' + monthLitres + ' litre mahine');
  L.push('  Ek litre ki lagat: Rs ' + (Math.round(perLitre * 100) / 100));
  if (rate) {
    L.push('  Bikri ka rate: Rs ' + rate + ' -> munafa Rs ' + (Math.round((rate - perLitre) * 100) / 100) + ' per litre');
    L.push('  Mahine ka munafa: Rs ' + Math.round((rate - perLitre) * monthLitres));
  }
  L.push('');
  L.push('Yaad rakho: pashu ka apna kharcha (dawai, chara) bhool mat jao - warna lagat kam dikhti hai.');
  return L.join('\n');
});

auto('feed-days', 'Feed stock days', 'Chara kitna bacha aur roz kitna lagta hai - kab lena hai.', v => {
  const L = ['Feed stock days:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const left = Number(p[1].replace(/[^0-9.]/g, ''));
    const per = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(left) || !per) return;
    rows.push({ n: p[0], l: left, p: per, d: left / per });
  });
  if (!rows.length) { L.push('  Format: chara | 80 | 6   (kitna bacha kg | roz kg)'); return L.join('\n'); }
  rows.sort((a, b) => a.d - b.d);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.l + ' bacha, roz ' + r.p + ' -> ' + Math.floor(r.d) + ' din'));
  L.push('');
  L.push('Sabse pehle khatam: ' + rows[0].n + ' (' + Math.floor(rows[0].d) + ' din). Wahi pehle lena hai.');
  return L.join('\n');
});

auto('milk-log', 'Milk log', 'Din | litre lines - hafte ka total aur average.', v => {
  const L = ['Milk log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const q = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(q)) return;
    rows.push({ n: p[0], q });
  });
  if (!rows.length) { L.push('  Format: Somvar | 8.5'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.q, 0), avg = tot / rows.length;
  const sorted = rows.slice().sort((a, b) => b.q - a.q);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.q + ' litre'));
  L.push('');
  L.push('Kul: ' + (Math.round(tot * 10) / 10) + ' litre | roz average: ' + (Math.round(avg * 10) / 10));
  L.push('Sabse zyada: ' + sorted[0].n + ' (' + sorted[0].q + ') | sabse kam: ' + sorted[sorted.length - 1].n + ' (' + sorted[sorted.length - 1].q + ')');
  L.push('Yaad rakho: doodh kam hone par pashu ka chara aur paani pehle dekho - dawai aakhri rasta hai.');
  return L.join('\n');
});

auto('animal-expense', 'Animal expenses', 'Kharch ki lines - mahine ka total aur per pashu.', v => {
  const L = ['Animal expenses:'], rows = [];
  let animals = 1;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(pashu|animal|gai|bhains)\s*\|?\s*(\d+)/i);
    if (a) { animals = Number(a[2]) || 1; return; }
    const p = t.split('|').map(s => s.trim());
    const cost = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(cost)) return;
    rows.push({ n: p[0], c: cost });
  });
  if (!rows.length) { L.push('  Format: chara | 6000   (aur "pashu | 2")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Mahine ka kul: Rs ' + tot + ' | per pashu: Rs ' + Math.round(tot / animals));
  L.push('Sabse bada: ' + rows[0].n + '. Yaad rakho: dawai ka kharcha saal me kam hota hai par ek baar aane par bhaari padta hai.');
  return L.join('\n');
});

auto('profit-per-animal', 'Profit per animal', 'Kamai aur kharch - ek pashu se kitna bachta hai.', v => {
  const L = ['Profit per animal:'];
  let animals = 1, litres = 0, rate = 0, feed = 0, other = 0, days = 30;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(pashu|animal|gai|bhains)\s*\|?\s*(\d+)/i);
    if (a) { animals = Number(a[2]) || 1; return; }
    const b = t.match(/^(litre|doodh)\s*\|?\s*([0-9.]+)/i);
    if (b) { litres = Number(b[2]); return; }
    const c = t.match(/^(rate|bhav|daam)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
    const d = t.match(/^(chara|feed)\s*\|?\s*([0-9.]+)/i);
    if (d) { feed = Number(d[2]); return; }
    const e = t.match(/^(baaki|other|dawai)\s*\|?\s*([0-9.]+)/i);
    if (e) { other = Number(e[2]); return; }
    const f = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (f) { days = Number(f[2]) || 30; return; }
  });
  if (!litres || !rate) { L.push('  "litre | 8", "rate | 45", "chara | 6000" lines do. "pashu | 2" bhi.'); return L.join('\n'); }
  const income = litres * rate * days;
  const cost = feed + other;
  const profit = income - cost;
  L.push('  Doodh: ' + litres + ' litre x Rs ' + rate + ' x ' + days + ' din = Rs ' + Math.round(income));
  L.push('  Kharcha: chara Rs ' + feed + ' + baaki Rs ' + other + ' = Rs ' + Math.round(cost));
  L.push('  Munafa: Rs ' + Math.round(profit) + ' | per pashu: Rs ' + Math.round(profit / animals));
  L.push('');
  L.push(profit > 0 ? 'Munafa hai. Yaad rakho: pashu ki sehat par kharch kam mat karo - ek bimari mahine ka munafa kha jati hai.' : 'Nuksan ho raha hai - chara ka kharcha ya doodh ka rate dobara dekho.');
  return L.join('\n');
});

auto('water-cattle', 'Water for animals', 'Kitne pashu aur garmi - roz kitna paani.', v => {
  const L = ['Water for animals:'];
  let animals = 0, litres = 40, hot = false;
  const raw = lines(v).join(' ').toLowerCase();
  const a = raw.match(/(\d+)\s*(pashu|animal|gai|bhains)/);
  if (a) animals = Number(a[1]);
  if (/garmi|summer/.test(raw)) hot = true;
  if (!animals) { L.push('  "2 pashu" likho, aur garmi ho to "garmi" bhi.'); return L.join('\n'); }
  const per = litres * (hot ? 1.4 : 1);
  L.push('  Pashu: ' + animals + ' | ek pashu roz: ' + Math.round(per) + ' litre' + (hot ? ' (garmi me zyada)' : ''));
  L.push('  Roz kul: ' + Math.round(per * animals) + ' litre');
  L.push('  Mahine me: ' + Math.round(per * animals * 30 / 100) / 10 + ' hazaar litre');
  L.push('');
  L.push('Yaad rakho: paani saaf rakho aur din me 2-3 baar do - gande bartan se pashu beemar hota hai.');
  return L.join('\n');
});

auto('shed-space', 'Shed space', 'Pashu aur ek ka naap - kitni jagah chahiye.', v => {
  const L = ['Shed space:'];
  let animals = 0, per = 40, rowsWide = 10;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(pashu|animal|gai|bhains)\s*\|?\s*(\d+)/i);
    if (a) { animals = Number(a[2]); return; }
    const b = t.match(/^(per\s*pashu|ek\s*ka|space)\s*\|?\s*([0-9.]+)/i);
    if (b) { per = Number(b[2]) || 40; return; }
    const c = t.match(/^(chaudi|width)\s*\|?\s*([0-9.]+)/i);
    if (c) { rowsWide = Number(c[2]) || 10; return; }
  });
  if (!animals) { L.push('  "pashu | 3" likho. "per pashu | 40" (sq ft) aur "chaudi | 10" (feet) bhi.'); return L.join('\n'); }
  const total = animals * per;
  L.push('  Pashu: ' + animals + ' x ' + per + ' sq ft = ' + total + ' sq ft');
  L.push('  ' + rowsWide + ' feet chaudi jagah me lambai: ' + (Math.round(total / rowsWide * 10) / 10) + ' feet');
  L.push('  Chara rakhne ki jagah: ' + Math.round(total * 0.3) + ' sq ft alag');
  L.push('');
  L.push('Yaad rakho: hawa aane-dhaan aane ka rasta rakho - bandh shed me pashu jaldi beemar hota hai.');
  return L.join('\n');
});

auto('chara-mix', 'Feed mix', 'Hara aur sookha chara - roz ka mix.', v => {
  const L = ['Feed mix:'];
  let animals = 1, green = 25, dry = 5;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(pashu|animal)\s*\|?\s*(\d+)/i);
    if (a) { animals = Number(a[2]) || 1; return; }
    const g = t.match(/^(hara|green)\s*\|?\s*([0-9.]+)/i);
    if (g) { green = Number(g[2]); return; }
    const d = t.match(/^(sookha|dry)\s*\|?\s*([0-9.]+)/i);
    if (d) { dry = Number(d[2]); return; }
  });
  const gDay = green * animals, dDay = dry * animals;
  L.push('  Pashu: ' + animals + ' | hara: ' + green + ' kg | sookha: ' + dry + ' kg (per pashu roz)');
  L.push('  Roz: hara ' + gDay + ' kg + sookha ' + dDay + ' kg = ' + (gDay + dDay) + ' kg');
  L.push('  Mahine me: hara ' + gDay * 30 + ' kg | sookha ' + dDay * 30 + ' kg');
  L.push('  Khaliya (40 kg sookha): ' + Math.ceil(dDay * 30 / 40) + ' mahine me');
  L.push('');
  L.push('Yaad rakho: hara chara dheere-dheere badhao - ek dam zyada dene se pashu ka pet kharab hota hai.');
  return L.join('\n');
});
;

/* ==== auto55.js ==== */
/* Zama OS - batch 55: new unique rows #471-#480 (school project) */
auto('project-plan', 'Project plan', 'Kitne din aur kaam - kis din kya karna hai.', v => {
  const L = ['Project plan:'];
  let days = 0; const tasks = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]); return; }
    tasks.push(t);
  });
  if (!days || !tasks.length) { L.push('  "din | 5" aur phir ek line me ek kaam likho.'); return L.join('\n'); }
  const per = Math.ceil(tasks.length / days);
  L.push('  Kaam: ' + tasks.length + ' | din: ' + days + ' | roz: ' + per);
  for (let i = 0; i < days; i++) {
    const b = tasks.slice(i * per, (i + 1) * per);
    L.push('  Din ' + (i + 1) + ': ' + (b.length ? b.join(', ') : 'aakhri check aur saaf likhai'));
  }
  L.push('');
  L.push('Yaad rakho: aakhri din sirf check ke liye rakho - naya kaam us din mat shuru karo.');
  return L.join('\n');
});

auto('group-split', 'Group work split', 'Naam aur kaam lines - kis ko kya mila, kaun peeche hai.', v => {
  const L = ['Group work split:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    rows.push({ n: p[0], w: p[1], st: (p[2] || '').toLowerCase() });
  });
  if (!rows.length) { L.push('  Format: Ali | chart banana | ho gaya'); return L.join('\n'); }
  const done = rows.filter(r => /ho gaya|done|haan/.test(r.st));
  const left = rows.filter(r => !/ho gaya|done|haan/.test(r.st));
  L.push('  Ho gaya (' + done.length + '):');
  done.forEach(r => L.push('    [x] ' + r.n + ': ' + r.w));
  L.push('  Baaki (' + left.length + '):');
  if (left.length) left.forEach(r => L.push('    [ ] ' + r.n + ': ' + r.w));
  else L.push('    sab kaam poore');
  L.push('');
  L.push(left.length ? 'Pehle ' + left[0].n + ' se pooch lo - group me ek kaam atakne se sab rukta hai.' : 'Sab taiyar hai - ek baar sab mil kar dekh lo.');
  return L.join('\n');
});

auto('chart-scale', 'Chart scale', 'Sabse bada number aur chart ki unchai - har number ki unchai.', v => {
  const L = ['Chart scale:'];
  let max = 0, height = 20, values = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const h = t.match(/^(unchai|height)\s*\|?\s*([0-9.]+)/i);
    if (h) { height = Number(h[2]); return; }
    const m = t.match(/^(max|sabse\s*bada)\s*\|?\s*([0-9.]+)/i);
    if (m) { max = Number(m[2]); return; }
    const n = Number(t.replace(/[^0-9.]/g, ''));
    if (!isNaN(n) && n > 0) values.push(n);
  });
  if (!max && values.length) max = Math.max.apply(null, values);
  if (!max) { L.push('  "max | 50" aur "unchai | 20" (cm) likho, ya number ki lines do.'); return L.join('\n'); }
  const per = height / max;
  L.push('  Sabse bada: ' + max + ' | chart ki unchai: ' + height + ' cm');
  L.push('  Har 1 par: ' + (Math.round(per * 100) / 100) + ' cm');
  [0.25, 0.5, 0.75, 1].forEach(f => L.push('  ' + Math.round(max * f) + ' par: ' + (Math.round(height * f * 10) / 10) + ' cm'));
  if (values.length) { L.push('  Aapke number:'); values.forEach(v2 => L.push('    - ' + v2 + ': ' + (Math.round(v2 * per * 10) / 10) + ' cm')); }
  L.push('');
  L.push('Yaad rakho: scale likhna mat bhoolo ("1 cm = 5") - teacher sabse pehle yahi dekhta hai.');
  return L.join('\n');
});

auto('model-material', 'Model material', 'Model ka kya banana hai aur kitna - saaman ki list.', v => {
  const L = ['Model material:'];
  const raw = lines(v).join(' ').toLowerCase();
  const kind = /solar|grah|space/.test(raw) ? 'solar' : /volcano|jwalamukhi/.test(raw) ? 'volcano' : /water|paani|rain|barish/.test(raw) ? 'water' : /plant|paudha|patti/.test(raw) ? 'plant' : '';
  const sets = {
    solar: ['Gend (suraj ke liye) - 1 bada, 8 chhote', 'Kaagaz ki plaate - 1', 'Paint (peela, neela, laal)', 'Taar ya dhaaga', 'Fevicol', 'Naapne wala scale'],
    volcano: ['Mitti ya atta - 1 kg', 'Baking soda - 100 g', 'Sirka - 200 ml', 'Laal rang', 'Kaagaz ka base', 'Chammach'],
    water: ['Saaf bottle - 2', 'Paani', 'Tel', 'Khada namak', 'Rang (neela, laal)', 'Mitti'],
    plant: ['Gamla ya dibba - 1', 'Mitti - 2 kg', 'Beej - 20', 'Paani ka spray', 'Naam likhne ka kard']
  };
  const list = sets[kind] || ['Chart kaagaz', 'Paint aur brush', 'Fevicol', 'Kainchi', 'Scale aur pencil', 'Purane akhbaar'];
  L.push('  ' + (kind || 'aam') + ' model ke liye:');
  list.forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  L.push('');
  L.push('Yaad rakho: ghar ki cheezein pehle dekho - sab kuch kharidne ki zaroorat nahi hoti.');
  return L.join('\n');
});

auto('slides-count', 'Slides count', 'Kitne point aur kitne minute - kitni slide banegi.', v => {
  const L = ['Slides count:'];
  let points = 0, minutes = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const p = t.match(/^(point|points|topic)\s*\|?\s*(\d+)/i);
    if (p) { points = Number(p[2]); return; }
    const m = t.match(/^(minute|minutes|samay)\s*\|?\s*(\d+)/i);
    if (m) { minutes = Number(m[2]); return; }
    if (/^[-*0-9]/.test(t)) points++;
  });
  if (!points) { L.push('  "point | 8" aur "minute | 10" likho, ya har line me ek point likho.'); return L.join('\n'); }
  const slides = points + 2;
  L.push('  Point: ' + points + ' -> slide: ' + slides + ' (title + point + dhanyavad)');
  if (minutes) {
    L.push('  Minute: ' + minutes + ' -> ek slide par ' + (Math.round(minutes / slides * 10) / 10) + ' minute');
    L.push(minutes / slides < 0.5 ? '  Har slide par aadhe minute se kam - slide kam karo.' : '  Samay theek hai.');
  }
  L.push('  Ek slide par 3-4 line se zyada mat likho.');
  L.push('');
  L.push('Yaad rakho: slide par sirf point likho, poora vakya bolne ke liye rakho - padh kar sunane se number kam milte hain.');
  return L.join('\n');
});

auto('presentation-order', 'Presentation order', 'Topic ki lines - kis tarteeb se bologe.', v => {
  const L = ['Presentation order:'], items = [];
  lines(v).forEach(l => { const t = l.trim(); if (t) items.push(t); });
  if (!items.length) { L.push('  Ek line me ek topic likho.'); return L.join('\n'); }
  const rank = t => {
    const s = t.toLowerCase();
    if (/namaste|shuru|intro|parichay/.test(s)) return 1;
    if (/kyun|zaroorat|problem|samasya/.test(s)) return 2;
    if (/kya|kaise|tarika|solution|hal/.test(s)) return 3;
    if (/misal|example|udaharan/.test(s)) return 4;
    if (/natija|result|labh|fayda/.test(s)) return 5;
    if (/dhanyavad|shukriya|end/.test(s)) return 7;
    return 6;
  };
  items.sort((a, b) => rank(a) - rank(b));
  items.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x));
  L.push('');
  L.push('Yaad rakho: shuru me ek sawal poocho ("kya aapne kabhi socha...") - sab dhyaan se sunte hain.');
  return L.join('\n');
});

auto('viva-checklist', 'Viva prep', 'Topic likho - kaunse sawal aa sakte hain, kya taiyar karo.', v => {
  const L = ['Viva prep:'];
  const raw = lines(v).join(' ').toLowerCase();
  const topic = lines(v).join(' ').trim() || 'aapka topic';
  L.push('  Topic: ' + topic);
  const qs = ['Ye topic kyun chuna?', 'Iska sabse zaroori point kya hai?', 'Iska misal do.', 'Isse kya fayda hota hai?', 'Isme kya kami hai?', 'Aapne khud kya kiya?', 'Aage isme kya ho sakta hai?'];
  L.push('  Ye sawal taiyar rakho:');
  qs.forEach((q, i) => L.push('  ' + (i + 1) + '. ' + q));
  if (/vigyan|science|science/.test(raw)) L.push('  Extra: "iska siddhant kya hai" aur "experiment dobara karo to kya hoga".');
  L.push('');
  L.push('Yaad rakho: "mujhe nahi pata, par main aise dhoondhunga" kehna galat nahi - jhooth bolna galat hai.');
  return L.join('\n');
});

auto('file-pages', 'Project file pages', 'Section aur page - file kitni badi banegi.', v => {
  const L = ['Project file pages:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const n = Number(p[1].replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], p: n });
  });
  if (!rows.length) { L.push('  Format: bhumika | 2   (kitne page)'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.p, 0);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.p + ' page'));
  L.push('');
  L.push('Kul: ' + tot + ' page | dono taraf print: ' + Math.ceil((tot + 3) / 2) + ' sheet');
  L.push('  Cover + index + aakhri page jod kar: ' + (tot + 3) + ' page');
  L.push('Yaad rakho: index sabse aakhir me banao - page number tab tak badalte rehte hain.');
  return L.join('\n');
});

auto('art-supplies', 'Art supplies', 'Kaam ke hisaab se - kya kharidna hai.', v => {
  const L = ['Art supplies:'];
  const raw = lines(v).join(' ').toLowerCase();
  const kind = /paint|rang/.test(raw) ? 'paint' : /chart|poster/.test(raw) ? 'chart' : /model/.test(raw) ? 'model' : 'aam';
  const sets = {
    paint: ['Poster colour (4 rang)', 'Brush - 2 (mota aur patla)', 'Palette ya plate', 'Purana akhbaar', 'Paani ka bartan', 'Apron ya purana kapda'],
    chart: ['Chart kaagaz', 'Marker - 2 (kaala aur ek rang)', 'Scale', 'Pencil aur eraser', 'Fevicol', 'Rangin kaagaz (katai ke liye)'],
    model: ['Fevicol', 'Kainchi', 'Rangin kaagaz', 'Mitti ya atta', 'Taar', 'Base ke liye gatta'],
    aam: ['Chart kaagaz', 'Pencil, eraser, scale', 'Marker', 'Fevicol', 'Kainchi', 'Rangin kaagaz']
  };
  L.push('  ' + kind + ' ke kaam ke liye:');
  sets[kind].forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  L.push('');
  L.push('Yaad rakho: dukaan par jaane se pehle list bana lo - aadha saaman bhoolna aam baat hai.');
  return L.join('\n');
});

auto('project-cost', 'Project cost', 'Saaman | daam lines - project ka kul kharcha aur per student.', v => {
  const L = ['Project cost:'], rows = [];
  let students = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const s = t.match(/^(student|log|bachche)\s*\|?\s*(\d+)/i);
    if (s) { students = Number(s[2]) || 1; return; }
    const p = t.split('|').map(x => x.trim());
    const c = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(c)) return;
    rows.push({ n: p[0], c });
  });
  if (!rows.length) { L.push('  Format: chart | 20   (aur "student | 4")'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.c, 0);
  rows.sort((a, b) => b.c - a.c).forEach(r => L.push('  - ' + r.n + ': Rs ' + r.c));
  L.push('');
  L.push('Kul: Rs ' + tot + ' | per student: Rs ' + Math.ceil(tot / students));
  L.push('Sabse bhaari: ' + rows[0].n + '. Group me baant kar lo to sab par barabar padta hai.');
  return L.join('\n');
});
;

/* ==== auto56.js ==== */
/* Zama OS - batch 56: new unique rows #481-#490 (kitaab chhapai) */
auto('book-pages', 'Book pages', 'Kitne shabd aur ek page par kitne - kitne page ki kitaab.', v => {
  const L = ['Book pages:'];
  let words = 0, perPage = 300, front = 4;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(shabd|words)\s*\|?\s*([0-9]+)/i);
    if (a) { words = Number(a[2]); return; }
    const b = t.match(/^(per\s*page|ek\s*page)\s*\|?\s*([0-9]+)/i);
    if (b) { perPage = Number(b[2]) || 300; return; }
    const c = t.match(/^(aage|front|cover)\s*\|?\s*(\d+)/i);
    if (c) { front = Number(c[2]); return; }
  });
  if (!words) { L.push('  "shabd | 24000" aur "per page | 300" likho.'); return L.join('\n'); }
  const pages = Math.ceil(words / perPage);
  const total = pages + front;
  L.push('  Shabd: ' + words + ' | per page: ' + perPage);
  L.push('  Text page: ' + pages + ' | cover aur aage-peeche jod kar: ' + total);
  L.push('  16 page ke signature me: ' + Math.ceil(total / 16) + ' signature (' + Math.ceil(total / 16) * 16 + ' page)');
  L.push('');
  L.push('Yaad rakho: chhapai me page 8 ke guna me sasta padta hai - 4-8 page idhar-udhar kar lo.');
  return L.join('\n');
});

auto('book-print-cost', 'Print cost', 'Page, copy aur rate - kitne ki kitaab banegi.', v => {
  const L = ['Print cost:'];
  let pages = 0, copies = 0, rate = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(copy|nakal|kitab)\s*\|?\s*(\d+)/i);
    if (b) { copies = Number(b[2]); return; }
    const c = t.match(/^(rate|daam|per\s*page)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
  });
  if (!pages || !copies || !rate) { L.push('  "page | 100", "copy | 50", "rate | 0.8" (per page) likho.'); return L.join('\n'); }
  const one = pages * rate;
  L.push('  Page: ' + pages + ' | copy: ' + copies + ' | rate: Rs ' + rate + ' per page');
  L.push('  Ek kitaab: Rs ' + Math.round(one));
  L.push('  ' + copies + ' copy: Rs ' + Math.round(one * copies));
  L.push('  Per copy (10% kam volume se): Rs ' + Math.round(one * 0.9));
  L.push('');
  L.push('Yaad rakho: chhapa hua maal wapas nahi hota - pehle 2-3 copy proof ke liye chhapwao.');
  return L.join('\n');
});

auto('binding-cost', 'Binding cost', 'Kitni copy aur binding ka rate - kul kharcha.', v => {
  const L = ['Binding cost:'];
  let copies = 0, rate = 0, pages = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (a) { copies = Number(a[2]); return; }
    const b = t.match(/^(rate|daam|binding)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (c) { pages = Number(c[2]); return; }
  });
  if (!copies || !rate) { L.push('  "copy | 50" aur "rate | 40" (ek copy ki binding) likho.'); return L.join('\n'); }
  L.push('  Copy: ' + copies + ' x Rs ' + rate + ' = Rs ' + copies * rate);
  if (pages) {
    L.push('  Page: ' + pages + (pages > 100 ? ' - mote hisse ke liye rate thoda badhta hai (10-20%)' : ' - patla hissa, normal rate'));
    if (pages > 100) L.push('  Mota hone par: Rs ' + Math.round(copies * rate * 1.15));
  }
  L.push('');
  L.push('Yaad rakho: centre stitch sasta hota hai par kam page me, aur perfect binding mehngi par zyada page sambhalti hai.');
  return L.join('\n');
});

auto('edition-size', 'Edition size', 'Mahine kitni bikti hai aur kitne mahine ka stock - kitni copy chhapao.', v => {
  const L = ['Edition size:'];
  let perMonth = 0, months = 0, cost = 0, money = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(mahine|month|bikti)\s*\|?\s*(\d+)/i);
    if (a) { perMonth = Number(a[2]); return; }
    const b = t.match(/^(mahine\s*ka|months|stock)\s*\|?\s*(\d+)/i);
    if (b) { months = Number(b[2]); return; }
    const c = t.match(/^(cost|lagat)\s*\|?\s*([0-9.]+)/i);
    if (c) { cost = Number(c[2]); return; }
    const d = t.match(/^(paisa|budget)\s*\|?\s*([0-9.]+)/i);
    if (d) { money = Number(d[2]); return; }
  });
  if (!perMonth) { L.push('  "mahine | 20" (kitni bikti hai) aur "stock | 6" (kitne mahine ka) likho.'); return L.join('\n'); }
  const want = perMonth * (months || 6);
  L.push('  Bikri: ' + perMonth + ' copy mahine | stock: ' + (months || 6) + ' mahine');
  L.push('  Chhapna chahiye: ' + want + ' copy');
  if (cost) L.push('  Kharcha: Rs ' + Math.round(want * cost));
  if (money && cost) L.push('  Paisa Rs ' + money + ' hai to: ' + Math.floor(money / cost) + ' copy');
  L.push('');
  L.push('Yaad rakho: pehli baar kam chhapao - kitaab padi rehne se paisa phansta hai, aur doosri baar chhapna aasan hota hai.');
  return L.join('\n');
});

auto('royalty-calc', 'Royalty earning', 'Daam, copy aur hissa - likhne wale ko kitna milega.', v => {
  const L = ['Royalty earning:'];
  let price = 0, copies = 0, pct = 10;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(daam|price)\s*\|?\s*([0-9.]+)/i);
    if (a) { price = Number(a[2]); return; }
    const b = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (b) { copies = Number(b[2]); return; }
    const c = t.match(/^(hissa|royalty|percent)\s*\|?\s*([0-9.]+)/i);
    if (c) { pct = Number(c[2]) || 10; return; }
  });
  if (!price || !copies) { L.push('  "daam | 150", "copy | 200", "hissa | 10" (%) likho.'); return L.join('\n'); }
  const perCopy = price * pct / 100;
  L.push('  Daam: Rs ' + price + ' | copy: ' + copies + ' | hissa: ' + pct + '%');
  L.push('  Ek copy par: Rs ' + (Math.round(perCopy * 100) / 100));
  L.push('  Kul: Rs ' + Math.round(perCopy * copies));
  L.push('  Mahine me 20 bikti hain to: Rs ' + Math.round(perCopy * 20) + ' mahina');
  L.push('');
  L.push('Yaad rakho: royalty likhit me lo - zubaani tay hone par baad me hisaab par jhagda hota hai.');
  return L.join('\n');
});

auto('page-layout', 'Page layout', 'Page ka naap, margin aur font - ek page par kitne shabd.', v => {
  const L = ['Page layout:'];
  let pw = 5.5, ph = 8.5, margin = 0.75, font = 12;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|naap)\s*\|?\s*([0-9.]+)\s*x\s*([0-9.]+)/i);
    if (a) { pw = Number(a[2]); ph = Number(a[3]); return; }
    const b = t.match(/^(margin|kinara)\s*\|?\s*([0-9.]+)/i);
    if (b) { margin = Number(b[2]); return; }
    const c = t.match(/^(font|akshar)\s*\|?\s*([0-9.]+)/i);
    if (c) { font = Number(c[2]); return; }
  });
  const tw = pw - 2 * margin, th = ph - 2 * margin;
  const lineCount = Math.floor(th * 72 / (font * 1.4));
  const charsPerLine = Math.floor(tw * 72 / (font * 0.5));
  const wordsPerPage = Math.round(lineCount * charsPerLine / 6);
  L.push('  Page: ' + pw + ' x ' + ph + ' inch | margin: ' + margin + ' | font: ' + font);
  L.push('  Likhne ki jagah: ' + (Math.round(tw * 100) / 100) + ' x ' + (Math.round(th * 100) / 100) + ' inch');
  L.push('  Ek page par: ' + lineCount + ' line, ' + charsPerLine + ' akshar, lagbhag ' + wordsPerPage + ' shabd');
  L.push('  24000 shabd ki kitaab: ' + Math.ceil(24000 / wordsPerPage) + ' page');
  L.push('');
  L.push('Yaad rakho: font 11-12 sabse aaram se padha jata hai - chhota font kagaz bachata hai par log padhna chhod dete hain.');
  return L.join('\n');
});

auto('cover-cost', 'Cover cost', 'Design aur chhapai - cover par kitna kharch.', v => {
  const L = ['Cover cost:'];
  let design = 0, perCopy = 0, copies = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(design|banwana)\s*\|?\s*([0-9.]+)/i);
    if (a) { design = Number(a[2]); return; }
    const b = t.match(/^(per\s*copy|ek\s*copy)\s*\|?\s*([0-9.]+)/i);
    if (b) { perCopy = Number(b[2]); return; }
    const c = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (c) { copies = Number(c[2]); return; }
  });
  if (!design && !perCopy) { L.push('  "design | 800" (ek baar) aur "per copy | 15" likho.'); return L.join('\n'); }
  const printTotal = perCopy * (copies || 1);
  L.push('  Design (ek baar): Rs ' + design);
  L.push('  Chhapai: ' + (copies || 1) + ' copy x Rs ' + perCopy + ' = Rs ' + printTotal);
  L.push('  Kul: Rs ' + (design + printTotal));
  if (copies) L.push('  Per copy: Rs ' + Math.round((design + printTotal) / copies));
  L.push('');
  L.push('Yaad rakho: design ka kharcha ek baar hota hai - jitni copy, utna sasta per copy padta hai.');
  return L.join('\n');
});

auto('paper-weight', 'Paper weight', 'Page, copy aur gsm - kitna kagaz lagega.', v => {
  const L = ['Paper weight:'];
  let pages = 0, copies = 0, gsm = 70;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(page|panna)\s*\|?\s*(\d+)/i);
    if (a) { pages = Number(a[2]); return; }
    const b = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (b) { copies = Number(b[2]); return; }
    const c = t.match(/^(gsm|kagaz)\s*\|?\s*(\d+)/i);
    if (c) { gsm = Number(c[2]) || 70; return; }
  });
  if (!pages || !copies) { L.push('  "page | 100", "copy | 50", "gsm | 70" likho.'); return L.join('\n'); }
  const sheets = Math.ceil(pages / 2) * copies;
  const kg = sheets * (gsm / 1000) * 0.0325;
  L.push('  Page: ' + pages + ' | copy: ' + copies + ' | kagaz: ' + gsm + ' gsm');
  L.push('  Sheet (dono taraf): ' + sheets + ' | ream (500): ' + Math.ceil(sheets / 500));
  L.push('  Wazan lagbhag: ' + (Math.round(kg * 10) / 10) + ' kg');
  L.push('  Ek kitaab ka wazan: ' + (Math.round(kg / copies * 1000)) + ' gram');
  L.push('');
  L.push('Yaad rakho: 70-80 gsm theek hai; 60 gsm par doosre page ki chhapai dikhne lagti hai.');
  return L.join('\n');
});

auto('print-vs-digital', 'Print vs digital', 'Copy ka kharcha aur digital ka - kaun sasta padta hai.', v => {
  const L = ['Print vs digital:'];
  let printCost = 0, copies = 0, digital = 0, price = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(print|chhap)\s*\|?\s*([0-9.]+)/i);
    if (a) { printCost = Number(a[2]); return; }
    const b = t.match(/^(copy|kitab)\s*\|?\s*(\d+)/i);
    if (b) { copies = Number(b[2]); return; }
    const c = t.match(/^(digital|online)\s*\|?\s*([0-9.]+)/i);
    if (c) { digital = Number(c[2]); return; }
    const d = t.match(/^(daam|price)\s*\|?\s*([0-9.]+)/i);
    if (d) { price = Number(d[2]); return; }
  });
  if (!printCost || !copies) { L.push('  "print | 40" (ek copy ka), "copy | 50", "digital | 0" likho.'); return L.join('\n'); }
  const pTotal = printCost * copies;
  L.push('  Chhapai: Rs ' + printCost + ' x ' + copies + ' = Rs ' + pTotal);
  L.push('  Digital: Rs ' + digital + ' (lagbhag, ek baar)');
  L.push('  Fark: Rs ' + Math.round(pTotal - digital));
  if (price) {
    L.push('  Bikri Rs ' + price + ' par: chhapai se Rs ' + Math.round((price - printCost) * copies) + ' munafa');
    if (digital > 0 && price > printCost) L.push('  Break-even: ' + Math.ceil(digital / (price - printCost)) + ' copy');
  }
  L.push('');
  L.push('Yaad rakho: chhapai tab karo jab log haath me lena chahein - warna digital sasta aur turant hai.');
  return L.join('\n');
});

auto('proof-checklist', 'Proof checklist', 'Chhapai se pehle kya check karna hai.', v => {
  const L = ['Proof checklist:'];
  const raw = lines(v).join(' ').toLowerCase();
  const book = /kitab|book/.test(raw) || !raw;
  const items = ['Naam aur spelling har jagah ek jaisi', 'Page number sahi chadh rahe hain?', 'Index ke page number milte hain?', 'Koi page khaali ya adhoora nahi', 'Tasveer aur uske neeche likha sahi', 'Aakhri page par chhapne ki jagah', 'Kagaz aur size jo tay hua wahi hai', 'Rate aur copy ki ginti likhit me'];
  if (book) items.push('Cover par naam, lekhak aur daam sahi');
  L.push('  Chhapai se pehle:');
  items.forEach((x, i) => L.push('  ' + (i + 1) + '. [ ] ' + x));
  L.push('');
  L.push('Sabse zaroori: ek copy nikaal kar poora padho - chhapne ke baad sudharna mehnga padta hai.');
  return L.join('\n');
});
;

/* ==== auto57.js ==== */
/* Zama OS - batch 57: new unique rows #491-#500 (bank ka hisaab) */
auto('passbook-check', 'Passbook check', 'Entry | jama | nikala | balance lines - hisaab milta hai ya nahi.', v => {
  const L = ['Passbook check:'], rows = [];
  let bal = 0, start = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    if (/^(shuru|opening|balance)/i.test(p[0])) { start = Number((p[1] || '').replace(/[^0-9.]/g, '')) || 0; bal = start; return; }
    const credit = Number((p[1] || '0').replace(/[^0-9.]/g, '')) || 0;
    const debit = Number((p[2] || '0').replace(/[^0-9.]/g, '')) || 0;
    const shown = p[3] !== undefined ? Number(p[3].replace(/[^0-9.]/g, '')) : null;
    bal = bal + credit - debit;
    rows.push({ n: p[0], c: credit, d: debit, shown, calc: bal });
  });
  if (!rows.length) { L.push('  Format: 5 tarikh | 2000 | 0 | 3500   (jama | nikala | passbook ka balance)'); return L.join('\n'); }
  let bad = 0;
  rows.forEach(r => {
    const ok = r.shown === null || Math.abs(r.shown - r.calc) < 1;
    if (!ok) bad++;
    L.push('  - ' + r.n + ': +' + r.c + ' -' + r.d + ' = Rs ' + Math.round(r.calc) + (r.shown === null ? '' : ok ? ' (mil gaya)' : ' | passbook me Rs ' + r.shown + ' - MIL NAHI'));
  });
  L.push('');
  L.push('Aakhri balance: Rs ' + Math.round(bal) + (bad ? ' | ' + bad + ' entry me farak hai - bank me poochho.' : ' | sab entry mil gayi.'));
  return L.join('\n');
});

auto('min-balance-check', 'Minimum balance', 'Balance aur rule - kitne din ka khatra.', v => {
  const L = ['Minimum balance:'];
  let bal = 0, min = 0, spends = 0, days = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(balance|hai)\s*\|?\s*([0-9.]+)/i);
    if (a) { bal = Number(a[2]); return; }
    const b = t.match(/^(min|kam\s*se\s*kam|rule)\s*\|?\s*([0-9.]+)/i);
    if (b) { min = Number(b[2]); return; }
    const c = t.match(/^(kharch|spend|nikalta)\s*\|?\s*([0-9.]+)/i);
    if (c) { spends = Number(c[2]); return; }
    const d = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (d) { days = Number(d[2]) || 30; return; }
  });
  if (!min) { L.push('  "balance | 3000", "min | 1000", "kharch | 2500" lines do.'); return L.join('\n'); }
  const left = bal - spends;
  L.push('  Balance: Rs ' + bal + ' | kam se kam: Rs ' + min);
  L.push('  Kharch: Rs ' + spends + ' -> bachega Rs ' + left);
  if (left < min) L.push('  KAM PADEGA: Rs ' + (min - left) + ' - charge lag sakta hai.');
  else L.push('  Theek hai - Rs ' + (left - min) + ' upar hai.');
  if (spends) L.push('  ' + days + ' din me roz: Rs ' + Math.round(spends / days));
  L.push('');
  L.push('Yaad rakho: minimum balance ka niyam account ke type par badalta hai - bank me ek baar likhwa lo.');
  return L.join('\n');
});

auto('atm-withdraw-plan', 'ATM withdrawal plan', 'Kitna paisa chahiye aur limit - kitni baar nikalna padega.', v => {
  const L = ['ATM withdrawal plan:'];
  let need = 0, limit = 20000, perVisit = 5000, charges = 0, free = 5;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(chahiye|need|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { need = Number(a[2]); return; }
    const b = t.match(/^(limit|din\s*ki\s*limit)\s*\|?\s*([0-9.]+)/i);
    if (b) { limit = Number(b[2]); return; }
    const c = t.match(/^(ek\s*baar|per\s*visit)\s*\|?\s*([0-9.]+)/i);
    if (c) { perVisit = Number(c[2]); return; }
    const d = t.match(/^(charge|fees)\s*\|?\s*([0-9.]+)/i);
    if (d) { charges = Number(d[2]); return; }
    const e = t.match(/^(free|muft)\s*\|?\s*(\d+)/i);
    if (e) { free = Number(e[2]) || 5; return; }
  });
  if (!need) { L.push('  "chahiye | 12000" aur "limit | 20000" lines do.'); return L.join('\n'); }
  const visits = Math.ceil(need / Math.min(perVisit, limit));
  L.push('  Chahiye: Rs ' + need + ' | ek baar: Rs ' + perVisit + ' | din ki limit: Rs ' + limit);
  L.push('  Baar nikalna padega: ' + visits + (visits > free ? ' (' + (visits - free) + ' par charge Rs ' + charges + ' = Rs ' + ((visits - free) * charges) + ')' : ' (free limit ke andar)'));
  L.push('');
  L.push('Yaad rakho: bade kharch (school fees, kharidari) pehle se plan karo - baar baar nikalne se charge aur jokhim dono badhte hain.');
  return L.join('\n');
});

auto('upi-limit-plan', 'UPI payments plan', 'Kitna dena hai aur din ki limit - kitne din lagega.', v => {
  const L = ['UPI payments plan:'];
  let total = 0, limit = 100000, days = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(dena|total|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { total = Number(a[2]); return; }
    const b = t.match(/^(limit|din\s*ki)\s*\|?\s*([0-9.]+)/i);
    if (b) { limit = Number(b[2]); return; }
    const c = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (c) { days = Number(c[2]) || 1; return; }
  });
  if (!total) { L.push('  "dena | 45000" aur "limit | 25000" lines do.'); return L.join('\n'); }
  const need = Math.ceil(total / limit);
  L.push('  Dena: Rs ' + total + ' | din ki limit: Rs ' + limit);
  L.push('  Din chahiye: ' + need + ' (har din Rs ' + Math.round(total / need) + ')');
  if (need > days) L.push('  ' + days + ' din me poora nahi hoga - ' + (need - days) + ' din aur chahiye ya bank se karo.');
  else L.push('  ' + days + ' din me ho jayega.');
  L.push('');
  L.push('Yaad rakho: bade payment se pehle limit check karo - beech me ruk jane par saamne wale ko shak hota hai.');
  return L.join('\n');
});

auto('bank-charges-total', 'Bank charges total', 'Charge ki lines - saal ka kitna kat raha hai.', v => {
  const L = ['Bank charges total:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const amt = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(amt)) return;
    const per = /mahina|month/i.test(p[2] || '') ? 12 : /saal|year/i.test(p[2] || '') ? 1 : 12;
    rows.push({ n: p[0], m: amt * per });
  });
  if (!rows.length) { L.push('  Format: SMS charge | 15 | mahina'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.m, 0);
  rows.sort((a, b) => b.m - a.m).forEach(r => L.push('  - ' + r.n + ': Rs ' + Math.round(r.m) + ' saal'));
  L.push('');
  L.push('Saal ka total: Rs ' + Math.round(tot));
  L.push('Sabse bada: ' + rows[0].n + '. Band karwa sakte ho to bank me likhwa do.');
  L.push('Yaad rakho: chhote charge saal me jod kar bade ban jate hain - ek baar poora hisaab dekho.');
  return L.join('\n');
});

auto('nominee-check', 'Nominee check', 'Account | nominee hai ya nahi lines - kahan karna baaki hai.', v => {
  const L = ['Nominee check:'], missing = [], done = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (!p[0]) return;
    if (/^(haan|hai|yes|ho gaya)/i.test(p[1] || '')) done.push(p[0]);
    else missing.push(p[0]);
  });
  if (!done.length && !missing.length) { L.push('  Format: bachat khata | nahi'); return L.join('\n'); }
  L.push('  Nominee hai (' + done.length + '):');
  if (done.length) done.forEach(x => L.push('    [x] ' + x)); else L.push('    koi nahi');
  L.push('  Nominee nahi (' + missing.length + '):');
  if (missing.length) missing.forEach(x => L.push('    [ ] ' + x)); else L.push('    sab me hai');
  L.push('');
  L.push(missing.length ? 'Pehle ' + missing[0] + ' me nominee dalwao - bina nominee ke paisa nikalne me saal lag jate hain.' : 'Sab me nominee hai - ek baar naam aur rishta check karwa lo.');
  return L.join('\n');
});

auto('salary-days-plan', 'Days to salary', 'Salary kab aayegi aur kharch - kaise nikalega.', v => {
  const L = ['Days to salary:'];
  let days = 0, balance = 0, daily = 0, bills = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (a) { days = Number(a[2]); return; }
    const b = t.match(/^(balance|hai)\s*\|?\s*([0-9.]+)/i);
    if (b) { balance = Number(b[2]); return; }
    const c = t.match(/^(roz|daily|kharcha)\s*\|?\s*([0-9.]+)/i);
    if (c) { daily = Number(c[2]); return; }
    const d = t.match(/^(bill|bills|zaroori)\s*\|?\s*([0-9.]+)/i);
    if (d) { bills = Number(d[2]); return; }
  });
  if (!days || !balance) { L.push('  "din | 12" (salary me) aur "balance | 3000" lines do.'); return L.join('\n'); }
  const usable = balance - bills;
  L.push('  Salary me: ' + days + ' din | balance: Rs ' + balance + (bills ? ' | bill: Rs ' + bills : ''));
  L.push('  Kharch ke liye bacha: Rs ' + usable);
  L.push('  Roz chala sakte ho: Rs ' + Math.floor(usable / days));
  if (daily) {
    L.push('  Aapka roz ka kharcha: Rs ' + daily + ' -> ' + days + ' din me Rs ' + daily * days);
    L.push(usable >= daily * days ? '  Poora ho jayega - Rs ' + (usable - daily * days) + ' bachega.' : '  Rs ' + (daily * days - usable) + ' kam padega - kharcha kam karo.');
  }
  L.push('');
  L.push('Yaad rakho: bill pehle nikaal lo, phir roz ka hisaab - warna aakhir me udhaar lena padta hai.');
  return L.join('\n');
});

auto('cheque-book-use', 'Cheque book use', 'Kitne cheque nikale aur kitne bache - kab naya mangana.', v => {
  const L = ['Cheque book use:'];
  let total = 25, used = 0, perMonth = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(total|book|cheque)\s*\|?\s*(\d+)/i);
    if (a) { total = Number(a[2]) || 25; return; }
    const b = t.match(/^(nikale|used|gaye)\s*\|?\s*(\d+)/i);
    if (b) { used = Number(b[2]); return; }
    const c = t.match(/^(mahine|month)\s*\|?\s*(\d+)/i);
    if (c) { perMonth = Number(c[2]); return; }
  });
  const left = total - used;
  L.push('  Book: ' + total + ' | nikale: ' + used + ' | bache: ' + left);
  if (perMonth) L.push('  Mahine me ' + perMonth + ' use -> ' + Math.floor(left / perMonth) + ' mahine chalega');
  L.push(left <= 5 ? '  Naya book mangana chahiye.' : '  Abhi theek hai.');
  L.push('');
  L.push('Yaad rakho: cancel ya kharab cheque ko phaad do aur "cancel" likh kar rakh lo - wapas bank me nahi jata.');
  return L.join('\n');
});

auto('interest-earned', 'Savings interest', 'Balance, rate aur mahine - kitna byaaj milega.', v => {
  const L = ['Savings interest:'];
  let balance = 0, rate = 3.5, months = 12;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(balance|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { balance = Number(a[2]); return; }
    const b = t.match(/^(rate|byaaj)\s*\|?\s*([0-9.]+)/i);
    if (b) { rate = Number(b[2]); return; }
    const c = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (c) { months = Number(c[2]) || 12; return; }
  });
  if (!balance) { L.push('  "balance | 20000", "rate | 3.5", "mahine | 12" lines do.'); return L.join('\n'); }
  const yearly = balance * rate / 100;
  L.push('  Balance: Rs ' + balance + ' | rate: ' + rate + '% saal');
  L.push('  ' + months + ' mahine ka byaaj: Rs ' + Math.round(yearly * months / 12));
  L.push('  Mahine ka: Rs ' + (Math.round(yearly / 12 * 100) / 100));
  L.push('  Din ka: Rs ' + (Math.round(yearly / 365 * 100) / 100));
  L.push('');
  L.push('Yaad rakho: bachat khate ka byaaj bahut kam hota hai - lambi bachat ke liye FD ya RD dekho.');
  return L.join('\n');
});

auto('account-fee-compare', 'Two accounts compare', 'Do account ke charge aur fayde - kaunsa theek.', v => {
  const L = ['Two accounts compare:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const fee = Number((p[1] || '0').replace(/[^0-9.]/g, ''));
    const benefit = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(fee)) return;
    rows.push({ n: p[0], f: fee, b: isNaN(benefit) ? 0 : benefit, net: (isNaN(benefit) ? 0 : benefit) - fee });
  });
  if (!rows.length) { L.push('  Format: SBI | 300 | 400   (saal ka charge | byaaj ya fayda)'); return L.join('\n'); }
  rows.sort((a, b) => b.net - a.net);
  rows.forEach(r => L.push('  - ' + r.n + ': charge Rs ' + r.f + ' | fayda Rs ' + r.b + ' -> net Rs ' + r.net));
  L.push('');
  L.push('Behtar: ' + rows[0].n + '. Yaad rakho: fayde se zyada minimum balance ka niyam dekho - warna charge kha jata hai.');
  return L.join('\n');
});

/* loader */
(function () { try { document.write('<script src="next.js?t=' + Date.now() + '"><\/script>'); } catch (e) {} })();
;

/* ==== auto58.js ==== */
/* Zama OS - batch 58: new unique rows #501-#510 (committee ka hisaab) */
auto('committee-plan', 'Committee plan', 'Kitne log aur kitna mahina - har mahine kitna jama, kul kitna.', v => {
  const L = ['Committee plan:'];
  let members = 0, amount = 0, months = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(log|members|sadasya)\s*\|?\s*(\d+)/i);
    if (a) { members = Number(a[2]); return; }
    const b = t.match(/^(mahine|months)\s*\|?\s*(\d+)/i);
    if (b) { months = Number(b[2]); return; }
    const c = t.match(/^(paisa|amount|jama)\s*\|?\s*([0-9.]+)/i);
    if (c) { amount = Number(c[2]); return; }
  });
  if (!members) { L.push('  "log | 10", "mahine | 10", "paisa | 1000" lines do.'); return L.join('\n'); }
  const m = months || members;
  const pot = members * amount;
  L.push('  Log: ' + members + ' | mahine: ' + m + ' | har mahine: Rs ' + amount);
  L.push('  Ek mahine ka gol: Rs ' + pot);
  L.push('  Kul jama (poora): Rs ' + pot * m);
  L.push('  Ek aadmi ne diya: Rs ' + amount * m + ' | usko mila: Rs ' + pot);
  L.push('');
  L.push(m !== members ? 'Dhyan do: mahine aur log barabar nahi hain - kuch mahine me gol adhoora ya zyada hoga.' : 'Theek hai: jitne log utne mahine, har mahine ek ko poora gol milega.');
  return L.join('\n');
});

auto('committee-order', 'Payout order', 'Naam ki lines - kis mahine kisko paisa milega.', v => {
  const L = ['Payout order:'], names = [];
  lines(v).forEach(l => { const t = l.trim(); if (t) names.push(t); });
  if (names.length < 2) { L.push('  Ek line me ek naam likho (jitne member).'); return L.join('\n'); }
  L.push('  Member: ' + names.length);
  names.forEach((n, i) => L.push('  Mahina ' + (i + 1) + ': ' + n));
  L.push('');
  L.push('Yaad rakho: jo pehle paisa leta hai use poore mahine dene padte hain - isliye pehla number sabse zaroori hai.');
  return L.join('\n');
});

auto('committee-monthly', 'Monthly collection', 'Member, paisa aur kitne mahine - is mahine kitna jama hoga.', v => {
  const L = ['Monthly collection:'];
  let members = 0, amount = 0, month = 1, missed = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (a) { members = Number(a[2]); return; }
    const b = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (b) { amount = Number(b[2]); return; }
    const c = t.match(/^(mahina|month)\s*\|?\s*(\d+)/i);
    if (c) { month = Number(c[2]) || 1; return; }
    const d = t.match(/^(chhod|miss|nahi\s*diye)\s*\|?\s*(\d+)/i);
    if (d) { missed = Number(d[2]); return; }
  });
  if (!members || !amount) { L.push('  "log | 10", "paisa | 1000" lines do.'); return L.join('\n'); }
  const expected = members * amount;
  const got = (members - missed) * amount;
  L.push('  Mahina ' + month + ': ' + members + ' log x Rs ' + amount + ' = Rs ' + expected);
  if (missed) L.push('  ' + missed + ' ne nahi diya -> mile Rs ' + got + ' | kam Rs ' + (expected - got));
  L.push('  Jisko is mahine paisa milna hai: Rs ' + got);
  L.push('');
  L.push('Yaad rakho: kisne kitna diya likh kar rakho - committee me hisaab saaf rakhe to rishte bache rehte hain.');
  return L.join('\n');
});

auto('committee-missed', 'Missed payments', 'Naam | kitne mahine diye | kitne baaki lines - kaun peeche hai.', v => {
  const L = ['Missed payments:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(kul|total|mahine)\s*\|?\s*(\d+)/i);
    if (a) { total = Number(a[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const paid = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(paid)) return;
    rows.push({ n: p[0], p: paid });
  });
  if (!rows.length) { L.push('  "kul | 10" aur phir: Ali | 7   (kitne mahine diye)'); return L.join('\n'); }
  const t2 = total || Math.max.apply(null, rows.map(r => r.p));
  rows.sort((a, b) => a.p - b.p);
  rows.forEach(r => L.push('  - ' + r.n + ': ' + r.p + '/' + t2 + ' diye' + (t2 - r.p > 0 ? ' | ' + (t2 - r.p) + ' baaki' : ' | poora')));
  const behind = rows.filter(r => r.p < t2);
  L.push('');
  L.push(behind.length ? behind.length + ' member peeche hain. Sabse pehle ' + behind[0].n + ' se baat karo - poochho, taane mat maro.' : 'Sab ka hisaab barabar hai.');
  return L.join('\n');
});

auto('committee-vs-bank', 'Committee vs bank', 'Committee ka fayda aur bank ka byaaj - kaun sahi.', v => {
  const L = ['Committee vs bank:'];
  let amount = 0, members = 0, rate = 6, month = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(paisa|amount|jama)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const b = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (b) { members = Number(b[2]); return; }
    const c = t.match(/^(byaaj|rate|bank)\s*\|?\s*([0-9.]+)/i);
    if (c) { rate = Number(c[2]); return; }
    const d = t.match(/^(mahina|number)\s*\|?\s*(\d+)/i);
    if (d) { month = Number(d[2]) || 1; return; }
  });
  if (!amount || !members) { L.push('  "paisa | 1000", "log | 10", "byaaj | 6" (bank ka %) lines do. "mahina | 3" bhi.'); return L.join('\n'); }
  const pot = amount * members;
  const paidTill = amount * month;
  const bankWould = paidTill * Math.pow(1 + rate / 100, month / 12);
  L.push('  Committee: ' + members + ' log x Rs ' + amount + ' | gol: Rs ' + pot);
  L.push('  ' + month + ' mahine me diya: Rs ' + paidTill);
  L.push('  Bank me wahi paisa (' + rate + '%): Rs ' + Math.round(bankWould));
  L.push('');
  if (month <= members) L.push('  Committee me ' + month + ' mahine me poora gol milta hai - bank me itna jaldi nahi milta, par aage dene padte hain.');
  L.push('Yaad rakho: committee me jokhim hota hai - jisko pehle paisa mila wo bhaag jaye to baaki ka nuksan. Bharose wale logon ke saath hi karo.');
  return L.join('\n');
});

auto('committee-share', 'Share per member', 'Gol ka paisa aur log - har hisse me kitna.', v => {
  const L = ['Share per member:'];
  let pot = 0, members = 0, extra = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(gol|pot|paisa)\s*\|?\s*([0-9.]+)/i);
    if (a) { pot = Number(a[2]); return; }
    const b = t.match(/^(log|members|hisse)\s*\|?\s*(\d+)/i);
    if (b) { members = Number(b[2]); return; }
    const c = t.match(/^(kharcha|extra|committee\s*ka)\s*\|?\s*([0-9.]+)/i);
    if (c) { extra = Number(c[2]); return; }
  });
  if (!pot || !members) { L.push('  "gol | 10000" aur "log | 10" lines do.'); return L.join('\n'); }
  const net = pot - extra;
  L.push('  Gol: Rs ' + pot + (extra ? ' | kharcha: Rs ' + extra : ''));
  L.push('  Har member ko: Rs ' + Math.round(net / members));
  L.push('  Har member ne diya: Rs ' + Math.round(pot / members));
  L.push('');
  L.push('Yaad rakho: committee ka kharcha (kitab, chai, aane-jaane) pehle tay karo - baad me "kitna bacha" par jhagda hota hai.');
  return L.join('\n');
});

auto('committee-calendar', 'Committee calendar', 'Shuru ka mahina aur member - kis mahine ki tareekh.', v => {
  const L = ['Committee calendar:'];
  let members = 0, start = '', day = 5;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (a) { members = Number(a[2]); return; }
    const b = t.match(/^(shuru|start)\s*\|?\s*([a-zA-Z]+)/i);
    if (b) { start = b[2]; return; }
    const c = t.match(/^(tareekh|din|day)\s*\|?\s*(\d+)/i);
    if (c) { day = Number(c[2]) || 5; return; }
  });
  if (!members) { L.push('  "log | 10" aur "shuru | January" lines do.'); return L.join('\n'); }
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  let idx = Math.max(0, months.findIndex(m => m.toLowerCase().startsWith((start || 'january').slice(0, 3).toLowerCase())));
  L.push('  Member: ' + members + ' | tareekh: ' + day + ' tarikh');
  for (let i = 0; i < Math.min(members, 12); i++) L.push('  Mahina ' + (i + 1) + ': ' + months[(idx + i) % 12] + ' ' + day + ' tarikh');
  if (members > 12) L.push('  ...aur ' + (members - 12) + ' mahine (agle saal)');
  L.push('');
  L.push('Yaad rakho: tareekh yaad dilane ka alarm laga lo - ek mahina chhoota to poora hisaab bigadta hai.');
  return L.join('\n');
});

auto('committee-risk', 'Committee risk check', 'Log, paisa aur bharosa - jokhim kitna hai.', v => {
  const L = ['Committee risk check:'];
  let members = 0, amount = 0, known = 0, firstTake = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (a) { members = Number(a[2]); return; }
    const b = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (b) { amount = Number(b[2]); return; }
    const c = t.match(/^(jaanta|known|bharosa)\s*\|?\s*(\d+)/i);
    if (c) { known = Number(c[2]); return; }
    const d = t.match(/^(pehle|first)\s*\|?\s*(.+)/i);
    if (d) { firstTake = d[2]; return; }
  });
  if (!members || !amount) { L.push('  "log | 10", "paisa | 1000", "jaanta | 6" (kitne logon ko theek se jaante ho) lines do.'); return L.join('\n'); }
  const pot = members * amount;
  const risk = (members - known) * amount;
  L.push('  Log: ' + members + ' | paisa: Rs ' + amount + ' | gol: Rs ' + pot);
  L.push('  Theek se jaante ho: ' + known + ' | jokhim: Rs ' + risk);
  if (firstTake) L.push('  Pehla number: ' + firstTake + ' - uske paas jokhim sabse zyada');
  L.push('');
  L.push(risk > pot * 0.3 ? 'Jokhim zyada hai - kam paisa ya kam log karo, ya anjaan logon ko hatao.' : 'Jokhim theek hai, par likh kar rakho: kis mahine kisko kitna.');
  return L.join('\n');
});

auto('committee-close', 'Committee closing', 'Kitne mahine chale aur kisne kitna diya - hisaab barabar hai?', v => {
  const L = ['Committee closing:'], rows = [];
  let amount = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (a) { amount = Number(a[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const paid = Number((p[1] || '').replace(/[^0-9]/g, ''));
    const got = Number((p[2] || '0').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(paid)) return;
    rows.push({ n: p[0], paid, got: isNaN(got) ? 0 : got });
  });
  if (!rows.length) { L.push('  Format: Ali | 10 | 10000   (kitne mahine diye | kitna mila)'); return L.join('\n'); }
  let totPaid = 0, totGot = 0;
  rows.forEach(r => {
    totPaid += r.paid; totGot += r.got;
    L.push('  - ' + r.n + ': diye ' + r.paid + ' mahine, mila Rs ' + r.got);
  });
  L.push('');
  L.push('Kul diya: ' + totPaid + ' mahine | kul mila: Rs ' + totGot);
  if (amount) L.push('  Har mahine Rs ' + amount + ' ke hisaab se: Rs ' + totPaid * amount + ' jama hua');
  L.push('Yaad rakho: aakhri mahine me sabka hisaab likh kar sabke saamne padho - committee tabhi theek chalti hai.');
  return L.join('\n');
});

auto('committee-early-exit', 'Early exit', 'Member ne kitne mahine diye aur kitna mila - hisaab kaise karein.', v => {
  const L = ['Early exit:'];
  let paid = 0, got = 0, amount = 0, members = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(diye|paid|mahine)\s*\|?\s*(\d+)/i);
    if (a) { paid = Number(a[2]); return; }
    const b = t.match(/^(mila|got|liya)\s*\|?\s*([0-9.]+)/i);
    if (b) { got = Number(b[2]); return; }
    const c = t.match(/^(paisa|amount)\s*\|?\s*([0-9.]+)/i);
    if (c) { amount = Number(c[2]); return; }
    const d = t.match(/^(log|members)\s*\|?\s*(\d+)/i);
    if (d) { members = Number(d[2]); return; }
  });
  if (!paid || !amount) { L.push('  "diye | 4" (mahine), "paisa | 1000", "mila | 0" lines do.'); return L.join('\n'); }
  const gave = paid * amount;
  const diff = gave - got;
  L.push('  Diya: ' + paid + ' mahine x Rs ' + amount + ' = Rs ' + gave);
  L.push('  Mila: Rs ' + got);
  L.push(diff > 0 ? '  Wapas lena hai: Rs ' + diff : diff < 0 ? '  Wapas dena hai: Rs ' + Math.abs(diff) : '  Hisaab barabar.');
  if (members) L.push('  Baaki ' + (members - 1) + ' member par asar: Rs ' + Math.round(Math.abs(diff) / Math.max(1, members - 1)) + ' per member');
  L.push('');
  L.push('Yaad rakho: committee shuru hone se pehle hi likh lo ki beech me nikalne par kya hoga - baad me baat karna mushkil hota hai.');
  return L.join('\n');
});
;

/* ==== auto59.js ==== */
/* Zama OS - batch 59: new unique rows #511-#520 (bazaar bhav) */
auto('bhav-log', 'Rate log', 'Saaman | rate lines - average, sabse sasta aur mehnga din.', v => {
  const L = ['Rate log:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const r = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    rows.push({ n: p[0], r });
  });
  if (!rows.length) { L.push('  Format: tamatar | 40'); return L.join('\n'); }
  const rates = rows.map(x => x.r);
  const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
  rows.forEach(x => L.push('  - ' + x.n + ': Rs ' + x.r + (x.r > avg ? ' (average se upar)' : x.r < avg ? ' (average se neeche)' : '')));
  L.push('');
  L.push('Average: Rs ' + (Math.round(avg * 100) / 100) + ' | sabse sasta: Rs ' + Math.min.apply(null, rates) + ' | sabse mehnga: Rs ' + Math.max.apply(null, rates));
  L.push('Yaad rakho: average se neeche mile to thoda zyada le lo - thodi der me rate badal jata hai.');
  return L.join('\n');
});

auto('buy-day', 'Cheapest day', 'Din | rate lines - kis din lena sasta padega.', v => {
  const L = ['Cheapest day:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const r = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    rows.push({ n: p[0], r });
  });
  if (!rows.length) { L.push('  Format: Somvar | 40'); return L.join('\n'); }
  rows.sort((a, b) => a.r - b.r);
  rows.forEach((x, i) => L.push('  ' + (i + 1) + '. ' + x.n + ': Rs ' + x.r));
  const gap = rows[rows.length - 1].r - rows[0].r;
  L.push('');
  L.push('Sabse sasta: ' + rows[0].n + ' (Rs ' + rows[0].r + ') | mehnga: ' + rows[rows.length - 1].n + ' (Rs ' + rows[rows.length - 1].r + ')');
  L.push('Fark: Rs ' + (Math.round(gap * 100) / 100) + ' - 10 kg par Rs ' + Math.round(gap * 10));
  return L.join('\n');
});

auto('rate-trend', 'Rate trend', 'Rate ki lines - pehle se ab rate badha ya ghata.', v => {
  const L = ['Rate trend:'], rates = [];
  lines(v).forEach(l => {
    const n = Number(l.replace(/[^0-9.]/g, ''));
    if (!isNaN(n) && n > 0) rates.push(n);
  });
  if (rates.length < 2) { L.push('  Rate ki lines likho (ek line me ek rate).'); return L.join('\n'); }
  const half = Math.floor(rates.length / 2);
  const first = rates.slice(0, half || 1), last = rates.slice(half || 1);
  const a1 = first.reduce((a, b) => a + b, 0) / first.length;
  const a2 = last.reduce((a, b) => a + b, 0) / last.length;
  const chg = (a2 - a1) / a1 * 100;
  L.push('  Pehle: average Rs ' + (Math.round(a1 * 100) / 100) + ' | ab: Rs ' + (Math.round(a2 * 100) / 100));
  L.push('  Badlaav: ' + (chg >= 0 ? '+' : '') + (Math.round(chg * 10) / 10) + '%');
  L.push(chg > 10 ? '  Rate tezi se badh raha hai - abhi le lo.' : chg < -10 ? '  Rate gir raha hai - thoda ruk jao.' : '  Rate theek hai.');
  L.push('');
  L.push('Yaad rakho: 2-3 din ka rate dekh kar faisla karo - ek din ka rate galat tasveer deta hai.');
  return L.join('\n');
});

auto('monthly-average', 'Monthly average', 'Mahina | kharch lines - kis mahine zyada gaya.', v => {
  const L = ['Monthly average:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const amt = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(amt)) return;
    rows.push({ n: p[0], a: amt });
  });
  if (!rows.length) { L.push('  Format: January | 4200'); return L.join('\n'); }
  const tot = rows.reduce((a, b) => a + b.a, 0), avg = tot / rows.length;
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.a + ' (' + (r.a >= avg ? '+' : '') + Math.round((r.a - avg) / (avg || 1) * 100) + '%)'));
  const sorted = rows.slice().sort((a, b) => b.a - a.a);
  L.push('');
  L.push('Total: Rs ' + tot + ' | average: Rs ' + Math.round(avg));
  L.push('Sabse zyada: ' + sorted[0].n + ' | sabse kam: ' + sorted[sorted.length - 1].n);
  L.push('Yaad rakho: mahine ka average pata ho to agli baar budget banana aasan hota hai.');
  return L.join('\n');
});

auto('bhav-alert', 'Rate alert', 'Saaman | rate | limit lines - kya mehnga ho gaya.', v => {
  const L = ['Rate alert:'], high = [], ok = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const r = Number(p[1].replace(/[^0-9.]/g, ''));
    const lim = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    (lim && r > lim ? high : ok).push(p[0] + ': Rs ' + r + (lim ? ' (limit Rs ' + lim + ')' : ''));
  });
  if (!high.length && !ok.length) { L.push('  Format: tamatar | 40 | 35   (rate | limit)'); return L.join('\n'); }
  L.push('  Limit se zyada (' + high.length + '):');
  if (high.length) high.forEach(x => L.push('    ! ' + x)); else L.push('    koi nahi');
  L.push('  Theek (' + ok.length + '):');
  if (ok.length) ok.forEach(x => L.push('    - ' + x)); else L.push('    koi nahi');
  L.push('');
  L.push(high.length ? 'Mehnga saaman aaj mat lo - doosri sabzi ya doosri dukaan dekho.' : 'Sab rate limit ke andar hain.');
  return L.join('\n');
});

auto('rate-diff-shop', 'Which shop cheaper', 'Saaman | dukaan A | dukaan B lines - kahan kitna sasta.', v => {
  const L = ['Which shop cheaper:'], rows = [];
  let a = 0, b = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 3) return;
    const pa = Number(p[1].replace(/[^0-9.]/g, ''));
    const pb = Number(p[2].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(pa) || isNaN(pb)) return;
    rows.push({ n: p[0], a: pa, b: pb });
    a += pa; b += pb;
  });
  if (!rows.length) { L.push('  Format: tamatar | 40 | 45'); return L.join('\n'); }
  rows.forEach(r => L.push('  - ' + r.n + ': Rs ' + r.a + ' vs Rs ' + r.b + (r.a === r.b ? ' (barabar)' : r.a < r.b ? ' (pehli dukaan sasti)' : ' (doosri dukaan sasti)')));
  L.push('');
  L.push('Pehli dukaan: Rs ' + a + ' | doosri: Rs ' + b);
  L.push(Math.abs(a - b) < 1 ? 'Dono barabar hain.' : (a < b ? 'Pehli dukaan' : 'Doosri dukaan') + ' se Rs ' + Math.abs(a - b) + ' bachta hai.');
  return L.join('\n');
});

auto('season-compare', 'Season compare', 'Do mauke ke rate - kis mausam me sasta milta hai.', v => {
  const L = ['Season compare:'];
  let r1 = 0, r2 = 0, n1 = '', n2 = '';
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const r = Number(p[1].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    if (!n1) { n1 = p[0]; r1 = r; } else if (!n2) { n2 = p[0]; r2 = r; }
  });
  if (!n2) { L.push('  Do lines: "sardi | 30" aur "garmi | 45"'); return L.join('\n'); }
  const chg = (r2 - r1) / r1 * 100;
  L.push('  ' + n1 + ': Rs ' + r1 + ' | ' + n2 + ': Rs ' + r2);
  L.push('  Fark: ' + (chg >= 0 ? '+' : '') + (Math.round(chg * 10) / 10) + '%');
  L.push('');
  L.push((r1 < r2 ? n1 : n2) + ' me sasta hai. Yaad rakho: saste mausam me sookha ya store karne wala saaman le lo.');
  return L.join('\n');
});

auto('price-rise-impact', 'Price rise impact', 'Purana rate, naya rate aur kitna lagta hai - mahine par asar.', v => {
  const L = ['Price rise impact:'];
  let old = 0, now = 0, qty = 0, unit = 'kg';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const a = t.match(/^(purana|old)\s*\|?\s*([0-9.]+)/i);
    if (a) { old = Number(a[2]); return; }
    const b = t.match(/^(naya|new|ab)\s*\|?\s*([0-9.]+)/i);
    if (b) { now = Number(b[2]); return; }
    const c = t.match(/^(kitna|qty|lagta)\s*\|?\s*([0-9.]+)\s*(kg|litre)?/i);
    if (c) { qty = Number(c[2]); if (c[3]) unit = c[3]; return; }
  });
  if (!old || !now || !qty) { L.push('  "purana | 40", "naya | 48", "kitna | 30" lines do.'); return L.join('\n'); }
  const diff = now - old;
  L.push('  Purana: Rs ' + old + ' | naya: Rs ' + now + ' | mahine me: ' + qty + ' ' + unit);
  L.push('  Fark: Rs ' + (Math.round(diff * 100) / 100) + ' per ' + unit + ' (' + Math.round(diff / old * 100) + '%)');
  L.push('  Mahine ka extra: Rs ' + Math.round(diff * qty));
  L.push('  Saal ka extra: Rs ' + Math.round(diff * qty * 12));
  L.push('');
  L.push('Yaad rakho: ' + (diff > 0 ? 'rate badhne par kharcha kam karo ya sasta badal dekho.' : 'rate girne par stock bhar lo agar saaman kharab na ho.'));
  return L.join('\n');
});

auto('budget-list', 'Budget list', 'Saaman | rate lines aur budget - kya aa sakta hai.', v => {
  const L = ['Budget list:'];
  let budget = 0; const rows = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const b = t.match(/^(budget|paisa)\s*\|?\s*([0-9.]+)/i);
    if (b) { budget = Number(b[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const r = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(r)) return;
    rows.push({ n: p[0], r });
  });
  if (!budget || !rows.length) { L.push('  "budget | 500" aur phir: sabun | 35'); return L.join('\n'); }
  rows.sort((a, b) => a.r - b.r);
  let spent = 0; const take = [], left = [];
  rows.forEach(x => { if (spent + x.r <= budget) { spent += x.r; take.push(x); } else left.push(x); });
  L.push('  Budget: Rs ' + budget);
  L.push('  Le sakte ho (' + take.length + '):');
  take.forEach(x => L.push('    [x] ' + x.n + ' - Rs ' + x.r));
  if (left.length) { L.push('  Nahi aa raha (' + left.length + '):'); left.forEach(x => L.push('    [ ] ' + x.n + ' - Rs ' + x.r)); }
  L.push('');
  L.push('Kharch: Rs ' + spent + ' | bacha: Rs ' + (budget - spent));
  L.push('Yaad rakho: pehle zaroori saaman lo - jo bacha usse baaki.');
  return L.join('\n');
});

auto('cheapest-basket', 'Cheapest basket', 'Saaman | dukaan A | dukaan B - poora jhola kahan sasta.', v => {
  const L = ['Cheapest basket:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 4) return;
    const q = Number((p[1] || '1').replace(/[^0-9.]/g, '')) || 1;
    const a = Number((p[2] || '').replace(/[^0-9.]/g, ''));
    const b = Number((p[3] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(a) || isNaN(b)) return;
    rows.push({ n: p[0], q, a, b, ta: q * a, tb: q * b });
  });
  if (!rows.length) { L.push('  Format: tamatar | 2 kg | 40 | 45   (kitna | dukaan A | dukaan B)'); return L.join('\n'); }
  let ta = 0, tb = 0;
  rows.forEach(r => { ta += r.ta; tb += r.tb; L.push('  - ' + r.n + ' (' + r.q + '): A Rs ' + r.ta + ' | B Rs ' + r.tb); });
  L.push('');
  L.push('Jhola A: Rs ' + Math.round(ta) + ' | Jhola B: Rs ' + Math.round(tb));
  L.push(Math.abs(ta - tb) < 1 ? 'Dono barabar.' : (ta < tb ? 'Dukaan A' : 'Dukaan B') + ' se Rs ' + Math.round(Math.abs(ta - tb)) + ' bachta hai.');
  L.push('Yaad rakho: sirf sasta dekh kar mat jao - aane-jaane ka kharcha bhi jodo.');
  return L.join('\n');
});
;
