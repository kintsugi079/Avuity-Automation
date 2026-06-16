const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  waitForModalLoadersToDisappear,
  findButton,
  waitForSuccessToast
} = require('../utils/helpers');

describe('Favorite Book Now Flow (Book Now from Favorites card on Home)', () => {
  it('should authenticate before booking from favorites', async () => {
    await ensureLoggedIn();
  });

  it('should click Book Now on a favorite card and complete the booking', async () => {
    // Step 1: Maximize the browser window
    console.log('[favorite-book-now] Maximizing window...');
    await browser.maximizeWindow();
    await browser.pause(1000);

    // Step 2: Navigate to Home page
    console.log('[favorite-book-now] Navigating to Home page...');
    await browser.url('/#/home');
    await waitForLoadersToDisappear();
    await browser.pause(2000);

    const currentUrl = await browser.getUrl();
    if (!currentUrl.includes('home')) {
      await browser.url('/#/tabs/home');
      await waitForLoadersToDisappear();
      await browser.pause(2000);
    }

    // Step 3: Wait for the Book Now button to exist in the DOM (Favorites section renders async)
    console.log('[favorite-book-now] Waiting for Book Now button to exist in DOM...');
    await browser.waitUntil(async () => {
      const btns = await $$('//button[normalize-space(.)="Book Now"]');
      return btns.length > 0;
    }, {
      timeout: 20000,
      interval: 500,
      timeoutMsg: 'No "Book Now" button found in DOM — make sure at least one space is favorited first'
    });

    // Step 4: Use scrollIntoView to bring the button into view
    // (the home page scrolls inside a div.overflow-y-auto, not the window)
    console.log('[favorite-book-now] Scrolling Book Now button into view...');
    const allBookNowBtns = await $$('//button[normalize-space(.)="Book Now"]');
    const bookNowBtn = allBookNowBtns[0];
    await browser.execute((el) => el.scrollIntoView({ block: 'center' }), bookNowBtn);
    await browser.pause(1000);

    // Step 5: Click the Book Now button
    console.log('[favorite-book-now] Clicking Book Now on favorite card...');
    try {
      await bookNowBtn.click();
    } catch (_) {
      await browser.execute((el) => el.click(), bookNowBtn);
    }
    await waitForModalLoadersToDisappear();

    // Step 5: Wait for the ReserveBooking modal to open (same component as map-booking)
    console.log('[favorite-book-now] Waiting for booking modal...');
    await browser.waitUntil(async () => {
      return (await $$('app-reserve-booking, ion-modal')).length > 0;
    }, { timeout: 15000, timeoutMsg: 'Booking modal did not open after clicking Book Now' });

    // Step 6: Wait for the calendar to appear
    console.log('[favorite-book-now] Waiting for calendar...');
    await browser.waitUntil(async () => {
      return (await $$('mat-calendar, .mat-calendar')).length > 0;
    }, { timeout: 20000, timeoutMsg: 'Calendar did not appear in the booking modal' });

    await waitForModalLoadersToDisappear();
    await browser.pause(500);

    // Step 7: Pick the first available future date (same logic as map-booking)
    console.log('[favorite-book-now] Selecting an available date...');
    let pickedDate = null;
    const todayDay = new Date().getDate();

    for (let monthAttempt = 0; monthAttempt < 3; monthAttempt++) {
      if (monthAttempt > 0) {
        console.log(`[favorite-book-now] No available date found, advancing to next month (attempt ${monthAttempt + 1})...`);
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
      throw new Error('No available date found in the calendar across 3 months');
    }

    const dateText = await pickedDate.getText().catch(() => '?');
    console.log('[favorite-book-now] Clicking date:', dateText);
    try {
      await pickedDate.click();
    } catch (_) {
      await browser.execute((el) => el.click(), pickedDate);
    }
    await browser.pause(500);

    // Step 8: Confirm the date picker if it needs an explicit Done/OK tap
    const dateDoneBtn = await findButton(
      [
        'button*=Done', 'ion-button*=Done',
        'button*=OK', 'ion-button*=OK',
        'button*=Apply', 'ion-button*=Apply',
        '//button[contains(., "Done")]',
        '//button[contains(., "OK")]',
        '//button[contains(., "Apply")]'
      ],
      5000,
      'displayed'
    );
    if (dateDoneBtn) {
      const btnText = await dateDoneBtn.getText().catch(() => '?');
      console.log('[favorite-book-now] Clicking date confirmation button:', btnText);
      await dateDoneBtn.click();
      await browser.pause(500);
    }

    await waitForModalLoadersToDisappear();

    // Step 9: Click Confirm Booking
    console.log('[favorite-book-now] Waiting for Confirm Booking button...');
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

    console.log('[favorite-book-now] Clicking Confirm Booking...');
    try {
      await confirmBtn.click();
    } catch (_) {
      await browser.execute((el) => el.click(), confirmBtn);
    }

    // Step 10: Verify success toast
    console.log('[favorite-book-now] Waiting for success toast...');
    const booked = await waitForSuccessToast(15000);
    if (!booked) {
      let actualToastText = '';
      try {
        const toastEl = await $('.mat-mdc-snack-bar-label, .mdc-snackbar__label, simple-snack-bar');
        if (await toastEl.isExisting()) actualToastText = (await toastEl.getText()) || '';
      } catch (_) {}
      throw new Error(
        actualToastText
          ? `Booking from favorite failed — app showed: "${actualToastText}"`
          : 'Booking success toast did not appear after clicking Confirm Booking'
      );
    }
    console.log('[favorite-book-now] Booking from favorite confirmed successfully!');
  });

  it('should verify the new booking appears in Upcoming Bookings on the home page', async () => {
    await browser.url('/#/home');
    await waitForLoadersToDisappear();
    await browser.pause(2000);

    const currentUrl = await browser.getUrl();
    if (!currentUrl.includes('home')) {
      await browser.url('/#/tabs/home');
      await waitForLoadersToDisappear();
      await browser.pause(2000);
    }

    console.log('[favorite-book-now] Checking Upcoming Bookings on home page...');

    await browser.waitUntil(async () => {
      try {
        const seg = await $('ion-segment-button[value="upcomingBookings"]');
        if (await seg.isExisting() && await seg.isDisplayed()) return true;
      } catch (_) {}
      const cards = await $$('div.mt-2.bg-white.p-4.rounded-md.shadow-sm.border-2.border-gray-100.overflow-y-auto');
      return cards.length > 0;
    }, { timeout: 20000, timeoutMsg: 'Bookings section not found on home page' });

    try {
      const upcomingTab = await $('ion-segment-button[value="upcomingBookings"]');
      if (await upcomingTab.isExisting() && await upcomingTab.isDisplayed()) {
        await upcomingTab.click();
        await browser.pause(1000);
      }
    } catch (_) {}

    await browser.waitUntil(async () => {
      const cards = await $$('div.mt-2.bg-white.p-4.rounded-md.shadow-sm.border-2.border-gray-100.overflow-y-auto');
      if (cards.length > 0) {
        console.log(`[favorite-book-now] Found ${cards.length} booking card(s) on home page.`);
        return true;
      }
      return false;
    }, { timeout: 15000, timeoutMsg: 'Booking not found in Upcoming Bookings after favorite book-now' });

    console.log('[favorite-book-now] Upcoming booking verified on home page.');
  });
});
