import { NgModule } from '@angular/core';
import { PreloadAllModules, Route, RouterModule, Routes } from '@angular/router';
import { AdminGuard } from './guards/admin.guard';
import { AuthGuard, AuthRedirectionFn, AuthRedirectionGuard, HomeGuard } from './guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: AuthRedirectionFn
  },
  {
    path: 'organization',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/auth/organization/organization.page').then(m => m.OrganizationPage),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'login',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/auth/login/login.page').then(m => m.LoginPage),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'social-login-auth',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/auth/social-login-auth/social-login-auth.page').then(m => m.SocialLoginAuthPage),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'password-reset',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/auth/reset-password/request/password-reset.page').then(m => m.PasswordResetPage),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'reset-password',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/auth/reset-password/reset/reset-password.page').then(m => m.ResetPasswordPage),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'register',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/auth/register/register.page').then(m => m.RegisterPage),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'home',
    loadComponent: () => import('./views/home/home.page').then(m => m.HomePage),
    canActivate: [AuthGuard, HomeGuard]
  },
  {
    path: 'dashboard',
    loadChildren: () => import('./views/dashboard/dashboard.module').then(m => m.DashboardModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'editor',
    data: { noMenu: true },
    loadChildren: () => import('./views/editor/editor.module').then(m => m.EditorModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'groups',
    loadChildren: () => import('./views/groups/groups.module').then(m => m.GroupsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'tabs',
    loadChildren: () => import('./views/tabs/tabs.module').then(m => m.TabsPageModule),
  },
  {
    path: 'calendar',
    loadComponent: () => import('./views/calendar/calendar.page').then(m => m.CalendarPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'people',
    loadChildren: () => import('./views/people/people.module').then(m => m.PeoplePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'map',
    loadComponent: () => import('./views/map/map.page').then(m => m.MapPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'map/:floorId',
    loadComponent: () => import('./views/map/map.page').then(m => m.MapPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'profile',
    loadComponent: () => import('./views/profile/profile.page').then(m => m.ProfilePage),
    canActivate: [AuthGuard]
  },
  {
    path: 'refresh',
    loadComponent: () => import('./views/refresh/refresh.page').then(m => m.RefreshPage)
  },
  {
    path: 'update-app',
    loadComponent: () => import('./views/placeholder/update-app/update-app.page').then(m => m.UpdateAppPage)
  },
  {
    path: 'tablet-settings',
    loadComponent: () => import('./views/tablet-settings/tablet-settings.page').then(m => m.TabletSettingsPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'amenities',
    loadChildren: () => import('./views/admin/corporate/amenities/amenities.module').then(m => m.AmenitiesModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-categories',
    loadChildren: () => import('./views/admin/corporate/area-categories/area-categories.module').then(m => m.AreaCategoriesModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-types',
    loadChildren: () => import('./views/admin/corporate/area-types/area-types.module').then(m => m.AreaTypesModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-groups',
    loadChildren: () => import('./views/admin/corporate/area-groups/area-groups.module').then(m => m.AreaGroupsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'areas',
    loadChildren: () => import('./views/admin/corporate/areas/areas.module').then(m => m.AreasModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'availability-dashboard',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/admin/corporate/availability-dashboard/availability-dashboard.module').then(m => m.AvailabilityDashboardModule)
  },
  {
    path: 'availability-dashboard-configs',
    loadChildren: () => import('./views/admin/corporate/availability-dashboard/configs/availability-dashboard-configs.module').then(m => m.AvailabilityDashboardConfigsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'availability-dashboard-config',
    redirectTo: 'availability-dashboard-configs'
  },
  {
    path: 'gym-occupancy',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/reports/gym-occupancy/gym-occupancy.page').then(m => m.GymOccupancyPage)
  },
  {
    path: 'gym-occupancy-configs',
    loadComponent: () => import('./views/admin/gym-config/gym-occupancy-configs.page').then(m => m.GymOccupancyConfigsPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'gym-occupancy-config',
    redirectTo: 'gym-occupancy-configs'
  },
  {
    path: 'alerts',
    loadChildren: () => import('./views/admin/alerts/alerts/alerts.module').then(m => m.AlertsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'temperature-alerts',
    loadChildren: () => import('./views/admin/alerts/temperature-alerts/temperature-alerts.module').then(m => m.TemperatureAlertsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'alert-survey',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/admin/alerts/alerts/alert-survey/alert-survey.module').then(m => m.AlertSurveyModule)
  },
  {
    path: 'configure-images',
    loadChildren: () => import('./views/admin/vubook/booking-images/booking-images.module').then(m => m.BookingImagesModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-images',
    redirectTo: 'configure-images'
  },
  {
    path: 'wayfinder-configs',
    loadChildren: () => import('./views/admin/wayfinder/wayfinder-configs/wayfinder-configs.module').then(m => m.WayfinderConfigsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'wayfinder',
    loadChildren: () => import('./views/admin/wayfinder/wayfinder.module').then(m => m.WayfinderPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'wayfinder-route',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/wayfinder-route/wayfinder-route/wayfinder-route.module').then(m => m.WayfinderRoutePageModule)
  },
  {
    path: 'wayfinder-route/:entry',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/wayfinder-route/wayfinder-route/wayfinder-route.module').then(m => m.WayfinderRoutePageModule)
  },
  {
    path: 'wayfinder-route/:entry/:organization',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/wayfinder-route/wayfinder-route/wayfinder-route.module').then(m => m.WayfinderRoutePageModule)
  },
  // Reports start
  {
    path: 'sensor-dashboard',
    loadComponent: () => import('./views/reports/sensor-dashboard/sensor-dashboard.page').then(m => m.SensorDashboardPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-details',
    loadComponent: () => import('./views/reports/sensor-dashboard/area-details/area-details.page').then(m => m.AreaDetailsPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-dashboard',
    loadComponent: () => import('./views/reports/booking-dashboard/booking-dashboard.page').then(m => m.BookingDashboardPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-performance',
    loadComponent: () => import('./views/reports/area-performance/area-performance.page').then(m => m.AreaPerformancePage),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-occupancy-full',
    loadComponent: () => import('./views/reports/area-occupancy-full/area-occupancy-full.page').then(m => m.AreaOccupancyFullPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-occupancy',
    loadComponent: () => import('./views/reports/area-occupancy/area-occupancy.page').then(m => m.AreaOccupancyPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'temperature-report',
    loadComponent: () => import('./views/reports/temperature-report/temperature-report.page').then(m => m.TemperatureReportPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'executive-dashboard',
    loadComponent: () => import('./views/reports/executive-dashboard/executive-dashboard.page').then(m => m.ExecutiveDashboardPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'heat-map',
    loadComponent: () => import('./views/reports/heat-map/heatmap.page').then(m => m.HeatMapPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'active-passive-heat-map',
    redirectTo: 'workstation-usage'
  },
  {
    path: 'workstation-usage',
    loadComponent: () => import('./views/reports/workstation-usage/workstation-usage.page').then(m => m.WorkstationUsagePage),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-heat-map',
    loadComponent: () => import('./views/reports/booking-heat-map/booking-heatmap.page').then(m => m.BookingHeatMapPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'daily-area-usage',
    loadComponent: () => import('./views/reports/daily-area-usage/daily-area-usage.page').then(m => m.DailyAreaUsagePage),
    canActivate: [AuthGuard]
  },
  {
    path: 'future-booking',
    loadComponent: () => import('./views/reports/future-booking/future-booking.page').then(m => m.FutureBookingPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'daily-booking',
    loadComponent: () => import('./views/reports/daily-booking/daily-booking.page').then(m => m.DailyBookingPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'automated-booking',
    loadComponent: () => import('./views/reports/automated-booking/automated-booking.page').then(m => m.AutomatedBookingPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-category-analysis-legacy',
    loadComponent: () => import('./views/reports/area-category-analysis/legacy/area-category-analysis.page').then(m => m.AreaCategoryAnalysisPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-category-analysis',
    loadComponent: () => import('./views/reports/area-category-analysis/area-category-analysis.page').then(m => m.AreaCategoryAnalysisPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-category-analysis-v2',
    redirectTo: 'area-category-analysis'
  },
  {
    path: 'booking-analysis',
    loadComponent: () => import('./views/reports/booking-analysis/booking-analysis.page').then(m => m.BookingAnalysisPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'real-time-dashboard',
    loadComponent: () => import('./views/reports/real-time-dashboard/real-time-dashboard.page').then(m => m.RealTimeDashboardPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'building-occupancy-dashboard',
    loadComponent: () => import('./views/reports/building-occupancy-dashboard/building-occupancy-dashboard.page').then(m => m.BuildingOccupancyDashboardPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'current-occupancy',
    loadChildren: () => import('./views/reports/current-occupancy/current-occupancy.module').then(m => m.CurrentOccupancyPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'building-stack-plan',
    loadComponent: () => import('./views/reports/building-stack-plan/building-stack-plan.page').then(m => m.BuildingStackPlanPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-report',
    loadComponent: () => import('./views/reports/booking-report/booking-report.page').then(m => m.BookingReportPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-report-anonymous',
    loadComponent: () => import('./views/reports/booking-report-anonymous/booking-report-anonymous.page').then(m => m.BookingReportAnonymousPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'user-bookings',
    loadComponent: () => import('./views/reports/user-bookings/user-bookings.page').then(m => m.UserBookingsPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'schedule-custom-reports',
    loadComponent: () => import('./views/reports/schedule-custom-reports/schedule-custom-reports.page').then(m => m.ScheduleCustomReportsPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'real-time-dashboard-v2',
    loadComponent: () => import('./views/reports/real-time-dashboard-v2/real-time-dashboard-v2.page').then(m => m.RealTimeDashboardV2Page),
    canActivate: [AuthGuard]
  },
  {
    path: 'location-performance',
    loadComponent: () => import('./views/reports/location-performance/location-performance.page').then(m => m.LocationPerformancePage),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-utilization-map',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/reports/area-utilization-map/area-utilization-map.page').then(m => m.AreaUtilizationMapPage)
  },
  {
    path: 'current-occupancy-map',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/current-occupancy-map/current-occupancy-map.page').then(m => m.CurrentOccupancyMapPage)
  },
  // Reports end
  // Monitoring start
  {
    path: 'motion-zone-analyzer',
    loadComponent: () => import('./views/monitoring/motion-zone-analyzer/motion-zone-analyzer.page').then(m => m.MotionZoneAnalyzerPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'motion-zone-report',
    loadComponent: () => import('./views/monitoring/motion-zone-report/motion-zone-report.page').then(m => m.MotionZoneReportPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'down-sensor-areas',
    loadComponent: () => import('./views/monitoring/down-sensor-areas/down-sensor-areas.page').then(m => m.DownSensorAreasPage),
    canActivate: [AuthGuard]
  },
  // {
  //   path: 'occupancy-status',
  //   loadComponent: () => import('./views/monitoring/occupancy-sensor-status/occupancy-sensor-status.page').then(m => m.OccupancySensorStatusPage),
  //   canActivate: [AuthGuard]
  // },
  {
    path: 'sensor-performance',
    loadComponent: () => import('./views/monitoring/sensor-performance/sensor-performance.page').then(m => m.SensorPerformancePage),
    canActivate: [AuthGuard]
  },
  {
    path: 'unassigned-sensors',
    loadComponent: () => import('./views/monitoring/unassigned-sensors/unassigned-sensors.page').then(m => m.UnassignedSensorsPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'sensor-status',
    loadComponent: () => import('./views/monitoring/sensor-status/sensor-status.page').then(m => m.SensorStatusPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'gateway-status',
    loadComponent: () => import('./views/monitoring/gateway-status/gateway-status.page').then(m => m.GatewayStatusPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'sensor-map',
    loadComponent: () => import('./views/monitoring/sensor-map/sensor-map.page').then(m => m.SensorMapPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'down-sensors',
    loadComponent: () => import('./views/monitoring/down-sensors/down-sensors.page').then(m => m.DownSensorPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'down-gateways',
    loadComponent: () => import('./views/monitoring/down-gateways/down-gateways.page').then(m => m.DownGatewaysPage),
    canActivate: [AuthGuard]
  },
  // Monitoring end
  {
    path: 'business-divisions',
    loadChildren: () => import('./views/admin/corporate/business-divisions/business-divisions.page').then(m => m.BusinessDivisionsPage),
    canActivate: [AuthGuard]
  },
  // {
  //   path: 'business-division',
  //   redirectTo: 'business-divisions'
  // },
  {
    path: 'locations',
    loadChildren: () => import('./views/admin/campus/locations/locations.module').then(m => m.LocationsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'buildings',
    loadChildren: () => import('./views/admin/campus/buildings/buildings.module').then(m => m.BuildingsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'floors',
    loadChildren: () => import('./views/admin/campus/floors/floors.module').then(m => m.FloorsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'neighborhoods',
    loadChildren: () => import('./views/admin/campus/neighborhoods/neighborhoods.module').then(m => m.NeighborhoodsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'maps',
    loadChildren: () => import('./views/admin/campus/maps/maps.module').then(m => m.MapsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'maps/:id',
    loadChildren: () => import('./views/admin/campus/maps/view-map/map.module').then(m => m.MapModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'departments',
    loadChildren: () => import('./views/admin/corporate/department/department.module').then(m => m.DepartmentPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'brand-info',
    loadChildren: () => import('./views/admin/system/brand-info/brand-info.module').then(m => m.BrandInfoPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'notifications',
    loadChildren: () => import('./views/admin/system/notifications/notifications.module').then(m => m.NotificationsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'user-roles',
    loadChildren: () => import('./views/admin/system/user-roles/user-roles.module').then(m => m.UserRolesModule),
    canActivate: [AuthGuard]
  },
  // {
  //   path: 'user-types',
  //   redirectTo: 'user-roles'
  // },
  {
    path: 'sso-config',
    loadChildren: () => import('./views/admin/system/sso-config/sso-config.module').then(m => m.SSOConfigPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'webhooks',
    loadComponent: () => import('./views/admin/system/webhooks/webhooks.page').then(m => m.WebhooksPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-restrictions',
    loadChildren: () => import('./views/admin/system/booking-restrictions/booking-restrictions.module').then(m => m.BookingRestrictionsModule),
    canActivate: [AuthGuard]
  },
  // {
  //   path: 'user-groups',
  //   redirectTo: 'booking-restrictions'
  // },
  {
    path: 'system-params',
    loadChildren: () => import('./views/admin/system/system-params/system-params.module').then(m => m.SystemParamsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'system-parameters',
    redirectTo: 'system-params'
  },
  {
    path: 'users',
    loadChildren: () => import('./views/admin/system/users/users.module').then(m => m.UsersModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-reminder-email-config',
    loadChildren: () => import('./views/admin/system/booking-reminder-email-config/booking-reminder-email-config.module').then(m => m.BookingReminderEmailConfigPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'networks',
    loadChildren: () => import('./views/admin/technology/networks/networks.module').then(m => m.NetworksPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'gateways',
    loadChildren: () => import('./views/admin/technology/gateways/gateways.module').then(m => m.GatewaysPageModule),
    canActivate: [AuthGuard]
  },
  // {
  //   path: 'gateway',
  //   redirectTo: 'gateways'
  // },
  {
    path: 'sensors',
    loadChildren: () => import('./views/admin/technology/sensors/sensors.module').then(m => m.SensorsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'assets',
    loadChildren: () => import('./views/asset-tracking/assets/assets.module').then(m => m.AssetsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'asset-types',
    loadChildren: () => import('./views/asset-tracking/asset-types/asset-types.module').then(m => m.AssetTypesModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'api-docs',
    data: { noMenu: true, noAuth: true },
    loadComponent: () => import('./views/api-docs/api-docs.page').then(m => m.ApiDocsPage)
  }
  //#endregion
];

const commandCenterRoutes: Route = {
  path: 'admin',
  canActivate: [AdminGuard],
  runGuardsAndResolvers: 'always',
  children: [
    {
      path: 'client-dashboard',
      loadChildren: () => import('./views/admin/command-center/client-dashboard/client-dashboard.module').then(m => m.ClientDashboardPageModule)
    },
    {
      path: 'battery-status',
      loadChildren: () => import('./views/admin/command-center/battery-status/battery-status.module').then(m => m.BatteryStatusPageModule),
    },
    {
      path: 'battery-types',
      loadChildren: () => import('./views/admin/command-center/battery-types/battery-types.module').then(m => m.BatteryTypesModule),
    },
    {
      path: 'firmware-management',
      loadChildren: () => import('./views/admin/command-center/firmware-types/firmware-types.module').then(m => m.FirmwareTypesModule),
    },
    {
      path: 'firmware-deployment',
      loadChildren: () => import('./views/admin/command-center/firmware-deployment/firmware-deployment.module').then(m => m.FirmwareDeploymentPageModule),
    },
    {
      path: 'network-types',
      loadChildren: () => import('./views/admin/command-center/network-types/network-types.module').then(m => m.NetworkTypesModule),
    },
    {
      path: '**',
      redirectTo: 'client-dashboard'
    }
  ]
};

// keep it at last index
const fallBackRoute: Route = {
  path: '**',
  redirectTo: 'home'
};

@NgModule({
  imports: [
    RouterModule.forRoot([...routes, commandCenterRoutes, fallBackRoute],
      {
        useHash: true,
        preloadingStrategy: PreloadAllModules,
        onSameUrlNavigation: 'reload'
      }
    )
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
