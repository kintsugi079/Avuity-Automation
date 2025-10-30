import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule } from '@angular/material/paginator';
import { IonicModule } from '@ionic/angular';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';
import { MotionZoneMapModule } from '../../components/motion-zone-map/motion-zone-map.module';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
import { MotionZoneEditComponent } from './motion-zone-edit/motion-zone-edit.component';
import { MotionZoneReportPageRoutingModule } from './motion-zone-report-routing.module';
import { MotionZoneReportPage } from './motion-zone-report.page';

@NgModule({
  declarations: [
    MotionZoneReportPage,
    MotionZoneEditComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatFormFieldModule,
    MatButtonModule,
    MatPaginatorModule,
    FloorMapComponent,
    MotionZoneMapModule,
    NoDataFoundComponent,
    MotionZoneReportPageRoutingModule
  ]
})
export class MotionZoneReportPageModule { }
