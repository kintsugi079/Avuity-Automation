import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../directives/directives.module';
import { MaterialModule } from '../reports/current-occupancy/material.module';
import { NoDataFoundComponent } from '../shared/fallback/no-data-found/no-data-found.component';
import { ImageFileModule } from '../shared/fields/img-file/img-file.module';
import { MatMixMultiSelectComponent } from '../shared/fields/material/mix-multi-select/mix-multi-select.component';
import { MatSingleSelectComponent } from '../shared/fields/material/single-select/single-select.component';
import { MultiSelectModule } from '../shared/fields/multi-select/multi-select.module';
import { SingleSelectModule } from '../shared/fields/single-select/single-select.module';
import { WeekdaysComponent } from '../shared/fields/weekdays/weekdays.component';
import { CurrentOccupancyMapPageRoutingModule } from './current-occupancy-map-routing.module';
import { CurrentOccupancyMapPage } from './current-occupancy-map.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    MatSingleSelectComponent,
    ReactiveFormsModule,
    MatAutocompleteModule,
    IonicModule,
    MaterialModule,
    MatMixMultiSelectComponent,
    FormsModule,
    IonicModule,
    MaterialModule,
    SingleSelectModule,
    MultiSelectModule,
    WeekdaysComponent,
    MatSingleSelectComponent,
    MatMixMultiSelectComponent,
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
export class CurrentOccupancyMapPageModule { }
