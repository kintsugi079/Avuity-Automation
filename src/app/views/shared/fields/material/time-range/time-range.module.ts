import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSingleSelectModule } from '../single-select/single-select.module';
import { TimeRangeComponent } from './time-range.component';

import '../../../../../utils/ext';

@NgModule({
    declarations: [
        TimeRangeComponent
      ],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatSingleSelectModule
    ],
    exports: [
        TimeRangeComponent
    ]
})
export class MatTimeRangeModule { }
