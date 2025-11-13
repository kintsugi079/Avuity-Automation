import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Router } from '@angular/router';
import { IonicModule, ModalController } from '@ionic/angular';
import { Overlay } from 'ol';
import { FullScreen, defaults as controlDefaults } from 'ol/control';
import { getCenter } from 'ol/extent';
import Feature from 'ol/Feature';
import { GeoJSON } from 'ol/format';
import { LineString, Point } from 'ol/geom';
import { DragRotateAndZoom as RotateAndZoom, Snap, defaults } from 'ol/interaction';
import ImageLayer from 'ol/layer/Image';
import Vector from 'ol/layer/Vector';
import Map from 'ol/Map';
import Projection from 'ol/proj/Projection';
import { Vector as VectorSource } from 'ol/source';
import Static from 'ol/source/ImageStatic';
import { Icon, Stroke, Style } from 'ol/style';
import View from 'ol/View';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';
import { CustomControl, DEFAULT_COLOR_FEATURE, DRAW_CONTROL, OVERLAY, createFeatureLabelStyle, enableEditMode, makeVectorLayerSource } from '../../../utils/map';
import { MaterialModule } from '../../admin/technology/sensors/material.module';
import { MotionZoneEditComponent } from '../../monitoring/motion-zone-report/motion-zone-edit/motion-zone-edit.component';
import { MatButtonModule } from '@angular/material/button';

@Component({
  standalone: true,
  selector: 'motion-zone-map',
  templateUrl: './motion-zone-map.component.html',
  styleUrls: ['./motion-zone-map.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatFormFieldModule,
    MatButtonModule
  ]
})
export class MotionZoneMapComponent implements OnInit, AfterViewInit, OnDestroy {

  @Input() sensorId: string;
  @Input() areaId: string;
  @Input() areaMotionZoneId: string;
  @Output() onSaveMotionZone: EventEmitter<any> = new EventEmitter();
  @Output() onLoadSensorConfig: EventEmitter<any> = new EventEmitter();
  @Input() areas: any[];
  @Input() viewOnly: boolean = false;
  @Input() MOTIONZONE_MAP_DEBUG_ENABLED: boolean = false;
  @Input() imageCapturedAt: string = '';

  map: any;
  mapId: string;
  geometry;
  motionZone;
  selected;
  private markers: Feature[] = []; // Array to hold multiple markers
  private mapHeight: number; // Store the map height
  private mapWidth: number; // Store the map width

  motionZoneMapDebug: boolean = false;
  coordinateInput: string;
  markerCoordinates: { x: number, y: number }[] = [];

  getMarkers(): Feature[] {
    return this.markers;
  }

  constructor(
    private router: Router,
    private api: ApiService,
    private toast: ToastService,
    private modalController: ModalController
  ) {
    // noop
  }

