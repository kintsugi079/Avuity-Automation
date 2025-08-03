import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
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
    PagerComponent,
    MaterialModule,
    NoDataFoundComponent,
    DeleteConfirmationComponent,
    AmenitiesRoutingModule
  ]
})
export class AmenitiesModule { }
