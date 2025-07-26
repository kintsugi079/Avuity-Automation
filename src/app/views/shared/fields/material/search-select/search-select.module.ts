import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { DomSanitizerPipeModule } from '../../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../../pipes/highlight/highlight.pipe.module';
import { SearchSelectComponent } from './search-select.component';

@NgModule({
  declarations: [
    SearchSelectComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    DomSanitizerPipeModule,
    HighlightPipeModule
  ],
  exports: [
    SearchSelectComponent
  ]
})
export class MatSearchSelectModule { }
