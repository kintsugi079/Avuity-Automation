import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DeleteConfirmationModule } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { BusinessDivisionDialogComponent } from './business-division-dialog/business-division-dialog.component';
import { BusinessDivisionPageRoutingModule } from './business-division-routing.module';
import { BusinessDivisionPage } from './business-division.page';
import { MaterialModule } from './material.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    NoDataFoundComponent,
    DeleteConfirmationModule,
    BusinessDivisionPageRoutingModule
  ],
  declarations: [
    BusinessDivisionPage,
    BusinessDivisionDialogComponent
  ]
})
export class BusinessDivisionPageModule { }
