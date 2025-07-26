import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AreaOccupancyPage } from './area-occupancy.page';

const routes: Routes = [
  {
    path: '',
    component: AreaOccupancyPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreaOccupancyPageRoutingModule { }
