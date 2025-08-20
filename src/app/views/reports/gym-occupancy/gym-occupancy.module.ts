import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { BarChartComponent } from '../../../views/shared/charts/bar-chart/bar-chart.component';
import { CalendarHeatmapComponent } from '../../../views/shared/charts/calendar-heatmap/calendar-heatmap.component';
import { GymOccupancyRoutingModule } from './gym-occupancy-routing.module';
import { GymOccupancyPage } from './gym-occupancy.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    GymOccupancyPage
  ],
  imports: [
    CommonModule,
    IonicModule,
    MaterialModule,
    BarChartComponent,
    CalendarHeatmapComponent,
    GymOccupancyRoutingModule
  ]
})
export class GymOccupancyModule { }
