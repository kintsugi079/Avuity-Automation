import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { CountdownModule } from 'ngx-countdown';
import { DatePickerPageModule } from '../modals/date-picker/date-picker.module';
import { GeneralAdmissionPageModule } from '../modals/general-admission/general-admission.module';
import { ReserveBookingPageModule } from '../modals/reserve-booking/reserve-booking.module';
import { MatSearchSelectComponent } from '../shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../shared/fields/material/single-select/single-select.component';
import { MapDetailsComponent } from './map-details/map-details/map-details.component';
import { MapFilterPageModule } from './map-filters/map-filters.module';
import { MapPageRoutingModule } from './map-routing.module';
import { MapPage } from './map.page';

@NgModule({
  declarations: [
    MapPage,
    MapDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    ScrollingModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatMenuModule,
    MatSelectModule,
    // Material
    CountdownModule,
    MatSearchSelectComponent,
    MatSingleSelectComponent,
    TranslateModule,
    // Page Modules
    MapFilterPageModule,
    DatePickerPageModule,
    ReserveBookingPageModule,
    GeneralAdmissionPageModule,
    // Page Modules
    MapPageRoutingModule
  ]
})
export class MapPageModule { }
