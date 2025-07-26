import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DirectivesModule } from '../../../../directives/directives.module';
import { RoutingModule } from './reset-password-routing.module';
import { ResetPasswordPage } from './reset-password.page';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatProgressBarModule,
    DirectivesModule,
    RoutingModule
  ],
  declarations: [ResetPasswordPage]
})
export class ResetPasswordPageModule { }
