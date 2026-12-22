(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ channel: 'chrome' });
  const errs = [];
  let pass = 0, fail = 0;
  const ok = m => { pass++; console.log('  ✔ ' + m); };
  const bad = m => { fail++; console.log('  ✘ ' + m); };
  const is = (c, m) => c ? ok(m) : bad(m);

  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('https://lotosbin.github.io/yueqian-kb/', { waitUntil: 'load', timeout: 60000 });
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);

  const r = await page.evaluate(() => {
    const s = document.querySelector('#proof');
    if (!s) return null;
    const imgs = Array.from(s.querySelectorAll('img')).map(i => ({ src: i.src.split('/').pop(), w: i.naturalWidth, h: i.naturalHeight }));
    const navs = Array.from(document.querySelectorAll('.nav-links a')).map(a => a.textContent.trim());
    return { imgs, navs, title: s.querySelector('h2').textContent.trim() };
  });
  is(!!r, '#proof 章节在线上存在');
  if (r) {
    is(r.imgs.length === 4, '4 张截图');
    is(r.imgs.every(i => i.w > 0), '4 张图线上真实加载成功（' + r.imgs.map(i => i.w + 'x' + i.h).join(' ') + '）');
    is(r.navs.length === 2, '导航两项：' + r.navs.join(' / '));
    console.log('    标题：' + r.title);
  }
  const ov = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  is(ov.sw <= ov.cw + 2, '无横向溢出');
  is(errs.length === 0, '零 JS 错误' + (errs.length ? '：' + errs.slice(0, 2).join(' | ') : ''));
  await page.screenshot({ path: '/Volumes/StorageMacMini/liubinbin/Yuanjingtech/gamer/game/_evidence-muyu/sales-proof-live.png', fullPage: false });
  console.log('\n通过 ' + pass + ' · 失败 ' + fail);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
