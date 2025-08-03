import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../../views/shared/pager/pager.component';
import { MaterialModule } from './material.module';
import { ViewSensorRoutingModule } from './view-sensor-routing.module';
import { SensorViewComponent } from './view-sensor.component';

@NgModule({
  declarations: [
    SensorViewComponent
  ],
  imports: [
    CommonModule,
    IonicModule,
    PagerComponent,
    MaterialModule,
    NoDataFoundComponent,
    ViewSensorRoutingModule
  ]
})
export class ViewSensorModule { }
