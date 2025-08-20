import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { AuthImageComponent } from '../../../../views/shared/auth-image/auth-image.component';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { ColorComponent } from '../../../../views/shared/fields/color/color.component';
import { ImgFileComponent } from '../../../../views/shared/fields/img-file/img-file.component';
import { MatSearchSelectComponent } from '../../../../views/shared/fields/material/search-select/search-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { CopyWayfinderConfigComponent } from './copy-wayfinder-config/copy-wayfinder-config.component';
import { MaterialModule } from './material.module';
import { ViewWayfinderConfigComponent } from './view-wayfinder-config/view-wayfinder-config.component';
import { WayfinderConfigDialogComponent } from './wayfinder-config-dialog/wayfinder-config-dialog.component';
import { WayfinderConfigsRoutingModule } from './wayfinder-configs-routing.module';
import { WayfinderConfigsPage } from './wayfinder-configs.page';

@NgModule({
  declarations: [
    WayfinderConfigDialogComponent,
    CopyWayfinderConfigComponent,
    ViewWayfinderConfigComponent,
    WayfinderConfigsPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerComponent,
    MaterialModule,
    AuthImageComponent,
    MatSearchSelectComponent,
    ColorComponent,
    ImgFileComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    DeleteConfirmationComponent,
    WayfinderConfigsRoutingModule
  ]
})
export class WayfinderConfigsModule { }
