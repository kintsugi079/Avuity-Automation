import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectModule } from '../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectModule } from '../../../views/shared/fields/single-select/single-select.module';
import { PagerModule } from '../../../views/shared/pager/pager.module';
import { DownSensorAreasRoutingModule } from './down-sensor-areas-routing.module';
import { DownSensorAreasPage } from './down-sensor-areas.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    DownSensorAreasPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerModule,
    MaterialModule,
    SingleSelectModule,
    MultiSelectModule,
    NoDataFoundComponent,
    DownSensorAreasRoutingModule
  ]
})
export class DownSensorAreasModule { }
