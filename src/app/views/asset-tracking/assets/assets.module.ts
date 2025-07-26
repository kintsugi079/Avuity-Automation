import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DeleteConfirmationModule } from '../../shared/dialogs/delete-confirmation/delete-confirmation.module';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
import { PagerModule } from '../../shared/pager/pager.module';
import { AssetsRoutingModule } from './assets-routing.module';
import { AssetsPage } from './assets.page';
import { AssetDialogComponent } from './asset-dialog/asset-dialog.component';
import { MaterialModule } from './material.module';
import { MatSelectModule } from '@angular/material/select';

@NgModule({
  declarations: [
    AssetDialogComponent,
    AssetsPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerModule,
    MaterialModule,
    NoDataFoundComponent,
    DeleteConfirmationModule,
    AssetsRoutingModule,
    MatSelectModule
  ]
})
export class AssetsModule { }
