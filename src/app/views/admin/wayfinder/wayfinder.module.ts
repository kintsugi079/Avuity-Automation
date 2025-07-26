import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { AttachEntryElevatorComponent } from './attach-entry-elevator/attach-entry-elevator.component';
import { NodeInfoComponent } from './node-info/node-info.component';
import { WayfinderPageRoutingModule } from './wayfinder-routing.module';
import { WayfinderPage } from './wayfinder.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatFormFieldModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    WayfinderPageRoutingModule
  ],
  declarations: [
    WayfinderPage,
    AttachEntryElevatorComponent,
    NodeInfoComponent
  ]
})
export class WayfinderPageModule { }
