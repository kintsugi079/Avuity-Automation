import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { ImageFileModule } from '../../../../../views/shared/fields/img-file/img-file.module';
import { MatMultiSelectComponent } from '../../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectModule } from '../../../../../views/shared/fields/material/search-select/search-select.module';
import { MatSingleSelectComponent } from '../../../../../views/shared/fields/material/single-select/single-select.component';
import { MapDialogComponent } from './map-dialog.component';
import { MaterialModule } from './material.module';

@NgModule({
    imports: [
        CommonModule,
        ReactiveFormsModule,
        IonicModule,
        MaterialModule,
        MatSingleSelectComponent,
        MatMultiSelectComponent,
        MatSearchSelectModule,
        ImageFileModule,
        DirectivesModule
    ],
    declarations: [MapDialogComponent],
    exports: [MapDialogComponent]
})
export class MapDialogModule { }
