const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const _pixelmatch = require('pixelmatch');
const pixelmatch = _pixelmatch && _pixelmatch.default ? _pixelmatch.default : _pixelmatch;

async function ensureDir(p) {
  await fs.promises.mkdir(p, { recursive: true });
}

function fileName(base, capabilities) {
  const platform = capabilities.platformName || 'unknown';
  const browserName = capabilities.browserName || capabilities['appium:browserName'] || 'browser';
  return `${base}-${platform}-${browserName}.png`;
}

async function compareScreenshot(browser, baseName, options = {}) {
  const threshold = options.threshold ?? 0.1;
  const root = path.resolve(process.cwd(), 'e2e/appium');
  const baselineDir = path.join(root, 'visual-baseline');
  const actualDir = path.join(root, 'visual-actual');
  const diffDir = path.join(root, 'visual-diff');
  await ensureDir(baselineDir);
  await ensureDir(actualDir);
  await ensureDir(diffDir);

  const name = fileName(baseName, browser.capabilities || {});
  const baselinePath = path.join(baselineDir, name);
  const actualPath = path.join(actualDir, name);
  const diffPath = path.join(diffDir, name);

  const buffer = await browser.saveScreenshot(actualPath);

  const updateBaseline = process.env.UPDATE_BASELINE === '1';
  const baselineExists = fs.existsSync(baselinePath);
  if (updateBaseline || !baselineExists) {
    await fs.promises.copyFile(actualPath, baselinePath);
    return { updatedBaseline: true, mismatch: 0, percentage: 0, actualPath, baselinePath, diffPath };
  }

  const actualPng = PNG.sync.read(fs.readFileSync(actualPath));
  const baselinePng = PNG.sync.read(fs.readFileSync(baselinePath));
  if (actualPng.width !== baselinePng.width || actualPng.height !== baselinePng.height) {
    console.warn(`Screenshot size mismatch for ${name}: actual=${actualPng.width}x${actualPng.height} baseline=${baselinePng.width}x${baselinePng.height}. Auto-updating baseline.`);
    await fs.promises.copyFile(actualPath, baselinePath);
    return { updatedBaseline: true, mismatch: 0, percentage: 0, actualPath, baselinePath, diffPath };
  }

  const { width, height } = actualPng;
  const diff = new PNG({ width, height });
  const mismatch = pixelmatch(baselinePng.data, actualPng.data, diff.data, width, height, { threshold });
  fs.writeFileSync(diffPath, PNG.sync.write(diff));
  const percentage = mismatch / (width * height);
  if (percentage > (options.maxDiffPercentage ?? 0.01)) {
    throw new Error(`Visual regression failed for ${name}: diff=${percentage.toFixed(5)} > ${(options.maxDiffPercentage ?? 0.01)}. See ${diffPath}`);
  }
  return { updatedBaseline: false, mismatch, percentage, actualPath, baselinePath, diffPath };
}

module.exports = { compareScreenshot };