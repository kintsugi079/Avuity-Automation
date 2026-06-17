const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  waitForModalLoadersToDisappear,
  waitForMapRenderedCompletely,
  waitForSuccessToast,
  findButton,
  clickAtPoint
} = require('../utils/helpers');

describe('Community Calendar Booking (Calendar Page)', () => {
  it('should authenticate before calendar booking', async () => {
    await ensureLoggedIn();
    await browser.maximizeWindow();
    await browser.pause(500);
  });

  it('should navigate to Calendar, find a colleague booking, and click to open popup', async () => {
    // Step 1: Navigate to the Calendar page (left sidebar menu)
    console.log('[calendar-community] Navigating to Calendar page...');
    await browser.url('/#/calendar');
    await waitForLoadersToDisappear();
    await browser.pause(2000);

    // Fallback route
    const landedUrl = await browser.getUrl();
    if (!landedUrl.includes('calendar')) {
      await browser.url('/#/tabs/calendar');
      await waitForLoadersToDisappear();
      await browser.pause(2000);
    }

    // Step 2: Wait for FullCalendar to fully render with events
    console.log('[calendar-community] Waiting for FullCalendar to render events...');
    await browser.waitUntil(async () => {
      const events = await $$('.fc-event');
      return events.length > 0;
    }, { timeout: 25000, interval: 500, timeoutMsg: 'FullCalendar events did not render — no bookings visible for this month' });

    await browser.pause(1000);

    // Step 3: Find a colleague's booking event that is TODAY or in the FUTURE
    // Past bookings don't show the Reserve Slot button — must be today or later.
    // My own bookings render: <div id="myBooking"> or <div id="myBookingGen"> inside the event
    // Colleague bookings render: <div id="initialsDiv"> and <div id="parentDiv"> inside the event
    // In FullCalendar month view, each day cell is: td.fc-daygrid-day[data-date="YYYY-MM-DD"]
    console.log('[calendar-community] Scanning for a future/today colleague booking event...');

    const todayStr = new Date().toISOString().split('T')[0]; // e.g. "2026-06-16"
    let colleagueEvent = null;

    const allEvents = await $$('.fc-event');
    console.log(`[calendar-community] Total events found: ${allEvents.length}`);

    for (const event of allEvents) {
      try {
        if (!(await event.isDisplayed())) continue;

        // Skip own bookings
        const myBookingEl = await event.$('[id="myBooking"],[id="myBookingGen"]');
        if (await myBookingEl.isExisting()) continue;

        // Must be a colleague booking (has initialsDiv or parentDiv)
        const initialsEl = await event.$('[id="initialsDiv"],[id="parentDiv"]');
        if (!(await initialsEl.isExisting())) continue;

        // Check the date of the day cell this event belongs to
        // Traverse up to find the td.fc-daygrid-day[data-date] ancestor
        const eventDate = await browser.execute((el) => {
          let node = el;
          while (node && node !== document.body) {
            if (node.tagName === 'TD' && node.dataset && node.dataset.date) {
              return node.dataset.date; // "YYYY-MM-DD"
            }
            node = node.parentElement;
          }
          return null;
        }, event);

        if (!eventDate) continue;

        // Only pick today or future events
        if (eventDate < todayStr) {
          console.log(`[calendar-community] Skipping past event on ${eventDate}`);
          continue;
        }

        colleagueEvent = event;
        const eventText = (await event.getText().catch(() => '')).trim().substring(0, 80);
        console.log(`[calendar-community] Found colleague booking on ${eventDate}:`, eventText);
        break;
      } catch (_) {}
    }

    if (!colleagueEvent) {
      throw new Error('No colleague booking found for today or a future date — ensure a colleague has a booking from today onwards');
    }

    // Step 4: Scroll the event into view and click it
    console.log('[calendar-community] Clicking colleague booking to open popup...');
    try {
      await browser.execute((el) => el.scrollIntoView({ block: 'center' }), colleagueEvent);
      await browser.pause(400);
    } catch (_) {}

    try {
      await colleagueEvent.click();
    } catch (_) {
      await browser.execute((el) => el.click(), colleagueEvent);
    }

    // Step 5: Wait for the booking detail popup (ion-modal) to open
    console.log('[calendar-community] Waiting for booking detail popup to open...');
    await browser.waitUntil(async () => {
      return (await $$('ion-modal')).length > 0;
    }, { timeout: 10000, interval: 300, timeoutMsg: 'Booking detail popup did not open after clicking colleague event' });

    await waitForModalLoadersToDisappear();
    console.log('[calendar-community] Popup opened successfully!');

    // Dump popup content for diagnostics
    try {
      const modal = await $('ion-modal');
      const modalText = (await modal.getText().catch(() => '')).trim().substring(0, 200);
      console.log('[calendar-community] Popup content preview:', modalText);
    } catch (_) {}
  });

  it('should click Reserve Slot in the Booking Information popup and navigate to Map', async () => {
    // Guard: popup must still be open from the previous test
    await browser.waitUntil(async () => {
      return (await $$('ion-modal')).length > 0;
    }, { timeout: 8000, timeoutMsg: 'Booking Information popup is not open at test start' });

    // The Reserve Slot button is a <button> inside ion-footer at the bottom of the modal.
    // The modal may extend below the viewport — scroll the footer into view first.
    console.log('[calendar-community] Scrolling modal footer into view...');
    await browser.pause(800);

    // Wait for the footer button to exist in the DOM
    await browser.waitUntil(async () => {
      const btn = await $('ion-modal ion-footer button');
      return await btn.isExisting();
    }, { timeout: 10000, interval: 300, timeoutMsg: 'Reserve Slot button (ion-modal ion-footer button) not found in DOM' });

    // Scroll it into view so it is clickable
    const reserveSlotBtn = await $('ion-modal ion-footer button');
    await browser.execute((el) => el.scrollIntoView({ block: 'center' }), reserveSlotBtn);
    await browser.pause(600);

    console.log('[calendar-community] Found Reserve Slot button in modal footer.');

    console.log('[calendar-community] Clicking Reserve Slot...');
    try {
      await browser.execute((el) => el.scrollIntoView({ block: 'center' }), reserveSlotBtn);
      await browser.pause(300);
      await reserveSlotBtn.click();
    } catch (_) {
      await browser.execute((el) => el.click(), reserveSlotBtn);
    }

    // Should navigate to the Map booking page
    await browser.waitUntil(async () => {
      return (await browser.getUrl()).includes('map');
    }, { timeout: 20000, timeoutMsg: 'Map booking page did not open after clicking Reserve Slot' });

    console.log('[calendar-community] Map booking page opened successfully.');
  });

  it('should complete the booking on the Map page', async () => {
    // Guard: map must be open from the previous test
    const urlAtStart = await browser.getUrl();
    if (!urlAtStart.includes('map')) {
      throw new Error('Map page not open at test start — URL: ' + urlAtStart);
    }

    await waitForLoadersToDisappear();
    await waitForMapRenderedCompletely();
    await browser.pause(2000);

    // Step 1: Click the bottom context bar to open the Select Floor popup
    console.log('[calendar-community] Clicking bottom context bar for floor selection...');
    const barClickResult = await browser.execute(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const positions = [
        [vw * 0.30, vh * 0.94],
        [vw * 0.20, vh * 0.94],
        [vw * 0.40, vh * 0.94],
        [vw * 0.30, vh * 0.97],
      ];
      for (const [x, y] of positions) {
        const el = document.elementFromPoint(x, y);
        if (el && el.tagName !== 'CANVAS') {
          el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
          return `clicked: ${el.tagName}.${[...el.classList].join('.')} at (${Math.round(x)},${Math.round(y)})`;
        }
      }
      const [x, y] = [vw * 0.30, vh * 0.94];
      const el = document.elementFromPoint(x, y);
      if (el) { el.click(); return `fallback: ${el.tagName} at (${Math.round(x)},${Math.round(y)})`; }
      return 'no element found';
    });
    console.log('[calendar-community] Bar click result:', barClickResult);
    await browser.pause(1500);

    // Step 2: Click Save Changes in the Select Floor popup (if it appeared)
    let saveChangesBtn = null;
    const saveScanDeadline = Date.now() + 10000;
    while (!saveChangesBtn && Date.now() < saveScanDeadline) {
      try {
        const allBtns = await $$('button, ion-button');
        for (const b of allBtns) {
          const txt = (await b.getText().catch(() => '')).trim();
          if (txt === 'Save Changes' || txt.includes('Save Changes')) {
            if (await b.isDisplayed().catch(() => false)) { saveChangesBtn = b; break; }
          }
        }
      } catch (_) {}
      if (!saveChangesBtn) await browser.pause(400);
    }

    if (saveChangesBtn) {
      console.log('[calendar-community] Clicking Save Changes in floor popup...');
      try { await saveChangesBtn.click(); } catch (_) {
        await browser.execute((el) => el.click(), saveChangesBtn);
      }
      await waitForLoadersToDisappear();
      await waitForMapRenderedCompletely();
      try {
        await browser.waitUntil(async () => (await $$('ion-modal')).length === 0, { timeout: 8000, timeoutMsg: '' });
      } catch (_) {}
      await browser.pause(1500);
      console.log('[calendar-community] Floor confirmed — map ready.');
    } else {
      console.log('[calendar-community] No floor popup — proceeding to desk click.');
    }

    // Step 3: Click an available desk on the map until the booking form opens
    const bookingFormCheck = async () => (await $$('app-reserve-booking')).length > 0;
    let bookingFormOpened = false;

    const tryDeskClick = async (x, y, label) => {
      console.log(`[calendar-community] Trying desk at ${label}: (${x}, ${y})`);
      await clickAtPoint(x, y);
      await browser.pause(2500);

      if (await bookingFormCheck()) {
        console.log(`[calendar-community] Booking form opened directly at ${label}`);
        return true;
      }

      try {
        const mapDetailsEl = await $('app-map-details');
        if (await mapDetailsEl.isExisting() && await mapDetailsEl.isDisplayed()) {
          const footerBtn = await $('app-map-details > ion-footer > button');
          if (await footerBtn.isExisting() && await footerBtn.isDisplayed()) {
            console.log('[calendar-community] Clicking map-details footer Book button...');
            try { await footerBtn.click(); } catch (_) { await browser.execute((e) => e.click(), footerBtn); }
            await browser.pause(3000);
            if (await bookingFormCheck()) {
              console.log('[calendar-community] Booking form opened via map-details.');
              return true;
            }
          }
        }
      } catch (_) {}

      return false;
    };

    const canvasX = 280, canvasY = 84;
    const positions = [
      [400, 180], [300, 250], [500, 200], [400, 300],
      [600, 200], [300, 180], [500, 280], [650, 250], [350, 320], [450, 150]
    ];
    for (const [ox, oy] of positions) {
      if (bookingFormOpened) break;
      try { bookingFormOpened = await tryDeskClick(canvasX + ox, canvasY + oy, `canvas+${ox},${oy}`); } catch (_) {}
    }

    if (!bookingFormOpened) {
      throw new Error('Booking form did not open after trying all desk positions on the map');
    }

    // Step 4: Calendar — pick the first available future date
    console.log('[calendar-community] Checking for calendar...');
    let calendarAppeared = false;
    try {
      await browser.waitUntil(async () => (await $$('mat-calendar, .mat-calendar')).length > 0, { timeout: 10000, timeoutMsg: '' });
      calendarAppeared = true;
      console.log('[calendar-community] Calendar appeared — selecting a date...');
    } catch (_) {
      console.log('[calendar-community] No calendar — date likely pre-set, skipping to Confirm.');
    }

    if (calendarAppeared) {
      await waitForModalLoadersToDisappear();
      await browser.pause(500);

      // Select the colleague's pre-selected date in the calendar.
      // When opened from community context the app pre-sets the colleague's booking date —
      // look for the already-selected cell first; only fall back to first available future date.
      let pickedDate = null;

      try {
        const selectedCell = await $('button.mat-calendar-body-cell.mat-calendar-body-selected');
        if (await selectedCell.isExisting() && await selectedCell.isDisplayed()) {
          pickedDate = selectedCell;
          const txt = await pickedDate.getText().catch(() => '?');
          console.log('[calendar-community] Using colleague pre-selected date:', txt);
        }
      } catch (_) {}

      if (!pickedDate) {
        console.log('[calendar-community] No pre-selected date — falling back to first available future date');
        const todayDay = new Date().getDate();

        for (let monthAttempt = 0; monthAttempt < 3; monthAttempt++) {
          if (monthAttempt > 0) {
            try {
              const nextBtn = await $('button.mat-calendar-next-button');
              if (await nextBtn.isExisting() && await nextBtn.isDisplayed()) {
                await nextBtn.click();
                await browser.pause(800);
              } else break;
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
            if (await cell.isDisplayed()) { pickedDate = cell; break; }
          }
          if (pickedDate) break;
        }
      }

      if (!pickedDate) throw new Error('No available date found in the calendar across 3 months');

      const dateText = await pickedDate.getText().catch(() => '?');
      console.log('[calendar-community] Clicking date:', dateText);
      try { await pickedDate.click(); } catch (_) { await browser.execute((el) => el.click(), pickedDate); }
      await browser.pause(500);

      const dateDoneBtn = await findButton(
        ['button*=Done', 'ion-button*=Done', 'button*=OK', 'ion-button*=OK',
          '//button[contains(., "Done")]', '//button[contains(., "OK")]'],
        5000, 'displayed'
      );
      if (dateDoneBtn) {
        await dateDoneBtn.click();
        await browser.pause(500);
      }
    }

    await waitForModalLoadersToDisappear();

    // Step 5: Confirm Booking
    console.log('[calendar-community] Scanning for Confirm Booking button...');
    let confirmBtn = null;
    const confirmDeadline = Date.now() + 20000;
    while (!confirmBtn && Date.now() < confirmDeadline) {
      try {
        const allBtns = await $$('button, ion-button');
        for (const b of allBtns) {
          const txt = (await b.getText().catch(() => '')).trim().toLowerCase();
          if (txt.includes('confirm') || txt === 'book now' || txt === 'book') {
            const disabled = await b.getAttribute('disabled').catch(() => null);
            if (await b.isDisplayed().catch(() => false) && disabled === null) { confirmBtn = b; break; }
          }
        }
      } catch (_) {}
      if (!confirmBtn) await browser.pause(500);
    }

    if (!confirmBtn) {
      try {
        const footerBtn = await $('app-reserve-booking ion-footer button');
        if (await footerBtn.isExisting() && await footerBtn.isDisplayed()) confirmBtn = footerBtn;
      } catch (_) {}
    }

    if (!confirmBtn) throw new Error('Confirm Booking button not found or remained disabled');

    const confirmTxt = await confirmBtn.getText().catch(() => '?');
    console.log('[calendar-community] Clicking Confirm Booking:', confirmTxt);
    try {
      await browser.execute((el) => el.scrollIntoView({ block: 'center' }), confirmBtn);
      await browser.pause(300);
      await confirmBtn.click();
    } catch (_) {
      await browser.execute((el) => el.click(), confirmBtn);
    }

    // Step 6: Verify success toast
    console.log('[calendar-community] Waiting for success toast...');
    await browser.pause(2000);

    const booked = await waitForSuccessToast(12000);
    if (booked) {
      console.log('[calendar-community] Community calendar booking confirmed successfully!');
      return;
    }

    // Fallback: form closed = success
    if ((await $$('app-reserve-booking')).length === 0) {
      console.log('[calendar-community] Booking form closed after Confirm — booking successful.');
      return;
    }

    throw new Error('Community calendar booking: Confirm clicked but no success detected');
  });
});
