# Automated Testing Roadmap: Divide and Conquer

This document outlines the strategic plan to achieve full test coverage for VuSpace 3.0 using a "Divide and Conquer" approach.

## 1. Strategy Overview

To manage the complexity of the application, we will split the testing effort into **Phases** based on risk and user impact.

*   **Phase 1: Critical User Journeys (The "Happy Path")** - Focus on the most common end-user actions.
*   **Phase 2: Admin & Configuration** - Focus on the setup and management features required for the app to function.
*   **Phase 3: Specialized Features** - Focus on isolated modules like Asset Tracking and detailed Analytics.
*   **Phase 4: Resilience & Edge Cases** - Focus on error handling, network issues, and negative testing.

---

## 2. Route Coverage & Classification

We have mapped all application routes to testing priority groups.

### Group 1: Core User Experience (P0 - High Risk)
*These routes are essential for general employees.*

| Route Path | Description | Test Spec |
| :--- | :--- | :--- |
| `/login` | Authentication Entry | `login.spec.js` |
| `/register` | New User Registration | `login.spec.js` |
| `/password-reset`, `/reset-password` | Password Recovery | `login.spec.js` |
| `/social-login-auth` | SSO Authentication | `login.spec.js` |
| `/organization` | Organization Selection | `login.spec.js` |
| `/dashboard` | User Dashboard (Widgets) | `dashboard.spec.js` |
| `/map`, `/map/:floorId` | Interactive Floor Map | `map-booking.spec.js` |
| `/calendar` | Booking Calendar | `calendar.spec.js` |
| `/people` | Colleague Search | `people.spec.js` |
| `/profile` | User Profile Settings | `profile.spec.js` |
| `/wayfinder-route` | Wayfinding Navigation | `wayfinder.spec.js` |

### Group 2: Administration (P1 - Critical Config)
*These routes allow admins to set up the system.*

| Route Path | Description | Test Spec |
| :--- | :--- | :--- |
| `/locations` | Campus: Locations (Regions) | `admin-campus.spec.js` |
| `/buildings` | Campus: Building Management | `admin-campus.spec.js` |
| `/floors` | Campus: Floor Management | `admin-campus.spec.js` |
| `/neighborhoods` | Campus: Neighborhoods | `admin-campus.spec.js` |
| `/maps` | Campus: Maps Management | `admin-campus.spec.js` |
| `/users` | System: User Management | `admin-users.spec.js` |
| `/user-roles` | System: Role & Access | `admin-users.spec.js` |
| `/groups` | Group Management | `groups.spec.js` |
| `/amenities` | Corporate: Amenities | `admin-resources.spec.js` |
| `/areas` | Corporate: Areas (Desks/Rooms) | `admin-resources.spec.js` |
| `/departments` | Corporate: Departments | `admin-corporate.spec.js` |
| `/business-divisions` | Corporate: Divisions | `admin-corporate.spec.js` |
| `/brand-info` | System: Branding | `admin-system.spec.js` |
| `/notifications` | System: Notifications | `admin-system.spec.js` |
| `/configure-images` | System: Image Config | `admin-system.spec.js` |

### Group 3: Reporting & Analytics (P2 - Data Integrity)
*These routes provide data insights.*

| Route Path | Description | Test Spec |
| :--- | :--- | :--- |
| `/booking-dashboard` | Booking Overview | `analytics-booking.spec.js` |
| `/daily-booking` | Daily Booking Report | `analytics-booking.spec.js` |
| `/future-booking` | Future Booking Report | `analytics-booking.spec.js` |
| `/booking-report` | General Booking Report | `analytics-booking.spec.js` |
| `/booking-analysis` | Detailed Booking Analysis | `analytics-booking.spec.js` |
| `/area-performance` | Area Utilization Stats | `analytics-area.spec.js` |
| `/location-performance` | Location Performance | `analytics-area.spec.js` |
| `/daily-area-usage` | Daily Area Usage | `analytics-area.spec.js` |
| `/area-category-analysis` | Category Analysis | `analytics-area.spec.js` |
| `/heat-map` | Occupancy Heatmap | `analytics-visuals.spec.js` |
| `/booking-heat-map` | Booking Heatmap | `analytics-visuals.spec.js` |
| `/real-time-dashboard` | Real-time Metrics | `analytics-realtime.spec.js` |
| `/building-occupancy-dashboard` | Building Occupancy | `analytics-occupancy.spec.js` |
| `/building-stack-plan` | Stack Plan View | `analytics-occupancy.spec.js` |
| `/executive-dashboard` | High-level KPI View | `analytics-executive.spec.js` |

### Group 4: Specialized & Hardware (P3 - Low Frequency)
*These routes handle niche features or hardware integrations.*

| Route Path | Description | Test Spec |
| :--- | :--- | :--- |
| `/assets`, `/asset-types` | Asset Tracking System | `assets.spec.js` |
| `/gateways`, `/sensors` | IoT Hardware Config | `iot-config.spec.js` |
| `/sensor-dashboard` | IoT Sensor Data | `analytics-sensors.spec.js` |
| `/unassigned-sensors` | Unassigned Sensors | `iot-monitoring.spec.js` |
| `/sensor-status` | Sensor Status Monitor | `iot-monitoring.spec.js` |
| `/gateway-status` | Gateway Status Monitor | `iot-monitoring.spec.js` |
| `/down-sensors`, `/down-gateways` | Offline Hardware | `iot-monitoring.spec.js` |
| `/sensor-map` | Sensor Map View | `iot-monitoring.spec.js` |
| `/motion-zone-analyzer` | Motion Analytics | `iot-monitoring.spec.js` |
| `/wayfinder` | Kiosk Wayfinding | `wayfinder.spec.js` |
| `/alerts` | Emergency Broadcasts | `alerts.spec.js` |
| `/webhooks` | API Integration Config | `integrations.spec.js` |
| `/admin/*` | Command Center (Battery/Firmware) | `admin-command-center.spec.js` |

