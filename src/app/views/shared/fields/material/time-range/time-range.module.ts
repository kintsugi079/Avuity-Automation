import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSingleSelectComponent } from '../single-select/single-select.component';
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
        MatSingleSelectComponent
    ],
    exports: [
        TimeRangeComponent
    ]
})
export class MatTimeRangeModule { }
