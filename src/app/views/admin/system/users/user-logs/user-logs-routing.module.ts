import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserLogsPage } from './user-logs.page';

const routes: Routes = [
  {
    path: '',
    component: UserLogsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserLogsPageRoutingModule { }
