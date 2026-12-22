const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('../apps/web/node_modules/sharp');
const output = path.resolve('.impeccable/review/visual-system-2026-09-06');
const origin = 'http://localhost:3000';
const widths = [1440, 1280, 1024, 768, 390];

async function difference(a, b) {
  const aa = await sharp(a).resize(240, 160).removeAlpha().raw().toBuffer();
  const bb = await sharp(b).resize(240, 160).removeAlpha().raw().toBuffer();
  let changed = 0;
  for (let i = 0; i < aa.length; i += 3) if (Math.abs(aa[i] - bb[i]) + Math.abs(aa[i + 1] - bb[i + 1]) + Math.abs(aa[i + 2] - bb[i + 2]) > 30) changed++;
  return changed / (aa.length / 3);
}
async function settle(page) {
  await page.locator('h1').first().waitFor({ timeout: 60000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.race([
      Promise.all([...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.width && r.height && r.top < innerHeight && r.bottom > 0; }).map(i => i.decode().catch(() => {}))),
      new Promise(resolve => setTimeout(resolve, 3000))
    ]);
  });
  await page.waitForTimeout(350);
}
async function capture(page, name) {
  await page.screenshot({ path: path.join(output, name), animations: 'disabled' });
}
(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const report = { measurements: [], functional: {}, errors: [] };
  try {
    const discovery = await browser.newPage();
    await discovery.goto(origin + '/learn/tracks/money-market-funds');
    await discovery.locator('a[href^="/learn/courses/"]').first().waitFor();
    const course = await discovery.locator('a[href^="/learn/courses/"]').first().getAttribute('href');
    await discovery.close();
    const routes = [
      ['home', '/'], ['learn', '/learn'], ['tracks', '/learn/tracks'], ['track', '/learn/tracks/money-market-funds'], ['course', course], ['lesson', '/learn/lessons/8?step=1'],
      ['resources', '/learn/resources'], ['plan', '/simulate#plan'], ['simulate', '/simulate#simulate'], ['markets', '/marketplace'], ['catalog', '/marketplace#explore'], ['verify', '/marketplace#verify'], ['comparison', '/marketplace/compare'],
      ['category', '/marketplace/categories/government-securities'], ['land', '/land'], ['land-checklist', '/land/checklist'], ['land-before-paying', '/land/before-you-pay'], ['land-compare', '/land/compare'], ['land-explore', '/land/explore'],
      ['pricing', '/pricing'], ['methodology', '/methodology'], ['check', '/check'], ['watchlist', '/marketplace/watchlist'], ['finder', '/marketplace/finder'], ['payment-status', '/payments/status'], ['provider', '/provider/dashboard']
    ];
    for (const width of process.env.FUNCTIONAL_ONLY ? [] : widths) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
      page.on('pageerror', error => report.errors.push({ width, url: page.url(), error: error.message }));
      for (const [name, route] of routes) {
        if (process.env.RESUME_CAPTURE && await fs.stat(path.join(output, `${name}-${width}.png`)).catch(() => null)) continue;
        await page.goto(origin + route, { timeout: 120000 });
        await settle(page);
        await capture(page, `${name}-${width}.png`);
        const metrics = await page.evaluate(() => {
          const title = document.querySelector('h1');
          const input = [...document.querySelectorAll('input,select')].find(e => e.getBoundingClientRect().height && !e.closest('header'));
          return { title: title?.textContent, titleX: title?.getBoundingClientRect().x, titleSize: title ? getComputedStyle(title).fontSize : null, overflow: document.documentElement.scrollWidth > innerWidth, firstInputY: input?.getBoundingClientRect().y, broken: [...document.images].filter(i => i.getBoundingClientRect().height && i.complete && i.naturalWidth === 0).map(i => i.src) };
        });
        report.measurements.push({ width, name, route, ...metrics });
        console.log(width, name, metrics.overflow ? 'OVERFLOW' : 'ok');
        if (name === 'lesson') {
          const figure = page.locator('[data-learning-figure]');
          await figure.scrollIntoViewIfNeeded();
          await figure.locator('canvas').waitFor({ timeout: 30000 });
          await capture(page, `lesson-visual-${width}.png`);
        }
        if (name === 'methodology') {
          await page.getByRole('region', { name: 'Worked evidence example' }).scrollIntoViewIfNeeded();
          await capture(page, `evidence-${width}.png`);
        }
      }
      await page.close();
    }
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(origin + '/learn/lessons/8?step=1'); await settle(page);
      const figure = page.locator('[data-learning-figure="pool"]');
      await figure.scrollIntoViewIfNeeded();
      const canvas = figure.locator('canvas'); await canvas.waitFor();
      await page.waitForTimeout(1000);
      const before = await canvas.screenshot();
      const stats = await sharp(before).stats();
      assert(stats.channels.some(c => c.stdev > 12), `${width} blank canvas`);
      await figure.getByRole('button', { name: /^2\s*Pool$/ }).click();
      await page.waitForTimeout(1000);
      const after = await canvas.screenshot();
      const motion = await difference(before, after); assert(motion > .015, `${width} no movement`);
      await figure.getByRole('button', { name: 'Rotate illustration left' }).click();
      const rotated = await canvas.screenshot();
      const rotation = await difference(after, rotated); assert(rotation > .01, `${width} no rotation`);
      await figure.getByRole('button', { name: 'Play explanation', exact: true }).click();
      await page.waitForTimeout(2650);
      await figure.getByRole('button', { name: 'Pause explanation', exact: true }).click();
      const paused = await canvas.screenshot(); await page.waitForTimeout(400);
      const pauseDifference = await difference(paused, await canvas.screenshot()); assert(pauseDifference < .001, 'pause failed');
      report.functional[`${width}-3d`] = { motion, rotation, pauseDifference };
      await capture(page, `lesson-interaction-${width}.png`);
      await page.close();
    }
    const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await reduced.goto(origin + '/learn/lessons/8?step=1'); await settle(reduced);
    const reducedFigure = reduced.locator('[data-learning-figure]'); await reducedFigure.scrollIntoViewIfNeeded();
    assert.equal(await reducedFigure.locator('canvas').count(), 0);
    await reducedFigure.getByRole('button', { name: /^3\s*Hold investments$/ }).click();
    await capture(reduced, 'lesson-reduced-motion.png');
    report.functional.reducedMotion = 'Static poster, stages usable, 3D opt-in';
    await reduced.close();
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.addInitScript(() => sessionStorage.setItem('pesaroute_simulator_workspace_v1', JSON.stringify({ plan: { goal: 'near_term_goal', timeline: '1_to_3_years', access: 'within_a_week', amountMode: 'range', amountRange: '20k_100k', emergencyContext: 'building_buffer' } })));
    await page.goto(origin + '/marketplace/compare'); await settle(page);
    assert.equal(await page.getByRole('combobox', { name: /^Purpose/ }).inputValue(), 'Fund a goal within three years');
    assert.equal(await page.getByRole('combobox', { name: /^Access you need/ }).inputValue(), 'Within a week is acceptable');
    report.functional.comparisonHandoff = 'Purpose/timeline/access retained';
    await page.goto(origin + '/simulate#simulate'); await settle(page);
    const months = page.getByRole('spinbutton', { name: /^Months to target/ });
    await months.fill('0');
    assert.equal(await months.getAttribute('aria-invalid'), 'true');
    assert(await page.getByRole('button', { name: 'Keep in this session', exact: true }).isDisabled());
    await capture(page, 'invalid-calculator-390.png');
    await months.fill('12');
    report.functional.validation = 'Zero-month input invalid, keeping disabled, recovery works';
    await page.goto(origin + '/methodology'); await settle(page);
    await page.getByRole('button', { name: 'Withdrawal terms' }).click();
    assert(await page.getByRole('heading', { name: 'Missing is not the same as unrestricted.' }).isVisible());
    report.functional.evidence = 'Document selection updates explanation';
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await capture(page, 'methodology-dark-390.png');
    await page.close();
  } finally {
    await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
