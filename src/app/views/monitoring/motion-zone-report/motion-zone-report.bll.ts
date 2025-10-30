import { ComponentFactoryResolver, Injectable, Injector, ViewContainerRef } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { MotionZoneMapComponent } from '../../components/motion-zone-map/motion-zone-map.component';
import { BaseReportBll } from '../../reports/base.report.bll';

@Injectable()
export class MotionZoneReportBll extends BaseReportBll {

  allAssets;
  assets;
  allLocations = [];
  allBuildings = [];
  allFloors = [];
  isSelected = false; //bool to clear all boxes after 1st render

  selectAllAreaTypesBool: boolean = false;
  allAreaTypesIdArr = [];
  selectedLocation: string;
  selectedBuilding: string;

  location;
  locationName;
  buildingName;
  floorName;
  selectedFloor = 0;

  allCategories;
  allAreaTypes;

  selectedCategory;
  selectedAreaTypes = [];
  allAreaTypeIds = []

  unfilteredCategories;



  interval = 'day';

  selectedLocationObj;
  selectedBuildingObj;

  sensorTypeNames = ['All Sensor Types'];
  areas = [];
  areaList = [];
  filteredAreas = [];

  areaPaging = {
    currentPage: 0,
    perPage: 10,
    totalCount: 0,
    sort: { prop: 'building', order: 'ascending' }
  };

  areaCount = { all: 0, noMotionZone: 0, noSensor: 0, noSensorMotionZone: 0, bothSensorMotionZone: 0 };

  filterOptions = { filterBy: 'All', sensorId: '', areaId: '', areaName: '', sensorType: 'All Sensor Types' };

