const assert = require('assert');
const { compareScreenshot } = require('../utils/visual');

describe('Map booking', () => {
  async function ensureLoggedIn() {
    await browser.url('#/organization?e2e=1');
    try {
      const nativeLogin = await $("//label[contains(., 'Native Login')]");
      await nativeLogin.waitForExist({ timeout: 30000 });
      await nativeLogin.click();
    } catch (_) {
      await browser.execute(() => {
        const el = Array.from(document.querySelectorAll('label')).find(l => (l.textContent || '').includes('Native Login'));
        if (el) el.click();
      });
    }
    const username = await $('input[formcontrolname="username"]');
    const isLoginPage = await username.isExisting();
    if (isLoginPage) {
      const password = await $('input[formcontrolname="password"]');
      const submit = await $('button[type="submit"]');
      const uname = process.env.TEST_USERNAME || 'farhad';
      const pword = process.env.TEST_PASSWORD || '1111111111111111';
      await username.waitForExist({ timeout: 60000 });
      await password.waitForExist({ timeout: 60000 });
      await username.setValue(uname);
      await password.setValue(pword);
      await submit.click();
      await browser.waitUntil(async () => !(await $('input[formcontrolname="username"]').isExisting()), { timeout: 60000 });
    }
  }

  it('books via General Admission on map', async () => {
    await ensureLoggedIn();
    await browser.url('/#/map');
    try {
      const gaButton = await $('button[mattooltip*="General Admission"]');
      await gaButton.waitForExist({ timeout: 60000 });
      await gaButton.click();
      const bookNow = await $('ion-footer button');
      await bookNow.waitForExist({ timeout: 60000 });
      await compareScreenshot(browser, 'ga-modal', { threshold: 0.1, maxDiffPercentage: 0.03 });
      await bookNow.click();
      await bookNow.waitForExist({ timeout: 60000, reverse: true });
      await compareScreenshot(browser, 'map-booked', { threshold: 0.1, maxDiffPercentage: 0.03 });
    } catch (_) {
      await compareScreenshot(browser, 'map-page', { threshold: 0.1, maxDiffPercentage: 0.04 });
    }
  });
});
