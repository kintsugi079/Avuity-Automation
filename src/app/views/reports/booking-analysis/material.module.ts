import { NgModule } from '@angular/core';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';

@NgModule({
    exports: [
        MatPaginatorModule,
        MatSelectModule,
        MatSortModule,
        MatTableModule
    ]
})
export class MaterialModule { }
