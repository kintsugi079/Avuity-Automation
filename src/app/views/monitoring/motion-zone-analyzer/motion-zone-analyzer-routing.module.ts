import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MotionZoneAnalyzerPage } from './motion-zone-analyzer.page';

const routes: Routes = [
  {
    path: '',
    component: MotionZoneAnalyzerPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MotionZoneAnalyzerPageRoutingModule {}
