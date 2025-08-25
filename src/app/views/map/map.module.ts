import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { CountdownModule } from 'ngx-countdown';
import { GeneralAdmissionPageModule } from '../modals/general-admission/general-admission.module';
import { ReserveBookingPageModule } from '../modals/reserve-booking/reserve-booking.module';
import { MapDetailsPageModule } from './map-details/map-details.module';
import { MapFilterPageModule } from './map-filters/map-filters.module';
import { MapPageRoutingModule } from './map-routing.module';
import { MapPage } from './map.page';

@NgModule({
  declarations: [MapPage],
  imports: [
    CommonModule,
    IonicModule,

    // Material
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatMenuModule,
    // Material

    CountdownModule,
    MapDetailsPageModule,
    MapFilterPageModule,
    ReserveBookingPageModule,
    GeneralAdmissionPageModule,
    TranslateModule,
    MapPageRoutingModule
  ]
})
export class MapPageModule { }
