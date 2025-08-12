import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { MatSingleSelectComponent } from '../../../views/shared/fields/material/single-select/single-select.component';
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
    MatSingleSelectComponent,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    CurrentOccupancyPageRoutingModule
  ]
})
export class CurrentOccupancyPageModule { }