---

## 3. Monthly Execution Plan (4-Month Timeline)

We will execute this roadmap over a 4-month period (16 weeks), ensuring deep coverage, stability, and rigorous review.

### Month 1: Core Foundation & User Journey (Weeks 1-4)
**Goal:** Perfect the "Happy Path" for regular users and ensure rock-solid stability.

*   **Week 1: Infrastructure & Auth**
    *   [ ] **Setup**: Finalize CI/CD integration, parallel execution, and reporting pipeline.
    *   [ ] **Auth**: `login.spec.js` - Cover standard login, SSO, password reset flows, and new user registration.
*   **Week 2: The Booking Experience**
    *   [ ] **Map Interaction**: `map-booking.spec.js` - Desk booking, room booking, floor switching.
    *   [ ] **Dashboard**: `dashboard.spec.js` - Verify all widgets load and link correctly.
*   **Week 3: Calendar & People**
    *   [ ] **Calendar**: `calendar.spec.js` - Create/Edit/Cancel meetings via grid view.
    *   [ ] **People**: `people.spec.js` - Search and locate colleagues on the map.
*   **Week 4: Profile & Navigation**
    *   [ ] **Profile**: `profile.spec.js` - Update settings and preferences.
    *   [ ] **Wayfinding**: `wayfinder.spec.js` - Verify route generation and turn-by-turn instructions.

### Month 2: Administrative Backbone (Weeks 5-8)
**Goal:** Ensure comprehensive coverage for Admin configuration and client onboarding.

*   **Week 5: Campus Structure**
    *   [ ] **Locations & Buildings**: `admin-campus.spec.js` - Define regions, sites, and buildings.
    *   [ ] **Floors & Maps**: `admin-campus.spec.js` - Upload floor plans and define scale/zones.
*   **Week 6: Corporate Resources**
    *   [ ] **Resources**: `admin-resources.spec.js` - Define amenities, area types, and assign them to maps.
    *   [ ] **Organization**: `admin-corporate.spec.js` - Setup Departments and Business Divisions.
*   **Week 7: User Management**
    *   [ ] **Users & Roles**: `admin-users.spec.js` - Invite users, assign roles, test RBAC permissions.
    *   [ ] **Groups**: `groups.spec.js` - Manage user groups and access lists.
*   **Week 8: System Configuration**
    *   [ ] **Branding & Notifications**: `admin-system.spec.js` - Custom logos, colors, and email templates.
    *   [ ] **Integrations**: `integrations.spec.js` - Verify Webhook triggers and SSO configuration saving.

### Month 3: Data, Analytics & Visualization (Weeks 9-12)
**Goal:** Validate data integrity, report generation, and visual accuracy.

*   **Week 9: Booking Analytics**
    *   [ ] **Reports**: `analytics-booking.spec.js` - `/booking-dashboard`, `/daily-booking`, `/future-booking`.
    *   [ ] **Analysis**: Verify data filtering by date range, building, and department.
*   **Week 10: Utilization & Performance**
    *   [ ] **Area Stats**: `analytics-area.spec.js` - `/area-performance` and `/location-performance`.
    *   [ ] **Trends**: Validate calculation logic for utilization percentages.
*   **Week 11: Visual Intelligence**
    *   [ ] **Heatmaps**: `analytics-visuals.spec.js` - `/heat-map` and `/booking-heat-map` rendering.
    *   [ ] **Visual Regression**: Implement pixel-perfect checks for charts and map overlays.
*   **Week 12: Real-time & Occupancy**
    *   [ ] **Dashboards**: `analytics-realtime.spec.js` - `/real-time-dashboard` and `/building-occupancy-dashboard`.
    *   [ ] **Exports**: Verify CSV and PDF export functionality across all reports.

### Month 4: Hardware, IoT & Resilience (Weeks 13-16)
**Goal:** Handle complex hardware integrations, edge cases, and stress testing.

*   **Week 13: IoT Infrastructure**
    *   [ ] **Hardware Config**: `iot-config.spec.js` - Create/Update Gateways and Sensors.
    *   [ ] **Monitoring**: `iot-monitoring.spec.js` - `/sensor-status` and `/down-sensors` alerts.
*   **Week 14: Specialized Modules**
    *   [ ] **Asset Tracking**: `assets.spec.js` - Full lifecycle testing of assets.
    *   [ ] **Command Center**: `admin-command-center.spec.js` - Battery status and firmware management.
*   **Week 15: Resilience & Negative Testing**
    *   [ ] **Network**: Simulate slow connections and offline mode handling.
    *   [ ] **Error Handling**: Verify graceful degradation when API endpoints fail.
    *   [ ] **Alerts**: `alerts.spec.js` - Test emergency broadcast system.
*   **Week 16: Final Polish & Stress Test**
    *   [ ] **End-to-End Flows**: Run full suite of critical paths.
    *   [ ] **Performance**: Measure test execution time and optimize slow specs.
    *   [ ] **Documentation**: Finalize all test documentation and runbooks.

---

## 4. How to Contribute
*   Pick a **Route** from Section 2.
*   Check the corresponding **Sprint** in Section 3.
*   Create or update the assigned `*.spec.js` file.
*   Use the `id="<route_name>"` attribute in HTML to ensure stable selectors.
*   Run `npm run e2e:chrome` to verify locally.
