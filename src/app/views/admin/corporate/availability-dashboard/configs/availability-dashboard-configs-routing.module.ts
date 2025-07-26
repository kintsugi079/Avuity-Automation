import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AvailabilityDashboardConfigsPage } from './availability-dashboard-configs.page';

const routes: Routes = [
  {
    path: '',
    component: AvailabilityDashboardConfigsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RoutingModule { }
