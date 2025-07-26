import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, Subject, take } from 'rxjs';
import { BaseReportBll } from '../base.report.bll';

@Injectable()
export class BuildingStackPlanBll extends BaseReportBll {

  allAssets;
  assets;
  allLocations = [];
  allBuildings = [];
  allFloors = [];
  isSelected = false; //bool to clear all boxes after 1st render

  selectAllAreaTypesBool: boolean = false;
  selectedLocation: string;
  selectedBuilding: string;

  location;
  locationName;
  buildingName;
  selectedFloors = [];

  allCategories;
  allAreaTypes;

  selectedCategory;
  selectedAreaTypes: string[] = [];
  allAreaTypeIds = [];

  unfilteredCategories;
  interval = 'day';

  selectedLocationObj;
  selectedBuildingObj;

  //stacked bar data
  stackedData;
  buildingFloors;
  stackedBarData = {
    categories: [],
    dataSeriesOne: [],
    dataSeriesTwo: [],
    dataSeriesOverlapped: [],
    legendData: ['Avg. People', 'Capacity'],
    color: ['#2983CF', '#999'],
    grid: { top: 20, left: 10, right: 120, bottom: 10, containLabel: true },
  };

  avgOccupancyBoxDataPoints = [];
  avgPeopleBoxDataPoints = [];

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isResponseLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private avgOccupancyOption = new Subject<any>();
  private avgPeopleOption = new Subject<any>();
  private bldngStackData = new Subject<any>();
  private stackedBarOptions = new Subject<any>();

  constructor(injector: Injector) {
    super(injector);
  }

  //#region : functions

