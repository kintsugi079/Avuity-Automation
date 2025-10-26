import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { ColorComponent } from '../../../../../views/shared/fields/color/color.component';
import { MatMultiSelectGrpComponent } from '../../../../../views/shared/fields/material/multi-select-grp/multi-select-grp.component';
import { MatMultiSelectComponent } from '../../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSingleSelectComponent } from '../../../../../views/shared/fields/material/single-select/single-select.component';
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
    MatCheckboxModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatIconModule,
    MatTooltipModule,
    MatSingleSelectComponent,
    MatMultiSelectComponent,
    MatMultiSelectGrpComponent,
    ColorComponent,
    DirectivesModule
  ]
})
export class SheetModule { }
