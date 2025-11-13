import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { AuthImageComponent } from '../../../../views/shared/auth-image/auth-image.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { ImageFileComponent } from '../../../../views/shared/fields/img-file/img-file.component';
import { MatSearchSelectComponent } from '../../../../views/shared/fields/material/search-select/search-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { BookingImageDialogComponent } from './booking-image-dialog/booking-image-dialog.component';
import { BookingImagesRoutingModule } from './booking-images-routing.module';
import { BookingImagesPage } from './booking-images.page';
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
    DragDropModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    MatSearchSelectComponent,
    ImageFileComponent,
    AuthImageComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    BookingImagesRoutingModule
  ]
})
export class BookingImagesModule { }
