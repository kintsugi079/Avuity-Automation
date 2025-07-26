import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { AvailabilityDashboardRoutingModule } from './availability-dashboard-routing.module';
import { AvailabilityDashboardPage } from './availability-dashboard.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AvailabilityDashboardPage
  ],
  imports: [
    CommonModule,
    IonicModule,
    NoDataFoundComponent,
    MaterialModule,
    AvailabilityDashboardRoutingModule
  ]
})
export class AvailabilityDashboardModule { }
