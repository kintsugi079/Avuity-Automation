import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { MatMultiSelectComponent } from '../../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectComponent } from '../../../../../views/shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../../../../views/shared/fields/material/single-select/single-select.component';
import { MultiSelectComponent } from '../../../../../views/shared/fields/multi-select/multi-select.component';
import { AreaDialogComponent } from '../area-dialog/area-dialog.component';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AreaDialogComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    MultiSelectComponent,
    MatSingleSelectComponent,
    MatMultiSelectComponent,
    MatSearchSelectComponent,
    DirectivesModule
  ]
})
export class AreaDialogModule { }
