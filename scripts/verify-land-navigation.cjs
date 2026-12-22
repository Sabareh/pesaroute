const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const base = process.env.LAND_TEST_URL || 'http://localhost:3000';
  const output = path.resolve('artifacts/hardening/2026-09-05-land-navigation');
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const failures = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.on('pageerror', e => failures.push(e.message));
    const response = await page.request.get(`${base}/land-decision-safety`, { maxRedirects: 0 });
    assert.equal(response.status(), 308);
    assert.equal(response.headers().location, '/land');
    for (const [route, active] of [['/land', 'Overview'], ['/land/explore', 'Explore'], ['/land/compare', 'Compare'], ['/land/checklist', 'Due Diligence'], ['/land/before-you-pay', 'Due Diligence'], ['/land/opportunities/1', 'Due Diligence']]) {
      await page.goto(base + route);
      const nav = page.getByRole('navigation', { name: 'Land navigation', exact: true });
      await nav.waitFor();
      assert.equal(await nav.getByRole('link').count(), 4);
      assert.equal(await nav.locator('[aria-current=page]').innerText(), active);
      assert.equal(await page.getByRole('navigation', { name: 'Primary navigation', exact: true }).getByRole('link', { name: 'Land', exact: true }).getAttribute('href'), '/land');
      if (route !== '/land') assert.equal(await page.getByRole('link', { name: 'Land overview', exact: true }).getAttribute('href'), '/land');
      assert.equal(await page.locator('main').count(), 1);
    }
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.goto(base + '/land');
      await page.getByRole('heading', { name: 'Land', exact: true }).waitFor();
      await page.locator('figure img').evaluate(img => img.decode());
      assert.equal(await page.locator('figure img').evaluate(img => img.naturalWidth > 0), true);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.equal(await page.getByRole('link', { name: 'Open the checklist', exact: true }).getAttribute('href'), '/land/checklist');
      assert.equal(await page.getByRole('link', { name: 'Explore county examples', exact: true }).getAttribute('href'), '/land/explore');
      assert.equal(await page.getByRole('link', { name: 'Compare land scenarios', exact: true }).getAttribute('href'), '/land/compare');
      await page.screenshot({ path: path.join(output, `land-${viewport.width}.png`), fullPage: true });
      await page.getByRole('navigation', { name: 'Land navigation', exact: true }).getByRole('link', { name: 'Due Diligence' }).click();
      await page.getByRole('navigation', { name: 'Due diligence navigation' }).getByRole('link', { name: 'Before paying a deposit' }).click();
      await page.getByRole('heading', { name: 'Before paying a land deposit in Kenya' }).waitFor();
      await page.getByRole('link', { name: 'Land overview', exact: true }).click();
      await page.getByRole('heading', { name: 'Land', exact: true }).waitFor();
    }
    assert.deepEqual(failures, []);
    await fs.writeFile(path.join(output, 'verification.json'), JSON.stringify({ routes: 6, viewports: [1440, 390], redirect: 308, failures }, null, 2));
    console.log('PASS: canonical redirect, six deep links, shared navigation, active states, hub actions, image loading, desktop/mobile layout and round-trip navigation.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
