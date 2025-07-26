import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { MultiSelectModule } from '../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectModule } from '../../../views/shared/fields/single-select/single-select.module';
import { PagerModule } from '../../../views/shared/pager/pager.module';
import { AreaOccupancyFullPageRoutingModule } from './area-occupancy-full-routing.module';
import { AreaOccupancyFullPage } from './area-occupancy-full.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AreaOccupancyFullPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    SingleSelectModule,
    MultiSelectModule,
    PagerModule,
    NgxDaterangepickerMd.forRoot(),
    AreaOccupancyFullPageRoutingModule
  ]
})
export class AreaOccupancyFullPageModule { }
