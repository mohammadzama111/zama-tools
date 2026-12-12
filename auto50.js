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
