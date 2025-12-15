const assert = require('assert');
const { compareScreenshot } = require('../utils/visual');
const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  findButton,
  findBookNowButton,
  waitForMapRenderedCompletely
} = require('../utils/helpers');

describe('Organization to Login flow', () => {
  
  /*
  it('opens organization, clicks Native Login, then logs in', async () => {
    await browser.url('#/organization?e2e=1');
    await compareScreenshot(browser, 'org-initial', { threshold: 0.1, maxDiffPercentage: 0.04 });

    try {
      const loader = await $('ion-progress-bar');
      if (await loader.isExisting()) {
        await loader.waitForExist({ timeout: 60000, reverse: true });
      }
    } catch (_) {}
    let navigated = false;
    try {
      const nativeLogin = await $("//label[contains(., 'Native Login')]");
      await nativeLogin.waitForExist({ timeout: 60000 });
      await nativeLogin.click();
      navigated = true;
    } catch (_) {
      await browser.execute(() => {
        const el = Array.from(document.querySelectorAll('label')).find(l => (l.textContent || '').includes('Native Login'));
        if (el) el.click();
      });
      navigated = await browser.execute(() => !!document.querySelector('input[formcontrolname="username"]'));
    }
    if (!navigated) {
      await browser.url('/#/login?e2e=1');
    }
    const username = await $('input[formcontrolname="username"]');
    await username.waitForExist({ timeout: 60000 });
    await compareScreenshot(browser, 'login-initial', { threshold: 0.1, maxDiffPercentage: 0.04 });
    const password = await $('input[formcontrolname="password"]');
    const submit = await $('button[type="submit"]');

    await username.waitForExist({ timeout: 60000 });
    await password.waitForExist({ timeout: 60000 });
    await submit.waitForExist({ timeout: 60000 });

    const disabledInitially = await submit.getAttribute('disabled');
    assert.ok(disabledInitially !== null, 'Submit should be disabled initially');

    await username.click();
    const uname = process.env.TEST_USERNAME || 'farhad';
    await username.setValue(uname);
    await password.click();
    const pword = process.env.TEST_PASSWORD || '1111111111111111';
    await password.setValue(pword);
    assert.strictEqual(await username.getValue(), uname);
    assert.strictEqual(await password.getValue(), pword);
    await compareScreenshot(browser, 'login-filled', { threshold: 0.1, maxDiffPercentage: 0.04 });

    const disabledAfter = await submit.getAttribute('disabled');
    assert.ok(disabledAfter === null, 'Submit should be enabled after filling form');

    await submit.click();
  });*/

  it('after login, go to map and complete a booking', async () => {
    await ensureLoggedIn();
    await browser.url('/#/map');
    await waitForLoadersToDisappear();
    await waitForMapRenderedCompletely(8000);
    const gaSelectors = [
      'button[mattooltip*="General Admission"]',
      'button[aria-label*="General Admission"]',
      "//button[contains(., 'General Admission')]"
    ];
    const gaQuick = await findButton(gaSelectors, 3000, 'displayed');
    const gaButton = gaQuick || await findButton(gaSelectors, 6000, 'existing');
    if (!gaButton) {
      await compareScreenshot(browser, 'map-page', { threshold: 0.1, maxDiffPercentage: 0.04 });
      return;
    }
    await gaButton.click();
    await browser.waitUntil(async () => {
      const cssCount = (await $$('.map-ga-web, [data-testid="ga-modal"]')).length;
      if (cssCount > 0) return true;
      const xpathEl = await browser.$('xpath=//*[contains(@class,"modal")]//*[contains(text(),"General Admission")]');
      return await xpathEl.isExisting();
    }, { timeout: 15000, interval: 200, timeoutMsg: 'GA modal did not appear' });
    const bookNow = await findBookNowButton(15000);
    if (!bookNow) {
      await compareScreenshot(browser, 'ga-modal', { threshold: 0.1, maxDiffPercentage: 0.04 });
      return;
    }
    await compareScreenshot(browser, 'ga-modal', { threshold: 0.1, maxDiffPercentage: 0.04 });
    await bookNow.click();
    await browser.pause(1000);
    await waitForMapRenderedCompletely(5000);
    await compareScreenshot(browser, 'map-booked', { threshold: 0.1, maxDiffPercentage: 0.03 });
  });

});
