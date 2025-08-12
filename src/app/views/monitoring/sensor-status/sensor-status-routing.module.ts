import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SensorStatusPage } from './sensor-status.page';

const routes: Routes = [
  {
    path: '',
    component: SensorStatusPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SensorStatusPageRoutingModule { }
