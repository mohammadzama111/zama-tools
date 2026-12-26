// Asli ginti: page kholo, browser me tools load hone do, phir gino.
const { chromium } = require('playwright');

(async () => {
  const url = process.argv[2] || 'https://mohammadzama111.github.io/zama-tools/';
  const min = Number(process.argv[3] || 1000);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let n = 0;
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(4000);
    n = await page.evaluate(() => {
      if (typeof window.AUTOS !== 'undefined' && window.AUTOS && window.AUTOS.length) return window.AUTOS.length;
      const m = (document.body.innerText || '').match(/([\d,]+)\s*tools/i);
      if (m) return Number(m[1].replace(/,/g, ''));
      return 0;
    });
  } finally {
    await browser.close();
  }
  console.log('tools loaded: ' + n + ' (min ' + min + ')');
  if (n < min) {
    console.error('FAIL: page par ' + n + ' tools load hue, kam se kam ' + min + ' chahiye');
    process.exit(1);
  }
  console.log('ok: ' + n + ' tools');
})();
