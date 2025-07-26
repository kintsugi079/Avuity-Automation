import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../guards/auth.guard';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: '',
        redirectTo: 'calendar',
        pathMatch: 'full'
      },
      {
        path: 'home/:location',
        loadChildren: () => import('../home/home.module').then(m => m.HomePageModule),
        canActivate: [AuthGuard]
      },
      {
        path: 'home',
        loadChildren: () => import('../home/home.module').then(m => m.HomePageModule),
        canActivate: [AuthGuard]
      },
      {
        path: 'calendar',
        loadChildren: () => import('../calendar/calendar.module').then(m => m.CalendarPageModule),
        canActivate: [AuthGuard]
      },
      {
        path: 'people',
        loadChildren: () => import('../people/people.module').then(m => m.PeoplePageModule),
        canActivate: [AuthGuard]
      },
      {
        path: 'map/:floorId',
        loadChildren: () => import('../map/map.module').then(m => m.MapPageModule),
        canActivate: [AuthGuard]
      },
      {
        path: 'map',
        loadChildren: () => import('../map/map.module').then(m => m.MapPageModule),
        canActivate: [AuthGuard]
      },
      {
        path: 'profile',
        loadChildren: () => import('../profile/profile.module').then(m => m.ProfilePageModule),
        canActivate: [AuthGuard]
      },
      {
        path: 'wayfinder-route',
        loadChildren: () => import('../wayfinder-route/wayfinder-route/wayfinder-route.module').then(m => m.WayfinderRoutePageModule),
        canActivate: [AuthGuard]
      },
      {
        path: 'wayfinder-route/:entry',
        loadChildren: () => import('../wayfinder-route/wayfinder-route/wayfinder-route.module').then(m => m.WayfinderRoutePageModule),
        canActivate: [AuthGuard]

      },
      {
        path: 'wayfinder-route/:entry/:organization',
        loadChildren: () => import('../wayfinder-route/wayfinder-route/wayfinder-route.module').then(m => m.WayfinderRoutePageModule),
        canActivate: [AuthGuard]
      },
      {
        path: 'social-login-auth',
        loadChildren: () => import('./../../views/auth/social-login-auth/social-login-auth.module').then(m => m.SocialLoginAuthPageModule)
      },
      {
        path: '**',
        redirectTo: 'calendar'
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabsPageRoutingModule { }
