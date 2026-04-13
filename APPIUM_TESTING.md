# Appium End-to-End Testing Guide for VuSpace 3.0

This document provides a comprehensive, step-by-step guide for setting up and running end-to-end (E2E) tests for the VuSpace 3.0 application using Appium and WebdriverIO.

## 1. System Prerequisites

Before you begin, ensure your development environment meets the following requirements.

### General
-   **Operating System**: macOS (Required for iOS testing), Linux, or Windows.
-   **Node.js**: Version 18.x or 20.x (LTS recommended).
-   **Java Development Kit (JDK)**: JDK 11 or JDK 17 (Required for Android).

### iOS Testing (macOS only)
-   **Xcode**: Install from the Mac App Store.
-   **Xcode Command Line Tools**:
    ```bash
    xcode-select --install
    ```
-   **CocoaPods**: Required for iOS dependencies.
    ```bash
    sudo gem install cocoapods
    ```
-   **Carthage** (Optional but recommended):
    ```bash
    brew install carthage
    ```

### Android Testing
-   **Android Studio**: Install from [developer.android.com](https://developer.android.com/studio).
-   **Android SDK Platforms**: Install via Android Studio SDK Manager (Android 11.0 - 14.0 recommended).
-   **Environment Variables**: Add the following to your shell profile (`~/.zshrc` or `~/.bashrc`):
    ```bash
    export JAVA_HOME="/path/to/your/jdk"
    export ANDROID_HOME="$HOME/Library/Android/sdk"
    export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/tools:$ANDROID_HOME/tools/bin:$PATH"
    ```

## 2. Installation & Project Setup

### Clone and Install
1.  **Clone the repository**:
    ```bash
    git clone https://github.com/avuity/VuSpace_3.0.git
    cd VuSpace_3.0
    ```

2.  **Install Node dependencies**:
    ```bash
    npm install
    ```
    This installs WebdriverIO, Appium, and all necessary plugins defined in `package.json`.

### Appium Driver Setup
The project uses local Appium drivers. Ensure they are installed:

1.  **Install Appium Drivers**:
    ```bash
    # Install iOS driver
    npx appium driver install xcuitest

    # Install Android driver (if needed)
    npx appium driver install uiautomator2
    ```

2.  **Verify Installation**:
    Run `appium-doctor` to check if your environment is set up correctly (you may need to install it globally first: `npm install -g appium-doctor`).
    ```bash
    npx appium-doctor --ios
    npx appium-doctor --android
    ```

## 3. Configuration Files

The test configuration is managed via WebdriverIO config files located in `e2e/appium/`.

### `wdio.conf.js` (iOS/Safari)
Configured for running tests on iOS Safari.
-   **Platform**: iOS
-   **Browser**: Safari
-   **Device**: iPhone 14 (Simulator)
-   **Automation**: XCUITest
-   **Port**: 4723 (Default Appium port)

### `wdio.chrome.conf.js` (Chrome Desktop)
Configured for running tests on a local Chrome browser instance (headless or visible) for faster feedback.
-   **Browser**: Chrome
-   **Protocol**: DevTools

## 4. Environment Configuration

The test suite uses environment variables for credentials and settings. These can be managed via an `.env` file.

### Setting up `.env`

1.  Navigate to the Appium directory:
    ```bash
    cd e2e/appium
    ```

2.  Edit `.env` with your actual test credentials:
    ```env
    TEST_URL=http://localhost:4200
    TEST_USERNAME=your_username
    TEST_PASSWORD=your_password
    ```

### Variables Guide

| Variable | Description | Default |
| :--- | :--- | :--- |
| `TEST_URL` | Base URL of the application under test | `http://localhost:4200` |
| `TEST_USERNAME` | Username for login flow | `Automation` |
| `TEST_PASSWORD` | Password for login flow | `Binate@#2025` |


## 5. Running Tests

### Step 1: Start the Application Server
The tests run against a local instance of the application. You **MUST** start the dev server first.

Open a terminal and run:
```bash
npm start
```
*Wait until the server is up and running at `http://localhost:4200`.*

### Step 2: Run Tests

#### Option A: Run iOS Safari Tests
This will launch the iOS Simulator, open Safari, and execute the tests.

```bash
npm run e2e:appium
```

*Note: The first run might take longer as it builds the WebDriverAgent on the simulator.*

#### Option B: Run Chrome Tests
This runs the tests on your desktop Chrome browser.

```bash
npm run e2e:chrome
```

### Step 3: Visual Regression Testing
The tests include visual regression checks. Screenshots are saved in `e2e/appium/visual-actual`.

-   If a test fails due to visual mismatch, check `e2e/appium/visual-diff` for the difference.
-   To **approve** the new changes and update the baselines:

```bash
# For iOS
npm run e2e:appium:update

# For Chrome
npm run e2e:chrome:update
```

## 6. Writing New Tests

Create new spec files in `e2e/appium/specs/` ending with `.spec.js`.

**Example Structure:**
```javascript
describe('My Feature', () => {
  it('should do something', async () => {
    await browser.url('/#/my-page');
    const btn = await $('button.my-btn');
    await btn.click();
    await expect($('.result')).toHaveText('Success');
  });
});
```

### Key Commands
-   `$` / `$$`: Find element(s).
-   `browser.url(path)`: Navigate to a URL.
-   `browser.pause(ms)`: Pause execution (debug only).
-   `element.click()`: Click an element.
-   `element.setValue(text)`: Type text.

## 7. Troubleshooting

-   **`getContext is not a function`**: Ensure you are using `wdio:enforceWebDriverClassic: true` in capabilities if using WebdriverIO v9+.
-   **Appium fails to start**: Check if port 4723 is in use. Kill the process or restart your machine.
-   **Simulator issues**: Open Xcode > Window > Devices and Simulators to manage simulators. Resetting content and settings often fixes weird behaviors.
-   **Visual tests failing on different machines**: Visual tests are sensitive to screen resolution and rendering. Always run updates on the same type of machine/simulator if possible, or use Docker.
