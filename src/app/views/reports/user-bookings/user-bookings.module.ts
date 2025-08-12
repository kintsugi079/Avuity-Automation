import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { MaterialModule } from './material.module';
import { UserBookingsPageRoutingModule } from './user-bookings-routing.module';
import { UserBookingsPage } from './user-bookings.page';

@NgModule({
  declarations: [
    UserBookingsPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    NoDataFoundComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    PagerComponent,
    UserBookingsPageRoutingModule
  ]
})
export class UserBookingsPageModule { }
