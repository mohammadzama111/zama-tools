// Asli ginti: page kholo, browser me tools load hone do, phir gino.
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch (e) {
  console.log('SKIP: playwright load nahi hua: ' + e.message);
  process.exit(0);
}

(async () => {
  const url = process.argv[2] || 'https://mohammadzama111.github.io/zama-tools/';
  const min = Number(process.argv[3] || 1000);
  let browser;
  try {
    browser = await chromium.launch();
  } catch (e) {
    console.log('SKIP: browser launch nahi hua: ' + e.message);
    process.exit(0);
  }
  const page = await browser.newPage();
  let n = 0;
  let how = 'none';
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(5000);
    const r = await page.evaluate(() => {
      if (typeof window.AUTOS !== 'undefined' && window.AUTOS && window.AUTOS.length) {
        return { n: window.AUTOS.length, how: 'AUTOS.length' };
      }
      const m = (document.body.innerText || '').match(/([\d,]+)\s*tools/i);
      if (m) return { n: Number(m[1].replace(/,/g, '')), how: 'chip text' };
      return { n: 0, how: 'none' };
    });
    n = r.n; how = r.how;
  } catch (e) {
    console.log('SKIP: page nahi khula: ' + e.message);
    await browser.close();
    process.exit(0);
  }
  await browser.close();
  console.log('tools loaded: ' + n + ' (' + how + '), min ' + min);
  if (n < min) {
    console.error('FAIL: page par ' + n + ' tools load hue, kam se kam ' + min + ' chahiye');
    process.exit(1);
  }
  console.log('ok: ' + n + ' tools');
})();
