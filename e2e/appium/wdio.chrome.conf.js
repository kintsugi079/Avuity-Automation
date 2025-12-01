exports.config = {
  runner: 'local',
  specs: ['./specs/**/*.spec.js'],
  maxInstances: 1,
  logLevel: 'info',
  baseUrl: 'http://localhost:4200',
  waitforTimeout: 30000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  automationProtocol: 'devtools',
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: { ui: 'bdd', timeout: 120000 },
  capabilities: [
    {
      browserName: 'chrome',
      'goog:chromeOptions': {
        args: ['--window-size=1366,768']
      }
    }
  ]
};