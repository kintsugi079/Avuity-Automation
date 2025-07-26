import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AvailabilityDashboardPage } from './availability-dashboard.page';

const routes: Routes = [
  {
    path: '',
    component: AvailabilityDashboardPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AvailabilityDashboardRoutingModule { }
