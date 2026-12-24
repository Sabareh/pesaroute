const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

const base = process.env.WEB_BASE_URL || 'http://localhost:3000';
const key = 'pesaroute_simulator_workspace_v1';
const output = path.resolve('artifacts/hardening/2026-09-06-decision-fixes');

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', (error) => errors.push(error.message));
  const go = async (route) => {
    await page.goto(base + route, { timeout: 120000 });
    await page.locator('h1').first().waitFor();
    if (['/marketplace', '/simulate'].includes(route.split('#')[0])) await page.locator('[data-session-ready="true"]').waitFor();
  };
  const state = () => page.evaluate((storageKey) => JSON.parse(sessionStorage.getItem(storageKey) || '{}'), key);
  const shot = async (name) => { await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: path.join(output, name + '.png'), fullPage: true, animations: 'disabled' }); };
  const pollSlugs = async (expected) => {
    await page.waitForFunction(({ key, expected }) => JSON.stringify(JSON.parse(sessionStorage.getItem(key) || '{}').compareSlugs) === JSON.stringify(expected), { key, expected });
  };
  try {
    await go('/simulate#simulate');
    const panel = page.locator('#simulator-panel-simulate');
    await panel.waitFor({ state: 'visible' });
    const months = panel.getByLabel(/^Months to target/);
    await months.fill('0');
    await months.blur();
    assert.equal(await months.getAttribute('aria-invalid'), 'true');
    assert(await panel.getByText('Enter a value from 1 to 1,200.', { exact: true }).isVisible());
    assert(await panel.getByRole('button', { name: 'Keep in this session', exact: true }).isDisabled());
    assert.equal(await panel.getByText('KES 10,000', { exact: true }).count(), 0);
    await shot('calculator-invalid-desktop');
    for (const value of ['-1', '1.5', '', '1201']) {
      await months.fill(value);
      assert.equal(await months.getAttribute('aria-invalid'), 'true');
      assert(await panel.getByRole('button', { name: 'Keep in this session', exact: true }).isDisabled());
    }
    await months.fill('12');
    await panel.getByRole('button', { name: 'Keep in this session', exact: true }).click();
    await page.waitForFunction((key) => JSON.parse(sessionStorage.getItem(key) || '{}').scenarios?.length === 1, key);
    assert.equal((await state()).scenarios[0].resultValue, 'KES 10,000');
    for (const [calculator, label] of [['runway', 'Emergency savings'], ['inflation', 'Annual inflation assumption'], ['bond', 'Annual coupon']]) {
      await panel.locator('#calculator-choice').selectOption(calculator);
      const input = panel.getByLabel(new RegExp('^' + label));
      await input.fill('0');
      assert.equal(await input.getAttribute('aria-invalid'), 'false');
      const result = await panel.locator('[aria-live="polite"]').innerText();
      assert(!/NaN|Infinity/.test(result));
      assert(result.includes(calculator === 'inflation' ? 'KES 10,000' : calculator === 'bond' ? 'KES 0' : '0 months'));
    }
    await page.getByRole('tab', { name: 'Research', exact: true }).click();
    const research = page.locator('#simulator-panel-research');
    await research.getByRole('button', { name: 'Compare', exact: true }).filter({ visible: true }).first().click();
    await research.getByRole('button', { name: 'Compare', exact: true }).filter({ visible: true }).first().click();
    await page.waitForFunction((key) => JSON.parse(sessionStorage.getItem(key) || '{}').compareSlugs?.length === 2, key);
    const selected = (await state()).compareSlugs;
    console.log('Selected two products in simulator Research.');
    await go('/marketplace#compare');
    await page.locator('#markets-panel-compare').waitFor({ state: 'visible' });
    await pollSlugs(selected);
    await page.locator('#markets-panel-compare table tbody').first().waitFor();
    assert.equal((await state()).scenarios.length, 1);
    await shot('markets-compare-desktop');
    await page.getByRole('tab', { name: 'Verify', exact: true }).click();
    assert.equal(await page.getByText('Core fields present', { exact: true }).count(), 0);
    await page.getByText(/Your checks: not recorded here/).first().waitFor();
    await shot('markets-verify-desktop');
    await go('/marketplace#explore');
    await page.locator('#markets-panel-explore').getByRole('button', { name: 'Compare', exact: true }).filter({ visible: true }).first().click();
    await page.waitForFunction((key) => JSON.parse(sessionStorage.getItem(key) || '{}').compareSlugs?.length === 3, key);
    const three = (await state()).compareSlugs;
    await go('/simulate#compare');
    await pollSlugs(three);
    assert.equal((await state()).compareIds.length, 3);
    await page.locator('#simulator-panel-compare table').waitFor();
    await go('/marketplace/brief');
    await page.getByRole('heading', { name: 'Your working decision' }).waitFor();
    assert(await page.getByRole('heading', { name: 'Shortlist (3)' }).isVisible());
    assert(await page.getByRole('heading', { name: 'Kept calculations (1)' }).isVisible());
    await shot('decision-record-desktop');

    await go('/');
    assert.equal(await page.getByRole('link', { name: /Open my full learning route/ }).getAttribute('href'), '/learn/tracks/money-foundations');
    const links = await page.getByRole('link').evaluateAll((elements) => elements.filter((el) => el.textContent.includes('View track outline')).map((el) => el.getAttribute('href')));
    assert.equal(links.length, 8);
    const tracks = await (await context.request.get('http://localhost:8000/api/learning/tracks/')).json();
    for (const href of links) assert(tracks.results.some((track) => href === '/learn/tracks/' + track.slug), href);
    await go('/pricing');
    assert(await page.getByText('Paid learning is not on sale yet.', { exact: true }).isVisible());
    assert(!/STK prompt|Cancel anytime|shown at checkout/.test(await page.locator('body').innerText()));
    await shot('pricing-desktop');
    await go('/methodology');
    assert(await page.getByText(/Land exploration includes generated examples/).isVisible());

    // Stub only the claim endpoint: do not persist test pitch text in the user's database.
    let claims = 0;
    let mode = 'match';
    await page.route('**/api/risk/scam-check/', async (route) => {
      claims++;
      if (mode === 'error') return route.fulfill({ status: 503, body: '{}' });
      return route.fulfill({ json: { flags: mode === 'match' ? [{ phrase: 'guaranteed return', reason: 'Check this promise independently.' }] : [], questions_to_ask: ['Where are the official terms?'], disclaimer: 'Educational phrase check only.' } });
    });
    await go('/check');
    await page.getByLabel('Claim or message to check').fill('A guaranteed return is advertised.');
    assert.equal(claims, 0);
    assert(await page.getByRole('button', { name: 'Check for warning phrases' }).isDisabled());
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Check for warning phrases' }).click();
    await page.getByRole('heading', { name: '1 phrase to inspect' }).waitFor();
    mode = 'empty';
    await page.getByLabel('Claim or message to check').fill('An offer with no listed phrases.');
    assert.equal(await page.getByRole('heading', { name: '1 phrase to inspect' }).count(), 0);
    await page.getByRole('button', { name: 'Check for warning phrases' }).click();
    await page.getByRole('heading', { name: 'No listed warning phrases matched' }).waitFor();
    assert(await page.getByText(/This is not a safety verdict/).isVisible());
    mode = 'error';
    await page.getByRole('button', { name: 'Check for warning phrases' }).click();
    await page.getByRole('alert').filter({ hasText: /could not be completed/ }).waitFor();
    await shot('claim-check-error-desktop');

    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ['/marketplace', '/marketplace#compare', '/simulate#compare', '/check']) {
        await go(route);
        if (route.includes('#compare')) {
          const prefix = route.startsWith('/simulate') ? 'simulator' : 'markets';
          await page.locator('#' + prefix + '-panel-compare').waitFor({ state: 'visible' });
          if (width < 768) {
            const field = page.locator('#' + prefix + '-panel-compare [data-comparison-field="rate"]');
            await field.waitFor();
            assert.equal(await field.locator('dd').count(), 3);
          }
          const box = await page.locator('#' + prefix + '-tab-compare').boundingBox();
          assert(box.x >= 0 && box.x + box.width <= width + 1, 'Active comparison tab must fit');
        }
        if (route === '/marketplace') {
          const box = await page.getByRole('tablist', { name: 'Markets workspace' }).boundingBox();
          if (width < 768) assert(box.y + box.height < 844, 'Markets controls should be in the first viewport');
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), route + ': overflow at ' + width);
        if (width === 390) await shot(route.replace(/[^a-z]/g, '-') + '-mobile');
      }
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    await go('/simulate#review');
    await page.getByRole('button', { name: 'Clear session', exact: true }).click();
    await pollSlugs([]);
    await go('/marketplace#compare');
    await pollSlugs([]);
    assert.equal((await state()).scenarios.length, 0);
    assert.deepEqual(errors, []);
    await fs.writeFile(path.join(output, 'verification.json'), JSON.stringify({ passed: true, widths: [320, 390, 768, 1440], errors, checks: ['calculator validity and legitimate zeroes', 'shortlist both directions and clear', 'shared working record', 'track destinations', 'pricing boundaries', 'illustrative source labels', 'claim consent/results/network errors', 'mobile field matching, tabs, overflow'] }, null, 2));
    console.log('PASS: all five decision-flow findings, mobile viewports, and runtime checks.');
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
