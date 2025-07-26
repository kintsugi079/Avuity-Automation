import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { guid } from '../../../../utils/utils';

@Injectable()
export class BatteryStatusdBll extends BaseBll {

  private isLoading = new BehaviorSubject<boolean>(false);

  displayedColumns: string[] = ['name'];

  rawData: any = {};

  batteryTable: any = {
    sensorData: [],
    sensors: [],
    sensorTotalData: [],
    batteryTypes: [],
    batteryTypeNames: []
  };

  constructor(injector: Injector) {
    super(injector);
  }

  public async getBatteryStatus() {
    this.isLoading.next(true);
    return new Promise(async (resolve, reject) => {
      const url = 'battery-status/get-battery-data';
      this.addSubscription(this.api.get(url, true)
        .pipe(take(1))
        .subscribe({
          next: async (res) => {
            if (this.isDestroyed) {
              return;
            }
            let data = res.items;

            this.rawData = data;

            this.batteryTable.sensorData = [...data.sensor];
            let groupBySensorType = data.sensor.reduce((acc, d) => {
              if (Object.keys(acc).includes(d.batteryType)) return acc;
              acc[d.batteryType] = data.sensor.filter(g => g.batteryType === d.batteryType);
              return acc;
            }, {});


            this.batteryTable.sensors = [...Object.keys(groupBySensorType)];
            this.batteryTable.batteryTypes = data.batteryTypes;
            this.batteryTable.batteryTypeNames = data.batteryTypes.map((item) => { return item.name; });
            this.displayedColumns = [...this.displayedColumns, ...this.batteryTable.batteryTypeNames];
            this.batteryTable.sensorTotalData = this.countDataByType([{ uid: guid(), id: 'client', name: 'All Clients', level: 0, hasChildren: true, expanded: false }]);

            this.batteryTable = { ...this.batteryTable };

            this.isLoading.next(false);
            resolve(true);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                this.isLoading.next(false);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                this.isLoading.next(false);
                reject(error)
                break;
            }
          }
        }));
    })
  }

  countDataByType(rowData, currentField = '', filterField = '', filterValue = '', level = 0, client = '') {
    var sensorData = [];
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
            SensorTypeId: item.SensorTypeId,
            NetworkId: currentField == 'floorName' ? item.NetworkId : '',
            level: level,
            hasChildren: level < 4,
            client: item.client
          });
        }
      });
    }

    if (filterField && filterValue) {
      sensorData = this.batteryTable.sensorData.filter(item => item[filterField] == filterValue);
    } else {
      sensorData = [...this.batteryTable.sensorData];
    }

    let result = [];
    rowData.forEach(function (row) {
      var countByType = {};
      sensorData.forEach(function (value) {
        let key = value.batteryType;

        if (!key) return;
        if (client && client != value.client) return;
        if (currentField && value[currentField] != row.id) return;

        if (!countByType[key]) {
          countByType[key] = { needSupport: parseInt(value.needSupport), supportCreated: parseInt(value.supportCreated) };
        } else {
          countByType[key].needSupport += parseInt(value.needSupport);
          countByType[key].supportCreated += parseInt(value.supportCreated);
        }
      });

      if (Object.keys(countByType).length == 0) {
        row.hasChildren = false;
      }

      if (row.id) {
        result.push({ ...row, ...countByType });
      }

    });

    result.forEach(item => {
      this.batteryTable.batteryTypes.forEach(col => {
        if (item[col.BatteryTypeId]) {
          if (item[col.BatteryTypeId].needSupport > 0) {
            item[col.BatteryTypeId].class = 'red';
          } else {
            item[col.BatteryTypeId].class = 'green';
          }
        }
      });
    });

    result.sort(function (a, b) { return a.name > b.name ? 1 : -1; });
    return result
  }

  //#endregion Actions/Mutations

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }
  //#endregion Observable Getters

}
