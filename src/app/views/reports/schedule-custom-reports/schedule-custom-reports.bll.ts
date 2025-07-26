import { Injectable, Injector } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { CalendarOptions } from '@fullcalendar/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { Weekday } from '../../../commons/days';
import { AssetsService } from '../../../services/assets/assets.service';
import { guid } from '../../../utils/utils';
import { CreateEditItemComponent } from './create-edit-item/create-edit-item.component';

export interface CustomReport {
  ReportId: string,
  reportName: string,
  reportFrequency: string,
  deliveryDay: string,
  deliveryTime: string,
  startDate: string,
  endDate: string,
  emails: string,
  lastReport: string,
  isActive: string,
  isActiveTxt: string,
  sendNow: string,
  LocationId: string,
  BuildingId: any,
  FloorId: any,
  AreaCategory: any,
  AreaType: any,
  Neighborhood: any,
  groupBy: string,
  selectedFields: any,
  timeSlot: any,
  weekdays: any,
}
 

@Injectable()
export class ScheduleCustomReportsBll extends BaseBll {

  reportsArray: CustomReport[] = [];

  calOptions: CalendarOptions;

  assets = { locations: [], rawData: [] };

  locationTableData = [];

  selectedFloors = [];

  areaCategories  = [];

  areaTypes  = [];

  neighborhoods  = [];

  allFields: any[] = [];

  allTimeSlots  = [{id: 1,  startTime: '12 AM' , endTime:"01 AM"}, 
                   {id: 2,  startTime: '01 AM' , endTime:"02 AM"},  
                   {id: 3,  startTime: '02 AM' , endTime:"03 AM"}, 
                   {id: 4,  startTime: '03 AM' , endTime:"04 AM"}, 
                   {id: 5,  startTime: '04 AM' , endTime:"05 AM"}, 
                   {id: 6,  startTime: '05 AM' , endTime:"06 AM"}, 
                   {id: 7,  startTime: '06 AM' , endTime:"07 AM"}, 
                   {id: 8,  startTime: '07 AM' , endTime:"08 AM"}, 
                   {id: 9,  startTime: '08 AM' , endTime:"09 AM"}, 
                   {id: 10, startTime: '09 AM' , endTime:"10 AM"}, 
                   {id: 11, startTime: '10 AM' , endTime:"11 AM"}, 
                   {id: 12, startTime: '11 AM' , endTime:"12 PM"}, 
                   {id: 13, startTime: '12 PM' , endTime:"01 PM"}, 
                   {id: 14, startTime: '01 PM' , endTime:"02 PM"}, 
                   {id: 15, startTime: '02 PM' , endTime:"03 PM"}, 
                   {id: 16, startTime: '03 PM' , endTime:"04 PM"}, 
                   {id: 17, startTime: '04 PM' , endTime:"05 PM"}, 
                   {id: 18, startTime: '05 PM' , endTime:"06 PM"}, 
                   {id: 19, startTime: '06 PM' , endTime:"07 PM"}, 
                   {id: 20, startTime: '07 PM' , endTime:"08 PM"}, 
                   {id: 21, startTime: '08 PM' , endTime:"09 PM"}, 
                   {id: 22, startTime: '09 PM' , endTime:"10 PM"}, 
                   {id: 23, startTime: '10 PM' , endTime:"11 PM"}, 
                   {id: 24, startTime: '11 PM' , endTime:"12 AM"}, 
                  ];

  timeSlots  = [9, 10, 11, 12, 13, 14, 15, 16, 17];

  errorMessage: string;

  reportFrequencies = [{id: 'DAILY', name: 'Daily', text:'Every day'}, {id: 'WEEKLY', name: 'Weekly', text:''}, {id: 'MONTHLY', name: 'Monthly', text:'1st day of the month'}];

  groupDataBy = [{id:'FLOOR', name: 'Floor'}, {id:'FLOOR_AND_AREA_CATEGORY', name: 'Floor and Area Category'}, {id:'AREA_CATEGORY', name: 'Area Category'}, {id:'AREA', name: 'Area'}, {id: 'NEIGHBORHOOD', name: 'Neighborhood'}];
  
 
  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private reports = new Subject<any>();
  public reports$ = this.reports.asObservable();

  private loadingCats = new Subject<any>();
  public loadingCats$ = this.loadingCats.asObservable();
 
  get allFloorsNotSelected(): boolean {
    return this.locationTableData.some(floor => floor.isIndeterminate && floor.floorName === 'All Floors');
  }
  
  constructor(injector: Injector,
    private assetsService: AssetsService
  ) {
    super(injector);
  }

