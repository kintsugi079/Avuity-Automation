const fs = require('fs');
const path = require('path');
const os = require('os');
const { compareScreenshot } = require('./visual');

async function ensureOrganizationSet(orgName = 'avuity') {
  try {
    // Check if we are on Organization Page
    if (!(await browser.getUrl()).includes('organization')) {
        console.log('[ensureOrganizationSet] Not on organization page, skipping');
        return;
    }

    const orgInput = await $('input[formcontrolname="organization"]');
    
    // Wait for input to appear
    try {
        await orgInput.waitForDisplayed({ timeout: 10000 });
    } catch (_) {
        console.log('[ensureOrganizationSet] Organization input did not appear within 10s');
    }

    if (await orgInput.isExisting() && await orgInput.isDisplayed()) {
      console.log(`[ensureOrganizationSet] Found organization input, setting to: ${orgName}`);
      await setValueReliable(orgInput, orgName);
      
      const form = await $('form');
      const submitBtn = await form.$('button');
      
      if (await submitBtn.isExisting()) {
        await submitBtn.click();
        await waitForLoadersToDisappear();
      }
    } else {
        console.log('[ensureOrganizationSet] Organization input not visible (likely Desktop/Auto-configured)');
    }
  } catch (e) {
    console.warn('[ensureOrganizationSet] Error:', e.message);
  }
}

async function navigateToLoginPage() {
  console.log('[navigateToLoginPage] Navigating to Login Page...');
  
  // Force logout if on home/map/tabs to ensure clean state
  const currentUrl = await browser.getUrl();
  if (currentUrl.includes('home') || currentUrl.includes('map') || currentUrl.includes('tabs')) {
        console.log('[navigateToLoginPage] Detected logged in state, clearing storage...');
        try {
            await browser.execute(async () => {
                window.localStorage.clear();
                window.sessionStorage.clear();
                if (window.indexedDB && window.indexedDB.databases) {
                    const dbs = await window.indexedDB.databases();
                    dbs.forEach(db => window.indexedDB.deleteDatabase(db.name));
                }
            });
        } catch (e) {
            console.warn('[navigateToLoginPage] Storage clear failed:', e.message);
        }
        await browser.deleteCookies();
        await browser.url('about:blank');
        await browser.pause(500);
    }

  // Check if we are already on the login page
  if ((await browser.getUrl()).includes('login')) {
      console.log('[navigateToLoginPage] Already on login page');
      const usernameInput = await $('input[formcontrolname="username"]');
      if (await usernameInput.isDisplayed()) {
          return;
      }
  }

  const current = await browser.getUrl();
  if (!current || current.startsWith('about:') || current.startsWith('data:') || current.startsWith('chrome:') || current.startsWith('edge:')) {
      await browser.url('/');
      await waitForLoadersToDisappear();
  }
  await browser.url('/#/organization?e2e=1');
  await waitForLoadersToDisappear();

  // Ensure Organization is set
  await ensureOrganizationSet(process.env.TEST_ORG || 'avuity');
  
  // Check again if we were redirected to login
  if ((await browser.getUrl()).includes('login')) {
      console.log('[navigateToLoginPage] Redirected to login page after org set');
      return;
  }

  // Wait for Native Login or Social Login buttons
  const nativeLoginSelector = "//label[contains(., 'Native Login')]";
  const socialLoginSelector = "button img[src*='office']";
  
  try {
        await browser.waitUntil(async () => {
            // Check if we got redirected to login while waiting
            if ((await browser.getUrl()).includes('login')) return true;
            
            const native = await $(nativeLoginSelector);
            const social = await $(socialLoginSelector);
            return (await native.isDisplayed()) || (await social.isDisplayed());
        }, { timeout: 10000, timeoutMsg: 'Neither Native Login nor Social Login buttons appeared' });
    } catch (e) {
        console.warn('[navigateToLoginPage] Timed out waiting for login buttons:', e.message);
    }

    // If we are on login page, we are done
  if ((await browser.getUrl()).includes('login')) return;

  // Try Native Login click
  try {
    const nativeLogin = await $(nativeLoginSelector);
    if (await nativeLogin.isDisplayed()) {
       console.log('[navigateToLoginPage] Clicking Native Login...');
       await nativeLogin.click();
       await waitForLoadersToDisappear();
    } else {
       console.warn('[navigateToLoginPage] Native Login not visible, checking if we are already redirected...');
    }
  } catch (_) {
    // If not on login page and click failed, force navigation
    if (!(await browser.getUrl()).includes('login')) {
        console.warn('[navigateToLoginPage] Error clicking Native Login, attempting force navigation...');
        await browser.url('/#/login?e2e=1');
    }
  }

  await waitForLoadersToDisappear();
  
  // Handle potential app-organization overlay
  try {
     const orgPage = await $('app-organization');
     if (await orgPage.isExisting() && await orgPage.isDisplayed()) {
        console.log('[navigateToLoginPage] Hiding app-organization overlay');
        await browser.execute((el) => el.style.display = 'none', orgPage);
     }
  } catch (_) {}

  // Wait for Login Page to load
  try {
      await browser.waitUntil(async () => (await browser.getUrl()).includes('login'), { timeout: 60000 });
  } catch (_) {
      console.warn('[navigateToLoginPage] URL did not change to login, force navigating...');
      await browser.url('/#/login?e2e=1');
      await waitForLoadersToDisappear();
  }
}

