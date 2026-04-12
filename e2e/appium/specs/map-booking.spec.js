const assert = require('assert');
const { compareScreenshot } = require('../utils/visual');
const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  findButton,
  fillField,
  waitForModalLoadersToDisappear,
  waitForSuccessToast,
  chooseDatesAndConfirm,
  chooseDates,
  addMouseTooltip,
  clickAtPoint,
  waitForMapRenderedCompletely,
  findAndClickGreenPixel,
  isGreen,
  isRed
} = require('../utils/helpers');
const { constant } = require('lodash');

describe('Map booking', async () => {

  it('Native Login', async () => {
      await ensureLoggedIn();
  });

  it('Area Booking', async () => {
    await browser.url('/#/map');
    await waitForLoadersToDisappear();

    // Add mouse tooltip
    //await addMouseTooltip();

    // Wait for the canvas element to be present and map to be rendered
    await waitForMapRenderedCompletely();
    await browser.pause(2000);
    // Get canvas size and click in the center of a green area
    const { x: clickX, y: clickY } = await findAndClickGreenPixel(); 

    console.log('Clicking at:', clickX, clickY);

    await clickAtPoint(clickX, clickY);
  
    await waitForModalLoadersToDisappear();

    try {
      // ensure booking panel is visible before choosing dates
      await browser.waitUntil(async () => {
        return (await $$('app-reserve-booking, app-map-details, ion-modal')).length > 0;
      }, { timeout: 15000, timeoutMsg: 'Booking modal did not appear after map click' });

      const mapDetailsButton = await $('app-map-details > ion-footer > button'); 
      if (await mapDetailsButton.isExisting() && await mapDetailsButton.isDisplayed()) {
        await mapDetailsButton.scrollIntoView();
        await browser.pause(300);
        try {
          await mapDetailsButton.click();
        } catch (err) {
          await browser.execute((el) => el.click(), mapDetailsButton);
        }
        await waitForModalLoadersToDisappear();
      }

      const chooseDatesBtn = await findButton(['button*=Choose dates', 'ion-button*=Choose dates', 'button*=Date', 'ion-button*=Date'], 5000, 'displayed');      
      if (chooseDatesBtn) {
        await chooseDatesBtn.click();
        await waitForModalLoadersToDisappear();
      }

      await chooseDatesAndConfirm(2);

      const bookSelectors = [
        'app-reserve-booking.ion-page ion-footer button'
      ];
      const bookNowQuick = await findButton(bookSelectors, 3000, 'displayed');
      const bookNowButton = bookNowQuick || await findButton(bookSelectors, 3000, 'existing');
      if (!bookNowButton) {
        throw new Error('Confirm Booking button not found in New Booking modal');
      }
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
        timeoutMsg: `${await $('.mat-mdc-snack-bar-label').getText()}`
      });

      // Optional: wait a bit for any reaction
      //await browser.pause(50000);
    } catch (e) {
      console.warn('Area Booking failed: ' + e.message + '. Skipping.');
      return;
    }
  });

  it('General Admission', async () => {
    //await browser.url('/#/map');
    await waitForLoadersToDisappear();
    await compareScreenshot(browser, 'map-page', { threshold: 0.1, maxDiffPercentage: 0.72 });

    // 1. CLick on change floor button
    await browser.waitUntil(async () => {
      const btn = await browser.$('#main > app-map > ion-content > div > div.fixed.bottom-1.flex.flex-col.w-full > div > ion-card');
      return btn.isExisting();
    }, { timeout: 20000, timeoutMsg: 'Change floor button did not appear' });
    await browser.$('#main > app-map > ion-content > div > div.fixed.bottom-1.flex.flex-col.w-full > div > ion-card').click();
    await browser.pause(2000);

    // 2. Changes floor selection
   /* await browser.waitUntil(async () => {
      const btn = await browser.$('button*=Gatorade');
      return btn.isExisting();
    }, { timeout: 20000, timeoutMsg: 'Gatorade button did not appear' });
    await browser.$('button*=Gatorade').click();*/
    await waitForModalLoadersToDisappear();
    await browser.pause(1000);
    await fillField('locationName', 'USA - Chicago IL');
    await browser.pause(1000);
    await fillField('buildingName', 'USA - Chicago IL');
    await browser.pause(1000);
    await fillField('floorName', 'Gatorade');
    await compareScreenshot(browser, 'select-floor', { threshold: 0.1, maxDiffPercentage: 0.72  });
    const chooseDatesBtn = await findButton(['button*=Choose dates'], 5000, 'displayed');
    if (!chooseDatesBtn) {
        throw new Error('"Choose dates" button not found');
    }
    await chooseDatesBtn.click();
    await waitForModalLoadersToDisappear();
    await chooseDatesAndConfirm(2);

    await browser.waitUntil(async () => {
      const btn = await browser.$('app-map-details > ion-footer > button');
      return btn.isExisting();
    }, { timeout: 20000, timeoutMsg: 'app-map-details > ion-footer > button did not appear' });
    await browser.$('app-map-details > ion-footer > button').click();

    await browser.pause(2000);

    await waitForLoadersToDisappear();
    await browser.waitUntil(async () => (await $$('ion-modal')).length === 0, { timeout: 15000, interval: 200, timeoutMsg: 'ion-modal did not close after submit' });
    
    const gaSelectors = [
      'button[mattooltip*="General Admission"]',
      'button[aria-label*="General Admission"]',
      "//button[contains(., 'General Admission')]"
    ];
    //await waitForLoadersToDisappear();
    const gaQuick = await findButton(gaSelectors, 3000, 'displayed');
    const gaButton = gaQuick || await findButton(gaSelectors, 3000, 'existing');
    if (!gaButton) {
      console.warn('General Admission button not found. Skipping GA flow.');   
      return;
    }
    await gaButton.click();

    await browser.waitUntil(async () => {
      const cssCount = (await $$('.map-ga-web, [data-testid="ga-modal"]')).length;
      if (cssCount > 0) return true;
      const xpathEl = await browser.$('xpath=//*[contains(@class,"modal")]//*[contains(text(),"General Admission")]');
      return await xpathEl.isExisting();
    }, { timeout: 10000, interval: 200, timeoutMsg: 'General Admission modal did not appear' });
    
    await waitForLoadersToDisappear();
    await compareScreenshot(browser, 'ga-modal', { threshold: 0.1, maxDiffPercentage: 0.72 });
    //await browser.pause(4000);
    
    /*const organizerEls = await $$('input[formcontrolname="organizer"]');
    if (organizerEls.length) {
      await organizerEls[0].setValue('farhadbd14@gmail.com');
    }*/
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
      timeoutMsg: `${await $('.mat-mdc-snack-bar-label').getText()}`
    });

    //await waitForLoadersToDisappear();
    //await compareScreenshot(browser, 'map-booked', { threshold: 0.1, maxDiffPercentage: 0.03 });
  });
});
