const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const output = path.resolve(process.env.LAND_CAPTURE_DIR || 'artifacts/hardening/2026-09-05-land-adapt');
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  const sizes = [[320, 740], [390, 844], [768, 1024], [844, 390], [1440, 1000]];
  try {
    for (const [width, height] of sizes) {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024 });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      for (const route of ['/land', '/land/checklist', '/land/before-you-pay', '/land/compare', '/land/explore']) {
        await page.goto(`http://localhost:3000${route}`);
        await page.locator('h1').waitFor();
        if (route.endsWith('/explore')) {
          await page.getByText('Loading county examples...', { exact: true }).waitFor({ state: 'hidden', timeout: 20000 });
          const selector = page.getByRole('combobox', { name: 'County', exact: true });
          assert((await selector.boundingBox()).height >= 44);
          const map = page.locator('#land-county-map');
          if (width < 1024) {
            assert.equal(await map.isVisible(), false);
            await page.getByRole('button', { name: 'Show county map' }).tap();
            assert.equal(await map.isVisible(), true);
            await page.getByRole('button', { name: 'Appreciation', exact: true }).tap();
            assert.equal(await page.getByRole('button', { name: 'Appreciation', exact: true }).getAttribute('aria-pressed'), 'true');
            if (width === 390) {
              await page.evaluate(() => scrollTo(0, 0));
              await page.screenshot({ path: path.join(output, 'explore-map-open-390.png'), fullPage: true, animations: 'disabled' });
            }
            await page.getByRole('button', { name: 'Hide county map' }).tap();
            assert.equal(await map.isVisible(), false);
          } else {
            const mapBox = await map.boundingBox();
            const headingBox = await page.getByRole('heading', { name: / County$/ }).boundingBox();
            assert(mapBox.x + mapBox.width <= headingBox.x, 'Desktop details must not cover map');
          }
          await selector.selectOption('Nairobi');
          await page.getByRole('heading', { name: 'Nairobi County' }).waitFor();
        }
        if (route.endsWith('/compare')) {
          for (const input of await page.locator('main input').all()) {
            assert((await input.boundingBox()).height >= 44, 'Comparison inputs must be touch-sized');
            assert(await input.evaluate(element => parseFloat(getComputedStyle(element).fontSize) >= 16), 'Comparison inputs must avoid small text on phones');
          }
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${route}: overflow at ${width}x${height}`);
        for (const link of await page.getByRole('navigation', { name: 'Land navigation', exact: true }).getByRole('link').all()) {
          const box = await link.boundingBox();
          assert(box.width >= 44 && box.height >= 44, 'Land links must be touch-sized');
        }
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: path.join(output, `${route.split('/').pop()}-${width}x${height}.png`), fullPage: true, animations: 'disabled' });
        if (process.env.LAND_CHECK_THEMES && [390, 1440].includes(width)) {
          await page.evaluate(() => document.documentElement.classList.add('dark'));
          await page.screenshot({ path: path.join(output, `${route.split('/').pop()}-${width}-dark.png`), fullPage: false, animations: 'disabled' });
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          await page.evaluate(() => document.documentElement.classList.remove('dark'));
        }
      }
      await context.close();
    }
    assert.deepEqual(errors, []);
    await fs.writeFile(path.join(output, 'verification.json'), JSON.stringify({ sizes, routes: 5, errors, note: 'Edge responsive viewports and emulated touch; not physical device testing.' }, null, 2));
    console.log('PASS: 25 route/viewport combinations, touch map controls, county selection, touch-sized Land navigation, desktop map separation, no overflow or runtime errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
