import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotificaitonsPage } from './notifications.page';

const routes: Routes = [
  {
    path: '',
    component: NotificaitonsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NotificationsRoutingModule { }
