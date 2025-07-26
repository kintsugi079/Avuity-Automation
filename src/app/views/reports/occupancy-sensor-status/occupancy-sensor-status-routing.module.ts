import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OccupancySensorStatusPage } from './occupancy-sensor-status.page';

const routes: Routes = [
  {
    path: '',
    component: OccupancySensorStatusPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OccupancySensorStatusRoutingModule { }
