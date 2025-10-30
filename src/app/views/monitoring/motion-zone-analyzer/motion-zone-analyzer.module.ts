import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';
import { MotionZoneMapModule } from '../../components/motion-zone-map/motion-zone-map.module';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
import { MaterialModule } from './material.module';
import { MotionZoneAnalyzerPageRoutingModule } from './motion-zone-analyzer-routing.module';
import { MotionZoneAnalyzerPage } from './motion-zone-analyzer.page';
import { SensorMessageComponent } from './sensor-message/sensor-message.component';

@NgModule({
  declarations: [
    MotionZoneAnalyzerPage,
    SensorMessageComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    IonicModule,
    FloorMapComponent,
    MotionZoneMapModule,
    NoDataFoundComponent,
    MotionZoneAnalyzerPageRoutingModule
  ]
})
export class MotionZoneAnalyzerPageModule { }
