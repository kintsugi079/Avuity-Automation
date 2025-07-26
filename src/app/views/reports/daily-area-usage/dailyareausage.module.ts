import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { CreateEditPageModule } from '../../modals/create-edit-report/create-edit.module';
import { DailyAreaUsagePageRoutingModule } from './dailyareausage-routing.module';
import { DailyAreaUsagePage } from './dailyareausage.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    MatDialogModule,
    CreateEditPageModule,
    DailyAreaUsagePageRoutingModule
  ],
  declarations: [DailyAreaUsagePage]
})
export class DailyAreaUsagePageModule { }
