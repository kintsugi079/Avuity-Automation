import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { DirectivesModule } from '../../../directives/directives.module';
import { DatePickerPageModule } from '../../modals/date-picker/date-picker.module';
import { MatSearchSelectComponent } from '../../shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../shared/fields/material/single-select/single-select.component';
import { MapDetailsComponent } from './map-details.component';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    ReactiveFormsModule,

    // Material
    ScrollingModule,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatSelectModule,
    // Material

    DirectivesModule,
    MatSearchSelectComponent,
    MatSingleSelectComponent,
    DatePickerPageModule,
    TranslateModule
  ],
  declarations: [MapDetailsComponent]
})
export class MapDetailsPageModule { }
