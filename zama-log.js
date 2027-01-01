/* zama-log.js - har site/app ke liye ek hi error logger (web).
 *
 * Kya karta hai:
 *  - window.onerror, unhandledrejection, console.error aur failed fetch pakadta hai
 *  - localStorage me aakhri 50 entries rakhta hai (reload ke baad bhi rehti hain)
 *  - "Log" button dikhata hai: dabao to poori report clipboard par copy ho jati hai
 *  - online ho to collector par bhej deta hai; offline ho to local me rakhta hai
 *    aur net aane par khud bhej deta hai
 *  - password/token/key jaisi cheezein report me mask kar deta hai
 *
 * Lagane ka tareeka (ek line):
 *   <script src="zama-log.js" data-app="Zama Tools" data-version="1.0" data-endpoint="https://zamaos.vercel.app/api/log"></script>
 */
(function () {
  var script = document.currentScript || (function () {
    var s = document.getElementsByTagName('script');
    return s[s.length - 1];
  })();
  var APP = (script && script.getAttribute('data-app')) || document.title || 'unknown';
  var VERSION = (script && script.getAttribute('data-version')) || '0';
  var ENDPOINT = (script && script.getAttribute('data-endpoint')) || '';
  var ALWAYS = !!(script && script.getAttribute('data-always') === '1');
  var BOTTOM = (script && script.getAttribute('data-log-bottom')) || '10';
  var KEY = 'zama_log_v1';
  var MAX = 50;
  var sent = 0;

  function nowISO() { return new Date().toISOString(); }

  function mask(s) {
    if (!s) return '';
    return String(s)
      .replace(/AIza[0-9A-Za-z_\-]{10,}/g, '<key-masked>')
      .replace(/\b(sk|pk|ghp|gho|glpat|xox[bap])[-_][0-9A-Za-z_\-]{12,}/g, '<token-masked>')
      .replace(/(password|passwd|pwd|token|secret|api[_-]?key)\s*[:=]\s*[^\s,;&"']{3,}/gi, '$1=<masked>')
      .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '<email-masked>');
  }

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX))); } catch (e) {}
  }

  function add(kind, message, extra) {
    var list = read();
    var entry = {
      t: nowISO(),
      kind: kind,
      msg: mask(message).slice(0, 800),
      url: location.href.slice(0, 300),
      extra: extra ? mask(JSON.stringify(extra)).slice(0, 600) : ''
    };
    list.push(entry);
    write(list);
    try { if (typeof syncBtn === 'function') syncBtn(); } catch (e) {}
    flush();
    return entry;
  }

  function context() {
    var nav = navigator || {};
    return [
      'app: ' + APP + ' v' + VERSION,
      'time: ' + nowISO(),
      'page: ' + location.href,
      'device: ' + (nav.userAgent || '?'),
      'screen: ' + (screen ? screen.width + 'x' + screen.height : '?') + ' dpr ' + (window.devicePixelRatio || 1),
      'lang: ' + (nav.language || '?') + ' | online: ' + (nav.onLine ? 'yes' : 'no')
    ].join('\n');
  }

  function report() {
    var list = read();
    var lines = ['=== ZAMA LOG ===', context(), '', '--- aakhri ' + list.length + ' entries ---'];
    list.forEach(function (e, i) {
      lines.push((i + 1) + '. [' + e.t + '] ' + e.kind + ': ' + e.msg);
      if (e.extra) lines.push('   ' + e.extra);
    });
    lines.push('=== END ===');
    return lines.join('\n');
  }

  function flush() {
    if (!ENDPOINT || !navigator.onLine) return;
    var list = read();
    if (!list.length || sent >= list.length) return;
    var batch = list.slice(sent);
    sent = list.length;
    try {
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ app: APP, version: VERSION, entries: batch })
      }).catch(function () { sent = Math.max(0, sent - batch.length); });
    } catch (e) { sent = Math.max(0, sent - batch.length); }
  }

  // ---- capture ----
  window.addEventListener('error', function (e) {
    if (e && e.message) add('error', e.message, { src: e.filename, line: e.lineno, col: e.colno, stack: e.error && e.error.stack });
  }, true);

  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    add('promise', (r && (r.message || r)) || 'unhandled rejection', { stack: r && r.stack });
  });

  var origConsoleError = console.error;
  console.error = function () {
    try { add('console', Array.prototype.map.call(arguments, function (a) { return typeof a === 'string' ? a : (a && a.message) || JSON.stringify(a); }).join(' ')); } catch (e) {}
    return origConsoleError.apply(console, arguments);
  };

  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function () {
      var url = arguments[0] && (arguments[0].url || arguments[0]);
      return origFetch.apply(this, arguments).then(function (res) {
        if (!res.ok) add('fetch', 'HTTP ' + res.status + ' ' + String(url).slice(0, 200));
        return res;
      }, function (err) {
        add('fetch', 'network fail ' + String(url).slice(0, 200) + ' :: ' + (err && err.message));
        throw err;
      });
    };
  }

  // ---- "Log" button ----
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Log';
  btn.setAttribute('aria-label', 'Error log copy karo');
  btn.style.cssText = 'position:fixed;left:10px;bottom:' + BOTTOM + 'px;display:none;z-index:2147483000;font:600 11px/1 -apple-system,system-ui,sans-serif;' +
    'padding:8px 11px;border-radius:999px;border:1px solid rgba(232,192,106,.55);background:rgba(8,23,18,.86);' +
    'color:#e8c06a;letter-spacing:.4px;cursor:pointer;opacity:.75';

  function showCopied(text) {
    btn.textContent = text;
    setTimeout(function () { btn.textContent = 'Log'; }, 1800);
  }

  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:8px;right:8px;bottom:44px;height:34vh;z-index:2147483000;font:12px monospace;background:#081712;color:#eef5f1;border:1px solid #1f4536;border-radius:10px;padding:8px';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      if (ok) { ta.remove(); }
      done(ok ? 'ok' : 'manual');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done('ok'); }, fallback);
    } else fallback();
  }

  btn.addEventListener('click', function () {
    copyText(report(), function (r) {
      showCopied(r === 'ok' ? 'Copy ho gaya' : 'Chuno aur copy karo');
    });
  });

  function hasError() {
    var list = read();
    for (var i = 0; i < list.length; i++) if (list[i].kind !== 'action') return true;
    return false;
  }
  function syncBtn() { btn.style.display = (ALWAYS || hasError()) ? 'block' : 'none'; }
  function mount() { if (!document.body.contains(btn)) document.body.appendChild(btn); syncBtn(); crashStrip(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();


  // ---- crash se pehle likho: tab band hone par bhi buffer na jaye ----
  var CLEAN = 'zama_log_clean';
  var LAST = 'zama_log_last';

  function saveNow(clean) {
    // localStorage me pehle se likha hai; ye dobara likh kar pakka karta hai
    try { localStorage.setItem(KEY, localStorage.getItem(KEY) || '[]'); } catch (e) {}
    try { localStorage.setItem(CLEAN, clean ? '1' : '0'); } catch (e) {}
    try {
      var list = read();
      for (var i = list.length - 1; i >= 0; i--) {
        if (list[i].kind !== 'action') { localStorage.setItem(LAST, JSON.stringify(list[i])); break; }
      }
    } catch (e) {}
  }
  window.addEventListener('pagehide', function () { saveNow(true); });
  window.addEventListener('beforeunload', function () { saveNow(true); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') saveNow(false);
  });

  // ---- pichhli baar toota tha? patti dikhao (Copy ke saath) ----
  function crashStrip() {
    var prevClean = null, last = null;
    try { prevClean = localStorage.getItem(CLEAN); } catch (e) {}
    try { last = JSON.parse(localStorage.getItem(LAST) || 'null'); } catch (e) {}
    try { localStorage.setItem(CLEAN, '0'); } catch (e) {}
    if (prevClean !== '0' || !last) return;
    try {
      if (last.url && new URL(last.url).pathname !== location.pathname) return;
    } catch (e) {}

    var bar = document.createElement('div');
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483001;background:#3a1518;color:#ffd9d6;' +
      'border-bottom:1px solid #7a2b30;font:13px/1.4 -apple-system,system-ui,sans-serif;padding:9px 12px;display:flex;gap:10px;align-items:center';

    var txt = document.createElement('span');
    txt.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    var short = String(last.msg || last.kind).replace(/https?:\/\/[^\s"']+/g, function (m) {
      try { var u = new URL(m); return (u.pathname && u.pathname !== '/') ? u.pathname : u.hostname; } catch (e) { return m; }
    });
    txt.textContent = 'Pichhli baar dikkat: ' + short.slice(0, 80);

    var copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy';
    copy.style.cssText = 'font:600 12px/1 inherit;padding:7px 11px;border-radius:999px;border:1px solid #ffd9d6;background:transparent;color:#ffd9d6;cursor:pointer';
    copy.addEventListener('click', function () {
      copyText(report(), function (r) { copy.textContent = r === 'ok' ? 'Copy ho gaya' : 'Neeche se copy karo'; });
    });

    var x = document.createElement('button');
    x.type = 'button';
    x.textContent = '\u00d7';
    x.setAttribute('aria-label', 'Patti band karo');
    x.style.cssText = 'font:600 16px/1 inherit;padding:4px 8px;border:0;background:transparent;color:#ffd9d6;cursor:pointer';
    x.addEventListener('click', function () { bar.remove(); });

    bar.appendChild(txt); bar.appendChild(copy); bar.appendChild(x);
    if (document.body) document.body.appendChild(bar);
  }

  window.addEventListener('online', flush);

  window.ZamaLog = {
    add: add,
    action: function (what) { return add('action', what); },
    report: report,
    clear: function () { write([]); sent = 0; },
    flush: flush
  };
})();
