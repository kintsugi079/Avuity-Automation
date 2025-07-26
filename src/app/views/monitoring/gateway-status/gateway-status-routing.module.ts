import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GatewayStatusPage } from './gateway-status.page';

const routes: Routes = [
  {
    path: '',
    component: GatewayStatusPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GatewayStatusPageRoutingModule { }
