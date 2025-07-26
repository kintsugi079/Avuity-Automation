import { NgModule } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { SelectAllComponent } from './select-all.component';

@NgModule({
    imports: [MatCheckboxModule],
    declarations: [SelectAllComponent],
    exports: [SelectAllComponent]
})
export class MatSelectAllModule { }
