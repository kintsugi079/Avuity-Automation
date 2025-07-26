import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DownSensorAreasPage } from './down-sensor-areas.page';

const routes: Routes = [
  {
    path: '',
    component: DownSensorAreasPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DownSensorAreasRoutingModule { }
