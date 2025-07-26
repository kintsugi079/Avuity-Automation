import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SocialLoginAuthPage } from './social-login-auth.page';

const routes: Routes = [
  {
    path: '',
    component: SocialLoginAuthPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SocialLoginAuthPageRoutingModule { }
