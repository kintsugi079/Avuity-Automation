import { GoogleMapsModule } from '@angular/google-maps';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { BookingDashboardPageRoutingModule } from './booking-dashboard-routing.module';
import { BookingDashboardPage } from './booking-dashboard.page';

@NgModule({
  providers: [
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    GoogleMapsModule,
    BookingDashboardPageRoutingModule
  ],
  declarations: [BookingDashboardPage]
})
export class BookingDashboardPageModule { }
