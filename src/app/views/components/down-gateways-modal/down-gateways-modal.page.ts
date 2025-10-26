import { CommonModule } from '@angular/common';
import { Component, ElementRef } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { take } from 'rxjs';
import { BaseMoment } from '../../../commons/base.moment';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';
import { ModalPanelModule } from '../../modals/modal-panel/modal-panel.module';

@Component({
  standalone: true,
  selector: 'down-gateways-modal',
  templateUrl: './down-gateways-modal.page.html',
  styleUrls: ['./down-gateways-modal.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatTableModule,
    ModalPanelModule
  ]
})
export class DownGatewaysModalPage extends BaseMoment {

  isGateway: boolean = true;

  isLoading: boolean;

  columns: string[] = [
    'gatewayId',
    'networkName',
    'location',
    'gatwayType',
    'lastLog'
  ];

  downGatewaysTableData: any[] = [];

  constructor(
    private el: ElementRef,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  public loadDownGateways(node): void {
    this.downGatewaysTableData = [];
    this.isLoading = true;
    this.isGateway = true;
    this.columns = ['gatewayId', 'networkName', 'location', 'gatwayType', 'lastLog'];
    let url: string = `client-dashboard/down-gateways?client=${node.client}&gatewayType=${node.gatewayType}&FloorId=${node.FloorId}`;
    if (node.sensorType) {
      this.columns = ['sensorId', 'sensorName', 'ip', 'networkName', 'firmware', 'battery', 'sensorType', 'status', 'note', 'lastLog'];
      this.isGateway = false;
      url = `client-dashboard/down-sensors?client=${node.client}&sensorType=${node.sensorType}&FloorId=${node.FloorId}`;
    }

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: async (res) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items;

          this.downGatewaysTableData = data;

          this.isLoading = false;
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message);
              this.isLoading = false;
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              this.isLoading = false;
              break;
          }
        }
      }));
  }

  cancel(): void {
    const event = new Event('close'); // neutral flow
    this.el.nativeElement.dispatchEvent(event);
  }

  formatDate(value: string): string {
    return this.moment(value).format('MM-DD-YYYY HH:mm:ss');
  }

}
