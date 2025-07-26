import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AutomatedBookingPage } from './automatedbooking.page';

const routes: Routes = [
  {
    path: '',
    component: AutomatedBookingPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AutomatedBookingPageRoutingModule { }
