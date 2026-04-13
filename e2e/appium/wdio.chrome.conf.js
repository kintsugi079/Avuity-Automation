const fs = require('fs');
const path = require('path');
const os = require('os');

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
    './specs/map-booking.spec.js',
    './specs/regular-booking.spec.js',
    './specs/favorite-booking.spec.js'
  ],
  // Run sequentially by default to preserve spec order, override via MAX_INSTANCES if needed
  maxInstances: process.env.MAX_INSTANCES ? parseInt(process.env.MAX_INSTANCES, 10) : 1,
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
  afterTest(test, context, result) {
    const tmpJsonPath = path.join(os.tmpdir(), 'avuity-appium-tabular.json');
    let rows = [];
    try {
      rows = JSON.parse(fs.readFileSync(tmpJsonPath, 'utf-8') || '[]');
    } catch (_) {
      rows = [];
    }
    const errMsg = result.error ? String(result.error.message || result.error) : '';
    rows.push({
      suite: String(test.parent || ''),
      test: String(test.title || ''),
      status: result.passed ? 'PASS' : 'FAIL',
      durationMs: Number(result.duration || 0),
      error: errMsg.length > 300 ? (errMsg.slice(0, 297) + '...') : errMsg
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
        String(r.error || '').replace(/\n/g, ' ')
      ]);
      autoTable(doc, {
        head: [['Suite', 'Test', 'Status', 'Duration(ms)', 'Error']],
        body,
        startY: 60,
        styles: { fontSize: 10, cellPadding: 3 },
        columnStyles: { 4: { cellWidth: 280 } }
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
    'goog:chromeOptions': {
      detach: true,
      args: [
        '--window-size=1366,868',
        '--disable-web-security',
        '--disable-site-isolation-trials',
        process.env.CI ? '--headless' : '',
        process.env.CI ? '--no-sandbox' : '',
        process.env.CI ? '--disable-gpu' : '',
        process.env.CI ? '--disable-dev-shm-usage' : ''
      ].filter(Boolean)
    },
    'wdio:enforceWebDriverClassic': true
  }]
};
