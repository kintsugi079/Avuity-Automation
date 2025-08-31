import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GatewaysPage } from './gateways.page';

const routes: Routes = [
  {
    path: '',
    component: GatewaysPage
  },
  {
    path: 'edit-gateway/:id',
    loadComponent: () => import('./edit-gateway/edit-gateway.page').then(m => m.EditGatewayPage)
  },
  {
    path: 'view-gateway/:id',
    loadComponent: () => import('./view-gateway/view-gateway.page').then(m => m.ViewGatewayPage)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GatewaysPageRoutingModule { }