async function setValueReliable(target, value, opts = {}) {
  const timeout = opts.timeoutMs ?? 20000;
  const expected = String(value ?? '');
  const el = typeof target === 'string' ? await $(target) : target;
  await el.waitForExist({ timeout });
  await el.waitForDisplayed({ timeout });
  try { await el.scrollIntoView(); } catch (_) {}
  for (let attempt = 0; attempt < 3; attempt++) {
    try { await el.click(); } catch (_) {}
    try { await el.clearValue(); } catch (_) {}
    try { await el.setValue(expected); } catch (_) {}
    try { await browser.keys('Tab'); } catch (_) {}
    try {
      const v = await el.getValue();
      if (String(v ?? '') === expected) return true;
    } catch (_) {}

    try {
      try { await el.click(); } catch (_) {}
      try { await el.clearValue(); } catch (_) {}
      for (const ch of expected) {
        await el.addValue(ch);
        await browser.pause(25);
      }
      try { await browser.keys('Tab'); } catch (_) {}
      const v = await el.getValue();
      if (String(v ?? '') === expected) return true;
    } catch (_) {}

    try {
      await browser.execute((element, val) => {
        if (!element) return;
        element.focus();
        element.value = val;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
        element.dispatchEvent(new Event('blur', { bubbles: true }));
      }, el, expected);
      const v = await el.getValue();
      if (String(v ?? '') === expected) return true;
    } catch (_) {}

    await browser.pause(250);
  }
  const got = await el.getValue().catch(() => '');
  throw new Error(`Failed to set value. expected=${expected} actual=${String(got ?? '')}`);
}

