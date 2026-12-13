/* Zama Tools - managing: work dashboard, library queue, message library */
const DASH = [
  { n: 'Husaini Library', u: 'https://zama-shai-book-library.edgeone.app/', s: 'Live', note: 'Kitabein: live count library site par (13 Dec 2026 ko 1,320 - dono copy same). Roz 50-100 add hoti hain' },
  { n: 'Husaini Library (Vercel copy)', u: 'https://zama-shia-book-library.vercel.app/', s: 'Live', note: 'Dono copy ek jaisi rakhni hai' },
  { n: 'Ahkam Seekho', u: 'https://www.instagram.com/ahkamseekho/', s: 'Live', note: 'Instagram + YouTube + Facebook - roz 3 upload' },
  { n: 'Islam Ki Tareekh', u: 'https://www.youtube.com/', s: 'Pending', note: 'YouTube channel - pehla video banana hai' },
  { n: 'Street Empire', u: 'https://zamacity.itch.io/', s: 'Live', note: 'Godot game - har update itch.io per' },
  { n: 'Jarvis', u: '', s: 'Paused', note: 'Voice assistant app' },
  { n: 'Zama Share', u: '', s: 'Pending', note: '' },
  { n: 'Zama Designs', u: 'https://www.instagram.com/zamadesigns.studio/', s: 'Live', note: 'Freelance design - pehla client order' },
  { n: 'Zama Studio', u: '', s: 'Live', note: 'Saare kaam ek app me' },
  { n: 'Zama Work Hub', u: '', s: 'Live', note: 'Kaam ka tracker' },
  { n: 'The Royal Cafe', u: '', s: 'Live', note: '' },
  { n: 'Bio site', u: 'https://mohammadzama111.github.io/', s: 'Live', note: 'Google per naam search ke liye' },
  { n: '@themoralstory_ai', u: 'https://www.instagram.com/themoralstory_ai/', s: 'Paused', note: 'Moral story page - abhi ruka hua' }
];
/* ---------- Library queue ---------- */
reg('queue', 'Library queue', 'Managing work', 'software', 'Roz ke 50 books ka hisaab - kaunsi upload hui, kaunsi baaki, category wise.', box2 => {
  box2.appendChild(h('h2', '', 'Library queue'));
  const out = h('div', 'out'); box2.appendChild(out);
  const row = h('div', 'row'); const ti = inp('Kitab ka naam'), ca = sel(['Darsi', 'Ahkam', 'Tareekh', 'Aqaid', 'Quran', 'Duas', 'Majlis', 'Other']);
  const ad = h('button', 'btn', 'Add karo'); ad.type = 'button';
  row.appendChild(ti); row.appendChild(ca); row.appendChild(ad); box2.appendChild(row);
  function render() {
    const st = store('queue', { target: 50, books: [], day: today(), doneToday: 0 });
    if (st.day !== today()) { st.day = today(); st.doneToday = 0; save('queue', st); }
    out.innerHTML = '';
    const top = h('div', 'box');
    top.appendChild(h('b', '', 'Aaj: ' + st.doneToday + ' / ' + st.target + ' books'));
    const bar = h('div', 'bar'); const f = h('i'); f.style.width = Math.min(100, Math.round(st.doneToday / st.target * 100)) + '%'; bar.appendChild(f); top.appendChild(bar);
    const left = Math.max(0, st.target - st.doneToday);
    top.appendChild(h('div', 'muted', left ? left + ' books baaki aaj ke target me' : 'Target poora! Shabash.'));
    const trow = h('div', 'row'); const tg = inp('Roz ka target', 'number'); tg.value = st.target;
    tg.onchange = () => { const s2 = store('queue', st); s2.target = parseInt(tg.value, 10) || 50; save('queue', s2); render(); };
    trow.appendChild(tg); top.appendChild(trow);
    out.appendChild(top);
    const byCat = {}; st.books.forEach(b => { if (b.s === 'Uploaded') byCat[b.c] = (byCat[b.c] || 0) + 1; });
    const catLine = Object.keys(byCat).map(k => k + ': ' + byCat[k]).join(' \u00b7 ');
    if (catLine) out.appendChild(h('p', 'muted', 'Upload ho gayi - ' + catLine));
    const pending = st.books.filter(b => b.s !== 'Uploaded');
    out.appendChild(h('h3', '', 'Baaki (' + pending.length + ')'));
    if (!pending.length) out.appendChild(h('p', 'muted', 'Koi kitab pending nahi.'));
    st.books.forEach((b, i) => {
      if (b.s === 'Uploaded') return;
      const li = h('div', 'tick');
      const s = sel(['To upload', 'Uploaded', 'Cover fixed', 'Duplicate']);
      s.value = b.s; s.style.width = '140px'; s.style.flex = '0 0 140px';
      s.onchange = () => {
        const q = store('queue', null); q.books[i].s = s.value;
        if (s.value === 'Uploaded') { if (q.day !== today()) { q.day = today(); q.doneToday = 0; } q.doneToday++; }
        save('queue', q); render();
      };
      const nm = h('span', '', b.t + '  '); nm.style.flex = '1'; li.appendChild(nm);
      li.appendChild(h('span', 'pill', b.c)); li.appendChild(s);
      const del = h('button', 'btn ghost sm', '\u00d7'); del.type = 'button';
      del.onclick = () => { const q = store('queue', null); q.books.splice(i, 1); save('queue', q); render(); };
      li.appendChild(del); out.appendChild(li);
    });
    const exp = h('button', 'btn ghost sm', 'CSV download'); exp.type = 'button';
    exp.onclick = () => {
      const q = store('queue', null);
      const csv = 'title,category,status\n' + q.books.map(b => '"' + b.t.replace(/"/g, '""') + '","' + b.c + '","' + b.s + '"').join('\n');
      download(new Blob([csv], { type: 'text/csv' }), 'library-queue-' + today() + '.csv');
    };
    out.appendChild(exp);
  }
  ad.onclick = () => {
    const t = ti.value.trim(); if (!t) return;
    const q = store('queue', { target: 50, books: [], day: today(), doneToday: 0 });
    t.split('\n').forEach(x => { if (x.trim()) q.books.push({ t: x.trim(), c: ca.value, s: 'To upload' }); });
    ti.value = ''; save('queue', q); render();
  };
  ti.addEventListener('keydown', e => { if (e.key === 'Enter') ad.click(); });
  render();
});

/* ---------- Message library ---------- */
const MSGS = [
  { t: 'Library invite', b: 'Assalamu alaikum {naam},\n\nHusaini Library per 1,300+ Urdu Shia kitaabein muft milti hain - darsi, ahkam, tareekh, sab.\n\nLink: https://zama-shai-book-library.edgeone.app/\n\nPadhein, download karein aur dua me yaad rakhein.' },
  { t: 'Book request ka jawab', b: '{naam} bhai, aapki kitab "{}" library per daal di gayi hai. Search me naam likh kar dekh lein. Koi aur kitab chahiye ho to bata dein.' },
  { t: 'Ahkam video share', b: 'Naya video aa gaya hai: {topic}\n\nDekhein aur share karein - jaanna har Shia per zaroori hai.\nInstagram: @ahkamseekho' },
  { t: 'Design ka rate', b: 'Assalamu alaikum {naam},\n\n{kaam} ka rate: Rs {rate}\nDelivery: {din} din\nAdvance: 50%\n\nSample dekhna ho to bata dein. Shukriya.' },
  { t: 'Thank you', b: 'JazakAllah {naam}! Aapke message ka shukriya. Koi bhi zaroorat ho to bejhijhak batayein.' },
  { t: 'Busy hoon', b: 'Abhi thoda busy hoon, {waqt} tak free ho kar jawab deta hoon. InshaAllah.' }
];
reg('msgs', 'Message library', 'Managing work', 'tool', 'Baar baar bhejne wale WhatsApp messages save karo - search karo, copy karo, bhej do.', box2 => {
  box2.appendChild(h('h2', '', 'Message library'));
  const out = h('div', 'out'); box2.appendChild(out);
  const search = inp('Message dhoondo...'); box2.appendChild(search);
  function render() {
    const list = store('msgs', MSGS);
    out.innerHTML = '';
    const q = search.value.trim().toLowerCase();
    const shown = list.filter(m => !q || m.t.toLowerCase().includes(q) || m.b.toLowerCase().includes(q));
    if (!shown.length) out.appendChild(h('p', 'muted', 'Kuch nahi mila.'));
    shown.forEach(m => {
      const b = h('div', 'box'); const hd = h('div', 'hd');
      hd.appendChild(h('b', '', m.t)); hd.appendChild(copyBtn(m.b));
      const wa = h('a', 'btn ghost sm', 'WhatsApp'); wa.href = 'https://wa.me/?text=' + encodeURIComponent(m.b); wa.target = '_blank'; wa.rel = 'noopener';
      hd.appendChild(wa); b.appendChild(hd);
      b.appendChild(h('pre', '', m.b));
      out.appendChild(b);
    });
  }
  search.addEventListener('input', render);
  const nw = inp('Naya message ka naam'), nb = ta('Message likho... {naam} jaisi jagah chhod sakte ho', 4);
  const ad = h('button', 'btn', 'Save karo'); ad.type = 'button';
  ad.onclick = () => { if (!nb.value.trim()) return; const l = store('msgs', MSGS); l.unshift({ t: nw.value.trim() || 'Message', b: nb.value.trim() }); save('msgs', l); nw.value = ''; nb.value = ''; render(); };
  box2.appendChild(h('h3', '', 'Naya message')); box2.appendChild(field('Naam', nw)); box2.appendChild(field('Message', nb)); box2.appendChild(ad);
  render();
});
