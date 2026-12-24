const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const output = path.resolve('artifacts/hardening/2026-09-05-land-copy');
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  try {
    const page = await browser.newPage();
    page.on('pageerror', error => errors.push(error.message));
    // 720 CSS pixels checks the reflow width of a 1440px viewport at 200% browser zoom.
    for (const [width, zoom] of [[390, 1], [720, 2]]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const route of ['/land', '/land/compare', '/land/explore', '/land/checklist', '/land/before-you-pay']) {
        await page.goto(`http://localhost:3000${route}`);
        await page.locator('h1').waitFor();
        if (route.endsWith('/explore')) {
          await page.getByRole('combobox', { name: 'County', exact: true }).waitFor();
          await page.getByText('Loading county examples...', { exact: true }).waitFor({ state: 'hidden', timeout: 20000 });
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${route} overflow at ${width}, zoom ${zoom}`);
        if (route.endsWith('/compare')) {
          assert.match(await page.locator('main').innerText(), /total purchase price, not just your deposit/);
          assert.match(await page.locator('main').innerText(), /1 to 50 whole years/);
          assert.match(await page.locator('main').innerText(), /not current product offers or forecasts/);
        }
        if (route.endsWith('/checklist')) assert.match(await page.locator('main').innerText(), /does not record answers/);
        if (route.endsWith('/explore')) assert.match(await page.locator('main').innerText(), /Example data, not market prices/);
        if (route.endsWith('/compare') || route.endsWith('/explore')) await page.screenshot({ path: path.join(output, `${route.split('/').pop()}-${width}-zoom${zoom}.png`), fullPage: true });
      }
    }
    assert.deepEqual(errors, []);
    await fs.writeFile(path.join(output, 'verification.json'), JSON.stringify({ routes: 5, widths: [390, 720], note: '720 CSS pixels is the reflow width of a 1440px viewport at 200% browser zoom; browser zoom itself was not automated.', errors }, null, 2));
    console.log('PASS: five public pages at mobile and 720px reflow width, copy assertions, no document overflow or runtime errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
