import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, LoadingController } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { fromEvent } from 'rxjs';
import { HeatMapService } from '../../../services/heat-map/heatmap.service';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { BaseReport } from '../base.report';
import { HeatMapBll, TIME_USED } from './heatmap.bll';
import { MaterialModule } from './material.module';

@Component({
  standalone: true,
  selector: 'app-heat-map',
  templateUrl: './heatmap.page.html',
  styleUrls: ['./heatmap.page.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    MultiSelectComponent,
    MatDateRangeModule
  ],
  providers: [HeatMapService, HeatMapBll]
})
export class HeatMapPage extends BaseReport implements OnInit {

  tooltipHeatmap: number; // 0/1

  selectedIcon: string = 'clock';

  selectedLabelIcon: string = 'clock';

  formGroup: FormGroup;

  tempInF: boolean = true;

  selectedLabel: string = TIME_USED;

  selectedHighlight: string = TIME_USED;

  isResponseLoading: boolean;

  fullscreen: boolean;

  private refreshId: any;

  private isDownloadingPdf: boolean;

  isDownloadingPng: boolean;

  private loadingEl: HTMLIonLoadingElement;

  private isLoading: boolean;

  readonly labelByList: any[] = [
    { icon: 'clock', value: TIME_USED },
    { icon: 'average-hours', value: 'Avg. Hours/Day' },
    { icon: 'average-occupancy', value: 'Average Occupancy' },
    { icon: 'average-people', value: 'Avg. People/Peak' },
    { icon: 'sound', value: 'Sound' },
    { icon: 'light', value: 'Light' },
    { icon: 'temperature', value: 'Temperature' },
    { icon: 'humidity', value: 'Humidity' }
  ];

  get locationControl() {
    return this.formGroup.get('locationId');
  }

  get buildingControl() {
    return this.formGroup.get('buildingId');
  }

  get floorControl() {
    return this.formGroup.get('floorId');
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.isResponseLoading || this.isDownloadingPdf;
  }

  get canSearch(): boolean {
    return !this.isOperationRunning && this.bll.canSearch;
  }

  get fullHeight(): string {
    return `${window.innerHeight}px`;
  }

  constructor(
    private loader: LoadingController,
    private formBuilder: FormBuilder,
    public bll: HeatMapBll
  ) {
    super(bll);
  }

