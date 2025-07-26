import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TourMatMenuModule } from 'ngx-ui-tour-md-menu';
import { TourComponent } from './tour.component';

@NgModule({
  declarations: [
    TourComponent
  ],
  exports: [
    TourComponent
  ],
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTooltipModule,
    TourMatMenuModule
  ]
})
export class TourModule { }
