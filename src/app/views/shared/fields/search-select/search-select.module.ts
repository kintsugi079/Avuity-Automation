import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { FilterPipeModule } from '../../../../pipes/filter/filter.pipe.module';
import { SearchSelectComponent } from './search-select.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        IonicModule,
        FilterPipeModule
    ],
    declarations: [SearchSelectComponent],
    exports: [SearchSelectComponent]
})
export class SearchSelectModule { }
