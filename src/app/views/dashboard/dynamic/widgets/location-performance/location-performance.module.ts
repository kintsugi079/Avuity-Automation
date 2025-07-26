import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SkeletonModule } from '../../../../../views/shared/fallback/skeleton/skeleton.module';
import { FiltersInfoModule } from '../../commons/filters-info/filters-info.module';
import { LocationPerformanceWidget } from './location-performance.widget';

@NgModule({
  declarations: [
    LocationPerformanceWidget
  ],
  imports: [
    CommonModule,
    // Material
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    MatTooltipModule,
    // Material
    FiltersInfoModule,
    SkeletonModule
  ]
})
export class LocationPerformanceModule { }
