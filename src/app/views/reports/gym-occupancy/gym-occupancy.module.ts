import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { BarChartModule } from '../../../views/shared/charts/bar-chart/bar-chart.module';
import { CalendarHeatmapModule } from '../../../views/shared/charts/calendar-heatmap/calendar-heatmap.module';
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
    BarChartModule,
    CalendarHeatmapModule,
    GymOccupancyRoutingModule
  ]
})
export class GymOccupancyModule { }
