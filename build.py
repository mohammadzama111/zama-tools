import re
_re_q = re.compile(r'<script src="[^"]*\?v=')
import os as _os0
SRC = 'src-index.html' if _os0.path.exists('src-index.html') else 'index.html'
def safe_min(src):
    out=[]; inblock=False
    for line in src.split('\n'):
        t=line.strip()
        if inblock:
            if '*/' in t: inblock=False
            continue
        if t.startswith('/*'):
            if '*/' not in t: inblock=True
            continue
        if t.startswith('//'):
            continue
        out.append(line.rstrip())
    s='\n'.join(l for l in out if l.strip())
    return s
EXTERNAL={'auto24.js','auto25.js','auto26.js','auto27.js','auto28.js','auto29.js','auto30.js','auto31.js','auto32.js','auto33.js','auto34.js','auto35.js','auto36.js','auto37.js','auto38.js','auto39.js','auto40.js','auto41.js','auto42.js','auto43.js','auto44.js','auto45.js','auto46.js','auto47.js','auto48.js','auto49.js','auto50.js','auto51.js','auto52.js','auto53.js','auto54.js','auto55.js','auto56.js','auto57.js','auto58.js','auto59.js','auto60.js','auto61.js','auto62.js','auto63.js','auto64.js','auto65.js','auto66.js','auto67.js','auto68.js','auto69.js','auto70.js','auto71.js','auto72.js','auto73.js','auto74.js','auto75.js','auto76.js','auto77.js','auto78.js','auto79.js','auto80.js','auto81.js','auto82.js','auto83.js','auto84.js','auto85.js','auto86.js','auto87.js','auto88.js','auto89.js','auto90.js','auto91.js','auto92.js','auto93.js','auto94.js','auto95.js','auto96.js','auto97.js','next.js','ui.js','chains.js'}
# ---- auto-wire any new root .js file that index.html does not reference yet ----
# (another agent may add chains.js / sched.js etc; without this the file would never load)
import glob as _g0
_REF = set(x.split('?')[0] for x in re.findall(r'<script src="([^"]+)"', open(SRC).read()))
_SKIP = {'sw.js', 'next.js', 'ui.js'}
_new = []
for _f in sorted(_g0.glob('*.js')):
    if _f in _REF or _f in _SKIP or _f in EXTERNAL:
        continue
    if _f[0].isdigit() or _f.startswith('auto'):
        continue
    _new.append(_f)
if _new:
    EXTERNAL.update(_new)
    _html = open(SRC).read()
    _tags = ''.join('<script src="%s"></script>\n' % f for f in _new)
    _html = _html.replace('<script src="next.js"></script>', _tags + '<script src="next.js"></script>', 1)
    open(SRC, 'w').write(_html)
    print('auto-wired new files:', ', '.join(_new))

EXTERNAL.update({'auto%d.js' % i for i in range(2, 24)})
INLINED = set()
def repl(m):
    src = m.group(1)
    name = src.split('?')[0]          # page may name scripts as ui.js?v=<stamp>
    if name in EXTERNAL:
        return m.group(0)             # external: keep the tag as written, query included
    INLINED.add(name)
    return '<script>\n'+safe_min(open(name).read())+'\n</script>'
_html_in = open(SRC).read()
if SRC == 'index.html' and _re_q.search(_html_in):
    raise SystemExit('build.py: index.html is already built (it has ?v= on a script tag). '
                     'Keep the source page as src-index.html and build from that.')
html=_html_in
out=re.sub(r'<script src="([^"]+)"></script>', repl, html)
_os0.makedirs('dist', exist_ok=True)
open('dist/index.html','w').write(out)
print('dist',len(out))


# ---- stamp next.js with a build id taken from the content of every auto file ----
def stamp_next():
    import hashlib, re as _re, glob as _glob
    names = sorted(_glob.glob('auto*.js'), key=lambda x: int(_re.sub(r'\D', '', x) or 0))
    h = hashlib.sha1()
    for f in names + ['ui.js', 'sw.js'] + (['chains.js'] if __import__('os').path.exists('chains.js') else []):
        h.update(f.encode())
        h.update(open(f, 'rb').read())
    stamp = h.hexdigest()[:8]
    src = open('next.js').read()
    new = _re.sub(r"var BUILD = '[^']*';", "var BUILD = '" + stamp + "';", src, count=1)
    if new != src:
        open('next.js', 'w').write(new)
    return stamp, names

_stamp, _names = stamp_next()
print('next.js BUILD', _stamp, 'covers', len(_names), 'auto files')