async function ensureLoggedIn() {
  console.log('[ensureLoggedIn] Starting login flow...');
  await navigateToLoginPage();

  // Check for username input
  let usernameInput = await $('input[formcontrolname="username"]');
  try {
    await usernameInput.waitForDisplayed({ timeout: 20000 });
  } catch (_) {
    console.warn('[ensureLoggedIn] Username input not found, refreshing...');
    await browser.refresh();
    await waitForLoadersToDisappear();
    usernameInput = await $('input[formcontrolname="username"]');
    await usernameInput.waitForDisplayed({ timeout: 20000 });
  }
  
  if (await usernameInput.isDisplayed()) {
    const uname = process.env.TEST_USERNAME || 'autotest';
    const pword = process.env.TEST_PASSWORD || '123456'; // Default password if not set
    
    // Ensure app-organization is gone (prevent overlay issues)
    try {
        const orgPage = await $('app-organization');
        if (await orgPage.isExisting() && await orgPage.isDisplayed()) {
           await browser.execute((el) => el.style.display = 'none', orgPage);
        }
    } catch (_) {}
    
    // Take screenshot before typing
    // await compareScreenshot(browser, 'login-page', { threshold: 0.1 });
    
    try {
      const password = await $('input[formcontrolname="password"]');
      const submit = await $('button[type="submit"]'); // Adjust selector if needed
      
      console.log(`[ensureLoggedIn] Filling credentials for user: ${uname}`);
      await setValueReliable(usernameInput, uname);
      await setValueReliable(password, pword);
      
      // Wait a bit for validation
      await browser.pause(500);
      
      // Find the actual submit button (might be "Log In" or arrow icon)
      // Based on login.page.html: <button type="submit" ...>Log In</button>
      // Or <button (click)="onSubmit()">
      
      // Let's try finding the button by text "Log In" if submit type fails
      let loginBtn = await $('//button[contains(., "Log In")]');
      if (!await loginBtn.isExisting()) {
          loginBtn = await $('button[type="submit"]');
      }
      
      if (await loginBtn.isExisting()) {
          await loginBtn.click();
      } else {
          // Fallback: hit Enter
          await browser.keys('Enter');
      }
      
    } catch (e) {
      console.warn('[ensureLoggedIn] Login form fill failed:', e.message);
    }
    
    // Wait for login to complete
    await browser.waitUntil(async () => {
       const url = await browser.getUrl();
       return !url.includes('login') && !url.includes('organization');
    }, { timeout: 60000, timeoutMsg: 'Login failed or timed out (URL did not change)' });
    
    console.log('[ensureLoggedIn] Login successful!');
  } else {
      throw new Error('[ensureLoggedIn] Could not find username input on Login Page');
  }
}

async function waitForLoadersToDisappear(timeoutMs = 120000) {
  try {
    const loader = await $('ion-progress-bar');
    if (await loader.isExisting()) {
      console.warn('[waitForLoadersToDisappear] ion-progress-bar exists, waiting...');
      try {
        await loader.waitForDisplayed({ timeout: timeoutMs, reverse: true });
        console.warn('[waitForLoadersToDisappear] ion-progress-bar disappeared');
      } catch (e) {
         console.warn('[waitForLoadersToDisappear] ion-progress-bar still visible after timeout:', e.message);
      }
    }
  } catch (_) {}
}


async function waitForModalLoadersToDisappear(timeoutMs = 120000) {
  try {
    const loader = await $('ion-modal ion-progress-bar');
    console.warn('[waitForModalLoadersToDisappear] ion-progress-bar exists');
    if (await loader.isExisting()) {
      try {
        await loader.waitForDisplayed({ timeout: timeoutMs, reverse: true });
      } catch (_) {
         console.warn('[waitForModalLoadersToDisappear] ion-progress-bar still visible after timeout');
      }
    }
  } catch (_) {}
}

async function findButton(selectors, timeoutMs = 3000, mode = 'displayed') {
  const list = Array.isArray(selectors)
    ? selectors
    : String(selectors).split(',').map(s => s.trim()).filter(Boolean);
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    for (const sel of list) {
      try {
        const el = sel.startsWith('//') ? await browser.$(`xpath=${sel}`) : await $(sel);
        const exists = await el.isExisting();
        if (!exists) continue;
        const meetsMode = mode === 'displayed' ? await el.isDisplayed() : true;
        if (!meetsMode) continue;
        const remaining = Math.max(0, end - Date.now());
        try {
          await browser.waitUntil(async () => (await el.getAttribute('disabled')) === null, { timeout: remaining, interval: 200 });
          return el;
        } catch (_) {
            console.warn('[findButton] element still disabled after timeout, skipping selector:', sel);
        }
      } catch (_) {}
    }
    await browser.pause(200);
  }
  return false;
}

