import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkstationUsagePage } from './workstation-usage.page';

const routes: Routes = [
  {
    path: '',
    component: WorkstationUsagePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RoutingModule { }
