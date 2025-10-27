import { DragDropModule } from '@angular/cdk/drag-drop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { MatMultiSelectComponent } from '../../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectComponent } from '../../../../../views/shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../../../../views/shared/fields/material/single-select/single-select.component';
import { MultiSelectComponent } from '../../../../../views/shared/fields/multi-select/multi-select.component';
import { AreaDialogComponent } from '../area-dialog/area-dialog.component';

@NgModule({
  declarations: [
    AreaDialogComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    DragDropModule,
    ScrollingModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    // Material
    MultiSelectComponent,
    MatSingleSelectComponent,
    MatMultiSelectComponent,
    MatSearchSelectComponent,
    DirectivesModule
  ]
})
export class AreaDialogModule { }
