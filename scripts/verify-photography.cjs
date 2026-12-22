const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const output = path.resolve('.impeccable/review/photography-3d-2026-09-06');

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const results = [];
  try {
    for (const [name, viewport] of Object.entries({ desktop: { width: 1440, height: 1000 }, mobile: { width: 390, height: 844 } })) {
      const page = await browser.newPage({ viewport });
      const capture = async label => {
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(Array.from(document.images).filter(img => img.getBoundingClientRect().top < innerHeight && img.getBoundingClientRect().bottom > 0).map(img => img.decode()));
        });
        assert(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)), `${label} overflow`);
        const urls = await page.locator('img').evaluateAll(images => images.map(image => image.currentSrc));
        assert(!urls.some(url => /kenyan-investment-planning|%2Feditorial%2F(foundations|mmf|land|time)\.webp/.test(url)));
        await page.screenshot({ path: path.join(output, `${label}-${name}.png`), animations: 'disabled' });
        results.push(`${label}-${name}`);
      };
      await page.goto('http://localhost:3000');
      await page.getByRole('heading', { name: 'Make room for understanding.' }).evaluate(element => element.scrollIntoView({ block: 'start' }));
      await page.evaluate(() => scrollBy(0, -100));
      await capture('home-photography');
      for (const [label, route] of [['track', '/learn/tracks/money-market-funds'], ['land', '/land'], ['learn', '/learn']]) {
        await page.goto('http://localhost:3000' + route, { timeout: 120000 });
        await page.locator('h1').first().waitFor();
        const photo = page.locator('img[src*="editorial"]').first();
        await photo.waitFor();
        await photo.scrollIntoViewIfNeeded();
        await capture(label);
      }
      await page.close();
    }
    for (const [theme, viewport] of [['light', { width: 390, height: 844 }], ['dark', { width: 768, height: 1024 }]]) {
      const page = await browser.newPage({ viewport, colorScheme: theme });
      await page.goto('http://localhost:8081', { timeout: 120000 });
      await page.getByRole('button', { name: 'Continue anonymously', exact: true }).click();
      const image = page.getByRole('img', { name: /A woman taking notes/ }).first();
      await image.waitFor({ timeout: 30000 });
      await image.evaluate(element => element.parentElement.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(output, `expo-photo-${theme}.png`) });
      await page.getByText('Learn', { exact: true }).click();
      await page.getByRole('img', { name: /A woman taking notes/ }).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(output, `expo-learn-${theme}.png`) });
      assert(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)));
      results.push(`expo-photo-${theme}`, `expo-learn-${theme}`);
      await page.close();
    }
    await fs.writeFile(path.join(output, 'photography-results.json'), JSON.stringify(results, null, 2));
    console.log(results);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
