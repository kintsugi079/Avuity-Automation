import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { CreateEditFAPageModule } from '../../modals/create-edit-future-automated/create-edit-future-automated.module';
import { FutureBookingPageRoutingModule } from './futurebooking-routing.module';
import { FutureBookingPage } from './futurebooking.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatPaginatorModule,
    MatTableModule,
    MatDialogModule,  
    CreateEditFAPageModule,
    FutureBookingPageRoutingModule,
  ],
  declarations: [FutureBookingPage]
})
export class FutureBookingPageModule { }
