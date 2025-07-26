import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LocationPerformancePage } from './location-performance.page';

const routes: Routes = [
  {
    path: '',
    component: LocationPerformancePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LocationPerformancePageRoutingModule { }
