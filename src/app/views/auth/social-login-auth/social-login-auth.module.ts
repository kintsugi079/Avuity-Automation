import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { SocialLoginAuthPageRoutingModule } from './social-login-auth-routing.module';
import { SocialLoginAuthPage } from './social-login-auth.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SocialLoginAuthPageRoutingModule
  ],
  declarations: [SocialLoginAuthPage]
})
export class SocialLoginAuthPageModule { }