async function fillField(name, value) {
  const selectors = [
    `input[formcontrolname="${name}"]`,
    `input[placeholder="${name}"]`,
    `mat-single-select[labelkey="${name}"]`,
    `mat-search-select[labelkey="${name}"]`
  ];
  let input;
  for (const sel of selectors) {
    const el = await $(sel);
    if (await el.isExisting()) {
      input = el;
      break;
    }
  }
  if (await input.isExisting() && await input.isEnabled()) {
    const tag = (await input.getTagName() || '').toLowerCase();
    if (tag.includes('mat-single-select') || tag.includes('mat-search-select')) {
      try {
        const hasOverlay = (await $$('mat-option')).length > 0;
        if (hasOverlay) {
          await $('body').click();
          await browser.keys('Escape');
        }
        console.warn('[fillField]  escape', name, value);
      } catch (_) {}
      //await input.scrollIntoView();
      //await input.click();
      //await browser.waitUntil(async () => (await $$('mat-option')).length > 0, { timeout: 8000, interval: 200 });
      let chosen = null;
      const opts = await $$('mat-option');
      for (const opt of opts) {
        try {
          const span = await opt.$('span');
          const txt = await span.getText();
          if (txt && txt.includes(value)) { chosen = opt; break; }
        } catch (_) {}
      }
      if (!chosen && opts.length) chosen = opts[0];
      if (chosen) {
        await chosen.click();
        console.warn('[fillField] selected option:', name, value);
      }
    } else {
      await input.scrollIntoView();
      await input.click();
      await setValueReliable(input, value);
      console.warn('[fillField] filled input with value:', name, value);
    }
  }

  //const v = await input.getValue();
  //if (String(v || '') === String(value || '')) return true;
  /*const matSelect = await $(`mat-select[formcontrolname="${name}"]`);
  if (await matSelect.isExisting() && await matSelect.isEnabled()) {
    await matSelect.click();
    await browser.waitUntil(async () => (await $$('mat-option')).length > 0, { timeout: 8000, interval: 200 });
    let option = await browser.$(`xpath=//mat-option//span[contains(., "${value}")]`);
    if (!(await option.isExisting())) {
      const opts = await $$('mat-option');
      if (opts.length) option = opts[0];
    }
    if (await option.isExisting()) {
      await option.click();
      return true;
    }
  }
  const ionSelect = await $(`ion-select[formcontrolname="${name}"]`);
  if (await ionSelect.isExisting() && await ionSelect.isEnabled()) {
    await ionSelect.click();
    await browser.waitUntil(async () => (await $$('ion-popover')).length > 0 || (await $$('ion-alert')).length > 0, { timeout: 8000, interval: 200 });
    let chosen = null;
    const popOpts = await browser.$$(`xpath=//ion-select-popover//ion-item//button | //ion-popover//ion-item//button | //ion-alert//button`);
    for (const btn of popOpts) {
      const txt = await btn.getText();
      if (txt && txt.includes(value)) { chosen = btn; break; }
    }
    if (!chosen && popOpts.length) chosen = popOpts[0];
    if (chosen) {
      await chosen.click();
      return true;
    }
  }
  try {
    const tmpJsonPath = path.join(os.tmpdir(), 'avuity-appium-tabular.json');
    let rows = [];
    try {
      rows = JSON.parse(fs.readFileSync(tmpJsonPath, 'utf-8') || '[]');
    } catch (_) {
      rows = [];
    }
    rows.push({
      suite: 'Map booking',
      test: 'General Admission on map',
      status: 'NOTE',
      durationMs: 0,
      error: `Failed to fill ${name} with ${value}`
    });
    fs.writeFileSync(tmpJsonPath, JSON.stringify(rows, null, 2));
  } catch (_) {}*/
  return true;
}

async function waitForMapRenderedCompletely(timeoutMs = 120000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const viewport = await $('.ol-viewport');
      if (!(await viewport.isExisting())) { await browser.pause(500); continue; }
      if (!(await viewport.isDisplayed())) { await browser.pause(500); continue; }
      const canvases = await $$('div.ol-viewport canvas');
      if (!canvases || canvases.length === 0) { await browser.pause(500); continue; }
      let nonZero = true;
      for (const c of canvases) {
        const size = await c.getSize();
        if ((size.width || 0) === 0 || (size.height || 0) === 0) { nonZero = false; break; }
      }
      if (!nonZero) { await browser.pause(500); continue; }
      try {
        const ionBar = await $('ion-progress-bar');
        if (await ionBar.isExisting() && await ionBar.isDisplayed()) { await browser.pause(500); continue; }
      } catch (_) {}
      try {
        const matSpin = await $('mat-progress-spinner');
        if (await matSpin.isExisting() && await matSpin.isDisplayed()) { await browser.pause(500); continue; }
      } catch (_) {}
      return true;
    } catch (_) {
      await browser.pause(500);
    }
  }
  return false;
}


