import { CommonModule } from '@angular/common';
import { Component, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule, PopoverController } from '@ionic/angular';
import { BehaviorSubject, lastValueFrom, Observable, take } from 'rxjs';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { toBoolean } from '../../../utils/utils';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';
import { MotionZoneMapComponent } from '../../components/motion-zone-map/motion-zone-map.component';
import { BaseReport } from '../../reports/base.report';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
import { SearchSelectComponent } from '../../shared/fields/search-select/search-select.component';
import { MotionZoneAnalyzerBll } from './motion-zone-analyzer.bll';
import { SensorMessageComponent } from './sensor-message/sensor-message.component';

@Component({
  standalone: true,
  selector: 'app-motion-zone-analyzer',
  templateUrl: './motion-zone-analyzer.page.html',
  styleUrls: ['./motion-zone-analyzer.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatIconModule,
    MatPaginatorModule,
    MatTooltipModule,
    FloorMapComponent,
    MotionZoneMapComponent,
    NoDataFoundComponent
  ],
  providers: [ChartService, MotionZoneAnalyzerBll]
})
export class MotionZoneAnalyzerPage extends BaseReport implements OnInit {

  @ViewChild('searchSensor') searchSensor: any;

  isMobileDevice: boolean;
  isLoading$: Observable<boolean>;
  isResponseLoading$: Observable<boolean>;
  panelOpenState = false;
  showToolTip = false;
  canManageSensor: boolean = false;

  dropdownList = [];
  selectedItems = [];
  dropdownSettings = {};

  selectedSensor = "";

  imageUploadAllowed: boolean = false;