def gen_loader():
    """next.js ki files list khud banata hai - jo auto*.js maujood hain (59 se aage),
    wahi list me jaate hain. Haath se list rakhne ki zaroorat nahi."""
    import glob as _g, re as _re
    nums = []
    for f in _g.glob('auto*.js'):
        n = int(_re.sub(r'\D', '', f) or 0)
        if n >= 59 or (2 <= n <= 23):
            nums.append((n, f))
    nums.sort()
    _tagged = set(x.split('?')[0] for x in _re.findall(r'<script src="([^"]+)"', open(SRC).read()))
    names = [f for _, f in nums if f not in _tagged]
    import os as _os
    if _os.path.exists('chains.js'):
        names.append('chains.js')
    src = open('next.js').read()
    line = "var files = [" + ", ".join("'%s'" % f for f in names) + "];"
    new = _re.sub(r"var files = \[.*?\];", line, src, count=1, flags=_re.S)
    if new != src:
        open('next.js', 'w').write(new)

def check_loader():
    import glob as _g, re as _re
    files = set(_re.findall(r"'(auto\d+\.js)'", open('next.js').read()))
    _tg = set(x.split('?')[0] for x in _re.findall(r'<script src="([^"]+)"', open(SRC).read()))
    have = [f for f in _g.glob('auto*.js') if int(_re.sub(r'\D','',f) or 0) >= 59 and f not in _tg]
    missing = sorted(set(have) - files, key=lambda x: int(_re.sub(r'\D','',x) or 0))
    if missing:
        print('LOADER MISSING:', ', '.join(missing), '- next.js ki files list me jodo')
    else:
        print('loader list ok:', len(files), 'files (59+)')
gen_loader()
check_loader()

# ---- packs.txt: every script the DEPLOYED page fetches, in load order ----
def gen_packs():
    import datetime as _dt, re as _re
    dist = open('dist/index.html').read()
    tags = [t.split('?')[0] for t in _re.findall(r'<script src="([^"]+)"', dist)]
    loader = _re.findall(r"'(auto\d+\.js|chains\.js)'", open('next.js').read())
    order, seen = [], set()
    for f in tags + loader:
        if f not in seen:
            seen.add(f); order.append(f)
    if 'next.js' not in order:
        at = order.index('auto57.js') + 1 if 'auto57.js' in order else len(order)
        order.insert(at, 'next.js')
    missing = [f for f in order if not __import__('os').path.exists(f)]
    if missing:
        print('PACKS MISSING ON DISK:', ', '.join(missing)); raise SystemExit(1)
    lines = ['# %d scripts, generated %s by build.py - do not edit by hand' % (len(order), _dt.date.today().isoformat())]
    open('packs.txt', 'w').write('\n'.join(lines + order) + '\n')
    if len(set(tags + loader + ['next.js'])) != len(order):
        print('PACKS MISMATCH'); raise SystemExit(1)
    print('packs.txt: %d scripts (page tags %d, loader-only %d)' % (len(order), len(tags), len(order) - len(tags) - 1))

gen_packs()

# ---- kitne tools packs me hain: page yahi ginti expect karta hai ----
def expected_autos():
    ids = set()
    files = []
    for line in open('packs.txt'):
        f = line.strip()
        if not f or f.startswith('#'):
            continue
        files.append(f)
    files.extend(sorted(INLINED))
    for f in files:
        try:
            txt = open(f).read()
        except OSError:
            continue
        ids.update(re.findall(r"auto\('([^']+)'", txt))
    return len(ids)

# ---- STAMP UI + EXPECT_AUTOS: dist me bhi, aur deploy path (root index.html) me bhi
try:
    _b = open('next.js').read().split("var BUILD = '")[1].split("'")[0]
    _n = expected_autos()
    _d = open('dist/index.html').read()
    _d2 = re.sub(r'<script src="ui\.js(\?v=[a-f0-9]+)?"></script>', '<script src="ui.js?v=' + _b + '"></script>', _d)
    _d2 = re.sub(r'var EXPECT_AUTOS = \d+;', 'var EXPECT_AUTOS = %d;' % _n, _d2)
    if 'var EXPECT_AUTOS = %d;' % _n not in _d2:
        print('EXPECT_AUTOS placeholder nahi mila - os.js me "var EXPECT_AUTOS = 0;" hona chahiye')
        raise SystemExit(1)
    open('dist/index.html', 'w').write(_d2)
    open('index.html', 'w').write(_d2)
    print('ui.js stamped', _b)
    print('deploy index.html written: %d bytes, expected tools %d' % (len(_d2), _n))
except SystemExit:
    raise
except Exception as _e:
    print('ui stamp failed', _e)
