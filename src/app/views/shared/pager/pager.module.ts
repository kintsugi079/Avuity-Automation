import { NgModule } from '@angular/core';
import { PagerComponent } from './pager.component';
import { MatPaginatorModule } from '@angular/material/paginator';

@NgModule({   
    imports: [MatPaginatorModule, PagerComponent],
    declarations: [],
    exports: [PagerComponent]
})
export class PagerModule { }
