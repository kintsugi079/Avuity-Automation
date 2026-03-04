# CI/CD Integration for Chrome E2E Tests

This guide explains how to integrate your Chrome E2E tests with GitHub Actions for Continuous Integration.

## GitHub Actions Workflow

We have created a workflow file at `.github/workflows/appium-tests.yml` that automatically runs your Chrome E2E tests on every push and pull request to `main`, `master`, or `develop`.

### What the Workflow Does

1.  **Triggers**: Runs on `push` and `pull_request` events, and can be manually triggered (`workflow_dispatch`).
2.  **Environment**: Uses `ubuntu-latest` runner (standard for browser testing).
3.  **Setup**:
    *   Checks out your code.
    *   Sets up Node.js 18.
    *   Sets up Java 17 (required for Selenium/WebDriver).
4.  **Dependencies**: Installs NPM dependencies using `npm ci` (clean install).
5.  **Test Execution**:
    *   Runs `npm run e2e:chrome` to execute the WebdriverIO test suite.
    *   Tests run in **headless** mode automatically in the CI environment.
6.  **Artifacts**: Uploads test logs, reports, and error screenshots (if any) as build artifacts for debugging.

## Prerequisites for CI

### 1. Secrets Management
If your tests require sensitive data (like test user credentials or base URL), do **not** hardcode them in your files. Instead:
1.  Go to your GitHub Repository > **Settings** > **Secrets and variables** > **Actions**.
2.  Add repository secrets (e.g., `TEST_USERNAME`, `TEST_PASSWORD`, `TEST_URL`).
3.  Update the workflow file to pass these as environment variables:
    ```yaml
    env:
      TEST_USERNAME: ${{ secrets.TEST_USERNAME }}
      TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
      TEST_URL: ${{ secrets.TEST_URL }}
    ```

## Running Locally vs. CI

*   **Locally**: You run `npm run e2e:chrome` and the browser will open visually.
*   **CI**: The workflow runs `npm run e2e:chrome` but injects environment flags to run in headless mode (no visible UI) for performance and compatibility.

## Parallel Execution

Tests are configured to run in parallel by default to reduce execution time.
- **Default**: Up to 5 parallel instances.
- **Custom**: Set the `MAX_INSTANCES` environment variable to control the number of parallel browsers.
  ```bash
  MAX_INSTANCES=3 npm run e2e:chrome
  ```
- **Note**: Parallel execution requires multiple spec files. If all tests are in a single file, they will run sequentially.

## Debugging CI Failures

If a job fails:
1.  Go to the **Actions** tab in your GitHub repository.
2.  Click on the failed run.
3.  Download the `chrome-test-reports` artifact.
4.  Check `e2e/appium/logs/` for logs.
5.  Check `errorShots/` for screenshots of the app state at the moment of failure.
