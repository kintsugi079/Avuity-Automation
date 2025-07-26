import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabletSettingsPage } from './tablet-settings.page';

const routes: Routes = [
  {
    path: '',
    component: TabletSettingsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabletSettingsPageRoutingModule { }
