import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { DirectivesModule } from '../../../../directives/directives.module';
import { ToolboxComponent } from './toolbox.component';

@NgModule({
  declarations: [
    ToolboxComponent
  ],
  exports: [
    ToolboxComponent
  ],
  imports: [
    CommonModule,
    DragDropModule,
    MatButtonModule,
    MatExpansionModule,
    MatIconModule,
    MatGridListModule,
    DirectivesModule
  ]
})
export class ToolboxModule { }
