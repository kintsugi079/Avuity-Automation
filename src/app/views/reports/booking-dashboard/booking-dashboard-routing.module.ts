import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingDashboardPage } from './booking-dashboard.page';

const routes: Routes = [
  {
    path: '',
    component: BookingDashboardPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingDashboardPageRoutingModule { }
