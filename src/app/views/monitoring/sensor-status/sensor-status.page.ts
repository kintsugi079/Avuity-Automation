import { Component, OnInit, ViewChild } from '@angular/core';
import $ from 'jquery';
import moment from 'moment';
import { BaseReport } from '../../reports/base.report';
import { DownGatewaysModalPage } from './down-gateways-modal/down-gateways-modal.page';
import { SensorStatusdBll } from './sensor-status.bll';

@Component({
  standalone: false,
  selector: 'app-sensor-status',
  templateUrl: './sensor-status.page.html',
  styleUrls: ['./sensor-status.page.scss'],
  providers: [SensorStatusdBll]
})
export class SensorStatusPage extends BaseReport implements OnInit {

  @ViewChild(DownGatewaysModalPage) private downGateways: DownGatewaysModalPage;

  showToolTip = false;

  openModal = false;

  constructor(
    public bll: SensorStatusdBll
  ) {
    super(bll);
  }

  async ngOnInit(): Promise<void> {
    await this.bll.getSensorStatus();
  }


  merge(a, b, i = 0) {
    return a.slice(0, i).concat(b, a.slice(i));
  }

  adjustDatePickerPosition(_event: any) {
    setTimeout(() => {
      $('.md-drppicker').css({ "top": ($('#date-picker').offset().top + 30) + "px" });
    }, 100);
  }

  loadSensorTableData(node) {
    if (node.level == 4) { return }
    let nodeIndex = this.bll.sensorTable.sensorTotalData.findIndex(i => i.uid == node.uid);
    node.expanded = !node.expanded;
    let data = null;
    if (node.id == 'client') {
      data = this.bll.countDataByType([], 'locationName', '', '', 2);
    } else if (node.level == 2) {
      data = this.bll.countDataByType([], 'buildingName', 'locationName', node.id, 3);
    } else if (node.level == 3) {
      data = this.bll.countDataByType([], 'floorName', 'buildingName', node.id, 4);
    }
    //alert($('#date-picker').offset().top);


    /*if(node.id=='client' ){
      if(node.expanded){
        $('.md-drppicker').css({"top":"unset","bottom":"0px"});
      }else{
        $('.md-drppicker').css({"top":"auto","bottom":"unset"});
      }
    }*/
    if (node.expanded) {
      this.bll.sensorTable.sensorTotalData = this.merge(this.bll.sensorTable.sensorTotalData, data, nodeIndex + 1);
      this.bll.sensorTable.sensorTotalData = [...this.bll.sensorTable.sensorTotalData];
    } else {
      let lastIndex = this.bll.sensorTable.sensorTotalData.findIndex((item, index) => { return item.level <= node.level && index > nodeIndex });
      if (lastIndex <= 0) {
        lastIndex = this.bll.sensorTable.sensorTotalData.findLastIndex((item, index) => { return item.level > node.level && index >= nodeIndex }) + 1;
      }
      this.bll.sensorTable.sensorTotalData.splice(nodeIndex + 1, lastIndex - nodeIndex - 1);
      this.bll.sensorTable.sensorTotalData = [...this.bll.sensorTable.sensorTotalData];
    }

    //this.table.renderRows();
    //this.treeControl.toggle(node)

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

  async showDownSensors(node, type) {
    if ((type.gatewayType || type.sensorType) && node.FloorId) {
      node.gatewayType = type.gatewayType;
      node.sensorType = type.sensorType;
      this.openModal = true;
      this.downGateways.loadDownGateways(node);
    }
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

}


