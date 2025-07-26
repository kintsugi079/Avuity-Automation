import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SensorMapPage } from './sensor-map.page';

const routes: Routes = [
  {
    path: '',
    component: SensorMapPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SensorMapPageRoutingModule { }
