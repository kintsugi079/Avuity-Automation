import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SSOConfigPage } from './sso-config.page';

const routes: Routes = [
  {
    path: '',
    component: SSOConfigPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SSOConfigPageRoutingModule { }
