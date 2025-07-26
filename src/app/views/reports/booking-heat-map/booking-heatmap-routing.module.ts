import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingHeatMapPage } from './booking-heatmap.page';

const routes: Routes = [
  {
    path: '',
    component: BookingHeatMapPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingHeapMapRoutingModule { }
