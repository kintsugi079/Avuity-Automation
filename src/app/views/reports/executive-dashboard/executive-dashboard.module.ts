import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { BarChartModule } from '../../../views/shared/charts/bar-chart/bar-chart.module';
import { MultiSelectModule } from '../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { ExecutiveDashboardRoutingModule } from './executive-dashboard-routing.module';
import { ExecutiveDashboardPage } from './executive-dashboard.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    ExecutiveDashboardPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    BarChartModule,
    SingleSelectComponent,
    MultiSelectModule,
    NgxDaterangepickerMd.forRoot(),
    ExecutiveDashboardRoutingModule
  ]
})
export class ExecutiveDashboardPageModule { }
