import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SensorPerformancePage } from './sensor-performance.page';

const routes: Routes = [
  {
    path: '',
    component: SensorPerformancePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SensorPerformanceRoutingModule { }
