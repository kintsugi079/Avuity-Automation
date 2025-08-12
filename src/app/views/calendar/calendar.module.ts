import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FullCalendarModule } from '@fullcalendar/angular';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { BookingInfoPageModule } from '../modals/booking-info/booking-info.module';
import { BookingPopupPageModule } from '../modals/booking-popup/bookingpopup.module';
import { CalendarPageRoutingModule } from './calendar-routing.module';
import { CalendarPage } from './calendar.page';
import { DatePickerPageModule } from '../modals/date-picker/date-picker.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    FullCalendarModule,
    TranslateModule,
    BookingInfoPageModule,
    BookingPopupPageModule,
    DatePickerPageModule,
    CalendarPageRoutingModule
  ],
  declarations: [CalendarPage]
})
export class CalendarPageModule { }
