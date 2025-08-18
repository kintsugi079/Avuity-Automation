import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { MaterialModule } from './material.module';
import { NotificationDialogComponent } from './notification-dialog/notification-dialog.component';
import { NotificationsRoutingModule } from './notifications-routing.module';
import { NotificaitonsPage } from './notifications.page';
import { ViewNotificationComponent } from './view-notification/view-notification.component';

@NgModule({
  declarations: [
    NotificationDialogComponent,
    ViewNotificationComponent,
    NotificaitonsPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    PagerComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    NotificationsRoutingModule
  ]
})
export class NotificationsModule { }
