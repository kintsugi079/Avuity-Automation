import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule } from '@angular/material/paginator';
import { IonicModule, PopoverController } from '@ionic/angular';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { BehaviorSubject, Observable } from 'rxjs';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';
import { MotionZoneMapComponent } from '../../components/motion-zone-map/motion-zone-map.component';
import { BaseReport } from '../../reports/base.report';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
import { SearchSelectComponent } from '../../shared/fields/search-select/search-select.component';
import { MotionZoneReportBll } from './motion-zone-report.bll';

@Component({
  standalone: true,
  selector: 'app-motion-zone-report',
  templateUrl: './motion-zone-report.page.html',
  styleUrls: ['./motion-zone-report.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatFormFieldModule,
    MatButtonModule,
    MatPaginatorModule,
    FloorMapComponent,
    MotionZoneMapComponent,
    NoDataFoundComponent
  ],
  providers: [ChartService, MotionZoneReportBll]
})
export class MotionZoneReportPage extends BaseReport implements OnInit {

  @ViewChild('searchSensor') searchSensor: any;

  isMobileDevice: boolean;
  isLoading$: Observable<boolean>;
  isResponseLoading$: Observable<boolean>;
  isExporting = false;
  panelOpenState = false;
  showToolTip = false;
  canManageSensor: boolean = false;

  //#endregion Data Variables And Declarations

  dropdownList = [];
  selectedItems = [];
  dropdownSettings = {};

  selectedSensor = "";

  areaList: any[] = [];
  sensorList: any[] = [];
  areaListObserver: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
  sensorListObserver: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: MotionZoneReportBll,
    public popoverController: PopoverController
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.dropdownSettings = {
      singleSelection: false,
      idField: 'AreaTypeId',
      textField: 'AreaTypeName',
      labelKey: 'AreaTypeName',
      selectAllText: 'All Area Types',
      unSelectAllText: 'All Area Types',
      itemsShowLimit: 3,
      allowSearchFilter: false,
      enableCheckAll: true,
      noDataAvailablePlaceholderText: 'No Data'
    };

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



  mouseleave(index) {
    this.showToolTip = false;
  }

  mouseover(index) {
    this.showToolTip = true;
  }
  async exportToExcel() {
    try {
      this.isExporting = true;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Motion Zone Report');

      // Add headers
      worksheet.columns = [
        { header: 'Motion Zone Map', key: 'motionZoneMap', width: 40 },
        { header: 'Building', key: 'building', width: 20 },
        { header: 'Floor', key: 'floor', width: 20 },
        { header: 'Area Name', key: 'areaName', width: 30 },
        { header: 'Area ID', key: 'areaId', width: 20 },
        { header: 'Motion Zone Names', key: 'motionZoneNames', width: 40 },
        { header: 'Sensor ID', key: 'sensorId', width: 20 },
        { header: 'Sensor Type', key: 'sensorType', width: 20 },
        { header: 'Mode', key: 'mode', width: 15 },
        { header: 'Interval', key: 'interval', width: 15 }
      ];

      // Style the header row
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };

      // Add data
      const areas = [...this.bll.filteredAreas];
      let rowNumber = 2; // Start from row 2 after headers

      for (const area of areas) {
        if (area.sensors && area.sensors.length > 0) {
          for (const sensor of area.sensors) {
            const motionZoneNames = area.motionZones
              .filter(zone => zone.SensorId == sensor.SensorId)
              .map(zone => zone.motionZoneName)
              .filter(zone => zone);

            // Add an empty row first
            worksheet.addRow({});

            // Add the motion zone map image first
            const mapImage = await this.getMotionZoneMapImage(area.id, sensor.SensorId);
            if (mapImage) {
              const imageId = workbook.addImage({
                base64: mapImage,
                extension: 'png',
              });

              const imagePosition = {
                tl: { col: 0, row: rowNumber - 1 },
                br: { col: 1, row: rowNumber }
              };
              worksheet.addImage(imageId, imagePosition as any);

              // Set row height to accommodate the image
              worksheet.getRow(rowNumber).height = 150;
            }

            // Now set the text data in the remaining columns
            const row = worksheet.getRow(rowNumber);
            row.getCell(2).value = this.bll.buildingName;
            row.getCell(3).value = this.bll.floorName;
            row.getCell(4).value = area.name;
            row.getCell(5).value = area.id;
            row.getCell(6).value = motionZoneNames.join(', ');
            row.getCell(7).value = sensor.SensorId;
            row.getCell(8).value = sensor.sensorTypeName;
            row.getCell(9).value = this.bll.getMode(area.id, sensor.SensorId);
            row.getCell(10).value = this.bll.getInterval(area.id, sensor.SensorId);

            rowNumber++;
          }
        }
      }

      // Auto-fit columns
      worksheet.columns.forEach(column => {
        if (column.width) {
          column.width = Math.min(column.width, 50); // Cap maximum width
        }
      });

      // Generate Excel file
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      saveAs(blob, 'Motion_Zone_Report.xlsx');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
    } finally {
      this.isExporting = false;
    }
  }


  private async getMotionZoneMapImage(areaId: string, sensorId: string): Promise<string | null> {
    try {
      // Get the motion zone map component for this area
      const mapComponent = await this.bll.getMotionZoneMapComponent(areaId, sensorId);
      if (!mapComponent) return null;

      // Convert the map canvas to base64 image
      const canvas = await mapComponent.getMapCanvas();
      if (!canvas) return null;
      return canvas.toDataURL('image/png').split(',')[1];
    } catch (error) {
      console.error('Error getting motion zone map image:', error);
      return null;
    }
  }

}
