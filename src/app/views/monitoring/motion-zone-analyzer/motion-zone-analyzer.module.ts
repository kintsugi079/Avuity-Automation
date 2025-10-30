import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { FloorMapModule } from '../../components/floor-map/floor-map.module';
import { MotionZoneMapModule } from '../../components/motion-zone-map/motion-zone-map.module';
import { MaterialModule } from './material.module';
import { MotionZoneAnalyzerPageRoutingModule } from './motion-zone-analyzer-routing.module';
import { MotionZoneAnalyzerPage } from './motion-zone-analyzer.page';
import { SensorMessageComponent } from './sensor-message/sensor-message.component';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    IonicModule,
    MatPaginatorModule,
    FloorMapModule,
    MotionZoneMapModule,
    NoDataFoundComponent,
    NgxDaterangepickerMd.forRoot(),
    MotionZoneAnalyzerPageRoutingModule
  ],
  declarations: [
    MotionZoneAnalyzerPage,
    SensorMessageComponent
  ]
})
export class MotionZoneAnalyzerPageModule { }
