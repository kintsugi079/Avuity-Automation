import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UnassignedSensorsPage } from './unassigned-sensors.page';

const routes: Routes = [
  {
    path: '',
    component: UnassignedSensorsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UnassignedSensorsPageRoutingModule { }
