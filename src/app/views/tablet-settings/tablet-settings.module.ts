import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TabletSettingsPageRoutingModule } from './tablet-settings-routing.module';
import { TabletSettingsPage } from './tablet-settings.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    TabletSettingsPageRoutingModule
  ],
  declarations: [TabletSettingsPage]
})
export class TabletSettingsPageModule { }
