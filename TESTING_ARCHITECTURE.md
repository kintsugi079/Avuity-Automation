# Testing Framework Architecture & Internals

> **Note**: For instructions on **how to run the tests** (installation, commands, troubleshooting), please refer to the [Appium Testing Guide](APPIUM_TESTING.md).

This document provides a deep dive into the technical architecture, frameworks, and internal mechanics of the VuSpace 3.0 End-to-End (E2E) testing suite.

## 1. High-Level Architecture

The testing suite is built on a standard Appium/WebdriverIO architecture, enhanced with custom modules for visual regression and reporting.

```mermaid
graph TD
    TestRunner[WebdriverIO Test Runner] -->|Reads| Config[wdio.conf.js]
    TestRunner -->|Executes| Specs[Spec Files (*.spec.js)]
    Specs -->|Uses| Utils[Helper Utils & Visual Module]
    
    subgraph "Automation Core"
        TestRunner -->|WebDriver Protocol| AppiumServer[Appium Server]
        AppiumServer -->|XCUITest| iOS[iOS Simulator]
        AppiumServer -->|UiAutomator2| Android[Android Emulator]
        TestRunner -->|DevTools| Chrome[Local Chrome Browser]
    end

    subgraph "Custom Engines"
        Utils -->|Pixelmatch| VisualEngine[Visual Regression Engine]
        Config -->|JSPDF| ReportEngine[PDF Reporting Engine]
    end
```

## 2. Technology Stack

### Core Frameworks
| Component | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Test Runner** | **WebdriverIO** | v9.x | Orchestrates the test execution, manages sessions, and provides the API (`browser`, `$`) for interaction. |
| **Automation Server** | **Appium** | v3.x | Bridges the WebdriverIO commands to native mobile automation drivers. |
| **Test Framework** | **Mocha** | v10.x | Provides the BDD structure (`describe`, `it`, `before`, `after`) for organizing tests. |
| **Assertions** | **Node.js Assert** | Built-in | Used for validating test conditions (`assert.ok`, `assert.strictEqual`). |

### Drivers
| Platform | Driver | Purpose |
| :--- | :--- | :--- |
| **iOS** | `appium-xcuitest-driver` | Apple's UIAutomation wrapper for iOS devices/simulators. |
| **Android** | `appium-uiautomator2-driver` | Google's UiAutomator2 wrapper for Android. |
| **Web/Chrome** | `devtools` / `chromedriver` | Allows running the same tests in a desktop browser for rapid debugging. |

### Custom Modules
| Library | Purpose |
| :--- | :--- |
| **pixelmatch** | Pixel-perfect image comparison library used to detect visual regressions. |
| **pngjs** | Handles PNG image encoding/decoding for the visual regression system. |
| **jspdf** | Generates the final PDF test report. |
| **jspdf-autotable** | Creates structured tables within the PDF report. |

## 3. How It Works: The Execution Flow

### 3.1 Initialization Phase (`onPrepare`)
Defined in `wdio.conf.js`, the `onPrepare` hook performs critical setup before any test runs:
1.  **Environment Setup**: Reads the `.env` file from `e2e/appium/.env` and injects variables (e.g., `TEST_USERNAME`, `TEST_URL`) into `process.env`.
2.  **Directory Clean-up**: Ensures the `reports/` directory exists.
3.  **State Reset**: Clears any temporary JSON result files (`avuity-appium-tabular.json`) from the OS temporary directory to ensure a fresh run.

### 3.2 Test Execution Phase
WebdriverIO launches the runner (local), which starts the Appium server (via `@wdio/appium-service` or externally) and initializes the session.

-   **Session Start**: Capabilities (Device Name, Platform, App Path) are sent to Appium.
-   **Test Steps**:
    1.  The test script (`*.spec.js`) sends commands (e.g., `element.click()`).
    2.  WebdriverIO translates these to WebDriver Protocol HTTP requests.
    3.  Appium receives requests and forwards them to the driver (XCUITest/UiAutomator2).
    4.  The driver executes the action on the simulator/device.

### 3.3 Visual Regression Logic
Instead of using a pre-built plugin, we utilize a custom implementation in `utils/visual.js` for maximum control:
1.  **Capture**: `browser.saveScreenshot()` takes a PNG snapshot of the viewport.
2.  **Baseline Loading**: It looks for a matching "Golden Master" image in `visual-baseline/`.
    -   Naming convention: `name-platform-browser.png`.
3.  **Comparison**:
    -   If baseline is missing: It saves the current screenshot as the new baseline (if configured).
    -   If baseline exists: It uses `pixelmatch` to compare pixel data.
4.  **Failure Handling**: If the mismatch percentage exceeds the threshold, a diff image is generated in `visual-diff/`, and the test throws an error.

### 3.4 Reporting Phase
The reporting system is custom-built to generate a concise PDF summary.

1.  **Data Collection (`afterTest`)**:
    -   After every `it` block, the `afterTest` hook triggers.
    -   It appends the test result (Suite Name, Test Name, Status, Duration, Error Message) to a temporary JSON file in `os.tmpdir()`.
2.  **Report Generation (`onComplete`)**:
    -   Once all tests finish, the `onComplete` hook reads the temporary JSON file.
    -   It uses `jspdf` and `jspdf-autotable` to render a PDF document.
    -   The PDF is saved to `e2e/appium/reports/tabular.pdf`.

## 4. Utility Architecture

The `utils/helpers.js` file abstracts complex interactions to improve test stability.

-   **Resilience over Speed**: Helpers like `waitForLoadersToDisappear` actively poll the DOM for loading indicators (`ion-progress-bar`) and wait for them to vanish before proceeding. This drastically reduces "element not interactable" flakiness.
-   **Dynamic Locators**: The `findButton` helper accepts multiple selector strategies (CSS, XPath, Text) and tries them in sequence. This is crucial for testing Ionic apps where Shadow DOM or dynamic attributes might shift.
-   **Auth Handling**: `ensureLoggedIn` is a smart helper that checks current state. If the app is already on the dashboard, it skips login. If on the landing page, it handles the specific "Native Login" flow.

## 5. Directory Structure Reference

```
e2e/appium/
├── .env                  # Environment variables (Credentials, URL)
├── wdio.conf.js          # Main Config (iOS/Appium)
├── wdio.chrome.conf.js   # Dev Config (Chrome)
├── specs/                # Test Files
│   └── login.spec.js
├── utils/                # Shared Code
│   ├── helpers.js        # Interaction Helpers
│   └── visual.js         # Visual Regression Logic
├── reports/              # Output PDFs
└── visual-**/            # Screenshots (baseline, actual, diff)
```
