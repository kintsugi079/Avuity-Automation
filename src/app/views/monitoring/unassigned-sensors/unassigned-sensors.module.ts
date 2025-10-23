import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { IonicModule } from '@ionic/angular';
import { MotionZoneMapModule } from '../../components/motion-zone-map/motion-zone-map.module';
import { UnassignedSensorsPageRoutingModule } from './unassigned-sensors-routing.module';
import { UnassignedSensorsPage } from './unassigned-sensors.page';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatPaginatorModule,
    FloorMapComponent,
    MotionZoneMapModule,
    UnassignedSensorsPageRoutingModule
  ],
  declarations: [UnassignedSensorsPage]
})
export class UnassignedSensorsPageModule { }
