import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
// import { CalendarModule } from 'ion2-calendar';
import { DatePickerPageModule } from '../../modals/date-picker/date-picker.module';
import { MapDetailsComponent } from './map-details.component';
import { MatSearchSelectComponent } from '../../shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../shared/fields/material/single-select/single-select.component';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    ReactiveFormsModule,

    // Material
    ScrollingModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    // Material

    // CalendarModule,
    MatSearchSelectComponent,
    MatSingleSelectComponent,
    DatePickerPageModule,
    TranslateModule
  ],
  declarations: [MapDetailsComponent]
})
export class MapDetailsPageModule { }
