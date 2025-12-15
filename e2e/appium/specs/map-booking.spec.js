const assert = require('assert');
const { compareScreenshot } = require('../utils/visual');
const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  findButton,
  fillField,
  waitForMapRenderedCompletely,
  waitForSuccessToast
} = require('../utils/helpers');

describe('Map booking', async () => {

  it('Native Login', async () => {
      await ensureLoggedIn();
  });

  it('General Admission on map', async () => {
    await browser.url('/#/map');
    await waitForLoadersToDisappear();
    //await waitForMapRenderedCompletely(8000);
    const gaSelectors = [
      'button[mattooltip*="General Admission"]',
      'button[aria-label*="General Admission"]',
      "//button[contains(., 'General Admission')]"
    ];
    //await waitForLoadersToDisappear();
    const gaQuick = await findButton(gaSelectors, 3000, 'displayed');
    const gaButton = gaQuick || await findButton(gaSelectors, 3000, 'existing');
    if (!gaButton) {
      throw new Error('General Admission button not found on map');
    }
    await gaButton.click();

    await browser.waitUntil(async () => {
      const cssCount = (await $$('.map-ga-web, [data-testid="ga-modal"]')).length;
      if (cssCount > 0) return true;
      const xpathEl = await browser.$('xpath=//*[contains(@class,"modal")]//*[contains(text(),"General Admission")]');
      return await xpathEl.isExisting();
    }, { timeout: 10000, interval: 200, timeoutMsg: 'General Admission modal did not appear' });
    
    await waitForLoadersToDisappear();

    await browser.pause(4000);
  
    const organizerEls = await $$('input[formcontrolname="organizer"]');
    if (organizerEls.length) {
      await organizerEls[0].setValue('farhadbd14@gmail.com');
    }
    //await fillField('location', 'USA - Chicago IL');
    //await fillField('building', 'USA - Chicago IL');
    //await fillField('floor', 'Juice Plus');
    const bookSelectors = [
      'ion-modal.map-ga-web ion-footer button'
    ];
    console.warn('[Book Now button] selectors: ', bookSelectors);
    console.warn('[Book Now button] CSS count: ', (await $$(bookSelectors[0])).length);
    const bookNowQuick = await findButton(bookSelectors, 3000, 'displayed');
    const bookNowButton = bookNowQuick || await findButton(bookSelectors, 3000, 'existing');
    if (!bookNowButton) {
      throw new Error('Book Now button not found in GA modal');
    }
    //await compareScreenshot(browser, 'ga-modal', { threshold: 0.1, maxDiffPercentage: 0.04 });
    await bookNowButton.click();
    // Wait for toast message and verify booking success
    await browser.waitUntil(async () => {
      const toastEl = await $('.mat-mdc-snack-bar-label');
      const toastText = await toastEl.getText();
      if (toastText) {
        return toastText.toLowerCase().includes('successful') || 
               toastText.toLowerCase().includes('success');
      }
    }, { 
      timeout: 8000, 
      interval: 1000, 
      timeoutMsg: 'General admission is not successful'
    });

    //await waitForLoadersToDisappear();
    //await compareScreenshot(browser, 'map-booked', { threshold: 0.1, maxDiffPercentage: 0.03 });
  });
});
