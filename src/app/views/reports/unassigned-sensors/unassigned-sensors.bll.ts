import { Injectable, Injector } from '@angular/core';
import { BaseReportBll } from '../../reports/base.report.bll';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { PageEvent } from '@angular/material/paginator';


@Injectable()
export class UnassignedSensorBll extends BaseReportBll {
    
    assets;
    allLocations = [];
    allBuildings = [];
    allFloors = [];
  
    selectedLocation: string = "0";
    selectedBuilding: string = "0";
    selectedFloor: string = "0";

    assetData:any[] = [];
    sensorId: '';
    sensorType: '';
    sensorList:any[] = [];
    filteredSensors:any[] = [];
    sensorStatusMessages = {};
    sensorTypeNames = [];
    sensorPaging = {  
        currentPage: 0,
        perPage: 10,
        totalCount: 0,
        sort : {prop: 'building', order:'ascending'}
    };


    private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
    private isResponseLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

    constructor(injector: Injector) {
        super(injector);
    }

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
              this.assetData = res.data;
            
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

    async getUnAssignedSensors() {
        return new Promise((resolve, reject) => {
          let url = 'assets/get-unassigned-sensors';
          this.addSubscription(this.api
            .get(url)
            .pipe(take(1))
            .subscribe({
              next: (response: any) => {
                resolve(response);
              },
              error: (error) => {
                switch (error.error?.statusCode) {
                  case 400:
                    this.toast.presentToast(error.error?.message, 2000);
                    this.isLoading.next(false);
                    reject(error);
                  default:
                    this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                    this.isLoading.next(false);
                    reject(error);
                }
              }
            }));
        });
        
    }

