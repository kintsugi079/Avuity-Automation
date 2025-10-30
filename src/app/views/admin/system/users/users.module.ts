import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatSingleSelectComponent } from '../../../../views/shared/fields/material/single-select/single-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { MaterialModule } from './material.module';
import { UserDialogComponent } from './user-dialog/user-dialog.component';
import { UsersRoutingModule } from './users-routing.module';
import { UsersPage } from './users.page';
import { ViewUserComponent } from './view-user/view-user.component';

@NgModule({
  declarations: [
    UserDialogComponent,
    ViewUserComponent,
    UsersPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    PagerComponent,
    MatSingleSelectComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    UsersRoutingModule
  ]
})
export class UsersModule { }
