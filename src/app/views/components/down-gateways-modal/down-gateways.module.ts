import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { ModalPanelModule } from '../../modals/modal-panel/modal-panel.module';
import { DownGatewaysModalPage } from './down-gateways-modal.page';

@NgModule({
    imports: [
        CommonModule,
        IonicModule,
        MatTableModule,
        ModalPanelModule
    ],
    declarations: [DownGatewaysModalPage],
    exports: [DownGatewaysModalPage]
})
export class DownGatewaysModule { }
