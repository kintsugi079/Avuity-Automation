import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { AreaOccupancyPageRoutingModule } from './area-occupancy-routing.module';
import { AreaOccupancyPage } from './area-occupancy.page';

@NgModule({
  declarations: [
    AreaOccupancyPage
  ],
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
    AreaOccupancyPageRoutingModule
  ]
})
export class AreaOccupancyPageModule { }
