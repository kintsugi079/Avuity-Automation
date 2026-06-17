const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  findButton,
  waitForModalLoadersToDisappear,
  waitForSuccessToast,
  clickAtPoint,
  waitForMapRenderedCompletely,
  findAndClickGreenPixel,
  chooseDatesAndConfirm
} = require('../utils/helpers');

describe('Community Booking', () => {
  it('should authenticate before community booking', async () => {
    await ensureLoggedIn();
    // Maximize window immediately after login so the full layout is visible
    await browser.maximizeWindow();
    await browser.pause(500);
  });

  it('should find a Reserve Slot in Community section and open Map booking page', async () => {
    // Ensure full-screen layout so the right-column Community section is visible
    await browser.maximizeWindow();
    await browser.pause(500);

    // Navigate to the home page
    await browser.url('/#/home');
    await waitForLoadersToDisappear();
    await browser.pause(3000);

    // If the previous auth test failed we may land on the org/login page — re-authenticate
    const urlAfterNav = await browser.getUrl();
    if (urlAfterNav.includes('organization') || urlAfterNav.includes('login')) {
      console.log('[community-booking] Not logged in — running ensureLoggedIn() recovery...');
      await ensureLoggedIn();
      await browser.maximizeWindow();
      await browser.url('/#/home');
      await waitForLoadersToDisappear();
      await browser.pause(3000);
    }

    // Final URL check
    const currentUrl = await browser.getUrl();
    if (!currentUrl.includes('home')) {
      await browser.url('/#/tabs/home');
      await waitForLoadersToDisappear();
      await browser.pause(3000);
    }
    console.log('[community-booking] On home page, URL:', await browser.getUrl());

    // Wait for the page body to settle (any button rendered = page is live)
    await browser.waitUntil(async () => {
      const btns = await $$('button');
      return Array.isArray(btns) && btns.length > 0;
    }, { timeout: 20000, timeoutMsg: 'Home page did not render any buttons within 20s' });

    // Dump all button texts so we can see exactly what is on the page
    try {
      const allBtns = await $$('button');
      const allTexts = [];
      for (const btn of allBtns) {
        allTexts.push(await btn.getText().catch(() => ''));
      }
      console.log('[community-booking] All buttons on home page:', JSON.stringify(allTexts));
    } catch (_) {}

    // Now search for the "Reserve Slot" button directly — no heading check needed
    console.log('[community-booking] Looking for Reserve Slot button...');
    let reserveSlotBtn = null;

    const deadline = Date.now() + 20000;
    while (!reserveSlotBtn && Date.now() < deadline) {
      // Strategy 1: iterate all <button> elements and match text
      try {
        const btns = await $$('button');
        for (const btn of btns) {
          const txt = (await btn.getText().catch(() => '')).trim();
          if (txt === 'Reserve Slot' || txt === 'Reserve slot') {
            if (await btn.isDisplayed()) {
              reserveSlotBtn = btn;
              console.log('[community-booking] Found Reserve Slot via button text scan.');
              break;
            }
          }
        }
      } catch (_) {}

      // Strategy 2: XPath on <button>
      if (!reserveSlotBtn) {
        for (const sel of [
          "xpath=//button[normalize-space(.)='Reserve Slot']",
          "xpath=//button[contains(.,'Reserve Slot')]",
          "xpath=//button[contains(.,'Reserve slot')]",
        ]) {
          try {
            const el = await $(sel);
            if (await el.isExisting() && await el.isDisplayed()) {
              reserveSlotBtn = el;
              console.log(`[community-booking] Found Reserve Slot via XPath: ${sel}`);
              break;
            }
          } catch (_) {}
        }
      }

      // Strategy 3: ion-button host element
      if (!reserveSlotBtn) {
        try {
          const ionBtns = await $$('ion-button');
          for (const ib of ionBtns) {
            const txt = (await ib.getText().catch(() => '')).trim();
            if (txt.includes('Reserve Slot') || txt.includes('Reserve slot')) {
              if (await ib.isDisplayed()) {
                reserveSlotBtn = ib;
                console.log('[community-booking] Found Reserve Slot via ion-button scan.');
                break;
              }
            }
          }
        } catch (_) {}
      }

      if (!reserveSlotBtn) await browser.pause(500);
    }

    if (!reserveSlotBtn) {
      throw new Error('"Reserve Slot" button not found on the home page — check the button text dump above');
    }

    // Scroll into view and click
    try {
      await browser.execute((el) => el.scrollIntoView({ block: 'center' }), reserveSlotBtn);
      await browser.pause(300);
    } catch (_) {}

    console.log('[community-booking] Clicking Reserve Slot button...');
    try {
      await reserveSlotBtn.click();
    } catch (_) {
      await browser.execute((el) => el.click(), reserveSlotBtn);
    }

    // Should navigate to the map page
    await browser.waitUntil(async () => {
      const url = await browser.getUrl();
      return url.includes('map');
    }, { timeout: 25000, timeoutMsg: 'Map booking page did not open after clicking Reserve Slot' });

    console.log('[community-booking] Map booking page opened successfully.');
  });

  it('should complete a booking on the Map page opened via Community Reserve Slot', async () => {
    // Guard: map must be open from the previous test
    const urlAtStart = await browser.getUrl();
    if (!urlAtStart.includes('map')) {
      throw new Error('Map page not open at test start — URL: ' + urlAtStart);
    }

    await waitForLoadersToDisappear();
    await waitForMapRenderedCompletely();
    await browser.pause(2000);

    // Step 1: Click the bottom context bar to open the Select Floor popup.
    // Use elementFromPoint so we hit exactly what is rendered at that position.
    console.log('[community-booking] Clicking bottom context bar via elementFromPoint...');
    const barClickResult = await browser.execute(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // The bar sits at the very bottom of the map area (~93-96% down, ~30% from left)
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
      // Last resort: click the canvas position directly (some apps use canvas as the bar)
      const [x, y] = [vw * 0.30, vh * 0.94];
      const el = document.elementFromPoint(x, y);
      if (el) { el.click(); return `fallback: ${el.tagName} at (${Math.round(x)},${Math.round(y)})`; }
      return 'no element found';
    });
    console.log('[community-booking] Bar click result:', barClickResult);
    await browser.pause(1500);

    // Dump buttons visible after bar click to diagnose the popup
    try {
      const btns = await $$('button, ion-button');
      const btnTexts = [];
      for (const b of btns) {
        const txt = (await b.getText().catch(() => '')).trim();
        if (txt) btnTexts.push(txt);
      }
      console.log('[community-booking] Buttons after bar click:', JSON.stringify(btnTexts));
    } catch (_) {}

    // Step 1b: Click Save Changes in the Select Floor popup.
    // Use text-scan (same pattern as Reserve Slot) instead of XPath — Ionic shadow DOM kills XPath.
    console.log('[community-booking] Scanning for Save Changes button...');
    let saveChangesBtn = null;
    const saveScanDeadline = Date.now() + 10000;
    while (!saveChangesBtn && Date.now() < saveScanDeadline) {
      try {
        const allBtns = await $$('button, ion-button');
        for (const b of allBtns) {
          const txt = (await b.getText().catch(() => '')).trim();
          if (txt === 'Save Changes' || txt.includes('Save Changes')) {
            const visible = await b.isDisplayed().catch(() => false);
            if (visible) { saveChangesBtn = b; break; }
          }
        }
      } catch (_) {}
      if (!saveChangesBtn) await browser.pause(400);
    }

    if (saveChangesBtn) {
      const saveTxt = await saveChangesBtn.getText().catch(() => '?');
      console.log('[community-booking] Clicking floor popup button:', saveTxt);
      try { await saveChangesBtn.click(); } catch (_) {
        await browser.execute((el) => el.click(), saveChangesBtn);
      }
      await waitForLoadersToDisappear();
      await waitForMapRenderedCompletely();
      // Wait for the floor popup modal to fully close before touching the map
      try {
        await browser.waitUntil(async () => {
          const modals = await $$('ion-modal');
          return modals.length === 0;
        }, { timeout: 8000, timeoutMsg: '' });
      } catch (_) {}
      await browser.pause(1500);
      console.log('[community-booking] Floor confirmed — map ready for booking');
    } else {
      console.log('[community-booking] Save Changes not found — proceeding without floor popup');
    }

    // Step 2: Find the colleague's initials badge overlay (e.g. "BT", "MHK")
    let colleagueScreenX = null, colleagueScreenY = null;
    try {
      const overlayEls = await $$('.ol-overlay-container *');
      for (const el of overlayEls) {
        try {
          if (!(await el.isDisplayed())) continue;
          const txt = (await el.getText().catch(() => '')).trim();
          if (txt.length >= 2 && txt.length <= 4 && /^[A-Z]+$/.test(txt)) {
            const loc  = await el.getLocation();
            const size = await el.getSize();
            colleagueScreenX = Math.round(loc.x + size.width  / 2);
            colleagueScreenY = Math.round(loc.y + size.height / 2);
            console.log(`[community-booking] Colleague marker "${txt}" at (${colleagueScreenX}, ${colleagueScreenY})`);
            break;
          }
        } catch (_) {}
      }
      if (colleagueScreenX === null) {
        // Dump overlay contents to diagnose
        const texts = [];
        for (const el of overlayEls) {
          const t = (await el.getText().catch(() => '')).trim();
          if (t) texts.push(t);
        }
        console.log('[community-booking] ol-overlay-container texts:', JSON.stringify(texts.slice(0, 20)));
      }
    } catch (_) {}

    // Step 3: Click an available desk. Try multiple positions until the booking form opens.
    // In community booking (date-filtered view), clicking a desk may go through app-map-details.
    // When it does, we click the Book button inside it and check if the booking form then opens.
    // NOTE: do NOT use ion-modal here — the floor popup IS an ion-modal and must not be confused
    // with the actual booking form.
    const bookingFormCheck = async () => (await $$('app-reserve-booking')).length > 0;
    let panelAppeared = false;

    // Attempt desk click at a given position; return true if booking form opened
    const tryDeskClick = async (x, y, label) => {
      console.log(`[community-booking] Trying desk at ${label}: (${x}, ${y})`);
      await clickAtPoint(x, y);
      await browser.pause(2500);

      // Best case: booking form opened directly (like regular-booking)
      if (await bookingFormCheck()) {
        console.log(`[community-booking] Booking form opened directly at ${label}`);
        return true;
      }

      // map-details side panel appeared — click its Book/Reserve button
      try {
        const mapDetailsEl = await $('app-map-details');
        if (await mapDetailsEl.isExisting() && await mapDetailsEl.isDisplayed()) {
          // Log all visible buttons inside map-details for diagnostics
          const detailBtns = await $$('app-map-details button, app-map-details ion-button');
          const detailTxts = [];
          for (const b of detailBtns) { detailTxts.push((await b.getText().catch(() => '')).trim()); }
          console.log(`[community-booking] map-details buttons at ${label}:`, JSON.stringify(detailTxts));

          const footerBtn = await $('app-map-details > ion-footer > button');
          if (await footerBtn.isExisting() && await footerBtn.isDisplayed()) {
            const btnTxt = await footerBtn.getText().catch(() => '?');
            console.log(`[community-booking] Clicking map-details footer button: "${btnTxt}"`);
            try { await footerBtn.click(); } catch (_) { await browser.execute((e) => e.click(), footerBtn); }
            await browser.pause(3000);

            // Check URL change (navigating away = something happened)
            const urlAfter = await browser.getUrl().catch(() => '');
            console.log('[community-booking] URL after Book click:', urlAfter.split('#')[1] || urlAfter);

            if (await bookingFormCheck()) {
              console.log('[community-booking] Booking form opened via map-details Book');
              return true;
            }

            // Dump remaining buttons to understand page state
            const btnsAfter = [];
            for (const b of await $$('button, ion-button')) {
              const t = (await b.getText().catch(() => '')).trim();
              if (t) btnsAfter.push(t);
            }
            console.log('[community-booking] Buttons after Book click:', JSON.stringify(btnsAfter));
          }
        }
      } catch (_) {}

      return false;
    };

    // Build list of positions to try: colleague offsets first, then canvas spread
    const positionsToTry = [];
    if (colleagueScreenX !== null) {
      for (const { dx, dy } of [
        { dx: 80, dy: 0 }, { dx: -80, dy: 0 }, { dx: 0, dy: 80 }, { dx: 0, dy: -80 },
        { dx: 80, dy: 80 }, { dx: -80, dy: 80 }, { dx: 120, dy: 0 }, { dx: -120, dy: 0 },
      ]) positionsToTry.push({ x: colleagueScreenX + dx, y: colleagueScreenY + dy, label: `colleague+${dx},${dy}` });
    }
    // Canvas-spread fallback positions (spread across the map canvas area)
    const canvasX = 280, canvasY = 84;
    for (const [ox, oy] of [[400,180],[300,250],[500,200],[400,300],[600,200],[300,180],[500,280],[650,250],[350,320],[450,150]]) {
      positionsToTry.push({ x: canvasX + ox, y: canvasY + oy, label: `canvas+${ox},${oy}` });
    }

    for (const { x, y, label } of positionsToTry) {
      if (panelAppeared) break;
      try { panelAppeared = await tryDeskClick(x, y, label); } catch (_) {}
    }

    if (!panelAppeared) {
      throw new Error('Booking form did not open after trying all desk positions');
    }

    // Step 6: Calendar is optional in community booking — the date is often pre-selected
    // from the Reserve Slot context. Try for 10s; if it doesn't appear, skip to Confirm.
    console.log('[community-booking] Checking for calendar (may be pre-selected)...');
    let calendarAppeared = false;
    try {
      await browser.waitUntil(async () => {
        return (await $$('mat-calendar, .mat-calendar')).length > 0;
      }, { timeout: 10000, timeoutMsg: '' });
      calendarAppeared = true;
      console.log('[community-booking] Calendar appeared — picking a date...');
    } catch (_) {
      console.log('[community-booking] No calendar — date likely pre-set from community context, going to Confirm');
    }

    if (calendarAppeared) {
      await waitForModalLoadersToDisappear();
      await browser.pause(500);

      // Step 7: Select the colleague's pre-selected date in the calendar.
      // When opened from community context the app pre-sets the colleague's booking date —
      // look for the already-selected cell first; only fall back to first available future date.
      let pickedDate = null;

      try {
        const selectedCell = await $('button.mat-calendar-body-cell.mat-calendar-body-selected');
        if (await selectedCell.isExisting() && await selectedCell.isDisplayed()) {
          pickedDate = selectedCell;
          const txt = await pickedDate.getText().catch(() => '?');
          console.log('[community-booking] Using colleague pre-selected date:', txt);
        }
      } catch (_) {}

      if (!pickedDate) {
        console.log('[community-booking] No pre-selected date — falling back to first available future date');
        const todayDay = new Date().getDate();

        for (let monthAttempt = 0; monthAttempt < 3; monthAttempt++) {
          if (monthAttempt > 0) {
            console.log(`[community-booking] No available date, advancing to next month (attempt ${monthAttempt + 1})`);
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
            const periodBtn  = await $('button.mat-calendar-period-button');
            const periodText = ((await periodBtn.getText()) || '').trim().toUpperCase();
            const now        = new Date();
            const shortMonth = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
            isCurrentMonth   = periodText.includes(shortMonth) && periodText.includes(String(now.getFullYear()));
          } catch (_) {}

          const cells = await $$('button.mat-calendar-body-cell');
          for (const cell of cells) {
            const classes = (await cell.getAttribute('class')) || '';
            if (classes.includes('mat-calendar-body-disabled')) continue;
            if (classes.includes('cal-full-highlight'))         continue;
            if (classes.includes('cal-red'))                    continue;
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

      if (!pickedDate) {
        throw new Error('No available (non-red) date found in the calendar across 3 months');
      }

      const dateText = await pickedDate.getText().catch(() => '?');
      console.log('[community-booking] Clicking date:', dateText);
      try {
        await pickedDate.click();
      } catch (_) {
        await browser.execute((el) => el.click(), pickedDate);
      }
      await browser.pause(500);

      // Step 8: Click Done / OK to confirm the date selection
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
        console.log('[community-booking] Clicking date confirmation button:', btnText);
        await dateDoneBtn.click();
        await browser.pause(500);
      }
    }

    await waitForModalLoadersToDisappear();

    // Dump all visible buttons so we can see what's on screen before Confirm search
    try {
      const diagBtns = await $$('button, ion-button');
      const diagTxts = [];
      for (const b of diagBtns) {
        const txt = (await b.getText().catch(() => '')).trim();
        if (txt) diagTxts.push(txt);
      }
      console.log('[community-booking] Buttons before Confirm search:', JSON.stringify(diagTxts));
    } catch (_) {}

    // Step 9: Click Confirm Booking.
    // Use text-scan (same as Reserve Slot / Save Changes) — XPath misses Ionic shadow DOM.
    console.log('[community-booking] Scanning for Confirm Booking button...');
    let confirmBtn = null;
    const confirmDeadline = Date.now() + 20000;
    while (!confirmBtn && Date.now() < confirmDeadline) {
      try {
        const allBtns = await $$('button, ion-button');
        for (const b of allBtns) {
          const txt = (await b.getText().catch(() => '')).trim().toLowerCase();
          if (txt.includes('confirm') || txt === 'book now' || txt === 'book') {
            const disabled = await b.getAttribute('disabled').catch(() => null);
            const visible  = await b.isDisplayed().catch(() => false);
            if (visible && disabled === null) { confirmBtn = b; break; }
          }
        }
      } catch (_) {}
      if (!confirmBtn) await browser.pause(500);
    }

    if (!confirmBtn) {
      // Last try: button in app-reserve-booking footer only (not ion-modal — that's the floor popup)
      try {
        const footerBtn = await $('app-reserve-booking ion-footer button');
        if (await footerBtn.isExisting() && await footerBtn.isDisplayed()) confirmBtn = footerBtn;
      } catch (_) {}
    }

    if (!confirmBtn) {
      throw new Error('Confirm Booking button not found or remained disabled after selecting a date');
    }

    const confirmTxt = await confirmBtn.getText().catch(() => '?');
    console.log('[community-booking] Clicking Confirm Booking button:', confirmTxt);
    try {
      await browser.execute((el) => el.scrollIntoView({ block: 'center' }), confirmBtn);
      await browser.pause(300);
    } catch (_) {}
    try {
      await confirmBtn.click();
    } catch (_) {
      await browser.execute((el) => el.click(), confirmBtn);
    }

    // Step 10: Capture full post-Confirm state for diagnostics
    await browser.pause(2500);
    const postConfirmState = await browser.execute(() => {
      const form = document.querySelector('app-reserve-booking');
      const ionToasts = [...document.querySelectorAll('ion-toast')].map(t => ({
        msg: t.getAttribute('message') || '',
        color: t.getAttribute('color') || '',
        text: (t.textContent || '').trim().substring(0, 200),
        shadowMsg: (() => {
          try {
            const el = t.shadowRoot && t.shadowRoot.querySelector('.toast-message, .toast-content, [class*="message"]');
            return el ? el.textContent.trim().substring(0, 200) : '';
          } catch (_) { return ''; }
        })(),
      }));
      const overlay = document.querySelector('.cdk-overlay-container');
      const overlayText = overlay ? overlay.textContent.trim().substring(0, 400) : '';
      const snackText = (() => {
        for (const sel of ['.mat-mdc-snack-bar-label', '.mdc-snackbar__label', 'simple-snack-bar']) {
          const el = document.querySelector(sel);
          if (el) { const t = el.textContent.trim(); if (t) return t.substring(0, 300); }
        }
        return '';
      })();
      return {
        formPresent: !!form,
        formText: form ? form.textContent.trim().substring(0, 500) : '',
        ionToasts,
        overlayText,
        snackText,
        url: location.hash,
      };
    });
    console.log('[community-booking] Post-Confirm state:', JSON.stringify(postConfirmState));

    const SUCCESS_KEYWORDS = ['success', 'successful', 'confirmed', 'booked', 'reserved', 'created'];

    // Check ion-toast message attribute (Ionic renders toast via message attr, not text content)
    for (const t of (postConfirmState.ionToasts || [])) {
      const combined = `${t.msg} ${t.text} ${t.shadowMsg}`.toLowerCase();
      if (SUCCESS_KEYWORDS.some(kw => combined.includes(kw))) {
        console.log('[community-booking] Booking confirmed via ion-toast:', JSON.stringify(t));
        return;
      }
    }

    // Check snackbar text
    if (postConfirmState.snackText) {
      const snackLower = postConfirmState.snackText.toLowerCase();
      if (SUCCESS_KEYWORDS.some(kw => snackLower.includes(kw))) {
        console.log('[community-booking] Booking confirmed via snackbar:', postConfirmState.snackText);
        return;
      }
    }

    // Check overlay (covers mat-snackbar even if selectors differ)
    if (postConfirmState.overlayText) {
      const overlayLower = postConfirmState.overlayText.toLowerCase();
      if (SUCCESS_KEYWORDS.some(kw => overlayLower.includes(kw))) {
        console.log('[community-booking] Booking confirmed via overlay text:', postConfirmState.overlayText.substring(0, 100));
        return;
      }
    }

    // Form closed = success (Confirm dismissed the form)
    if (!postConfirmState.formPresent) {
      console.log('[community-booking] Booking form closed after Confirm — assuming success');
      return;
    }

    // Standard waitForSuccessToast as a further fallback (covers success-snackbar CSS class)
    console.log('[community-booking] Waiting for success toast (standard check)...');
    const booked = await waitForSuccessToast(12000);
    if (booked) {
      console.log('[community-booking] Community Booking confirmed via waitForSuccessToast!');
      return;
    }

    // Final check: form might have closed during the 12s wait
    const bookingFormGone = (await $$('app-reserve-booking')).length === 0;
    if (bookingFormGone) {
      console.log('[community-booking] Booking form closed during toast wait — assuming success');
      return;
    }

    throw new Error(
      postConfirmState.snackText
        ? `Community Booking — app responded: "${postConfirmState.snackText}"`
        : postConfirmState.formText
        ? `Community Booking — form still showing: "${postConfirmState.formText.substring(0, 200)}"`
        : 'Community Booking: Confirm clicked but no success detected'
    );
  });
});
