import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(15000);
  const ready = () => page.waitForSelector('.daynav');
  await page.goto('http://127.0.0.1:8049/');
  await ready();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  assert.equal((await page.reload()).status(), 200);
  await ready();
  await page.click('.settings-btn');
  await page.getByText('Datenschutz').waitFor();
  assert.equal(await page.getByText(/offline verfügbar/).count(), 3);
  assert.equal(await page.locator('input[type=file]').count(), 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
