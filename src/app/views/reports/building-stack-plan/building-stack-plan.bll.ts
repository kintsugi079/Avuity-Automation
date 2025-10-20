import { Injectable, Injector } from '@angular/core';
import { catchError, finalize, Observable, Subject, take, throwError } from 'rxjs';
import { BaseReportBll } from '../base.report.bll';

@Injectable()
export class BuildingStackPlanBll extends BaseReportBll {

  allAssets: any;

  assets: any;

  allLocations: any[] = [];

  allBuildings: any = [];

  allFloors: any = [];

  isSelected: boolean = false; //bool to clear all boxes after 1st render

  selectAllAreaTypesBool: boolean = false;

  selectedLocation: string;

  selectedBuilding: string;

  location: string;

  locationName: string;

  buildingName: string;

  selectedFloors = [];

  allCategories: any[];

  allAreaTypes: any[];

  selectedCategory: any;

  selectedAreaTypes: string[] = [];

  allAreaTypeIds = [];

  unfilteredCategories: any[];

  selectedLocationObj: any;

  selectedBuildingObj: any;

  // stacked bar data
  stackedData: any;

  buildingFloors: any[];

  stackedBarData: any = {
    categories: [],
    dataSeriesOne: [],
    dataSeriesTwo: [],
    dataSeriesOverlapped: [],
    legendData: ['Avg. People', 'Capacity'],
    color: ['#2983CF', '#999'],
    grid: { top: 20, left: 10, right: 120, bottom: 10, containLabel: true }
  };

  avgOccupancyBoxDataPoints: any[] = [];

  avgPeopleBoxDataPoints: any[] = [];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private responseLoadingSubject = new Subject<boolean>();
  public isResponseLoading$ = this.responseLoadingSubject.asObservable();

  private avgOccupancyOption = new Subject<any>();

  private avgPeopleOption = new Subject<any>();

  private bldngStackData = new Subject<any>();

  private stackedBarOptions = new Subject<any>();

  constructor(injector: Injector) {
    super(injector);
  }

  onLocationChanged(): void {
    console.log('onLocationChanged');
    if (this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter((x: any) => x.locationId == this.location);
    }
    this.locationName = this.assets.locations.find((x: any) => x.locationId == this.location)?.locationName;
    if (this.isSelected) {
      this.selectedBuilding = '';
      this.selectedFloors = [];
      this.selectedAreaTypes = [];
      this.selectedCategory = '';
    }
  }

  onBuildingChanged(): void {
    console.log('onBuildingChanged');
    if (this.assets.buildings?.length) {
      this.assets.buildings.forEach((x: any) => {
        if (x.buildingId == this.selectedBuilding) {
          this.buildingName = x.buildingName;
        }
      });
    }
    this.isSelected = true;
    if (this.allFloors) {
      this.selectedFloors = [];
      this.assets.floors = this.allFloors.filter((x: any) => x.buildingId == this.selectedBuilding);
      this.assets.floors.forEach((x: any) => {
        this.selectedFloors.push(x.floorId);
      });
    }
  }

  onFloorsSelected(): void {
    console.log('onFloorsSelected');
    this.loadAreaCategories();
  }

  onDatesSelectionError(error: boolean): void {
    this.dateError = error;
  }

