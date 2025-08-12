import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SkeletonComponent } from '../../../../../../views/shared/fallback/skeleton/skeleton.component';
import { FiltersInfoModule } from '../../../commons/editor/filters-info/filters-info.module';
import { FiltersModule } from '../../../commons/editor/filters/filters.module';
import { LocationPerformanceWidget } from './location-performance.widget';

@NgModule({
  declarations: [LocationPerformanceWidget],
  exports: [LocationPerformanceWidget],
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
    FiltersModule,
    SkeletonComponent
  ]
})
export class LocationPerformanceModule { }