async function waitForSuccessToast(timeoutMs = 15000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const containers = await $$('.cdk-overlay-container .mat-mdc-snack-bar-container');
      if (containers.length) {
        const container = containers[0];
        const cls = (await container.getAttribute('class')) || '';
        if (cls.includes('success-snackbar')) return true;
        try {
          const label = await container.$('.mat-mdc-snack-bar-label');
          if (await label.isExisting()) {
            const text = ((await label.getText()) || '').toLowerCase();
            if (text.includes('success') || text.includes('successful')) return true;
          }
        } catch (_) {}
        try {
          const mdcLabel = await container.$('.mdc-snackbar__label');
          if (await mdcLabel.isExisting()) {
            const text = ((await mdcLabel.getText()) || '').toLowerCase();
            if (text.includes('success') || text.includes('successful')) return true;
          }
        } catch (_) {}
      }
      try {
        const simple = await $('simple-snack-bar');
        if (await simple.isExisting()) {
          const text = ((await simple.getText()) || '').toLowerCase();
          if (text.includes('success') || text.includes('successful')) return true;
        }
      } catch (_) {}
      try {
        const ion = await $('ion-toast');
        if (await ion.isExisting()) {
          try {
            const msg = await ion.shadow$('div');
            const text = ((await msg.getText()) || '').toLowerCase();
            if (text.includes('success') || text.includes('successful')) return true;
          } catch (_) {}
        }
      } catch (_) {}
    } catch (_) {}
    await browser.pause(250);
  }
  return false;
}

async function safeClick(el) {
  try {
    await el.click();
  } catch (_) {
    // Fallback: JS click bypasses ion-footer / element click intercepted errors
    await browser.execute((e) => e.click(), el);
  }
}

async function chooseDates(pickIndex = 3) {
  await browser.waitUntil(async () => {
    return (await $$('mat-calendar, .mat-calendar')).length > 0;
  }, { timeout: 5000, timeoutMsg: 'Date picker did not appear' });

  await waitForModalLoadersToDisappear();

  // Deselect any already-selected cells (calendar may carry over previous selection)
  const greenCells = await $$('button.mat-calendar-body-cell.cal-selected');
  console.log('greenCells', greenCells.length);
  for (const cell of greenCells) {
    await safeClick(cell);
  }

  await browser.waitUntil(async () => {
    const dayCells = await $$('button.mat-calendar-body-cell:not(button.mat-calendar-body-disabled)');
    return dayCells.length > 0;
  }, { timeout: 5000, timeoutMsg: 'No selectable date found' });
  const dayCells = await $$('button.mat-calendar-body-cell:not(button.mat-calendar-body-disabled)');
  const idx = Math.min(Math.max(0, pickIndex), dayCells.length - 1);
  // Use safeClick: ion-footer can intercept clicks at the bottom of the calendar
  await safeClick(dayCells[idx]);
}

async function chooseDatesAndConfirm(pickIndex = 3) {
  await chooseDates(pickIndex);
  const dateDoneBtn = await findButton(['button*=Done'], 5000, 'displayed');
  if (!dateDoneBtn) {
    throw new Error('"dateDoneBtn" button not found');
  }else{
    await dateDoneBtn.click();
    await browser.waitUntil(async () => {
      return (await $$('mat-datepicker, .mat-datepicker-popup, [data-testid="date-picker"]')).length === 0;
    }, { timeout: 5000, timeoutMsg: 'Date picker did not close' });
  }
}

async function addMouseTooltip() {
  await browser.execute(() => {
    const tooltip = document.createElement('div');
    tooltip.id = 'mouse-tooltip';
    tooltip.style.position = 'fixed';
    tooltip.style.background = 'rgba(0,0,0,0.8)';
    tooltip.style.color = '#fff';
    tooltip.style.padding = '4px 8px';
    tooltip.style.borderRadius = '4px';
    tooltip.style.fontSize = '12px';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.zIndex = '9999';
    tooltip.style.display = 'none';
    document.body.appendChild(tooltip);

    document.addEventListener('mousemove', (e) => {
      tooltip.style.left = `${e.clientX + 10}px`;
      tooltip.style.top = `${e.clientY + 10}px`;
      tooltip.innerText = `X: ${e.clientX}, Y: ${e.clientY}`;
      tooltip.style.display = 'block';
    });
  });
}

