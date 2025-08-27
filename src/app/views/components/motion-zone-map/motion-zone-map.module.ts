import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { IonicModule } from '@ionic/angular';
import { MaterialModule } from '../../admin/technology/sensors/material.module';
import { MotionZoneMapComponent } from './motion-zone-map.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        MatFormFieldModule,
        MaterialModule
    ],
    declarations: [MotionZoneMapComponent],
    exports: [MotionZoneMapComponent]
})
export class MotionZoneMapModule { }
