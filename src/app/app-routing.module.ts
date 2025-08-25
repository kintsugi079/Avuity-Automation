import { NgModule } from '@angular/core';
import { PreloadAllModules, Route, RouterModule, Routes } from '@angular/router';
import { AdminGuard } from './guards/admin.guard';
import { AuthGuard, AuthRedirectionGuard } from './guards/auth.guard';
import { RouteGuard } from './guards/route.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/auth/auth-bridge/auth-bridge.module').then(m => m.AuthBridgePageModule),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'organization',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/auth/organization/organization.module').then(m => m.OrganizationPageModule),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'login',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/auth/login/login.module').then(m => m.LoginPageModule),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'social-login-auth',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/auth/social-login-auth/social-login-auth.module').then(m => m.SocialLoginAuthPageModule),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'password-reset',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/auth/reset-password/request/password-reset.module').then(m => m.PasswordResetPageModule),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'reset-password',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/auth/reset-password/reset/reset-password.module').then(m => m.ResetPasswordPageModule),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'register',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/auth/register/register.module').then(m => m.RegisterPageModule),
    canActivate: [AuthRedirectionGuard]
  },
  {
    path: 'home',
    loadChildren: () => import('./views/home/home.module').then(m => m.HomePageModule),
    canActivate: [AuthGuard, RouteGuard]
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
    loadChildren: () => import('./views/calendar/calendar.module').then(m => m.CalendarPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'people',
    loadChildren: () => import('./views/people/people.module').then(m => m.PeoplePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'map/:floorId',
    loadChildren: () => import('./views/map/map.module').then(m => m.MapPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'map',
    loadChildren: () => import('./views/map/map.module').then(m => m.MapPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'profile',
    loadChildren: () => import('./views/profile/profile.module').then(m => m.ProfilePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'sensor-dashboard',
    loadChildren: () => import('./views/reports/sensor-dashboard/sensor-dashboard.module').then(m => m.SensorDashboardPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-details',
    loadChildren: () => import('./views/reports/sensor-dashboard/area-details/area-details.module').then(m => m.AreaDetailsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-dashboard',
    loadChildren: () => import('./views/reports/booking-dashboard/booking-dashboard.module').then(m => m.BookingDashboardPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-performance',
    loadChildren: () => import('./views/reports/area-performance/area-performance.module').then(m => m.AreaPerformancePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-occupancy-full',
    loadChildren: () => import('./views/reports/area-occupancy-full/area-occupancy-full.module').then(m => m.AreaOccupancyFullPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-occupancy',
    loadChildren: () => import('./views/reports/area-occupancy/area-occupancy.module').then(m => m.AreaOccupancyPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'temperature-report',
    loadChildren: () => import('./views/reports/temperature-report/temperature-report.module').then(m => m.TemperatureReportPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'executive-dashboard',
    loadChildren: () => import('./views/reports/executive-dashboard/executive-dashboard.module').then(m => m.ExecutiveDashboardPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'heat-map',
    loadChildren: () => import('./views/reports/heat-map/heatmap.module').then(m => m.HeatMapPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'active-passive-heat-map',
    redirectTo: 'workstation-usage'
  },
  {
    path: 'workstation-usage',
    loadChildren: () => import('./views/reports/workstation-usage/workstation-usage.module').then(m => m.WorkstationUsagePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-heat-map',
    loadChildren: () => import('./views/reports/booking-heat-map/booking-heatmap.module').then(m => m.BookingHeatMapPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'daily-area-usage',
    loadChildren: () => import('./views/reports/daily-area-usage/dailyareausage.module').then(m => m.DailyAreaUsagePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'future-booking',
    loadChildren: () => import('./views/reports/future-booking/futurebooking.module').then(m => m.FutureBookingPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'daily-booking',
    loadChildren: () => import('./views/reports/daily-booking/dailybooking.module').then(m => m.DailyBookingePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'automated-booking',
    loadChildren: () => import('./views/reports/automated-booking/automatedbooking.module').then(m => m.AutomatedBookingPageModule),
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
    loadChildren: () => import('./views/reports/gym-occupancy/gym-occupancy.module').then(m => m.GymOccupancyModule)
  },
  {
    path: 'gym-occupancy-configs',
    loadChildren: () => import('./views/admin/gym-config/gym-occupancy-configs.module').then(m => m.GymOccupancyConfigModule),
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
  //#region Reports
  {
    path: 'area-category-analysis-legacy',
    loadChildren: () => import('./views/reports/area-category-analysis/legacy/area-category-analysis.module').then(m => m.AreaCategoryAnalysisPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-category-analysis',
    loadChildren: () => import('./views/reports/area-category-analysis/area-category-analysis.module').then(m => m.AreaCategoryAnalysisPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-category-analysis-v2',
    redirectTo: 'area-category-analysis'
  },
  {
    path: 'booking-analysis',
    loadChildren: () => import('./views/reports/booking-analysis/booking-analysis.module').then(m => m.BookingAnalysisPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'real-time-dashboard',
    loadChildren: () => import('./views/reports/real-time-dashboard/real-time-dashboard.module').then(m => m.RealTimeDashboardPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'building-occupancy-dashboard',
    loadChildren: () => import('./views/reports/building-occupancy-dashboard/building-occupancy-dashboard.module').then(m => m.BuildingOccupancyDashboardPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'current-occupancy',
    loadChildren: () => import('./views/reports/current-occupancy/current-occupancy.module').then(m => m.CurrentOccupancyPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'building-stack-plan',
    loadChildren: () => import('./views/reports/building-stack-plan/building-stack-plan.module').then(m => m.BuildingStackPlanPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-report',
    loadChildren: () => import('./views/reports/booking-report/bookingreport.module').then(m => m.BookingReportPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-report-anonymous',
    loadChildren: () => import('./views/reports/booking-report-anonymous/bookingreportanonymous.module').then(m => m.BookingReportAnonymousPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'user-bookings',
    loadChildren: () => import('./views/reports/user-bookings/user-bookings.module').then(m => m.UserBookingsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'refresh',
    loadChildren: () => import('./views/refresh/refresh.module').then(m => m.RefreshPageModule)
  },
  {
    path: 'update-app',
    loadChildren: () => import('./views/placeholder/update-app/update-app.module').then(m => m.UpdateAppPageModule)
  },
  {
    path: 'tablet-settings',
    loadChildren: () => import('./views/tablet-settings/tablet-settings.module').then(m => m.TabletSettingsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'motion-zone-report',
    loadChildren: () => import('./views/monitoring/motion-zone-report/motion-zone-report.module').then(m => m.MotionZoneReportPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'down-sensor-areas',
    loadChildren: () => import('./views/monitoring/down-sensor-areas/down-sensor-areas.module').then(m => m.DownSensorAreasModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'occupancy-status',
    loadChildren: () => import('./views/monitoring/occupancy-sensor-status/occupancy-sensor-status.module').then(m => m.OccupancySensorStatusModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'unassigned-sensors',
    loadChildren: () => import('./views/monitoring/unassigned-sensors/unassigned-sensors.module').then(m => m.UnassignedSensorsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'sensor-status',
    loadChildren: () => import('./views/monitoring/sensor-status/sensor-status.module').then(m => m.SensorStatusPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'business-divisions',
    loadChildren: () => import('./views/admin/corporate/business-divisions/business-divisions.module').then(m => m.BusinessDivisionsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'business-division',
    redirectTo: 'business-divisions'
  },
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
    path: 'location-performance',
    loadChildren: () => import('./views/reports/location-performance/location-performance.module').then(m => m.LocationPerformancePageModule),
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
  {
    path: 'user-types',
    redirectTo: 'user-roles'
  },
  {
    path: 'sso-config',
    loadChildren: () => import('./views/admin/system/sso-config/sso-config.module').then(m => m.SSOConfigPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'webhooks',
    loadChildren: () => import('./views/admin/system/webhooks/webhooks.module').then(m => m.WebhooksModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'booking-restrictions',
    loadChildren: () => import('./views/admin/system/booking-restrictions/booking-restrictions.module').then(m => m.BookingRestrictionsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'user-groups',
    redirectTo: 'booking-restrictions'
  },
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
    path: 'gateway-status',
    loadChildren: () => import('./views/monitoring/gateway-status/gateway-status.module').then(m => m.GatewayStatusPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'real-time-dashboard-v2',
    loadChildren: () => import('./views/reports/real-time-dashboard-v2/real-time-dashboard-v2.module').then(m => m.RealTimeDashboardV2PageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'networks',
    loadChildren: () => import('./views/admin/technology/networks/network.module').then(m => m.NetworkPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'down-sensors',
    loadChildren: () => import('./views/monitoring/down-sensors/down-sensors.module').then(m => m.DownSensorPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'down-gateways',
    loadChildren: () => import('./views/monitoring/down-gateways/down-gateways.module').then(m => m.DownGatewaysPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'gateways',
    loadChildren: () => import('./views/admin/technology/gateways/gateways.module').then(m => m.GatewaysPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'gateway',
    redirectTo: 'gateways'
  },
  {
    path: 'schedule-custom-reports',
    loadChildren: () => import('./views/reports/schedule-custom-reports/schedule-custom-reports.module').then(m => m.ScheduleCustomReportsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'sensor-map',
    loadChildren: () => import('./views/monitoring/sensor-map/sensor-map.module').then(m => m.SensorMapPageModule),
    canActivate: [AuthGuard]
  },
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
    loadChildren: () => import('./views/api-docs/api-docs.module').then(m => m.ApiDocsPageModule)
  },
  {
    path: 'motion-zone-analyzer',
    loadChildren: () => import('./views/monitoring/motion-zone-analyzer/motion-zone-analyzer.module').then(m => m.MotionZoneAnalyzerPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'area-utilization-map',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/reports/area-utilization-map/area-utilization-map.module').then(m => m.AreaUtilizationMapPageModule)
  },
  {
    path: 'current-occupancy-map',
    data: { noMenu: true, noAuth: true },
    loadChildren: () => import('./views/current-occupancy-map/current-occupancy-map.module').then(m => m.CurrentOccupancyMapPageModule)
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
  providers: [
    AuthRedirectionGuard,
    AuthGuard,
    RouteGuard,
    AdminGuard
  ],
  imports: [
    RouterModule.forRoot([...routes, commandCenterRoutes, fallBackRoute],
      {
        //enableTracing: true,
        useHash: true,
        preloadingStrategy: PreloadAllModules,
        onSameUrlNavigation: 'reload'
      }
    )
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