async function clickAtPoint(x, y) {
  await browser.performActions([{
    type: 'pointer',
    id: 'mouse1',
    parameters: { pointerType: 'mouse' },
    actions: [
      { type: 'pointerMove', duration: 0, x: x, y: y },
      { type: 'pointerDown', button: 0 },
      { type: 'pointerUp', button: 0 }
    ]
  }]);
}

function isGreen(r, g, b) {
  // Matches 'Green' status color: rgba(92, 174, 114, 0.8) blended on white
  // Expected values approx: R=125, G=190, B=142
  return (
    r > 100 && r < 150 &&
    g > 160 && g < 210 &&
    b > 120 && b < 170
  );
}

function isRed(r, g, b) {
  return (
    g < 100 &&      // strong red channel
    r > 150 &&
    b < 100
  );
}

async function findAndClickGreenPixel(timeout = 20000) {
  // Retry finding green pixels
  let x = 0, y = 0;
  let foundGreen = false;
  const startTime = Date.now();
  let canvas;
  
  while (Date.now() - startTime < timeout) {
    canvas = await browser.$('canvas');
    if (!await canvas.isExisting()) {
      await browser.pause(500);
      continue;
    }

    // Sample the canvas to find a green-ish pixel
    let imageData;
    try {
      imageData = await browser.execute((canvasEl) => {
        const ctx = canvasEl.getContext('2d');
        return ctx.getImageData(0, 0, canvasEl.width, canvasEl.height);
      }, canvas);
    } catch (e) {
      if (e.message.includes('stale element reference')) {
        console.warn('Stale element reference encountered, retrying...');
        await browser.pause(500);
        continue;
      }
      throw e;
    }

    const data = imageData.data; 
    const width = imageData.width;
    const height = imageData.height;
    let sumX = 0, sumY = 0, count = 0;
    
    for (let py = 0; py < height; py += 3) { // Optimization: step by 3 pixels
      for (let px = 0; px < width; px += 3) {
        const i = (py * width + px) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        if (isGreen(r, g, b)) {
          sumX += px;
          sumY += py;
          count++;
          console.log(`Green pixel found: ${r}, ${g}, ${b}, ${a}`);
          // Break inner loop after finding one point to be faster? 
          // The original code was accumulating to find center, let's stick to accumulating
          // but if we want just *any* point we could break. 
          // The user's snippet shows 'break' inside the loop after first match
          // which implies they just want the FIRST green pixel found in this iteration.
          break; 
        }
      }
      if (sumX !== 0) break; // Break outer loop if we found something
    }

    if (count > 0) {
      console.log(`Found ${count} green pixels.`);
      x = Math.round(sumX / count);
      y = Math.round(sumY / count);
      foundGreen = true;
      break;
    }

    await browser.pause(1000);
  }

  if (!foundGreen) {
      throw new Error(`No green area found on map to click after ${timeout/1000} seconds.`);
  }

  const location = await canvas.getLocation();
  console.log('Canvas location:', location);
  const clickX = Math.round(location.x + x);
  const clickY = Math.round(location.y + y);
  
  return { x: clickX, y: clickY };
}

async function findBookNowButton(timeoutMs = 15000) {
  const selectors = [
    'button[type="submit"]',
    '//button[contains(., "Book Now")]',
    '//button[contains(., "Book")]',
    '//span[contains(., "Book Now")]/parent::button'
  ];
  return await findButton(selectors, timeoutMs, 'displayed');
}

module.exports = {
  findBookNowButton,
  navigateToLoginPage,
  ensureLoggedIn,
  ensureOrganizationSet,
  waitForLoadersToDisappear,
  findButton,
  fillField,
  setValueReliable,
  waitForMapRenderedCompletely,
  waitForSuccessToast,
  waitForModalLoadersToDisappear,
  chooseDatesAndConfirm,
  chooseDates,
  addMouseTooltip,
  clickAtPoint,
  isGreen,
  isRed,
  findAndClickGreenPixel
};
