import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { BusinessDivisionDialogComponent } from './business-division-dialog/business-division-dialog.component';
import { BusinessDivisionPageRoutingModule } from './business-divisions-routing.module';
import { BusinessDivisionsPage } from './business-divisions.page';
import { MaterialModule } from './material.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    NoDataFoundComponent,
    DeleteConfirmationComponent,
    BusinessDivisionPageRoutingModule
  ],
  declarations: [
    BusinessDivisionsPage,
    BusinessDivisionDialogComponent
  ]
})
export class BusinessDivisionsPageModule { }