  areaList: any[] = [];
  sensorList: any[] = [];
  areaListObserver: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
  sensorListObserver: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);

  @ViewChildren('motionZoneMap') motionZoneMapComponents: QueryList<any>;

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: MotionZoneAnalyzerBll,
    public popoverController: PopoverController
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {

    this.isLoading$ = this.bll.isLoading$;
    this.isResponseLoading$ = this.bll.isResponseLoading$;

    this.bll.storage.getAccessRole().then((access: any) => {
      const technology = access.TECHNOLOGY as string[];
      this.canManageSensor = technology?.includes('sensorManage');
    });

    this.bll.getSensorAssets().then(() => {
      this.bll.storage.getReportsData().then((data) => {
        if (data) {
          let storage_location = this.bll.assets.locations.find(location => location.locationId === data.location?.locationId)
          if (storage_location) {
            this.bll.selectedLocationObj = storage_location
            this.bll.location = storage_location.locationId
            if (this.bll.location && this.bll.location != 0) {
              this.bll.assets.buildings = this.bll.assets.buildings.filter((building) => {
                return building.locationId === this.bll.location;
              });
              let storage_building = this.bll.assets.buildings.find(building => building.buildingId === data.building?.buildingId)
              if (storage_building) {
                this.bll.selectedBuildingObj = storage_building
                this.bll.selectedBuilding = storage_building.buildingId
                if (this.bll.selectedBuilding) {
                  this.bll.assets.floors = this.bll.assets.floors.filter((floor) => {
                    return floor.buildingId === this.bll.selectedBuilding;
                  });
                }
              }
            }
          }
        }
      })
    });

    this.bll.storage.getUser().then((res: any) => {
      this.imageUploadAllowed = toBoolean(res?.imageUpload);
    });

  }

  // ngAfterViewInit(): void {
  // }

  onLoadSensorConfig($params) {
    this.bll.onLoadSensorConfig($params.areaId, $params.sensorId, $params.config)
    //this.reRender = false;
    //this.bll.areas.find(i=>i.id==areaId).sensors.find(i=>i.SensorId==sensorId).config = config;
    //let sensors = this.bll.filteredAreas.find(i=>i.id==areaId).sensors.find(i=>i.SensorId==sensorId).config = config;
    //this.reRender = true;
  }

  onSaveMotionZone($params) {
    //this.bll.areas = [];
    this.bll.onUpdateMotionZone($params);
  }


  onSearch(): void {
    this.bll.onSearchButtonClick();
  }

  clearInput(event, src) {
    if (event.target.value == '') {
      if (src == 'searchArea') {
        this.bll.filterOptions.areaId = '';
        this.bll.filterSensor();
      } else if (src == 'searchSensor') {
        this.bll.filterOptions.sensorId = '';
        this.bll.filterSensor();
      }
    }
  }

  async openSelectAreaPopUp(event) {

    if (this.areaList.length == 0) {
      this.areaList = this.bll.areaList.map((area) => {
        return { id: area.id, name: area.name }
      });
    }

    const popover = await this.popoverController.create({
      component: SearchSelectComponent,
      event: event,
      cssClass: 'select-search-popover',
      componentProps: {
        itemList$: this.areaListObserver,
        hasGroup: false
      },
    });

    await popover.present();

    this.areaListObserver.next([...this.areaList]);

    let data: any = await popover.onDidDismiss();

    if (data.data) {
      this.bll.filterOptions.areaId = data.data.id;
      this.bll.filterOptions.areaName = data.data.name;
      //this.selectedSensor = data.data.id;
      this.bll.filterSensor();
    }
  }

  async openSelectSensorIdPopUp(event) {

    if (this.sensorList.length == 0) {
      this.sensorList = this.bll.areaList.map((area) => {
        return { id: area.id, name: area.name, groups: area.sensors.map(sensor => { return { id: sensor.SensorId, name: sensor.SensorId } }) }
      });
    }

    const popover = await this.popoverController.create({
      component: SearchSelectComponent,
      event: event,
      cssClass: 'select-search-popover',
      componentProps: {
        itemList$: this.sensorListObserver,
        hasGroup: true
      },
    });

    await popover.present();

    this.sensorListObserver.next([...this.sensorList]);

    let data: any = await popover.onDidDismiss();

    if (data.data) {

      this.bll.filterOptions.sensorId = data.data.id;
      //this.selectedSensor = data.data.id;
      this.bll.filterSensor();
      this.sensorListObserver.next([])
      if (this.searchSensor) {
        //this.searchSensor.value = data.data.id;
        //this.searchSensor.dispatchEvent(new Event('change'));
      }
    }
  }

  onInitFloorMap($params: any) {
    let map = $params.map;
    map.getViewport().addEventListener('click', (e) => {
      //const mapItems = Object.values(this.mapItems);
      map.forEachFeatureAtPixel(
        map.getEventPixel(e), async (feature, _layer) => {
          let layer = feature.get('layer') || {};
          if (!layer.AreaId && layer.layerName) {
            await this.openSensorMessages(e, layer);
          }
        }
      );
    });
  }

  showLog(params: any) {
    this.motionZoneMapComponents.forEach((component) => {
      if (component.sensorId.toLowerCase() == params.SensorId.toLowerCase()) {
        params.coordinates.forEach(c => {
          component.addRemoveStars(c, params.ts, params.isVisible);
        });
      }
    });
  }

  async openSensorMessages(event: Event, sensor: any) {
    sensor.layerName = sensor.layerName || sensor.SensorId;
    let markers = [];
    this.motionZoneMapComponents.forEach((component) => {
      if (component.sensorId.toLowerCase() == sensor.layerName.toLowerCase()) {
        markers = component.getMarkers();
      }
    });

    const popover = await this.popoverController.create({
      component: SensorMessageComponent,
      backdropDismiss: false,
      showBackdrop: false,
      event: event,
      side: 'right',
      alignment: 'center',
      reference: 'event',
      cssClass: 'popover-message-details',
      componentProps: { sensor, parent: this, markers }
    });

    const ionContent = document.querySelector('#parent-container');
    const dismissPopover = () => {
      if (popover) {
        popover.dismiss();
      }
    };

    if (ionContent) {
      ionContent.addEventListener('scroll', dismissPopover);
    }

    popover.onDidDismiss().then(() => {
      if (ionContent) {
        ionContent.removeEventListener('scroll', dismissPopover);
      }
    });

    return await popover.present();
  }

  mouseleave(_index) {
    this.showToolTip = false;
  }

  mouseover(_index) {
    this.showToolTip = true;
  }

  async captureAreas(event: any, floorId: string = '', areaId: string = '') {
    const loadingButton = event.target; // Reference to the event target
    let buttonText = loadingButton.innerText;
    loadingButton.innerText = 'In Progress...'; // Change button text to indicate progress
    loadingButton.disabled = true; // Disable the button to prevent multiple clicks

    try {
      const formData = new FormData();
      if (floorId) {
        formData.append('FloorId', floorId);
      }
      if (areaId) {
        formData.append('AreaId', areaId);
      }
      await lastValueFrom(this.bll.api.post('vu-ai-sensor/capture-areas', formData).pipe(take(1)));
      // Handle the response as needed
    } catch (error) {
      console.error('Error capturing areas:', error);
    } finally {
      loadingButton.innerText = buttonText;
      loadingButton.disabled = false;
    }
  }

  openSensorEdit(_event, sensor) {
    let url = `/#/sensors/edit-sensor/${sensor.SensorId}`;
    window.open(url, '_blank');
  }

  notifyImageReverse(sensor: any): boolean {
    const id = (sensor?.SensorId || '').toUpperCase();
    if (id.startsWith('BA:BD:C2:')) {
      return true;
    }
    if (id.startsWith('BA:BA:C2:08:')) {
      const arr: string[] = id.split(':');
      return +(arr[4] + arr[5]) > 5000;
    }
    return false;
  }

}
