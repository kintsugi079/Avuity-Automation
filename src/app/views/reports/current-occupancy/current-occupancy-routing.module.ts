import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CurrentOccupancyPage } from './current-occupancy.page';

const routes: Routes = [
  {
    path: '',
    component: CurrentOccupancyPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CurrentOccupancyPageRoutingModule { }
