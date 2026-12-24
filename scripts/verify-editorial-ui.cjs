const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const output = path.resolve('.impeccable/review/expressive-2026-09-06');

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  const results = [];
  try {
    for (const [size, viewport] of Object.entries(process.env.ONLY_EXPO ? {} : { desktop: { width: 1440, height: 1000 }, mobile: { width: 390, height: 844 } })) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      page.setDefaultTimeout(30000);
      page.on('pageerror', (error) => errors.push(`${size}: ${error.message}`));
      const outline = await (await context.request.get('http://localhost:8000/api/learning/tracks/money-foundations/outline/')).json();
      const course = outline.courses[0];
      const lessons = [...course.lessons, ...course.modules.flatMap((module) => module.lessons)];
      const lesson = lessons.find((lesson) => /return.*fees/i.test(lesson.title)) || lessons[0];
      const capture = async (name) => {
        await page.evaluate(async () => { await document.fonts.ready; await Promise.all(Array.from(document.images).filter((image) => image.getBoundingClientRect().top < innerHeight && image.getBoundingClientRect().bottom > 0).map((image) => image.decode().catch(() => {}))); });
        await page.screenshot({ path: path.join(output, `${name}-${size}.png`), animations: 'disabled' });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2);
        assert(!overflow, `${name}-${size} page overflow`);
        const broken = await page.locator('img').evaluateAll((images) => images.filter((image) => image.getBoundingClientRect().top < innerHeight && image.getBoundingClientRect().bottom > 0 && (!image.complete || image.naturalWidth === 0)).map((image) => image.src));
        assert.deepEqual(broken, [], `${name}-${size} broken image`);
        results.push(`${name}-${size}`);
      };
      const routes = [['home', '/'], ['learn', '/learn'], ['tracks', '/learn/tracks'], ['track', '/learn/tracks/money-market-funds'], ['course', `/learn/courses/${course.slug}`], ['lesson', `/learn/lessons/${lesson.id}`], ['simulate', '/simulate#simulate'], ['markets', '/marketplace'], ['land', '/land']];
      for (const [name, route] of routes) {
        await page.goto('http://localhost:3000' + route, { timeout: 120000 });
        await page.locator('h1').first().waitFor();
        if (name === 'simulate') await page.locator('#calculator-choice').waitFor();
        if (name === 'markets') await page.locator('[data-session-ready="true"]').waitFor();
        await page.waitForTimeout(700);
        await page.evaluate(() => scrollTo(0, 0));
        await capture(name);
        if (name === 'home') {
          const heading = page.getByRole('heading', { name: 'Make room for understanding.' });
          await heading.evaluate((element) => element.scrollIntoView({ block: 'start' }));
          await page.evaluate(() => scrollBy(0, -110));
          await capture('home-art');
        }
        if (name === 'learn' || name === 'lesson') {
          const demo = page.getByRole('region', { name: 'What do you actually keep?' });
          await demo.scrollIntoViewIfNeeded();
          const range = demo.getByRole('slider');
          await range.fill('500');
          assert.equal(await range.inputValue(), '500');
          assert((await demo.locator('[class*="kept"]').getAttribute('style')).includes('scaleX(0.5)'));
          assert((await demo.innerText()).includes('KES 500'));
          await demo.getByRole('button', { name: 'Play explanation', exact: true }).click();
          await demo.getByRole('button', { name: 'Pause explanation', exact: true }).waitFor();
          await demo.getByRole('button', { name: 'Play explanation', exact: true }).waitFor();
          assert.equal(await demo.getByRole('button', { name: /^Step 3:/ }).getAttribute('aria-pressed'), 'true');
          await page.emulateMedia({ reducedMotion: 'reduce' });
          const transition = await demo.locator('[class*="kept"]').evaluate((element) => getComputedStyle(element).transitionDuration);
          assert.equal(transition, '0s');
          await capture(name + '-demo');
          await page.emulateMedia({ reducedMotion: 'no-preference' });
        }
        if (name === 'simulate') {
          await page.getByLabel(/^Saved already/).fill('60000');
          const chart = page.getByRole('figure', { name: 'Your target at the deadline' });
          await chart.scrollIntoViewIfNeeded();
          assert((await chart.innerText()).includes('KES 60,000'));
          await capture('simulate-chart');
          await page.getByLabel(/^Months to target/).fill('0');
          assert.equal(await chart.count(), 0);
          assert(await page.getByRole('button', { name: 'Keep in this session', exact: true }).isDisabled());
        }
      }
      await context.close();
    }
    for (const [theme, viewport] of [['light', { width: 390, height: 844 }], ['dark', { width: 768, height: 1024 }]]) {
      const context = await browser.newContext({ viewport, colorScheme: theme });
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push('expo: ' + error.message));
      await page.goto('http://localhost:8081', { timeout: 120000 });
      await page.getByRole('button', { name: 'Continue anonymously', exact: true }).click();
      await page.getByRole('img', { name: /A woman taking notes/ }).waitFor();
      await page.screenshot({ path: path.join(output, `expo-home-${theme}.png`) });
      await page.getByRole('img', { name: /A woman taking notes/ }).evaluate((element) => element.parentElement.scrollIntoView({ block: 'center' }));
      await page.screenshot({ path: path.join(output, `expo-home-art-${theme}.png`) });
      await page.getByText('Learn', { exact: true }).click();
      const increase = page.getByRole('button', { name: 'Increase annual costs', exact: true });
      await increase.scrollIntoViewIfNeeded();
      await increase.click();
      assert((await page.locator('body').innerText()).includes('Return after costs: KES 700'));
      await page.waitForTimeout(650);
      await page.screenshot({ path: path.join(output, `expo-learn-demo-${theme}.png`) });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false);
      results.push(`expo-home-${theme}`, `expo-home-art-${theme}`, `expo-learn-demo-${theme}`);
      await context.close();
    }
    await fs.writeFile(path.join(output, 'results.json'), JSON.stringify({ captures: results, errors }, null, 2));
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ captures: results, errors, output }, null, 2));
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
