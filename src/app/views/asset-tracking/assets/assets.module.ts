import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { DeleteConfirmationComponent } from '../../shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../shared/pager/pager.component';
import { AssetDialogComponent } from './asset-dialog/asset-dialog.component';
import { AssetsRoutingModule } from './assets-routing.module';
import { AssetsPage } from './assets.page';
import { MaterialModule } from './material.module';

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
    PagerComponent,
    MaterialModule,
    NoDataFoundComponent,
    DeleteConfirmationComponent,
    AssetsRoutingModule,
    MatSelectModule
  ]
})
export class AssetsModule { }
