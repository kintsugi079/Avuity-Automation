import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { ImageFileComponent } from '../../../../../views/shared/fields/img-file/img-file.component';
import { MatMultiSelectComponent } from '../../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectComponent } from '../../../../../views/shared/fields/material/search-select/search-select.component';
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
        MatSearchSelectComponent,
        ImageFileComponent,
        DirectivesModule
    ],
    declarations: [MapDialogComponent],
    exports: [MapDialogComponent]
})
export class MapDialogModule { }
