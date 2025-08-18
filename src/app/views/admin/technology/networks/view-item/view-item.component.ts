import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { baseUrl } from '../../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { GatewayDialogComponent } from '../../gateways/gateway-dialog/gateway-dialog.component';
import { SensorDialogComponent } from '../../sensors/sensor-dialog/sensor-dialog.component';
import { NetworkBll } from '../network.bll';
import { Network } from '../network.model';

@Component({
  standalone: false,
  selector: 'app-view-item',
  templateUrl: './view-item.component.html',
  styleUrls: ['./view-item.component.scss'],
  providers: [NetworkBll]
})
export class ViewItemComponent extends BasePage implements OnInit {

  isLoading: boolean;

  isMonitored: boolean = false;

  sensors: any[] = [];

  gateways: any[] = [];

  get baseUrl(): string {
    return baseUrl;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewItemComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Network,
    private dialog: MatDialog,
    public bll: NetworkBll
  ) {
    super();
  }

  async ngOnInit(): Promise<void> {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.loadNetwork();
  }

  private async loadNetwork() {
    const network = await this.bll.loadNetwork(this.data.NetworkId);
    this.sensors = network.sensors;
    this.gateways = network.gateways;
  }

  onCancel(): void {
    this.dialogRef.close()
  }

  signalLevel(signalLvl: number): string | undefined {
    const icon = this.bll.signalLevelImage(signalLvl);
    return icon ? `../assets/icons/signal/${icon}` : undefined;
  }

  batteryLevel(batteryLvl: number): string {
    const icon = this.bll.batteryLevelImage(batteryLvl);
    return icon ? `../assets/icons/battery/${icon}` : undefined;
  }

  unmapNetwork(): void {

    const dialogId = 'unmap-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Unmap Network',
      question: `Are you sure you want to unmap the network? `,
      message: 'All associated sensor and gateway mappings will be undone and reset.',
      positiveButtonText: 'Ok',
      negativeButtonText: 'Cancel'
    };

    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });

    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        //this.bll.deleteNetwork(network, () => {
        this.bll.toast.showSnackbar({ message: 'Unmapped successfully', panelClass: 'success' });
        //});
      });

  }

  monitorUnmonitorNetwork(monitor: boolean = true): void {

    const dialogId = 'monitor-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: monitor ? 'Monitor Gateway & Sensors' : 'Stop Monitoring Gateway & Sensors',
      question: `Are you sure you want to set all its gateway & sensors to ${monitor ? '' : 'NOT'} Monitored?`,
      message: '',
      positiveButtonText: 'Ok',
      negativeButtonText: 'Cancel'
    };

    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });

    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.monitorUnmonitorNetwork(this.data, monitor, () => {
          this.bll.toast.showSnackbar({ message: `${monitor ? 'Monitoring Gateway & Sensors started' : 'Monitoring Gateway & Sensors stopped'} successfully`, panelClass: 'success' });
          this.loadNetwork();
        });
      });

  }

  deleteGateway(gateway: any): void {

    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Gateway',
      question: `Are you sure you want to delete gateway <strong>${gateway.GatewayId}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };

    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });

    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteGateway(gateway, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.loadNetwork();
        });
      });

  }

  deleteSensor(sensor: any): void {

    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Sensor',
      question: `Are you sure you want to delete sensor <strong>${sensor.SensorId}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };

    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });

    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteSensor(sensor, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.loadNetwork();
        });
      });
  }

  addGateway(): void {
    const gateway = { NetworkId: this.data.NetworkId, gatewayType: 'vuai' };
    const data = { gateway, flow: 'create', external: true };
    this.openGatewayDialog(data);
  }

  addSensor(): void {
    const sensor = { NetworkId: this.data.NetworkId };
    const data = { sensor, flow: 'create', external: true };
    this.openSensorDialog(data);
  }

  private openGatewayDialog(data: any): void {
    const dialog = this.dialog.open(GatewayDialogComponent, {
      data: data,
      width: '520px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: any) => {
        if (!result) {
          return;
        }
        this.loadNetwork();
      });
  }

  private openSensorDialog(data: any): void {
    const dialog = this.dialog.open(SensorDialogComponent, {
      data: data,
      width: '520px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: any) => {
        if (!result) {
          return;
        }
        this.loadNetwork();
      });
  }

}
