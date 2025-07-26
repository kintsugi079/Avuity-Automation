import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardComponent } from './dashboard.component';
import { ViewModule } from './dynamic/views/view.module';
import { WidgetModule } from './dynamic/widgets/widget.module';

import '../../utils/ext';

@NgModule({
  declarations: [
    DashboardComponent
  ],
  imports: [
    CommonModule,
    MatProgressBarModule,
    ViewModule,
    WidgetModule,
    DashboardRoutingModule
  ]
})
export class DashboardModule { }
