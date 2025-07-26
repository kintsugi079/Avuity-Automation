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
    loadChildren: () => import('./edit-gateway/edit-gateway.module').then(m => m.EditGatewayModule)
  },
  {
    path: 'view-gateway/:id',
    loadChildren: () => import('./view-gateway/view-gateway.module').then(m => m.ViewGatewayModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GatewaysPageRoutingModule { }
