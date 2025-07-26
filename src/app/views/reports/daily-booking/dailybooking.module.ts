import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { CreateEditPageModule } from '../../modals/create-edit-report/create-edit.module';
import { DailyBookingPageRoutingModule } from './dailybooking-routing.module';
import { DailyBookingPage } from './dailybooking.page';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatTableModule,
    CreateEditPageModule,
    DailyBookingPageRoutingModule
  ],
  declarations: [DailyBookingPage]
})
export class DailyBookingePageModule { }
