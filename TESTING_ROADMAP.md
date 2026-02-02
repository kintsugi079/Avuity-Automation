# Automated Testing Roadmap: Divide and Conquer

This document outlines the strategic plan to achieve full test coverage for VuSpace 3.0 using a "Divide and Conquer" approach.

## 1. Strategy Overview

To manage the complexity of the application, we will split the testing effort into **Phases** based on risk and user impact.

*   **Phase 1: Critical User Journeys (The "Happy Path")** - Focus on the most common end-user actions.
*   **Phase 2: Admin & Configuration** - Focus on the setup and management features required for the app to function.
*   **Phase 3: Specialized Features** - Focus on isolated modules like Asset Tracking and detailed Analytics.
*   **Phase 4: Resilience & Edge Cases** - Focus on error handling, network issues, and negative testing.

---

## 2. Execution Roadmap

### Phase 1: Critical User Journeys (Current Focus)
*Goal: Ensure the application core is usable for a regular employee.*

| Feature | Status | Priority | Test Spec File | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Authentication** | 🟡 Partial | P0 | `login.spec.js` | Login via Native Auth, Organization lookup. **Todo**: SSO Login. |
| **Map Booking** | 🟢 Done | P0 | `map-booking.spec.js` | Navigate to map, select desk/room, book it. |
| **Dashboard** | 🔴 Todo | P1 | `dashboard.spec.js` | Verify dashboard loads, widgets appear, no console errors. |
| **Calendar** | 🔴 Todo | P1 | `calendar.spec.js` | View schedule, create booking via calendar grid. |

### Phase 2: Admin & Configuration
*Goal: Ensure admins can configure the system.*

| Feature | Status | Priority | Test Spec File | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Campus Mgmt** | 🔴 Todo | P2 | `admin-campus.spec.js` | Create Building, Create Floor, Upload Floorplan. |
| **User Mgmt** | 🔴 Todo | P2 | `admin-users.spec.js` | Create User, Assign Role, Reset Password. |
| **Alerts** | 🔴 Todo | P3 | `admin-alerts.spec.js` | Create and broadcast a system alert. |

### Phase 3: Specialized Features
*Goal: Cover specific functional modules.*

| Feature | Status | Priority | Test Spec File | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Asset Tracking** | 🔴 Todo | P3 | `assets.spec.js` | Add asset type, add asset, locate asset on map. |
| **Analytics** | 🔴 Todo | P3 | `analytics.spec.js` | Verify charts render (Visual Regression heavy). |
| **Profile** | 🔴 Todo | P3 | `profile.spec.js` | Change password, update avatar, settings. |

### Phase 4: Resilience & Visuals
*Goal: Harden the application.*

*   **Visual Regression**: Audit all main views (`/map`, `/dashboard`, `/admin`) with `compareScreenshot`.
*   **Network Simulation**: Test behavior when API calls fail or are slow.
*   **Form Validation**: Verify error messages for invalid inputs (e.g., negative duration, past dates).

---

## 3. Immediate Next Steps (Action Plan)

To proceed with this roadmap, we recommend the following "Sprints":

### Sprint 1: Stabilize & Expand Core (This Week)
1.  **Dashboard Test**: Create `e2e/appium/specs/dashboard.spec.js`.
    *   *Action*: Login -> Wait for Dashboard -> Verify "My Bookings" widget exists.
2.  **Calendar Test**: Create `e2e/appium/specs/calendar.spec.js`.
    *   *Action*: Navigate to Calendar -> Click time slot -> Verify modal opens.
3.  **Refactor**: Move common selectors (like Sidebar navigation) to a Page Object model in `utils/pages/`.

### Sprint 2: Admin Basics (Next Week)
1.  **Admin Login**: Ensure we have an Admin user in `.env`.
2.  **Building CRUD**: Test creating a dummy building and deleting it.

### Sprint 3: Deep Visuals
1.  **Baseline Generation**: Run the full suite with `UPDATE_BASELINE=1` on the CI server (or reference machine) to establish "Truth".
2.  **Flakiness Tuning**: Adjust thresholds in `visual.js` for dynamic elements (charts, timers).

---

## 4. How to Contribute
*   Pick a **Todo** item from the table above.
*   Create a new file in `e2e/appium/specs/` (e.g., `dashboard.spec.js`).
*   Copy the structure from `login.spec.js`.
*   Implement the flow.
*   Run `npm run e2e:chrome` to verify locally.
