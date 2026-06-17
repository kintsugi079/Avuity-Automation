const fs = require('fs');
const path = require('path');
const os = require('os');

const NOISE_PATTERNS = [
  /favicon\.ico/i,
  /login\.microsoftonline\.com/i,
  /live\.com/i,
  /login\.windows\.net/i,
  /microsoftonline\.com/i,
  /404 \(Not Found\)/i,
];

async function collectBrowserConsoleErrors(sinceMs) {
  try {
    if (!global.browser || typeof browser.getLogs !== 'function') return { count: 0, text: '' };
    const entries = await browser.getLogs('browser');
    const arr = Array.isArray(entries) ? entries : [];
    const filtered = arr.filter(e => {
      const ts = typeof e.timestamp === 'number' ? e.timestamp : 0;
      if (sinceMs && ts && ts < sinceMs) return false;
      const level = String(e.level || '').toLowerCase();
      if (!level.includes('severe') && !level.includes('error')) return false;
      const msg = String(e.message || '');
      if (NOISE_PATTERNS.some(pattern => pattern.test(msg))) return false;
      return true;
    });
    const lines = filtered
      .map(e => {
        const level = String(e.level || '').toUpperCase();
        const msg = String(e.message || '').replace(/\s+/g, ' ').trim();
        return (level ? `[${level}] ` : '') + msg;
      })
      .filter(Boolean);
    const joined = lines.join(' | ');
    const maxLen = 800;
    return {
      count: filtered.length,
      text: joined.length > maxLen ? (joined.slice(0, maxLen - 3) + '...') : joined
    };
  } catch (_) {
    return { count: 0, text: '' };
  }
}

// Load env vars before config export
const envPath = path.resolve(process.cwd(), 'e2e/appium/.env');
try {
  const envStr = fs.readFileSync(envPath, 'utf-8');
  envStr.split(/\r?\n/).forEach(line => {
    const i = line.indexOf('=');
    if (i > 0) {
      const key = line.slice(0, i).trim();
      const val = line.slice(i + 1).trim();
      if (key) process.env[key] = process.env[key] || val;
    }
  });
} catch (_) {}

