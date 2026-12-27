/* Zama OS - dhoondhna, pasand aur recent (1,000 tools ke liye) */
/* Agar koi batch file do baar load ho jaye (index.html + loader), to same id wale
   tools ek hi baar rahen - warna counter aur list dono galat ho jate hain. */
(function () {
  if (typeof AUTOS === 'undefined') return;
  var seen = {};
  for (var i = AUTOS.length - 1; i >= 0; i--) {
    var id = AUTOS[i] && AUTOS[i].id;
    if (!id || seen[id]) { AUTOS.splice(i, 1); continue; }
    seen[id] = 1;
  }
})();
var ZUI = (function () {
  var SYN = {
    kitab: 'book library pdf', book: 'kitab library', paani: 'water tank can filter', water: 'paani tank can',
    paisa: 'money bill budget bank loan upi payment', money: 'paisa bill budget bank', bill: 'bijli paisa meter',
    bijli: 'electricity bill motor inverter fan', sehat: 'health doctor medicine bukhar dawa', health: 'sehat doctor medicine',
    padhai: 'study exam notes revision school', study: 'padhai exam notes', school: 'padhai school fee tc id',
    ghar: 'home house kitchen cleaning repair', home: 'ghar house', safai: 'cleaning clean', cleaning: 'safai',
    developer: 'code git api sql json test log deploy', code: 'developer git api', git: 'developer commit branch',
    api: 'developer json http endpoint', sql: 'database query table index', json: 'developer json data',
    kheti: 'farm crop seed fertiliser mandi', farm: 'kheti crop', bakri: 'goat animal milk', doodh: 'milk animal',
    document: 'kaghaz aadhaar certificate ration application', kaghaz: 'document aadhaar certificate',
    shaadi: 'wedding gift card dress', wedding: 'shaadi', safar: 'travel trip bus train ticket',
    travel: 'safar trip', khana: 'food kitchen recipe meal', food: 'khana kitchen', kapde: 'clothes stitch shoe',
    clothes: 'kapde', gaadi: 'bike cycle vehicle fuel', bike: 'gaadi cycle', phone: 'mobile recharge storage sim',
    mobile: 'phone recharge', paisa2: '', nind: 'sleep neend', neend: 'sleep nind', garmi: 'heat summer',
    sardi: 'cold winter zukam khansi', barish: 'rain monsoon', exam: 'padhai paper result', paper: 'exam padhai',
    fever: 'bukhar temperature garmi', cough: 'khansi sardi zukam', cold: 'sardi zukam khansi',
    doctor: 'doctor sehat dawa hospital', hospital: 'hospital sehat doctor', dawa: 'medicine dawa sehat stock',
    bukhar: 'fever sehat doctor', health: 'sehat doctor medicine bukhar dawa hospital',
    job: 'naukri kaam salary', naukri: 'job salary', salary: 'tankhwah job slip',
    rent: 'kiraya ghar', kiraya: 'rent ghar deposit', food: 'khana kitchen recipe meal',
    recipe: 'khana kitchen', crop: 'kheti fasal', fasal: 'kheti crop', mandi: 'kheti mandi rate',
    animal: 'bakri pashu doodh chara', pashu: 'bakri animal chara', goat: 'bakri animal',
    certificate: 'kaghaz praman patra document', form: 'kaghaz form application', application: 'form kaghaz aavedan',
    pdf: 'kitab pdf scan', scan: 'pdf scan photo', photo: 'photo image camera',
    tax: 'paisa bill', saving: 'bachat paisa', bachat: 'saving paisa budget'
  };
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim(); }
  function expand(q) {
    var words = norm(q).split(' ').filter(Boolean), out = {};
    words.forEach(function (w) {
      out[w] = 3;
      if (SYN[w]) SYN[w].split(' ').forEach(function (x) { if (x && !out[x]) out[x] = 1; });
    });
    return out;
  }
  var INDEX = null;
  function index() {
    /* tools baad me load hote hain (next.js batches) - list badhne par index dobara banao */
    if (INDEX && INDEX.length >= AUTOS.length) return INDEX;
    INDEX = AUTOS.map(function (a) {
      var n = norm(a.name), d = norm(a.desc);
      var extra = '';
      Object.keys(SYN).forEach(function (k) { if (n.indexOf(k) >= 0 || d.indexOf(k) >= 0) extra += ' ' + SYN[k]; });
      return { id: a.id, name: a.name, desc: a.desc, n: n, d: d, all: n + ' ' + d + ' ' + extra };
    });
    return INDEX;
  }
  /* Auto-pick: jo tool pehle use kiya, wahi sawal dobara likhne par upar aata hai. */
  function useCount() { var u = store('use', {}); return u && typeof u === 'object' ? u : {}; }
  function bumpUse(id) { if (!id) return; var u = useCount(); u[id] = (u[id] || 0) + 1; save('use', u); }
  function qmap() { var m = store('qmap', {}); return m && typeof m === 'object' ? m : {}; }
  function learn(q, id) {
    var k = norm(q); if (!k || !id) return;
    bumpUse(id);
    var m = qmap(), l = m[k] || [];
    m[k] = [id].concat(l.filter(function (x) { return x !== id; })).slice(0, 5);
    save('qmap', m);
  }
  function boost(q, id) {
    var b = 0, l = qmap()[norm(q)];
    if (l) { var i = l.indexOf(id); if (i === 0) b += 10; else if (i > 0) b += 5 - i; }
    var u = useCount()[id] || 0;
    if (u) b += Math.min(5, Math.round(Math.log(u + 1) * 2));
    return b;
  }
  /* Typo hone par bhi sahi tool mile - Fuse.js (vendor/fuse.min.js se window.Fuse aata hai).
     Guard hai: agar Fuse load na ho to search pehle jaisa hi chalta rahega. */
  var FUSE = null, FUSE_N = 0;
  function fuseIndex() {
    if (!window.Fuse) return null;
    if (FUSE && FUSE_N === AUTOS.length) return FUSE;
    try {
      FUSE = new window.Fuse(index(), {
        keys: [{ name: 'n', weight: 2 }, { name: 'all', weight: 1 }],
        threshold: 0.4, ignoreLocation: true, minMatchCharLength: 2
      });
      FUSE_N = AUTOS.length;
    } catch (e) { FUSE = null; }
    return FUSE;
  }
  function search(q) {
    var words = norm(q).split(' ').filter(Boolean);
    if (!words.length) return [];
    var groups = words.map(function (w) {
      var g = [w];
      if (SYN[w]) SYN[w].split(' ').forEach(function (x) { if (x && g.indexOf(x) < 0) g.push(x); });
      return g;
    });
    var hits = [];
    index().forEach(function (t) {
      var score = 0, ok = true;
      groups.forEach(function (g) {
        var best = 0;
        g.forEach(function (k, i) {
          if (t.all.indexOf(k) < 0) return;
          var sc = (t.n === k ? 12 : t.n.indexOf(k) === 0 ? 8 : t.n.indexOf(k) >= 0 ? 5 : t.d.indexOf(k) >= 0 ? 2 : 1);
          if (i > 0) sc = sc * 0.8;
          if (sc > best) best = sc;
        });
        if (!best) { ok = false; return; }
        score += best;
      });
      if (ok) hits.push({ t: t, s: score + boost(q, t.id) });
    });
    if (hits.length < 3) {
      var fz = fuseIndex();
      if (fz) {
        var have = {};
        hits.forEach(function (x) { have[x.t.id] = 1; });
        try {
          fz.search(q).slice(0, 12).forEach(function (r) {
            if (have[r.item.id]) return;
            have[r.item.id] = 1;
            hits.push({ t: r.item, s: (1 - (r.score || 0)) * 3 + boost(q, r.item.id) + 0.5 });
          });
        } catch (e) { }
      }
    }
    hits.sort(function (a, b) { return b.s - a.s || a.t.name.length - b.t.name.length; });
    return hits.slice(0, 24).map(function (x) { return x.t; });
  }
  function favs() { return store('favs', []); }
  function isFav(id) { return favs().indexOf(id) >= 0; }
  function toggleFav(id) {
    var f = favs(), i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.unshift(id);
    save('favs', f.slice(0, 60));
    return i < 0;
  }
  function recent() { return store('recent', []); }
  function pushRecent(id) {
    var r = recent().filter(function (x) { return x !== id; });
    r.unshift(id); save('recent', r.slice(0, 12));
  }
  function byId(id) { return AUTOS.filter(function (a) { return a.id === id; })[0]; }
  function card(a) {
    var c = h('a', 'card'); c.href = '#/auto/' + a.id;
    c.appendChild(h('b', '', a.name)); c.appendChild(h('span', '', a.desc));
    var row = h('div', 'zrow');
    if (isFav(a.id)) row.appendChild(h('i', 'pill zfav', '\u2605'));
    row.appendChild(h('i', 'pill', 'automation'));
    c.appendChild(row);
    return c;
  }
  function starButton(id) {
    var b = h('button', 'zstar' + (isFav(id) ? ' on' : ''), isFav(id) ? '\u2605 Favourite' : '\u2606 Favourite');
    b.type = 'button';
    b.onclick = function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      var on = toggleFav(id);
      b.className = 'zstar' + (on ? ' on' : '');
      b.textContent = on ? '\u2605 Favourite' : '\u2606 Favourite';
    };
    return b;
  }
  function chips(box, input) {
    var words = ['kitab', 'paisa', 'sehat', 'padhai', 'ghar', 'developer', 'kheti', 'shaadi', 'safar', 'safai', 'kaghaz', 'phone'];
    var wrap = h('div', 'zchips');
    words.forEach(function (w) {
      var c = h('button', 'zchip', w); c.type = 'button';
      c.onclick = function () { input.value = w; input.dispatchEvent(new Event('input')); };
      wrap.appendChild(c);
    });
    box.appendChild(wrap);
  }
  function searchBlock(app) {
    var box = h('div', 'zsearch');
    var input = h('input'); input.type = 'search'; input.placeholder = 'Tool dhoondo - naam ya kaam (jaise paisa, sehat, git)';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('enterkeyhint', 'search');
    box.appendChild(input);
    chips(box, input);
    var hint = h('div');
    box.appendChild(hint);
    var res = h('div', 'zres');
    box.appendChild(res);
    var favRow = h('div'), recRow = h('div');
    box.appendChild(favRow); box.appendChild(recRow);
    function paintFavs() {
      favRow.innerHTML = ''; recRow.innerHTML = '';
      var f = favs().map(byId).filter(Boolean);
      if (f.length) {
        favRow.appendChild(h('h3', '', 'Favourite \u00b7 ' + f.length));
        var g = h('div', 'grid two'); f.slice(0, 8).forEach(function (a) { g.appendChild(card(a)); });
        favRow.appendChild(g);
      }
      var r = recent().map(byId).filter(Boolean);
      if (r.length) {
        recRow.appendChild(h('h3', '', 'Pichhle use kiye'));
        var g2 = h('div', 'grid two'); r.slice(0, 4).forEach(function (a) { g2.appendChild(card(a)); });
        recRow.appendChild(g2);
      }
    }
    paintFavs();
    function run() {
      var q = input.value.trim();
      res.innerHTML = '';
      if (!q) { hint.innerHTML = ''; favRow.style.display = ''; recRow.style.display = ''; return; }
      favRow.style.display = 'none'; recRow.style.display = 'none';
      var hits = search(q);
      hint.innerHTML = '';
      hint.appendChild(h('p', 'muted', hits.length ? hits.length + ' tool mile - kholne ke liye tap karo' : 'Kuch nahi mila. Doosra shabd try karo, jaise "paisa", "sehat", "git".'));
      if (!hits.length) return;
      var g = h('div', 'grid two');
      hits.forEach(function (a, i) {
        var c = card(a);
        if (i === 0) { var rr = c.querySelector('.zrow'); if (rr) rr.appendChild(h('i', 'pill zfav', 'Top pick')); }
        c.addEventListener('click', function () { learn(q, a.id); });
        g.appendChild(c);
      });
      res.appendChild(g);
    }
    input.addEventListener('input', run);
    input.addEventListener('search', run);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var hits = search(input.value); if (hits.length) { learn(input.value, hits[0].id); location.hash = '#/auto/' + hits[0].id; } } });
    box.zRepaint = paintFavs;
    return box;
  }
  return { search: search, searchBlock: searchBlock, starButton: starButton, pushRecent: pushRecent, isFav: isFav, toggleFav: toggleFav, favs: favs, recent: recent, index: index, learn: learn, bumpUse: bumpUse };
})();
