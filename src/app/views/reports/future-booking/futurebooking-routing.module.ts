import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FutureBookingPage } from './futurebooking.page';

const routes: Routes = [
  {
    path: '',
    component: FutureBookingPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FutureBookingPageRoutingModule { }
