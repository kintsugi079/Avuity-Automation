import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { RealTimeDashboardPageRoutingModule } from './real-time-dashboard-routing.module';
import { RealTimeDashboardPage } from './real-time-dashboard.page';

@NgModule({
  declarations: [
    RealTimeDashboardPage
  ],
  imports: [
    CommonModule,
    IonicModule,
    SingleSelectComponent,
    RealTimeDashboardPageRoutingModule
  ]
})
export class RealTimeDashboardPageModule { }
