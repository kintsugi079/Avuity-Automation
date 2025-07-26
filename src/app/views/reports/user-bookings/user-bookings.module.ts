import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectModule } from '../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectModule } from '../../../views/shared/fields/single-select/single-select.module';
import { PagerModule } from '../../../views/shared/pager/pager.module';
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
    SingleSelectModule,
    MultiSelectModule,
    PagerModule,
    UserBookingsPageRoutingModule
  ]
})
export class UserBookingsPageModule { }
