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
        pathMatch: 'full',
        redirectTo: 'calendar'
      },
      {
        path: 'social-login-auth',
        loadComponent: () => import('./../../views/auth/social-login-auth/social-login-auth.page').then(m => m.SocialLoginAuthPage)
      },
      {
        path: 'home/:location',
        loadComponent: () => import('../home/home.page').then(m => m.HomePage),
        canActivate: [AuthGuard]
      },
      {
        path: 'home',
        loadComponent: () => import('../home/home.page').then(m => m.HomePage),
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
        loadComponent: () => import('../profile/profile.page').then(m => m.ProfilePage),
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
