import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { AuthImageComponent } from '../../../../views/shared/auth-image/auth-image.component';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { ImgFileComponent } from '../../../../views/shared/fields/img-file/img-file.component';
import { MatSearchSelectComponent } from '../../../../views/shared/fields/material/search-select/search-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { BookingImageDialogComponent } from './booking-image-dialog/booking-image-dialog.component';
import { BookingImagesRoutingModule } from './booking-images-routing.module';
import { BookingImagesPage } from './booking-images.page';
import { MaterialModule } from './material.module';
import { ViewBookingImageComponent } from './view-booking-image/view-booking-image.component';

@NgModule({
  declarations: [
    BookingImageDialogComponent,
    ViewBookingImageComponent,
    BookingImagesPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerComponent,
    MaterialModule,
    MatSearchSelectComponent,
    ImgFileComponent,
    AuthImageComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    DeleteConfirmationComponent,
    BookingImagesRoutingModule
  ]
})
export class BookingImagesModule { }
