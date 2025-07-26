import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { CalendarHeatmapComponent } from './calendar-heatmap.component';

@NgModule({
  imports: [CommonModule],
  declarations: [CalendarHeatmapComponent],
  exports: [CalendarHeatmapComponent]
})
export class CalendarHeatmapModule { }
