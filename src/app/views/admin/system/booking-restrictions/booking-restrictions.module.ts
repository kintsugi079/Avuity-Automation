import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatMultiSelectGrpComponent } from '../../../../views/shared/fields/material/multi-select-grp/multi-select-grp.component';
import { MatSearchMultiSelectComponent } from '../../../../views/shared/fields/material/search-multi-select/search-multi-select.component';
import { WeekdaysComponent } from '../../../../views/shared/fields/weekdays/weekdays.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { BookingRestrictionDialogComponent } from './booking-restriction-dialog/booking-restriction-dialog.component';
import { BookingRestrictionsRoutingModule } from './booking-restrictions-routing.module';
import { BookingRestrictionsPage } from './booking-restrictions.page';
import { CurrentUsersComponent } from './current-users/current-users.component';
import { MaterialModule } from './material.module';
import { SearchUsersComponent } from './search-users/search-users.component';
import { ViewBookingRestrictionComponent } from './view-booking-restriction/view-booking-restriction.component';

@NgModule({
  declarations: [
    SearchUsersComponent,
    CurrentUsersComponent,
    BookingRestrictionDialogComponent,
    ViewBookingRestrictionComponent,
    BookingRestrictionsPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerComponent,
    MaterialModule,
    MatMultiSelectGrpComponent,
    MatSearchMultiSelectComponent,
    WeekdaysComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    BookingRestrictionsRoutingModule
  ]
})
export class BookingRestrictionsModule { }
