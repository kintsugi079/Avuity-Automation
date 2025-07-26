import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ViewGatewayComponent } from './view-gateway.component';

const routes: Routes = [
  {
    path: '',
    component: ViewGatewayComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ViewGatewayRoutingModule { }
