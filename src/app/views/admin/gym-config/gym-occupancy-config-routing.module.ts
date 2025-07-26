import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GymOccupancyConfigsPage } from './gym-occupancy-configs.page';

const routes: Routes = [
  {
    path: '',
    component: GymOccupancyConfigsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GymOccupancyConfigsRoutingModule { }
