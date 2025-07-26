import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { AreaPerformancePageRoutingModule } from './area-performance-routing.module';
import { AreaPerformancePage } from './area-performance.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    // Material
    NgxDaterangepickerMd.forRoot(),
    AreaPerformancePageRoutingModule
  ],
  declarations: [AreaPerformancePage]
})
export class AreaPerformancePageModule { }
