import { DragDropModule } from '@angular/cdk/drag-drop';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';

@NgModule({
  exports: [
    DragDropModule,
    MatButtonModule,
    MatExpansionModule,
    MatIconModule,
    MatGridListModule
  ]
})
export class MaterialModule { }
