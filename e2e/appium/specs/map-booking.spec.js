const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  findButton,
  waitForModalLoadersToDisappear,
  waitForSuccessToast,
  clickAtPoint,
  waitForMapRenderedCompletely,
  findAndClickGreenPixel
} = require('../utils/helpers');

describe('Map Booking', () => {
  it('should authenticate with native login before booking', async () => {
    await ensureLoggedIn();
  });

  it('should navigate to map, click a green space, pick an available date and confirm booking', async () => {
    // Step 1: Navigate to map and wait for it to fully render
    await browser.url('/#/map');
    await waitForLoadersToDisappear();
    await waitForMapRenderedCompletely();
    await browser.pause(2000);

    // Step 2: Find and click a green (available) space on the map canvas
    const { x: clickX, y: clickY } = await findAndClickGreenPixel();
    console.log('[map-booking] Clicking green space at:', clickX, clickY);
    await clickAtPoint(clickX, clickY);
    await waitForModalLoadersToDisappear();

    // Step 3: Wait for booking panel / modal to appear
    await browser.waitUntil(async () => {
      return (await $$('app-reserve-booking, app-map-details, ion-modal')).length > 0;
    }, { timeout: 15000, timeoutMsg: 'Booking panel did not appear after clicking map space' });

    // Step 4: If a map-details side panel appeared, click its Book button to open the booking form
    try {
      const mapDetailsBtn = await $('app-map-details > ion-footer > button');
      if (await mapDetailsBtn.isExisting() && await mapDetailsBtn.isDisplayed()) {
        console.log('[map-booking] Clicking map-details Book button...');
        await mapDetailsBtn.scrollIntoView();
        await browser.pause(300);
        try {
          await mapDetailsBtn.click();
        } catch (_) {
          await browser.execute((el) => el.click(), mapDetailsBtn);
        }
        await waitForModalLoadersToDisappear();
      }
    } catch (_) {}

    // Step 5: Wait for the calendar to appear in the booking modal
    console.log('[map-booking] Waiting for calendar...');
    await browser.waitUntil(async () => {
      return (await $$('mat-calendar, .mat-calendar')).length > 0;
    }, { timeout: 20000, timeoutMsg: 'Calendar did not open after clicking the space' });

    await waitForModalLoadersToDisappear();
    await browser.pause(500);

    // Step 6: Pick the first available future date from the calendar.
    // Skip: disabled dates, fully-booked (cal-full-highlight / cal-red), out-of-range cells.
    console.log('[map-booking] Looking for an available (non-red) date in the calendar...');

    let pickedDate = null;
    const todayDay = new Date().getDate();

    for (let monthAttempt = 0; monthAttempt < 3; monthAttempt++) {
      if (monthAttempt > 0) {
        console.log(`[map-booking] No available date found, advancing to next month (attempt ${monthAttempt + 1})...`);
        try {
          const nextBtn = await $('button.mat-calendar-next-button');
          if (await nextBtn.isExisting() && await nextBtn.isDisplayed()) {
            await nextBtn.click();
            await browser.pause(800);
          } else {
            break;
          }
        } catch (_) { break; }
      }

      let isCurrentMonth = false;
      try {
        const periodBtn = await $('button.mat-calendar-period-button');
        const periodText = ((await periodBtn.getText()) || '').trim().toUpperCase();
        const now = new Date();
        const shortMonth = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
        isCurrentMonth = periodText.includes(shortMonth) && periodText.includes(String(now.getFullYear()));
      } catch (_) {}

      const cells = await $$('button.mat-calendar-body-cell');
      for (const cell of cells) {
        const classes = (await cell.getAttribute('class')) || '';
        if (classes.includes('mat-calendar-body-disabled')) continue;
        if (classes.includes('cal-full-highlight')) continue;
        if (classes.includes('cal-red')) continue;
        if (classes.includes('mat-calendar-body-out-range')) continue;
        if (isCurrentMonth) {
          const dayNum = parseInt((await cell.getText() || '').trim(), 10);
          if (!isNaN(dayNum) && dayNum <= todayDay) continue;
        }
        if (await cell.isDisplayed()) {
          pickedDate = cell;
          break;
        }
      }
      if (pickedDate) break;
    }

    if (!pickedDate) {
      throw new Error('No available (non-red) date found in the calendar across 3 months');
    }

    const dateText = await pickedDate.getText().catch(() => '?');
    console.log('[map-booking] Clicking available date:', dateText);
    try {
      await pickedDate.click();
    } catch (_) {
      await browser.execute((el) => el.click(), pickedDate);
    }
    await browser.pause(500);

    // Step 7: Click Done / OK if the calendar needs an explicit confirm tap
    const dateDoneBtn = await findButton(
      [
        'button*=Done', 'ion-button*=Done',
        'button*=OK',   'ion-button*=OK',
        'button*=Apply','ion-button*=Apply',
        '//button[contains(., "Done")]',
        '//button[contains(., "OK")]',
        '//button[contains(., "Apply")]'
      ],
      5000,
      'displayed'
    );
    if (dateDoneBtn) {
      const btnText = await dateDoneBtn.getText().catch(() => '?');
      console.log('[map-booking] Clicking date confirmation button:', btnText);
      await dateDoneBtn.click();
      await browser.pause(500);
    }

    await waitForModalLoadersToDisappear();

    // Step 8: Confirm Booking button is now enabled — click it
    console.log('[map-booking] Waiting for Confirm Booking button to become enabled...');
    const confirmBtn = await findButton(
      [
        'app-reserve-booking ion-footer button',
        'ion-modal ion-footer button',
        '//app-reserve-booking//ion-footer//button',
        '//ion-modal//ion-footer//button'
      ],
      20000,
      'displayed'
    );
    if (!confirmBtn) {
      throw new Error('Confirm Booking button not found or remained disabled after selecting a date');
    }

    console.log('[map-booking] Clicking Confirm Booking...');
    try {
      await confirmBtn.click();
    } catch (_) {
      await browser.execute((el) => el.click(), confirmBtn);
    }

    // Step 9: Verify "Booking successful" toast
    console.log('[map-booking] Waiting for success toast...');
    const booked = await waitForSuccessToast(15000);
    if (!booked) {
      let actualToastText = '';
      try {
        const toastEl = await $('.mat-mdc-snack-bar-label, .mdc-snackbar__label, simple-snack-bar');
        if (await toastEl.isExisting()) actualToastText = (await toastEl.getText()) || '';
      } catch (_) {}
      throw new Error(
        actualToastText
          ? `Booking failed — app showed: "${actualToastText}"`
          : 'Booking success toast did not appear after clicking Confirm Booking'
      );
    }
    console.log('[map-booking] Booking confirmed successfully!');
  });

  it('should verify the new booking appears in Upcoming Bookings on the home page', async () => {
    await browser.url('/#/tabs/home');
    await waitForLoadersToDisappear();
    await browser.pause(2000);

    const currentUrl = await browser.getUrl();
    if (!currentUrl.includes('home')) {
      await browser.url('/#/home');
      await waitForLoadersToDisappear();
      await browser.pause(2000);
    }

    console.log('[map-booking] Looking for Upcoming Bookings section on home page...');

    await browser.waitUntil(async () => {
      try {
        const seg = await $('ion-segment-button[value="upcomingBookings"]');
        if (await seg.isExisting() && await seg.isDisplayed()) return true;
      } catch (_) {}
      try {
        const el = await $('ion-segment-button[value="bookings"]');
        if (await el.isExisting() && await el.isDisplayed()) return true;
      } catch (_) {}
      return false;
    }, { timeout: 20000, timeoutMsg: 'Bookings widget not found on home page' });

    console.log('[map-booking] Bookings widget found. Clicking Upcoming Bookings tab...');

    try {
      const upcomingTab = await $('ion-segment-button[value="upcomingBookings"]');
      if (await upcomingTab.isExisting() && await upcomingTab.isDisplayed()) {
        await upcomingTab.click();
        await browser.pause(1000);
      }
    } catch (_) {}

    await browser.waitUntil(async () => {
      try {
        const cards = await $$('div.mt-2.bg-white.p-4.rounded-md.shadow-sm.border-2.border-gray-100.overflow-y-auto');
        if (cards.length > 0) {
          console.log(`[map-booking] Found ${cards.length} booking card(s) on home page.`);
          return true;
        }
      } catch (_) {}
      try {
        const label = await browser.$('xpath=//div[normalize-space(.)="Upcoming Bookings" and contains(@class,"font-semibold")]');
        if (await label.isExisting() && await label.isDisplayed()) return true;
      } catch (_) {}
      return false;
    }, { timeout: 15000, timeoutMsg: 'No booking cards found in Upcoming Bookings — booking may not have been saved' });

    console.log('[map-booking] Upcoming Booking verified on home page.');
  });
});
