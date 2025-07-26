import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { MaterialModule } from './material.module';
import { SensorDialogComponent } from './sensor-dialog.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule
  ],
  declarations: [SensorDialogComponent],
  exports: [SensorDialogComponent]
})
export class SensorDialogModule { }
