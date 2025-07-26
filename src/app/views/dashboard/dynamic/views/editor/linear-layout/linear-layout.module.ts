import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { WidgetModule } from '../../../widgets/editor/widget.module';
import { FallbackViewModule } from '../fallback-view/fallback-view.module';
import { LinearLayoutComponent } from './linear-layout.component';

@NgModule({
  declarations: [LinearLayoutComponent],
  exports: [LinearLayoutComponent],
  imports: [
    CommonModule,
    DragDropModule,
    WidgetModule,
    FallbackViewModule
  ]
})
export class LinearLayoutModule { } 
