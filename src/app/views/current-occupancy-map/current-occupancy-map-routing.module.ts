import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CurrentOccupancyMapPage } from './current-occupancy-map.page';

const routes: Routes = [
  {
    path: '',
    component: CurrentOccupancyMapPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CurrentOccupancyMapPageRoutingModule { }
