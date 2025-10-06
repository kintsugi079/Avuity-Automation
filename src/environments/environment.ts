// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  baseURL: 'https://organization.avuity.com',
  apiURL: 'https://organization.avuity.com/VuSpace/api2/',
  adminApiURL: 'https://organization.avuity.com/VuSpace/admin/api/',
  // Google Maps Vector Map ID to enable Advanced Markers
  googleMapsMapId: 'googleMapId',
  ios_redirect : 'msauth.com.avuity.vuo365://auth',
  android_redirect : "msauth://com.avuity.vuo365mobile/%2Bp5zXldURvNepdthQPAov5tohL0%3D",
  remoteConfigKey: 'AvuityVersion',
  firebaseConfig: {
    apiKey: 'AIzaSyC78lW2de4cpxveCTa1WEoqn3yDm6l4zi8',
    authDomain: 'avuity-app.firebaseapp.com',
    projectId: 'avuity-app',
    storageBucket: 'avuity-app.appspot.com',
    messagingSenderId: '107870084181',
    appId: '1:107870084181:web:dbee2d6b12a710d17c08dc',
    measurementId: 'G-HBZK6VZX1K'
  },
  appStoreLink: 'https://apps.apple.com/gb/app/avuity/id1449638420',
  googlePlayLink: 'https://play.google.com/store/apps/details?id=com.avuity.vuo365mobile'
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.