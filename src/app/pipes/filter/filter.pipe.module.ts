import { NgModule } from '@angular/core';
import { FilterPipe, FindPipe, GetLabelsPipe } from './filter.pipe';

@NgModule({
    imports: [FilterPipe, FindPipe, GetLabelsPipe],
    exports: [FilterPipe, FindPipe, GetLabelsPipe]
})
export class FilterPipeModule { }
