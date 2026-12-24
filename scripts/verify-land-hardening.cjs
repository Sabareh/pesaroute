// Run with Playwright available through NODE_PATH. Private API calls are mocked.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

const base = process.env.LAND_TEST_URL || 'http://localhost:3000';
const output = path.resolve('artifacts/hardening/2026-09-05-land');
const checks = [];
const comparison = {
  land_scenario: { estimated_value: '2007338.37', estimated_value_after_costs: '2007338.37', assumed_appreciation_rate: 6, note: 'Illustrative assumption.' },
  alternatives: [{ label: 'MMF example', estimated_value: '2415765', assumed_rate: 10, liquidity: 'high', risk: 'medium' }],
  warning: 'Educational comparison only.', liquidity_comparison: 'Check access terms.', risk_comparison: 'Check provider risks.', disclaimer: 'Not a forecast.'
};
const county = (name, price) => ({ name, code: name, region: 'Kenya', tier: 'Hotspot', avg_price_per_acre: price, appreciation_pct: '12', rental_yield_pct: '6', subcounties: [], listings: [{ id: 1, name: 'Example property', kind: 'Plot', place: name, price_kes: '6800000', tag1: 'Title ready', tag2: '', advertiser: 'Example seller', listing_url: '' }] });

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  const runtimeErrors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    page.on('pageerror', e => runtimeErrors.push(e.message));
    let calls = 0, mode = 'ok';
    await page.route('**/api/land/compare/', async route => {
      calls++;
      await new Promise(resolve => setTimeout(resolve, 100));
      await route.fulfill({ status: mode === 'error' ? 503 : 200, json: mode === 'malformed' ? { alternatives: null } : comparison });
    });
    await page.goto(`${base}/land/compare?price=6800000&context=Example%20whole-property%20price`);
    await page.locator('#land-price').waitFor();
    assert.equal(await page.locator('#land-price').inputValue(), '6800000');
    for (const [id, value] of [['price', '0'], ['years', '51'], ['years', '1.5'], ['cost', '-1']]) {
      await page.locator('#land-price').fill('1500000');
      await page.locator('#land-years').fill('5');
      await page.locator('#land-cost').fill('');
      await page.locator(`#land-${id}`).fill(value);
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      assert.equal(await page.locator(`#land-${id}`).getAttribute('aria-invalid'), 'true');
    }
    assert.equal(calls, 0);
    checks.push('Invalid amounts, fractional years and out-of-range years do not submit; selected example price is preserved.');
    await page.locator('#land-cost').fill('');
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    await page.getByRole('heading', { name: 'Comparison results', exact: true }).waitFor();
    assert.match(await page.getByRole('region', { name: 'Comparison results' }).innerText(), /KES 2,007,338.37/);
    await page.locator('#land-years').fill('10');
    const previous = page.getByRole('region', { name: 'Previous comparison' });
    assert.match(await previous.innerText(), /Estimated value after 5 years/);
    assert.doesNotMatch(await previous.innerText(), /after 10 years/);
    checks.push('Editing years marks output stale and retains the submitted five-year label.');
    await page.screenshot({ path: path.join(output, 'comparison-desktop.png'), fullPage: true });
    mode = 'error';
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    await page.getByRole('alert').waitFor();
    assert.equal(await page.getByRole('region', { name: 'Previous comparison' }).count(), 0);
    assert.equal(await page.locator('#land-years').inputValue(), '10');
    mode = 'malformed';
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    await page.getByText(/returned incomplete results/).waitFor();
    checks.push('API failure and malformed results show recoverable errors without stale output or lost inputs.');
    mode = 'ok';
    const beforeDouble = calls;
    await page.locator('button[type=submit]').evaluate(button => { button.click(); button.click(); });
    await page.getByRole('heading', { name: 'Comparison results', exact: true }).waitFor();
    assert.equal(calls, beforeDouble + 1);
    checks.push('Repeated synchronous submissions result in one comparison request.');
    await page.setViewportSize({ width: 390, height: 844 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: path.join(output, 'comparison-mobile.png'), fullPage: true });

    let dataMode = 'error', mapFails = true, subcountyCalls = 0;
    await page.route('**/api/land/county-market/', route => route.fulfill({ status: dataMode === 'error' ? 503 : 200, json: dataMode === 'empty' ? [] : [county('Kiambu', '18'), county('Nairobi', '30')] }));
    await page.route('**/geo/kenya-counties.geojson', route => mapFails ? route.abort() : route.continue());
    await page.route('**/geo/kenya-subcounties.geojson', route => { subcountyCalls++; return route.continue(); });
    await page.goto(`${base}/land/explore`);
    await page.getByRole('button', { name: 'Retry county data' }).waitFor();
    assert.doesNotMatch(await page.locator('main').innerText(), /KES 0k|11.8%|16.0%/);
    dataMode = 'ok'; mapFails = false;
    await page.getByRole('button', { name: 'Retry county data' }).click();
    await page.locator('p').filter({ hasText: /^KES 18M$/ }).waitFor();
    assert.equal(subcountyCalls, 0);
    const countySelect = page.getByRole('combobox', { name: 'County', exact: true });
    await countySelect.focus();
    await countySelect.press('n');
    await countySelect.press('Enter');
    await page.getByRole('heading', { name: 'Nairobi County' }).waitFor();
    const boundaryRequest = page.waitForRequest('**/geo/kenya-subcounties.geojson');
    await page.getByRole('checkbox', { name: 'Show subcounty boundaries' }).check();
    await boundaryRequest;
    assert.equal(subcountyCalls, 1);
    checks.push('Missing map/data recover through retry; native county selection works by keyboard; subcounty geometry loads only on request.');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(output, 'explorer-mobile.png'), fullPage: true });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole('button', { name: /Property examples/ }).click();
    assert.equal(await page.getByText('Title ready', { exact: true }).count(), 0);
    assert.equal(await page.getByRole('link', { name: 'View listing', exact: true }).count(), 0);
    await page.locator('a[href^="/land/compare?price="]').click();
    await page.locator('#land-price').waitFor();
    assert.equal(await page.locator('#land-price').inputValue(), '6800000');
    checks.push('Example listings omit unsupported title claims and unavailable actions; comparison carries the example amount.');
    dataMode = 'empty';
    await page.goto(`${base}/land/explore`);
    await page.getByText(/No example data is available/).waitFor();
    assert.doesNotMatch(await page.locator('main').innerText(), /KES 0k/);
    dataMode = 'ok';
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.reload();
    await page.locator('p').filter({ hasText: /^KES 18M$/ }).waitFor();
    await page.screenshot({ path: path.join(output, 'explorer-desktop.png'), fullPage: true });
    checks.push('Empty county datasets show unavailable content rather than numeric zeros.');

    const privateContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await privateContext.addInitScript(() => { localStorage.setItem('pesaroute_token', 'synthetic-test-only'); });
    const privatePage = await privateContext.newPage();
    privatePage.on('pageerror', e => runtimeErrors.push(e.message));
    let item = { id: 91, item_key: 'title', title: 'Confirm title ownership', description: '', status: 'verified_by_user', importance: 'critical', professional_type_needed: 'lawyer', source_note: 'Test fixture, not legal guidance.' };
    let savedNote = null, writes = 0;
    await privatePage.route('**/api/**', async route => {
      const url = route.request().url();
      if (url.endsWith('/opportunities/8675309/')) return route.fulfill({ json: { id: 8675309, title: 'Synthetic opportunity', location_text: 'Test county', decision_stage: 'researching', privacy_mode: 'private', risk_level: 'low', due_diligence_items: [item] } });
      if (url.endsWith('/risk-score/')) return route.fulfill({ json: { risk_level: 'low', summary: 'Synthetic risk assessment', risk_flags: [] } });
      if (url.includes('/checklist-items/')) { item = { ...item, status: route.request().postDataJSON().status }; return route.fulfill({ json: item }); }
      if (url.endsWith('/save-to-journal/')) { writes++; savedNote = route.request().postDataJSON().note; return route.fulfill({ json: { journal_entry_id: 123 } }); }
      return route.fulfill({ json: {} });
    });
    await privatePage.goto(`${base}/land/opportunities/8675309`);
    await privatePage.getByRole('button', { name: 'Check risk', exact: true }).click();
    await privatePage.getByText('Synthetic risk assessment').waitFor();
    await privatePage.getByRole('combobox', { name: 'Status: Confirm title ownership' }).selectOption('failed');
    await privatePage.getByText(/Checklist updated/).waitFor();
    assert.equal(await privatePage.getByText('Synthetic risk assessment').count(), 0);
    await privatePage.getByText('Assessment required', { exact: true }).waitFor();
    const note = 'My own decision: verify the evidence first. Kiambu / Nairobi.';
    await privatePage.getByRole('textbox', { name: 'Your private decision note' }).fill(note);
    await privatePage.getByRole('button', { name: 'Save note to journal' }).click();
    await privatePage.getByText('Saved to your private journal.', { exact: true }).waitFor();
    assert.equal(savedNote, note);
    assert.equal(writes, 1);
    assert(await privatePage.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await privatePage.evaluate(() => window.scrollTo(0, 0));
    await privatePage.screenshot({ path: path.join(output, 'opportunity-mobile.png'), fullPage: true });
    checks.push('Mocked private workflow uses explicit status, clears stale risk, and saves the actual private note.');
    const invalidRoute = await page.goto(`${base}/land/opportunities/not-an-id`);
    assert.equal(invalidRoute.status(), 404);
    checks.push('Invalid opportunity identifiers return 404.');
    assert.deepEqual(runtimeErrors, []);
    await fs.writeFile(path.join(output, 'verification.json'), JSON.stringify({ checks, runtimeErrors }, null, 2));
    console.log(JSON.stringify({ passed: checks.length, checks, output }, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
