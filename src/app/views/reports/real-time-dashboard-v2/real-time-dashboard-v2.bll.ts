import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, take } from 'rxjs';
import * as XLSX from 'xlsx';
import { guid } from '../../../utils/utils';
import { BaseReportBll } from '../base.report.bll';

@Injectable()
export class RealTimeDashboardV2Bll extends BaseReportBll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isNotesLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  readonly displayedColumns: string[] = ['name', 'noOfPeople', 'capacity', 'trend', 'lastFullHour', 'map'];

  readonly secondColumns: string[] = ['wkstnBooked', 'wkstnUsed', 'nonWkstnUsed', 'map'];

  readonly dataColumns: string[] = ['name', 'noOfPeople', 'capacity', 'trend', 'wkstnBooked', 'wkstnUsed', 'nonWkstnUsed', 'map'];

  lastUpdateTime: string = "";

  assetData: any[] = [];

  data: any[] = [];

  tableData: any[] = [];

  excelData: any[] = [];

  areaCategories: any[] = [];

  selectedAreaCategories = [];

  wkstnAreaTypeIds = [];

  wkstnNames = [];

  wkstnAreaCatIds = [];

  constructor(injector: Injector) {
    super(injector);
  }

  public async getRealTimeData() {

    this.lastUpdateTime = this.moment().format('MM/DD/YY') + ' @ ' + this.getLastHalfHourTimeString();

    this.isLoading.next(true);
    return new Promise(async (resolve, reject) => {
      let url = `report-real-time-dashboard/v2?wkstnIds=${this.wkstnAreaTypeIds}`;
      if (this.areaCategories.length != this.selectedAreaCategories.length) {
        url += `&acs=${[...this.selectedAreaCategories, ...this.wkstnAreaCatIds]}`
      }
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: async (res) => {
            if (this.isDestroyed) {
              return;
            }
            let assets = res.assets;

            this.assetData = assets;

            this.data = res.data;

            this.tableData = this.countDataByType([], 'Location', '', '', 1);
            this.excelData = this.countDataByType([], 'Location', '', '', 1);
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
      //this.isLoading.next(false);
    })
  }

  countDataByType(rowData, currentField = '', filterField = '', filterValue = '', level = 1) {


    var tableData = [], currentFieldId = currentField + 'Id', currentFieldValue = currentField.toLowerCase() + 'Name';

    if (currentField) {
      this.assetData.forEach((item) => {

        if (filterField && item[filterField] != filterValue) return;

        if (!rowData.find(itm => itm.id == item[currentFieldId])) {
          rowData.push({
            uid: guid(),
            id: item[currentFieldId],
            name: item[currentFieldValue],
            buildingName: item.buildingName,
            floorName: item.floorName,
            FloorId: item.FloorId,
            level: level,
            hasChildren: level < 3
          });
        }
      });

    }


    let result = [];
    rowData.forEach(row => {

      var totalCapacity = 0, totalPeople = 0, prevTotalPeople = 0, bookableWkstn = 0, bookedWkstn = 0, wkstnUsed = 0, nonWkstnUsed = 0, wkstnCount = 0, nonWkstnCount = 0, floorIds = [];
      this.assetData.forEach(function (item) {
        if (!currentField || item[currentFieldId] == row.id) {
          totalCapacity += parseInt(item.capacity);
          floorIds.push(item.FloorId);
        }
      });

      this.data.forEach(function (item) {
        if (floorIds.includes(item.FloorId)) {
          totalPeople += parseInt(item.totalPeople);
          prevTotalPeople += parseInt(item.prevTotalPeople);

          bookableWkstn += item.bookableWkstn;
          bookedWkstn += item.bookedWkstn;

          wkstnCount += item.wkstnCount;
          wkstnUsed += item.wkstnUsed;

          nonWkstnCount += item.nonWkstnCount;
          nonWkstnUsed += item.nonWkstnUsed;

        }
      });

      if (row.id) {
        result.push({
          ...{
            totalCapacity: totalCapacity,
            totalPeople: totalPeople,
            prevTotalPeople: prevTotalPeople,

            bookableWkstn: bookableWkstn,
            bookedWkstn: bookedWkstn,

            wkstnCount: wkstnCount,
            wkstnUsed: wkstnUsed,

            nonWkstnCount: nonWkstnCount,
            nonWkstnUsed: nonWkstnUsed
          },
          ...row
        });
      }
    });

    result.forEach(item => {

      item.percent = parseFloat((item.totalPeople / item.totalCapacity * 100).toFixed(1));
      item.trend = item.totalPeople == item.prevTotalPeople ? 'trending_flat' : item.totalPeople > item.prevTotalPeople ? 'trending_up' : 'trending_down';
      if (item.totalPeople == 0 || item.prevTotalPeople == 0) {
        item.percentChange = 'N/A';
      } else {
        item.percentChange = item.totalPeople == item.prevTotalPeople ? '0%' : Math.round((Math.abs(item.totalPeople - item.prevTotalPeople) / item.prevTotalPeople) * 100) + '%';
      }
      if (item.percent <= 25) {
        item.class = 'blue';
      } else if (item.percent <= 50) {
        item.class = 'green';
      } else if (item.percent <= 76) {
        item.class = 'yellow';
      } else if (item.percent > 76) {
        item.class = 'red';
      } else if (!item.totalCapacity) {
        item.class = 'grey';
      }

    });

    result.sort(function (a, b) { return a.name > b.name ? 1 : -1; });
    return result
  }

  public async getAreaTypes(): Promise<any[]> {

    let url = `assets/get-areatypes`;
    return new Promise((resolve, reject) => {
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            resolve(res);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                reject(error);
                break;
              default:
                reject(error);
                break;
            }
          }
        }));
    });
  }

  public async getWorkstationTypes(): Promise<any[]> {

    let url = `assets/get-workstation-types`;
    return new Promise((resolve, reject) => {
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            resolve(res);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                reject(error);
                break;
              default:
                reject(error);
                break;
            }
          }
        }));
    });
  }

  public async getAreaCategories(): Promise<any[]> {
    const floorIds = Array.from(new Set(this.assetData.map(x => x.FloorId)));
    const url = `assets/area-categories-v2?floorIds[]=${floorIds.join('&floorIds[]=')}`;
    return new Promise((resolve, reject) => {
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            this.areaCategories = [];
            this.selectedAreaCategories = [];
            res.items.forEach(item => {
              if (this.wkstnNames.includes(item.categoryName)) {
                this.wkstnAreaCatIds.push(item.AreaCategoryId);
              } else {
                this.areaCategories.push(item);
                this.selectedAreaCategories.push(item.AreaCategoryId);
              }
            });

            resolve(res);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                reject(error);
                break;
              default:
                reject(error);
                break;
            }
          }
        }));
    });
  }

  loadTableData(tableData: any[], node): any[] {
    if (node.level == 3 || !tableData) { return }
    let nodeIndex = tableData.findIndex(i => i.uid == node.uid);
    node.expanded = !node.expanded;
    let data = null;
    if (node.id == 'allLocations') {
      data = this.countDataByType([], 'Location', '', '', 1);
    } else if (node.level == 1) {
      data = this.countDataByType([], 'Building', 'LocationId', node.id, 2);
    } else if (node.level == 2) {
      data = this.countDataByType([], 'Floor', 'BuildingId', node.id, 3);
    }

    if (node.expanded) {
      tableData = this.merge(tableData, data, nodeIndex + 1);
    } else {
      let lastIndex = tableData.findIndex((item, index) => { return item.level <= node.level && index > nodeIndex });
      if (lastIndex <= 0) {
        lastIndex = tableData.findLastIndex((item, index) => { return item.level > node.level && index >= nodeIndex }) + 1;
      }
      tableData.splice(nodeIndex + 1, lastIndex - nodeIndex - 1);
      tableData = [...tableData];
    }
    return tableData;
  }

  getLastHalfHourTimeString() {
    var now = new Date();
    var hour = now.getHours();
    var minutes = now.getMinutes();
    var minStr = '';
    var ampm = "AM";
    if (minutes > 0 && minutes < 30) {
      minStr = '00';
    } else if (minutes >= 30 && minutes < 60) {
      minStr = '30';
    } else {
      minStr = '00';
      --hour;
    }

    if (hour > 23) {
      hour = 12;
      ampm = "PM";
    } else if (hour > 12) {
      hour = hour - 12;
      ampm = "PM";
    } else if (hour == 12) {
      ampm = "PM";
    } else if (hour == 0) {
      hour = 12;
    }

    return (hour + ":" + minStr + " " + ampm);
  }

  merge(a, b, i = 0) {
    return a.slice(0, i).concat(b, a.slice(i));
  }

  exportExcel() {
    let excelData: any[] = JSON.parse(JSON.stringify(this.excelData));

    excelData.forEach(item => {
      if (!item.expanded && typeof excelData) {
        excelData = this.loadTableData(excelData, item);
      }
    });
    excelData.forEach(item => {
      if (!item.expanded) {
        excelData = this.loadTableData(excelData, item);
      }
    });

    let dataToExport = excelData
      .map(obj => ({
        'Name': this.fillArray('  ', obj.level - 1).join('') + obj.name,
        ['Current # of People \nas of ' + this.lastUpdateTime.split('@')[1]]: obj.totalPeople,
        'Capacity': !obj.totalCapacity&&obj.totalCapacity!=0 ? 'Not set' : obj.totalCapacity,
        'Trend': obj.percentChange + ' ' + obj.trend.split('_')[1],
        '# WKSTN Booked / Free': obj.bookedWkstn + '/' + (obj.bookableWkstn - obj.bookedWkstn),
        '# WKSTN Used / Free': obj.wkstnUsed + '/' + (obj.wkstnCount - obj.wkstnUsed),
        '# NonWKSTN Used / Free': obj.nonWkstnUsed + '/' + (obj.nonWkstnCount - obj.nonWkstnUsed),
      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'real-time-dashboard.xlsx');
  }

  fillArray(value, len) {
    if (len == 0) return [];
    var a = [value];
    while (a.length * 2 <= len) a = a.concat(a);
    if (a.length < len) a = a.concat(a.slice(0, len - a.length));
    return a;
  }

  //#endregion Actions/Mutations

  //#region Observable Getters


  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isNotesLoading$(): Observable<boolean> {
    return this.isNotesLoading.asObservable();
  }
  //#endregion Observable Getters
}

