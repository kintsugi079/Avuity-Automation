import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { MatSingleSelectModule } from '../../../views/shared/fields/material/single-select/single-select.module';
import { AreaDetailComponent } from './area-detail/area-detail.component';
import { CurrentOccupancyPageRoutingModule } from './current-occupancy-routing.module';
import { CurrentOccupancyPage } from './current-occupancy.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AreaDetailComponent,
    CurrentOccupancyPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    MatSingleSelectModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    CurrentOccupancyPageRoutingModule
  ]
})
export class CurrentOccupancyPageModule { }