exports.config = {
  runner: 'local',
  specs: [
    './specs/login.spec.js',
    './specs/regular-booking.spec.js',
    './specs/map-booking.spec.js',
    './specs/favorite-booking.spec.js',
    './specs/favorite-book-now.spec.js',
    './specs/general-admission.spec.js',
    './specs/community-booking.spec.js',
    './specs/community-calendar-booking.spec.js',
  ],
  // Run sequentially by default to preserve spec order, override via MAX_INSTANCES if needed
  maxInstances: 1,
  logLevel: 'warn',
  outputDir: path.resolve(process.cwd(), 'e2e/appium/logs'),
  baseUrl: process.env.TEST_URL,
  waitforTimeout: 30000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  automationProtocol: 'webdriver',
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: { ui: 'bdd', timeout: 240000 },
  onPrepare() {
    const envPath = path.resolve(process.cwd(), 'e2e/appium/.env');
    try {
      const envStr = fs.readFileSync(envPath, 'utf-8');
      envStr.split(/\r?\n/).forEach(line => {
        const i = line.indexOf('=');
        if (i > 0) {
          const key = line.slice(0, i).trim();
          const val = line.slice(i + 1).trim();
          if (key) process.env[key] = process.env[key] || val;
        }
      });
    } catch (_) {}

    console.log('TEST_URL', process.env.TEST_URL);
   
     
    const reportsDir = path.resolve(process.cwd(), 'e2e/appium/reports');
    fs.mkdirSync(reportsDir, { recursive: true });

    const tmpJsonPath = path.join(os.tmpdir(), 'avuity-appium-tabular.json');
    try { fs.unlinkSync(tmpJsonPath); } catch (_) {}
    fs.writeFileSync(tmpJsonPath, JSON.stringify([]));

    const visualDiffDir = path.resolve(process.cwd(), 'e2e/appium/visual-diff');
    fs.rmSync(visualDiffDir, { recursive: true, force: true });
    fs.mkdirSync(visualDiffDir, { recursive: true });
  },
  async after() {
    // Give Chrome 1.5 s to flush and shut down cleanly before the next spec
    // starts a new session. Prevents ChromeDriver from timing out on session
    // creation when the previous process hasn't fully released its port yet.
    await new Promise(resolve => setTimeout(resolve, 1500));
  },
  beforeTest() {
    try {
      if (global.browser) browser.__avuityConsoleSinceMs = Date.now() - 2000;
    } catch (_) {}
  },
  async afterTest(test, context, result) {
    const tmpJsonPath = path.join(os.tmpdir(), 'avuity-appium-tabular.json');
    let rows = [];
    try {
      rows = JSON.parse(fs.readFileSync(tmpJsonPath, 'utf-8') || '[]');
    } catch (_) {
      rows = [];
    }
    const errMsg = result.error ? String(result.error.message || result.error) : '';
    const sinceMs = global.browser && typeof browser.__avuityConsoleSinceMs === 'number' ? browser.__avuityConsoleSinceMs : 0;
    const consoleInfo = await collectBrowserConsoleErrors(sinceMs);
    rows.push({
      suite: String(test.parent || ''),
      test: String(test.title || ''),
      status: result.passed ? 'PASS' : 'FAIL',
      durationMs: Number(result.duration || 0),
      error: errMsg.length > 300 ? (errMsg.slice(0, 297) + '...') : errMsg,
      consoleErrors: consoleInfo && consoleInfo.text ? String(consoleInfo.text) : '',
      consoleErrorCount: consoleInfo && typeof consoleInfo.count === 'number' ? consoleInfo.count : 0
    });
    fs.writeFileSync(tmpJsonPath, JSON.stringify(rows, null, 2));
  },

  onComplete(exitCode, config, capabilities) {
    const reportsDir = path.resolve(process.cwd(), 'e2e/appium/reports');
    const tmpJsonPath = path.join(os.tmpdir(), 'avuity-appium-tabular.json');
    let rows = [];
    try {
      rows = JSON.parse(fs.readFileSync(tmpJsonPath, 'utf-8') || '[]');
    } catch (_) {
      rows = [];
    }
    try {
      const jsPDFModule = require('jspdf');
      const autoModule = require('jspdf-autotable');
      const jsPDF = jsPDFModule.jsPDF || jsPDFModule.default || jsPDFModule;
      const autoTable = autoModule && autoModule.default ? autoModule.default : autoModule;
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      doc.setFontSize(14);
      doc.text('Appium Test Report', 40, 40);
      const body = rows.map(r => [
        r.suite || '',
        r.test || '',
        r.status || '',
        String(r.durationMs || 0),
        String(r.error || '').replace(/\n/g, ' '),
        String(r.consoleErrors || '').replace(/\n/g, ' ')
      ]);
      autoTable(doc, {
        head: [['Suite', 'Test', 'Status', 'Duration(ms)', 'Error', 'Console Errors']],
        body,
        startY: 60,
        styles: { fontSize: 8, cellPadding: 3 },
        columnStyles: { 0: { cellWidth: 80 }, 1: { cellWidth: 140 }, 2: { cellWidth: 50 }, 3: { cellWidth: 70 }, 4: { cellWidth: 110 }, 5: { cellWidth: 130 } }
      });
      const pdfPath = path.join(reportsDir, 'test-report.pdf');
      const arr = doc.output('arraybuffer');
      const buf = Buffer.from(arr);
      fs.writeFileSync(pdfPath, buf);
      process.stdout.write('\n' + pdfPath + '\n');
    } catch (e) {
      process.stderr.write(String(e && e.stack ? e.stack : e) + '\n');
    }
    try { fs.unlinkSync(tmpJsonPath); } catch (_) {}
  },
  // services: ['selenium-standalone'],
  capabilities: [{
    browserName: 'chrome',
    'goog:loggingPrefs': { browser: 'ALL' },
    'goog:chromeOptions': {
      args: [
        '--window-size=1350,721',
        '--disable-web-security',
        '--disable-site-isolation-trials',
        '--disable-features=TouchpadAndWheelScrollLatching',
        '--force-device-scale-factor=1',
        '--high-dpi-support=1',
        // Speed up Chrome startup — skip first-run setup, sync, extensions,
        // background networking (eliminates the GCM DEPRECATED_ENDPOINT noise)
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--disable-background-networking',
        '--disable-sync',
        '--disable-translate',
        '--disable-notifications',
        '--password-store=basic',
        '--use-mock-keychain',
        process.env.CI ? '--headless' : '',
        process.env.CI ? '--no-sandbox' : '',
        process.env.CI ? '--disable-gpu' : '',
        process.env.CI ? '--disable-dev-shm-usage' : ''
      ].filter(Boolean)
    },
    'wdio:enforceWebDriverClassic': true
  }]
};
