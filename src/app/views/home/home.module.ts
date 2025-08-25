import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { BookingInfoPageModule } from '../modals/booking-info/booking-info.module';
import { ReserveBookingPageModule } from '../modals/reserve-booking/reserve-booking.module';
import { ViewMembersPageModule } from '../modals/view-members/view-members.module';
import { HomePageRoutingModule } from './home-routing.module';
import { HomePage } from './home.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatIconModule,
    TranslateModule,
    BookingInfoPageModule,
    ViewMembersPageModule,
    ReserveBookingPageModule,
    HomePageRoutingModule
  ],
  declarations: [HomePage]
})
export class HomePageModule { }
