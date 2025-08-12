import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { MotionZoneMapModule } from '../../../../../views/components/motion-zone-map/motion-zone-map.module';
import { MatSearchMultiSelectComponent } from '../../../../../views/shared/fields/material/search-multi-select/search-multi-select.component';
import { EditSensorRoutingModule } from './edit-sensor-routing.module';
import { EditSensorComponent } from './edit-sensor.component';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    EditSensorComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    MatSearchMultiSelectComponent,
    MotionZoneMapModule,
    EditSensorRoutingModule
  ]
})
export class EditSensorModule { }
