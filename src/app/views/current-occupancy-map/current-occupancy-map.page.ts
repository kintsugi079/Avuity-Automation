import { Component, OnDestroy, OnInit } from '@angular/core';
import { CurrentOccupancyMapBll } from './current-occupancy-map.bll';
import { SearchSelectComponent } from '../shared/fields/search-select/search-select.component';
import { BaseReport } from '../reports/base.report';
import { ActivatedRoute } from '@angular/router';
import { Area, Amenity, Layer, LayerData, AreaType, MapConfig, WayfinderConfig } from './current-occupancy-map.model';
import { Option } from '../../views/shared/models/options';
import { PopoverController } from '@ionic/angular';

@Component({
  standalone: false,
  selector: 'app-current-occupancy-map',
  templateUrl: './current-occupancy-map.page.html',
  styleUrls: ['./current-occupancy-map.page.scss'],
  providers: [CurrentOccupancyMapBll]
})
export class CurrentOccupancyMapPage extends BaseReport implements OnInit {

  mapConfig: MapConfig;

  wayFinderConfig: WayfinderConfig; 
  
  mapId: string = null;

  floorId: string = null;

  uniqueAmenities: Option[] = [];

  uniqueAreaTypes: Option[] = [];

  private refreshMap: any;

  constructor(
    public bll: CurrentOccupancyMapBll,
    private route: ActivatedRoute,
    public popoverController: PopoverController
  ) {
    super(bll)
  }

  ngOnInit() {
    this.addSubscription(this.route.queryParams.subscribe(async params => {
      this.mapId = params.mapId;
      this.mapConfig = await this.bll.loadMapDetail(this.mapId);
      this.floorId =  this.mapConfig.FloorId;
      this.wayFinderConfig  = await this.bll.loadWayfinderConfig(params.mapId);
      if(this.wayFinderConfig){
        document.documentElement.style.setProperty('--bg-color', this.wayFinderConfig.bgColor);
        document.documentElement.style.setProperty('--button-color', this.wayFinderConfig.buttonColor);
        document.documentElement.style.setProperty('--font-color', this.wayFinderConfig.fontColor);
      }else{
        document.documentElement.style.setProperty('--bg-color', 'white');
        document.documentElement.style.setProperty('--button-color', 'grey');
        document.documentElement.style.setProperty('--font-color', '#333');
        this.wayFinderConfig = {
          MapId: this.mapId,
          floorId: this.floorId,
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
      this.autoRefreshMap();
    }));

    // Subscribe to map data changes to update amenities
    this.addSubscription(this.bll.layers$.subscribe(layers => {
      if (layers) {
        this.updateUniqueAmenities(layers);
        this.updateUniqueAreaTypes(layers);
      }
    }));
  }

  private updateUniqueAmenities(layers: LayerData[]) {
    const allAmenities = layers.reduce((acc, layer) => {
      return acc.concat(layer.amenities || []);
    }, []);
    let amenities = Array.from(new Set(allAmenities.map(a => a.AmenityId)))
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

  async openSearchSelect(event: any) {
    const popover = await this.popoverController.create({
      component: SearchSelectComponent,
      event: event,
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
    this.bll.filter.area = data.name;
    this.bll.applyFilters();
  }
  
  private autoRefreshMap(): void {
    this.refreshMap = setInterval(() => {
      if (this.isDestroyed) {
        return;
      }
      this.bll.refreshMap();
    }, 1000 * 60); // 1 minute
  }


  protected onDestroy(): void {
    if (this.refreshMap) {
      clearInterval(this.refreshMap);
    }
    super.onDestroy();
  }
}
