import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { AreaDetailsComponent } from './heat-map-area/area-details.component';
import { HeapMapPageRoutingModule } from './heatmap-routing.module';
import { HeatMapPage } from './heatmap.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AreaDetailsComponent,
    HeatMapPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    MultiSelectComponent,
    MatDateRangeModule,
    HeapMapPageRoutingModule
  ]
})
export class HeatMapPageModule { }
