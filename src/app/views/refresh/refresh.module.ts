import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RefreshPageRoutingModule } from './refresh-routing.module';
import { RefreshPage } from './refresh.page';

@NgModule({
  declarations: [
    RefreshPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RefreshPageRoutingModule
  ]
})
export class RefreshPageModule { }