  async getSensorAssets() {
    this.isLoading.next(true);
    return new Promise(async (resolve, reject) => {
      let url: string = `assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0`;
      this.addSubscription(this.api
        .get(url)
        .pipe(take(1))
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

            if (this.assets.floors)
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
                reject(error)
                this.isLoading.next(false);
                break;
            }
          }
        }));
      this.isLoading.next(false);
    })
  }

  onLocationChanged() {
    this.isLoading.next(true);
    if (this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter((val) => {
        return val.locationId === this.location;
      });

    }

    this.locationName = this.assets.locations.find(
      (val) => val.locationId === this.location
    ).locationName;
    if (this.isSelected === true) {
      this.selectedBuilding = '';
      this.selectedFloors = [];
      this.selectedAreaTypes = [];
      this.selectedCategory = '';
    }
    this.isLoading.next(false);
  }

  onBuildingChanged() {
    this.isLoading.next(true);

    this.assets.buildings?.forEach((building) => {
      if (building.buildingId === this.selectedBuilding) {
        this.buildingName = building.buildingName;
      }
    });
    this.isSelected = true;
    if (this.allFloors) {
      this.selectedFloors = [];
      this.assets.floors = this.allFloors.filter((floor) => {
        return floor.buildingId === this.selectedBuilding;
      });

      this.assets.floors.forEach((floor) => {
        this.selectedFloors.push(floor.floorId);
      });
    }
    this.isLoading.next(false);
  }

  async onFloorsSelected() {
    this.isLoading.next(true);
    let assets = {
      areaCategories: [

      ],
    };

    let url: string = `assets/area-categories-v2?floorIds[]=${this.selectedFloors.join(
      '&floorIds[]='
    )}&include_capacity=1&include_area_type=1`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1))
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

          url = `assets/area-types-v2?floorIds[]=${this.selectedFloors.join('&floorIds[]=')}&with_line_counter_sensor=0`;
          this.addSubscription(this.api.get(url)
            .pipe(take(1))
            .subscribe({
              next: (res: any) => {
                if (this.isDestroyed) {
                  return;
                }
                let areaTypes = res.data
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

                this.isLoading.next(false);
              },
              error: (error) => {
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
            }));
        },
        error: (error) => {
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

  getFloorColor(val) {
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

  async getBuildingStackPlanData(sTime, eTime) {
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
      .pipe(take(1))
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

          data.items.map((item, i) => {

            let obj = this.selectedFloors.find((floorId) => item.FloorId === +floorId);

            let floor = this.allFloors.find((floor) => {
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
                item.avgOccupancy,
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
                item.avgPeople,
              ]);

              this.stackedBarData.categories.push(item);
              this.stackedBarData.dataSeriesOne.push({
                value: item.avgPeople,
                item: item,
                floor: floor,
                itemStyle: {
                  color: '#2983CF',
                  borderColor: '#2983CF',
                },
              });

              this.stackedBarData.dataSeriesTwo.push({
                value: item.totalCapacity,
                item: item,
                floor: floor,
                itemStyle: {
                  color: '#999',
                  borderColor: '#999',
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
                  borderColor: '#2983CF',
                },
              });
              this.stackedBarData.dataSeriesTwo.push({
                value: 0,
                item: { totalCapacity: 'NA' },
                floor: floor,
                label: { show: false },
                itemStyle: {
                  color: '#2983CF',
                  borderColor: '#2983CF',
                },
              });
              this.buildingFloors.push([0, 0, 0, 0, 0, 0, '#999', floor.floorId, floor.floorName, 'NA', 'NA']);
              this.avgOccupancyBoxDataPoints.push([0, 0, 0, 0, 0, 0, '#999', floor.floorId, floor.floorName, 'NA', 'NA']);
              this.avgPeopleBoxDataPoints.push([0, 0, 0, 0, 0, 0, '#999', floor.floorId, floor.floorName, 'NA', 'NA']);
            })
          }
          this.bldngStackData.next(this.stackedBarData);
          this.buildingFloors.reverse()
          //Floor loop end

          this.setStackedBarOption();
          this.setAvgOccupancyBoxPlotOption(this.avgOccupancyBoxDataPoints);
          this.setAvgPeopleBoxPlotOption(this.avgPeopleBoxDataPoints);

          this.isLoading.next(false);
          this.isResponseLoading.next(false);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false);

              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false);
              break;
          }
        }
      }));
  }

  setStackedBarOption() {
    let option = {
      responsive: true,
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line',
        },
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff',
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
        padding: [5, 10],
      },
      legend: {
        orient: 'vertical',
        right: 0,
        show: true,
        selectedMode: false,
        data: ['Avg. People', 'Capacity'],
      },
      color: this.stackedBarData.color,
      grid: {
        top: 10,
        left: 10,
        right: 110,
        bottom: 10,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        nameLocation: 'middle',
        nameTextStyle: {
          padding: [10, 0, 0, 0],
        },
        axisLabel: {
          // #74bfe4
          color: '#0e86c2',
        },
      },
      yAxis: [
        {
          type: 'category',
          data: this.stackedBarData.categories,
          axisLabel: {
            show: true,
            interval: 0,
            formatter: (floorId, index) => {
              return (
                'Floor: ' +
                this.stackedBarData.dataSeriesOne[index]?.floor?.floorName +
                '\nCapacity: ' +
                this.stackedBarData.dataSeriesOne[index]?.item?.totalCapacity
              );
            },
            // #74bfe4
            color: '#0e86c2',
          },
          axisTick: {
            show: true,
            lineStyle: {
              color: '#0e86c2',
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: '#0e86c2',
            },
          },
          splitLine: {
            show: false,
          },
        },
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
          data: this.stackedBarData.dataSeriesOne,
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
        },
      ],
    };

    this.stackedBarOptions.next(option);
  }

  setAvgOccupancyBoxPlotOption(chartData) {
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
            borderColor: '#2983CF',
          },
        },
        itemStyle: {
          borderWidth: 3,
          borderColor: '#2983CF',
        },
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
        text: "No data",
        left: "center",
        top: "center"
      },
      xAxis: {
        name: 'Avg.Occupancy %',
        nameLocation: 'middle',
        type: 'value',
        color: '#0e86c2', //'#2983CF',
        nameGap: 30,
        splitArea: {
          show: false,
        },
        nameTextStyle: {
          color: '#0e86c2', //'#2983CF',
        },
        axisLabel: {
          color: '#0e86c2', //'#2983CF',
          interval: 0,
          formatter: (value, index) => {
            return value + '%';
          },
        },
      },
      yAxis: {
        type: 'category',
        color: '#0e86c2', //#2983CF
        data: axisData,
        boundaryGap: true,
        splitArea: {
          show: false,
        },
        axisLabel: {
          show: true,
          color: '#0e86c2', //#2983CF
          interval: 0,
          formatter: (value, index) => {
            return (
              'Floor: ' +
              chartData[index][7] +
              '\n\nCapacity: ' +
              chartData[index][8]
            );
          },
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#0e86c2', //#2983CF
          },
        },
        splitLine: {
          show: false,
        },
      },
      grid: {
        left: 10,
        right: 15,
        bottom: 25,
        top: 0,
        containLabel: true,
      },
      tooltip: {
        trigger: 'item',
        padding: [5, 10],
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff',
        },
        formatter: (param) => {
          return [
            'Min: ' + param.data.value[1] + '%',
            'Q1: ' + param.data.value[2] + '%',
            'Median: ' + param.data.value[3] + '%',
            'Q3: ' + param.data.value[4] + '%',
            'Max: ' + param.data.value[5] + '%',
          ].join('<br/>');
        },
      },
      series: [
        {
          name: 'boxplot',
          type: 'boxplot',
          data: dataArray,
        },
      ],
    };

    this.avgOccupancyOption.next(option);
  }

  setAvgPeopleBoxPlotOption(chartData) {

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
            borderColor: '#2983CF',
          },
        },
        itemStyle: {
          borderWidth: 3,
          borderColor: '#2983CF',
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
          show: false,
        },
        nameTextStyle: {
          color: '#0e86c2', //'#2983CF',
        },
        axisLabel: {
          color: '#0e86c2', //'#2983CF',
          interval: 0,
          formatter: (value, index) => {
            return value;
          },
        },
      },
      yAxis: {
        type: 'category',
        color: '#0e86c2', //#2983CF
        data: axisData,
        boundaryGap: true,
        splitArea: {
          show: false,
        },
        axisLabel: {
          show: true,
          color: '#0e86c2',  //'#2983CF',
          interval: 0,
          formatter: (value, index) => {
            return (
              'Floor: ' +
              chartData[index][7] +
              '\n\nCapacity: ' +
              chartData[index][8]
            );
          },
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#0e86c2',   //'#2983CF',
          },
        },
        splitLine: {
          show: false,
        },
      },
      grid: {
        left: 10,
        right: 15,
        bottom: 25,
        top: 0,
        containLabel: true,
      },
      tooltip: {
        trigger: 'item',
        padding: [5, 10],
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff',
        },
        formatter: (param) => {
          return [
            'Min: ' + param.data.value[1],
            'Q1: ' + param.data.value[2],
            'Median: ' + param.data.value[3],
            'Q3: ' + param.data.value[4],
            'Max: ' + param.data.value[5],
          ].join('<br/>');
        },
      },
      series: [
        {
          name: 'boxplot',
          type: 'boxplot',
          data: dataArray,
        },
      ],
    };

    this.avgPeopleOption.next(option);
  }

  async onSearchButtonClick() {
    this.isResponseLoading.next(true);
    let sTime = this.moment(this.startTime, 'hh:mm A').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm A').format('hh:mm A');
    this.getBuildingStackPlanData(sTime, eTime);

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
  //#endregion : functions

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isResponseLoading$(): Observable<boolean> {
    return this.isResponseLoading.asObservable();
  }

  public get avgOccupancyOption$(): Observable<any> {
    return this.avgOccupancyOption.asObservable();
  }

  public get avgPeopleOption$(): Observable<any> {
    return this.avgPeopleOption.asObservable();
  }

  public get bldngStackData$(): Observable<any> {
    return this.bldngStackData.asObservable();
  }

  public get stackedBarOptions$(): Observable<{}> {
    return this.stackedBarOptions.asObservable();
  }
  //#endregion Observable Getters
}
