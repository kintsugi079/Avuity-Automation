import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { GatewayDialogComponent } from './gateway-dialog.component';
import { MaterialModule } from './material.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule
  ],
  declarations: [GatewayDialogComponent],
  exports: [GatewayDialogComponent]
})
export class GatewayDialogModule { }
