# VuSpace 3.0 - Angular 20

A comprehensive workplace management and space utilization platform built with Angular 19, Ionic, and Capacitor for cross-platform mobile and web deployment.

## 🏢 About

VuSpace 3.0 is an enterprise-grade application developed by Avuity that provides real-time workplace analytics, space management, booking systems, and occupancy monitoring. The platform helps organizations optimize their workspace utilization through advanced analytics and interactive mapping.

## 🚀 Features

### Core Functionality
- **Real-time Occupancy Monitoring** - Track space utilization with live sensor data
- **Interactive Floor Maps** - Navigate and visualize workspace layouts
- **Booking Management** - Reserve spaces and manage bookings
- **People Management** - Employee directory and presence tracking
- **Calendar Integration** - Schedule management and event planning
- **Reporting & Analytics** - Comprehensive dashboards and performance metrics
- **Asset Tracking** - Monitor and manage workplace assets
- **Temperature Monitoring** - Environmental sensor data tracking

### Technical Features
- **Cross-platform** - iOS, Android, and Web support via Capacitor
- **Real-time Updates** - Live data synchronization
- **Multi-language Support** - Internationalization (i18n)
- **Responsive Design** - Optimized for all device sizes
- **Advanced Mapping** - OpenLayers integration with custom overlays
- **Chart Visualizations** - ECharts for data presentation
- **PDF Export** - Report generation capabilities

## 🛠 Tech Stack

### Frontend Framework
- **Angular 20.1.2** - Latest Angular framework
- **Ionic 8.6.5** - Mobile-first UI components
- **TypeScript 5.4.0** - Type-safe JavaScript

### UI & Styling
- **Angular Material 20.1.2** - Material Design components
- **Tailwind CSS 3.4.17** - Utility-first CSS framework
- **SCSS** - Advanced CSS preprocessing

### Mobile & Cross-platform
- **Capacitor 7.0.0** - Cross-platform native runtime
- **Cordova Plugins** - Native device functionality
- **Ionic Storage** - Local data persistence

### Mapping & Visualization
- **OpenLayers 8.2.0** - Advanced mapping library
- **Google Maps API** - Location services
- **ECharts 5.6.0** - Data visualization charts

### Utilities & Libraries
- **Moment.js** - Date/time manipulation
- **Lodash** - JavaScript utility library
- **RxJS** - Reactive programming
- **FullCalendar** - Calendar component
- **ExcelJS** - Excel file handling
- **jsPDF** - PDF generation

## 📱 Platform Support

- **iOS** - Native iOS app with App Store deployment
- **Android** - Native Android app with Google Play deployment
- **Web** - Progressive Web App (PWA) capabilities


## 🚀 Getting Started

### Prerequisites

- **Node.js** (v22 or higher)
- **npm** or **yarn**
- **Angular CLI** (`npm install -g @angular/cli`)
- **Capacitor CLI** (`npm install -g @capacitor/cli`)
- **Xcode** (for iOS development)
- **Android Studio** (for Android development)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/avuity/VuSpace_3.0.git
   cd VuSpace_3.0
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   - Copy `src/environments/environment.ts` and update API endpoints
   - Update `src/settings/app.settings.json` with your domain settings

4. **Start development server**
   ```bash
   npm start
   ```

### Build Commands

```bash
# Development build
npm run build:dev

# Production build
npm run build:prod

# Admin-specific build
npm run build:admin

# Dashboard-specific build
npm run build:dashboard

# Auth-specific build
npm run build:auth

# Time-range specific build
npm run build:time-range
```

### Mobile Development

```bash
# Add platforms
npx cap add ios
npx cap add android

# Sync changes
npx cap sync

# Open in native IDEs
npx cap open ios
npx cap open android
```

## 🏗 Project Structure

```
src/
├── app/
│   ├── views/                 # Feature modules
│   │   ├── admin/            # Administrative features
│   │   ├── auth/             # Authentication
│   │   ├── dashboard/        # Analytics dashboards
│   │   ├── map/              # Interactive maps
│   │   ├── people/           # People management
│   │   ├── reports/          # Reporting system
│   │   └── shared/           # Shared components
│   ├── services/             # Business logic services
│   ├── guards/               # Route guards
│   ├── interceptors/         # HTTP interceptors
│   ├── directives/           # Custom directives
│   └── pipes/                # Custom pipes
├── assets/                   # Static assets
├── environments/             # Environment configuration
└── settings/                 # App settings
```

## 🔧 Configuration

### Environment Variables
- `baseURL` - Base API URL
- `apiURL` - Main API endpoint
- `adminApiURL` - Admin API endpoint
- `firebaseConfig` - Firebase configuration
- `ios_redirect` / `android_redirect` - OAuth redirect URIs

### App Settings
- `dashboard.allowedDomains` - Allowed domains for dashboard access

## 🔐 Authentication

The application supports multiple authentication methods:
- **OAuth 2.0** - Social login integration
- **Microsoft Intune** - Enterprise authentication
- **Custom Auth** - Traditional username/password

## 📊 API Integration

The app integrates with various APIs:
- **VuSpace API** - Core business logic
- **Admin API** - Administrative functions
- **Firebase** - Push notifications and analytics
- **Google Maps API** - Location services

## 🧪 Testing

```bash
# Unit tests
npm test

# E2E tests
npm run e2e

# Linting
npm run lint
```

## 📦 Deployment

### Web Deployment
```bash
npm run build:prod
# Deploy dist/ folder to your web server
```

### Mobile Deployment
```bash
# Build for production
npm run build:prod
x
# Sync with Capacitor
npx cap sync

# Build native apps
npx cap build ios
npx cap build android
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Avuity Documentation](https://docs.avuity.com)
- **Issues**: [GitHub Issues](https://github.com/avuity/VuSpace_3.0/issues)
- **Support**: Contact Avuity support team

## 🔗 Links

- **Website**: [Avuity](https://avuity.com)
- **App Store**: [iOS App](https://apps.apple.com/gb/app/avuity/id1449638420)
- **Google Play**: [Android App](https://play.google.com/store/apps/details?id=com.avuity.vuo365mobile)
