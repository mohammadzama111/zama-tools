/* Zama OS - batch 2: library aur video ke roz ke kaam ke tools */
(function () {
  'use strict';

  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u2018\u2019']/g, '')
      .replace(/[^a-z0-9\u0900-\u097f\u0600-\u06ff ]+/g, ' ')
      .replace(/\bjild\b|\bjuz\b|\bpart\b|\bvol\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m || !n) return Math.max(m, n);
    let prev = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  function sameBook(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    const short = a.length < b.length ? a : b, long = a.length < b.length ? b : a;
    if (short.length >= 12 && long.indexOf(short) === 0) return true;
    if (short.length >= 10 && lev(a, b) <= 2) return true;
    return false;
  }

  reg('dups', 'Duplicate kitab finder', 'Managing work', 'tool', 'Do list milao - kaunsi kitab dono me pehle se hai, line by line.', box2 => {
    box2.appendChild(h('h2', '', 'Duplicate kitab finder'));
    box2.appendChild(h('p', 'muted', 'Ek list site ki, doosri nayi kitabon ki. Dono me jo ek jaisi hai woh neeche aa jayegi.'));
    const a = ta('Pehli list - ek line me ek kitab\nTahzib ul Islam\nAhkam e Islam', 7);
    const b = ta('Doosri list - ek line me ek kitab\nTahzib ul Islam - Jild 1\nNamaz ke masail', 7);
    box2.appendChild(field('List 1', a)); box2.appendChild(field('List 2', b));
    const go = h('button', 'btn', 'Duplicate dhoondo'); go.type = 'button'; box2.appendChild(go);
    const out = h('div', 'out'); box2.appendChild(out);
    go.onclick = () => {
      out.innerHTML = '';
      const A = a.value.split('\n').map(s => s.trim()).filter(Boolean);
      const B = b.value.split('\n').map(s => s.trim()).filter(Boolean);
      if (!A.length || !B.length) { out.appendChild(h('p', 'muted', 'Dono list me kam se kam ek kitab likho.')); return; }
      const pairs = [];
      A.forEach(x => B.forEach(y => { if (sameBook(norm(x), norm(y))) pairs.push([x, y]); }));
      const head = h('div', 'box');
      head.appendChild(h('b', '', pairs.length ? pairs.length + ' duplicate mile' : 'Koi duplicate nahi mila'));
      head.appendChild(h('div', 'muted', A.length + ' + ' + B.length + ' kitabein check hui'));
      out.appendChild(head);
      if (pairs.length) {
        const lines = pairs.map((p, i) => (i + 1) + '. ' + p[0] + '\n   = ' + p[1]).join('\n\n');
        out.appendChild(box('Duplicate', lines));
        out.appendChild(copyBtn(lines, 'Duplicate list copy karo'));
        const dupB = pairs.map(p => p[1]);
        const safe = B.filter(y => dupB.indexOf(y) < 0);
        out.appendChild(box('Nayi kitabein (upload karo)', safe.length ? safe.map(s => '\u2022 ' + s).join('\n') : 'Sab pehle se hain'));
      }
    };
  });

  reg('wasplit', 'Announcement splitter', 'Managing work', 'tool', 'Lamba message WhatsApp ke chhote hisson me todo - number ke saath.', box2 => {
    box2.appendChild(h('h2', '', 'Announcement splitter'));
    box2.appendChild(h('p', 'muted', 'Poora message paste karo. Hissa kabhi bhi poore vakya per tootega, beech me nahi.'));
    const lim = inp('Kitne akshar ka hissa', 'number'); lim.value = '900';
    const t = ta('Poora message yahan paste karo...', 8);
    box2.appendChild(field('Ek hisse me akshar', lim));
    box2.appendChild(field('Message', t));
    const go = h('button', 'btn', 'Todo'); go.type = 'button'; box2.appendChild(go);
    const out = h('div', 'out'); box2.appendChild(out);
    go.onclick = () => {
      out.innerHTML = '';
      const max = Math.max(120, parseInt(lim.value, 10) || 900);
      const text = t.value.replace(/\r/g, '').trim();
      if (text.length < 20) { t.focus(); out.appendChild(h('p', 'muted', 'Kam se kam 20 akshar ka message likho.')); return; }
      const bits = text.split(/(?<=[.!?\u0964])\s+|\n+/).map(s => s.trim()).filter(Boolean);
      const parts = []; let cur = '';
      bits.forEach(s => {
        if ((cur + ' ' + s).trim().length <= max) { cur = (cur ? cur + ' ' : '') + s; return; }
        if (cur) { parts.push(cur); cur = ''; }
        if (s.length <= max) { cur = s; return; }
        let rest = s;
        while (rest.length > max) {
          let cut = rest.lastIndexOf(' ', max);
          if (cut < 60) cut = max;
          parts.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim();
        }
        cur = rest;
      });
      if (cur) parts.push(cur);
      if (parts.length === 1) {
        out.appendChild(box('Ek hi hissa', 'Message ' + text.length + ' akshar ka hai - ek hi baar me chala jayega.'));
        out.appendChild(copyBtn(text, 'Message copy karo'));
        return;
      }
      const full = parts.map((p, i) => '(' + (i + 1) + '/' + parts.length + ')\n' + p).join('\n\n');
      out.appendChild(box(parts.length + ' hisse', parts.map((p, i) => '(' + (i + 1) + '/' + parts.length + ') ' + p.length + ' akshar\n' + p).join('\n\n')));
      out.appendChild(copyBtn(full, 'Sab hisse copy karo'));
      const each = h('div', 'box');
      each.appendChild(h('b', '', 'Ek ek hissa copy karo'));
      parts.forEach((p, i) => {
        each.appendChild(h('div', 'muted', 'Hissa ' + (i + 1) + ' \u00b7 ' + p.length + ' akshar'));
        each.appendChild(copyBtn('(' + (i + 1) + '/' + parts.length + ')\n' + p, 'Hissa ' + (i + 1) + ' copy'));
      });
      out.appendChild(each);
    };
  });

  reg('kitabcheck', 'Kitab upload check', 'Building tools', 'software', 'Upload se pehle saari cheezein check - kya kami hai wahi batao.', box2 => {
    box2.appendChild(h('h2', '', 'Kitab upload check'));
    const title = inp('Kitab ka naam'), author = inp('Musannif');
    const cat = sel(['Category chuno', 'Darsi', 'Ahkam', 'Tareekh', 'Aqaid', 'Quran', 'Duas', 'Majlis', 'Other']);
    const lang = sel(['Language chuno', 'Urdu', 'Arabic', 'Farsi', 'English', 'Hindi']);
    const pages = inp('Pages', 'number'), mb = inp('File size (MB)', 'number');
    const cover = sel(['Cover lagaya?', 'Haan', 'Nahi']), dup = sel(['Pehle se maujood?', 'Nahi', 'Haan']);
    const r1 = h('div', 'row'); r1.appendChild(field('Naam', title)); r1.appendChild(field('Musannif', author));
    const r2 = h('div', 'row'); r2.appendChild(field('Category', cat)); r2.appendChild(field('Language', lang));
    const r3 = h('div', 'row'); r3.appendChild(field('Pages', pages)); r3.appendChild(field('File size MB', mb));
    const r4 = h('div', 'row'); r4.appendChild(field('Cover', cover)); r4.appendChild(field('Duplicate', dup));
    [r1, r2, r3, r4].forEach(r => box2.appendChild(r));
    const go = h('button', 'btn', 'Check karo'); go.type = 'button'; box2.appendChild(go);
    const out = h('div', 'out'); box2.appendChild(out);
    go.onclick = () => {
      out.innerHTML = '';
      const rows = [];
      const add = (ok, text, fix) => rows.push({ ok, text, fix });
      add(title.value.trim().length >= 3, 'Naam likha hai', 'Kitab ka poora naam likho');
      add(author.value.trim().length >= 3, 'Musannif likha hai', 'Musannif ka naam likho - search me yahi kaam aata hai');
      add(cat.value !== 'Category chuno', 'Category chuni hai', 'Category chuno - library me isi se list banti hai');
      add(lang.value !== 'Language chuno', 'Language chuni hai', 'Language chuno - Urdu ya Arabic');
      const pg = parseInt(pages.value, 10) || 0;
      add(pg >= 1 && pg <= 2000, 'Pages sahi hain', 'Pages 1 se 2000 ke beech likho');
      const size = parseFloat(mb.value) || 0;
      add(size > 0 && size <= 50, 'File size theek hai', 'File ' + (size > 50 ? '50 MB se bada hai - phone per dheere khulega, chhota karo' : 'File size likho (MB me)'));
      add(cover.value === 'Haan', 'Cover lagaya hai', 'Cover lagao - bina cover wali kitab kam khulti hai');
      add(dup.value === 'Nahi', 'Duplicate nahi hai', 'Pehle se hai - naya upload na karo, purani update karo');
      const pass = rows.filter(r => r.ok).length;
      const head = h('div', 'box');
      head.appendChild(h('b', '', pass + ' / ' + rows.length + ' taiyaar'));
      const bar = h('div', 'bar'); const fill = h('i'); fill.style.width = Math.round(pass / rows.length * 100) + '%'; bar.appendChild(fill); head.appendChild(bar);
      out.appendChild(head);
      const bad = rows.filter(r => !r.ok);
      out.appendChild(box('Kya karna hai', bad.length ? bad.map((r, i) => (i + 1) + '. ' + r.fix).join('\n') : 'Sab theek hai - upload kar do.'));
      out.appendChild(box('Check list', rows.map(r => (r.ok ? '\u2713 ' : '\u2717 ') + r.text).join('\n')));
      if (!bad.length) out.appendChild(copyBtn(title.value.trim() + ' - ' + author.value.trim() + ' - ' + cat.value + ' - ' + lang.value + ' - ' + pg + ' pages', 'Upload note copy karo'));
    };
  });

  reg('beats', 'Video script beats', 'Building tools', 'tool', 'Topic do - 30, 45 ya 60 second ka script structure aur shoot list.', box2 => {
    box2.appendChild(h('h2', '', 'Video script beats'));
    const ch = sel(['Ahkam Seekho', 'Islam Ki Tareekh', 'Other channel']);
    const topic = inp('Topic - jaise wuzu ke wajibat');
    const len = sel(['30 second', '45 second', '60 second']);
    const r1 = h('div', 'row'); r1.appendChild(field('Channel', ch)); r1.appendChild(field('Kitna lamba', len));
    box2.appendChild(r1); box2.appendChild(field('Topic', topic));
    const go = h('button', 'btn', 'Script banao'); go.type = 'button'; box2.appendChild(go);
    const out = h('div', 'out'); box2.appendChild(out);
    go.onclick = () => {
      out.innerHTML = '';
      const t = topic.value.trim();
      if (t.length < 3) { topic.focus(); out.appendChild(h('p', 'muted', 'Topic likho - do-teen shabd kaafi hain.')); return; }
      const secs = parseInt(len.value, 10) || 30;
      const rate = 2.4;
      const beats = secs === 30
        ? [['Hook', 0, 4], ['Baat 1', 4, 10], ['Baat 2', 10, 17], ['Baat 3', 17, 24], ['Aakhri baat + jodiye', 24, 30]]
        : secs === 45
          ? [['Hook', 0, 5], ['Baat 1', 5, 13], ['Baat 2', 13, 21], ['Baat 3', 21, 29], ['Baat 4', 29, 37], ['Aakhri baat + jodiye', 37, 45]]
          : [['Hook', 0, 6], ['Baat 1', 6, 15], ['Baat 2', 15, 24], ['Baat 3', 24, 33], ['Baat 4', 33, 42], ['Baat 5', 42, 51], ['Aakhri baat + jodiye', 51, 60]];
      const lines = beats.map((b, i) => {
        const words = Math.round((b[2] - b[1]) * rate);
        const say = i === 0 ? 'Hook: "' + t + '" ke bare me ek sawal ya achanak baat'
          : i === beats.length - 1 ? 'Aakhri: ek line me ' + t + ' ka nichod + "poore liye channel follow karo"'
            : 'Baat ' + i + ': ' + t + ' ki ek baat - sirf ek, do nahi';
        return '(' + b[1] + '-' + b[2] + ' sec) ' + b[0] + ' \u00b7 ' + words + ' shabd\n   ' + say;
      }).join('\n\n');
      out.appendChild(box('Script (' + secs + ' second)', lines));
      out.appendChild(box('Shoot list', ['\u2022 Chehra frame me - hook ke waqt seedha camera me', '\u2022 Beech me 2-3 close shot: kitab, pani ka bartan, namaz ka sajda (topic ke hisaab se)', '\u2022 Aakhri 3 second me channel ka naam screen per', '\u2022 Background me awaaz band - sirf aapki awaaz'].join('\n')));
      out.appendChild(box('Likhne ka tarika', 'Har baat 2 line se lambi na ho. ' + Math.round(secs * rate) + ' shabd poore video ke liye hain - isse zyada likha to bolte waqt katega.'));
      out.appendChild(copyBtn('SCRIPT ' + secs + 's \u00b7 ' + t + '\n\n' + lines, 'Script copy karo'));
    };
  });

  reg('buildlog', 'Game build changelog', 'Managing work', 'software', 'Build ke baad kya badla - changelog aur post dono ban jayenge.', box2 => {
    box2.appendChild(h('h2', '', 'Game build changelog'));
    const ver = inp('Version - jaise v0.1.210');
    const kind = sel(['Sab', 'Sirf fix', 'Sirf naya']);
    const t = ta('Ek line me ek change\nJoystick ulta chal raha tha - fix\nNaya bike model add kiya', 8);
    const r1 = h('div', 'row'); r1.appendChild(field('Version', ver)); r1.appendChild(field('Kya dikhana hai', kind));
    box2.appendChild(r1); box2.appendChild(field('Changes', t));
    const go = h('button', 'btn', 'Changelog banao'); go.type = 'button'; box2.appendChild(go);
    const out = h('div', 'out'); box2.appendChild(out);
    go.onclick = () => {
      out.innerHTML = '';
      const lines = t.value.split('\n').map(s => s.trim().replace(/^[-*\u2022]\s*/, '')).filter(Boolean);
      if (!lines.length) { t.focus(); out.appendChild(h('p', 'muted', 'Kam se kam ek change likho.')); return; }
      const v = ver.value.trim() || 'naya build';
      const isFix = s => /\bfix|theek|repair|bug|crash|band|gaya tha|ho gaya tha|problem\b/i.test(s);
      const fixes = lines.filter(isFix), news = lines.filter(s => !isFix(s));
      const show = kind.value === 'Sirf fix' ? fixes : kind.value === 'Sirf naya' ? news : lines;
      const md = ['## ' + v, '']
        .concat(fixes.length && kind.value !== 'Sirf naya' ? ['### Fix'] .concat(fixes.map(s => '- ' + s)).concat(['']) : [])
        .concat(news.length && kind.value !== 'Sirf fix' ? ['### Naya'] .concat(news.map(s => '- ' + s)) : []);
      out.appendChild(box('Changelog', md.join('\n').trim()));
      const post = v + ' aa gaya\n\n' + show.slice(0, 5).map(s => '\u2022 ' + s).join('\n') + (show.length > 5 ? '\n\u2022 aur ' + (show.length - 5) + ' chhoti cheezein' : '') + '\n\nAbhi update karo - purana data safe rahega.';
      out.appendChild(box('Post (Instagram / WhatsApp)', post));
      out.appendChild(copyBtn(post, 'Post copy karo'));
      out.appendChild(copyBtn(md.join('\n').trim(), 'Changelog copy karo'));
      const hist = store('buildlogs', []); hist.unshift({ d: today(), v: v, n: lines.length }); save('buildlogs', hist.slice(0, 8));
    };
  });


  reg('uploadeck', 'Video upload checklist', 'Building tools', 'software', 'Upload se pehle 9 cheezein - kya chhoot raha hai wahi batao.', box2 => {
    box2.appendChild(h('h2', '', 'Video upload checklist'));
    const title = inp('Video ka title');
    const desc = ta('Description (jitni likhi hai woh paste karo)', 5);
    const tags = inp('Tags - comma se');
    const len = inp('Video ki lambai (second)', 'number');
    const thumb = sel(['Thumbnail lagaya?', 'Haan', 'Nahi']);
    const pinned = sel(['Pinned comment likha?', 'Haan', 'Nahi']);
    const end = sel(['Aakhri 5 second me channel ka naam?', 'Haan', 'Nahi']);
    const r1 = h('div', 'row'); r1.appendChild(field('Title', title)); r1.appendChild(field('Lambai (sec)', len));
    const r2 = h('div', 'row'); r2.appendChild(field('Thumbnail', thumb)); r2.appendChild(field('Pinned comment', pinned));
    box2.appendChild(r1); box2.appendChild(r2);
    box2.appendChild(field('Description', desc)); box2.appendChild(field('Tags', tags));
    box2.appendChild(field('Aakhri 5 second', end));
    const go = h('button', 'btn', 'Check karo'); go.type = 'button'; box2.appendChild(go);
    const out = h('div', 'out'); box2.appendChild(out);
    go.onclick = () => {
      out.innerHTML = '';
      const t = title.value.trim(), d = desc.value.trim();
      const tg = tags.value.split(',').map(s => s.trim()).filter(Boolean);
      const secs = parseInt(len.value, 10) || 0;
      const rows = [];
      const add = (ok, text, fix) => rows.push({ ok: ok, text: text, fix: fix });
      add(t.length >= 8 && t.length <= 70, 'Title ' + t.length + ' akshar ka hai', t.length < 8 ? 'Title lamba karo - kam se kam 8 akshar, topic saaf ho' : 'Title 70 akshar se chhota karo warna phone per kat jayega');
      add(d.length >= 90, 'Description ' + d.length + ' akshar ki hai', 'Description me 2-3 line likho - video kis bare me hai');
      add(tg.length >= 5 && tg.length <= 15, 'Tags ' + tg.length, tg.length < 5 ? 'Kam se kam 5 tag likho' : 'Tags 15 se zyada mat karo - farq nahi padta');
      add(secs >= 15 && secs <= 90, 'Lambai ' + secs + ' second', secs < 15 ? '15 second se chhota video log skip kar dete hain' : '90 second se lamba short nahi chalta - todo');
      add(thumb.value === 'Haan', 'Thumbnail lagaya', 'Thumbnail lagao - bina thumbnail wala video kam khulta hai');
      add(pinned.value === 'Haan', 'Pinned comment likha', 'Pinned comment likho - sawal poochho, log comment karte hain');
      add(end.value === 'Haan', 'Aakhri 5 second me channel ka naam', 'Aakhri 5 second me channel ka naam dikhao');
      const pass = rows.filter(r => r.ok).length;
      const head = h('div', 'box');
      head.appendChild(h('b', '', pass + ' / ' + rows.length + ' taiyaar'));
      const bar = h('div', 'bar'); const fill = h('i'); fill.style.width = Math.round(pass / rows.length * 100) + '%'; bar.appendChild(fill); head.appendChild(bar);
      out.appendChild(head);
      const bad = rows.filter(r => !r.ok);
      out.appendChild(box('Kya karna hai', bad.length ? bad.map((r, i) => (i + 1) + '. ' + r.fix).join('\n') : 'Sab theek hai - upload kar do.'));
      out.appendChild(box('Check list', rows.map(r => (r.ok ? '\u2713 ' : '\u2717 ') + r.text).join('\n')));
    };
  });

  reg('carousel', 'Carousel splitter', 'Building tools', 'tool', 'Lamba text 8 slides me todo - har slide ka heading alag.', box2 => {
    box2.appendChild(h('h2', '', 'Carousel splitter'));
    box2.appendChild(h('p', 'muted', 'Poora text paste karo. Har slide ek chhota hissa banega, pehli line heading.'));
    const n = inp('Kitne slide', 'number'); n.value = '8';
    const t = ta('Text yahan paste karo...', 9);
    box2.appendChild(field('Slide', n)); box2.appendChild(field('Text', t));
    const go = h('button', 'btn', 'Slides banao'); go.type = 'button'; box2.appendChild(go);
    const out = h('div', 'out'); box2.appendChild(out);
    go.onclick = () => {
      out.innerHTML = '';
      const slides = Math.min(12, Math.max(2, parseInt(n.value, 10) || 8));
      const text = t.value.replace(/\r/g, '').trim();
      if (text.length < 120) { t.focus(); out.appendChild(h('p', 'muted', 'Kam se kam 120 akshar ka text paste karo.')); return; }
      const sents = text.split(/(?<=[.!?\u0964])\s+|\n+/).map(s => s.trim()).filter(Boolean);
      const per = Math.ceil(sents.length / slides);
      const chunks = [];
      for (let i = 0; i < sents.length; i += per) chunks.push(sents.slice(i, i + per));
      const parts = chunks.slice(0, slides).map((c, i) => {
        const head = c[0].split(/\s+/).slice(0, 5).join(' ').replace(/[.:;,]+$/, '');
        return (i + 1) + '. ' + (i === 0 ? 'Hook: ' : '') + head + '\n' + c.join(' ');
      });
      out.appendChild(box(slides + ' slide', parts.join('\n\n')));
      out.appendChild(copyBtn(parts.join('\n\n'), 'Sab slide copy karo'));
      out.appendChild(h('p', 'muted', 'Har slide me 25-30 shabd rakho, warna phone per chhota dikhega. Aakhri slide me ek sawal poochho.'));
    };
  });


  reg('listing', 'Kitab listing helper', 'Building tools', 'software', 'Site ke liye slug, search words aur CSV row - sirf jo aapne bhara.', box2 => {
    box2.appendChild(h('h2', '', 'Kitab listing helper'));
    box2.appendChild(h('p', 'muted', 'Yeh sirf aapki di hui details se banata hai. Jo field khali hai use bharna padta hai - apne aap kuch nahi likhta.'));
    const title = inp('Kitab ka naam'), author = inp('Musannif');
    const cat = sel(['Category chuno', 'Darsi', 'Ahkam', 'Tareekh', 'Aqaid', 'Quran', 'Duas', 'Majlis', 'Other']);
    const lang = sel(['Language chuno', 'Urdu', 'Arabic', 'Farsi', 'English', 'Hindi']);
    const pages = inp('Pages', 'number');
    const r1 = h('div', 'row'); r1.appendChild(field('Naam', title)); r1.appendChild(field('Musannif', author));
    const r2 = h('div', 'row'); r2.appendChild(field('Category', cat)); r2.appendChild(field('Language', lang));
    box2.appendChild(r1); box2.appendChild(r2); box2.appendChild(field('Pages', pages));
    const go = h('button', 'btn', 'Banao'); go.type = 'button'; box2.appendChild(go);
    const out = h('div', 'out'); box2.appendChild(out);
    go.onclick = () => {
      out.innerHTML = '';
      const missing = [];
      if (title.value.trim().length < 3) missing.push('Kitab ka naam');
      if (author.value.trim().length < 3) missing.push('Musannif');
      if (cat.value === 'Category chuno') missing.push('Category');
      if (lang.value === 'Language chuno') missing.push('Language');
      if (!(parseInt(pages.value, 10) > 0)) missing.push('Pages');
      if (missing.length) {
        out.appendChild(box('Pehle ye bharo', missing.map((m, i) => (i + 1) + '. ' + m + ' khali hai').join('\n')));
        out.appendChild(h('p', 'muted', 'Baaki kuch nahi banaya - adhuri details se listing nahi banti.'));
        return;
      }
      const t = title.value.trim(), a = author.value.trim(), pg = parseInt(pages.value, 10);
      const sl = slug(t + ' ' + a);
      const kw = [];
      const push = w => { const x = w.toLowerCase().trim(); if (x.length > 2 && kw.indexOf(x) < 0) kw.push(x); };
      words(t).forEach(push); words(a).forEach(push); push(cat.value); push(lang.value); push('husaini library'); push('kitab');
      out.appendChild(box('Slug', sl));
      out.appendChild(copyBtn(sl, 'Slug copy karo'));
      out.appendChild(box('Search words (' + Math.min(kw.length, 8) + ')', kw.slice(0, 8).join(', ')));
      out.appendChild(copyBtn(kw.slice(0, 8).join(', '), 'Search words copy karo'));
      const q = s => '"' + String(s).replace(/"/g, '""') + '"';
      const row = [q(t), q(a), q(cat.value), q(lang.value), pg, q(sl)].join(',');
      out.appendChild(box('CSV row', row));
      out.appendChild(copyBtn(row, 'CSV row copy karo'));
      out.appendChild(h('p', 'muted', 'Description apne shabdon me likho - main aapki kitab ke bare me sach nahi janta, isliye banata nahi.'));
    };
  });

  reg('reply', 'Reply helper', 'Managing work', 'tool', 'Message aaya hai - 3 chhote jawab, copy karke bhej do.', box2 => {
    box2.appendChild(h('h2', '', 'Reply helper'));
    box2.appendChild(h('p', 'muted', 'Aaya hua message paste karo, jawab ka type chuno. Yeh draft hai - bhejne se pehle padh lo.'));
    const t = ta('Jo message aaya woh yahan paste karo...', 4);
    const kind = sel(['Kitab chahiye', 'Kitab ka link', 'Shukriya', 'Abhi nahi', 'Pooch kya hai']);
    box2.appendChild(field('Message', t)); box2.appendChild(field('Kya jawab', kind));
    const go = h('button', 'btn', 'Jawab banao'); go.type = 'button'; box2.appendChild(go);
    const out = h('div', 'out'); box2.appendChild(out);
    go.onclick = () => {
      out.innerHTML = '';
      const msg = t.value.trim();
      if (msg.length < 3) { t.focus(); out.appendChild(h('p', 'muted', 'Pehle aaya hua message paste karo.')); return; }
      const JUNKREPLY = ['chahiye', 'chahiyay', 'mujhe', 'bhai', 'mera', 'meri', 'mere', 'hai', 'hain', 'ho', 'kar', 'karo', 'dena', 'do', 'plz', 'please', 'salam', 'assalamu', 'alaikum', 'kaunsi', 'koi', 'kya', 'kaise', 'bhejo', 'bhej', 'de', 'di', 'na', 'to', 'bhi', 'ek', 'yeh', 'woh', 'ki', 'ka', 'ke', 'se', 'me', 'mein', 'per', 'par', 'aap', 'tum', 'main', 'hum'];
      const seen = {}; const kw = [];
      words(msg).forEach(w => { if (kw.length < 2 && w.length > 3 && JUNKREPLY.indexOf(w) < 0 && !seen[w]) { seen[w] = 1; kw.push(w); } });
      const topic = kw.length ? kw.join(' ') : 'kitab';
      const k = kind.value;
      let reps;
      if (k === 'Kitab chahiye') reps = ['Assalamu alaikum. ' + topic + ' maujood hai - site per dekh lo, na mile to batana.', 'Ji, ' + topic + ' mil jayegi. Naam confirm kar do, main link bhej deta hoon.', 'Wa alaikum assalam. ' + topic + ' ke liye site per search karo - Husaini Library. Koi dikkat ho to batao.'];
      else if (k === 'Kitab ka link') reps = ['Yeh link hai: Husaini Library per search karo - ' + topic + '.', 'Link bhej raha hoon thodi der me. ' + topic + ' wali kitab.', 'Site per ' + topic + ' likh kar search karo, pehli hi kitab wohi hogi.'];
      else if (k === 'Shukriya') reps = ['Shukriya aapka. Padhte raho, nayi kitabein aati rehti hain.', 'JazakAllah. Koi kitab chahiye ho to bata dena.', 'Shukriya! Duas me yaad rakhna.'];
      else if (k === 'Abhi nahi') reps = ['Theek hai, jab zaroorat ho tab batana.', 'Koi baat nahi. Baad me dekh lena, mil jayegi.', 'Abhi nahi to koi masla nahi - message kar dena jab chahiye ho.'];
      else reps = ['Ek line me bata do kya chahiye - main wohi bhej dunga.', 'Samajh gaya. Sirf itna bata do: kitab ka naam ya kaam kya hai?', 'Batao kya dhoondh rahe ho, main check karke batata hoon.'];
      out.appendChild(box('3 jawab', reps.map((r, i) => (i + 1) + '. ' + r + '\n   (' + r.length + ' akshar)').join('\n\n')));
      reps.forEach((r, i) => out.appendChild(copyBtn(r, 'Jawab ' + (i + 1) + ' copy')));
    };
  });

  reg('closeout', 'Day close-out', 'Managing work', 'system', 'Aaj ka kaam ek line me - kitabein, video, padhai.', box2 => {
    box2.appendChild(h('h2', '', 'Day close-out'));
    const out = h('div', 'out'); box2.appendChild(out);
    const go = h('button', 'btn', 'Aaj ka hisaab lo'); go.type = 'button'; box2.appendChild(go);
    go.onclick = () => {
      out.innerHTML = '';
      const q = store('queue', null);
      const plan = store('plan', null);
      const exam = store('examPlan', null);
      const booksDone = q && q.day === today() ? (q.doneToday || 0) : 0;
      const booksTarget = q ? (q.target || 50) : 0;
      const vids = plan ? plan.items.filter(i => i.date === today()) : [];
      const vidsDone = vids.filter(i => i.done).length;
      const chap = exam ? exam.items.filter(i => i.date === today()) : [];
      const chapDone = chap.filter(i => i.done).length;
      const rows = [
        ['Kitabein', q ? booksDone + ' / ' + booksTarget : 'queue nahi bani'],
        ['Video', vids.length ? vidsDone + ' / ' + vids.length : 'aaj koi video nahi'],
        ['Padhai', chap.length ? chapDone + ' / ' + chap.length : 'aaj portion nahi']
      ];
      out.appendChild(box('Aaj - ' + niceDate(today()), rows.map(r => r[0] + ': ' + r[1]).join('\n')));
      const line = 'Aaj ka kaam - ' + rows.map(r => r[0] + ' ' + r[1]).join(' | ');
      out.appendChild(box('Ek line (copy karke bhej do)', line));
      out.appendChild(copyBtn(line, 'Line copy karo'));
      const save1 = h('button', 'btn ghost sm', 'Log me daalo'); save1.type = 'button';
      save1.onclick = () => { addLog('Day close-out: ' + line); save1.textContent = 'Log me daal diya'; save1.disabled = true; };
      out.appendChild(save1);
    };
    go.click();
  });

})();
