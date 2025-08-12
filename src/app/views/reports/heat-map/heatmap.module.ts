import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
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
    NgxDaterangepickerMd.forRoot(),
    HeapMapPageRoutingModule
  ]
})
export class HeatMapPageModule { }
