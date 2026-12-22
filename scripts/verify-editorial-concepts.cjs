const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    await context.addInitScript(() => localStorage.setItem('pesaroute_theme', 'dark'));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const outline = await (await context.request.get('http://localhost:8000/api/learning/tracks/money-foundations/outline/')).json();
    const lessons = outline.courses.flatMap((course) => [...course.lessons, ...course.modules.flatMap((module) => module.lessons)]);
    for (const [kind, pattern, title, max, expected] of [
      ['access', /match the timeline/i, 'Will your money be ready?', '91', '0 days'],
      ['buffer', /build a buffer/i, 'Give your buffer a job.', '60000', 'KES 0']
    ]) {
      const lesson = lessons.find((lesson) => pattern.test(lesson.title));
      assert(lesson, kind + ' lesson found');
      await page.goto(`http://localhost:3000/learn/lessons/${lesson.id}`, { timeout: 120000 });
      const demo = page.getByRole('region', { name: title });
      await demo.waitFor();
      await demo.getByRole('slider').fill(max);
      assert((await demo.innerText()).includes(expected));
      if (kind === 'access') {
        const left = await demo.locator('[class*="needDate"]').evaluate((element) => element.offsetLeft);
        const maturity = await demo.locator('[class*="maturity"]').evaluate((element) => element.offsetLeft);
        assert.equal(left, maturity, 'Need and maturity markers align on day 91');
      }
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all(Array.from(document.images).map((image) => image.decode().catch(() => {}))); });
      await page.screenshot({ path: path.resolve(`.impeccable/review/expressive-2026-09-06/lesson-${kind}-dark.png`) });
    }
    assert.deepEqual(errors, []);
    console.log('Access and buffer boundaries, dark lesson rendering, reduced motion: passed.');
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