  loadSensorAssets(): void {
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0';
    this.addSubscription(this.api
      .get(url)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        })
      )
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let assets = { locations: [], buildings: [], floors: [] };
          this.allAssets = res;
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
          let i = -1
          assets.floors = res.data.map((obj) => {
            i++
            return {
              buildingId: obj.buildingId,
              floorId: obj.floorId,
              floorName: obj.floorName,
              floorLevel: i
            };
          });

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

          if (this.location) {
            assets.buildings = assets.buildings.filter((building) => {
              return building.locationId === this.location;
            });
          }
          if (this.selectedBuilding) {
            assets.floors = assets.floors.filter((floor) => {
              return floor.buildingId === this.selectedBuilding;
            });
          }
          this.assets = assets;

          if (this.assets.floors) {
            this.restoreLocation();
          }
        },
        error: this.errorFn
      }));
  }

  private restoreLocation(): void {
    this.storage.getReportsData().then((data) => {
      if (data) {
        const location = this.assets.locations.find((x: any) => x.locationId == data.location?.locationId)
        if (location) {
          this.selectedLocationObj = location;
          this.location = location.locationId;
          if (this.location) {
            this.onLocationChanged();
            const t1 = setTimeout(() => {
              clearTimeout(t1);
              if (this.isDestroyed) {
                return;
              }
              const building = this.assets.buildings.find((x: any) => x.buildingId == data.building?.buildingId)
              if (building) {
                this.selectedBuildingObj = building;
                this.selectedBuilding = building.buildingId;
                this.onBuildingChanged();
                this.onFloorsSelected();
              }
            }, 100);
          }
        }
      }
    });
  }

  private loadAreaCategories(): void {
    this.loadingSubject.next(true);
    const assets: any = { areaCategories: [] };
    const url: string = `assets/area-categories-v2?floorIds[]=${this.selectedFloors.join(
      '&floorIds[]='
    )}&include_capacity=1&include_area_type=1`;
    this.addSubscription(this.api
      .get(url)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        })
      )
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.unfilteredCategories = res.items;
          assets.areaCategories = res.items.map((obj) => {
            return {
              AreaCategoryId: obj.AreaCategoryId,
              categoryName: obj.categoryName,
              showInList: false,
              areaTypes: obj.areaTypes
            };
          });

          assets.areaCategories = assets.areaCategories.filter(
            (thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.areaCategories.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            }
          );

          this.allAreaTypes = [];
          this.selectedAreaTypes = [];

          assets.areaCategories.unshift({
            AreaCategoryId: '0',
            categoryName: 'All Area Categories',
            showInList: true,
            areaTypes: null
          });
          this.allCategories = assets.areaCategories;
          this.loadAreaTypes(assets);
        },
        error: this.errorFn
      }));
  }

  private loadAreaTypes(assets: any): void {
    const url = `assets/area-types-v2?floorIds[]=${this.selectedFloors.join('&floorIds[]=')}&with_line_counter_sensor=0`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let areaTypes = res.data;
          areaTypes = res.data.map((obj) => {
            return {
              AreaTypeName: obj.AreaTypeName,
              AreaTypeId: obj.AreaTypeId,
              useInCapacity: obj.useInCapacity,
              isDisabled: obj.useInCapacity == '0' ? true : false
            }
          })
          areaTypes = areaTypes.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === areaTypes.findIndex(obj => {
              return JSON.stringify(obj) === _thing;
            });
          })
          this.allAreaTypes = areaTypes;
          this.assets.areaTypes = areaTypes;

          const ids = [];
          this.allAreaTypes.forEach((x: any) => {
            if (x.useInCapacity != '0') {
              ids.push(x.AreaTypeId);
            }
          });

          this.selectedAreaTypes = ids;

          this.allCategories.forEach((areaCat) => {
            areaCat.areaTypes &&
              areaCat.areaTypes.forEach((item) => {
                let useInCapacity = this.allAreaTypes.find(itm => itm.AreaTypeId == item.id)?.useInCapacity
                if (useInCapacity == '1') {
                  areaCat.showInList = true;
                }
              });
          });
          // by default select all area types
          this.allCategories = assets.areaCategories;
          this.selectedCategory = assets.areaCategories[0].AreaCategoryId;
        },
        error: this.errorFn
      }));
  }

  onAreaCategorySelected(): void {
    this.selectedAreaTypes = [];
    this.allAreaTypes = [];
    this.unfilteredCategories.map((item) => {
      if (this.selectedCategory == item.AreaCategoryId) {
        item.areaTypes.forEach((area) => {
          let at = this.assets.areaTypes.find((at) => { return at.AreaTypeId == area.id })
          if (at) this.allAreaTypes.push(at)
          if (at && at.useInCapacity != '0') {
            this.selectedAreaTypes.push(at.AreaTypeId);
          }
          this.allAreaTypeIds.push(area.id)
        });
      } else if (this.selectedCategory == 0) {
        item.areaTypes.forEach((area) => {
          let at = this.assets.areaTypes.find((at) => { return at.AreaTypeId == area.id })
          if (at) this.allAreaTypes.push(at);
          if (at && at.useInCapacity != '0') {
            this.selectedAreaTypes.push(at.AreaTypeId);
          }
          this.allAreaTypeIds.push(area.id);
        });
      }
    });
  }

  private getFloorColor(val: number): string {
    let colors = ['#1890FF', '#13CE66', '#FFD75D', '#FF4949'];
    if (val < 26) {
      return colors[0];
    }
    if (val > 25 && val < 51) {
      return colors[1];
    }
    if (val > 50 && val < 76) {
      return colors[2];
    }
    if (val > 75) {
      return colors[3];
    }
  }

  private loadBuildingStackPlanData(sTime: string, eTime: string): void {
    this.responseLoadingSubject.next(true);
    this.avgOccupancyBoxDataPoints = [];
    this.avgPeopleBoxDataPoints = [];
    const areaTypes: string[] = []
    this.selectedAreaTypes.forEach(at => {
      this.allAreaTypes.forEach(area => {
        if (area.AreaTypeId == at && area.useInCapacity != '0') {
          areaTypes.push(at);
        }
      });
    });
    const url: string = `report-building-stack-plan?startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=${sTime}&endTime=${eTime}&wds=${this.weekdays.toString()}&fls=${this.selectedFloors.toString()}&ats=${areaTypes}`;

    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.responseLoadingSubject.next(false)))
      .subscribe({
        next: (data: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.stackedBarData.categories = [];
          this.stackedBarData.dataSeriesOne = [];
          this.stackedBarData.dataSeriesTwo = [];
          this.stackedBarData.dataSeriesOverlapped = [];
          this.buildingFloors = [];

          // check if need to sort floors first
          data.items.sort((a, b) => {
            return parseInt(this.assets.floors.find(element => element.floorId == a.FloorId).floorLevel)
              - parseInt(this.assets.floors.find(element => element.floorId == b.FloorId).floorLevel);
          });

          data.items.map((item, _i) => {

            let obj = this.selectedFloors.find((floorId: any) => item.FloorId === +floorId);

            let floor = this.allFloors.find((floor: any) => {
              return floor.floorId == item.FloorId;
            });
            if (obj) {
              //If Data Found
              item.avgPeople = parseFloat(item.avgPeople?.toFixed(1));
              if (item.avgPeople && item.totalCapacity) {
                item.avgOccupancy = parseFloat(
                  ((item.avgPeople / item.totalCapacity) * 100).toFixed(1)
                );
              } else {
                item.avgOccupancy = 0;
              }

              item.avgOccupancyBoxData = {
                min: item.avgOccupancyBoxData.min ? parseFloat(item.avgOccupancyBoxData.min.toFixed(1)) : null,
                lowerQuartile: item.avgOccupancyBoxData.lowerQuartile ? parseFloat(
                  item.avgOccupancyBoxData.lowerQuartile.toFixed(1)
                ) : null,
                median: item.avgOccupancyBoxData.median ? parseFloat(item.avgOccupancyBoxData.median.toFixed(1)) : null,
                upperQuartile: item.avgOccupancyBoxData.upperQuartile ? parseFloat(
                  item.avgOccupancyBoxData?.upperQuartile.toFixed(1)
                ) : null,
                max: item.avgOccupancyBoxData.max ? parseFloat(item.avgOccupancyBoxData.max.toFixed(1)) : null,
              };

              let avg_ocpncy_color = this.getFloorColor(item.avgOccupancy);

              this.avgOccupancyBoxDataPoints.push([
                item.avgOccupancyBoxData.min,
                item.avgOccupancyBoxData.lowerQuartile,
                item.avgOccupancyBoxData.median,
                item.avgOccupancyBoxData.upperQuartile,
                item.avgOccupancyBoxData.max,
                avg_ocpncy_color,
                item.FloorId,
                floor?.floorName,
                item.totalCapacity,
                item.avgOccupancy
              ]);

              item.avgPeopleBoxData = {
                min: item.avgPeopleBoxData.min ? parseFloat(item.avgPeopleBoxData.min.toFixed(1)) : null,
                lowerQuartile: item.avgPeopleBoxData.lowerQuartile ? parseFloat(
                  item.avgPeopleBoxData.lowerQuartile.toFixed(1)
                ) : null,
                median: item.avgPeopleBoxData.median ? parseFloat(item.avgPeopleBoxData.median.toFixed(1)) : null,
                upperQuartile: item.avgPeopleBoxData.upperQuartile ? parseFloat(
                  item.avgPeopleBoxData.upperQuartile.toFixed(1)
                ) : null,
                max: item.avgPeopleBoxData.max ? parseFloat(item.avgPeopleBoxData.max.toFixed(1)) : null,
              };

              let avg_people_color = this.getFloorColor(item.avgPeople);
              this.avgPeopleBoxDataPoints.push([
                item.avgPeopleBoxData.min,
                item.avgPeopleBoxData.lowerQuartile,
                item.avgPeopleBoxData.median,
                item.avgPeopleBoxData.upperQuartile,
                item.avgPeopleBoxData.max,
                avg_people_color,
                item.FloorId,
                floor?.floorName,
                item.totalCapacity,
                item.avgPeople
              ]);

              this.stackedBarData.categories.push(item);
              this.stackedBarData.dataSeriesOne.push({
                value: item.avgPeople,
                item: item,
                floor: floor,
                itemStyle: {
                  color: '#2983CF',
                  borderColor: '#2983CF'
                },
              });

              this.stackedBarData.dataSeriesTwo.push({
                value: item.totalCapacity,
                item: item,
                floor: floor,
                itemStyle: {
                  color: '#999',
                  borderColor: '#999'
                },
              });

              this.buildingFloors.push([
                item.avgOccupancyBoxData.min,
                item.avgOccupancyBoxData.lowerQuartile,
                item.avgOccupancyBoxData.median,
                item.avgOccupancyBoxData.upperQuartile,
                item.avgOccupancyBoxData.max,
                avg_ocpncy_color,
                item.FloorId,
                floor?.floorName,
                item.totalCapacity,
                item.avgOccupancy,
              ]);
            }
          });
          if (data.items.length < 1) {
            this.selectedFloors.forEach((floorId) => {
              let floor = this.assets.floors.find(element => element.floorId == floorId);
              this.stackedBarData.categories.push(floor.floorId);
              this.stackedBarData.dataSeriesOne.push({
                value: 0,
                item: { totalCapacity: 'NA' },
                floor: floor,
                label: { show: false },
                itemStyle: {
                  color: '#2983CF',
                  borderColor: '#2983CF'
                },
              });
              this.stackedBarData.dataSeriesTwo.push({
                value: 0,
                item: { totalCapacity: 'NA' },
                floor: floor,
                label: { show: false },
                itemStyle: {
                  color: '#2983CF',
                  borderColor: '#2983CF'
                },
              });
              this.buildingFloors.push([0, 0, 0, 0, 0, 0, '#999', floor.floorId, floor.floorName, 'NA', 'NA']);
              this.avgOccupancyBoxDataPoints.push([0, 0, 0, 0, 0, 0, '#999', floor.floorId, floor.floorName, 'NA', 'NA']);
              this.avgPeopleBoxDataPoints.push([0, 0, 0, 0, 0, 0, '#999', floor.floorId, floor.floorName, 'NA', 'NA']);
            })
          }
          this.bldngStackData.next(this.stackedBarData);
          this.buildingFloors.reverse();
          //Floor loop end

          this.setStackedBarOption();
          this.setAvgOccupancyBoxPlotOption(this.avgOccupancyBoxDataPoints);
          this.setAvgPeopleBoxPlotOption(this.avgPeopleBoxDataPoints);
        },
        error: this.errorFn
      }));
  }

  private setStackedBarOption(): void {
    let option = {
      responsive: true,
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line'
        },
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff'
        },
        formatter: (series) => {
          return (
            '<strong>Avg. People:</strong> ' +
            series[0].data.item.avgPeople +
            ' <br/>' +
            '<strong>Avg. Occupancy:</strong> ' +
            series[0].data.item.avgOccupancy +
            '%' +
            ' <br/>'
          );
        },
        padding: [5, 10]
      },
      legend: {
        orient: 'vertical',
        right: 0,
        show: true,
        selectedMode: false,
        data: ['Avg. People', 'Capacity']
      },
      color: this.stackedBarData.color,
      grid: {
        top: 10,
        left: 10,
        right: 110,
        bottom: 10,
        containLabel: true
      },
      xAxis: {
        type: 'value',
        nameLocation: 'middle',
        nameTextStyle: {
          padding: [10, 0, 0, 0]
        },
        axisLabel: {
          color: '#0e86c2'  // #74bfe4
        },
      },
      yAxis: [
        {
          type: 'category',
          data: this.stackedBarData.categories,
          axisLabel: {
            show: true,
            interval: 0,
            formatter: (_floorId, index) => {
              return (
                'Floor: ' +
                this.stackedBarData.dataSeriesOne[index]?.floor?.floorName +
                '\nCapacity: ' +
                this.stackedBarData.dataSeriesOne[index]?.item?.totalCapacity
              );
            },
            color: '#0e86c2' // #74bfe4
          },
          axisTick: {
            show: true,
            lineStyle: {
              color: '#0e86c2',
            }
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: '#0e86c2',
            }
          },
          splitLine: {
            show: false
          }
        }
      ],
      series: [
        {
          type: 'bar',
          name: this.stackedBarData.legendData[0],
          stack: 'total',
          barWidth: '40%',
          barGap: '5%',
          label: {
            show: true,
            position: 'right',
            color: 'black',
          },
          data: this.stackedBarData.dataSeriesOne
        },
        {
          type: 'bar',
          name: this.stackedBarData.legendData[1],
          stack: 'total1',
          barWidth: '40%',
          label: {
            show: true,
            position: 'right',
            color: 'black'
          },
          data: this.stackedBarData.dataSeriesTwo
        }
      ]
    };

    this.stackedBarOptions.next(option);
  }

  private setAvgOccupancyBoxPlotOption(chartData: any): void {
    let dataArray = [];
    let axisData = [];
    this.avgOccupancyBoxDataPoints.forEach((element) => {
      let itemData = element;
      dataArray.push({
        value: itemData,
        emphasis: {
          itemStyle: {
            borderWidth: 3,
            shadowBlur: 6,
            borderColor: '#2983CF'
          }
        },
        itemStyle: {
          borderWidth: 3,
          borderColor: '#2983CF'
        }
      });
      axisData.push(element[7]);
    });

    let option = {
      title: {
        show: dataArray.length === 0,
        textStyle: {
          color: '#0165c3',
          fontSize: 20
        },
        text: 'No data',
        left: 'center',
        top: 'center'
      },
      xAxis: {
        name: 'Avg.Occupancy %',
        nameLocation: 'middle',
        type: 'value',
        color: '#0e86c2', //'#2983CF',
        nameGap: 30,
        splitArea: {
          show: false
        },
        nameTextStyle: {
          color: '#0e86c2' //'#2983CF',
        },
        axisLabel: {
          color: '#0e86c2', //'#2983CF',
          interval: 0,
          formatter: (value, _index) => {
            return value + '%';
          }
        }
      },
      yAxis: {
        type: 'category',
        color: '#0e86c2', //#2983CF
        data: axisData,
        boundaryGap: true,
        splitArea: {
          show: false
        },
        axisLabel: {
          show: true,
          color: '#0e86c2', //#2983CF
          interval: 0,
          formatter: (_value, index) => {
            return (
              'Floor: ' +
              chartData[index][7] +
              '\n\nCapacity: ' +
              chartData[index][8]
            );
          }
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#0e86c2' //#2983CF
          },
        },
        splitLine: {
          show: false
        },
      },
      grid: {
        left: 10,
        right: 15,
        bottom: 25,
        top: 0,
        containLabel: true
      },
      tooltip: {
        trigger: 'item',
        padding: [5, 10],
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff'
        },
        formatter: (param) => {
          return [
            'Min: ' + param.data.value[1] + '%',
            'Q1: ' + param.data.value[2] + '%',
            'Median: ' + param.data.value[3] + '%',
            'Q3: ' + param.data.value[4] + '%',
            'Max: ' + param.data.value[5] + '%'
          ].join('<br/>');
        },
      },
      series: [
        {
          name: 'boxplot',
          type: 'boxplot',
          data: dataArray
        }
      ]
    };

    this.avgOccupancyOption.next(option);
  }

  private setAvgPeopleBoxPlotOption(chartData: any): void {
    let dataArray = [];
    let axisData = [];
    this.avgPeopleBoxDataPoints.forEach((element) => {
      let itemData = element;
      dataArray.push({
        value: itemData,
        emphasis: {
          itemStyle: {
            borderWidth: 3,
            shadowBlur: 6,
            borderColor: '#2983CF'
          }
        },
        itemStyle: {
          borderWidth: 3,
          borderColor: '#2983CF'
        },
      });
      axisData.push(element[7]);
    });

    let option = {
      xAxis: {
        name: 'Avg.People ',
        nameLocation: 'middle',
        type: 'value',
        color: '#0e86c2', //'#2983CF',
        nameGap: 30,
        splitArea: {
          show: false
        },
        nameTextStyle: {
          color: '#0e86c2' //'#2983CF',
        },
        axisLabel: {
          color: '#0e86c2', //'#2983CF',
          interval: 0,
          formatter: (value, _index) => {
            return value;
          }
        }
      },
      yAxis: {
        type: 'category',
        color: '#0e86c2', //#2983CF
        data: axisData,
        boundaryGap: true,
        splitArea: {
          show: false
        },
        axisLabel: {
          show: true,
          color: '#0e86c2', //'#2983CF',
          interval: 0,
          formatter: (_value, index) => {
            return (
              'Floor: ' +
              chartData[index][7] +
              '\n\nCapacity: ' +
              chartData[index][8]
            );
          }
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#0e86c2' //'#2983CF',
          },
        },
        splitLine: {
          show: false
        },
      },
      grid: {
        left: 10,
        right: 15,
        bottom: 25,
        top: 0,
        containLabel: true
      },
      tooltip: {
        trigger: 'item',
        padding: [5, 10],
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff'
        },
        formatter: (param) => {
          return [
            'Min: ' + param.data.value[1],
            'Q1: ' + param.data.value[2],
            'Median: ' + param.data.value[3],
            'Q3: ' + param.data.value[4],
            'Max: ' + param.data.value[5]
          ].join('<br/>');
        },
      },
      series: [
        {
          name: 'boxplot',
          type: 'boxplot',
          data: dataArray
        }
      ]
    };

    this.avgPeopleOption.next(option);
  }

  onSearchButtonClick(): void {
    let sTime = this.moment(this.startTime, 'hh:mm A').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm A').format('hh:mm A');
    this.loadBuildingStackPlanData(sTime, eTime);

    this.selectedLocationObj = {
      locationId: this.location, locationName: this.locationName
    }
    this.selectedBuildingObj = {
      locationId: this.location, buildingId: this.selectedBuilding, buildingName: this.buildingName
    }
    this.storage.saveReportsWeekdays(this.weekdays)

    this.storage.saveReportsData({
      location: this.selectedLocationObj,
      building: this.selectedBuildingObj,
    });
  }

  get avgOccupancyOption$(): Observable<any> {
    return this.avgOccupancyOption.asObservable();
  }

  get avgPeopleOption$(): Observable<any> {
    return this.avgPeopleOption.asObservable();
  }

  get bldngStackData$(): Observable<any> {
    return this.bldngStackData.asObservable();
  }

  get stackedBarOptions$(): Observable<{}> {
    return this.stackedBarOptions.asObservable();
  }

}
