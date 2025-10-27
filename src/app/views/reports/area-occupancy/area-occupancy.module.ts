import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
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
    MatDateRangeModule,
    AreaOccupancyPageRoutingModule
  ]
})
export class AreaOccupancyPageModule { }
