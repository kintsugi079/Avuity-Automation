import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TemperatureAlertsPage } from './temperature-alerts.page';

const routes: Routes = [
  {
    path: '',
    component: TemperatureAlertsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TemperatureAlertsRoutingModule { }
