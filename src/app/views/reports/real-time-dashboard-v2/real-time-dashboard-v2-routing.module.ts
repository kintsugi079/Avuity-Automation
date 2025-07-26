import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RealTimeDashboardV2Page } from './real-time-dashboard-v2.page';

const routes: Routes = [
  {
    path: '',
    component: RealTimeDashboardV2Page
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RealTimeDashboardV2PageRoutingModule { }
