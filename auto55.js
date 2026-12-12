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
