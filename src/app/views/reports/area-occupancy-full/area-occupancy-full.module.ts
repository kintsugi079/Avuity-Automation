import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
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
    SingleSelectComponent,
    MultiSelectComponent,
    PagerComponent,
    NgxDaterangepickerMd.forRoot(),
    AreaOccupancyFullPageRoutingModule
  ]
})
export class AreaOccupancyFullPageModule { }
