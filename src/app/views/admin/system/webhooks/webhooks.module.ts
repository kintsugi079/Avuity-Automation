import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatMultiSelectComponent } from '../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSingleSelectComponent } from '../../../../views/shared/fields/material/single-select/single-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { MaterialModule } from './material.module';
import { WebhookDialogComponent } from './webhook-dialog/webhook-dialog.component';
import { WebhooksRoutingModule } from './webhooks-routing.module';
import { WebhooksPage } from './webhooks.page';

@NgModule({
  declarations: [
    WebhookDialogComponent,
    WebhooksPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerComponent,
    MaterialModule,
    MatSingleSelectComponent,
    MatMultiSelectComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    WebhooksRoutingModule
  ]
})
export class WebhooksModule { }
