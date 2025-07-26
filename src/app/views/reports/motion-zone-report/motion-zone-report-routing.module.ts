import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MotionZoneReportPage } from './motion-zone-report.page';

const routes: Routes = [
  {
    path: '',
    component: MotionZoneReportPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MotionZoneReportPageRoutingModule { }
