import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { IonicModule } from '@ionic/angular';
import { Alert } from './alert.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    MatProgressSpinnerModule
  ],
  declarations: [Alert]
})
export class AlertModule { }
