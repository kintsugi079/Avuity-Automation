import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { MatSingleSelectComponent } from '../../../views/shared/fields/material/single-select/single-select.component';
import { AreaDetailComponent } from './area-detail/area-detail.component';
import { CurrentOccupancyPageRoutingModule } from './current-occupancy-routing.module';
import { CurrentOccupancyPage } from './current-occupancy.page';

@NgModule({
  declarations: [
    AreaDetailComponent,
    CurrentOccupancyPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatTooltipModule,
    MatSingleSelectComponent,
    CurrentOccupancyPageRoutingModule
  ]
})
export class CurrentOccupancyPageModule { }
