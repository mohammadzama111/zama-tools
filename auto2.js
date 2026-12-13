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
