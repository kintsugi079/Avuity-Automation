import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { BaseMoment } from '../../../../../commons/base.moment';
import { Weekday } from '../../../../../commons/days';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { TemperatureAlertsBll } from '../temperature-alerts.bll';
import { Area, TemperatureAlert } from '../temperature-alerts.model';

interface DialogData {
  alert: TemperatureAlert;
  bll: TemperatureAlertsBll;
}

@Component({
  standalone: false,
  selector: 'app-view-alert-dialog',
  templateUrl: './view-alert-dialog.component.html',
  styleUrls: ['./view-alert-dialog.component.scss']
})
export class ViewAlertDialogComponent extends BaseMoment implements OnInit {

  isLoading: boolean;

  idealTemp: string;

  tempChange: string;

  location: string;

  building: string;

  floors: string = '';

  startTime: string;

  endTime: string;

  weekdays: string[] = [];

  selectedAreaCount: number;

  readonly displayedColumns: string[] = ['floor', 'area'];

  private table: { [key: string]: Area[] } = {};

  get alert(): TemperatureAlert {
    return this.data.alert;
  }

  get bll(): TemperatureAlertsBll {
    return this.data.bll;
  }

  get tempUnit(): string {
    return this.bll.tempUnit;
  }

  get id(): number {
    return this.alert.id;
  }

  get title(): string {
    return this.alert.title;
  }

  get emails(): string {
    return this.alert.emails;
  }

  get dataSource(): Area[] {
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
    this.idealTemp = this.bll.getTemp(this.alert.idealValue);
    this.tempChange = this.bll.getTempAbs(this.alert.toleranceValue);
    this.location = this.bll.getLocationName(this.alert.locationId);
    this.building = this.bll.getBuildingName(this.alert.buildingId);
    if (this.alert.floors) {
      this.floors = this.alert.floors.split(',').map(x => this.getFloorName(x)).join();
    }
    if (this.alert.weekDays) {
      this.weekdays = this.alert.weekDays.split(',');
    }
    this.startTime = this.alert.startTime ? this.moment(this.alert.startTime, 'hh:mm A').format('hh:mm A') : null;
    this.endTime = this.alert.endTime ? this.moment(this.alert.endTime, 'hh:mm A').format('hh:mm A') : null;
    this.loadAlert();
  }

  getToggleButtonStyle(day: Weekday): any {
    const style = {};
    style['background-color'] = this.weekdays.includes(day.value) ? '#DDFFEE' : '#F2F2F2';
    style['border-color'] = this.weekdays.includes(day.value) ? '#38E38D' : '#F2F2F2';
    return style;
  }

  getFloorName(id: number | string): string {
    return this.bll.getFloorName(id) || `${id}`;
  }

  private loadAlert(): void {
    this.isLoading = true;
    const url: string = `temperature-alert/get-alert?id=${this.id}`
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.isLoading = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const areas = res.data.areas;
          this.selectedAreaCount = areas?.length;
          this.table.dataSource = areas;
        },
        error: this.bll.errorFn
      }), 'loadAlertSub');
  }

}
