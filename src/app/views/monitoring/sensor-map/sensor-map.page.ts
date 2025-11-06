import { ClipboardModule } from '@angular/cdk/clipboard';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { MapBrowserEvent } from 'ol';
import { FeatureLike } from 'ol/Feature';
import Map from 'ol/Map';
import * as interaction from 'ol/interaction';
import VectorLayer from 'ol/layer/Vector';
import { Subscription, fromEvent } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { Point } from '../../../commons/position';
import { DirectivesModule } from '../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../pipes/highlight/highlight.pipe.module';
import { MatMultiSelectGrpComponent } from '../../../views/shared/fields/material/multi-select-grp/multi-select-grp.component';
import { MatSearchSelectComponent } from '../../../views/shared/fields/material/search-select/search-select.component';
import { OptionGroup } from '../../../views/shared/models/options';
import { getContext } from '../../admin/campus/maps/view-map/map';
import { MapBll } from '../../admin/campus/maps/view-map/map.bll';
import { OverlayService } from '../../admin/campus/maps/view-map/popup/overlay.service';
import { PopupComponent } from '../../admin/campus/maps/view-map/popup/popup.component';
import { SensorMap } from '../sensor-map/sensor-map.model';
import { MapService } from './map.service';
import { SensorMapBll } from './sensor-map.bll';

@Component({
  standalone: true,
  selector: 'app-sensor-map',
  templateUrl: './sensor-map.page.html',
  styleUrls: ['./sensor-map.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    ClipboardModule,
    DragDropModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatTabsModule,
    MatTooltipModule,
    // Material
    MatSearchSelectComponent,
    MatMultiSelectGrpComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule
  ],
  providers: [
    DatePipe,
    SensorMapBll,
    OverlayService,
    MapService,
    MapBll
  ]
})
export class SensorMapPage extends BasePage implements OnInit {

  private isDownloadingPdf: boolean;

  isResponseLoading: boolean = false;

  form: FormGroup;

  isLoading: boolean;

  floorId: string;

  showFloorMap: boolean = false;

  sensorMap: SensorMap;

  map: Map;
  allLayers: any;

  mapId: string = '';
  areaId: string = '';
  mapfloorId: number = 0;
  myMapData: any = '';
  mySensorZones: any[] = [];

  selectedParam: string = '';
  showSensorIds: boolean = false;
  showDownSensors: boolean = false;
  showDownSensorIds: boolean = false;
  showVuBook: boolean = false;
  showDownGateways: boolean = false;
  showInterference: boolean = false;
  showAutoscan: boolean = false;
  showIsMonitored: boolean = false;
  showIsMonitoredSensorIds: boolean = false;
  showLowBattery: boolean = false;

  layerGroups: OptionGroup[] = [];
  fromSearch: boolean = true;

  // Store the subscription reference
  private sensorMapSubscription: Subscription;

  selectedSensor: any;
  selectedArea: any;
  selectedPirGateway: any;
  selectedGateway: any;

  sensorManage = true; // Assume these values are set as per requirement
  gatewayManage = true;
  imageUpload = true;

  fullscreen: boolean;

  get canSearch(): boolean {
    return this.floorId ? true : false;
  }

  constructor(
    private datePipe: DatePipe,
    private mapService: MapService,
    private cdr: ChangeDetectorRef,
    private overlay: OverlayService,
    private formBuilder: FormBuilder,
    private mapBll: MapBll,
    public bll: SensorMapBll
  ) {
    super(bll);
  }