  mapData: any

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isResponseLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);


  constructor(
    injector: Injector,
    private componentFactoryResolver: ComponentFactoryResolver
  ) {
    super(injector);
  }

  //#region : functions

  async getSensorAssets() {
    this.isLoading.next(true);
    return new Promise(async (resolve, reject) => {
      let url: string = `assets/get-assets-with-sensors?include_all_locations=2`;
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
                this.toast.presentToast(error.error?.message);
                this.isLoading.next(false);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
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
      this.selectedFloor = 0;
      this.selectedAreaTypes = [];
      this.selectedCategory = '';
    }
    this.isLoading.next(false);
  }

  onBuildingChanged() {
    this.isLoading.next(true);

    this.isSelected = true;
    if (this.allFloors) {
      this.selectedFloor = 0;
      this.assets.floors = this.allFloors.filter((floor) => {
        return floor.buildingId === this.selectedBuilding;
      });

    }
    this.isLoading.next(false);
  }

  async onFloorsSelected() {

  }

  filterSensor(resetPaging = true) {

    this.filteredAreas = [];

    let areas = [...this.areas];

    if (this.filterOptions.filterBy.startsWith('Sensor but No Motion Zone')) {
      areas = areas.filter(item => item.sensors.length > 0 && item.motionZones.length == 0);
    } else if (this.filterOptions.filterBy.startsWith('No Motion Zone')) {
      areas = areas.filter(item => item.motionZones.length == 0);
    } else if (this.filterOptions.filterBy.startsWith('No Sensor')) {
      areas = areas.filter(item => item.sensors.length == 0);
    } else if (this.filterOptions.filterBy.startsWith('BOTH Sensor and Motion Zone')) {
      areas = areas.filter(item => item.both.length > 0);
    }

    if (!this.filterOptions.sensorType) {
      this.sensorTypeNames = ['All Sensor Types'];
    }

    this.areaList = []
    areas.forEach((function (area: any) {
      if (!this.filterOptions.areaId || area.id == this.filterOptions.areaId) {
        if (!this.filterOptions.sensorId || area.sensors.find(item => item.SensorId == this.filterOptions.sensorId)) {

          if (this.filterOptions.sensorType == 'All Sensor Types' || area.sensors.find(item => item.sensorTypeName == this.filterOptions.sensorType)) {

            this.filteredAreas.push(area);

            area.sensors.forEach((function (sensor) {
              if (!this.sensorTypeNames.find(item => item == sensor.sensorTypeName)) {
                this.sensorTypeNames.push(sensor.sensorTypeName);
              }
            }).bind(this));

            if (!this.areaList.find(item => item.id == area.id)) {
              this.areaList.push(area);
            }

          }

        }
      }
    }).bind(this));


    if (resetPaging) {
      this.areaPaging.currentPage = 0;
      this.areaPaging.totalCount = this.filteredAreas.length;
    }

  }

  async onLoadSensorConfig(areaId, sensorId, config) {
    this.isLoading.next(true);
    const area = this.areas?.find(i => i.id == areaId);
    const sensor = area?.sensors?.find(i => i.SensorId == sensorId);
    if (sensor) {
      sensor.config = config;
    }
    this.isLoading.next(false);
  }

  async onSearchButtonClick() {

    this.isResponseLoading.next(true);

    this.assets.buildings?.forEach((building) => {
      if (building.buildingId === this.selectedBuilding) {
        this.buildingName = building.buildingName;
      }
    });

    this.assets.floors?.forEach((floor) => {
      if (floor.floorId === this.selectedFloor) {
        this.floorName = floor.floorName;
      }
    });

    this.sensorTypeNames = ['All Sensor Types'];
    this.filterOptions = { filterBy: 'All', sensorId: '', areaId: '', areaName: '', sensorType: 'All Sensor Types' };
    this.mapData = await this.getAllMapData(this.selectedFloor);
    this.mapData.areas.sort((a, b) => { return a.areaName > b.areaName ? 1 : -1 });
    this.areaCount = { all: 0, noMotionZone: 0, noSensor: 0, noSensorMotionZone: 0, bothSensorMotionZone: 0 };

    this.selectedLocationObj = {
      locationId: this.location, locationName: this.locationName
    }
    this.selectedBuildingObj = {
      locationId: this.location, buildingId: this.selectedBuilding, buildingName: this.buildingName
    }

    this.storage.saveReportsData({
      location: this.selectedLocationObj,
      building: this.selectedBuildingObj,
    });

    this.getAreas({ floorId: this.selectedFloor, withSensor: 0, withSensorList: 1 }).then((items => {
      this.areas = [...items];
      this.areas.forEach((function (area) {
        area.sensors = this.getSensors(area.sensorZones);
        area.motionZones = this.getMotionZones(area.sensorZones);
        area.both = this.getBothSensorAndMotionZones(area.sensorZones);
        this.areaCount.all++;
        if (area.sensors.length == 0) {
          this.areaCount.noSensor++;
        }
        if (area.sensors.length > 0 && area.motionZones.length == 0) {
          this.areaCount.noMotionZone++;
        }
        if (area.sensors.length == 0 && area.motionZones.length == 0) {
          this.areaCount.noSensorMotionZone++;
        }

        if (area.both.length > 0) {
          this.areaCount.bothSensorMotionZone++;
        }
      }).bind(this));

      this.filteredAreas = [...this.areas];

      this.areaPaging.currentPage = 0;
      this.areaPaging.totalCount = this.filteredAreas.length;
      this.isLoading.next(false);
      this.isResponseLoading.next(false);

      this.filterSensor(true);

    }).bind(this));

  }

  handlePageEvent(e: PageEvent) {
    this.isLoading.next(true);
    this.areaPaging.totalCount = e.length;
    this.areaPaging.perPage = e.pageSize;
    this.areaPaging.currentPage = e.pageIndex;
    this.isLoading.next(false);
  }

  async getAllMapData(floorId) {
    return new Promise((resolve, reject) => {
      this.api
        .get('map/get-all-map-data?floorId=' + floorId)
        .subscribe({
          next: (response: any) => {
            resolve(response);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                reject(error);
              default:
                reject(error);
            }
          }
        });
    });
  };

  async getAreas({ floorId, withSensor = 0, withLineCounterSensor = 0, onlyXovisSensor = 0, withAmenities = 0, withSensorList = 0 }) {
    return new Promise((resolve, reject) => {
      let url = 'assets/get-areas?floorId=' + floorId + '&with_sensor=' + withSensor + '&with_line_counter_sensor=' + withLineCounterSensor + '&only_xovis_sensor=' + onlyXovisSensor + '&with_amenities=' + withAmenities + '&with_sensor_list=' + withSensorList;
      this.addSubscription(this.api
        .get(url)
        .pipe(take(1))
        .subscribe({
          next: (response: any) => {
            resolve(response.items);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message);
                this.isLoading.next(false);
                reject(error);
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                this.isLoading.next(false);
                reject(error);
            }
          }
        }));
    });

  }

  getAreaData() {
    this.filteredAreas.sort((a, b) => { return a.name > b.name ? 1 : -1; });
    let areas = this.filteredAreas.slice(this.areaPaging.currentPage * this.areaPaging.perPage, (this.areaPaging.currentPage + 1) * this.areaPaging.perPage);
    return areas;
  }

  getSensors(sensorZones) {
    let sensors = [];
    sensorZones.forEach(item => {
      if (!sensors.find(sensor => sensor.SensorId == item.SensorId)) {
        sensors.push(item);
      }
    });
    return sensors;
  }

  getMotionZones(sensorZones) {
    let motionZones = [];
    sensorZones.forEach(item => {
      if (item.MotionZoneId && !motionZones.find(mz => mz.MotionZoneId == item.MotionZoneId)) {
        motionZones.push(item);
      }
    });
    return motionZones;
  }

  getBothSensorAndMotionZones(sensorZones) {
    let both = [];
    sensorZones.forEach(item => {
      if (item.MotionZoneId && !both.find(mz => mz.MotionZoneId == item.MotionZoneId) && item.AreaId == item.sensorAreaId && item.MotionZoneId == item.areaMotionZoneId) {
        both.push(item);
      }
    });
    return both;
  }

  getMode(areaId, sensorId) {
    const area = this.areas?.find(i => i.id == areaId);
    const sensor = area?.sensors?.find(i => i.SensorId == sensorId);
    if (sensor?.config && sensor.config.vuaiSensor) {
      return sensor.config.vuaiSensor.mode;
    } else if (sensor?.config && sensor.config.sensorConfig) {
      return sensor.config.sensorConfig.mode;
    }
    return '';
  }

  getInterval(areaId, sensorId) {
    const area = this.areas?.find(i => i.id == areaId);
    const sensor = area?.sensors?.find(i => i.SensorId == sensorId);
    if (sensor?.config && sensor.config.vuaiSensor) {
      return sensor.config.vuaiSensor.activities_interval;
    } else if (sensor?.config && sensor.config.sensorConfig) {
      if (sensor.config.sensorConfig.frequency > 0) {
        return parseFloat((sensor.config.sensorConfig.frequency / 60).toFixed(2));
      } else {
        return 0;
      }
    }
    return '';
  }

  getMotionZoneNames(area) {
    if (this.filterOptions.filterBy.startsWith('BOTH Sensor and Motion Zone')) {
      return area.both.map(i => i.motionZoneName).join("<br>");
    }
    return area.motionZones.map(i => i.motionZoneName).join("<br>");
  }

  getMotionZoneMapComponent(areaId: string, sensorId: string): Promise<MotionZoneMapComponent> {
    const area = this.areas.find(a => a.id === areaId);
    if (!area) return Promise.reject('Area not found');

    const sensor = area.sensors.find(s => s.SensorId === sensorId);
    if (!sensor) return Promise.reject('Sensor not found');

    // If motionZoneMapComponent doesn't exist, create and render it
    if (!sensor.motionZoneMapComponent) {
      return this.renderMotionZoneMapComponent(areaId, sensorId);
    }

    // If component exists but map is not initialized, wait for it
    if (!sensor.motionZoneMapComponent.map) {
      return new Promise((resolve, reject) => {
        const checkMapInterval = setInterval(() => {
          if (sensor.motionZoneMapComponent.map) {
            clearInterval(checkMapInterval);
            resolve(sensor.motionZoneMapComponent);
          }
        }, 100);

        // Set a timeout to prevent infinite waiting
        const to = setTimeout(() => {
          clearTimeout(to);
          if (this.isDestroyed) {
            return;
          }
          clearInterval(checkMapInterval);
          reject('Map initialization timeout');
        }, 10000); // 10 second timeout
      });
    }

    return Promise.resolve(sensor.motionZoneMapComponent);
  }

  renderMotionZoneMapComponent(areaId: string, sensorId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const viewContainerRef = this.injector.get(ViewContainerRef);
      const motionZoneMapComponent = viewContainerRef.createComponent(MotionZoneMapComponent);

      motionZoneMapComponent.instance.areaId = areaId;
      motionZoneMapComponent.instance.sensorId = sensorId;
      motionZoneMapComponent.instance.areas = this.areas;
      motionZoneMapComponent.instance.viewOnly = true;
      motionZoneMapComponent.instance.MOTIONZONE_MAP_DEBUG_ENABLED = false;
      motionZoneMapComponent.instance.imageCapturedAt = '';

      // Create a subscription to wait for the map to be initialized
      const checkMapInterval = setInterval(() => {
        if (motionZoneMapComponent.instance.map) {
          clearInterval(checkMapInterval);
          resolve(motionZoneMapComponent.instance);
        }
      }, 100);

      // Set a timeout to prevent infinite waiting
      const to = setTimeout(() => {
        clearTimeout(to);
        if (this.isDestroyed) {
          return;
        }
        clearInterval(checkMapInterval);
        reject('Map initialization timeout');
      }, 10000); // 10 second timeout

      motionZoneMapComponent.instance.ngAfterViewInit();
    });
  }

  onUpdateMotionZone($params) {

    this.isLoading.next(true);
    this.isResponseLoading.next(true);

    this.areaCount = { all: 0, noMotionZone: 0, noSensor: 0, noSensorMotionZone: 0, bothSensorMotionZone: 0 };

    this.getAreas({ floorId: this.selectedFloor, withSensor: 0, withSensorList: 1 }).then((items => {

      items.forEach((function (area) {
        area.sensors = this.getSensors(area.sensorZones);
        area.motionZones = this.getMotionZones(area.sensorZones);
        area.both = this.getBothSensorAndMotionZones(area.sensorZones);
        if (area.id == $params.areaId) {
          let filteredArea = this.filteredAreas.find(i => i.id == $params.areaId);
          //alert(JSON.stringify(filteredArea))
          filteredArea.sensors = area.sensors;
          filteredArea.motionZones = area.motionZones;
        }
        this.areaCount.all++;
        if (area.sensors.length == 0) {
          this.areaCount.noSensor++;
        }
        if (area.sensors.length > 0 && area.motionZones.length == 0) {
          this.areaCount.noMotionZone++;
        }
        if (area.sensors.length == 0 && area.motionZones.length == 0) {
          this.areaCount.noSensorMotionZone++;
        }
        if (area.both > 0) {
          this.areaCount.bothSensorMotionZone++;
        }
      }).bind(this));


      this.isLoading.next(false);
      this.isResponseLoading.next(false);

      //this.filterSensor(false);

    }).bind(this));
  }

  onDestroy() {
    this.allAssets = null;
    this.assets = null;
    this.allLocations = [];
    this.allBuildings = [];
    this.allFloors = [];
    this.isSelected = false; //bool to clear all boxes after 1st render
    this.selectAllAreaTypesBool = false;
    this.allAreaTypesIdArr = [];
    this.selectedLocation = null;
    this.selectedBuilding = null;
    this.location = null;
    this.locationName = null;
    this.buildingName = null;
    this.selectedFloor = 0;
    this.allCategories = null;
    this.allAreaTypes = null;
    this.selectedCategory = null;
    this.selectedAreaTypes = null;
    this.unfilteredCategories = null;

    this.selectedLocationObj = null;
    this.selectedBuildingObj = null;
  }

  //#endregion : functions

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isResponseLoading$(): Observable<boolean> {
    return this.isResponseLoading.asObservable();
  }

  //#endregion Observable Getters
}
