import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AreaPerformancePage } from './area-performance.page';

const routes: Routes = [
  {
    path: '',
    component: AreaPerformancePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreaPerformancePageRoutingModule { }
