import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { FilterPipeModule } from '../../../pipes/filter/filter.pipe.module';
import { MatMultiSelectComponent } from '../../../views/shared/fields/material/multi-select/multi-select.component';
import { NgxDualListboxModule } from '../../components/ngx-dual-listbox';
import { DeleteConfirmationComponent } from '../../shared/dialogs/delete-confirmation/delete-confirmation.component';
import { CreateEditItemComponent } from './create-edit-item/create-edit-item.component';
import { ScheduleCustomReportsPageRoutingModule } from './schedule-custom-reports-routing.module';
import { ScheduleCustomReportsPage } from './schedule-custom-reports.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
    MatIconModule,
    MatPaginatorModule,
    MatSelectModule,
    MatStepperModule,
    MatTableModule,
    // Material
    FilterPipeModule,
    MatMultiSelectComponent,
    DeleteConfirmationComponent,
    NgxDualListboxModule,
    NgxDaterangepickerMd.forRoot(),
    ScheduleCustomReportsPageRoutingModule
  ],
  declarations: [
    ScheduleCustomReportsPage,
    CreateEditItemComponent
  ]
})
export class ScheduleCustomReportsPageModule { }