  ngOnInit(): void {

    this.createForm();

    this.addSubscription(this.bll.isLoading$.subscribe(res => {
      this.isLoading = res;
    }));

    this.addSubscription(this.bll.isLoadingAssets$.subscribe(loading => {
      if (loading) return;
      this.addSubscription(this.bll.route.queryParams.subscribe(params => {
        if (params.buildingId) {
          this.getControl('BuildingId').setValue(params.buildingId);
          this.onBuildingChanged(params.buildingId);
        }
        if (params.floorId) {
          this.getControl('floorId').setValue(params.floorId);
          this.onFloorChanged(params.floorId);
          this.onSearch();
        }
      }), 'queryParams');
    }));

    this.bll.loadAssets();

    const layersControl = this.getControl('layerGroups');
    this.addSubscription(layersControl.valueChanges
      .subscribe(ids => {
        if (!this.fromSearch)
          this.searchMap(ids)
        else
          this.fromSearch = false;
      }));
  }

  onBuildingChanged(value: any): void {
    this.floorId = '';

    this.bll.getFloorsByBuildingId(value);

    if (this.form.pristine) {
      return;
    }
  }

  onFloorChanged(value: any): void {
    this.floorId = value;
  }

  showColors(channelColorArr: { [key: string]: string }): void {
    const div = document.getElementById('colors');  // Target the div where you want to append the colors

    if (div) {  // Ensure the element exists
      div.innerHTML = '';  // Clear any existing content inside the div

      let innerHTML = '';  // Initialize an empty string to build the HTML

      // Loop through the entries of channelColorArr to create color legends
      for (const [key, value] of Object.entries(channelColorArr)) {
        if (parseInt(key) > 0) {
          // Accumulate HTML for each channel color with its corresponding key
          innerHTML += `<div class='color-legend' style="background-color: ${value};"> ${("00" + key).slice(-2)} </div>`;
        }
      }

      // Append static legends for 'No Channel', 'Not Checked In', and 'Dead Sensor / Gateway'
      innerHTML += `<div class='color-legend' style="background-color: #808080; padding: 5px 13px"> No Channel </div>`;
      innerHTML += `<div class='color-legend' style="background-color: #b6b7b8; padding: 5px 13px"> Not Checked In </div>`;
      innerHTML += `<div class='color-legend' style="background-color: red; padding: 5px 10px"> Dead Sensor / Gateway </div>`;

      // Finally, assign the accumulated HTML string to the div's innerHTML
      div.innerHTML = innerHTML;
    }
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      layerGroups: [],
      BuildingId: '',
      floorId: ''
    });
  }

  private addFullscreenListener(): void {
    this.addSubscription(fromEvent(document, 'fullscreenchange', { capture: false })
      .subscribe((_event: any) => {
        if (this.isDestroyed) {
          return;
        }
        const doc = document as Document & {
          webkitIsFullScreen: boolean;
          mozFullScreen: boolean;
          msFullscreenElement: boolean;
        };
        if (!document.fullscreenElement && !doc.webkitIsFullScreen && !doc.mozFullScreen && !doc.msFullscreenElement) {
          this.closeOverlays();
          this.fullscreen = false;
        }
      }));
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  get(key: string): any {
    return this.getControl(key).value;
  }

  resetControl(key: string): void {
    this.getControl(key).setValue([]); // Reset to empty array for multi-select
  }

  onSearch(): void {

    this.resetToggles('');
    this.fromSearch = true;
    this.isResponseLoading = true;

    // Clear layerGroups array and reset control value
    this.layerGroups = [];
    this.resetControl('layerGroups');
    this.cdr.detectChanges(); // Trigger change detection

    this.bll.layers$.subscribe(res => {

      // Clear layerGroups array and reset control value
      this.layerGroups = [];

      this.layerGroups.push({
        name: 'Areas',
        options: res?.items?.areas.map(area => ({
          name: area.layerName,
          value: area.LayerId
        }))
      });

      // Map sensors
      this.layerGroups.push({
        name: 'Sensors',
        options: res?.items?.sensors.map(sensor => ({
          name: sensor.layerName,
          value: sensor.LayerId
        }))
      });

      // Map gateways
      this.layerGroups.push({
        name: 'Gateways',
        options: res?.items?.gateways.map(gateway => ({
          name: gateway.layerName,
          value: gateway.LayerId
        }))
      });

      // Update the form control explicitly with the new layerGroups data
      this.resetControl('layerGroups');
      this.cdr.detectChanges(); // Trigger another change detection to reflect the new data
    });

    this.showFloorMap = true;
    this.mapfloorId = Number(this.floorId);

    // Fetch sensor map data
    this.bll.getSensorMap(this.floorId);

    // Clear the existing map and its layers before adding new data
    this.clearMap(); // Make sure this clears the existing layers properly

    // Unsubscribe from previous subscriptions if needed
    if (this.sensorMapSubscription) {
      this.sensorMapSubscription.unsubscribe();
    }

    // Subscribe to the sensorMap observable
    this.sensorMapSubscription = this.bll.sensorMap$.subscribe(res => {
      // Clear previous sensor map data to avoid duplicates
      this.sensorMap = res;
      this.mapBll.count = this.sensorMap.count;

      // Create the array of all layers to add to the map
      this.allLayers = [
        ...this.sensorMap.areaLayers.map(raw => ({
          data: raw,
          isSensor: 0,
          color: null,
          waiting: null,
          occupancy: null
        })),
        ...this.sensorMap.vuAiGatewayLayers.map(raw => ({
          data: raw,
          isSensor: 0,
          color: null,
          waiting: null,
          occupancy: null
        })),
        ...this.sensorMap.vuAiSensorLayers.map(raw => ({
          data: raw,
          isSensor: 0,
          color: null,
          waiting: null,
          occupancy: null
        })),
        ...this.sensorMap.vuSensorLayers.map(raw => ({
          data: raw,
          isSensor: 0,
          color: null,
          waiting: null,
          occupancy: null
        }))
      ];

      const channelIpMap: Record<string, string> = {};
      const gateWayNetworkIdArr: Record<string | number, string | number> = {};
      const gateWayIPArr: Record<string, string> = {};

      this.sensorMap.vuAiGatewayLayers.forEach(gateWay => {
        if (gateWay.gatewayIP) {
          channelIpMap[gateWay.gatewayIP] = String(gateWay.gatewayChannel);
          gateWayIPArr[gateWay.gatewayIP] = gateWay.gatewayIP;
        }
        if (gateWay.NetworkId) {
          gateWayNetworkIdArr[gateWay.NetworkId] = gateWay.NetworkId;
        }
      });

      // Generate the map with new layers
      this.map = this.mapService.generateMap(this.sensorMap.map, 'sensor-map');

      this.addFullscreenListener();

      // Add new layers to the map
      this.map.getLayers().extend([this.mapService.createFeatures(this.allLayers, channelIpMap, gateWayNetworkIdArr, gateWayIPArr)]);

      this.map.on('click', (event: MapBrowserEvent<any>) => {
        if (this.ignoreClick(event)) {
          return;
        }
        const features = this.map.getFeaturesAtPixel(event.pixel).filter(x => x.get('layer'));
        const feature = features?.length ? features[0] : null;
        if (!this.allowClick(feature)) {
          return;
        }
        this.openOverlay(event.originalEvent, feature);
      });

      // Show channel colors (if applicable)
      this.showColors(this.bll.channelColorArr);

      this.isResponseLoading = false;
    });
  }

  ignoreClick(event: any): boolean {
    if (!event || event.shiftKey || event.originalEvent?.shiftKey) {
      return true;
    }
    const map = event.map || {};
    return map['drawing'];
  }

  allowClick(feature: FeatureLike): boolean {
    if (!feature || !feature.get('layer') || feature.get('hide')) {
      return false;
    }
    if (this.isPoint(feature)) {
      return true;
    }
    const interactions = feature.get('interactions') || [];
    if (interactions[0] && !(interactions[0] instanceof interaction.Modify)) {
      return false;
    }
    return true;
  }

  isPoint(feature: FeatureLike): boolean {
    return feature.getGeometry().getType() == 'Point';
  }

  openOverlay(origin: Point, feature: FeatureLike): void {
    if (this.overlay.isOpen) {
      return;
    }
    const ctx = getContext(feature);
    if (!ctx) {
      return;
    }
    this.addSubscription(
      this.overlay.open(origin, PopupComponent, {
        feature,
        ctx,
        bll: this.mapBll,
        hideUpdateArea: true
      }).subscribe()
    );
  }

  getTimestamp(utcDateString: string | null | undefined): string | null {
    if (!utcDateString) {
      // Handle null or empty input
      return '';
    }

    // Convert the non-ISO format string to ISO format
    const isoDateString = utcDateString.replace(' ', 'T') + 'Z';

    // Create a Date object from the ISO string
    const utcDate = new Date(isoDateString);

    // Check if the date is valid
    if (isNaN(utcDate.getTime())) {
      return '';
    }

    // Format the local date and time
    const localDateString = this.datePipe.transform(utcDate, 'MMM d, yyyy, hh:mm a');

    return localDateString;
  }

  toggleSearch(param: string): void {
    // Toggle the parameter: if the same is clicked, set to empty; otherwise, set the new value
    this.selectedParam = this.selectedParam === param ? '' : param;

    // Reset all other toggles if a new parameter is selected
    if (this.selectedParam) {
      this.resetToggles('selectedParam');
    }

    // Call the search function with the toggled value
    this.filteration(this.selectedParam);
  }

  filteration(type: string, direct: boolean = true) {

    if (direct) {
      this.showSensorIds = false;
    }

    const channelIpMap: Record<string, string> = {};
    const gateWayNetworkIdArr: Record<string | number, string | number> = {};
    const gateWayIPArr: Record<string, string> = {};

    this.sensorMap.vuAiGatewayLayers.forEach(gateWay => {
      if (gateWay.gatewayIP) {
        channelIpMap[gateWay.gatewayIP] = String(gateWay.gatewayChannel);
        gateWayIPArr[gateWay.gatewayIP] = gateWay.gatewayIP;
      }
      if (gateWay.NetworkId) {
        gateWayNetworkIdArr[gateWay.NetworkId] = gateWay.NetworkId;
      }
    });

    this.removeAll();

    // Add new layers to the map
    this.map.getLayers().extend([this.mapService.createFeatures(this.allLayers, channelIpMap, gateWayNetworkIdArr, gateWayIPArr, type)]);
  }

  toggleSensor(show: boolean) {
    // Set only showSensorIds to true if clicked; otherwise, false
    this.showSensorIds = this.showSensorIds === show ? false : true;

    // Reset other toggles
    if (this.showSensorIds) {
      this.resetToggles('showSensorIds');
    }

    const layer = this.getLayer();
    if (!this.showSensorIds) {
      this.filteration('sensor', false);
    } else {
      this.mapService.showSensorId(layer);
    }
  }

  toggleVuBook(show: boolean) {
    // Set only showVuBook to true if clicked; otherwise, false
    this.showVuBook = this.showVuBook === show ? false : true;

    // Reset other toggles
    if (this.showVuBook) {
      this.resetToggles('showVuBook');
    }

    this.filteration('', false);

    if (this.showVuBook) {
      const layer = this.getLayer();
      this.mapService.showVuBook(layer);
    }
  }

  toggleDownSensor(show: boolean) {
    // Set only showDownSensors to true if clicked; otherwise, false
    this.showDownSensors = this.showDownSensors === show ? false : true;

    // Reset other toggles
    if (this.showDownSensors) {
      this.resetToggles('showDownSensors');
    }

    this.filteration('', false);

    if (this.showDownSensors) {
      const layer = this.getLayer();
      this.mapService.showDownSensor(layer);
    }
    else {
      this.showDownSensorIds = false;
    }
  }

  toggleDownSensorIds(show: boolean) {
    // Set only showDownSensorIds to true if clicked; otherwise, false
    this.showDownSensorIds = this.showDownSensorIds === show ? false : true;

    // Reset other toggles
    if (this.showDownSensorIds) {
      this.resetToggles('showDownSensorIds');
    }

    const layer = this.getLayer();
    if (!this.showDownSensorIds) {
      const layer = this.getLayer();
      this.mapService.showDownSensor(layer);
    } else {
      this.mapService.showDownSensorId(layer);
    }
  }

  toggleDownGateway(show: boolean) {
    // Set only showDownGateways to true if clicked; otherwise, false
    this.showDownGateways = this.showDownGateways === show ? false : true;

    // Reset other toggles
    if (this.showDownGateways) {
      this.resetToggles('showDownGateways');
    }

    this.filteration('', false);

    if (this.showDownGateways) {
      const layer = this.getLayer();
      this.mapService.showDownGateway(layer);
    }
  }

  toggleInterference(show: boolean) {
    // Set only showInterference to true if clicked; otherwise, false
    this.showInterference = this.showInterference === show ? false : true;

    // Reset other toggles
    if (this.showInterference) {
      this.resetToggles('showInterference');
    }

    this.filteration('', false);

    if (this.showInterference) {
      const layer = this.getLayer();
      this.mapService.showInterference(layer);
    }
  }

  toggleAutoscan(show: boolean) {
    // Set only showAutoscan to true if clicked; otherwise, false
    this.showAutoscan = this.showAutoscan === show ? false : true;

    // Reset other toggles
    if (this.showAutoscan) {
      this.resetToggles('showAutoscan');
    }

    this.filteration('', false);

    if (this.showAutoscan) {
      const layer = this.getLayer();
      this.mapService.showAutoscan(layer);
    }
  }

  toggleIsMonitored(show: boolean) {
    // Set only showIsMonitored to true if clicked; otherwise, false
    this.showIsMonitored = this.showIsMonitored === show ? false : true;

    // Reset other toggles
    if (this.showIsMonitored) {
      this.resetToggles('showIsMonitored');
    }

    this.filteration('', false);

    if (this.showIsMonitored) {
      const layer = this.getLayer();
      this.mapService.showIsMonitored(layer);
    }
  }

  toggleIsMonitoredSensors(show: boolean) {
    // Set only showIsMonitoredSensorIds to true if clicked; otherwise, false
    this.showIsMonitoredSensorIds = this.showIsMonitoredSensorIds === show ? false : true;

    // Reset other toggles
    if (this.showIsMonitoredSensorIds) {
      this.resetToggles('showIsMonitoredSensorIds');
    }

    this.filteration('', false);

    if (this.showIsMonitoredSensorIds) {
      const layer = this.getLayer();
      this.mapService.showIsMonitoredSensorId(layer);
    }
  }

  toggleLowBattery(show: boolean) {
    // Set only showLowBattery to true if clicked; otherwise, false
    this.showLowBattery = this.showLowBattery === show ? false : true;

    // Reset other toggles
    if (this.showLowBattery) {
      this.resetToggles('showLowBattery');
    }

    this.filteration('', false);

    if (this.showLowBattery) {
      const layer = this.getLayer();
      this.mapService.showBattreyStatus(layer);
    }
  }

  searchMap(layerIds: any) {
    if (layerIds && layerIds.length > 0) {
      const layer = this.getLayer();
      this.mapService.showArea(layer, layerIds);
    }
    else {
      this.filteration('', false);
    }
  }

  // Reset other toggles except the currently selected one
  resetToggles(activeToggle: string) {
    if (activeToggle != '') {
      this.showSensorIds = activeToggle === 'showSensorIds' ? this.showSensorIds : false;
      this.showDownSensorIds = activeToggle === 'showDownSensorIds' ? this.showDownSensorIds : false;
      this.showDownSensors = (activeToggle === 'showDownSensors' || activeToggle === 'showDownSensorIds') ? this.showDownSensors : false;
      this.showVuBook = activeToggle === 'showVuBook' ? this.showVuBook : false;
      this.showDownGateways = activeToggle === 'showDownGateways' ? this.showDownGateways : false;
      this.showInterference = activeToggle === 'showInterference' ? this.showInterference : false;
      this.showAutoscan = activeToggle === 'showAutoscan' ? this.showAutoscan : false;
      this.showIsMonitored = (activeToggle === 'showIsMonitored' || activeToggle === 'showIsMonitoredSensorIds') ? this.showIsMonitored : false;
      this.selectedParam = (activeToggle === 'selectedParam' || activeToggle === 'showSensorIds') ? this.selectedParam : '';
      this.showIsMonitoredSensorIds = activeToggle === 'showIsMonitoredSensorIds' ? this.showIsMonitoredSensorIds : false;
      this.showLowBattery = activeToggle === 'showLowBattery' ? this.showLowBattery : false;
    }
    else {
      this.showSensorIds = false;
      this.showDownSensorIds = false;
      this.showDownSensors = false;
      this.showVuBook = false;
      this.showDownGateways = false;
      this.showInterference = false;
      this.showAutoscan = false;
      this.showIsMonitored = false;
      this.selectedParam = '';
      this.showIsMonitoredSensorIds = false;
      this.showLowBattery = false;
    }
  }

  getLayer() {
    return this.map.getLayers().getArray().find(l => l instanceof VectorLayer);
  }

  removeAll() {
    // Get all layers from the map
    const mapLayers = [...this.map.getLayers().getArray()];

    // Loop through each layer and remove only the VectorLayer instances
    mapLayers.forEach(layer => {
      if (layer instanceof VectorLayer) {
        this.map.removeLayer(layer);
      }
    });
  }

  clearMap(): void {
    const map = this.map;
    if (!map) return;
    const mapLayers = [...map.getLayers().getArray()];
    mapLayers.forEach(layer => {
      map.removeLayer(layer);
    });
    map.setTarget(null);
    map.dispose();
    this.map = null;
  }

  gotoMapView(): void {
    const map = this.sensorMap.map;
    window.open(`/#/maps/${map.MapId}`, '_blank');
  }

  exportToPdf(): void {
    if (this.isDownloadingPdf) {
      return;
    }
    this.isDownloadingPdf = true;
    // Inside timeout to release the button click event
    const to = setTimeout(async () => {
      try {
        const filters = document.getElementById('filters');
        const mapHeader = document.getElementById('sensorMap');

        const image = 'PNG';
        const alias = undefined;
        const compression = 'MEDIUM';

        const pdf = new jsPDF('p', 'cm', 'a4', true);
        const pageWidth = pdf.internal.pageSize.width;
        const dataUrl1 = await htmlToImage.toPng(filters, { quality: 1, height: filters.offsetWidth, width: filters.offsetWidth });
        const dataUrl2 = await htmlToImage.toPng(mapHeader, { quality: 1, height: mapHeader.offsetWidth, width: mapHeader.offsetWidth });
        pdf.text('Battery Status Map', (pageWidth / 2) - 1.5, 1, null, { fontSize: 16, bold: true });
        pdf.addImage(dataUrl1, image, 0, 2, pageWidth, pageWidth, alias, compression);
        pdf.addImage(dataUrl2, image, 0, 8, pageWidth, pageWidth, alias, compression);

        pdf.save('battery-status-map.pdf', { returnPromise: true })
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

  toggleFullscreen(): void {
    const div = document.getElementById('map-wrapper');
    this.closeOverlays();
    if (this.fullscreen) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      this.fullscreen = false;
    } else {
      this.fullscreen = true;
      if (div.requestFullscreen) {
        div.requestFullscreen();
      }
    }
  }

  closeOverlays(): void {
    this.overlay.close();
  }

}
