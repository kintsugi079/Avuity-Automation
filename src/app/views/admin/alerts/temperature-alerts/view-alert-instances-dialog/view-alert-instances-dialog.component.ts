import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { TemperatureAlertsBll } from '../temperature-alerts.bll';
import { TemperatureAlert, TemperatureAlertInstance } from '../temperature-alerts.model';

interface DialogData {
  alert: TemperatureAlert;
  bll: TemperatureAlertsBll;
}

@Component({
  standalone: false,
  selector: 'app-view-alert-instances-dialog',
  templateUrl: './view-alert-instances-dialog.component.html',
  styleUrls: ['./view-alert-instances-dialog.component.scss']
})
export class ViewAlertInstancesDialogComponent extends Base implements OnInit {

  isLoading: boolean;

  readonly displayedColumns: string[] = [
    'alertName',
    'building',
    'floor',
    'area',
    'creationTime',
    'avgTemp'
  ];

  private table: { [key: string]: TemperatureAlertInstance[] } = {};

  get bll(): TemperatureAlertsBll {
    return this.data.bll;
  }

  get tempUnit(): string {
    return this.bll.tempUnit;
  }

  get alert(): TemperatureAlert {
    return this.data.alert;
  }

  get id(): number {
    return this.alert.id;
  }

  get dataSource(): TemperatureAlertInstance[] {
    return this.table.dataSource;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.loadAlertInstances();
  }

  private loadAlertInstances(): void {
    this.isLoading = true;
    const url: string = `temperature-alert/get-alert-instances?alertId=${this.id}`
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.isLoading = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.table.dataSource = res.items;
        },
        error: this.bll.errorFn
      }), 'loadAlertInstancesSub');
  }

}
