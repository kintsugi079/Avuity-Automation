import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { ImgFileComponent } from '../shared/fields/img-file/img-file.component';
import { CurrentOccupancyMapPageRoutingModule } from './current-occupancy-map-routing.module';
import { CurrentOccupancyMapPage } from './current-occupancy-map.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    ImgFileComponent,
    CurrentOccupancyMapPageRoutingModule
  ],
  declarations: [CurrentOccupancyMapPage]
})
export class CurrentOccupancyMapPageModule { }
