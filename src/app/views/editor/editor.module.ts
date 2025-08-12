import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TourMatMenuModule } from 'ngx-ui-tour-md-menu';
import { ResizeElementDirective } from '../../directives/resize-element.directives';
import { MatSingleSelectComponent } from '../../views/shared/fields/material/single-select/single-select.component';
import { DashboardModule } from '../dashboard/editor/dashboard.module';
import { CreateComponent } from './dialogs/create/create.component';
import { HotkeysComponent } from './dialogs/hotkeys/hotkeys.component';
import { RenameComponent } from './dialogs/rename/rename.component';
import { UploadComponent } from './dialogs/upload/upload.component';
import { EditorRoutingModule } from './editor-routing.module';
import { EditorComponent } from './editor.component';
import { MaterialModule } from './material.module';
import { ExplorerModule } from './panels/explorer/explorer.module';
import { PropertiesModule } from './panels/properties/properties.module';
import { ToolboxModule } from './panels/toolbox/toolbox.module';
import { TourModule } from './tour/tour.module';

@NgModule({
  declarations: [
    CreateComponent,
    RenameComponent,
    UploadComponent,
    HotkeysComponent,
    EditorComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    DashboardModule,
    TourModule,
    ToolboxModule, // Toolbox Panel Module
    ExplorerModule, // Explorer Panel Module
    PropertiesModule, // Properties Panel Module
    MatSingleSelectComponent,
    TourMatMenuModule,
    ResizeElementDirective,
    EditorRoutingModule
  ]
})
export class EditorModule { }
