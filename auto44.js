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
