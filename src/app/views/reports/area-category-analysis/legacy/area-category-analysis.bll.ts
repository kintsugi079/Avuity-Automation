import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, Subject, take } from 'rxjs';
import { BaseReportBll } from '../../base.report.bll';
import { sensorAssets } from './area-category-analysis.model';

@Injectable()
export class AreaCategoryAnalysisBll extends BaseReportBll {

  areaFound: boolean = true;
  locationName;
  buildingName;
  floorName;
  areaName;
  areaTypeName;
  areaList;
  allAreas;
  selectedArea = [];
  showArea: boolean = false;
  location: number;
  selectedBuildings: number[];
  selectedFloors: number[];
  allBuildings;
  allFloors;
  allLocations;
  allCategories;
  allAreaTypes;
  amenities;
  allAssets: any;
  assets;
  mapFound: boolean;
  selectedCategories = [];
  allowedCategories;
  heatMapdata: any[];
  loadmap: boolean = false;
  interval = 'day';
  selectedCapacity = 'All';
  totalCapacity = [];
  labels: any = [];

  time_used_data_Points;
  avg_occupancy_data_Points;
  avg_people_data_Points;

  dataToPlot;

  selectedLocationObj;
  selectedBuildingObj;

  // echarts
  option = {
    legend: {
      data: ['Time Used', 'Avg. Occupancy', 'Avg. People'],
      selected: { 'Time Used': true, 'Avg. Occupancy': true, 'Avg. People': false },
    },
    responsive: true,
    maintainAspectRatio: false,
    xAxis: {
      data: [],
      type: 'category',
      axisTick: { show: false },
      name: '',
      nameGap: 45,
      nameLocation: 'middle',
      nameTextStyle: {
        lineHeight: 56,
        color: '#74bfe4',
        verticalAlign: 'bottom',
        fontFamily:
          'Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif',
        fontWeight: 'bold',
        fontSize: 12,
        padding: [20, 0, 0, 0],
      },
      axisLabel: {
        fontSize: 12,
        fontFamily:
          'Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif',
        interval: 0,
        rotate: 60,
        showMinLabel: true,
        showMaxLabel: true,
        color: '#74bfe4',
        margin: 30,
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: '#74bfe4',
        },
      },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: any) => {
          if (this.option.legend.selected['Avg. Occupancy'] || this.option.legend.selected['Time Used']) {
            return value + '%'
          } else {
            return value
          }
        },
        color: '#74bfe4',
      },
    },
    grid: {
      left: 10,
      right: 10,
      bottom: 50,
      top: 30,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      padding: [5, 10],
      backgroundColor: 'rgb(0 0 0 / 57%)',
      textStyle: {
        color: '#fff',
      },
      // formatter: '<b>Date:</b> {b} </br> <b>{a0}:</b> {c0}% </br> <b>{a1}:</b> {c1}% </br> <b>{a2}:</b> {c2}%'
      formatter: (params: any[]) => {
        const m = this.moment(new Date(params[0].axisValue));
        let date: any;
        if (this.interval == 'day') {
          date = m.format('MMM. DD, YYYY');
        } else if (this.interval == 'week') {
          date = m.startOf('week').format('MM-DD-YY') + ' to ' + m.endOf('week').format('MM-DD-YY');
        } else if (this.interval == 'month') {
          date = m.format('MMM, YYYY');
        }
        var colorSpan = (color) =>
          '<span style="display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:' +
          color +
          '"></span>';
        let rez =
          '<p>' +
          '<b>' +
          'Date' +
          '</b>' +
          ':' +
          ' ' +
          date +
          '</p>';

        params.forEach((item) => {

          if (item.seriesName == 'Time Used') {
            var xx =
              '<p>' +
              colorSpan(item.color) +
              ' ' +
              '<b>' +
              item.seriesName +
              '</b>' +
              ': ' +
              item.data +
              '%' +
              '</p>';
            rez += xx;
          } else if (item.seriesName == 'Avg. Occupancy') {
            var xx =
              '<p>' +
              colorSpan(item.color) +
              ' ' +
              '<b>' +
              item.seriesName +
              '</b>' +
              ': ' +
              item.data +
              '%' +
              '</p>';
            rez += xx;
          } else if (item.seriesName == 'Avg. People') {
            var xx =
              '<p>' +
              colorSpan(item.color) +
              ' ' +
              '<b>' +
              item.seriesName +
              '</b>' +
              ': ' +
              item.data +
              '</p>';
            rez += xx;
          }
        });
        return rez;
      },
    },
    series: [],
  };

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private areaCategoryAnalysis = new Subject<any>();
  private areaTypeData = new Subject<any>();
  private areaData = new Subject<any>();
  private isResponseLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(injector: Injector) {
    super(injector);
  }

  setLegends(legends: any): void {
    this.option.legend.selected = legends;
  }

  async getAreaCategoryAnalysisReport(sTime, eTime, selectedCategoryIds) {
    let url: string = `report-area-category-analysis?startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
      '&weekdays[]='
    )}&FloorIds[]=${this.selectedFloors.join('&FloorIds[]=')}`;

    if (this.selectedCategories?.length > 0) {
      url +=
        '&AreaCategoryIds[]=' +
        this.selectedCategories.join('&AreaCategoryIds[]=');
    } else {
      url +=
        '&AreaCategoryIds[]=' + selectedCategoryIds.join('&AreaCategoryIds[]=');
    }
    url += '&interval=' + this.interval;

    if (this.selectedCapacity && this.selectedCapacity !== 'All') {
      url += '&capacity=' + this.selectedCapacity;
    }

    this.addSubscription(this.api
      .get(url)
      .pipe(take(1))
      .subscribe(
        (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items;

          let time_used_data_Points = [];
          let avg_occupancy_data_Points = [];
          let avg_people_data_Points = [];
          let x_axis_points = [];

          for (let i = 0; i < data.length; i++) {
            let avgPeople = data[i].avgPeople ? parseFloat((data[i].avgPeople || 0).toFixed(2)) : 0;
            //let capacity = data[i].capacity ? Math.round(parseInt(data[i].capacity)) : 0;
            time_used_data_Points.push(

              data[i].avgUtilization ? parseFloat((data[i].avgUtilization || 0).toFixed(1)) : 0
            );
            avg_occupancy_data_Points.push(
              data[i].avgOccupancy ? parseFloat((data[i].avgOccupancy * 100).toFixed(1)) : 0
            );
            avg_people_data_Points.push(
              (parseFloat(avgPeople.toFixed(1)))
            );
            x_axis_points.push(this.moment(data[i].date).format('MM-DD-YYYY'));
          }

          this.dataToPlot = [
            {
              name: 'Time Used',
              type: 'bar',
              data: time_used_data_Points,
              itemStyle: {
                color: '#3888fa'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30,
              },
              smooth: true,
              barGap: 0,
              animationDuration: 1000,
              animationEasing: 'cubicInOut',
              label: {
                show: true,
                position: 'inside',
                verticalAlign: 'middle',
                align: 'left',
                color: '#333',
                fontSize: 13,
                fontFamily:
                  'Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif',
                rotate: 0,
                distance: 0,
                formatter: (d: any) => {
                  return d.value[1] ? d.value[1] : '';
                },
              },
            },

            {
              name: 'Avg. Occupancy',
              type: 'bar',
              data: avg_occupancy_data_Points,
              smooth: true,
              itemStyle: {
                color: '#FF005A'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30,
              },
              animationDuration: 1000,
              animationEasing: 'quadraticOut',
              label: {
                show: true,
                position: 'inside',
                verticalAlign: 'middle',
                align: 'middle',
                color: '#333',
                fontSize: 13,
                fontFamily:
                  'Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif',
                rotate: 90,
                formatter: (d: any) => {
                  return d.value[1] ? d.value[1] : '';
                },
              },
            },
            {
              name: 'Avg. People',
              type: 'bar',
              data: avg_people_data_Points,
              smooth: true,
              visible: false,
              itemStyle: {
                color: '#7DC570'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30,
              },
              animationDuration: 1000,
              animationEasing: 'quadraticOut',
              label: {
                show: true,
                position: 'inside',
                verticalAlign: 'middle',
                align: 'middle',
                color: '#333',
                fontSize: 13,
                fontFamily:
                  'Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif',
                rotate: 90,
                formatter: (d: any) => {
                  return d.value[1] ? d.value[1] : '';
                },
              },
            },
          ];

          this.option.series = this.dataToPlot;
          this.option.xAxis.data = x_axis_points;
          this.option.xAxis.name = this.interval == 'week' ? 'Week of' : ''
          this.option.yAxis.axisLabel.formatter = (value: any) => {
            if (this.option.legend.selected['Avg. Occupancy'] || this.option.legend.selected['Time Used']) {
              return value + '%'
            } else {
              return value
            }
          }
          this.areaCategoryAnalysis.next(this.option);
          this.isResponseLoading.next(false);
        },
        (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
          }
        }
      ));
  }

  async getAreaTableData(sTime, eTime, selectedCategoryIds) {
    let url: string = `report-area-category-analysis/area?startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
      '&weekdays[]='
    )}&FloorIds[]=${this.selectedFloors.join('&FloorIds[]=')}`;

    if (this.selectedCategories?.length > 0) {
      url +=
        '&AreaCategoryIds[]=' +
        this.selectedCategories.join('&AreaCategoryIds[]=');
    } else {
      url +=
        '&AreaCategoryIds[]=' + selectedCategoryIds.join('&AreaCategoryIds[]=');
    }
    url += '&interval=' + this.interval;

    if (this.selectedCapacity && this.selectedCapacity !== 'All') {
      url += '&capacity=' + this.selectedCapacity;
    }

    this.addSubscription(this.api
      .get(url)
      .pipe(take(1))
      .subscribe(
        (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items;
          let responseData = [];

          for (let i = 0; i < data.length; i++) {
            let areaTypeObj = this.allAreaTypes.find((a) => {
              return a.AreaTypeId === data[i].AreaTypeId;
            });

            let buildingObj = this.allBuildings.find((building) => {
              return building.buildingId === data[i].BuildingId;
            });

            let floorObj = this.allFloors.find((floor) => {
              return floor.floorId === data[i].FloorId;
            });
            let avgPeople = data[i].avgPeople ? parseFloat((data[i].avgPeople || 0).toFixed(2)) : 0;
            let capacity = data[i].capacity ? Math.round(parseInt(data[i].capacity)) : 0;
            responseData.push({
              'BuildingName': buildingObj?.buildingName,
              'Floor': floorObj?.floorName,
              'AreaName': data[i].areaName,
              'AreaType': areaTypeObj?.AreaTypeName,
              'TimeUsed': parseFloat((data[i].avgUtilization || 0).toFixed(1)),
              'AvgOccupancy': (((!avgPeople || !capacity) ? 0 : parseFloat((avgPeople * 100 / capacity).toFixed(1)))),
              'AvgPeople': parseFloat(avgPeople.toFixed(1)),
              'Capacity': capacity,
              'Amenities': data[i].amenities,
              // 'TimeUsed': data[i].avgUtilization?.toFixed(1),
              // 'AvgOccupancy': (
              //   (data[i].avgPeople / data[i].capacity) *
              //   100
              // )?.toFixed(1),
              // 'AvgPeople': data[i].avgPeople?.toFixed(1),
              // Capacity: data[i].capacity,
              // Amenities: data[i].amenities,
            });
          }

          this.areaData.next(responseData);
          this.isResponseLoading.next(false);
        },
        (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
          }
        }
      ));
  }

  async getAreaTypeTableData(sTime, eTime, selectedCategoryIds) {
    let url: string = `report-area-category-analysis/area-type?startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
      '&weekdays[]='
    )}&FloorIds[]=${this.selectedFloors.join('&FloorIds[]=')}`;

    if (this.selectedCategories?.length > 0) {
      url +=
        '&AreaCategoryIds[]=' +
        this.selectedCategories.join('&AreaCategoryIds[]=');
    } else {
      url +=
        '&AreaCategoryIds[]=' + selectedCategoryIds.join('&AreaCategoryIds[]=');
    }
    url += '&interval=' + this.interval;

    if (this.selectedCapacity && this.selectedCapacity !== 'All') {
      url += '&capacity=' + this.selectedCapacity;
    }

    this.addSubscription(this.api
      .get(url)
      .pipe(take(1))
      .subscribe(
        (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items;
          let responseData = [];

          for (let i = 0; i < data.length; i++) {
            let areaTypeObj = this.allAreaTypes.find(
              (a) => a.AreaTypeId === data[i].AreaTypeId
            );
            let avgPeople = data[i].avgPeople ? parseFloat((data[i].avgPeople || 0).toFixed(2)) : 0;
            let avgOccupancy = data[i].avgOccupancy ? parseFloat(((data[i].avgOccupancy || 0) * 100).toString()).toFixed(2) : 0;
            let capacity = data[i].avgCapacity ? parseFloat((data[i].avgCapacity || 0).toFixed(2)) : 0;
            let totalCapacity = data[i].totalCapacity ? parseFloat(data[i].totalCapacity.toFixed(2)) : 0;
            responseData.push({
              'Date': data[i].date,
              'AreaType': areaTypeObj?.AreaTypeName,
              'TimeUsed': parseFloat((data[i].avgUtilization || 0).toFixed(1)),
              'AvgOccupancy': parseFloat(avgOccupancy.toString()).toFixed(1),
              'AvgPeople': parseFloat(avgPeople.toFixed(1)),
              'AvgCapacity': parseFloat(capacity.toFixed(1)),
              'TotalCapacity': parseFloat(totalCapacity.toFixed(1)),
              // 'TimeUsed': data[i]?.avgUtilization
              //   ? data[i]?.avgUtilization?.toFixed(1)
              //   : '0',
              // 'AvgOccupancy': data[i].avgOccupancy
              //   ? data[i].avgOccupancy?.toFixed(1) * 100
              //   : '0.0',
              // 'AvgPeople': data[i].avgPeople
              //   ? data[i].avgPeople?.toFixed(1)
              //   : '0',
              // 'TotalCapacity': data[i].totalCapacity,
              // 'AvgCapacity': data[i].avgCapacity.toFixed(1),
            });
          }

          this.areaTypeData.next(responseData);
          this.isResponseLoading.next(false);
        },
        (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
          }
        }
      ));
  }

  onSearchButtonClick() {
    this.isResponseLoading.next(true);
    let sTime = this.moment(this.startTime, 'hh:mm a').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm a').format('hh:mm A');

    let selectedCategoryIds = [];
    this.allCategories.forEach((c) =>
      selectedCategoryIds.push(c.AreaCategoryId)
    );

    this.getAreaCategoryAnalysisReport(sTime, eTime, selectedCategoryIds);
    this.getAreaTableData(sTime, eTime, selectedCategoryIds);
    this.getAreaTypeTableData(sTime, eTime, selectedCategoryIds);

    this.selectedLocationObj = this.assets.locations.find(
      (val) => val.locationId === this.location
    );
    this.selectedBuildingObj = this.assets.buildings.find(
      (val) => val.buildingId === this.selectedBuildings[0]
    );

    this.storage.saveReportsWeekdays(this.weekdays)

    this.storage.saveReportsData(
      {
        location: this.selectedLocationObj,
        building: this.selectedBuildingObj
      });
  }

  public async getSensorAssets() {
    this.isLoading.next(true);
    let url: string = `assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=1&only_xovis_sensor=0`;
    return new Promise(async (resolve, reject) => {
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe(
          (res: sensorAssets) => {
            if (this.isDestroyed) {
              return;
            }
            let assets = { locations: [], buildings: [], floors: [] };
            this.allAssets = res;
            //this.allowedFloors = res.allowedFloors;
            assets.locations = res.data.map((obj) => {
              return {
                locationId: obj.locationId,
                locationName: obj.locationName,
              };
            });
            assets.buildings = res.data.map((obj) => {
              return {
                locationId: obj.locationId,
                buildingId: obj.buildingId,
                buildingName: obj.buildingName,
              };
            });
            assets.floors = res.data.map((obj) => {
              return {
                buildingId: obj.buildingId,
                floorId: obj.floorId,
                floorName: obj.floorName,
              };
            });

            //filter assets to get unique obj
            assets.locations = assets.locations.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.locations.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            });

            assets.buildings = assets.buildings.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.buildings.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            });

            assets.floors = assets.floors.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.floors.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            });

            this.allBuildings = assets.buildings;
            this.allFloors = assets.floors;
            this.allLocations = assets.locations;
            //this.assets = this.filterByAllowedFloors(assets);
            this.showArea = false;
            if (this.location) {
              assets.buildings = assets.buildings.filter((building) => {
                return building.locationId === this.location;
              });
            }

            this.assets = assets;

            if (this.assets.floors)
              resolve(true);
          },
          (error) => {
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
        ));
      this.isLoading.next(false);
    })
  }


  onLocationChanged() {
    this.isLoading.next(true);
    if (this.allBuildings) {
      this.showArea = false;
      this.assets.buildings = this.allBuildings.filter(
        (val) => val.locationId === this.location
      );
      this.selectedLocationObj = this.assets.locations.find(
        (val) => val.locationId === this.location
      );
      this.selectedBuildings = [];
      this.assets.buildings.forEach(building => {
        this.selectedBuildings.push(building.buildingId)
      })
    }
    this.isLoading.next(false);
  }
  onBuildingsChanged() {
    this.isLoading.next(true);

    if (this.selectedBuildings.length > 0) {
      this.showArea = false;
      this.selectedFloors = [];

      this.selectedBuildingObj = this.assets.buildings.find((val) => { return val.buildingId === this.selectedBuildings[0] })

      let floors = [];
      this.selectedBuildings.forEach((id) => {
        this.allFloors.map((floor) => {
          if (floor.buildingId === id) {
            this.selectedFloors.push(floor.floorId)
            return floors.push(floor);
          }
        });
      });
      this.assets.floors = floors;
    }
    this.isLoading.next(false);
  }

  async onFloorsSelected() {
    this.isLoading.next(true);

    if (this.selectedFloors.length === 0) {
      this.showArea = false;
    }

    let assets = { areaCategories: [] };
    let url: string = `assets/area-categories-v2?with_line_counter_sensor=2&floorIds[]=${this.selectedFloors.join(
      '&floorIds[]='
    )}&include_capacity=1`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1))
      .subscribe(
        (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          assets.areaCategories = res.items;
          assets.areaCategories = assets.areaCategories.filter(
            (category, index) => {
              const _category = JSON.stringify(category);

              return (
                index ===
                assets.areaCategories.findIndex((obj) => {
                  return JSON.stringify(obj) === _category;
                })
              );
            }
          );
          this.allCategories = assets.areaCategories;
          this.allowedCategories = assets.areaCategories;

          if (this.selectedFloors.length > 0) {
            this.showArea = true;
          }

          // total capacity available for floor
          this.allCategories.map((category) => {
            category.capacity?.forEach((value) =>
              this.totalCapacity.includes(value)
                ? this.totalCapacity
                : this.totalCapacity.push(value)
            );
          });

          this.totalCapacity.sort(function (a, b) {
            return a - b;
          });
        },
        (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              break;
          }
        }
      ));

    let type_assets;
    url = `assets/area-types-v2?floorIds[]=${this.selectedFloors.join(
      '&floorIds[]='
    )}&with_line_counter_sensor=2`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1))
      .subscribe(
        (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            if (this.selectedFloors.length > 0) {
              this.selectedCategories = [];
              this.showArea = true;
            }
          }
          type_assets = res.data.map((obj) => {
            return {
              AreaTypeId: obj.AreaTypeId,
              AreaTypeName: obj.AreaTypeName,
              useInCapacity: obj.useInCapacity,
            };
          });
          type_assets = type_assets.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              type_assets.findIndex((obj) => {
                return JSON.stringify(obj) === _thing;
              })
            );
          });
          this.allAreaTypes = type_assets;
          //this.selectedCapacity = this.totalCapacity[0]
        },
        (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              break;
          }
        }
      ));
    this.isLoading.next(false);
  }

  async onAreaCategorySelected() {
    this.isLoading.next(true);

    this.totalCapacity = [];
    this.totalCapacity.unshift('All');
    if (this.selectedCategories?.length > 0) {
      this.selectedCategories.map((categoryId) => {
        let categoryObj = this.allCategories.find(
          (c) => c.AreaCategoryId === categoryId
        );
        categoryObj?.capacity?.forEach((value) =>
          this.totalCapacity?.includes(value)
            ? this.totalCapacity
            : this.totalCapacity.push(value)
        );
      });
    } else {
      if (this.allCategories?.length && this.selectedCategories?.length) {
        this.allCategories.map((category) => {
          category.capacity?.forEach((value) =>
            this.totalCapacity.includes(value)
              ? this.totalCapacity
              : this.totalCapacity.push(value)
          );
        });
      }
    }
    this.totalCapacity.sort(function (a, b) {
      return a - b;
    });
    this.isLoading.next(false);
  }

  onCapacitySelected() {

    if (this.selectedCapacity === 'All') {
      this.allowedCategories = this.allCategories;
    } else if (this.selectedCapacity) {
      //capacity selected then, refresh allowed categories
      this.allowedCategories = this.allowedCategories.filter((category) =>
        category.capacity.includes(this.selectedCapacity)
      );

      //capacity selected then, filter out selected categories
      let filteredCategories = [];
      this.selectedCategories.map((selectedCategory) => {
        this.allCategories.forEach((category) => {
          if (
            selectedCategory === category.AreaCategoryId &&
            category.capacity.includes(this.selectedCapacity)
          ) {
            filteredCategories.push(category.AreaCategoryId);
          }
        });
        this.selectedCategories = filteredCategories;
      });
    }
  }

  resetFields() {
    this.location = null;
    this.selectedBuildings = [];
    this.selectedFloors = [];
    this.selectedCategories = [];
    this.selectedCapacity = null;
    this.selectedCapacity = 'All'
  }

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isResponseLoading$(): Observable<boolean> {
    return this.isResponseLoading.asObservable();
  }

  public get areaCategoryAnalysis$(): Observable<any> {
    return this.areaCategoryAnalysis.asObservable();
  }

  public get areaTypeData$(): Observable<any> {
    return this.areaTypeData.asObservable();
  }

  public get areaData$(): Observable<any> {
    return this.areaData.asObservable();
  }
  //#endregion Observable Getters
}
