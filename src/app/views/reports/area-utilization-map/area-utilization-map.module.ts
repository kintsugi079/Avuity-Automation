import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';
import { AreaUtilizationMapPageRoutingModule } from './area-utilization-map-routing.module';
import { AreaUtilizationMapPage } from './area-utilization-map.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FloorMapComponent,
    AreaUtilizationMapPageRoutingModule
  ],
  declarations: [AreaUtilizationMapPage]
})
export class AreaUtilizationMapPageModule { }
