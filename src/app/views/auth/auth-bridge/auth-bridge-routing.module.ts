import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthBridgePage } from './auth-bridge.page';

const routes: Routes = [
  {
    path: '',
    component: AuthBridgePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuthBridgePageRoutingModule { }
