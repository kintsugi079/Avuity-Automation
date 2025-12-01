exports.config = {
  runner: 'local',
  specs: ['./specs/**/*.spec.js'],
  maxInstances: 1,
  logLevel: 'info',
  baseUrl: 'http://localhost:4200',
  waitforTimeout: 30000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  services: [['appium', { args: { relaxedSecurity: true } }]],
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: { ui: 'bdd', timeout: 120000 },
  capabilities: [
    {
      platformName: 'iOS',
      'appium:automationName': 'XCUITest',
      'appium:platformVersion': '16.1',
      'appium:deviceName': 'iPhone 14',
      'appium:browserName': 'Safari',
      'appium:newCommandTimeout': 240
    }
  ]
};