/* Zama OS - Chains: 1,000 tools ko ek saath chalao.
   1) Chain - do ya zyada tools ek tarteeb me. Pehle ka output doosre ka input.
      Ek tap me poori chain, naam se save, baad me badal ya hata sakte ho.
   2) Schedule - saved chain roz ek waqt par. App khula ho to usi waqt chalta hai.
      Phone band tha to agle kholne par khud chalta hai aur saaf likhta hai ki
      kaunsa din chhoot gaya - chup-chaap kuch nahi hota.
   3) Auto-pick search me hai (ui.js): jo tool pehle use kiya, wo usi sawal par
      upar aata hai.

   Sab kuch isi browser me chalta hai - koi server nahi, kuch bahar nahi jata.
   Chain me publish, delete, paisa ya account wala koi kaam nahi chal sakta:
   aisa tool chain me jodte waqt hi rok diya jata hai. */
(function () {
  'use strict';
  var CH_KEY = 'chains', SCH_KEY = 'chainSched', RUN_KEY = 'chainRuns';
  var MAX_RUNS = 20, KEEP_OUT = 600;
  if (typeof LOG_LABEL !== 'undefined') {
    LOG_LABEL.chains = 'Chain save hui';
    LOG_LABEL.chainSched = 'Chain ka schedule save hua';
    LOG_LABEL.chainRuns = 'Chain chali';
  }

  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36); }
  function p2(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function parseYmd(s) {
    var p = String(s || '').split('-');
    if (p.length !== 3) return null;
    return new Date(+p[0], +p[1] - 1, +p[2], 0, 0, 0, 0);
  }
  function daysBetween(a, b) {
    var x = parseYmd(a), y = parseYmd(b);
    if (!x || !y) return 0;
    return Math.round((y - x) / 86400000);
  }
  function clock(ts) {
    var d = new Date(ts);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' +
      d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }

  /* ---------- data ---------- */
  function chains() { var l = store(CH_KEY, []); return Array.isArray(l) ? l : []; }
  function saveChains(l) { return save(CH_KEY, l); }
  function chainOf(id) { return chains().filter(function (c) { return c.id === id; })[0] || null; }
  /* chain hatao - uske schedule bhi saath jate hain, warna schedule khaali chain par chalta rehta */
  function deleteChain(id) {
    var c = chainOf(id);
    saveChains(chains().filter(function (x) { return x.id !== id; }));
    saveSchedules(schedules().filter(function (x) { return x.chain !== id; }));
    addLog('Chain hatayi: ' + (c ? c.name : id));
    notices.push('Chain hatayi' + (c ? ': ' + c.name : '') + ' (uska schedule bhi hat gaya).');
    return true;
  }
  function schedules() { var l = store(SCH_KEY, []); return Array.isArray(l) ? l : []; }
  function saveSchedules(l) { return save(SCH_KEY, l); }
  function runs() { var l = store(RUN_KEY, []); return Array.isArray(l) ? l : []; }
  function addRun(r) {
    var l = runs(); l.unshift(r); save(RUN_KEY, l.slice(0, MAX_RUNS));
  }
  function toolOf(id) {
    if (typeof AUTOS === 'undefined') return null;
    for (var i = 0; i < AUTOS.length; i++) if (AUTOS[i].id === id) return AUTOS[i];
    return null;
  }

  /* ---------- safety: kya chain me nahi chalega ----------
     Zama OS ke tools sirf text par kaam karte hain - koi publish, delete ya paisa
     nahi. Phir bhi chain me wo cheezein band hain jo (a) file maangti hain,
     ya (b) browser se bahar kuch likhne bhejne ki koshish karti hain. */
  var WRITE_API = /navigator\.share|clipboard\.write|document\.cookie\s*=|localStorage\.setItem|window\.open|form\.submit|method\s*:\s*['"](POST|PUT|PATCH|DELETE)['"]|indexedDB/i;
  var DENY_ID = ['publish', 'delete', 'delete-all', 'pay', 'spend', 'send-message', 'upload-file'];
  function blockReason(t) {
    if (!t) return 'Ye tool ab maujood nahi hai (list badal gayi).';
    if (t.file) return 'Is tool ko file chahiye - chain me nahi chalta.';
    if (DENY_ID.indexOf(t.id) >= 0) return 'Publish / delete / paisa type ka kaam chain me band hai - wo haath se karo.';
    var src = '';
    try { src = String(t.run); } catch (e) { src = ''; }
    if (WRITE_API.test(src)) return 'Ye tool browser se bahar kuch bhejta/likhta hai - chain me band hai, haath se chalao.';
    return '';
  }

  /* ---------- runner ---------- */
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms || 0); }); }
  async function runChain(chain, input, onStep) {
    var steps = (chain && chain.steps) || [];
    var cur = String(input == null ? (chain && chain.input) || '' : input);
    var done = [];
    if (!steps.length) return { ok: false, steps: done, out: cur, err: 'Chain me koi tool nahi hai.' };
    for (var i = 0; i < steps.length; i++) {
      var t = toolOf(steps[i]);
      var bad = blockReason(t);
      if (bad) {
        done.push({ id: steps[i], name: t ? t.name : steps[i], ok: false, err: bad, out: '' });
        return { ok: false, steps: done, out: cur, err: bad };
      }
      var t0 = Date.now(), res = '';
      try {
        res = await t.run(cur, null);
        if (res == null) res = '';
        res = String(res);
      } catch (e) {
        var msg = (e && e.message) ? e.message : String(e);
        done.push({ id: t.id, name: t.name, ok: false, err: msg, ms: Date.now() - t0, out: '' });
        return { ok: false, steps: done, out: cur, err: t.name + ': ' + msg };
      }
      done.push({ id: t.id, name: t.name, ok: true, ms: Date.now() - t0, out: res });
      cur = res;
      if (onStep) { try { onStep(i, done[i], steps.length); } catch (e) { } }
      await wait(16); /* screen ko saans lene do - chain chalte waqt page atakta nahi */
    }
    return { ok: true, steps: done, out: cur };
  }

  /* ---------- schedule ---------- */
  var busy = {};       /* ek schedule ek waqt me ek hi baar */
  var notices = [];    /* is session me kya hua - page par dikhane ke liye */

  function scheduleState(s, now) {
    var c = chainOf(s.chain);
    if (!s.on) return { k: 'band', t: 'Schedule band hai' };
    if (!c) return { k: 'bad', t: 'Chain hat gayi - ye schedule kuch nahi chala sakta' };
    if (s.lastDay === ymd(now)) return { k: 'ok', t: 'Aaj ' + s.time + ' par chala' };
    var p = String(s.time || '08:00').split(':');
    var due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), +p[0] || 0, +p[1] || 0, 0, 0);
    if (now < due) return { k: 'wait', t: 'Aaj ' + s.time + ' par chalega' };
    return { k: 'late', t: 'Aaj ' + s.time + ' ka reh gaya - abhi chal jayega' };
  }

  async function runScheduled(s, dueAt, now) {
    if (busy[s.id]) return;
    var c = chainOf(s.chain);
    if (!c) { notices.push('Ek schedule ki chain mil nahi rahi - usko hata do.'); return; }
    if (!String(c.input || '').trim()) {
      s.lastDay = ymd(now); s.lastOk = false; s.lastNote = 'input khaali tha';
      saveSchedules(schedules().map(function (x) { return x.id === s.id ? s : x; }));
      addRun({ at: Date.now(), chain: c.id, name: c.name, ok: false, late: false, note: 'Chain ka input khaali hai - kuch nahi chala', steps: [] });
      notices.push('"' + c.name + '" ka input khaali hai, isliye schedule par kuch nahi chala. Chain me input likho.');
      addLog('Chain schedule nahi chala (input khaali): ' + c.name);
      return;
    }
    busy[s.id] = true;
    var missed = s.lastDay ? Math.max(0, daysBetween(s.lastDay, ymd(now)) - 1) : 0;
    var lateMin = Math.max(0, Math.round((now - dueAt) / 60000));
    var r = await runChain(c, c.input, null);
    busy[s.id] = false;
    var list = schedules();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id !== s.id) continue;
      list[i].lastDay = ymd(now);
      list[i].lastAt = Date.now();
      list[i].lastOk = !!r.ok;
      list[i].lastNote = r.ok ? 'theek chala' : (r.err || 'fail');
    }
    saveSchedules(list);
    addRun({
      at: Date.now(), chain: c.id, name: c.name, ok: !!r.ok, late: lateMin > 5, missed: missed,
      note: r.ok ? '' : (r.err || 'fail'),
      steps: r.steps.map(function (x) { return { id: x.id, name: x.name, ok: x.ok, ms: x.ms || 0, out: String(x.out || '').slice(0, KEEP_OUT), err: x.err || '' }; })
    });
    var line = 'Schedule chala: ' + c.name + ' - ' + (r.ok ? 'theek' : 'fail (' + (r.err || '') + ')');
    if (lateMin > 5) line += ' | ' + lateMin + ' minute late (phone band tha)';
    if (missed > 0) line += ' | ' + missed + ' din chhoot gaye';
    addLog(line);
    notices.push(line);
    try { ZCHAIN.paint(); } catch (e) { }
  }

  async function checkDue(now) {
    now = now || new Date();
    var list = schedules();
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s.on) continue;
      if (s.lastDay === ymd(now)) continue;
      var p = String(s.time || '08:00').split(':');
      var due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), +p[0] || 0, +p[1] || 0, 0, 0);
      if (now < due) continue;
      await runScheduled(s, due, now);
    }
  }

  /* ---------- chhota UI ---------- */
  function stepsLine(c) {
    return c.steps.map(function (id) { var t = toolOf(id); return t ? t.name : id; }).join('  \u2192  ');
  }
  function noticeBox() {
    var b = h('div', 'box');
    b.appendChild(h('b', '', 'Chains ka hisaab'));
    if (!notices.length) {
      b.appendChild(h('div', 'muted', 'Is baar kholne par koi scheduled chain chalne ki zarurat nahi thi.'));
    } else {
      notices.slice(-4).forEach(function (n) { b.appendChild(h('div', 'muted', '\u2022 ' + n)); });
    }
    var last = runs()[0];
    if (last) {
      b.appendChild(h('div', 'muted', 'Aakhri baar: ' + last.name + ' - ' + clock(last.at) + ' (' + (last.ok ? 'theek chala' : 'fail') + ')'));
    }
    b.appendChild(h('div', 'muted', 'Dhyan do: schedule tabhi chalta hai jab Zama OS khula ho. Phone band tha to agle kholne par khud chalta hai aur yahan likh deta hai ki kitna chhoot gaya - chup-chaap kuch nahi hota.'));
    return b;
  }
  function chainCard(c) {
    var card = h('div', 'proj');
    var top = h('div', 'top');
    top.appendChild(h('b', '', c.name));
    top.appendChild(h('span', 'st ' + (c.steps.length > 1 ? 'live' : 'paused'), c.steps.length + ' step'));
    card.appendChild(top);
    card.appendChild(h('div', 'note', stepsLine(c)));
    var sched = schedules().filter(function (s) { return s.chain === c.id && s.on; })[0];
    card.appendChild(h('div', 'muted', sched ? 'Roz ' + sched.time + ' par chalta hai' : 'Roz ka time set nahi hai'));
    var row = h('div', 'row'); row.style.marginTop = '8px';
    var run = h('button', 'btn sm', 'Chalao'); run.type = 'button';
    run.onclick = function () { location.hash = '#/chains/' + c.id; };
    var edit = h('a', 'btn ghost sm', 'Sudharo'); edit.href = '#/chains/' + c.id;
    var del = h('button', 'btn ghost sm', 'Hatao'); del.type = 'button';
    del.onclick = function () {
      var yes = true;
      try { yes = window.confirm('"' + c.name + '" hata dein? Iska schedule bhi hat jayega.'); } catch (e) { yes = true; }
      if (!yes) return;
      deleteChain(c.id);
      paint();
    };
    row.appendChild(run); row.appendChild(edit); row.appendChild(del);
    card.appendChild(row);
    return card;
  }

  /* ---------- pages ---------- */
  function render(app, id) {
    if (id === 'new') return editor(app, null);
    if (id) return editor(app, chainOf(id));
    list(app);
  }
  function list(app) {
    var back = h('a', 'back', '\u2190 Automate'); back.href = '#/automate'; app.appendChild(back);
    app.appendChild(h('h1', '', 'Chains'));
    app.appendChild(h('p', 'sub', 'Do ya zyada tools ek tarteeb me - ek tap me poora kaam. Pehle ka output doosre ka input ban jata hai.'));
    app.appendChild(noticeBox());
    var mk = h('button', 'btn', '+ Naya chain banao'); mk.type = 'button';
    mk.onclick = function () { location.hash = '#/chains/new'; };
    app.appendChild(mk);
    var l = chains();
    app.appendChild(h('h3', '', 'Saved chains \u00b7 ' + l.length));
    if (!l.length) {
      app.appendChild(h('div', 'empty', 'Abhi koi chain nahi. "Naya chain banao" dabao, do tools chuno, naam do - bas.'));
    } else {
      l.forEach(function (c) { app.appendChild(chainCard(c)); });
    }
    var sch = schedules();
    app.appendChild(h('h3', '', 'Roz ke schedule \u00b7 ' + sch.length));
    if (!sch.length) app.appendChild(h('div', 'empty', 'Koi schedule nahi. Kisi chain ko kholo aur "Roz is waqt" set karo.'));
    sch.forEach(function (s) {
      var st = scheduleState(s, new Date());
      var row = h('div', 'proj');
      var top = h('div', 'top');
      top.appendChild(h('b', '', (chainOf(s.chain) || { name: 'Chain hat gayi' }).name));
      top.appendChild(h('span', 'st ' + (st.k === 'ok' ? 'live' : st.k === 'band' ? 'paused' : st.k === 'bad' ? 'broken' : 'pending'), s.time));
      row.appendChild(top);
      row.appendChild(h('div', 'note', st.t));
      var r2 = h('div', 'row'); r2.style.marginTop = '8px';
      var tg = h('button', 'btn ghost sm', s.on ? 'Band karo' : 'Chalu karo'); tg.type = 'button';
      tg.onclick = function () {
        var l2 = schedules();
        l2.forEach(function (x) { if (x.id === s.id) x.on = !x.on; });
        saveSchedules(l2); paint();
      };
      var del = h('button', 'btn ghost sm', 'Hatao'); del.type = 'button';
      del.onclick = function () {
        saveSchedules(schedules().filter(function (x) { return x.id !== s.id; }));
        paint();
      };
      r2.appendChild(tg); r2.appendChild(del);
      row.appendChild(r2);
      app.appendChild(row);
    });
    app.appendChild(h('h3', '', 'Aakhri runs'));
    var rl = runs();
    if (!rl.length) app.appendChild(h('div', 'empty', 'Abhi koi run nahi.'));
    rl.slice(0, 6).forEach(function (r) {
      var d = h('div', 'logrow');
      d.appendChild(h('time', '', clock(r.at)));
      var t = r.name + ' - ' + (r.ok ? 'theek chala' : 'fail') + (r.steps ? ' (' + r.steps.length + ' step)' : '') + (r.missed ? ' | ' + r.missed + ' din chhoot gaye' : '') + (r.late ? ' | late' : '');
      if (r.note) t += ' | ' + r.note;
      d.appendChild(h('span', '', t));
      app.appendChild(d);
    });
  }

  function editor(app, c) {
    var draft = c ? { id: c.id, name: c.name, steps: c.steps.slice(), input: c.input || '' } : { id: uid('c'), name: '', steps: [], input: '' };
    var back = h('a', 'back', '\u2190 Chains'); back.href = '#/chains'; app.appendChild(back);
    app.appendChild(h('h1', '', c ? 'Chain sudharo' : 'Naya chain'));
    app.appendChild(h('p', 'sub', 'Tools ko tarteeb me jodo. Neeche input wahi hai jo pehle tool ko milega.'));

    var name = inp('Chain ka naam - jaise "Roz ki safai"'); name.value = draft.name;
    app.appendChild(field('Naam', name));

    var stepsH3 = h('h3', '', 'Steps \u00b7 ' + draft.steps.length); app.appendChild(stepsH3);
    var stepsBox = h('div'); app.appendChild(stepsBox);
    function paintSteps() {
      stepsBox.innerHTML = '';
      if (!draft.steps.length) {
        stepsBox.appendChild(h('div', 'empty', 'Abhi koi tool nahi. Neeche search se tool jodo.'));
      }
      draft.steps.forEach(function (id, i) {
        var t = toolOf(id);
        var row = h('div', 'proj');
        var top = h('div', 'top');
        top.appendChild(h('b', '', (i + 1) + '. ' + (t ? t.name : id)));
        var btns = h('div', 'zrow');
        var up = h('button', 'btn ghost sm', '\u2191'); up.type = 'button';
        up.onclick = function () { if (i > 0) { var x = draft.steps[i - 1]; draft.steps[i - 1] = draft.steps[i]; draft.steps[i] = x; paintSteps(); } };
        var dn = h('button', 'btn ghost sm', '\u2193'); dn.type = 'button';
        dn.onclick = function () { if (i < draft.steps.length - 1) { var x = draft.steps[i + 1]; draft.steps[i + 1] = draft.steps[i]; draft.steps[i] = x; paintSteps(); } };
        var rm = h('button', 'btn ghost sm', '\u2715'); rm.type = 'button';
        rm.onclick = function () { draft.steps.splice(i, 1); paintSteps(); };
        btns.appendChild(up); btns.appendChild(dn); btns.appendChild(rm);
        top.appendChild(btns);
        row.appendChild(top);
        row.appendChild(h('div', 'muted', t ? t.desc : 'Tool list me nahi mila'));
        stepsBox.appendChild(row);
      });
      stepsH3.textContent = 'Steps \u00b7 ' + draft.steps.length;
    }
    paintSteps();

    var pick = inp('Tool dhoondo - jaise "csv saaf", "titles", "notes"');
    app.appendChild(field('Tool jodo', pick));
    var pickOut = h('div'); app.appendChild(pickOut);
    function paintPick() {
      pickOut.innerHTML = '';
      var q = pick.value.trim();
      if (!q) return;
      var hits = [];
      if (window.ZUI && ZUI.search) { try { hits = ZUI.search(q); } catch (e) { hits = []; } }
      if (!hits.length && typeof AUTOS !== 'undefined') {
        var n = q.toLowerCase();
        hits = AUTOS.filter(function (a) { return (a.name + ' ' + a.desc).toLowerCase().indexOf(n) >= 0; });
      }
      hits = hits.slice(0, 6);
      if (!hits.length) { pickOut.appendChild(h('div', 'muted', 'Kuch nahi mila. Doosra shabd try karo.')); return; }
      hits.forEach(function (t) {
        var row = h('div', 'proj');
        var top = h('div', 'top');
        top.appendChild(h('b', '', t.name));
        var why = blockReason(t);
        if (why) {
          var p = h('span', 'st broken', 'chain me nahi'); top.appendChild(p);
        } else {
          var add = h('button', 'btn sm', '+ Jodo'); add.type = 'button';
          add.onclick = function () { draft.steps.push(t.id); paintSteps(); pick.value = ''; paintPick(); };
          top.appendChild(add);
        }
        row.appendChild(top);
        row.appendChild(h('div', 'muted', t.desc));
        if (why) row.appendChild(h('div', 'muted', why));
        pickOut.appendChild(row);
      });
    }
    pick.addEventListener('input', paintPick);
    pick.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); paintPick(); } });

    var input = ta('Jo input pehle tool ko milega - schedule isi se chalega', 5);
    input.value = draft.input;
    app.appendChild(field('Input (schedule isi se chalega)', input));

    var row = h('div', 'row');
    var sv = h('button', 'btn', 'Save karo'); sv.type = 'button';
    var run = h('button', 'btn ghost', 'Chalao ab'); run.type = 'button';
    row.appendChild(sv); row.appendChild(run);
    if (c) {
      var delc = h('button', 'btn ghost sm', 'Chain hatao'); delc.type = 'button';
      delc.onclick = function () {
        var yes = true;
        try { yes = window.confirm('"' + (c.name || 'Ye chain') + '" hata dein? Iska schedule bhi hat jayega.'); } catch (e) { yes = true; }
        if (!yes) return;
        deleteChain(draft.id);
        location.hash = '#/chains';
      };
      row.appendChild(delc);
    }
    app.appendChild(row);

    /* schedule controls */
    var schWrap = h('div');
    app.appendChild(h('h3', '', 'Roz ka time'));
    app.appendChild(schWrap);
    function paintSch() {
      schWrap.innerHTML = '';
      var mine = schedules().filter(function (s) { return s.chain === draft.id; });
      if (!mine.length) {
        var tm = inp('08:00', 'time'); tm.value = '08:00';
        schWrap.appendChild(field('Roz is waqt chalao', tm));
        var b = h('button', 'btn ghost sm', 'Roz laga do'); b.type = 'button';
        b.onclick = function () {
          if (!String(input.value || '').trim()) { out.appendChild(box('Pehle input likho', 'Schedule par chain isi input se chalti hai. Neeche input likho, phir "Roz laga do" dabao.')); return; }
          saveDraft();
          var l = schedules();
          l.push({ id: uid('s'), chain: draft.id, time: tm.value || '08:00', on: true, lastDay: '', lastAt: 0 });
          saveSchedules(l);
          paintSch();
        };
        schWrap.appendChild(b);
      } else {
        mine.forEach(function (s) {
          var st = scheduleState(s, new Date());
          var b2 = h('div', 'box');
          b2.appendChild(h('b', '', s.time + ' roz \u00b7 ' + (s.on ? 'chal raha hai' : 'band')));
          b2.appendChild(h('div', 'muted', st.t));
          var r3 = h('div', 'row');
          var tg = h('button', 'btn ghost sm', s.on ? 'Band karo' : 'Chalu karo'); tg.type = 'button';
          tg.onclick = function () { var l = schedules(); l.forEach(function (x) { if (x.id === s.id) x.on = !x.on; }); saveSchedules(l); paintSch(); };
          var rm = h('button', 'btn ghost sm', 'Schedule hatao'); rm.type = 'button';
          rm.onclick = function () { saveSchedules(schedules().filter(function (x) { return x.id !== s.id; })); paintSch(); };
          r3.appendChild(tg); r3.appendChild(rm);
          b2.appendChild(r3);
          schWrap.appendChild(b2);
        });
      }
    }
    paintSch();

    var out = h('div', 'out'); app.appendChild(out);

    function saveDraft() {
      draft.name = name.value.trim() || 'Bina naam';
      draft.input = input.value;
      var l = chains();
      var i = -1;
      for (var k = 0; k < l.length; k++) if (l[k].id === draft.id) i = k;
      var rec = { id: draft.id, name: draft.name, steps: draft.steps.slice(), input: draft.input, made: Date.now() };
      if (i >= 0) { rec.made = l[i].made; l[i] = rec; } else l.push(rec);
      saveChains(l);
      return rec;
    }
    sv.onclick = function () {
      if (!draft.steps.length) { out.innerHTML = ''; out.appendChild(box('Steps khaali hain', 'Kam se kam do tools jodo - tabhi ye chain banegi.')); return; }
      saveDraft();
      out.innerHTML = '';
      out.appendChild(box('Save ho gaya', '"' + (name.value.trim() || 'Bina naam') + '" save hui - ' + draft.steps.length + ' step. Chains page par milegi.'));
    };
    run.onclick = async function () {
      if (!draft.steps.length) { out.innerHTML = ''; out.appendChild(box('Steps khaali hain', 'Pehle tools jodo, phir chalao.')); return; }
      saveDraft();
      out.innerHTML = '';
      var prog = h('div', 'muted', 'Chal raha hai... 0/' + draft.steps.length);
      out.appendChild(prog);
      var res = await runChain({ id: draft.id, name: name.value, steps: draft.steps, input: input.value }, input.value, function (i, st, n) {
        prog.textContent = 'Chal raha hai... ' + (i + 1) + '/' + n + ' (' + st.name + ')';
      });
      out.innerHTML = '';
      res.steps.forEach(function (st, i) {
        var b = box((i + 1) + '. ' + st.name + (st.ok ? ' \u00b7 ' + (st.ms || 0) + ' ms' : ' \u00b7 fail'), st.ok ? st.out : ('Error: ' + st.err));
        out.appendChild(b);
      });
      if (res.ok) out.appendChild(box('Aakhri output', res.out));
      addRun({
        at: Date.now(), chain: draft.id, name: name.value.trim() || 'Bina naam', ok: !!res.ok, note: res.ok ? '' : (res.err || ''),
        steps: res.steps.map(function (x) { return { id: x.id, name: x.name, ok: x.ok, ms: x.ms || 0, out: String(x.out || '').slice(0, KEEP_OUT), err: x.err || '' }; })
      });
      addLog('Chain chali: ' + (name.value.trim() || 'Bina naam') + ' (' + (res.ok ? 'theek' : 'fail') + ')');
      if (window.ZUI) { try { ZUI.pushRecent(draft.steps[0]); } catch (e) { } }
    };
  }

  /* ---------- ek jagah: jo chahiye likho, sahi tool khud chuno ----------
     Yahan koi model nahi hai - sirf shabd match hote hain. Isliye:
     - har tool ka naam, description, synonyms aur uske examples match surface hain
     - jo shabd kam tools me milta hai uski keemat zyada (idf)
     - jo tumne pehle chalaya, wo usi sawal par upar aata hai (seekhta hai)
     - pakka na ho to "pakka nahi pata" likhta hai, galat tool nahi chalata */
  var PICK_STOP = { karo: 1, karna: 1, kar: 1, kiya: 1, hai: 1, hain: 1, ka: 1, ki: 1, ke: 1, ko: 1, me: 1, mein: 1, se: 1, aur: 1, do: 1, ek: 1, ye: 1, yeh: 1, wo: 1, chahiye: 1, banao: 1, bana: 1, banao2: 1, dikhao: 1, dekh: 1, dekho: 1, jao: 1, kaisa: 1, kaise: 1, mujhe: 1, mera: 1, meri: 1, is: 1, us: 1, par: 1, per: 1, kuch: 1, sab: 1, bhi: 1, to: 1, hi: 1, ho: 1, koi: 1, dhoondo: 1, dhoond: 1, dhundh: 1, chalao: 1, chala: 1, batao: 1, bata: 1, likho: 1, likh: 1, kholo: 1, khol: 1, bhejo: 1, bhej: 1, wala: 1, wali: 1, karne: 1, liye: 1, please: 1, the: 1, a: 1, an: 1, of: 1, for: 1, to2: 1, my: 1, i: 1, want: 1, need: 1, give: 1, make: 1, me2: 1 };
  var IDX = null;
  function idx() {
    /* packs baad me load hote hain - index tabhi dobara banao jab tools badh jayein */
    if (IDX && IDX.length && (typeof AUTOS === 'undefined' || IDX.length >= AUTOS.length)) return IDX;
    IDX = [];
    if (window.ZUI && ZUI.index) { try { IDX = ZUI.index(); } catch (e) { IDX = []; } }
    if (!IDX.length && typeof AUTOS !== 'undefined') {
      IDX = AUTOS.map(function (a) { return { id: a.id, name: a.name, desc: a.desc, n: String(a.name).toLowerCase(), d: String(a.desc).toLowerCase(), all: (a.name + ' ' + a.desc).toLowerCase() }; });
    }
    return IDX;
  }
  /* tool ke description me "jaise ..." wale examples bhi match surface me jodo */
  function withExamples(t) {
    var s = t.all;
    var m = /jaise ([^.]{2,80})/i.exec(t.desc || '');
    if (m) s += ' ' + m[1].toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ');
    return s;
  }
  function tokens(q) {
    var raw = String(q || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').split(' ').filter(Boolean);
    var out = [], seen = {};
    raw.forEach(function (w) {
      if (w.length < 3 || PICK_STOP[w]) return;
      if (seen[w]) return;
      seen[w] = 1; out.push(w);
    });
    return out;
  }
  /* shabd ka match poora shabd ho - warna "ya" "zyada" me aur "down" "markdown" me mil jata hai */
  function tokSet(tool) {
    if (tool._tk) return tool._tk;
    var set = {};
    /* teen se chhote lafz ("ki", "ka", "me") match surface me nahi - warna "kitab"
       "ki" se match ho jata hai aur rasoi ki safai jaisa galat tool upar aa jata hai */
    (withExamples(tool)).toLowerCase().split(/[^a-z0-9\u0900-\u097f]+/).forEach(function (w) { if (w && w.length >= 3) set[w] = 1; });
    tool._tk = set;
    return set;
  }
  function tokHit(tool, w) {
    var set = tokSet(tool), k;
    if (!w || w.length < 3) return false;
    if (set[w]) return true;
    for (k in set) {
      if (k.length > w.length) { if (k.indexOf(w) === 0 && k.length - w.length <= 3) return true; }
      else if (w.indexOf(k) === 0 && w.length - k.length <= 3) return true;
    }
    return false;
  }
  /* poora shabd (prefix nahi) kitne tools me hai - junk "def"/"abc" aise kahin nahi milte */
  function wholeDf(w) {
    var list = idx(), n = 0;
    for (var i = 0; i < list.length; i++) if (tokSet(list[i])[w]) n++;
    return n;
  }
  function dfOf(w) {
    var list = idx(), n = 0;
    for (var i = 0; i < list.length; i++) if (tokHit(list[i], w)) n++;
    return n;
  }
  function hasWord(hay, w) { return hay.indexOf(w) >= 0; }
  function shapeWords(t) {
    var out = [], lines = t.split('\n').filter(function (l) { return l.trim(); });
    if (/<[a-z][^>]*>/i.test(t)) out.push('html');
    if (/^\s*[\{\[]/.test(t)) out.push('json');
    if (/https?:\/\//i.test(t)) out.push('url');
    if (/\bselect\b[\s\S]+\bfrom\b/i.test(t)) out.push('sql');
    var comma = lines.filter(function (l) { return l.indexOf(',') >= 0; }).length;
    if (lines.length > 1 && comma >= lines.length * 0.6) out.push('csv');
    var pipe = lines.filter(function (l) { return l.split('|').length > 2; }).length;
    if (lines.length && pipe >= lines.length * 0.6) out.push('|');
    return out;
  }
  /* chuno: tool ya chain - score ke saath */
  /* Uske apne kaam ke vaakya - shabd se seedha tool. Ye "samajh" nahi hai, ek
     shabd-list hai (jaise ui.js ki SYN list). Isse aage kuch nahi hota. */
  var INTENT = [
    [/kitab (ka |ki )?cover|book (ka )?cover|cover banao/, ['book-cover-brief']],
    [/caption|hashtag|insta post/i, ['captions', 'caption-slot', 'hashtag-mix']],
    [/duplicate (kitab|book)|kitab (do baar|repeat)|same kitab/i, ['dupes', 'duplicate-filenames']],
    [/(duplicate|dohri|repeat)[^.]*\b(kitab|book|title)|\b(kitab|book|title)[^.]*(duplicate|dohri)/i, ['dupes', 'duplicate-filenames']],
    [/file ?name|naam saaf|file ka naam/i, ['names', 'image-name-check']],
    [/description likho|book ki description|kitab ki description/i, ['descs']],
    [/pdf.*check|check.*pdf|pdf theek/i, ['pdf-preflight']],
    [/csv/i, ['csv', 'csv-empty-cells', 'csv-dupe-keys']],
    [/kitne shabd|word count|shabd gino/i, ['words-per-line', 'english-word-count', 'word-frequency']],
    [/html.*(text|nikalo)|text nikalo/i, ['strip-html']],
    [/json.*(table|md)|json dekho/i, ['json-to-md', 'json-keys']],
    [/sql|query banao/i, ['sql-where', 'sql-select-build']],
    [/site (down|band)|uptime|site check/i, ['watcher', 'broken-link-report']],
    [/secret|key leak|password leak/i, ['secret-scan', 'secret-scan-check']],
    [/notes/i, ['notes-per-chapter', 'note-format']],
    [/exam/i, ['exam', 'exam-papers', 'exam-answer-plan']],
    [/brief|aaj ka kaam|digest/i, ['brief', 'digest']],
    [/bijli|power bill|bill check/i, ['power-bill', 'bill-total-check', 'bill-estimate']],
    [/link/i, ['links', 'broken-link-report']],
    [/title/i, ['titles', 'title-length']],
    [/photo.*pdf|pdf.*photo|image.*pdf/i, ['photo-to-pdf']],
    [/target|roz kitni kitab/i, ['queue', 'chase-target']],
    [/udhaar|yaad dilane/i, ['udhaar-reminder-lines']],
    [/tab.*space|space.*tab/i, ['tabs-to-spaces']],
    [/duplicate line|dohri line/i, ['remove-dup-words', 'csv']],
    [/naam (badlo|badal|badle|saaf|theek)|rename/i, ['names', 'bulk-rename', 'image-name-check']],
    [/throttle|speed/i, []]
  ];
  function intentBoost(q) {
    var out = {}, i;
    for (i = 0; i < INTENT.length; i++) {
      if (INTENT[i][0].test(q)) INTENT[i][1].forEach(function (id) { out[id] = (out[id] || 0) + 12; });
    }
    return out;
  }
  /* Kaam ke lafz -> tool ki bhasha. Wo kaam batata hai ("size kam karo"), tool ka naam nahi.
     Isliye goal ke shabd pehle concept me badalte hain, phir tools se milaye jate hain. */
  var GOAL = [
    [/size (kam|chhota|chhoti)|chhota karo|halka karo|compress|ghatao|kam karo.*(size|wazan)/i, 'compress size reduce photo image'],
    [/bada karo|zoom|enlarge|resize/i, 'resize enlarge size'],
    [/saaf karo|clean|safai/i, 'clean cleanup trim'],
    [/nikalo|extract|alag karo/i, 'extract pick columns'],
    [/gino|ginti|count|kitne/i, 'count number total'],
    [/badlo|convert|me badal/i, 'convert to from'],
    [/hatao|remove|delete karo/i, 'remove delete'],
    [/theek karo|fix|sudharo/i, 'fix check repair'],
    [/compare|tulna|farq/i, 'compare diff'],
    [/plan banao|plan chahiye|timetable/i, 'plan schedule'],
    [/yaad dila|reminder|remind/i, 'reminder due'],
    [/hisab|hisaab|kitna (kharch|aaya|bana)|total/i, 'cost total calculate'],
    [/likho|likh do|draft|message banao/i, 'draft write text'],
    [/summary|saransh|chhota kar ke batao/i, 'summary brief short'],
    [/translate|tarjuma|urdu me|english me/i, 'translate language'],
    [/check karo|jaanch|verify|sahi hai/i, 'check verify test'],
    [/list banao|list chahiye/i, 'list rows'],
    [/kaise karu|kaise kare|steps|tarika/i, 'steps how plan'],
    [/kitna (paani|bijli|gas|petrol)|unit/i, 'units meter cost'],
    [/kab|deadline|last date|due/i, 'deadline due date']
  ];
  /* kaam ke lafz - ye kabhi akela faisla nahi karta ki kaunsa tool chale.
     "kitab list saaf karo" me asli cheez "kitab" hai, "saaf karo" nahi. */
  var ACTION = {};
  ('saaf safai clean cleanup trim likho likh banao bana banaun karo kar karna kiya chuno dhoondo dhundh hatao nikalo badlo badal gino ginti ' +
   'check jaanch theek sudharo plan hisaab yaad kaise kya koi kuch karna chahta chahiye de do ' +
   'kam zyada chhota chhote bada bade naya nayi purana purani alag dobara jaldi sahi accha poora thoda ' +
   'pehle baad wala wali karke hoga hui hota hoti karta karti').split(' ').forEach(function (w) { if (w) ACTION[w] = 1; });
  var GOALWORD = {};
  GOAL.forEach(function (g) { g[1].split(' ').forEach(function (w) { if (w) GOALWORD[w] = 1; }); });
  function goalWords(q) {
    var out = [];
    GOAL.forEach(function (g) { if (g[0].test(q)) out = out.concat(g[1].split(' ')); });
    return out;
  }
  function pick(q) {
    var t = String(q || '').trim();
    if (!t) return { kind: 'none', score: 0, alts: [] };
    var iboost = intentBoost(t);
    var toks = tokens(t), shape = shapeWords(t);
    /* Cheez ke shabd (object) - kaam ke lafz ("saaf karo", "likho") chhod kar.
       Do kaam ek vaakya me hon to wahi tool chalta hai jiski cheez vaakya me hai;
       aur verb ke sabse qareeb wala shabd (head) sabse zyada wazan rakhta hai. */
    var objs = toks.filter(function (w) { return !ACTION[w] && !GOALWORD[w]; });
    var head = objs.length ? objs[objs.length - 1] : '';
    /* goal ke shabd asli shabdon se kam wazan rakhte hain - warna "likho" jaisa lafz
       aise tool ko upar le aata hai jisme sirf "write" likha ho */
    var goals = [];
    goalWords(t).forEach(function (w) { if (toks.indexOf(w) < 0 && goals.indexOf(w) < 0) goals.push(w); });
    var list = idx();
    var dfm = {};
    toks.forEach(function (w) { dfm[w] = dfOf(w); });
    var N = Math.max(1, list.length);
    /* sabse khaas (kam tools me milne wala) asli shabd - wahi naam me mile to pakka */
    /* kaam ka lafz (saaf karo, likho, gino) tool ka faisla nahi karta - asli cheez karta hai */
    var rareName = '';
    toks.forEach(function (w) { if (!rareName || (dfm[w] || 999) < (dfm[rareName] || 999)) rareName = w; });
    var scored = [];
    list.forEach(function (tool) {
      var real = toolOf(tool.id);
      if (!real) return;
      if (blockReason(real) && !real.file) return;   /* file wale tools dikhte hain, chalte nahi */
      var hay = withExamples(tool);
      var sc = 0, hit = [], nameHits = 0, nameGoalHits = 0;
      var objHit = 0, objNameHit = 0;
      objs.forEach(function (w) {
        if (!tokHit(tool, w)) return;
        objHit++;
        if (tokHit({ all: tool.n, desc: '' }, w)) objNameHit++;
      });
      toks.forEach(function (w) {
        if (!tokHit(tool, w)) return;
        var df = dfm[w] || 1;
        var wgt = Math.log(1 + N / df);            /* jo shabd kam tools me hai wo zyada keemti */
        if (tokHit({ all: tool.n, desc: '' }, w)) { wgt += 2.2; if (ACTION[w] || GOALWORD[w]) nameGoalHits++; else nameHits++; }   /* naam me mile to pakka */
        sc += wgt; hit.push(w);
      });
      goals.forEach(function (w) {
        if (!tokHit(tool, w)) return;
        sc += 0.45 * Math.log(1 + N / Math.max(1, dfOf(w)));
        hit.push(w);
      });
      if (nameHits >= 2) sc += 3;
      /* naam me sirf kaam ka lafz mila ("Chulha saaf karo") - wo cheez ka naam nahi hai */
      if (nameGoalHits > 0 && nameHits === 0) sc -= 3;
      /* naam me sirf kaam ka lafz mila ("Chulha saaf karo") - wo cheez ka naam nahi hai */
      if (nameGoalHits > 0 && nameHits === 0) sc -= 3;                  /* naam me do shabd mile to wahi tool hai */
      /* cheez ka koi shabd hi nahi mila - sirf kaam ka lafz mila. Ye us kaam ka tool nahi hai. */
      if (objs.length && !objHit && !iboost[tool.id]) sc *= 0.25;
      sc += 2 * objNameHit;
      if (rareName && tokHit({ all: tool.n, desc: '' }, rareName)) sc += 4;   /* sabse khaas shabd naam me ho */
      if (!sc && !iboost[tool.id]) return;
      /* jitne zyada shabd mile utna bharosa */
      sc *= (1 + 0.6 * (hit.length / Math.max(1, toks.length)));
      shape.forEach(function (w) { if (hay.indexOf(w) >= 0) { sc += 1.5; hit.push(w === '|' ? 'table' : w); } });
      if (iboost[tool.id]) sc += iboost[tool.id];
      /* jo pehle isi sawal par chuna gaya */
      var qm = store('qmap', {})[String(t).toLowerCase().replace(/\s+/g, ' ').trim()] || [];
      var qi = qm.indexOf(tool.id);
      if (qi === 0) sc += 4; else if (qi > 0) sc += 2;
      var u = store('use', {})[tool.id] || 0;
      if (u) sc += Math.min(1.5, Math.log(u + 1) * 0.4);
      var bestDf = 999;
      hit.forEach(function (w) { if ((dfm[w] || 999) < bestDf) bestDf = dfm[w] || 999; });
      scored.push({ tool: tool, s: sc, hit: hit, bestDf: bestDf, needsFile: !!real.file, ib: iboost[tool.id] || 0 });
    });
    scored.sort(function (a, b) { return b.s - a.s || a.tool.name.length - b.tool.name.length; });
    var alts = scored.slice(0, 3).map(function (x) { return { tool: x.tool, s: x.s, hit: x.hit, bestDf: x.bestDf, needsFile: x.needsFile }; });
    /* saved chain bhi utna hi asli option hai */
    var bestChain = null;
    chains().forEach(function (c) {
      var hay = String(c.name).toLowerCase();
      var sc = 0, hit = [];
      toks.forEach(function (w) { if (hay.indexOf(w) >= 0 || hay.indexOf(w.slice(0, Math.max(3, w.length - 2))) >= 0) { sc += Math.log(1 + N / Math.max(1, dfm[w] || 1)) + 1.5; hit.push(w); } });
      if (sc > 0 && (!bestChain || sc > bestChain.s)) bestChain = { chain: c, s: sc, hit: hit };
    });
    var top = alts[0];
    if (bestChain && (!top || bestChain.s >= top.s)) {
      return { kind: 'chain', chain: bestChain.chain, score: bestChain.s, hit: bestChain.hit, alts: alts };
    }
    /* neeche floor: guess nahi, saaf "pakka nahi pata" + qareeb ke tools.
       Do sharten: score ki, aur ye bhi ki koi khaas shabd mila ho - sirf "naam"
       jaisa aam lafz milne par tool nahi chunte. */
    /* Do sharten: score ki, aur ye bhi ki kam se kam ek lafz catalogue me asli ho
       (do se zyada tools me mile). Junk jaise "def" sirf ek tool me milta hai -
       wahan guess nahi, seedha "pakka nahi pata". */
    /* Koi tool tabhi chalta hai jab (a) ek lafz sach me kam tools me ho (rare),
       ya (b) do lafz mile hon jo catalogue me asli hain. Teen bekaar lafzon se
       dono poore nahi hote, isliye junk par "pakka nahi pata" aata hai. */
    var realWords = (top && top.hit || []).filter(function (w) { var d = wholeDf(w); return d >= 1 && d <= 45; });
    var SHORT_DOMAIN = { csv: 1, pdf: 1, sql: 1, gas: 1, api: 1, sim: 1, upi: 1, otp: 1, url: 1, git: 1, job: 1, tax: 1, fee: 1, kit: 1, dupe: 1 };
    var rareOne = realWords.some(function (w) { var d = wholeDf(w); return d <= 20 || (SHORT_DOMAIN[w] && d <= 45); });
    var twoWords = realWords.length >= 2;
    var real = rareOne || twoWords || !!(top && top.ib) || !!(top && top.s >= 22 && (top.hit || []).length >= 2);
    if (!top || top.s < 10 || !real) return { kind: 'none', score: top ? top.s : 0, alts: alts };
    return { kind: 'tool', tool: top.tool, score: top.s, hit: top.hit, alts: alts, weak: top.s < 14, needsFile: top.needsFile };
  }
  function reasonOf(p) {
    if (!p || p.kind === 'none') return '';
    var h = (p.hit || []).slice(0, 3);
    var why = h.length ? 'aapke shabd ' + h.map(function (x) { return '"' + x + '"'; }).join(', ') + ' isme mile' : 'naam milta hai';
    if (p.chain) return why + ' - ye aapki saved chain hai.';
    return why + '.';
  }
  /* purane naam se bhi chalta rahe */
  function pickFor(text) { var p = pick(text); return p.kind === 'tool' ? p.tool : null; }

  /* ---------- AI assist (optional, band by default) ----------
     Page me koi key nahi hai aur nahi hogi. Jab switch chalu ho aur endpoint
     set ho, sirf tumhara text + 8 tool ke naam server par jate hain, jo
     backend ka /api/ai/pick hai. Endpoint na ho, net na ho, ya error aaye to
     chup-chaap shabd wali matching chalti hai - app AI ke bina bhi poora chalta hai. */
  function aiCfg() {
    var c = store('ai', null);
    return c && typeof c === 'object' ? c : { on: false, url: '' };
  }
  function aiSave(c) { return save('ai', c); }
  function aiAsk(text, cands, cb) {
    var c = aiCfg();
    if (!c.on || !c.url) { cb(null, 'AI band hai'); return; }
    var body = { q: String(text || '').slice(0, 500), candidates: cands.map(function (x) { return { id: x.tool.id, name: x.tool.name, desc: String(x.tool.desc || '').slice(0, 140) }; }) };
    var ctl = null, to = null;
    try { ctl = new AbortController(); to = setTimeout(function () { try { ctl.abort(); } catch (e) { } }, 4500); } catch (e) { }
    fetch(c.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { if (to) clearTimeout(to); cb(j || null, ''); })
      .catch(function (e) { if (to) clearTimeout(to); cb(null, 'AI se jawab nahi aaya'); });
  }

  /* Urdu likhne par bhi wahi tool mile: Urdu lafz ko Roman/English me badal dete hain */
  var URDU = { 'کتاب': 'kitab book', 'کتب': 'kitab book', 'تصویر': 'photo image', 'قیمت': 'price cost', 'پانی': 'water',
    'بل': 'bill', 'دوائی': 'medicine dawa', 'نوکری': 'job naukri', 'پیسہ': 'paisa money', 'فائل': 'file',
    'کاغذ': 'kaghaz document', 'گھر': 'ghar home', 'سفر': 'safar travel', 'شادی': 'shaadi wedding', 'صحت': 'sehat health',
    'پڑھائی': 'padhai study', 'کھانا': 'khana food', 'کپڑے': 'kapde clothes', 'گاڑی': 'gaadi vehicle', 'موبائل': 'mobile phone',
    'فارم': 'form', 'خط': 'letter', 'نقشہ': 'map', 'وقت': 'time', 'کام': 'kaam work', 'نام': 'naam name', 'گنتی': 'count',
    'دکان': 'dukan shop', 'کرایہ': 'kiraya rent', 'بجلی': 'bijli power', 'دودھ': 'doodh milk', 'بکری': 'bakri goat',
    'کھیت': 'khet farm', 'بیج': 'beej seed', 'فصل': 'fasal crop', 'دوا': 'dawa medicine', 'ڈاکٹر': 'doctor',
    'سوال': 'sawal question', 'جواب': 'jawab answer', 'خلاصہ': 'summary', 'ترجمہ': 'translate', 'عنوان': 'title',
    'کیپشن': 'caption', 'ویڈیو': 'video', 'لنک': 'link', 'سیکیورٹی': 'security', 'پاس ورڈ': 'password',
    'فہرست': 'list', 'لسٹ': 'list', 'صاف': 'saaf', 'کرو': 'karo', 'کریں': 'karo', 'ڈھونڈو': 'dhoondo',
    'ڈھونڈیں': 'dhoondo', 'تلاش': 'dhoondo search', 'ڈپلیکیٹ': 'duplicate', 'دہرائی': 'duplicate',
    'بناؤ': 'banao', 'بنائیں': 'banao', 'لکھو': 'likho', 'لکھیں': 'likho', 'دکھاؤ': 'dikhao',
    'حساب': 'hisaab', 'خرچ': 'kharcha', 'بچت': 'bachat', 'چیک': 'check', 'جانچ': 'jaanch',
    'کتنی': 'kitni', 'کتنا': 'kitna', 'کتنے': 'kitne', 'اور': 'aur', 'پھر': 'phir', 'کی': 'ki',
    'کا': 'ka', 'کے': 'ke', 'میں': 'me', 'سے': 'se', 'کو': 'ko', 'نہیں': 'nahi', 'ہے': 'hai',
    'ہیں': 'hain', 'کیا': 'kya', 'لیے': 'liye', 'ساتھ': 'saath', 'بھی': 'bhi', '،': ',', '۔': '.',
    'سائز': 'size', 'چھوٹا': 'chhota', 'بڑا': 'bada', 'نکالو': 'nikalo', 'سی ایس وی': 'csv',
    'ڈیٹا': 'data', 'ٹائٹل': 'title', 'نوٹس': 'notes', 'ویب': 'web', 'سائٹ': 'site',
    'کم': 'kam', 'زیادہ': 'zyada', 'لمبا': 'lamba', 'چوڑا': 'chaura', 'رنگ': 'colour',
    'تاریخ': 'date', 'دن': 'din', 'ہفتہ': 'hafte', 'مہینہ': 'mahina', 'نمبر': 'number',
    'صفحہ': 'page', 'لائن': 'line', 'رپورٹ': 'report', 'پیغام': 'message', 'فولڈر': 'folder',
    'نقل': 'copy', 'حصہ': 'hissa', 'جمع': 'total', 'فہرستیں': 'lists', 'ٹول': 'tool',
    'پیمانہ': 'size', 'ٹیگ': 'tag', 'کیپشن': 'caption', 'ڈاؤن': 'download', 'اپلوڈ': 'upload' };
  var URDU_KEYS = Object.keys(URDU).sort(function (a, b) { return b.length - a.length; });
  function urduToRoman(q) {
    var t = String(q || ''), hit = false;
    URDU_KEYS.forEach(function (u) { if (t.indexOf(u) >= 0) { t = t.split(u).join(' ' + URDU[u] + ' '); hit = true; } });
    return hit ? t : q;
  }
  /* jo Urdu lafz hum nahi samajhte, unke saath andaza nahi lagate - saaf "pakka nahi pata" */
  function hasUrdu(t) { return /[\u0600-\u06FF]/.test(String(t || '')); }
  /* Brain: ek sawal se plan - ek tool ya tools ki tarteeb (chain) */
  function clauses(q) {
    return String(q || '').split(/\s+(?:aur|phir|then|and|ke baad|baad me|uske baad)\s+|[,;]\s*/i).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function plan(q) {
    var raw = String(q || '');
    var qq = urduToRoman(raw);
    var p = pick(qq);
    var cl = clauses(qq);
    if (hasUrdu(qq)) {
      /* kuch Urdu lafz samajh me nahi aaye - galat tool chunne se behtar hai saaf kehna */
      return { kind: 'none', steps: [], names: [], why: '', urdu: true, alts: p.alts };
    }
    var steps = [], why = [], names = [];
    /* poore vaakya ki cheezein - doosre hisse ko yahi sandarbh milta hai ("duplicate
       dhoondo" akela "Duplicate CSS" chun leta hai, "kitab" ke saath sahi tool) */
    var sentObjs = tokens(qq).filter(function (w) { return !ACTION[w] && !GOALWORD[w]; });
    if (cl.length > 1) {
      cl.forEach(function (c, ci) {
        var x = pick(c);
        if (ci > 0 && sentObjs.length) {
          var own = tokens(c);
          var extra = sentObjs.filter(function (w) { return own.indexOf(w) < 0; }).join(' ');
          if (extra) {
            var y = pick(c + ' ' + extra);
            if (y.kind === 'tool' && (x.kind !== 'tool' || (y.score || 0) > (x.score || 0) + 1)) x = y;
          }
        }
        if (x.kind === 'tool' && !x.needsFile && steps.indexOf(x.tool.id) < 0) { steps.push(x.tool.id); names.push(x.tool.name); why.push(x.tool.name); }
        else if (x.kind === 'chain') x.chain.steps.forEach(function (id) { if (steps.indexOf(id) < 0) { steps.push(id); var t = toolOf(id); names.push(t ? t.name : id); } });
      });
      if (steps.length >= 2) return { kind: 'chain', steps: steps, names: names, why: 'Plan: ' + names.join(' \u2192 '), made: true, source: 'shabd', weak: false };
    }
    if (p.kind === 'chain') return { kind: 'chain', steps: p.chain.steps.slice(), names: p.chain.steps.map(function (id) { var t = toolOf(id); return t ? t.name : id; }), why: reasonOf(p), chain: p.chain, source: 'shabd' };
    if (p.kind === 'tool') return { kind: 'tool', steps: [p.tool.id], names: [p.tool.name], tool: p.tool, why: reasonOf(p), weak: p.weak, source: 'shabd', needsFile: p.needsFile, alts: p.alts };
    return { kind: 'none', steps: [], names: [], why: '', alts: p.alts };
  }

  var W = { tool: '', manual: false, chain: '', picked: null, empty: true };
  function aiCacheGet(k) {
    var m = store('aiCache', {}), e = m[k];
    if (!e || !e.id) return null;
    if (Date.now() - (e.at || 0) > 86400000) return null;
    return e;
  }
  function aiCachePut(k, v) {
    var m = store('aiCache', {});
    m[k] = { id: v.id, steps: v.steps || null, why: v.why || '', at: Date.now() };
    var keys = Object.keys(m);
    if (keys.length > 50) { keys.sort(function (a, b) { return (m[a].at || 0) - (m[b].at || 0); }); keys.slice(0, keys.length - 50).forEach(function (x) { delete m[x]; }); }
    save('aiCache', m);
  }
  function work(app) {
    var wrap = h('div', 'box');
    wrap.appendChild(h('b', '', 'Ek jagah kaam'));
    wrap.appendChild(h('div', 'muted', 'Jo karna hai likho - jaise "kitab ka cover", "csv saaf karo aur duplicate nikaalo". Ye khud tool ya tools ki tarteeb chunta hai, chala kar ek jawab deta hai. Galat lage to ek tap me badal sakte ho.'));
    var input = ta('Yahan likho ya paste karo - jo karna hai, ya jo data hai', 4);
    wrap.appendChild(input);
    var dataBox = ta('Data (optional): agar upar sirf kaam likha hai to apna data yahan paste karo', 3);
    wrap.appendChild(dataBox);
    var pickLine = h('div'); pickLine.style.margin = '8px 0 0';
    wrap.appendChild(pickLine);
    var altBox = h('div'); wrap.appendChild(altBox);
    var row = h('div', 'row'); row.style.marginTop = '8px';
    var go = h('button', 'btn', 'Chalao'); go.type = 'button';
    var chainSel = document.createElement('select');
    function paintChains() {
      chainSel.innerHTML = '';
      var o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Khud (brain chune)'; chainSel.appendChild(o0);
      chains().forEach(function (c) {
        var o = document.createElement('option'); o.value = c.id; o.textContent = 'Chain: ' + c.name + ' (' + c.steps.length + ' step)'; chainSel.appendChild(o);
      });
      chainSel.value = W.chain || '';
    }
    paintChains();
    chainSel.onchange = function () { W.chain = chainSel.value; W.plan = null; paintPick(); };
    row.appendChild(go); row.appendChild(chainSel);
    wrap.appendChild(row);
    var out = h('div', 'out'); wrap.appendChild(out);

    function paintPick() {
      pickLine.innerHTML = '';
      /* khali box par kuch nahi - likha hi nahi to koi tool "match nahi hua" nahi keh sakte */
      if (W.empty && !W.manual && !W.chain) return;
      var c = W.chain ? chainOf(W.chain) : null;
      if (c) {
        pickLine.appendChild(h('b', '', 'Chain: ' + c.name));
        pickLine.appendChild(h('div', 'muted', stepsLine(c) + ' - aapka likha text pehle tool ko jayega.'));
        return;
      }
      var p = W.plan;
      if (W.manual) {
        var t0 = toolOf(W.tool);
        pickLine.appendChild(h('b', '', 'Tool: ' + (t0 ? t0.name : W.tool)));
        pickLine.appendChild(h('div', 'muted', 'Tumne khud chuna. ' + (t0 ? t0.desc : '')));
      } else if (p && p.kind === 'chain') {
        pickLine.appendChild(h('b', '', (p.made ? 'Plan: ' : 'Chain: ') + p.names.join(' \u2192 ')));
        pickLine.appendChild(h('div', 'muted', (p.why || '') + ' ' + p.steps.length + ' step - pehle ka output doosre ka input. Galat lage to "Badlo".'));
      } else if (p && p.kind === 'tool') {
        pickLine.appendChild(h('b', '', (p.weak ? 'Andaza: ' : 'Tool: ') + p.names[0]));
        pickLine.appendChild(h('div', 'muted', (p.why || '') + ' Galat ho to "Badlo" dabao.'));
        if (p.needsFile) pickLine.appendChild(h('div', 'muted', 'Dhyan do: is tool ko file chahiye - ye chain me nahi chalta. Haath se chalao to file khud chunni padti hai; roz ke schedule me browser bina tap file nahi deta, isliye wahan ye step kabhi nahi chalta.'));
      } else {
        pickLine.appendChild(h('b', '', 'Pakka nahi pata'));
        pickLine.appendChild(h('div', 'muted', 'Is text se koi tool theek se match nahi hua. Neeche qareeb ke tools hain, ya "Badlo" se dhoond lo.'));
      }
      if (W.brainNote) pickLine.appendChild(h('div', 'muted', W.brainNote));
      var b = h('button', 'btn ghost sm', 'Badlo'); b.type = 'button';
      b.onclick = function () { openPicker(); };
      pickLine.appendChild(b);
      if (p && p.alts && p.alts.length && (p.kind === 'none' || p.weak)) {
        var close = h('div'); close.style.margin = '6px 0 0';
        close.appendChild(h('div', 'muted', 'Qareeb ke tools:'));
        p.alts.forEach(function (a) {
          var bb = h('button', 'btn ghost sm', a.tool.name); bb.type = 'button';
          bb.onclick = function () { W.tool = a.tool.id; W.manual = true; W.plan = null; paintPick(); };
          close.appendChild(bb);
        });
        pickLine.appendChild(close);
      }
    }
    function openPicker() {
      W.manual = true;
      altBox.innerHTML = '';
      var q = inp('Tool dhoondo - jaise "csv saaf", "titles", "duplicate"');
      altBox.appendChild(field('Tool chuno', q));
      var list = h('div'); altBox.appendChild(list);
      function paint() {
        list.innerHTML = '';
        var hits = [];
        try { hits = window.ZUI ? ZUI.search(q.value) : []; } catch (e) { hits = []; }
        if (!hits.length && typeof AUTOS !== 'undefined') {
          var n = q.value.toLowerCase();
          hits = AUTOS.filter(function (a) { return (a.name + ' ' + a.desc).toLowerCase().indexOf(n) >= 0; }).slice(0, 6);
        }
        hits.slice(0, 6).forEach(function (t2) {
          var r = h('div', 'proj');
          var top = h('div', 'top'); top.appendChild(h('b', '', t2.name));
          if (blockReason(t2)) { top.appendChild(h('span', 'st broken', 'yahan nahi chalta')); }
          else {
            var pickBtn = h('button', 'btn sm', 'Ye chuno'); pickBtn.type = 'button';
            pickBtn.onclick = function () { W.tool = t2.id; W.manual = true; altBox.innerHTML = ''; paintPick(); };
            top.appendChild(pickBtn);
          }
          r.appendChild(top); r.appendChild(h('div', 'muted', t2.desc));
          list.appendChild(r);
        });
        if (!list.children.length) list.appendChild(h('div', 'muted', 'Kuch nahi mila.'));
      }
      q.addEventListener('input', paint);
      q.focus();
    }
    paintPick();

    var timer = null, lastQ = '';
    input.addEventListener('input', function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        if (W.manual) return;
        var text = input.value;
        W.empty = !text.trim();
        if (W.empty) W.manual = false;
        W.plan = W.empty ? null : plan(text);
        W.brainNote = '';
        paintPick();
        if (W.empty) return;
        if (!text.trim() || text === lastQ) return;
        lastQ = text;
        var cfg = aiCfg();
        if (!cfg.on || !cfg.url) return;
        /* AI sirf tab: switch chalu, endpoint set, aur ek hi call - cache se pehle dekho */
        var cands = (W.plan && W.plan.alts) ? W.plan.alts : (W.plan && W.plan.steps.length ? [{ tool: toolOf(W.plan.steps[0]) }] : []);
        cands = cands.filter(function (x) { return x && x.tool; }).slice(0, 8);
        if (!cands.length) return;
        var ck = text.trim().toLowerCase().slice(0, 200) + '|' + cands.map(function (x) { return x.tool.id; }).join(',');
        var hit = aiCacheGet(ck);
        if (hit) { applyAi(hit); return; }
        W.brainNote = 'AI se poochh raha hun...';
        paintPick();
        aiAsk(text, cands, function (j, err) {
          if (j && (j.id || (j.steps && j.steps.length))) {
            var okAll = true;
            (j.steps && j.steps.length ? j.steps : [j.id]).forEach(function (id) { if (!toolOf(id)) okAll = false; });
            if (okAll) { aiCachePut(ck, j); applyAi(j); return; }
          }
          W.brainNote = 'Brain aaj offline hai (AI se jawab nahi aaya) - shabd wali matching se chuna.';
          paintPick();
        });
      }, 300);
    });
    function applyAi(j) {
      var ids = (j.steps && j.steps.length) ? j.steps : [j.id];
      var names = ids.map(function (id) { var t = toolOf(id); return t ? t.name : id; });
      W.plan = { kind: ids.length > 1 ? 'chain' : 'tool', steps: ids, names: names, why: 'AI: ' + (j.why || names.join(' \u2192 ')), source: 'ai', made: ids.length > 1 };
      W.brainNote = 'AI ne chuna.';
      paintPick();
    }

    function answerBox(title, text) {
      var b = box(title, text);
      b.style.borderColor = 'var(--gold)';
      return b;
    }
    function runOut(text, data) {
      var payload = (data && String(data).trim()) ? String(data) : String(text || '');
      var c = W.chain ? chainOf(W.chain) : null;
      var steps = c ? c.steps : (W.manual ? [W.tool] : (W.plan ? W.plan.steps : []));
      if (!c && W.manual) steps = [W.tool];
      if (!steps.length || !steps[0]) { out.appendChild(box('Pehle tool chuno', 'Text likho ya "Badlo" se tool chuno, phir chalao.')); return; }
      var missing = steps.filter(function (id) { return !toolOf(id); });
      if (missing.length) { out.appendChild(box('Tool nahi mila', 'Plan me ek tool list me nahi hai: ' + missing.join(', ') + '. Badlo se doosra chuno.')); return; }
      var filey = steps.map(toolOf).filter(function (t) { return t && t.file; });
      if (filey.length) { out.appendChild(box('Is tool ko file chahiye', filey[0].name + ' file maangta hai - wo Automate tab me chalta hai, yahan nahi.')); return; }
      var fake = { id: c ? c.id : 'adhoc', name: c ? c.name : (W.plan ? W.plan.names.join(' \u2192 ') : toolOf(steps[0]).name), steps: steps, input: text };
      var prog = h('div', 'muted', (steps.length > 1 ? 'Chain chal rahi hai... 0/' + steps.length : 'Chal raha hai...'));
      out.appendChild(prog);
      go.disabled = true;
      runChain(fake, String(payload || (c && c.input) || ''), function (i, st, n) { prog.textContent = (n > 1 ? 'Chain chal rahi hai... ' : 'Chal raha hai... ') + (i + 1) + '/' + n + ' (' + st.name + ')'; }).then(function (res) {
        go.disabled = false;
        out.innerHTML = '';
        if (res.ok) out.appendChild(answerBox('Jawab', res.out));
        else out.appendChild(box('Ruk gaya', (res.err || 'kuch galat hua') + '\n\nYahan tak chala:\n' + res.steps.map(function (x, i) { return (i + 1) + '. ' + x.name + (x.ok ? ' - theek' : ' - fail'); }).join('\n')));
        if (res.steps.length > 1) {
          out.appendChild(h('h3', '', 'Steps'));
          res.steps.forEach(function (st, i) { out.appendChild(box((i + 1) + '. ' + st.name + (st.ok ? ' \u00b7 ' + (st.ms || 0) + ' ms' : ' \u00b7 fail'), st.ok ? st.out : ('Error: ' + st.err))); });
        }
        if (/khaali hai|koi nahi mila|Text do|paste karo/i.test(res.out || '')) {
          out.appendChild(h('div', 'muted', 'Is tool ko data chahiye - upar apna text paste karke dobara "Chalao" dabao. Tool wahi rahega.'));
        }
        if (window.ZUI && ZUI.learn && text && text.trim()) { try { ZUI.learn(text, steps[steps.length - 1]); } catch (e) { } }
        if (data && String(data).trim()) { addLog('Data wali chain chali: ' + fake.name); }
        if (window.ZUI && ZUI.pushRecent) { try { ZUI.pushRecent(steps[0]); } catch (e) { } }
        addRun({ at: Date.now(), chain: c ? c.id : '', name: fake.name, ok: !!res.ok, note: res.ok ? '' : (res.err || ''), steps: res.steps.map(function (x) { return { id: x.id, name: x.name, ok: x.ok, ms: x.ms || 0, out: String(x.out || '').slice(0, KEEP_OUT), err: x.err || '' }; }) });
        addLog('Brain chala: ' + fake.name + ' - ' + (res.ok ? 'theek' : 'fail'));
      });
    }
    go.onclick = function () { out.innerHTML = ''; runOut(input.value, dataBox.value); };

    /* AI ka switch - band by default, aur jo jayega wo saaf dikhta hai */
    var aiRow = h('div'); aiRow.style.marginTop = '12px';
    function paintAi() {
      aiRow.innerHTML = '';
      var c = aiCfg();
      var b = h('button', 'btn ghost sm', c.on ? 'AI: chalu' : 'AI: band'); b.type = 'button';
      b.onclick = function () { var cc = aiCfg(); cc.on = !cc.on; aiSave(cc); paintAi(); };
      aiRow.appendChild(b);
      if (c.on) {
        var u = inp('/api/ai/pick'); u.value = c.url || '';
        u.onchange = function () { var cc = aiCfg(); cc.url = u.value.trim(); aiSave(cc); };
        aiRow.appendChild(field('AI endpoint (server par, key page me nahi)', u));
        aiRow.appendChild(h('div', 'muted', 'AI ko sirf itna jata hai: tumhara text (500 akshar tak) aur 8 qareeb tools ke naam. Koi key page me nahi hai. Roz ki free limit khatam ho jaye ya net na ho to neeche wali shabd matching hi chalti hai, aur saaf likha aata hai.'));
      } else {
        aiRow.appendChild(h('div', 'muted', 'AI band hai - sirf shabd matching chalti hai, kuch bahar nahi jata.'));
      }
    }
    paintAi();
    wrap.appendChild(aiRow);
    app.appendChild(wrap);
    return wrap;
  }
  function workPage(app) {
    var back = h('a', 'back', '\u2190 Dashboard'); back.href = '#/'; app.appendChild(back);
    app.appendChild(h('h1', '', 'Ek jagah kaam'));
    app.appendChild(h('p', 'sub', 'Likho, sahi tool khud aata hai, result wahin. Chain bhi yahin se chalti hai.'));
    work(app);
    app.appendChild(noticeBox());
    var go = h('a', 'btn ghost sm', 'Saved chains dekho'); go.href = '#/chains';
    app.appendChild(go);
  }

  /* Automate tab ke upar chhota section */
  function section(app) {
    var l = chains(), sch = schedules();
    var wrap = h('div', 'proj');
    var top = h('div', 'top');
    top.appendChild(h('b', '', 'Chains \u00b7 tools ek saath'));
    top.appendChild(h('span', 'st ' + (sch.length ? 'live' : 'paused'), l.length + ' chain'));
    wrap.appendChild(top);
    wrap.appendChild(h('div', 'note', sch.length
      ? sch.length + ' chain roz ke waqt par chalte hain. Chhoot gaya to app kholne par khud chalta hai.'
      : 'Do ya zyada tools ko ek tarteeb me jodo - ek tap me poora kaam. Roz ka time bhi laga sakte ho.'));
    var go = h('a', 'btn ghost sm', 'Chains kholo'); go.href = '#/chains'; go.style.marginTop = '8px';
    wrap.appendChild(go);
    app.appendChild(wrap);
  }

  var mounted = null;
  function paint() {
    if (!mounted || !document.body.contains(mounted)) return;
    var app = mounted;
    app.innerHTML = '';
    var r = (location.hash || '').replace(/^#\/?/, '').split('/');
    render(app, r[1] || '');
  }

  var ZCHAIN = {
    runChain: runChain, checkDue: checkDue, chains: chains, schedules: schedules, runs: runs,
    toolOf: toolOf, blockReason: blockReason, section: section, paint: paint,
    noticeBox: noticeBox, stepsLine: stepsLine,
    /* route se bulaya jata hai */
    mount: function (app, id) { mounted = app; render(app, id); },
    work: work, workPage: workPage, pickFor: pickFor, pick: pick, plan: plan, reasonOf: reasonOf, aiCfg: aiCfg, aiAsk: aiAsk,
    /* test ke liye - dimaag se schedule chalane ki zarurat nahi */
    _notice: function () { return notices.slice(); }
  };
  window.ZCHAIN = ZCHAIN;

  /* app khulte hi: jo schedule chhoot gaya ho use chalao, phir har 30 second dekho */
  function boot() {
    try { checkDue(new Date()); } catch (e) { }
    setInterval(function () { try { checkDue(new Date()); } catch (e) { } }, 30000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
