import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AreaDetailsPageRoutingModule } from './area-details-routing.module';
import { AreaDetailsPage } from './area-details.page';
import { MatTableModule } from '@angular/material/table';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatTableModule,
    AreaDetailsPageRoutingModule,
  ],
  declarations: [AreaDetailsPage]
})
export class AreaDetailsPageModule { }
