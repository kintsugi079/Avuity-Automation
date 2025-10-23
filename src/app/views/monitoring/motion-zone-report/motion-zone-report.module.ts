import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule } from '@angular/material/paginator';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';
import { MotionZoneMapModule } from '../../components/motion-zone-map/motion-zone-map.module';
import { MotionZoneEditComponent } from './motion-zone-edit/motion-zone-edit.component';
import { MotionZoneReportPageRoutingModule } from './motion-zone-report-routing.module';
import { MotionZoneReportPage } from './motion-zone-report.page';

@NgModule({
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
    NgxDaterangepickerMd.forRoot(),
    MotionZoneReportPageRoutingModule
  ],
  declarations: [
    MotionZoneReportPage,
    MotionZoneEditComponent
  ]
})
export class MotionZoneReportPageModule { }
