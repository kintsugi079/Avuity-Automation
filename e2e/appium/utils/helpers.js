const fs = require('fs');
const path = require('path');
const os = require('os');
const { compareScreenshot } = require('./visual');

async function ensureLoggedIn() {
  await browser.url('#/organization?e2e=1');
  try {
    const nativeLogin = await $("//label[contains(., 'Native Login')]");
    //await nativeLogin.waitForExist({ timeout: 30000 });
    await nativeLogin.click();
  } catch (_) {
    await browser.url('/#/login?e2e=1');
  }
  let existsDom = (await $$('input[formcontrolname="username"]')).length > 0;
  if (!existsDom) {
    await browser.url('/#/login?e2e=1');
    await browser.waitUntil(async () => (await $$('input[formcontrolname="username"]')).length > 0, { timeout: 60000 });
    existsDom = true;
  }
  if (existsDom) {
    const uname = process.env.TEST_USERNAME;
    const pword = process.env.TEST_PASSWORD;
    await compareScreenshot(browser, 'native-login', { threshold: 0.1, maxDiffPercentage: 0.72 });
    try {
      const username = await $('input[formcontrolname="username"]');
      const password = await $('input[formcontrolname="password"]');
      const submit = await $('button[type="submit"]');
      await username.waitForExist({ timeout: 60000 });
      await password.waitForExist({ timeout: 60000 });
      await submit.waitForExist({ timeout: 60000 });
      await username.setValue(uname);
      await password.setValue(pword);
      await submit.click();
    } catch (_) {}
    await browser.waitUntil(async () => (await $$('input[formcontrolname="username"]')).length === 0, { timeout: 60000 });
  }
}

async function waitForLoadersToDisappear(timeoutMs = 120000) {
  try {
    const loader = await $('ion-progress-bar');
    console.warn('[waitForLoadersToDisappear] ion-progress-bar exists');
    if (await loader.isExisting()) {
      try {
        await loader.waitUntil(async () => await loader.getAttribute('class').then(cls => cls.includes('invisible')), { timeout: timeoutMs, interval: 2000, timeoutMsg: 'ion-progress-bar still visible after timeout' });
        //await loader.waitForDisplayed({ timeout: timeoutMs, reverse: true });
      } catch (_) {
         console.warn('[waitForLoadersToDisappear] ion-progress-bar still visible after timeout');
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
      try {
        await input.setValue(value);
      } catch (_) {
        await input.addValue(value);
      }
      await browser.execute((el, val) => {
        try {
          if (!el) return;
          el.value = val;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (_) {}
      }, input, value);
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

async function chooseDates(pickIndex = 3) {
  await browser.waitUntil(async () => {
    return (await $$('mat-calendar, .mat-calendar')).length > 0;
  }, { timeout: 5000, timeoutMsg: 'Date picker did not appear' });
  
  await waitForModalLoadersToDisappear();

  // Look for any green-colored cell inside the calendar and click it
  const greenCells = await $$('button.mat-calendar-body-cell.cal-selected');
  console.log('greenCells', greenCells.length);
  for (const cell of greenCells) {
      await cell.click();
  }
  
  await browser.waitUntil(async () => {
    const dayCells = await $$('button.mat-calendar-body-cell:not(button.mat-calendar-body-disabled)');
    return dayCells.length > 0;
  }, { timeout: 5000, timeoutMsg: 'No selectable date found' });
  const dayCells = await $$('button.mat-calendar-body-cell:not(button.mat-calendar-body-disabled)');
  const idx = Math.min(Math.max(0, pickIndex), dayCells.length - 1);
  await dayCells[idx].click();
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

module.exports = {
  ensureLoggedIn,
  waitForLoadersToDisappear,
  findButton,
  fillField,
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
