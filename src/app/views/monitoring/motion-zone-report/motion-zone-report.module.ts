import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule } from '@angular/material/paginator';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { FloorMapModule } from '../../components/floor-map/floor-map.module';
import { MotionZoneMapModule } from '../../components/motion-zone-map/motion-zone-map.module';
import { MotionZoneEditComponent } from './motion-zone-edit/motion-zone-edit.component';
import { MotionZoneReportPageRoutingModule } from './motion-zone-report-routing.module';
import { MotionZoneReportPage } from './motion-zone-report.page';
import { MatButtonModule } from '@angular/material/button';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatFormFieldModule,
    MatButtonModule,
    MatPaginatorModule,
    FloorMapModule,
    MotionZoneMapModule,
    NoDataFoundComponent,
    NgxDaterangepickerMd.forRoot(),
    MotionZoneReportPageRoutingModule
  ],
  declarations: [
    MotionZoneReportPage,
    MotionZoneEditComponent
  ]
})
export class MotionZoneReportPageModule { }
