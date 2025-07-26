import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ExecutiveDashboardPage } from './executive-dashboard.page';

const routes: Routes = [
  {
    path: '',
    component: ExecutiveDashboardPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ExecutiveDashboardRoutingModule {}
