import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BuildingOccupancyDashboardPage } from './building-occupancy-dashboard.page';

const routes: Routes = [
  {
    path: '',
    component: BuildingOccupancyDashboardPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BuildingOccupancyDashboardPageRoutingModule { }
