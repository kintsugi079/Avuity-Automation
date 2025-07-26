import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AreaUtilizationMapPageRoutingModule } from './area-utilization-map-routing.module';

import { AreaUtilizationMapPage } from './area-utilization-map.page';
import { FloorMapModule } from '../../components/floor-map/floor-map.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FloorMapModule,
    AreaUtilizationMapPageRoutingModule
  ],
  declarations: [AreaUtilizationMapPage]
})
export class AreaUtilizationMapPageModule {}
