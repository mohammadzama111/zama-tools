// Speed: har URL 3 baar kholo, load time lo, median batao. Threshold ho to compare karo.
const { chromium } = require('playwright');
const fs = require('fs');

const URLS = [
  ['zama-tools', 'https://mohammadzama111.github.io/zama-tools/'],
  ['zamaos-home', 'https://zamaos.vercel.app/'],
  ['zamaos-privacy', 'https://zamaos.vercel.app/privacy'],
  ['zamaos-terms', 'https://zamaos.vercel.app/terms'],
  ['zamaos-contact', 'https://zamaos.vercel.app/contact'],
  ['bio-site', 'https://mohammadzama111.github.io/'],
  ['bio-terms', 'https://mohammadzama111.github.io/terms.html'],
  ['husaini-library', 'https://zama-shia-book-library.vercel.app/'],
  ['zama-city', 'https://zamacity.vercel.app/'],
  ['street-empire', 'https://zamacity.vercel.app/street-empire.html'],
  ['deliberate-fail-test', 'https://no-such-host-zama-test.invalid/'],
];
const RUNS = 3;
const BASE = '.github/scripts/speed-baseline.json';

function median(a) {
  const s = a.slice().sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
}

(async () => {
  let baseline = {};
  try { baseline = JSON.parse(fs.readFileSync(BASE, 'utf8')); } catch (e) { baseline = {}; }

  const browser = await chromium.launch();
  const lines = [];
  const fails = [];
  for (const [name, url] of URLS) {
    const times = [];
    for (let i = 0; i < RUNS; i++) {
      const page = await browser.newPage();
      try {
        const t0 = Date.now();
        await page.goto(url, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(300);
        times.push(Date.now() - t0);
      } catch (e) {
        times.push(-1);
      } finally {
        await page.close();
      }
    }
    const ok = times.filter((t) => t >= 0);
    const med = ok.length ? median(ok) : -1;
    const limit = baseline[name];
    let verdict = 'naya';
    if (med < 0) { verdict = 'KHULA HI NAHI'; fails.push(name + ' khula hi nahi'); }
    else if (!limit) { verdict = 'baseline nahi'; }
    else if (med > limit) { verdict = 'SLOW'; fails.push(name + ' ' + med + 'ms > limit ' + limit + 'ms'); }
    else { verdict = 'ok'; }
    lines.push(name + ' | ' + times.join(',') + ' ms | median ' + med + ' | limit ' + (limit || '-') + ' | ' + verdict);
  }
  await browser.close();
  console.log('| site | runs | median | limit | verdict |');
  console.log('|---|---|---|---|---|');
  lines.forEach((l) => console.log('| ' + l.replace(/ \| /g, ' | ') + ' |'));
  if (fails.length) {
    console.error('FAIL: ' + fails.join('; '));
    process.exit(1);
  }
  console.log('ok: sab speed limits ke andar');
})();