  loadLocationTableData(node){
    if(node.level==4){return}
    let nodeIndex = this.locationTableData.findIndex(i=>i.uid==node.uid) + 1;
    node.expanded = !node.expanded;
    let data = null;
    if(node.level==1){   
      data = this.loadFloorsForTable(node.buildingId);
    }
    if(node.expanded){
      this.locationTableData = this.merge(this.locationTableData, data, nodeIndex);
      this.locationTableData = [...this.locationTableData];
    }else{
      let lastIndex = this.locationTableData.findIndex((item, index)=>{return item.level==node.level && index>nodeIndex });
      if(lastIndex<=0){
        lastIndex = this.locationTableData.findLastIndex((item, index)=>{return item.level>node.level && index>=nodeIndex }) + 1;
      }
      this.locationTableData.splice(nodeIndex, lastIndex-nodeIndex);
      this.locationTableData = [...this.locationTableData];
    }
  
    //this.table.renderRows();
    //this.treeControl.toggle(node)

  }
  loadFloorsForTable(buildingId:string){
    var floorData = [];
    this.assets.rawData.forEach((item) => {
      if(item.buildingId==buildingId && !floorData.find(floor=>floor.floorId==item.floorId)){
        let floor = {...item};
        floor.buildingName = '';
        floor.hasChildren = false;
        floor.level = 2;
        floor.uid = guid();
        floor.isFloorChecked = this.selectedFloors.includes(floor.floorId) || this.locationTableData.find(i=>i.buildingId==buildingId&&i.floorId=='0').isFloorChecked;
        floorData.push(floor);
      }

    });
    floorData.sort(function(a, b) {return a.floorName > b.floorName ? 1 : -1;});
    return floorData; 
  }
  
  loadBuildingsForTable(locationId:string, selectedFloors = []){
    this.locationTableData = [];
    this.selectedFloors = [...selectedFloors];
    let buildings = []
    this.assets.rawData.forEach(item=>{
      if(item.locationId==locationId && !buildings.find(building=>building.buildingId==item.buildingId)){
          let  building = {...item};
          building.hasChildren = true;
          building.expanded = false;
          building.level = 1;
          building.uid = guid();
          building.floorId = '0';
          building.floorName = 'All Floors';
          building.floors = this.assets.rawData.filter(it=> it.buildingId==building.buildingId);
          building.selectedFloors = selectedFloors.length==0 ? [...building.floors] : building.floors.filter(it=> selectedFloors.includes(it.floorId));
          building.isFloorChecked = building.selectedFloors.length>0 && building.selectedFloors.length==building.floors.length;
          building.isIndeterminate = building.selectedFloors.length>0 && building.selectedFloors.length<building.floors.length;
          buildings.push(building);
          
        }
        if(selectedFloors.length==0 && item.locationId==locationId){
          this.selectedFloors.push(item.floorId);
        }
       
    }); 
    this.locationTableData = buildings;
    this.getAreaCategories();
  }

  merge(a, b, i=0) {
    return a.slice(0, i).concat(b, a.slice(i));
  }

  getCustomReports(){
    delete this.errorMessage;

    this.loadingSubject.next(true);
    return new Promise(async (resolve, reject) => {
      const url: string = 'scheduled-report';
      this.addSubscription(this.api
        .get(url)
        .pipe(
          take(1),
          finalize(() => this.loadingSubject.next(false)),
          catchError((error: any) => {
            reject(error);
            return throwError(() => error);
          }))
        .subscribe({
          next: (res) => {
            this.reports.next(res.items);
            resolve(res.items)
            
          },
          error: this.errorFn
        }));
    });
  }


  createUpdateItem( data : CustomReport, dialogRef: MatDialogRef<CreateEditItemComponent> ): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('reportName', data.reportName);
    formData.append('reportFrequency', data.reportFrequency);
    formData.append('deliveryDay', data.deliveryDay);
    formData.append('deliveryTime', data.deliveryTime);
    formData.append('startDate', data.startDate);
    if(data.endDate){
      formData.append('endDate', data.endDate);
    }else{
      formData.append('endDate', '');
    }
    formData.append('emails', data.emails);
    formData.append('isActive', data.isActive? '1':'0');
    formData.append('LocationId', data.LocationId);
    formData.append('BuildingId', data.BuildingId);
    formData.append('FloorId', data.FloorId.toString());
    formData.append('AreaCategory', data.AreaCategory.toString());
    formData.append('AreaType', data.AreaType.toString());
    formData.append('Neighborhood', data.Neighborhood);
    formData.append('groupBy', data.groupBy);
    formData.append('selectedFields', data.selectedFields);
    formData.append('timeSlot', data.timeSlot);
    formData.append('weekdays', data.weekdays);
    

