import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingRestrictionsPage } from './booking-restrictions.page';

const routes: Routes = [
  {
    path: '',
    component: BookingRestrictionsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingRestrictionsRoutingModule { }
