import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { BookingPopupPage } from './bookingpopup.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    MatIconModule,
    TranslateModule
  ],
  declarations: [BookingPopupPage]
})
export class BookingPopupPageModule { }
