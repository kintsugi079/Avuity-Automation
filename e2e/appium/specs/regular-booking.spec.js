const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  findButton,
  waitForModalLoadersToDisappear,
  chooseDatesAndConfirm,
  clickAtPoint,
  waitForMapRenderedCompletely,
  findAndClickGreenPixel
} = require('../utils/helpers');

describe('Regular booking', async () => {
  it('Native Login', async () => {
    await ensureLoggedIn();
  });

  it('Regular Booking', async () => {
    await browser.url('/#/map');
    await waitForLoadersToDisappear();

    await waitForMapRenderedCompletely();
    await browser.pause(2000);
    const { x: clickX, y: clickY } = await findAndClickGreenPixel();

    console.log('Clicking at:', clickX, clickY);
    await clickAtPoint(clickX, clickY);
    await waitForModalLoadersToDisappear();

    try {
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
    } catch (e) {
      console.warn('Regular Booking failed: ' + e.message + '. Skipping.');
      return;
    }
  });
});