  async ngOnInit(): Promise<void> {

    this.createForm();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isResponseLoading$.subscribe(x => this.isResponseLoading = x));

    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      this.loadAssets(params);
    }));

    this.bll.storage.getReportsWeekdays().then((weekdays: string[]) => {
      const days = weekdays || this.bll.getWeekdays();
      this.bll.setWeekdays(days);
    });

    this.addFullscreenEventListeners();

    await this.bll.storage.getUser().then((res: any) => {
      if (res) {
        this.tempInF = res.unitOfTempInF == 1;
        if (this.tempInF) {
          this.bll.highlightByList[4] = { icon: 'temperature', value: 'Temperature', unit: '˚F', range: ['<=68', '69-72', '73-76', '>=77'] };
        } else {
          this.bll.highlightByList[4] = { icon: 'temperature', value: 'Temperature', unit: '˚C', range: ['<=20', '21-22', '23-24', '>=25'] };
        }
        this.bll.setUnitOfTemp(this.tempInF);
      }
    });
  }

  protected onDestroy(): void {
    if (this.refreshId) {
      clearInterval(this.refreshId);
    }
    super.onDestroy();
  }

  private addFullscreenEventListeners(): void {
    this.addSubscription(fromEvent(document, 'fullscreenchange', { capture: false })
      .subscribe((_event: any) => {
        if (this.isDestroyed) {
          return;
        }
        const mapResize = () => {
          const event = new CustomEvent('mapResize');
          window.dispatchEvent(event);
        };
        const docWithBrowsersExitFunctions = document as Document & {
          webkitIsFullScreen: any;
          mozFullScreen: any;
          msFullscreenElement: any;
        };
        if (!document.fullscreenElement && !docWithBrowsersExitFunctions.webkitIsFullScreen && !docWithBrowsersExitFunctions.mozFullScreen && !docWithBrowsersExitFunctions.msFullscreenElement) {
          this.fullscreen = false;
          this.bll.setFullscreen(false);
          const to = setTimeout(() => {
            if (this.isDestroyed) {
              return;
            }
            clearTimeout(to);
            mapResize();
          }, 100);
        } else {
          mapResize();
        }
      }));
  }

  private loadAssets(params: any): void {
    this.bll.loadSensorAssets().then(() => {
      const assets = this.bll.assets;
      if (params.areaTypes && params.locationId) {
        const location_param = assets?.locations.find((x: any) => x.locationId == params.locationId);
        const building_param = assets?.buildings.find((x: any) => x.buildingId == params.buildingId);
        const floor_param = assets?.floors.find((x: any) => x.floorId == params.floorId);
        if (!location_param || !building_param || !floor_param) {
          return;
        }
        this.bll.selectedLocation = params.locationId;
        this.locationControl.setValue(params.locationId);
        this.bll.selectedBuilding = params.buildingId;
        this.buildingControl.setValue(params.buildingId);
        this.bll.selectedFloors.push(floor_param);
        this.bll.updateSelectedFloors(this.bll.selectedFloors);
        const startDate = params.startDate;
        const endDate = params.endDate;
        this.setDateRange(startDate, endDate);
        this.onSearch();
      } else if (params.floorIds) {
        const floorIds: string[] = params.floorIds.toString().split(',');
        if (!floorIds.length) {
          return;
        }
        const f = this.bll.allAssets.data.find((x: any) => x.floorId == floorIds[0]);
        const location_param = assets?.locations.find((x: any) => x.locationId == f.locationId);
        const building_param = assets?.buildings.find((x: any) => x.buildingId == f.buildingId);
        const floor_params = assets?.floors.filter((x: any) => floorIds.includes(x.floorId));
        if (!location_param || !building_param || !floor_params.length) {
          return;
        }
        this.bll.selectedLocation = f.locationId;
        this.locationControl.setValue(f.locationId);
        this.bll.selectedBuilding = f.buildingId;
        this.buildingControl.setValue(f.buildingId);
        this.bll.floorsData = [];
        this.bll.selectedFloors = floor_params;
        this.bll.updateSelectedFloors(this.bll.selectedFloors);
        const startDate = params.startDate;
        const endDate = params.startDate;
        this.setDateRange(startDate, endDate);
        this.bll.neighborhoodIds = [params.neighborhoodId];
        this.onSearch();
      } else if (params.floorId) {
        const f = this.bll.allAssets.data.find((x: any) => x.floorId == params.floorId);
        const location_param = assets?.locations.find((x: any) => x.locationId == f.locationId);
        const building_param = assets?.buildings.find((x: any) => x.buildingId == f.buildingId);
        const floor_param = assets?.floors.find((x: any) => x.floorId == f.floorId);
        if (!location_param || !building_param || !floor_param) {
          return;
        }
        this.bll.selectedLocation = f.locationId;
        this.locationControl.setValue(f.locationId);
        this.bll.selectedBuilding = f.buildingId;
        this.buildingControl.setValue(f.buildingId);
        this.bll.floorsData = [];
        this.bll.selectedFloors = [floor_param];
        this.bll.updateSelectedFloors(this.bll.selectedFloors);
        const startDate = params.startDate;
        const endDate = params.startDate;
        this.setDateRange(startDate, endDate);
        this.onSearch();
      } else {
        this.bll.storage.getReportsData().then((data: any) => {
          if (data) {
            const storage_location = assets?.locations.find((x: any) => x.locationId === data.location?.locationId);
            if (!storage_location) {
              return;
            }
            this.locationControl.setValue(storage_location.locationId);
            this.bll.selectedLocation = storage_location.locationId;
            const storage_building = assets?.buildings.find((x: any) => x.buildingId === data.building?.buildingId);
            if (!storage_building) {
              return
            }
            this.buildingControl.setValue(storage_building.buildingId);
            this.bll.selectedBuilding = storage_building.buildingId;
          }
        });
      }
    });
  }

  private setDateRange(startDate: any, endDate: any): void {
    this.bll.dateSelection = { startDate: this.dayjs(startDate), endDate: this.dayjs(endDate) };
    this.bll.dateRange.from = startDate;
    this.bll.dateRange.to = endDate;
  }

  private setSelectedIcon(): void {
    this.bll.highlightByList.forEach(highlight => {
      if (this.selectedHighlight) {
        if (this.selectedHighlight === highlight.value) {
          this.selectedIcon = highlight.icon;
        }
      }
    });
  }

  private setSelectedLabelIcon(): void {
    this.labelByList.forEach(label => {
      if (this.selectedLabel) {
        if (this.selectedLabel === label.value) {
          this.selectedLabelIcon = label.icon;
        }
      }
    });
  }

  private createForm(): void {
    this.formGroup = this.formBuilder.group({
      locationId: [{ value: '', disabled: false }],
      buildingId: [{ value: '', disabled: false }],
      floorId: [{ value: '', disabled: false }],
    });
    this.bll.setHeatMapForm(this.formGroup);
    this.locationControl.valueChanges.subscribe(value => {
      const event = { detail: { value } };
      this.bll.onLocationChanged(event);
    });
    this.buildingControl.valueChanges.subscribe(value => {
      const event = { detail: { value } };
      this.bll.onBuildingChanged(event);
    });
    this.floorControl.valueChanges.subscribe(value => {
      const event = { detail: { value } };
      this.bll.onFloorsSelected(event);
    });
  }

  deleteFloorData(i: number): void {
    if (this.isDestroyed) {
      return;
    }
    if (this.fullscreen) {
      this.toggleFullscreen(i);
      const to = setTimeout(() => {
        if (this.isDestroyed) {
          return;
        }
        clearTimeout(to);
        const container = document.getElementById('container' + i);
        this.bll.deleteFloorData(i);
        container.remove();
      }, 1000);
    } else {
      const container = document.getElementById('container' + i);
      this.bll.deleteFloorData(i);
      container.remove();
    }
  }

  toggleFullscreen(i: number): void {
    if (this.isDestroyed) {
      return;
    }
    const div = document.getElementById('container' + i);
    if (this.fullscreen) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      this.fullscreen = false;
      this.bll.setFullscreen(false);
    } else {
      this.fullscreen = true;
      this.bll.setFullscreen(true);
      if (div.requestFullscreen) {
        div.requestFullscreen();
      }
      const map = document.getElementById('map' + i);
      map.style.height = '100%';
      div.style.display = 'block';
    }
  }

  mouseleave(): void {
    this.tooltipHeatmap = 0;
  }

  mouseover(): void {
    this.tooltipHeatmap = 1;
  }

  labelChange(param: any): void {
    this.selectedLabel = param.value;
    this.bll.onLabelChange(this.selectedLabel);
    this.setSelectedLabelIcon();
  }

  highlightChange(param: any): void {
    this.selectedHighlight = param.value;
    this.bll.onHighlightChange(this.selectedHighlight);
    this.setSelectedIcon();
  }

  private async presentLoading(): Promise<void> {
    this.loadingEl = await this.loader.create({
      message: 'Downloading...',
      spinner: 'crescent',
      translucent: true,
      cssClass: 'custom-loading'
    });
    await this.loadingEl.present();
  }

  private async dismissLoading(): Promise<void> {
    if (this.loadingEl) {
      await this.loadingEl.dismiss();
    } else {
      this.loader.dismiss();
    }
  }

  async exportFloorPlan(i: number): Promise<void> {
    if (this.isDownloadingPng) {
      return;
    }
    this.isDownloadingPng = true;
    if (!this.fullscreen) {
      await this.presentLoading();
    }
    this.bll.downloadPng(i, () => {
      if (this.isDestroyed) {
        return;
      }
      this.isDownloadingPng = false;
      if (!this.fullscreen) {
        this.dismissLoading();
      }
      this.bll.showMessage('Floor plan downloaded');
    });
  }

  exportToPdf(): void {
    if (this.isDownloadingPdf) {
      return;
    }
    this.isDownloadingPdf = true;

    // Inside timeout to release the button click event
    const to = setTimeout(async () => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const filters = document.getElementById('filters');
        const mapHeader = document.getElementById('mapHeader');

        const image = 'PNG';
        const alias = undefined;
        const compression = 'MEDIUM';

        const filterSize = filters.offsetWidth;
        const mapHeaderSize = mapHeader.offsetWidth;
        const dataUrl1 = await htmlToImage.toPng(filters, { quality: 1, width: filterSize, height: filterSize });
        const dataUrl2 = await htmlToImage.toPng(mapHeader, { quality: 1, width: mapHeaderSize, height: mapHeaderSize });
        const pdf = new jsPDF('l', 'cm', 'a4', true);
        const pageWidth = pdf.internal.pageSize.width;
        pdf.text('Heat Map', (pageWidth / 2) - 1.5, 1, null, { fontSize: 16, bold: true });
        pdf.addImage(dataUrl1, image, 0, 2, pageWidth, pageWidth, alias, compression);
        pdf.addImage(dataUrl2, image, .7, 13.5, pageWidth - 1.4, pageWidth - 1.4, alias, compression);

        const len = this.bll.floors.length;
        for (let i = 0; i < len; i++) {
          if (this.isDestroyed) {
            return;
          }
          const el = document.getElementById('container' + i);
          if (!el) {
            return;
          }
          pdf.addPage();
          const imgWidthPx = el.offsetWidth; // in px
          const imgHeightPx = el.scrollHeight; // in px
          const imgWidthCm = pageWidth; // in cm
          const imgHeightCm = ((imgHeightPx * imgWidthCm) / imgWidthPx); // in cm
          const dataUrl = await htmlToImage.toPng(el, { quality: 1, width: imgWidthPx, height: imgHeightPx });
          pdf.addImage(dataUrl, image, 1, 1, imgWidthCm - 2, imgHeightCm - 2, alias, compression);
        }

        pdf.save('Heat Map.pdf', { returnPromise: true })
          .catch((err: any) => {
            console.error(err.message);
          })
          .finally(() => this.isDownloadingPdf = false);
      } catch (err: any) {
        console.error(err.message);
      } finally {
        this.isDownloadingPdf = false;
        clearTimeout(to);
      }
    });
  }

  onSearch(): void {
    if (this.isResponseLoading) {
      return;
    }
    this.bll.onSearch();
  }

  makeHexColorDarker(hexColor: string): string {
    const hex = hexColor.replace(/^#/, '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    // Make the color deeper by decreasing each component by 40
    const deeperR = Math.max(0, r - 80).toString(16).padStart(2, '0').toUpperCase();
    const deeperG = Math.max(0, g - 80).toString(16).padStart(2, '0').toUpperCase();
    const deeperB = Math.max(0, b - 80).toString(16).padStart(2, '0').toUpperCase();

    return `#${deeperR}${deeperG}${deeperB}`;
  }

}
