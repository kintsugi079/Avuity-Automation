import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { guid } from '../../../../utils/utils';

@Injectable()
export class ClientDashboardBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private notesLoadingSubject = new Subject<boolean>();
  isNotesLoading$ = this.notesLoadingSubject.asObservable();

  readonly displayedColumns: string[] = [
    'name',
    'vuai',
    'VUAI_SENSOR',
    'OCCUPANCY_SENSOR',
    'pir',
    'MONNIT_PIR'
  ];

  readonly notesColumns: string[] = [
    'name',
    'sensorId',
    'location',
    'sensorNoteTs',
    'note',
    'lastLogTs'
  ];

  rawData: any = {};

  sensorTable: any = {
    sensorData: [],
    sensors: [],
    gatewayData: [],
    gateways: [],
    sensorTotalData: []
  };

  downSensorTableData: [];

  downGatewayTableData: [];

  sensorNotes: any = {};

  sensorNotesTableData: any[] = [];

  start: string;

  end: string;

  constructor(injector: Injector) {
    super(injector);
  }

  getSensorStatus(): void {
    this.loadingSubject.next(true);
    const url = 'client-dashboard/get-sensor-data';
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const data = res.items;
            data.sensor.forEach((x: any) => {
              if (x.sensorType == 'XOVIS_SENSOR') {
                x.sensorType = 'OCCUPANCY_SENSOR';
              }
            });
            this.rawData = data;
            this.sensorTable.sensorData = [...data.sensor];
            let groupBySensorType = data.sensor.reduce((acc, d) => {
              if (Object.keys(acc).includes(d.sensorType)) return acc;
              acc[d.sensorType] = data.sensor.filter(g => g.sensorType === d.sensorType);
              return acc;
            }, {});

            this.sensorTable.gatewayData = [...data.gateway];
            let groupByGatewayType = data.gateway.reduce((acc, d) => {
              if (Object.keys(acc).includes(d.gatewayType)) return acc;
              acc[d.gatewayType] = data.sensor.filter(g => g.gatewayType === d.gatewayType);
              return acc;
            }, {});

            this.sensorTable.sensors = [...Object.keys(groupBySensorType)];
            this.sensorTable.gateways = [...Object.keys(groupByGatewayType)];
            this.sensorTable.sensorTotalData = this.countDataByType([{ uid: guid(), id: 'client', name: 'All Locations', level: 0, hasChildren: true }]);
            this.sensorTable = { ...this.sensorTable };
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case HttpStatusCode.BadRequest:
                this.toast.presentToast(error.error?.message);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                break;
            }
          }
        }));
  }

  countDataByType(rowData, currentField = '', filterField = '', filterValue = '', level = 1, client = '') {
    var sensorData = [], gatewayData = [];
    if (currentField) {
      this.rawData.sensor.forEach((item) => {
        if (filterField && item[filterField] != filterValue) return;
        if (client && client != item.client) return;

        if (!rowData.find(itm => itm.id == item[currentField])) {
          rowData.push({
            uid: guid(),
            id: item[currentField],
            name: currentField == 'client' ? item.clientName : item[currentField],
            BuildingId: (currentField == 'buildingName' || currentField == 'floorName') ? item.BuildingId : '',
            FloorId: currentField == 'floorName' ? item.FloorId : '',
            level: level,
            hasChildren: level < 4,
            client: item.client
          });
        }
      });

      this.rawData.gateway.forEach((item) => {
        if (client && client != item.client) return;
        if (filterField && item[filterField] != filterValue) return;
        if (!rowData.find(itm => itm.id == item[currentField])) {

          rowData.push({
            uid: guid(),
            id: item[currentField],
            name: currentField == 'client' ? item.clientName : item[currentField],
            BuildingId: (currentField == 'buildingName' || currentField == 'floorName') ? item.BuildingId : '',
            FloorId: currentField == 'floorName' ? item.FloorId : '',
            level: level,
            hasChildren: level < 4,
            client: item.client
          });
        }
      });

    }

    if (filterField && filterValue) {
      sensorData = this.sensorTable.sensorData.filter(item => item[filterField] == filterValue);
      gatewayData = this.sensorTable.gatewayData.filter(item => item[filterField] == filterValue);
    } else {
      sensorData = [...this.sensorTable.sensorData];
      gatewayData = [...this.sensorTable.gatewayData];
    }

    let result = [];
    rowData.forEach(function (row) {
      var countByType = {};
      sensorData.forEach(function (value) {
        let key = value.sensorType;
        if (client && client != value.client) return;
        if (currentField && value[currentField] != row.id) return;
        if (!countByType[key]) {
          countByType[key] = { upCount: value.upCount, downCount: value.downCount };
        } else {
          countByType[key].upCount += value.upCount;
          countByType[key].downCount += value.downCount;
        }
      });

      gatewayData.forEach(function (value) {
        if (client && client != value.client) return;
        if (currentField && value[currentField] != row.id) return;
        if (!countByType[value.gatewayType]) {
          countByType[value.gatewayType] = { upCount: value.upCount, downCount: value.downCount };
        } else {
          countByType[value.gatewayType].upCount += value.upCount;
          countByType[value.gatewayType].downCount += value.downCount;
        }
      });

      if (row.id) {
        result.push({ ...row, ...countByType });
      }
    });

    result.forEach(item => {
      this.displayedColumns.forEach(col => {
        if (col != 'name' && item[col]) {
          item[col].percent = parseFloat((item[col].downCount / (item[col].upCount + item[col].downCount) * 100).toFixed(1));
          if (item[col].percent >= 5) {
            item[col].class = 'red';
          } else if (item[col].percent >= 3) {
            item[col].class = 'yellow';
          } else {
            item[col].class = 'green';
          }
          if (!item.FloorId || item[col].downCount == 0) {
            item[col].class += ' no-pointer';
          }

          if (item[col].percent > 0) {
            item[col].class += ' offline_hardware';
          }
        }
      });

    });
    result.sort(function (a, b) { return a.name > b.name ? 1 : -1; });
    return result
  }

  private getSensorNotes(): void {
    const sTime = this.moment(this.startTime, 'hh:mm a');
    const eTime = this.moment(this.endTime, 'hh:mm a');
    this.notesLoadingSubject.next(true);
    const url: string = `client-dashboard/sensor-notes?startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=00:00 AM&endTime=11:59 PM`;

    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.notesLoadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            this.sensorNotesTableData = [];
            const data = res.items;
            Object.keys(data).forEach((client: string) => {
              const items: any[] = [];
              data[client].forEach((item: any) => {
                const localTime = this._moment.utc(item.sensorNoteTs).local().format('HH:mm:ss');
                if (this.moment(localTime, 'HH:mm:ss').isBetween(sTime, eTime)) {
                  items.push(item);
                }
              });
              if (items.length > 0) {
                this.sensorNotesTableData.push({ uid: guid(), name: client, hasChildren: true, client: client, children: items, level: 1 });
              }
            });
            this.sensorNotes = data;
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case HttpStatusCode.BadRequest:
                this.toast.presentToast(error.error?.message);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                break;
            }
          }
        }));
  }

  onSearch(): void {
    this.getSensorNotes();
  }

}
