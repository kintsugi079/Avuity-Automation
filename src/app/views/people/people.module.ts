import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTabsModule } from '@angular/material/tabs';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { FullCalendarModule } from '@fullcalendar/angular';
import { GroupsModule } from '../groups/groups.module';
import { DetailPage } from './people-details/detail.page';
import { PeoplePageRoutingModule } from './people-routing.module';
import { PeoplePage } from './people.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatProgressSpinnerModule,
    MatSidenavModule,
    MatTabsModule,
    TranslateModule,
    FullCalendarModule,
    GroupsModule,
    PeoplePageRoutingModule
  ],
  declarations: [
    PeoplePage,
    DetailPage
  ]
})
export class PeoplePageModule { }
