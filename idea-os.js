/* Zama OS - Roz ka Idea Engine (tool #idea-engine).
   Roz ka set https://mohammadzama111.github.io/zama-idea/today.json se aata hai - GitHub Pages, free,
   koi key nahi, koi login nahi. Us repo ka daily.mjs har roz 05:30 IST par naya set likhta hai,
   aur wahi set uska subah ka report bhi uthata hai. Yahan kuch save nahi hota. */
reg('idea-engine', 'Roz ka Idea', 'Managing work', 'Roz', 'Roz naye ideas, kami, push aur naya program - tumhare asli kaam par, usi set se jo subah aata hai.', box => {
  const PAGE = 'https://mohammadzama111.github.io/zama-idea/';
  box.appendChild(h('h2', '', 'Roz ka Idea'));
  const note = h('p', '', 'Aaj ka set aa raha hai...');
  note.style.opacity = '.7';
  box.appendChild(note);
  const wrap = h('div');
  box.appendChild(wrap);
  const go = h('a', 'btn ghost sm', 'Pura page kholo');
  go.href = PAGE; go.target = '_blank'; go.rel = 'noopener';
  const foot = h('div');
  foot.style.marginTop = '12px';
  foot.appendChild(go);
  box.appendChild(foot);

  function line(label, text) {
    const d = h('div');
    d.style.margin = '2px 0 10px';
    const b = h('b', '', label);
    b.style.display = 'block';
    b.style.fontSize = '11px';
    b.style.letterSpacing = '.5px';
    b.style.textTransform = 'uppercase';
    b.style.opacity = '.6';
    d.appendChild(b);
    d.appendChild(document.createTextNode(text));
    return d;
  }
  function item(it, tag) {
    const c = h('div', 'box');
    const hd = h('div', 'hd');
    hd.appendChild(h('b', '', tag + ' · ' + it.title));
    c.appendChild(hd);
    if (it.why) c.appendChild(line('Kyun', it.why));
    if (it.do) c.appendChild(line(tag === 'Push' ? 'Aage badhao' : 'Karo', it.do + (it.time ? ' (' + it.time + ')' : '')));
    if (it.problem) {
      c.appendChild(line('Problem', it.problem));
      c.appendChild(line('Kharcha', it.cost));
      c.appendChild(line('Is hafte', it.use));
    }
    return c;
  }

  fetch(PAGE + 'today.json', { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(d => {
      const day = d.day || {};
      note.textContent = 'Aaj ka set: ' + (d.generatedFor || day.date || '') + (day.n ? ' · din ' + day.n : '');
      (day.ideas || []).forEach(it => wrap.appendChild(item(it, 'Idea')));
      (day.gaps || []).forEach(it => wrap.appendChild(item(it, 'Kami')));
      (day.push || []).forEach(it => wrap.appendChild(item(it, 'Push')));
      (day.programs || []).forEach(it => wrap.appendChild(item(it, 'Naya program')));
    })
    .catch(e => {
      note.textContent = 'Aaj ka set nahi mila (' + e.message + '). Pura page kholo - wahan bhi wahi set hai.';
    });
});
