import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

import { IonicModule } from '@ionic/angular';

import { CurrentOccupancyMapPageRoutingModule } from './current-occupancy-map-routing.module';

import { CurrentOccupancyMapPage } from './current-occupancy-map.page';
import { MatSingleSelectComponent } from '../shared/fields/material/single-select/single-select.component';
import { MaterialModule } from '../reports/current-occupancy/material.module';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatMixMultiSelectModule } from '../shared/fields/material/mix-multi-select/mix-multi-select.module';
import { SingleSelectModule } from '../shared/fields/single-select/single-select.module';
import { MultiSelectModule } from '../shared/fields/multi-select/multi-select.module';
import { WeekdaysComponent } from '../shared/fields/weekdays/weekdays.component';
import { NoDataFoundComponent } from '../shared/fallback/no-data-found/no-data-found.component';
import { DirectivesModule } from '../../directives/directives.module';
import { ImageFileModule } from '../shared/fields/img-file/img-file.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    MatSingleSelectComponent,
    ReactiveFormsModule,
    MatAutocompleteModule,
    IonicModule,
    MaterialModule,
    MatMixMultiSelectModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    SingleSelectModule,
    MultiSelectModule,
    WeekdaysComponent,
    MatSingleSelectComponent,
    MatMixMultiSelectModule,
    NoDataFoundComponent,
    DirectivesModule,
    CurrentOccupancyMapPageRoutingModule,
    MatProgressBarModule,
    MatFormFieldModule,
    ImageFileModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule
  ],
  declarations: [CurrentOccupancyMapPage]
})
export class CurrentOccupancyMapPageModule {}
