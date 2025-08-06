import { Component, OnInit, ViewChild } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { BehaviorSubject } from 'rxjs';
import { SearchSelectComponent } from '../../shared/fields/search-select/search-select.component';
import { BaseReport } from '../../reports/base.report';
import { UnassignedSensorBll } from './unassigned-sensors.bll';
import { CommonModule } from '@angular/common';

@Component({
  standalone: false,
  selector: 'app-unassigned-sensors',
  templateUrl: './unassigned-sensors.page.html',
  styleUrls: ['./unassigned-sensors.page.scss'],
  providers: [UnassignedSensorBll]
})
export class UnassignedSensorsPage extends BaseReport implements OnInit {

  @ViewChild('searchSensor') searchSensor: any;

  showToolTip = false;

  areaList: any[] = [];
  sensorList: any[] = [];
  sensorListObserver: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);

  constructor(
    public bll: UnassignedSensorBll,
    private popover: PopoverController
  ) {
    super();
  }

  ngOnInit(): void {
    this.bll.onPageLoad()
  }


  async openSelectSensorIdPopUp(event: any) {

    this.sensorList = this.bll.filteredSensors.map((item) => {
      return { id: item.SensorId, name: item.SensorId }
    });

    const popover = await this.popover.create({
      component: SearchSelectComponent,
      event: event,
      cssClass: 'select-search-popover',
      componentProps: {
        itemList$: this.sensorListObserver
      },
    });

    await popover.present();

    this.sensorListObserver.next([...this.sensorList]);

    let data: any = await popover.onDidDismiss();

    if (data.data) {
      this.bll.sensorId = data.data.id;
      this.bll.filterSensor();
      this.sensorListObserver.next([])
    }
  }

  clearInput(event, src) {
    if (event.target.value == '') {
      if (src == 'searchSensor') {
        this.bll.sensorId = '';
        this.bll.filterSensor();
      }
    }
  }

  mouseleave(index) {
    this.showToolTip = false;
  }

  mouseover(index) {
    this.showToolTip = true;
  }

  onLoadSensorConfig(params: any) {
    this.bll.onLoadSensorConfig(params.areaId, params.sensorId, params.config)
  }

}
