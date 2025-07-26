import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AreaOccupancyFullPage } from './area-occupancy-full.page';

const routes: Routes = [
  {
    path: '',
    component: AreaOccupancyFullPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreaOccupancyFullPageRoutingModule { }
