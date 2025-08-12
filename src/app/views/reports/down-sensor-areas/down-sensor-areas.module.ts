import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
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
    PagerComponent,
    MaterialModule,
    SingleSelectComponent,
    MultiSelectComponent,
    NoDataFoundComponent,
    DownSensorAreasRoutingModule
  ]
})
export class DownSensorAreasModule { }
