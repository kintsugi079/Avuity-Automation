import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ClientDashboardBll } from './client-dashboard.bll';
import { BaseReport } from '../../../reports/base.report';
import { Subject, fromEvent, takeUntil } from 'rxjs';
import { ModalController } from '@ionic/angular';
import { DownGatewaysModalPage } from '../../../components/down-gateways-modal/down-gateways-modal.page';
import moment from 'moment';
import $ from 'jquery';

@Component({
  standalone: false,
  selector: 'app-client-dashboard',
  templateUrl: './client-dashboard.page.html',
  styleUrls: ['./client-dashboard.page.scss'],
  providers: [ClientDashboardBll]
})
export class ClientDashboardPage extends BaseReport implements OnInit, OnDestroy{

  @ViewChild(DownGatewaysModalPage) private downGateways!: DownGatewaysModalPage;

  showToolTip = false;

  openModal = false;

  private unsubscriber : Subject<void> = new Subject<void>();

  constructor( public bll: ClientDashboardBll,
    private modal:ModalController) {
    super(bll);
    //Prevent browser back button. Need to move this to command center page
    history.pushState(null, '');
    fromEvent(window, 'popstate').pipe(
      takeUntil(this.unsubscriber)
    ).subscribe((_) => {
      history.pushState(null, '');
    });
  }

  async ngOnInit(): Promise<void> {
    await this.bll.getSensorStatus();
  }
  
  merge(a, b, i=0) {
    return a.slice(0, i).concat(b, a.slice(i));
  }

  setInputFocus(){
    $('.md-drppicker').hide();
    setTimeout(function(){
        $('.md-drppicker').css({"top": $('#date-picker').offset().top+20+"px"});
        $('.md-drppicker').show();
      },500);
  }

  loadSensorTableData(node){
    if(node.level==4){return}
    let nodeIndex = this.bll.sensorTable.sensorTotalData.findIndex(i=>i.uid==node.uid) + 1;
    node.expanded = !node.expanded;
    let data = null;

    if(node.id=='client'){
      data = this.bll.countDataByType([], 'client','', '', 1, node.client);
    }else if(node.level==1){   
      data = this.bll.countDataByType([], 'locationName','client', node.id, 2, node.client);
    }else if(node.level==2){
       data = this.bll.countDataByType([], 'buildingName', 'locationName', node.id, 3, node.client);
    } else if(node.level==3){
       data = this.bll.countDataByType([], 'floorName', 'buildingName', node.id, 4, node.client);
    }

    if(node.expanded){
      this.bll.sensorTable.sensorTotalData = this.merge(this.bll.sensorTable.sensorTotalData, data, nodeIndex);
      this.bll.sensorTable.sensorTotalData = [...this.bll.sensorTable.sensorTotalData];
    }else{
      let lastIndex = this.bll.sensorTable.sensorTotalData.findIndex((item, index)=>{return item.level==node.level && index>nodeIndex });
      if(lastIndex<=0){
        lastIndex = this.bll.sensorTable.sensorTotalData.findLastIndex((item, index)=>{return item.level>node.level && index>=nodeIndex }) + 1;
      }
      this.bll.sensorTable.sensorTotalData.splice(nodeIndex, lastIndex-nodeIndex);
      this.bll.sensorTable.sensorTotalData = [...this.bll.sensorTable.sensorTotalData];
    }
  
    //this.table.renderRows();
    //this.treeControl.toggle(node)

  }

  loadSensorNotesTableData(node){
    let nodeIndex = this.bll.sensorNotesTableData.findIndex(i=>i.uid==node.uid) + 1;
    node.expanded = !node.expanded;

    if(node.expanded){
      this.bll.sensorNotesTableData = this.merge(this.bll.sensorNotesTableData, node.children, nodeIndex);
      this.bll.sensorNotesTableData = [...this.bll.sensorNotesTableData];
    }else{
      let lastIndex = this.bll.sensorNotesTableData.findIndex((item, index)=>{return item.level==node.level && index>nodeIndex });
      if(lastIndex<=0){
        lastIndex = nodeIndex + node.children.length  + 1;
      }
      this.bll.sensorNotesTableData.splice(nodeIndex, lastIndex-nodeIndex);
      this.bll.sensorNotesTableData = [...this.bll.sensorNotesTableData];
    }

  }

  choosedDate(event) {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD')
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD')
    }
  }
  

  mouseleave(index) {
    this.showToolTip = false;
   }
 
   mouseover(index) {
     this.showToolTip = true;
   }

   async showDownSensors(node, type){
    if((type.gatewayType || type.sensorType) && node.FloorId && node[type.gatewayType?type.gatewayType:type.sensorType].downCount>0){
      node.gatewayType = type.gatewayType;
      node.sensorType = type.sensorType;
      this.openModal = true;
      this.downGateways.loadDownGateways(node);
    }
  }

  async gotoSensorMap(client, buildingId, floorId) {     
    let url = 'https://'+client+'.avuity.com/VuSpace2/#/sensor-map';
    if(buildingId){
      url+='?buildingId='+buildingId;
    }
    if(floorId){
      url+='&floorId='+floorId;
    }
    window.open(url,'_blank');
  }

  async gotoSensorDetail(client, type, floorId) {     
    let url = 'https://'+client+'.avuity.com/VuSpace2/#/down-sensors';
    if(type){
      url+='?sensortype='+type;
    }
    if(floorId){
      url+='&floorid='+floorId;
    }
    window.open(url,'_blank');
  }

  gotoGatewayDetail(client, type, floorId) {      
    let url = 'https://'+client+'.avuity.com/VuSpace2/#/down-gateways';
    if(type){
      url+='?gatewaytype='+type;
    }
    if(floorId){
      url+='&floorid='+floorId;
    }
    window.open(url,'_blank');
  }

  formatDate(value: string): string {
    return moment(value).format('MM-DD-YYYY HH:mm:ss');
  }

  formatNoteDate(value: string): string {
    return moment.utc(value).local().format('MM-DD-YYYY hh:mm A');
  }

  onModalDismissed(event: any): void {
   this.openModal = false;
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

}
