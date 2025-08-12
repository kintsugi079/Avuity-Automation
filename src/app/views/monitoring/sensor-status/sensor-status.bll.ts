import { Injectable, Injector } from '@angular/core';
import moment from 'moment-timezone';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { guid } from '../../../utils/utils';
import { BaseReportBll } from '../../reports/base.report.bll';

@Injectable()
export class SensorStatusdBll extends BaseReportBll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isNotesLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  readonly displayedColumns: string[] = ['name','vuai', 'VUAI_SENSOR' , 'OCCUPANCY_SENSOR' , 'pir',  'MONNIT_PIR' ];

  readonly notesColumns: string[] = ['sensorId', 'location', 'sensorNoteTs', 'note', 'lastLogTs'];

  rawData :any = {};
  sensorTable:any = {
    sensorData:[],
    sensors : [],
    gatewayData:[],
    gateways : [],
    sensorTotalData: []
  };
  downSensorTableData: [];
  downGatewayTableData: [];
  sensorNotesTableData : any[] = [];



  start: string;
  end: string;

  constructor(injector: Injector) {
    super(injector);
  }

  public async getSensorStatus() {
    this.isLoading.next(true);
    return new Promise(async (resolve, reject) => {
      let url = `admin/sensor-status`;
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: async (res) => {
            if (this.isDestroyed) {
              return;
            }
            let data = res.items;
            data.sensor.forEach(item=>{
              if(item.sensorType=='XOVIS_SENSOR'){
                item.sensorType='OCCUPANCY_SENSOR'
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
                
            this.sensorTable.sensorTotalData = this.countDataByType([{uid: guid(), id:'client', name: 'All Locations', level:1, hasChildren: true}]);


            this.sensorTable = {...this.sensorTable};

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

  countDataByType(rowData , currentField = '', filterField = '', filterValue = '', level = 1){


    var sensorData = [], gatewayData = [] ;
    if(currentField){
      this.rawData.sensor.forEach((item) => {
                                             
                                             if(filterField && item[filterField]!=filterValue)return;

                                             if(!rowData.find(itm=>itm.id==item[currentField])){
                                                rowData.push({uid: guid(), id : item[currentField], name:  item[currentField], FloorId:currentField=='floorName'?item.FloorId:'', level: level, hasChildren: level<4}); 
                                              }
                                          });
      
      this.rawData.gateway.forEach((item) => {
                                             if(filterField && item[filterField]!=filterValue)return;
                                             if(!rowData.find(itm=>itm.id==item[currentField])){
                                                rowData.push({uid: guid(), id : item[currentField], name:  item[currentField], FloorId:currentField=='floorName'?item.FloorId:'', level: level, hasChildren: level<4}); 
                                              }
                                          });

    }

    if(filterField && filterValue){
      sensorData = this.sensorTable.sensorData.filter(item=> item[filterField]==filterValue);
      gatewayData = this.sensorTable.gatewayData.filter(item=> item[filterField]==filterValue);
    }else{
      sensorData =  [...this.sensorTable.sensorData];
      gatewayData = [...this.sensorTable.gatewayData];
    }

     
    let result = [];
    rowData.forEach(function(row){
          var countByType = {};
          sensorData.forEach(function(value) {
              let key = value.sensorType;
              if(currentField && value[currentField]!=row.id)return;
              if (!countByType[key]) {
                countByType[key] = {upCount: value.upCount, downCount: value.downCount};
              }else{
                countByType[key].upCount += value.upCount;
                countByType[key].downCount += value.downCount;
              }
          });

          gatewayData.forEach(function(value) {
              if(currentField && value[currentField]!=row.id)return;
              if (!countByType[value.gatewayType]) {
                countByType[value.gatewayType] ={ upCount: value.upCount, downCount:  value.downCount };
              }else{
                countByType[value.gatewayType].upCount += value.upCount;
                countByType[value.gatewayType].downCount += value.downCount;
              }
          });

          if(row.id){
            result.push({...row, ...countByType});
          }
    });

    result.forEach(item=>{
      this.displayedColumns.forEach(col=>{
        if(col!='name' && item[col]){
          item[col].percent = parseFloat((item[col].downCount/(item[col].upCount+item[col].downCount)*100).toFixed(1));
          if(item[col].percent>=5){
            item[col].class = 'red';
          }else if(item[col].percent>=3){
            item[col].class = 'yellow';
          }else{
            item[col].class = 'green';
          }
          if(item[col].percent>0){
            item[col].class+=' offline_hardware';
          }
        }
      });
     
    });
    result.sort(function(a, b) {return a.name > b.name ? 1 : -1;});
    return result 
  }

  public async getSensorNotes() {
    let sTime = moment(this.startTime, 'hh:mm a');
    let eTime = moment(this.endTime, 'hh:mm a');
    this.isNotesLoading.next(true);
    return new Promise(async (resolve, reject) => {
      let url: string = `admin/sensor-notes?startDate=${this.moment(
        this.dateRange.from
      ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
        'YYYY-MM-DD'
      )}&startTime=00:00 AM&endTime=11:59 PM`;
     
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: async (res) => {
            if (this.isDestroyed) {
              return;
            }
            let data = res.items;
            let items: any[] = [];
            data.forEach((item:any)=>{
              let localTime = moment.utc(item.sensorNoteTs).local().format('HH:mm:ss');
              if(moment(localTime, 'HH:mm:ss').isBetween(sTime, eTime)){
                items.push(item);
              }
            });
            this.sensorNotesTableData = items;
            //if(this.sensorNotesTableData.length>0){
            //  $('.md-drppicker').css({"top":"auto","bottom":"unset"});
            //}

            this.isNotesLoading.next(false);
            resolve(true);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                this.isNotesLoading.next(false);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                this.isNotesLoading.next(false);
                reject(error)
                break;
            }
          }
        }));
    })
  }

  public async onSearch() {
   this.getSensorNotes();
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

