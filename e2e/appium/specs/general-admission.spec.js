const {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  findButton,
  waitForModalLoadersToDisappear,
  waitForSuccessToast,
  waitForMapRenderedCompletely
} = require('../utils/helpers');

describe('General Admission', () => {
  it('should login and navigate to Map via the sidebar menu', async () => {
    await ensureLoggedIn();
    await waitForLoadersToDisappear();
    await browser.pause(2000);

    // Click the "Map Booking" item in the desktop sidebar nav.
    // The sidebar nav uses <a> tags with <span> text inside ion-menu (may be in shadow DOM).
    // We use JS to find and click the element to pierce any shadow DOM boundaries.
    console.log('[GA] Looking for Map Booking menu item in sidebar...');

    // Diagnostic: dump all anchor texts and hrefs visible in the document
    try {
      const anchors = await browser.execute(() => {
        const all = Array.from(document.querySelectorAll('a'));
        return all.map(a => ({ text: a.textContent.trim().slice(0, 50), href: (a.getAttribute('href') || '').slice(0, 80) }));
      });
      console.log('[GA] All anchors on page:', JSON.stringify(anchors));
    } catch (_) {}

    const clicked = await browser.waitUntil(async () => {
      // JS click: find <a> whose text content includes "Map Booking" and click it
      try {
        const found = await browser.execute(() => {
          const anchors = Array.from(document.querySelectorAll('nav a, ion-menu a, a'));
          const target = anchors.find(a => {
            const txt = (a.textContent || '').trim();
            return txt === 'Map Booking' || txt.includes('Map Booking');
          });
          if (target) { target.click(); return true; }
          return false;
        });
        if (found) return true;
      } catch (_) {}
      return false;
    }, { timeout: 15000, timeoutMsg: 'Map Booking menu item not found or not clickable in sidebar' });

    // Wait until URL includes "map"
    await browser.waitUntil(async () => (await browser.getUrl()).includes('map'),
      { timeout: 15000, timeoutMsg: 'Did not navigate to map page after clicking sidebar menu item' });

    await waitForLoadersToDisappear();
    await waitForMapRenderedCompletely();
    await browser.pause(2000);
    console.log('[GA] Map page loaded via sidebar navigation.');
  });

  it('should find and click the General Admission button and complete a booking', async () => {
    // Ensure map is fully rendered before looking for the GA button
    await waitForLoadersToDisappear();
    await waitForMapRenderedCompletely();
    await browser.pause(2000);

    // Diagnostic: dump all button classes/text via JS (same approach that worked for anchors)
    try {
      const btnInfo = await browser.execute(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        return btns.map(b => ({
          cls: (b.getAttribute('class') || '').slice(0, 100),
          txt: (b.textContent || '').trim().slice(0, 40),
          tooltip: b.getAttribute('ng-reflect-message') || b.getAttribute('aria-label') || b.getAttribute('title') || ''
        }));
      });
      console.log('[GA] Buttons on map page:', JSON.stringify(btnInfo));
    } catch (e) {
      console.log('[GA] Button dump failed:', e.message);
    }

    // Find the General Admission button via JS first (most reliable)
    console.log('[GA] Looking for General Admission button...');
    const gaButton = await browser.waitUntil(async () => {
      // JS-based find: button whose class includes "bottom-10" and "right-8"
      try {
        const el = await browser.execute(() => {
          const btns = Array.from(document.querySelectorAll('button'));
          return btns.find(b => {
            const cls = b.getAttribute('class') || '';
            return cls.includes('bottom-10') && cls.includes('right-8');
          }) || null;
        });
        if (el) return el;
      } catch (_) {}
      // WebDriver selectors as fallback
      try {
        const el = await $('button[ng-reflect-message="General Admission"]');
        if (await el.isExisting() && await el.isDisplayed()) return el;
      } catch (_) {}
      try {
        const els = await browser.$$('xpath=//button[contains(@class,"bottom-10") and contains(@class,"right-8")]');
        for (const el of els) {
          if (await el.isExisting()) return el;
        }
      } catch (_) {}
      try {
        const els = await browser.$$('xpath=//button[.//*[local-name()="path" and contains(@d,"M280-280h280")]]');
        for (const el of els) {
          if (await el.isExisting()) return el;
        }
      } catch (_) {}
      return null;
    }, { timeout: 20000, timeoutMsg: 'General Admission button not found on the map page' });

    console.log('[GA] Clicking General Admission button...');
    try { await gaButton.click(); } catch (_) { await browser.execute((el) => el.click(), gaButton); }

    // Wait for the GA modal to open
    console.log('[GA] Waiting for GA modal...');
    await browser.waitUntil(async () => {
      try { if (await (await $('ion-modal.map-ga-web')).isExisting()) return true; } catch (_) {}
      try { if (await (await $('app-general-admission')).isExisting()) return true; } catch (_) {}
      try {
        const lbl = await browser.$('xpath=//ion-item//ion-label[contains(., "Dates") or contains(., "dates")]');
        if (await lbl.isExisting()) return true;
      } catch (_) {}
      return false;
    }, { timeout: 15000, timeoutMsg: 'General Admission modal did not open after clicking the GA button' });

    await waitForModalLoadersToDisappear();
    await browser.pause(500);

    // Click "Choose Date" in the GA modal
    console.log('[GA] Clicking Choose Dates button in GA modal...');
    const chooseDatesBtn = await findButton(
      ['ion-button*=Choose', '//ion-button[contains(.,"Choose")]', '//ion-button[contains(.,"Date")]'],
      10000,
      'displayed'
    );
    if (!chooseDatesBtn) throw new Error('"Choose Dates" button not found in the GA modal');
    try { await chooseDatesBtn.click(); } catch (_) { await browser.execute((el) => el.click(), chooseDatesBtn); }

    // Wait for GA date picker calendar (opens in an ion-popover, NOT ion-modal).
    // Use browser.execute throughout — WebDriver's $$ endpoint hangs on Ionic popover shadow DOM.
    console.log('[GA] Waiting for GA date picker calendar cells...');
    await browser.waitUntil(async () => {
      const count = await browser.execute(() =>
        document.querySelectorAll('button.mat-calendar-body-cell').length
      );
      return count > 0;
    }, { timeout: 30000, timeoutMsg: 'Date picker calendar cells did not appear in GA popover' });

    await browser.pause(500);

    // Pick and click the first available future date entirely via JS
    console.log('[GA] Picking an available future date via JS...');
    const pickedDateText = await browser.execute((todayDay) => {
      for (let monthTry = 0; monthTry < 3; monthTry++) {
        if (monthTry > 0) {
          const nextBtn = document.querySelector('button.mat-calendar-next-button');
          if (nextBtn) nextBtn.click();
          // synchronous — Angular will update on next tick, but we try immediately
        }
        const periodBtn = document.querySelector('button.mat-calendar-period-button');
        const periodText = periodBtn ? periodBtn.textContent.trim().toUpperCase() : '';
        const now = new Date();
        const shortMonth = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
        const isCurrentMonth = periodText.includes(shortMonth) && periodText.includes(String(now.getFullYear()));

        const cells = Array.from(document.querySelectorAll('button.mat-calendar-body-cell'));
        for (const cell of cells) {
          const cls = cell.getAttribute('class') || '';
          if (cls.includes('mat-calendar-body-disabled') || cls.includes('cal-full-highlight') ||
              cls.includes('cal-red') || cls.includes('mat-calendar-body-out-range')) continue;
          if (isCurrentMonth) {
            const n = parseInt((cell.textContent || '').trim(), 10);
            if (!isNaN(n) && n <= todayDay) continue;
          }
          cell.click();
          return (cell.textContent || '').trim();
        }
      }
      return null;
    }, new Date().getDate());

    if (!pickedDateText) throw new Error('No available future date found in GA calendar across 3 months');
    console.log('[GA] Clicked available date:', pickedDateText);
    // Wait for Angular to process the date selection and enable the Done button
    await browser.pause(1500);

    // Click "Done" — use findButton which retries until the button is no longer disabled
    console.log('[GA] Clicking Done...');
    const doneBtn = await findButton(
      [
        '//button[normalize-space(.)="Done" and not(@disabled)]',
        '//button[contains(.,"Done")]',
        'button*=Done'
      ],
      8000,
      'displayed'
    );
    if (!doneBtn) throw new Error('"Done" button not found or still disabled after selecting a date');
    try { await doneBtn.click(); } catch (_) { await browser.execute((el) => el.click(), doneBtn); }
    await browser.pause(500);

    // Click "Book Now" in the GA modal footer
    console.log('[GA] Clicking Book Now...');
    const bookNowBtn = await findButton(
      [
        'app-general-admission ion-footer button',
        '//app-general-admission//ion-footer//button',
        '//ion-modal[contains(@class,"map-ga-web")]//ion-footer//button',
      ],
      15000,
      'displayed'
    );
    if (!bookNowBtn) throw new Error('"Book Now" button not found or still disabled in GA modal footer');
    try { await bookNowBtn.click(); } catch (_) { await browser.execute((el) => el.click(), bookNowBtn); }

    // Verify success toast
    console.log('[GA] Waiting for success toast...');
    const booked = await waitForSuccessToast(15000);
    if (!booked) {
      let actualText = '';
      try {
        const toastEl = await $('.mat-mdc-snack-bar-label, .mdc-snackbar__label, simple-snack-bar');
        if (await toastEl.isExisting()) actualText = (await toastEl.getText()) || '';
      } catch (_) {}
      throw new Error(actualText ? `GA failed — app showed: "${actualText}"` : 'GA success toast did not appear after clicking Book Now');
    }
    console.log('[GA] General Admission booked successfully!');
  });
});
