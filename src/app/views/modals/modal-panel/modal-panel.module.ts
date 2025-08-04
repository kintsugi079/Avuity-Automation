import { NgModule } from '@angular/core';
import { ModalPanelComponent } from './modal-panel.component';
import { CommonModule } from '@angular/common';

@NgModule({
    imports: [CommonModule],
    declarations: [ModalPanelComponent],
    exports: [ModalPanelComponent]
})
export class ModalPanelModule { }