    let url: string;
    if(data.ReportId){
      formData.append('ReportId', data.ReportId);
      url =  `scheduled-report/update`
    }else{
      url =  `scheduled-report/create`
    }
    this.addSubscription(this.api.post(url,formData)
      .pipe(take(1), finalize(() => {
        if(data.ReportId){
          this.toast.presentToast('Report Updated Successfully', 2000, 'success');
        }else{
          this.toast.presentToast('Report Created Successfully', 2000, 'success');
        }
        this.loadingSubject.next(false);
        dialogRef.close(true);
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.errorMessage = error.error.message;
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'dataSub');
  }



  deleteItem(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('ReportId', id);
    const url: string = `scheduled-report/delete`;
    this.addSubscription(this.api.post(url,formData)
      .pipe(take(1), finalize(() => {
        this.toast.presentToast('Report Deleted Successfully', 2000, 'success');
        this.loadingSubject.next(false)
        this.getCustomReports()
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.errorMessage = error.error.message;
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'dataSub');
  }



  async loadSensorAssets() {
   
    this.loadingSubject.next(true);
    return new Promise(async (resolve, reject) => {
      if(this.assets.locations.length>0){
        resolve(true);
        this.loadingSubject.next(false);
        return;
      }
      const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0';
      this.addSubscription(this.api
        .get(url)
        .pipe(
          take(1),
          finalize(() => this.loadingSubject.next(false)),
          catchError((error: any) => {
            reject(error);
            return throwError(() => error);
          }))
        .subscribe({
          next: (res) => {

            this.assets.locations = this.assetsService.getLocations(res);
            this.assets.rawData = res.data;
            this.populateNeighborhood();
            resolve(true)
            
          },
          error: this.errorFn
        }));
    });
  }

 public populateNeighborhood(){
    this.neighborhoods = [];
    this.assets.rawData.forEach(obj => {
      if(this.selectedFloors.includes(obj.floorId)){
        obj.neighborhoods && obj.neighborhoods.forEach(item=>{
          if(!this.neighborhoods.find(i=>i.id==item.id)){
            this.neighborhoods.push(item);
          }
        });
      }
    });
  }

  public async getAreaCategories() {
    if(this.selectedFloors.length==0){
      this.areaCategories = [];
      this.areaTypes = [];
      this.neighborhoods = [];
      return;
    }
    this.loadingSubject.next(true);
    let url = `assets/area-categories-v2?`;
    if (this.selectedFloors) {
      for (let i of this.selectedFloors) {
        url += 'floorIds[]=' + i + '&'
      }
      url += 'include_capacity=1&include_area_type=1'
    }
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
           this.loadingSubject.next(false);
          if (this.isDestroyed) {
            return;
          }
          this.areaCategories = res.items.map((obj) => { return { AreaCategoryId: obj.AreaCategoryId, categoryName: obj.categoryName, AreaTypes: obj.areaTypes } })
          this.areaTypes = [];
          res.items.forEach(obj => {
             obj.areaTypes.forEach(item=>{
               if(!this.areaTypes.find(i=>i.id==item.id)){
                this.areaTypes.push(item);
               }
             });
          });
          this.loadingCats.next(res.items);
        },
        error: (error) => {
          switch (error.error.statusCode) {
            case 400:
              this.toast.presentToast(error.error.message, 2000);
              this.loadingSubject.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.loadingSubject.next(false);
              break;
          }
        }
      }));
  }

  public async getAllFields() {
   
    this.loadingSubject.next(true);
    return new Promise(async (resolve, reject) => {
      if(this.allFields.length>0){
        this.loadingSubject.next(false);
        resolve(this.allFields);
        return;
      }
      const url: string = 'scheduled-report/fields';
      this.addSubscription(this.api
        .get(url)
        .pipe(
          take(1),
          finalize(() => this.loadingSubject.next(false)),
          catchError((error: any) => {
            reject(error);
            return throwError(() => error);
          }))
        .subscribe({
          next: (res) => {
            this.allFields = res.items.map((obj) => { return { id: obj.ID, name: obj.FieldName, helpText: obj.Description } });
            resolve(res.items)
          },
          error: this.errorFn
        }));
    });
   
  }


  transform(data: any[], filterProperty: string, filter: string): any[] {
    const filterValue = filter.toLowerCase();
    return filterValue
      ? data.filter(item => item[filterProperty].toLowerCase().includes(filterValue))
      : data;
  }

  sort(sortProperty:string){
    const sorted_data = this.reportsArray
    return sorted_data
     ? sorted_data.sort((a, b) => a[sortProperty].localeCompare(b[sortProperty]))
     : sorted_data;
  }
   
  getWeekDay(value):Weekday{
    return this.weekdayList.find(it=>it.value==value);
  }

  toggleTImeSlot(item: any): void { 
    const i = this.timeSlots.indexOf(item.id);
    if (i > -1) {
        this.timeSlots.splice(i, 1);
    } else {
        this.timeSlots.push(item.id);
    }
  }
}
