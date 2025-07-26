import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RealTimeDashboardPage } from './real-time-dashboard.page';

const routes: Routes = [
  {
    path: '',
    component: RealTimeDashboardPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RealTimeDashboardPageRoutingModule { }
