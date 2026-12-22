(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage();
  p.on('response', r => { if (r.status() >= 400) console.log('FAIL', r.status(), r.url()); });
  await p.goto('https://lotosbin.github.io/yueqian-kb/', { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  await b.close();
})();
