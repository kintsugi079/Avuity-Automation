import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { chain, meanBy } from 'lodash';
import { take } from 'rxjs';
import * as XLSX from 'xlsx';
import { BaseMoment } from '../../../../commons/base.moment';
import { ApiService } from '../../../../services/api/api.service';
import { DeviceService } from '../../../../services/device/device.service';
import { StorageService } from '../../../../services/storage/storage.service';
import { ToastService } from '../../../../services/toast/toast.service';
import { fahrenheitToCelsius } from '../../../../utils/utils';

@Component({
  standalone: true,
  selector: 'app-area-details',
  templateUrl: './area-details.page.html',
  styleUrls: ['./area-details.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatTableModule
  ]
})
export class AreaDetailsPage extends BaseMoment implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  displayedColumns = ['BuildingName', 'FloorName', 'AreaName', 'AreaCategory', 'AreaType', 'Value'];
  dataSource: MatTableDataSource<any>;
  isMobileDevice: boolean;
  isLoading: boolean;
  allFloorIds = [];
  allBuildingIds = [];
  locations: any[];
  buildings: any[];
  assets: { locations: any[]; buildings: any[]; floors: any[]; };
  areaTypes: any;
  allAreaTypes: any;
  areaCategories: any;
  allLocations: any;
  params
  showTable = false
  unit
  range
  rows = 0
  noData: boolean
  fromSensorDashboard: boolean
  fromTemperature: boolean
  resData = []
  tempInF: boolean = true;

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private route: ActivatedRoute,
    private device: DeviceService,
    private storage: StorageService
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  async ngOnInit(): Promise<void> {
    this.isLoading = true

    await this.storage.getUser().then((res) => {
      if (res) {
        this.tempInF = res.unitOfTempInF == 1;
        this.unit = this.tempInF ? '°F' : '°C';
      }
    })

    this.addSubscription(this.route.queryParams
      .subscribe(params => {
        this.params = params
        if (params.reportType != 'tempAlert') {
          this.getRange(params.interval)
          this.getLocations().then(() => {
            this.getBuildings(params.startDate, params.endDate).then(() => {
              this.getAreaTypes().then(() => {
                this.getAreaCategories().then(() => {
                  switch (params.reportType) {
                    case 'temperature': {
                      this.unit = this.tempInF ? '°F' : '°C';
                      this.getDetails(params)
                      break;
                    }
                    case 'sound': {
                      this.unit = ' dB'
                      this.getDetails(params)
                      break;
                    }
                    case 'utilization': {
                      this.unit = '%'
                      this.getDetails(params)
                      break;
                    }
                    default: {
                      //statements;
                      break;
                    }
                  }
                  this.isLoading = false
                })
              })
            })
          })
        }
        if (params.reportType == 'tempAlert') {
          this.range = this.moment(params.startDate).format('MM-DD-YYYY') + ' to ' + this.moment(params.endDate).format('MM-DD-YYYY')
          this.getTempBuildings().then(() => {
            this.allFloorIds = params.floorIds.split(',')
            this.getAreaTypes().then(() => {
              this.getAreaCategories().then(() => {
                this.unit = this.tempInF ? '°F' : '°C';
                this.getDetails(params)
              })
            })
          })
        }
      }));
  }

  getRange(filter) {
    switch (filter) {
      case 'last-7-days': {
        this.range = 'Last 7 Days'
        break;
      }
      case 'last-week': {
        this.range = 'Last Week'
        break;
      }
      case 'this-month': {
        this.range = 'This Month'
        break;
      }
      case 'last-month': {
        this.range = 'Last Month'
        break;
      }
      case 'last-3-months': {
        this.range = 'Last 3 Months'
        break;
      }
      default: {
        //statements;
        break;
      }
    }
  }

  getDetails(params) {
    let url = `report-scatter-plot/details?pageSize=0&startDate=${this.moment(params.startDate).format('YYYY-MM-DD')}&endDate=${this.moment(params.endDate).format('YYYY-MM-DD')}&`;
    let bIds = params.buildingIds.split(',');
    if (bIds) {
      if (params.reportType == 'tempAlert') {
        url += `startTime=${params.startTime}&endTime=${params.endTime}&`
        for (let i of bIds) {
          url += 'BuildingIds[]=' + i + '&'
        }
        url += `ats=${params.areaTypesIds}&fls=${params.floorIds}&ars=${params.areaIds}&reportType=${params.reportType}&min_value=${params.min}&max_value=${params.max}`
      } else {
        for (let i of bIds) {
          url += 'BuildingIds[]=' + i + '&'
        }
        if (!params.value) {
          url += `ats=${params.areaTypeIds}&reportType=${params.reportType}&min_value=${params.min}&max_value=${params.max}`
        } else {
          url += `ats=${params.areaTypeIds}&reportType=${params.reportType}&value=${params.value}`
        }
      }

    }
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res && this.locations && this.buildings && this.areaTypes && this.areaCategories) {
            if (params.reportType == 'tempAlert') {
              res.items = chain(res.items)
                .groupBy("AreaId")
                .map((val, _key) => {
                  return { ...val[0], ...{ avgVal: meanBy(val, (o) => { return o.avgTemperature; }).toFixed(2) } };
                }).value()
            }
            let data = res.items
            this.rows = data.length
            let responseData = []
            let buildingName
            let floorName
            let areaCategory
            let areaType
            data.forEach(obj => {
              this.buildings.forEach((item) => {
                if (item.buildingId == obj.BuildingId) {
                  buildingName = item.buildingName
                }
              })
              this.locations.forEach((item) => {
                if (item.floorId == obj.FloorId) {
                  floorName = item.floorName
                }
              })
              this.areaCategories.forEach((item) => {
                if (item.AreaCategoryId == obj.AreaCategoryId) {
                  areaCategory = item.categoryName
                }
              })
              this.areaTypes.forEach((item) => {
                if (item.AreaTypeId == obj.AreaTypeId) {
                  areaType = item.AreaTypeName
                }
              })
              switch (params.reportType) {
                case 'tempAlert': {

                  responseData.push({
                    'Building Name': buildingName, 'Floor Name': floorName, 'Area Name': obj.areaName, 'Area Category': areaCategory,
                    'Area Type': areaType, 'Value': this.tempInF ? obj.avgVal : fahrenheitToCelsius(obj.avgVal)
                  });
                  break;
                }
                case 'temperature': {
                  if (!this.tempInF) {
                    obj.avgTemperatureC = fahrenheitToCelsius(obj.avgTemperature);
                  }
                  responseData.push({
                    'Building Name': buildingName, 'Floor Name': floorName, 'Area Name': obj.areaName, 'Area Category': areaCategory,
                    'Area Type': areaType, 'Value': this.tempInF ? obj.avgTemperature : obj.avgTemperatureC
                  });
                  break;
                }
                case 'sound': {
                  responseData.push({
                    'Building Name': buildingName, 'Floor Name': floorName, 'Area Name': obj.areaName, 'Area Category': areaCategory,
                    'Area Type': areaType, 'Value': obj.avgSound
                  });
                  break;
                }
                case 'utilization': {
                  responseData.push({
                    'Building Name': buildingName, 'Floor Name': floorName, 'Area Name': obj.areaName, 'Area Category': areaCategory,
                    'Area Type': areaType, 'Value': obj.avgUtilization
                  });
                  break;
                }
                default: {
                  //statements;
                  break;
                }
              }
            });
            // let sortedData=responseData.sort((a, b) => {  
            //   return a['Building Name'] >= b['Building Name']
            //     ? 1
            //     : -1
            // })
            this.setTableData(responseData)
            this.isLoading = false
          }

        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message);
              this.isLoading = false
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              this.isLoading = false
              break;
          }
        }
      }));
  }

  setTableData(data) {
    if (data.length < 1) {
      this.noData = true
    } else {
      let sorted_data = data.sort(
        (a, b) => {
          if (a['Building Name'] === b['Building Name']) {
            if (a['Floor Name'] === b['Floor Name']) {
              if (a['Area Name'] === b['Area Name']) {
                if (a['Area Category'] === b['Area Category']) {
                  return a['Area Type'] > b['Area Type'] ? 1 : -1;
                } else {
                  return a['Area Category'] > b['Area Category'] ? 1 : -1;
                }
              } else {
                return a['Area Name'] > b['Area Name'] ? 1 : -1;
              }
            } else {
              return a['Floor Name'] > b['Floor Name'] ? 1 : -1;
            }
          } else {
            return a['Building Name'] > b['Building Name'] ? 1 : -1;
          }

        })
      this.dataSource = new MatTableDataSource(sorted_data);
      let v
      if (this.unit == ' dB') {
        v = 'Value' + ' (dB)'
      } else {
        v = 'Value' + ' (' + this.unit + ')'
      }
      sorted_data.forEach((obj) => {
        this.resData.push({
          'Building Name': obj['Building Name'],
          'Floor Name': obj['Floor Name'],
          'Area Name': obj['Area Name'],
          'Area Category': obj['Area Category'],
          'Area Type': obj['Area Type'],
          [v]: obj['Value']
        })
      })
    }
    this.showTable = true
  }

  exportExcel() {

    const workSheet = XLSX.utils.json_to_sheet(this.resData, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    if (this.params.reportType == 'tempAlert') {
      XLSX.writeFile(workBook, 'Temperature-point-detail.xlsx');

    } else {
      XLSX.writeFile(workBook, 'Sensor-Dashboard.xlsx');

    }
  }

  public async getLocations() {
    //this.isLoading.next(true);
    return new Promise(async (resolve, reject) => {

      let url: string = `assets/get-assets-with-sensors?include_all_locations=0&with_line_counter_sensor=0&only_xovis_sensor=0`;
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            this.allLocations = res.data.map((obj) => {
              return {
                locationId: obj.locationId,
                locationName: obj.locationName,
                floorId: obj.floorId,
                floorName: obj.floorName
              };
            });
            if (this.allLocations) {
              resolve(true);
            }

          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message);
                this.isLoading = false;
                reject(error);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                this.isLoading = false;
                reject(error);
                break;
            }
          }
        }));
    })
  }

  public async getBuildings(start, end) {

    return new Promise(async (resolve, reject) => {

      let url = `reports/buildings?startDate=${this.moment(start).format('YYYY-MM-DD')}&endDate=${this.moment(end).format('YYYY-MM-DD')}`;
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            let assets = { locations: [], buildings: [], floors: [] };

            let buildings: [];
            buildings = res.items.map((obj) => { return { locationId: obj.LocationId, buildingId: obj.BuildingId, buildingName: obj.buildingName } })

            this.buildings = buildings.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return index === buildings.findIndex(obj => {
                return JSON.stringify(obj) === _thing;
              });
            });

            this.allLocations = this.allLocations.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return index === this.allLocations.findIndex(obj => {
                return JSON.stringify(obj) === _thing;
              });
            });

            let filtered_locations = [];
            for (let [key1, l] of Object.entries(this.allLocations)) {
              for (let [key2, b] of Object.entries(this.buildings)) {
                this.allBuildingIds.push(b['buildingId']);
                if (b['locationId'] === l['locationId']) {
                  this.allFloorIds.push(l['floorId']);
                  filtered_locations.push(l);
                }
              }
            }
            filtered_locations = filtered_locations.map((obj) => { return { locationId: obj.locationId, locationName: obj.locationName, floorId: obj.floorId, floorName: obj.floorName } });

            this.locations = filtered_locations.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return index === filtered_locations.findIndex(obj => {
                return JSON.stringify(obj) === _thing;
              });
            });

            this.allFloorIds = [...new Set(this.allFloorIds)];

            this.allBuildingIds = [...new Set(this.allBuildingIds)];
            assets.locations = this.locations;
            assets.buildings = this.buildings;

            this.assets = assets;
            if (this.buildings && this.locations) {
              resolve(true);
            }

          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message);
                this.isLoading = false;
                reject(error);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                this.isLoading = false;
                reject(error);
                break;
            }
          }
        }));
    })
  }

  public async getAreaTypes() {
    return new Promise(async (resolve, reject) => {
      let url = `assets/area-types-v2?`;
      if (this.allFloorIds) {
        for (let i of this.allFloorIds) {
          url += 'floorIds[]=' + i + '&';
        }
        url += 'with_line_counter_sensor=0';
      }
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            this.areaTypes = res.data.map((obj) => { return { AreaTypeId: obj.AreaTypeId, AreaTypeName: obj.AreaTypeName } })
            this.allAreaTypes = this.areaTypes;
            if (this.areaTypes) {
              resolve(true);
            }
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message);
                this.isLoading = false;
                reject(error);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                this.isLoading = false;
                reject(error);
                break;
            }
          }
        }));
    })
  }

  public async getAreaCategories() {
    return new Promise(async (resolve, reject) => {
      let url = `assets/area-categories-v2?`;
      if (this.allFloorIds) {
        for (let i of this.allFloorIds) {
          url += 'floorIds[]=' + i + '&'
        }
        url += 'include_capacity=1&include_area_type=1'
      }
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            this.areaCategories = res.items.map((obj) => { return { AreaCategoryId: obj.AreaCategoryId, categoryName: obj.categoryName, AreaTypes: obj.areaTypes } })
            if (this.areaCategories) {
              resolve(true);
            }
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message);
                this.isLoading = false
                reject(true)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                this.isLoading = false
                reject(true)
                break;
            }
          }
        }));
    })
  }

  public async getTempBuildings() {
    return new Promise(async (resolve, _reject) => {
      let url: string = `assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0&only_xovis_sensor=0`;
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe(
          (res) => {
            if (this.isDestroyed) {
              return;
            }
            this.locations = res.data.map((obj) => {
              return {
                locationId: obj.locationId,
                locationName: obj.locationName,
                floorId: obj.floorId,
                floorName: obj.floorName
              };
            });
            this.buildings = res.data.map((obj) => {
              return {
                locationId: obj.locationId,
                buildingId: obj.buildingId,
                buildingName: obj.buildingName,
              };
            });

            if (this.buildings && this.locations) {
              resolve(true);
            }
          }));
    })
  }

}
