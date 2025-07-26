import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingReminderEmailConfigPage } from './booking-reminder-email-config.page';

const routes: Routes = [
  {
    path: '',
    component: BookingReminderEmailConfigPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingReminderEmailConfigPageRoutingModule { }
