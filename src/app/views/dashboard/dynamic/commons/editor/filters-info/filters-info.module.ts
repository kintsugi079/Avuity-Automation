import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SkeletonModule } from '../../../../../../views/shared/fallback/skeleton/skeleton.module';
import { FiltersInfoComponent } from './filters-info.component';

@NgModule({
  declarations: [FiltersInfoComponent],
  exports: [FiltersInfoComponent],
  imports: [
    CommonModule,
    MatIconModule,
    MatTooltipModule,
    SkeletonModule
  ]
})
export class FiltersInfoModule { }
