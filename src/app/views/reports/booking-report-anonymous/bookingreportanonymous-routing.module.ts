import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingReportAnonymousPage } from './bookingreportanonymous.page';

const routes: Routes = [
  {
    path: '',
    component: BookingReportAnonymousPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingReportAnonymousPageRoutingModule { }
