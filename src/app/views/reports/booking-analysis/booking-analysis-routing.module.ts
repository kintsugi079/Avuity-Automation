import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingAnalysisPage } from './booking-analysis.page';

const routes: Routes = [
  {
    path: '',
    component: BookingAnalysisPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingAnalysisPageRoutingModule { }
