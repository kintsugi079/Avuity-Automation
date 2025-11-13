import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { IonicModule, PopoverController } from '@ionic/angular';
import { BehaviorSubject } from 'rxjs';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';
import { MotionZoneMapComponent } from '../../components/motion-zone-map/motion-zone-map.component';
import { BaseReport } from '../../reports/base.report';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
import { SearchSelectComponent } from '../../shared/fields/search-select/search-select.component';
import { UnassignedSensorBll } from './unassigned-sensors.bll';

@Component({
  standalone: true,
  selector: 'app-unassigned-sensors',
  templateUrl: './unassigned-sensors.page.html',
  styleUrls: ['./unassigned-sensors.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatPaginatorModule,
    FloorMapComponent,
    MotionZoneMapComponent,
    NoDataFoundComponent
  ],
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
    private popoverController: PopoverController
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

    const popover = await this.popoverController.create({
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