    processAssets(){
      this.assetData = this.assetData.filter(ast=> this.sensorList.find(s=>ast.floorId==s.FloorId));
      let assets = { locations: [], buildings: [], floors: [] };
      assets.locations = this.assetData.map((obj) => {
        return {
          locationId: obj.locationId,
          locationName: obj.locationName,
        };
      });
      assets.buildings = this.assetData.map((obj) => {
        return {
          locationId: obj.locationId,
          buildingId: obj.buildingId,
          buildingName: obj.buildingName,
        };
      });
      assets.floors = this.assetData.map((obj) => {
        return {
          buildingId: obj.buildingId,
          floorId: obj.floorId,
          floorName: obj.floorName,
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

      assets.locations = [{locationId: '0',locationName: 'All'},...assets.locations];
      assets.buildings = [{buildingId: '0',buildingName: 'All'}, ...assets.buildings];
      assets.floors = [{floorId: '0', floorName: 'All', buildingId: '0'}, ...assets.floors];

      this.allLocations = assets.locations;
      this.allBuildings =  assets.buildings;
      this.allFloors = assets.floors;
     

      /*if (this.selectedLocation) {
        assets.buildings = assets.buildings.filter((building) => {
          return this.selectedLocation=='0' || building.locationId === this.selectedLocation;
        });
      }
      if (this.selectedBuilding) {
        assets.floors = assets.floors.filter((floor) => {
          return this.selectedBuilding=='0' || floor.buildingId === this.selectedBuilding;
        });
      }*/
      this.assets = assets;
    }

    onLocationChanged() {
    
      if (this.allBuildings) {
        this.assets.buildings = this.allBuildings.filter((val) => {
          return this.selectedLocation=='0' || val.buildingId=='0' || val.locationId === this.selectedLocation;
        });
  
      }
     
      if (this.allFloors) {
        this.assets.floors = this.allFloors.filter((floor) => {
          return floor.floorId=='0' || this.assets.buildings.find(b=>b.buildingId==floor.buildingId);
        });
      }
      this.sensorId = '';
      this.selectedFloor = '0';
      if(this.selectedBuilding == '0'){
        this.filterSensor();
      }else{
        this.selectedBuilding = '0';
      }
      
    }
  
    onBuildingChanged() {
      if (this.allFloors) {
        this.assets.floors = this.allFloors.filter((floor) => {
          return floor.floorId=='0' ||  
                 (this.selectedBuilding=='0' && this.selectedLocation=='0') || 
                 (this.selectedBuilding=='0' && this.assets.buildings.find(b=>b.buildingId==floor.buildingId)) ||
                 (this.selectedBuilding!='0' && floor.buildingId == this.selectedBuilding);
        });
      }
      this.sensorId = '';
      this.selectedFloor = '0';
      this.filterSensor();
    }
  
    onFloorChanged() {
       this.sensorId = '';
       this.filterSensor();
    }

    async getMapData(floorId) {
      return new Promise((resolve, reject) => {
        let url = 'map/get-all-map-data?floorId='+floorId;
        this.addSubscription(this.api
          .get(url)
          .pipe(take(1))
          .subscribe({
            next: (response: any) => {
              resolve(response);
            },
            error: (error) => {
              switch (error.error?.statusCode) {
                case 400:
                  this.toast.presentToast(error.error?.message, 2000);
                  this.isLoading.next(false);
                  reject(error);
                default:
                  this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                  this.isLoading.next(false);
                  reject(error);
              }
            }
          }));
      });
      
  }
    
  async onPageLoad() {

    this.isResponseLoading.next(true);
    await this.getSensorAssets();
    this.getUnAssignedSensors().then((data=>{
        this.sensorList = [...data.items];
        this.processAssets();
        this.sensorStatusMessages = data.sensorStatusMessages;
        this.sensorTypeNames = ['All Sensor Types', ...new Set(this.sensorList.map(item => item.sensorTypeName))]; 
        this.filterSensor();
        this.isResponseLoading.next(false);
    }).bind(this));

  }

  filterSensor(){
      if(this.sensorId){
          this.filteredSensors = this.sensorList.filter(i=>i.SensorId==this.sensorId);
      }else if(this.sensorType && this.sensorType!='All Sensor Types'){
          this.filteredSensors = [...this.sensorList.filter(item=>item.sensorTypeName==this.sensorType)];
      }else{
          this.filteredSensors = [...this.sensorList];
      }      

      if(this.selectedFloor=='0'){
        this.filteredSensors = this.filteredSensors.filter(i=> this.assets.floors.find(f=>f.floorId==i.FloorId)); 
      }else{
        this.filteredSensors = this.filteredSensors.filter(i=>i.FloorId==this.selectedFloor);
      }
      this.sensorPaging.currentPage = 0;
      this.sensorPaging.totalCount = this.filteredSensors.length;
  }

  getSensors(){
    this.filteredSensors.sort((a,b)=> {return a.SensorId>b.SensorId?1:-1;});
    let  sensors = this.filteredSensors.slice(this.sensorPaging.currentPage*this.sensorPaging.perPage, (this.sensorPaging.currentPage+1) * this.sensorPaging.perPage);  
    return sensors;
  }

  async onLoadSensorConfig(_areaId, sensorId, config){
    this.isLoading.next(true);
    this.sensorList.find(i=>i.SensorId==sensorId).config = config;
    this.filteredSensors.find(i=>i.SensorId==sensorId).config = config;
    this.isLoading.next(false);
  }

  handlePageEvent(e: PageEvent) {
    this.isLoading.next(true);
    this.sensorPaging.totalCount = e.length;
    this.sensorPaging.perPage = e.pageSize;
    this.sensorPaging.currentPage = e.pageIndex;
    this.isLoading.next(false);
  }

  getMode(sensorId){
    let sensor = this.sensorList.find(i=>i.SensorId==sensorId);
    if(sensor.config && sensor.config.vuaiSensor){
        return sensor.config.vuaiSensor.mode;
    }else if(sensor.config && sensor.config.sensorConfig){
        return sensor.config.sensorConfig.mode;
    }
    return '';
  }

  getStatus(sensorStatus){
    if(sensorStatus==null){return 'Not Set'}
    return this.sensorStatusMessages[sensorStatus];
  }

  getImage(sensorId){
    let sensor = this.sensorList.find(i=>i.SensorId==sensorId);
    if(sensor.config && sensor.config.sensorConfig && sensor.config.sensorConfig.image){return 'Sensor Image'}
    return "No Image";
  }

  getBuilding(floorId){
    let asset = this.assetData.find(i=>i.floorId==floorId);
    if(asset){
      return asset.buildingName+' - '+asset.floorName;
    }
    return "";
  }

  public get isLoading$(): Observable<boolean> {
      return this.isLoading.asObservable();
  }

  public get isResponseLoading$(): Observable<boolean> {
      return this.isResponseLoading.asObservable();
  }
}