import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { PopoverController } from '@ionic/angular';
import { Option } from '../../views/shared/models/options';
import { BaseReport } from '../reports/base.report';
import { ImageFileComponent } from '../shared/fields/img-file/img-file.component';
import { SearchSelectComponent } from '../shared/fields/search-select/search-select.component';
import { CurrentOccupancyMapBll } from './current-occupancy-map.bll';
import { LayerData, MapConfig, WayfinderConfig } from './current-occupancy-map.model';

@Component({
  standalone: true,
  selector: 'app-current-occupancy-map',
  templateUrl: './current-occupancy-map.page.html',
  styleUrls: ['./current-occupancy-map.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    ImageFileComponent
  ],
  providers: [CurrentOccupancyMapBll]
})
export class CurrentOccupancyMapPage extends BaseReport implements OnInit {

  isLoading: boolean = true;

  busy: boolean = true;

  mapId: string;

  config: WayfinderConfig;

  uniqueAmenities: Option[] = [];

  uniqueAreaTypes: Option[] = [];

  private refreshMap: any;

  private popoverOpening: boolean;

  get map(): MapConfig {
    return this.bll.mapConfig;
  }

  get bgColor(): string {
    return this.config?.bgColor || 'white';
  }

  get buttonColor(): string {
    return this.config?.buttonColor || 'grey';
  }

  get fontColor(): string {
    return this.config?.fontColor || '#333';
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  constructor(
    private popoverController: PopoverController,
    public bll: CurrentOccupancyMapBll
  ) {
    super(bll)
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));

    this.mapId = this.bll.route.snapshot.queryParamMap.get('mapId');
    this.init();

    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      const mapId = params.mapId;
      if (!mapId || mapId == this.mapId) {
        return;
      }
      this.stopSubscription('areaColorsSub');
      this.stopAutoRefresh();
      this.mapId = mapId;
      this.init();
    }));

    this.applyConfig(); // apply default config

    this.addSubscription(this.bll.config$.subscribe((config: WayfinderConfig) => {
      this.config = config;
      this.applyConfig();
      this.setupAutoRefresh();
    }));

    // Subscribe to map data changes to update amenities
    this.addSubscription(this.bll.layers$.subscribe(layers => {
      if (layers) {
        this.updateUniqueAmenities(layers);
        this.updateUniqueAreaTypes(layers);
      }
    }));
  }

  private init(): void {
    this.bll.loadConfig(this.mapId);
    this.bll.loadMapDetail(this.mapId);
  }

  private applyConfig(): void {
    if (!this.config) {
      this.config = {
        MapId: this.mapId,
        logoImage: '/assets/logos/avuity-logo2.png',
        logoImageType: '',
        bgColor: 'white',
        buttonColor: 'grey',
        fontColor: '#333',
        showResRooms: '1',
        showCapacity: '1',
        showAmenities: '1',
        showAreaTypes: '1'
      };
    }
    document.documentElement.style.setProperty('--font-color', this.fontColor);
    document.documentElement.style.setProperty('--button-color', this.buttonColor);
  }

  private updateUniqueAmenities(layers: LayerData[]) {
    const allAmenities = layers.reduce((acc, layer) => {
      return acc.concat(layer.amenities || []);
    }, []);
    const amenities = Array.from(new Set(allAmenities.map(a => a.AmenityId)))
      .map(id => allAmenities.find(a => a.AmenityId === id));
    this.uniqueAmenities = amenities.map(amenity => ({
      value: amenity.AmenityId,
      name: amenity.AmenityName
    }));
  }

  private updateUniqueAreaTypes(layers: LayerData[]) {
    const allAreaTypes = layers.reduce((acc, layer) => {
      if (layer.areaTypeName && !acc.some(type => type.value === layer.AreaTypeId)) {
        acc.push({
          value: layer.AreaTypeId.toString(),
          name: layer.areaTypeName
        });
      }
      return acc;
    }, []);
    this.uniqueAreaTypes = allAreaTypes;
  }

  async openSearchSelect(event: any): Promise<void> {
    if (!this.bll.areas?.length) {
      return;
    }
    if (this.popoverOpening) {
      return;
    }
    this.popoverOpening = true;
    try {
      this.stopEvent(event);
      this.looseFocus();
      const popover = await this.popoverController.create({
        component: SearchSelectComponent,
        event,
        cssClass: 'select-search-popover',
        componentProps: {
          items: this.bll.areas.map(room => ({
            id: room.AreaId,
            name: room.areaName
          })),
          hasGroup: false
        }
      });
      await popover.present();
      const { data } = await popover.onDidDismiss();
      if (!data) {
        return;
      }
      this.bll.filter.area = data.name;
      this.bll.applyFilters();
    } finally {
      this.popoverOpening = false;
    }
  }

  private setupAutoRefresh(): void {
    if (this.refreshMap) {
      return;
    }
    this.refreshMap = setInterval(() => {
      if (this.isDestroyed) {
        return;
      }
      if (this.isOperationRunning) {
        return;
      }
      this.bll.refreshMap();
    }, 1000 * 60); // 1 minute
  }

  private stopAutoRefresh() {
    if (this.refreshMap) {
      clearInterval(this.refreshMap);
      delete this.refreshMap;
    }
  }

  protected onDestroy(): void {
    this.stopAutoRefresh();
    super.onDestroy();
  }

  // Trigger manual reset of view and refresh occupancy layers
  onResetView(): void {
    if (this.isOperationRunning) {
      return;
    }
    this.bll.resetView();
    this.bll.refreshMap();
  }

}
