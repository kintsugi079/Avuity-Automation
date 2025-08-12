import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { ColorModule } from '../../../../../views/shared/fields/color/color.module';
import { MatMultiSelectGrpComponent } from '../../../../../views/shared/fields/material/multi-select-grp/multi-select-grp.component';
import { MatMultiSelectComponent } from '../../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSingleSelectComponent } from '../../../../../views/shared/fields/material/single-select/single-select.component';
import { MaterialModule } from './material.module';
import { SheetComponent } from './sheet.component';

@NgModule({
  declarations: [
    SheetComponent
  ],
  exports: [
    SheetComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DirectivesModule,
    MaterialModule,
    MatSingleSelectComponent,
    MatMultiSelectComponent,
    MatMultiSelectGrpComponent,
    ColorModule
  ]
})
export class SheetModule { }
