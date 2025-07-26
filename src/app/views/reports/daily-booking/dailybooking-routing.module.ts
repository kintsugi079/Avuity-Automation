import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DailyBookingPage } from './dailybooking.page';

const routes: Routes = [
  {
    path: '',
    component: DailyBookingPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DailyBookingPageRoutingModule { }
