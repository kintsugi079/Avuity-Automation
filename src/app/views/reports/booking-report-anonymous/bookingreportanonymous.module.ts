import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { FilterPipeModule } from '../../../pipes/filter/filter.pipe.module';
import { SearchSelectComponent } from '../../../views/shared/fields/search-select/search-select.component';
import { BookingReportAnonymousPageRoutingModule } from './bookingreportanonymous-routing.module';
import { BookingReportAnonymousPage } from './bookingreportanonymous.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatExpansionModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTableModule,
    // Material
    FilterPipeModule,
    SearchSelectComponent,
    BookingReportAnonymousPageRoutingModule
  ],
  declarations: [BookingReportAnonymousPage]
})
export class BookingReportAnonymousPageModule { }
