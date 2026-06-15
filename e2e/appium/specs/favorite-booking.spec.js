const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  waitForModalLoadersToDisappear
} = require('../utils/helpers');

async function getHeartIcons() {
  const icons = await $$('ion-modal ion-icon, app-booking-info ion-icon');
  const hearts = [];
  for (const icon of icons) {
    const src = ((await icon.getAttribute('src')) || (await icon.getAttribute('ng-reflect-src')) || '').toLowerCase();
    if (src.includes('heart')) {
      hearts.push({ icon, src });
    }
  }
  return hearts;
}

describe('Favorite Booking Flow (Home Upcoming Bookings)', async () => {
  it('should authenticate with native login before favorite actions', async () => {
    await ensureLoggedIn();
  });

  it('should open an upcoming booking, click heart icon, and verify favorite is added', async () => {
    // Step 1: navigate to Home and focus upcoming bookings list.
    await browser.url('/#/home');
    await waitForLoadersToDisappear();

    const upcomingTab = await $('ion-segment-button[value="upcomingBookings"]');
    if (await upcomingTab.isExisting() && await upcomingTab.isDisplayed()) {
      await upcomingTab.click();
      await waitForLoadersToDisappear();
    }

    await browser.waitUntil(async () => {
      const noDataEls = await $$('//ion-label[contains(normalize-space(.), "No Bookings Found")]');
      if (noDataEls.length > 0) {
        return true;
      }
      const bookingRows = await $$('div.mt-1.flex.flex-col.cursor-pointer');
      return bookingRows.length > 0;
    }, { timeout: 20000, interval: 300, timeoutMsg: 'Upcoming bookings list did not load' });

    const noDataEls = await $$('//ion-label[contains(normalize-space(.), "No Bookings Found")]');
    if (noDataEls.length > 0) {
      throw new Error('No upcoming bookings available to open booking information modal');
    }

    const bookingRows = await $$('div.mt-1.flex.flex-col.cursor-pointer');
    if (!bookingRows.length) {
      throw new Error('No clickable upcoming booking cards found on Home page');
    }

    // Step 2: open booking details from the first available upcoming booking card.
    await bookingRows[0].click();
    await waitForModalLoadersToDisappear();

    await browser.waitUntil(async () => {
      const title = await $('//label[contains(normalize-space(.), "Booking Information")]');
      const modalContent = await $('ion-modal app-booking-info, app-booking-info');
      return (await title.isExisting()) || (await modalContent.isExisting());
    }, { timeout: 15000, interval: 250, timeoutMsg: 'Booking information modal did not appear' });

    await browser.waitUntil(async () => {
      return (await getHeartIcons()).length > 0;
    }, { timeout: 12000, interval: 250, timeoutMsg: 'Favorite heart icon not found in booking information modal' });

    let heartIcons = await getHeartIcons();
    let outlineHeartObj = heartIcons.find(h => h.src.includes('heart-outline'));
    let filledHeartObj = heartIcons.find(h => h.src.includes('heart.svg') && !h.src.includes('heart-outline'));

    if (filledHeartObj && !outlineHeartObj) {
      await filledHeartObj.icon.click();
      await waitForModalLoadersToDisappear();
      await browser.waitUntil(async () => {
        const icons = await getHeartIcons();
        return icons.some(h => h.src.includes('heart-outline'));
      }, { timeout: 8000, interval: 250, timeoutMsg: 'Heart outline icon did not appear after un-favoriting' });
      heartIcons = await getHeartIcons();
      outlineHeartObj = heartIcons.find(h => h.src.includes('heart-outline'));
    }

    const addHeartTarget = outlineHeartObj ? outlineHeartObj.icon : heartIcons[0]?.icon;
    if (!addHeartTarget) {
      throw new Error('No clickable favorite heart icon available in booking information modal');
    }

    // Step 3: click the heart icon to add booking/space to favorites.
    await addHeartTarget.click();

    // Step 4: assert add-to-favorite outcome via toast and/or filled heart state.
    await browser.waitUntil(async () => {
      const toastEl = await $('.mat-mdc-snack-bar-label');
      if (await toastEl.isExisting()) {
        const text = ((await toastEl.getText()) || '').toLowerCase();
        if (text.includes('favorite')) return true;
      }
      const hearts = await getHeartIcons();
      return hearts.some(h => h.src.includes('heart.svg') && !h.src.includes('heart-outline'));
    }, {
      timeout: 10000,
      interval: 300,
      timeoutMsg: 'Favorite add confirmation did not appear after heart click'
    });
  });
});
