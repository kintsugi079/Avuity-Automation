import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DownGatewaysPage } from './down-gateways.page';

const routes: Routes = [
  {
    path: '',
    component: DownGatewaysPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DownGatewaysPageRoutingModule { }
