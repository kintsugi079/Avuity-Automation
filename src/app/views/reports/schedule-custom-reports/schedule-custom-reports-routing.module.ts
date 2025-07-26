import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ScheduleCustomReportsPage } from './schedule-custom-reports.page';

const routes: Routes = [
  {
    path: '',
    component: ScheduleCustomReportsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ScheduleCustomReportsPageRoutingModule { }
