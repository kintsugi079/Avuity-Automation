import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';
import { MotionZoneMapModule } from '../../components/motion-zone-map/motion-zone-map.module';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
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
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatIconModule,
    MatPaginatorModule,
    MatTooltipModule,
    FloorMapComponent,
    MotionZoneMapModule,
    NoDataFoundComponent,
    MotionZoneAnalyzerPageRoutingModule
  ]
})
export class MotionZoneAnalyzerPageModule { }
