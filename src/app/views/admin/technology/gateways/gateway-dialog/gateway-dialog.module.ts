import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { GatewayDialogComponent } from './gateway-dialog.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatDialogModule,
    MatSelectModule
  ],
  declarations: [GatewayDialogComponent],
  exports: [GatewayDialogComponent]
})
export class GatewayDialogModule { }
