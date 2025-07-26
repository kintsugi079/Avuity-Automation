import { GoogleMapsModule } from '@angular/google-maps';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { SensorDashboardPageRoutingModule } from './sensor-dashboard-routing.module';
import { SensorDashboardPage } from './sensor-dashboard.page';
import { MarkerClusterer } from '@googlemaps/markerclusterer';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    GoogleMapsModule,
    SensorDashboardPageRoutingModule
  ],
  declarations: [SensorDashboardPage]
})
export class SensorDashboardPageModule { }
