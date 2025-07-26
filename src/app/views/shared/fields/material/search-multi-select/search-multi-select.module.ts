import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { DomSanitizerPipeModule } from '../../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../../pipes/highlight/highlight.pipe.module';
import { MatSelectAllModule } from '../select-all/select-all.module';
import { SearchMultiSelectComponent } from './search-multi-select.component';

import '../../../../../utils/ext';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectAllModule,
    DomSanitizerPipeModule,
    HighlightPipeModule
  ],
  declarations: [SearchMultiSelectComponent],
  exports: [SearchMultiSelectComponent]
})
export class MatSearchMultiSelectModule { }
