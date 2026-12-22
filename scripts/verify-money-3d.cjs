const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('../apps/web/node_modules/sharp');
const output = path.resolve('.impeccable/review/photography-3d-2026-09-06');

async function captureSection(page, section, filename) {
  const viewport = page.viewportSize();
  const box = await section.boundingBox();
  await page.setViewportSize({ width: viewport.width, height: Math.max(viewport.height, Math.ceil(box.height) + 160) });
  await section.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await section.screenshot({ path: path.join(output, filename) });
  await page.setViewportSize(viewport);
}

async function pixelDifference(a, b) {
  const first = await sharp(a).resize(200, 100).removeAlpha().raw().toBuffer();
  const second = await sharp(b).resize(200, 100).removeAlpha().raw().toBuffer();
  let changed = 0;
  for (let i = 0; i < first.length; i += 3) if (Math.abs(first[i] - second[i]) + Math.abs(first[i + 1] - second[i + 1]) + Math.abs(first[i + 2] - second[i + 2]) > 25) changed++;
  return changed / (first.length / 3);
}

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const report = [];
  try {
    for (const [size, viewport] of Object.entries({ desktop: { width: 1440, height: 1000 }, mobile: { width: 390, height: 844 }, small: { width: 320, height: 740 } })) {
      const page = await browser.newPage({ viewport });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('http://localhost:3000', { timeout: 120000 });
      await page.locator('h1').waitFor();
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all(Array.from(document.images).filter(img => img.getBoundingClientRect().top < innerHeight).map(img => img.decode().catch(() => {}))); });
      await page.screenshot({ path: path.join(output, `home-${size}.png`), animations: 'disabled' });
      const section = page.locator('[data-money-sculpture]');
      await section.scrollIntoViewIfNeeded();
      await section.locator('[data-scene-status="ready"]').waitFor({ timeout: 60000 });
      const canvas = section.locator('canvas');
      await page.waitForTimeout(2200);
      await captureSection(page, section, `scene-${size}.png`);
      const before = await canvas.screenshot();
      const stats = await sharp(before).stats();
      assert(stats.channels.some(channel => channel.stdev > 15), `${size} canvas blank`);
      await section.getByRole('button', { name: 'Rotate view left', exact: true }).click();
      await page.waitForTimeout(700);
      const rotated = await canvas.screenshot();
      const rotationDifference = await pixelDifference(before, rotated);
      assert(rotationDifference > .015, `${size} camera did not move: ${rotationDifference}`);
      await section.getByRole('button', { name: 'Reset viewpoint' }).click();
      await section.getByRole('button', { name: 'Meet an expense', exact: true }).click();
      await page.waitForTimeout(200);
      const mid = await canvas.screenshot();
      await page.waitForTimeout(1700);
      const settled = await canvas.screenshot();
      const motionDifference = await pixelDifference(mid, settled);
      assert(motionDifference > .01, `${size} tiles did not animate: ${motionDifference}`);
      await section.getByLabel('Unexpected expense', { exact: false }).fill('40000');
      await section.getByText(/shortfall is still unpaid/).waitFor();
      assert.equal(await section.locator('dd').nth(1).innerText(), 'KES 30,000');
      await section.getByLabel('Buffer set aside', { exact: false }).fill('0');
      await page.waitForTimeout(1900);
      await captureSection(page, section, `shortfall-${size}.png`);
      await section.getByLabel('Buffer set aside', { exact: false }).fill('20000');
      await section.getByLabel('Unexpected expense', { exact: false }).fill('10000');
      await section.getByRole('button', { name: 'Play money sequence' }).click();
      await page.waitForTimeout(250);
      await section.getByRole('button', { name: 'Pause money sequence' }).click();
      const paused = await canvas.screenshot();
      await page.waitForTimeout(500);
      assert((await pixelDifference(paused, await canvas.screenshot())) < .001, 'Paused geometry keeps moving');
      await section.getByRole('button', { name: 'Rotate view left', exact: true }).click();
      await page.waitForTimeout(800);
      const pausedRotation = await canvas.screenshot();
      assert((await pixelDifference(paused, pausedRotation)) > .01, 'Rotation is blocked by sequence pause');
      await page.waitForTimeout(500);
      assert((await pixelDifference(pausedRotation, await canvas.screenshot())) < .001, 'Rotation resumed the allocation');
      await section.getByRole('button', { name: 'Reset viewpoint' }).click();
      await page.waitForTimeout(800);
      assert((await pixelDifference(paused, await canvas.screenshot())) < .005, 'Reset did not restore the paused allocation view');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.waitForFunction(() => document.querySelector('[aria-label="Play money sequence"]')?.disabled);
      assert(await section.getByRole('button', { name: 'Play money sequence' }).isDisabled());
      await section.getByRole('button', { name: 'Meet an expense', exact: true }).click();
      await page.waitForTimeout(100);
      const reduced = await canvas.screenshot();
      await page.waitForTimeout(400);
      assert((await pixelDifference(reduced, await canvas.screenshot())) < .001, 'Reduced motion scene moving');
      assert(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), `${size} horizontal overflow`);
      await captureSection(page, section, `complete-${size}.png`);
      assert.deepEqual(errors, []);
      report.push({ size, rotationDifference, motionDifference, paused: true, reducedMotion: true, overflow: false });
      await page.close();
    }
    const fallback = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await fallback.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
        if (/webgl/.test(kind)) return null;
        return original.call(this, kind, ...rest);
      };
    });
    await fallback.goto('http://localhost:3000');
    await fallback.locator('[data-money-sculpture]').scrollIntoViewIfNeeded();
    await fallback.locator('[data-scene-status="fallback"]').waitFor({ timeout: 60000 });
    await fallback.getByRole('button', { name: 'Meet an expense', exact: true }).click();
    await captureSection(fallback, fallback.locator('[data-money-sculpture]'), 'fallback-mobile.png');
    report.push({ webglFallback: true });
    await fs.writeFile(path.join(output, 'result.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
