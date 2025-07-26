import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DailyAreaUsagePage } from './dailyareausage.page';

const routes: Routes = [
  {
    path: '',
    component: DailyAreaUsagePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DailyAreaUsagePageRoutingModule { }
