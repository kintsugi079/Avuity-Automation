import { NgModule } from '@angular/core';
import { LocationPerformanceModule } from './location-performance/location-performance.module';
import { MostBookedFloorsModule } from './most-booked-floors/most-booked-floors.module';

@NgModule({
  imports: [
    LocationPerformanceModule,
    MostBookedFloorsModule
  ],
  exports: [
    LocationPerformanceModule,
    MostBookedFloorsModule
  ]
})
export class WidgetModule { }
