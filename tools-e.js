/* Zama Tools - the daily brief (system) */
function briefItems() {
  const plan = store('plan', null), exam = store('examPlan', null), q = store('queue', null), sites = store('siteResults', {});
  const items = [];
  if (plan) { const due = plan.items.filter(i => i.date === today() && !i.done); items.push({ k: 'Upload', v: due.length ? due.length + ' video aaj daalni hain (' + due.map(d => d.time).join(', ') + ')' : 'Aaj ke uploads ho gaye', ok: !due.length, go: '#/tools/planner' }); }
  if (exam) { const t = exam.items.filter(i => i.date === today() && !i.done); const study = exam.items.filter(i => !i.rev); const done = study.filter(i => i.done).length; items.push({ k: 'Padhai', v: t.length ? t.length + ' kaam aaj padhna hai' : 'Aaj ka portion poora', ok: !t.length, go: '#/tools/exam', extra: done + '/' + study.length + ' total' }); }
  if (q) { const left = Math.max(0, q.target - (q.day === today() ? q.doneToday : 0)); items.push({ k: 'Library', v: left ? left + ' books aaj daalni hain' : 'Aaj ka library target poora', ok: !left, go: '#/tools/queue' }); }
  const down = Object.keys(sites).filter(u => !sites[u].ok);
  if (Object.keys(sites).length) items.push({ k: 'Sites', v: down.length ? down.length + ' site band hai' : 'Saari sites khuli hain', ok: !down.length, go: '#/sites' });
  return items;
}
reg('brief', 'Daily brief', 'Managing work', 'system', 'Aaj ka poora kaam ek jagah - upload, padhai, library, sites.', box2 => {
  box2.appendChild(h('h2', '', 'Daily brief'));
  const out = h('div', 'out'); box2.appendChild(out);
  function render() {
    out.innerHTML = '';
    const items = briefItems();
    const d = new Date();
    out.appendChild(h('p', 'sub', d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })));
    if (!items.length) {
      const e = h('div', 'empty', 'Pehle Upload planner, Exam plan ya Library queue me apna kaam daalo - phir yahan roz ka poora brief milega.');
      out.appendChild(e);
    }
    items.forEach(it => {
      const b = h('div', 'box'); const hd = h('div', 'hd');
      hd.appendChild(h('b', '', it.k)); hd.appendChild(h('span', 'pill ' + (it.ok ? 'ok' : 'warn'), it.ok ? 'done' : 'baaki'));
      b.appendChild(hd); b.appendChild(h('div', '', it.v));
      if (it.extra) b.appendChild(h('div', 'muted', it.extra));
      const go = h('a', 'btn ghost sm', 'Kholo'); go.href = it.go; go.style.marginTop = '8px'; b.appendChild(go);
      out.appendChild(b);
    });
    const all = items.map(i => (i.ok ? '\u2713 ' : '\u2022 ') + i.k + ': ' + i.v).join('\n');
    out.appendChild(copyBtn(all, 'Brief copy karo'));
  }
  render();
  box2.appendChild(h('p', 'muted', 'Ye brief har baar apne aap banta hai jab aap dashboard ya ye page kholte ho.'));
});
