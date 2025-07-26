import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DeleteConfirmationModule } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerModule } from '../../../../views/shared/pager/pager.module';
import { AmenitiesRoutingModule } from './amenities-routing.module';
import { AmenitiesPage } from './amenities.page';
import { AmenityDialogComponent } from './amenity-dialog/amenity-dialog.component';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AmenityDialogComponent,
    AmenitiesPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerModule,
    MaterialModule,
    NoDataFoundComponent,
    DeleteConfirmationModule,
    AmenitiesRoutingModule
  ]
})
export class AmenitiesModule { }
