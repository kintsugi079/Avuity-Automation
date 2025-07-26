import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { RoutingModule } from './password-reset-routing.module';
import { PasswordResetPage } from './password-reset.page';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    TranslateModule,
    RoutingModule
  ],
  declarations: [PasswordResetPage]
})
export class PasswordResetPageModule { }