  ngOnInit(): void {
    this.mapId = 'sensor-mapping-' + this.sensorId.replace(/:/g, '-') + this.areaId;
    this.areas = [...this.areas];
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.destroy();
    }
  }

  async ngAfterViewInit() {
    this.initMap();

    // Register this component with the sensor object
    if (this.areas) {
      const area = this.areas.find(a => a.id === this.areaId);
      if (area) {
        const sensor = area.sensors.find(s => s.SensorId === this.sensorId);
        if (sensor) {
          sensor.motionZoneMapComponent = this;
        }
      }
    }
  }

  async initMap() {

    if (this.map) {
      this.map.setTarget(null);
    }

    let mapData: any = {};
    mapData = await getSensorConfiguration(this.api, this.sensorId);

    let data = { sensorId: this.sensorId, areaId: this.areaId, config: mapData };
    this.onLoadSensorConfig.emit(data);


    let mapWidth = 640, mapHeight = 480;
    if (mapData.vuaiSensor) {
      mapWidth = 800;
      mapHeight = 600;
    }
    if (mapData.vuaiSensor && this.sensorId && this.sensorId.toLowerCase().startsWith('ba:ba:c2')) {
      mapWidth = 1024;
      mapHeight = 768;
    }

    this.mapHeight = mapHeight; // Set the map height
    this.mapWidth = mapWidth; // Set the map width

    if (mapData.sensorConfig && mapData.sensorConfig.image) {
      this.map = MotionZoneMap({
        el: this.mapId,
        sensorId: this.sensorId,
        areaId: this.areaId,
        layers: mapData.layerGroup,
        rotation: 0,
        layersCreateCbFn: this.layersCreateCbFn,
        baseImageUrl: 'data:image/jpeg;base64,' + mapData.sensorConfig?.image,
        iconImage: '',
        mapWidth: mapWidth,
        mapHeight: mapHeight,
        markerImageUrl: '../assets/icons/png/marker.png',
        nodeImageUrl: '../assets/icons/png/marker-reactive.png',
        editOptions: {
          enabled: true,
          onSaveCB: this.showEditDialog.bind(this),
          contextMenuList: this.viewOnly ? [] : ['edit', 'scale', 'clone', 'save']
          // contextMenuList: ['edit', 'save', 'delete', 'clone', 'drag']
        },
        drawControls: this.viewOnly ? [] : [
          DRAW_CONTROL.POLYGON,
          DRAW_CONTROL.RECTANGLE,
          // DRAW_CONTROL.MARKER,
        ],
        cbOnSelect: null,
        showLabel: false,
        resized: true,
        createNewOverLay: false
      });

      if (mapData?.sensorConfig?.mode == 3 || mapData?.sensorConfig?.mode == 6) {
        this.map.addDoorLine(mapData.sensorConfig);
      }

      this.addMarkerClickListener();

      const to = setTimeout(() => {
        clearTimeout(to);
        if (!this.map) {
          return;
        }
        this.map.resizeMap();
      }, 1000);
    }
  }


  layersCreateCbFn() {

  }

  async showEditDialog(feature) {
    feature.unset('interactions');
    const writer = new GeoJSON();
    const geoJsonFeature = JSON.parse(writer.writeFeature(feature));
    delete geoJsonFeature.properties;
    //await motionZoneApp.load();
    this.geometry = geoJsonFeature;
    this.motionZone = feature.get('layer') || {};

    let availableZones: any = {};
    availableZones = await getAvailableZones(this.api, this.sensorId, this.motionZone?.MotionZoneId);
    this.areas = availableZones.availableZones;

    let motionZoneAreaId = '';
    if (this.areas) {
      this.areas.forEach(area => {
        if (area.MotionZoneId == this.motionZone?.MotionZoneId) {
          motionZoneAreaId = area.id;
          this.areaId = area.id;
        }
      });
    }

    const modal = await this.modalController.create({
      component: MotionZoneEditComponent,
      canDismiss: true,
      componentProps: {
        sensorId: this.sensorId,
        areaId: motionZoneAreaId,
        motionZoneId: this.motionZone?.MotionZoneId,
        motionZoneName: this.motionZone?.motionZoneName,
        geometry: this.geometry,
        areas: this.areas,
        associatedAreas: availableZones.associatedAreas,
        onSaveMotionZone: this.afterSaveMotionZone.bind(this)
      }
    });

    modal.onDidDismiss().then(((data) => {
      //this.onSaveMotionZone.emit(data);
    }).bind(this));
    modal.present();

    /*const area = this.areas.find(e => e.MotionZoneId == this.motionZone.MotionZoneId);
    if (feature.get('layer').hasOwnProperty('MotionZoneId')) {
        this.motionZone.AreaId = area && area.AreaId || '';
    } else {
        this.motionZone.AreaId = '0';
    }
    this.selected = area;
    this.feature = feature;
    this.editForm = {motionZoneId : this.motionZone.MotionZoneId,  motionZoneName: this.motionZone.motionZoneName, areaId: this.motionZone.AreaId};
    this.$modals['editModal'+this.sensorId.replace(/:/g, '-')+this.areaId].$show();*/

  }

  afterSaveMotionZone(params) {
    this.initMap();
    this.onSaveMotionZone.emit(params);
  }

  setCoordinate(coordinates: { x: number, y: number }) {
    if (!this.map) {
      console.warn('Map is not initialized');
      return;
    }

    const mapCoordinates = [coordinates.x, this.mapHeight - coordinates.y];

    this.map.getView().setCenter(mapCoordinates);

    // Create and set marker
    const marker = new Feature({
      geometry: new Point(mapCoordinates),
      data: { x: coordinates.x, y: coordinates.y }
    });

    marker.setStyle(new Style({
      image: new Icon({
        src: '../assets/icons/png/marker.png',
        scale: 0.8,
        anchor: [0.5, 1]
      })
    }));

    const vectorSource = this.map.getLayers().item(1).getSource(); // Assumes the vector layer is the second layer
    vectorSource.addFeature(marker);

    this.markers.push(marker); // Store the marker in the array

    // Add click interaction for popup
    this.addMarkerClickListener();

    // Center the view back to the original position
    this.centerMap();
  }

  addMarkerClickListener() {
    if (!this.map) {
      console.warn('Map is not initialized');
      return;
    }

    // Create a popup element
    const popupElement = document.createElement('div');
    popupElement.id = 'popup';
    popupElement.style.position = 'absolute';
    popupElement.style.backgroundColor = '#ffffff';
    popupElement.style.padding = '20px';
    popupElement.style.border = '1px solid #e0e0e0';
    popupElement.style.borderRadius = '8px';
    popupElement.style.boxShadow = '0px 4px 15px rgba(0, 0, 0, 0.1)';
    popupElement.style.display = 'none';
    popupElement.style.zIndex = '1000'; // Ensure it appears above other elements
    popupElement.style.transition = 'opacity 0.3s ease-in-out, transform 0.3s ease-in-out';
    popupElement.style.minWidth = '200px';

    document.body.appendChild(popupElement);

    // Create an overlay for the popup
    const popupOverlay = new Overlay({
      element: popupElement,
      positioning: 'bottom-center',
      stopEvent: false,
      offset: [0, -10],
    });
    this.map.addOverlay(popupOverlay);

    // Add a single click event to the map
    this.map.on('singleclick', (evt) => {
      const features = this.map.getFeaturesAtPixel(evt.pixel);

      if (features.length) {
        const feature = features[0];
        const markerData = feature.get('data'); // Retrieve marker data stored in the marker
        const layerData = feature.get('layer'); // Retrieve layer data stored in the layer

        if (markerData !== undefined) {
          // Format the data as a JSON string
          const jsonString = JSON.stringify(markerData);

          // Set the content and position of the popup
          popupElement.innerHTML = jsonString;
          popupOverlay.setPosition(feature.getGeometry().getCoordinates());
          popupElement.style.display = 'block';
        }
        else if (layerData !== undefined) {
          const motionZoneName = layerData?.motionZoneName || '';

          // Set the content and position of the popup
          popupElement.innerHTML = `Name: ${motionZoneName}`;
          popupOverlay.setPosition(evt.coordinate);
          popupElement.style.display = 'block';
        }
        else {
          popupElement.style.display = 'none';
        }
      } else {
        popupElement.style.display = 'none';
      }
    });
  }

  applyCoordinates() {
    // Try to parse the JSON input from the textbox
    try {
      const coordinatesArray = JSON.parse(this.coordinateInput);

      if (Array.isArray(coordinatesArray)) {
        this.clearCoordinate(this.coordinateInput);

        // Initialize an array to hold transformed coordinates
        const transformedCoordinates: { x: number; y: number }[] = [];

        // Loop through the coordinatesArray and transform the values
        coordinatesArray.forEach(coord => {
          transformedCoordinates.push({
            x: coord.x,
            y: coord.y,
          });
        });

        // Convert the transformedCoordinates array to a JSON string
        const jsonCoordinates = JSON.stringify(transformedCoordinates);

        const url = 'sensor-configuration/check-inside';
        const formData = new FormData();
        formData.append('SensorId', this.sensorId);
        formData.append('coordinates', jsonCoordinates);
        formData.append('height', this.mapHeight.toString());

        // API call to check-inside
        this.api.post(url, formData)
          .subscribe({
            next: (data: any) => {

              // Loop through the coordinates and pass each to setCoordinate
              coordinatesArray.forEach(coord => {
                this.setCoordinate(coord);
              });

              let showStatusText = '';

              // Accessing the 'items' property in the response data
              const items = data.items;

              Object.entries(items).forEach(([zone, statuses]) => {
                if (Array.isArray(statuses)) {
                  const array = items[zone];
                  const coordinateString = array.length > 0 ? array.join(', ') : 'None';

                  showStatusText += `<p class="text-gray-800 font-medium text-sm py-1 group-by">Zone <strong>${zone}</strong> - ${coordinateString}</p>`;
                }
              });

              const inOutTextElement = document.querySelector('.inOutText') as HTMLElement;

              if (inOutTextElement) {
                inOutTextElement.innerHTML = showStatusText; // Set the inner HTML
              }
            },
            error: (error) => {
              console.error('Error fetching check-inside status:', error);
              // Handle error accordingly
            }
          });
      } else {
        console.error('Input is not a valid array of coordinates');
      }
    } catch (error) {
      console.error('Invalid JSON input:', error);
    }
  }

  clearCoordinate(coordinate: string = '') {
    if (this.markers.length > 0) {
      const vectorSource = this.map.getLayers().item(1).getSource(); // Assumes the vector layer is the second layer

      // Remove all markers from the vector source
      this.markers.forEach(marker => {
        vectorSource.removeFeature(marker);
      });

      this.markers = []; // Clear the marker array
      this.coordinateInput = coordinate;

      const inOutTextElement = document.querySelector('.inOutText') as HTMLElement;

      if (inOutTextElement && coordinate === '') {
        inOutTextElement.innerHTML = '';
      }

      // Center the view back to the original position
      this.centerMap();
    }
  }

  private centerMap() {
    const center = getCenter([0, 0, this.mapWidth, this.mapHeight]);
    this.map.getView().setCenter(center);
  }

  onPurgeImage(): void {
    let url = 'sensor-configuration/purge-image';
    const formData = new FormData();

    formData.append('SensorId', this.sensorId);

    this.api.post(url, formData)
      .subscribe({
        next: (data: any) => {
          const message: any = 'Images cleared';
          this.toast.showSnackbar({ message, panelClass: 'success' });

          this.router.navigate(['/sensors/view-sensor', this.sensorId]);
        },
        error: (error) => {
          console.error('Error fetching check-inside status:', error);
          // Handle error accordingly
        }
      });
  }

  addRemoveStars(coordinate: { x: number, y: number }, ts: string, isVisible: boolean) {
    if (!this.map) {
      console.warn('Map is not initialized');
      return;
    }

    const vectorSource = this.map.getLayers().item(1).getSource(); // Assumes the vector layer is the second layer

    if (!isVisible) {
      let markerToRemove = [];
      // Remove  markers from the vector source
      this.markers.forEach(marker => {
        const markerData = marker.get('data');
        if (ts && markerData.ts == ts) {
          markerToRemove.push(marker)
        }
      });
      markerToRemove.forEach(marker => {
        vectorSource.removeFeature(marker);
      });
      this.markers = this.markers.filter(marker => !markerToRemove.includes(marker));
      return;
    }

    const mapCoordinates = [coordinate.x, this.mapHeight - coordinate.y];

    this.map.getView().setCenter(mapCoordinates);

    // Create and set marker
    const marker = new Feature({
      geometry: new Point(mapCoordinates),
      data: { x: coordinate.x, y: coordinate.y, ts: ts }
    });


    marker.setStyle(new Style({
      image: new Icon({
        src: '../assets/icons/png/star.svg',
        scale: 0.8,
        anchor: [0.5, 1]
      })
    }));


    vectorSource.addFeature(marker);

    this.markers.push(marker); // Store the marker in the array

    // Center the view back to the original position
    this.centerMap();
  }

  async getMapCanvas(): Promise<HTMLCanvasElement | null> {
    if (!this.map) {
      console.warn('Map is not initialized');
      return null;
    }

    try {
      // Get the map's target element
      const mapElement = this.map.getTargetElement();
      if (!mapElement) {
        console.warn('Map element not found');
        return null;
      }

      // Create a canvas element
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d', { alpha: false });
      if (!context) {
        console.warn('Could not get canvas context');
        return null;
      }

      // Get the actual map canvas
      const mapCanvas = this.map.getTargetElement().querySelector('canvas');
      if (!mapCanvas) {
        console.warn('Map canvas not found');
        return null;
      }

      // Set canvas dimensions to match the map's actual size
      const mapRect = mapCanvas.getBoundingClientRect();
      canvas.width = mapRect.width;
      canvas.height = mapRect.height;

      // Set white background
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);

      // Draw the map's viewport to the canvas with high quality
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(mapCanvas, 0, 0, canvas.width, canvas.height);

      return canvas;
    } catch (error) {
      console.error('Error getting map canvas:', error);
      return null;
    }
  }
}

