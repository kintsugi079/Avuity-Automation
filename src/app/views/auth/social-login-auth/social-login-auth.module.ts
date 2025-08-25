import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { SocialLoginAuthPageRoutingModule } from './social-login-auth-routing.module';
import { SocialLoginAuthPage } from './social-login-auth.page';

@NgModule({
  imports: [
    IonicModule,
    SocialLoginAuthPageRoutingModule
  ],
  declarations: [SocialLoginAuthPage]
})
export class SocialLoginAuthPageModule { }
