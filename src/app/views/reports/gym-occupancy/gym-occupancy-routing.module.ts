import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GymOccupancyPage } from './gym-occupancy.page';

const routes: Routes = [
  {
    path: '',
    component: GymOccupancyPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GymOccupancyRoutingModule { }
