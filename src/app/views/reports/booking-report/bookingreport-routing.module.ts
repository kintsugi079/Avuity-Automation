import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingReportPage } from './bookingreport.page';

const routes: Routes = [
  {
    path: '',
    component: BookingReportPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingReportPageRoutingModule { }
