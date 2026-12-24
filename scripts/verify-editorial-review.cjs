const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const output = path.resolve('.impeccable/review/expressive-2026-09-06');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const [size, viewport] of [['desktop', { width: 1440, height: 1000 }], ['mobile', { width: 390, height: 844 }]]) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const shot = async (name, locator) => {
        await locator.evaluate((element) => element.scrollIntoView({ block: 'start' }));
        await page.evaluate(() => scrollBy(0, -124));
        await page.evaluate(async () => { await document.fonts.ready; await Promise.all(Array.from(document.images).map((image) => image.decode().catch(() => {}))); });
        await page.screenshot({ path: path.join(output, `${name}-${size}.png`) });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false);
      };
      await page.goto('http://localhost:3000', { timeout: 120000 });
      const demo = page.getByRole('region', { name: 'What do you actually keep?' });
      await demo.getByRole('button', { name: /^Step 2:/ }).click();
      assert.equal(await demo.locator('dd').nth(1).innerText(), 'KES 0');
      await demo.getByRole('button', { name: 'Play explanation', exact: true }).click();
      await demo.getByRole('button', { name: 'Pause explanation', exact: true }).click();
      assert.equal(await demo.getByRole('button', { name: /^Step 2:/ }).getAttribute('aria-pressed'), 'true');
      await shot('home-demo-paused', demo);
      await demo.getByRole('button', { name: 'Show complete explanation', exact: true }).click();
      assert.equal(await demo.locator('dd').nth(1).innerText(), 'KES 250');
      assert((await demo.innerText()).includes('10% gross annual return assumption'));
      await demo.getByRole('slider').focus();
      await shot('home-demo-complete', demo);
      await page.goto('http://localhost:3000/marketplace', { timeout: 120000 });
      await page.locator('[data-session-ready="true"]').waitFor();
      await shot('markets-art', page.locator('#learning-order-title'));
      if (size === 'mobile') {
        const outline = await (await context.request.get('http://localhost:8000/api/learning/tracks/money-foundations/outline/')).json();
        const lessons = outline.courses.flatMap((course) => [...course.lessons, ...course.modules.flatMap((module) => module.lessons)]);
        for (const [kind, pattern, title, values] of [
          ['access', /match the timeline/i, 'Will your money be ready?', [0, 91, 120]],
          ['buffer', /build a buffer/i, 'Give your buffer a job.', [0, 60000]]
        ]) {
          await page.goto('http://localhost:3000/learn/lessons/' + lessons.find((lesson) => pattern.test(lesson.title)).id, { timeout: 120000 });
          const diagram = page.getByRole('region', { name: title });
          for (const value of values) {
            await diagram.getByRole('slider').fill(String(value));
            await diagram.getByRole('slider').focus();
            await shot(`lesson-${kind}-${value}`, diagram);
          }
        }
      }
      await context.close();
    }
    console.log('Review fixes: staged costs, pause/resume, persistent assumptions; requested home/Markets/mobile endpoint captures passed.');
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
