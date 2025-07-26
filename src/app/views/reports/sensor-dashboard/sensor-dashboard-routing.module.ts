import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SensorDashboardPage } from './sensor-dashboard.page';

const routes: Routes = [
  {
    path: '',
    component: SensorDashboardPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SensorDashboardPageRoutingModule { }
