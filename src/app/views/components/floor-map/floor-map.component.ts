import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { getCenter } from 'ol/extent';
import { defaults, DragRotateAndZoom as RotateAndZoom } from 'ol/interaction';
import ImageLayer from 'ol/layer/Image';
import Vector from 'ol/layer/Vector';
import Map from 'ol/Map';
import Projection from 'ol/proj/Projection';
import Static from 'ol/source/ImageStatic';
import View from 'ol/View';
import { ApiService } from '../../../services/api/api.service';
import { addSensorMarkers, createFeatureLabelStyle, DEFAULT_COLOR_FEATURE, drawArea, LABEL_OVERLAY, makeVectorLayerSource, OVERLAY } from '../../../utils/map';

@Component({
  standalone: true,
  selector: 'floor-map',
  templateUrl: './floor-map.component.html',
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class FloorMapComponent implements AfterViewInit, OnDestroy {

  @Input() title: string;
  @Input() mapId: string;
  @Input() areaId: string;
  @Input() floorId: number;
  @Input() mapData: any;
  @Input() sensorZones: any[];
  @Input() params: any = { style: { width: '100%', height: '330px' } };
  @Output() map: any;
  @Output() onInitMap: EventEmitter<any> = new EventEmitter();

  constructor(private api: ApiService) {
    // noop
  }

  async ngAfterViewInit(): Promise<void> {
    if (!this.mapData) {
      this.mapData = await this.getMapData(this.floorId);
    }

    if (this.mapData.map?.floorplanImg) {
      let layers = [];
      this.mapData.layers.forEach(layer => {
        let area = this.mapData.areas.find(area => area.AreaId == layer.AreaId)
        if (area) {
          layer = { ...area, ...layer };
        }
        layers.push(layer);

      });

      this.params = {
        el: this.mapId,
        layers: layers,
        areas: this.mapData.areas,
        baseImageUrl: this.mapData.map.floorplanImg,
        mapWidth: this.mapData.map.mapWidth / this.mapData.map.mapScale,
        mapHeight: this.mapData.map.mapHeight / this.mapData.map.mapScale,
        iconImage: [],
        markerImageUrl: '../assets/icons/png/marker.png',
        nodeImageUrl: '../assets/icons/png/marker.png',
        showLabel: true,
        style: { width: '100%', height: '330px' },
        ...this.params, // Merge default values with this.params
      };
      this.map = FloorMap(this.params);

      if (this.areaId) {
        drawArea(this.map, this.areaId);
      }

      if (this.sensorZones && this.sensorZones.length > 0) {
        addSensorMarkers(this.map, this.sensorZones.map(item => item.SensorId));
      }

      this.onInitMap.emit({ map: this.map });
      const to = setTimeout(() => {
        clearTimeout(to);
        if (!this.map) {
          return;
        }
        this.map.resizeMap();
      }, 1000);
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.destroy();
    }
  }

  getMapData(floorId: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.api
        .get(`map/get-all-map-data?floorId=${floorId}`)
        .subscribe({
          next: (response: any) => {
            resolve(response);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                reject(error);
              default:
                reject(error);
            }
          }
        });
    });
  }

}

function FloorMap({ el,
  layers = [],
  areas = [],
  layersCreateCbFn = null,
  baseImageUrl,
  iconImage,
  mapWidth,
  mapHeight,
  markerImageUrl,
  nodeImageUrl,
  showLabel = false,
  showControls = true
}) {
  const crs = 'EPSG:4326';
  const extent = [0, 0, mapWidth, mapHeight];
  const center = getCenter(extent);
  const projection = new Projection({
    code: crs,
    extent: extent,
    units: 'pixels'
  });

  const vectorSource = makeVectorLayerSource({ layers, iconImage, markerImageUrl, nodeImageUrl, cbFn: layersCreateCbFn });

  const vectorLayer = new Vector({
    source: vectorSource,
    style: function (feature) {
      if (showLabel) {
        DEFAULT_COLOR_FEATURE.setText(createFeatureLabelStyle(feature));
      }
      return DEFAULT_COLOR_FEATURE;
    }
  });

  const imgLayer = new ImageLayer({
    source: new Static({
      url: baseImageUrl,
      projection: projection,
      imageExtent: extent,
    })
  });

  const DragRotateAndZoom = defaults({ doubleClickZoom: false }).extend([new RotateAndZoom()]);
  const map: any = new Map({
    target: el,
    layers: [imgLayer, vectorLayer],
    interactions: DragRotateAndZoom,
    controls: showControls ? undefined : [],
    //controls: new ol.control.defaults().extend([new ol.control.FullScreen()]),
    // controls: new ol.control.defaults().extend([new ol.control.FullScreen(), new RotateNorthControl()]),
    view: new View({
      projection: projection,
      center: center,
      zoom: 1.5,
      maxZoom: 6,
      minZoom: 0.25,
      rotation: 0,
    }) //end view
  }); //end map

  map.addOverlay(LABEL_OVERLAY);

  // const snap = new ol.interaction.Snap({
  //     source: vectorSource
  // });
  // map.addInteraction(snap);

  map.addOverlay(OVERLAY);
  /*if (popup && (popup.show || popup.text.length > 0)) {
  const select = showOverlay(popup.text, popup.cbFn);
  map.addInteraction(select);
  map.on('click', function () {
  select.getFeatures().clear();
  OVERLAY_CLOSER.click();
  })
  }*/

  map.resizeMap = function () {
    map.getView().fit(extent, { constrainResolution: false, padding: [10, 10, 10, 10] });
  }

  map.resizeMap();

  map.destroy = function () {
    map?.disposeInternal();
  };

  return map;
}