function MotionZoneMap({ el,
  sensorId,
  areaId,
  layers = [],
  rotation = 0,
  layersCreateCbFn,
  baseImageUrl,
  iconImage,
  mapWidth,
  mapHeight,
  markerImageUrl,
  nodeImageUrl,
  editOptions = { enabled: true, onSaveCB: null, contextMenuList: [] },
  drawControls = [],
  cbOnSelect,
  showLabel = false,
  resized = true,
  createNewOverLay = false
}) {

  try {
    const crs = 'EPSG:4326';
    const extent = [0, 0, mapWidth, mapHeight];
    const center = getCenter(extent);
    const projection = new Projection({
      code: crs,
      extent: extent,
      units: 'pixels'
    });

    sensorId = sensorId.replace(/:/g, '-');
    const vectorSource = makeVectorLayerSource({ layers, iconImage, markerImageUrl, nodeImageUrl, cbFn: layersCreateCbFn, sensorId: sensorId });
    var VECTOR_SOURCE = vectorSource;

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
      controls: controlDefaults().extend([new FullScreen()]),
      // controls: new ol.control.defaults().extend([new ol.control.FullScreen(), new RotateNorthControl()]),
      view: new View({
        projection: projection,
        center: center,
        zoom: 1.5,
        maxZoom: 6,
        minZoom: 0.25,
        rotation: rotation || 0,
      })
    });



    map.addOverlay(OVERLAY);

    map.resizeMap = function () {
      map.getView().fit(extent, { constrainResolution: false, padding: [10, 10, 10, 10] });
    }

    const snap = new Snap({
      source: vectorSource
    });
    map.addInteraction(snap);


    if (!createNewOverLay) {
      map.addOverlay(OVERLAY);
    }

    map.addDoorLine = function (config) {
      let scale = 2;
      let startPoint = [config.door_x * scale, mapHeight - ((config.door_y * scale))];
      let endPoint = [(config.door_x + config.door_w) * scale, mapHeight - ((config.door_y * scale))];

      const straightLineStyle = [
        new Style({
          stroke: new Stroke({
            color: '#d12710',
            width: 3
          })
        })
      ];

      const straightLine = new Vector({
        source: new VectorSource({
          features: [new Feature({
            geometry: new LineString([startPoint, endPoint]),
            name: 'Line',
          })]
        })
      });

      straightLine.setStyle(straightLineStyle);

      map.addLayer(straightLine);
    }

    if (cbOnSelect) {
      //map.addInteraction(onSelect(cbOnSelect));
    }

    map.resizeMap = function () {
      map.getView().fit(extent, { constrainResolution: false, padding: [10, 10, 10, 10] });
    }

    if (resized) {
      setTimeout(map.resizeMap, 100);
    }

    enableEditMode(map, editOptions, sensorId, areaId);


    if (drawControls.length > 0) {
      for (let control of drawControls) {
        map.addControl(new CustomControl(map, { vectorSource: vectorSource, geometryFn: control.geometryFn, type: control.type, image: control.image, classes: control.classes }));
      }
    }

    map.destroy = function () {
      map?.disposeInternal();
    };

    return map;
  } catch (e) { console.error(e) }
}

function getSensorConfiguration(service, sensorId) {
  return new Promise((resolve, reject) => {
    service
      .get('motion-zone-report/get-sensor-configuration?id=' + sensorId)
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
};

function getAvailableZones(service, sensorId, motionZoneId) {
  return new Promise((resolve, reject) => {
    service
      .get(`motion-zone/available-zones?SensorId=${sensorId}&MotionZoneId=${motionZoneId}`)
      .subscribe({
        next: (response: any) => {
          const availableZones = response?.availableZones?.map(area => ({
            id: area.id,
            name: area.text,
            MotionZoneId: area.MotionZoneId
          }));

          resolve({ availableZones, associatedAreas: response?.associatedAreas });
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
