import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { CreateGroupPageModule } from '../modals/create-group/create-group.module';
import { EditGroupPageModule } from '../modals/edit-group/edit-group.module';
import { ViewGroupMembersPageModule } from '../modals/view-group-members/view-group-members.module';
import { GroupsPageRoutingModule } from './groups-routing.module';
import { GroupsPage } from './groups.page';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    EditGroupPageModule,
    CreateGroupPageModule,
    ViewGroupMembersPageModule,
    TranslateModule
  ],
  declarations: [GroupsPage],
  exports: [GroupsPage]
})
export class GroupsModule { }

@NgModule({
  imports: [
    GroupsModule,
    GroupsPageRoutingModule
  ]
})
export class GroupsPageModule { }
