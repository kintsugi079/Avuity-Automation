const fs = require('fs');
const path = require('path');
const os = require('os');

exports.config = {
  runner: 'local',
  specs: ['./specs/**/*.spec.js'],
  maxInstances: 1,
  logLevel: 'warn',
  outputDir: path.resolve(process.cwd(), 'e2e/appium/logs'),
  baseUrl: process.env.TEST_URL,
  waitforTimeout: 30000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  services: [['appium', { 
    args: { 
      relaxedSecurity: true,
      address: 'localhost',
      port: 4723
    },
    logPath: './'
  }]],
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: { ui: 'bdd', timeout: 240000 },
  onPrepare() {
    const reportsDir = path.resolve(process.cwd(), 'e2e/appium/reports');
    fs.mkdirSync(reportsDir, { recursive: true });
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
    process.env.TEST_USERNAME = process.env.TEST_USERNAME || 'farhad';
    process.env.TEST_PASSWORD = process.env.TEST_PASSWORD || '1111111111111111';
    const tmpJsonPath = path.join(os.tmpdir(), 'avuity-appium-tabular.json');
    try { fs.unlinkSync(tmpJsonPath); } catch (_) {}
    fs.writeFileSync(tmpJsonPath, JSON.stringify([]));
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
        styles: { fontSize: 10, cellPadding: 10 },
        columnStyles: { 4: { cellWidth: 280 } }
      });
      const pdfPath = path.join(reportsDir, 'tabular.pdf');
      const arr = doc.output('arraybuffer');
      const buf = Buffer.from(arr);
      fs.writeFileSync(pdfPath, buf);
      process.stdout.write('\n' + pdfPath + '\n');
    } catch (e) {
      process.stderr.write(String(e && e.stack ? e.stack : e) + '\n');
    }
    try { fs.unlinkSync(tmpJsonPath); } catch (_) {}
  },
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': 'Nexus 6',
      'appium:platformVersion': '10.0',
      'appium:app': path.join(process.cwd(), 'android/app/build/outputs/apk/debug/app-debug.apk'),
      'appium:newCommandTimeout': 240,
    }
  ]
};
