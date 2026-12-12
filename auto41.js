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
