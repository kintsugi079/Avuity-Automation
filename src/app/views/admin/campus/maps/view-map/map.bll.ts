import { Injectable, Injector } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatMenuTrigger } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MapBrowserEvent } from 'ol';
import Feature, { FeatureLike } from 'ol/Feature';
import Map from 'ol/Map';
import { catchError, finalize, fromEvent, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { Point, Position } from '../../../../../commons/position';
import { MenuService } from '../../../../../services/menu/menu.service';
import { toBoolean } from '../../../../../utils/utils';
import { Option, OptionGroup } from '../../../../../views/shared/models/options';
import { AreaDialogComponent } from '../../../corporate/areas/area-dialog/area-dialog.component';
import { MapDetail, mapDetailData, MapDetailVM } from '../maps.model';
import {
  addDrawControls,
  allowClick,
  ContextMenu,
  countMarkers,
  drawMap,
  findLayerById,
  getContext,
  getUnsavedFeatures,
  ignoreClick,
  ITooltip,
  selectFeature,
  showSelection,
  updateImageLayer,
  updateVectorLayer
} from './map';
import {
  AreaVM,
  FloorConfig,
  FloorConfigVM,
  Layer,
  LayerContext,
  LayerData,
  LayerDraw,
  LayerGeom,
  mapFloorConfig,
  MapVM
} from './map.model';
import { OverlayService } from './popup/overlay.service';
import { PopupComponent } from './popup/popup.component';

@Injectable()
export class MapBll extends BaseBll {

  contextMenuPosition: Position = { x: '0px', y: '0px' };

  floorConfig: FloorConfigVM;

  count: { [key: string]: number };

  layerOptions: OptionGroup[] = [];

  markerCount: number = 0;

  readonly selection: Feature[] = [];

  private _canUpdateMap: boolean;

  private _canCreateArea: boolean;

  private _canUpdateArea: boolean;

  private _canDeleteArea: boolean;

  private _canManageSensor: boolean;

  private _canManageGateway: boolean;

  private _imageUpload: boolean;

  private updateLayers: boolean;

  private map: Map; // ol map

  private _map: MapDetailVM; // map view model

  private areas: AreaVM[];

  private contextMenu: MatMenuTrigger;

  private tooltip: ITooltip;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private busySubject = new Subject<boolean>();
  public busy$ = this.busySubject.asObservable();

  private layersLoadingSubject = new Subject<boolean>();
  public isLayersLoading$ = this.layersLoadingSubject.asObservable();

  private readonly isLayerDisabled = (x: Option) => !findLayerById(this.map, x.value);

  get mapId(): string | undefined {
    return this._map?.id;
  }

  get floorId(): string | undefined {
    return this._map?.floorId;
  }

  get isMapDirty(): boolean {
    const unsavedFeatures = getUnsavedFeatures(this.map);
    return !!unsavedFeatures?.length;
  }

  get canUpdateMap(): boolean {
    return this._canUpdateMap;
  }

  get canCreateArea(): boolean {
    return this._canCreateArea;
  }

  get canUpdateArea(): boolean {
    return this._canUpdateArea;
  }

  get canDeleteArea(): boolean {
    return this._canDeleteArea;
  }

  get canManageSensor(): boolean {
    return this._canManageSensor;
  }

  get canManageGateway(): boolean {
    return this._canManageGateway;
  }

  get canManageImage(): boolean {
    return this._imageUpload;
  }

  constructor(injector: Injector,
    public menu: MenuService,
    public overlay: OverlayService,
    private snackbar: MatSnackBar,
    public dialog: MatDialog
  ) {
    super(injector);
    this.init();
  }

  private init(): void {

    this.toast.setSnackbar(this.snackbar); // Set fullscreen container based snackbar

    this.storage.getAccessRole().then((access: any) => {
      const campus = access?.CAMPUS as string[];
      const corporate = access.CORPORATE as string[];
      const technology = access.TECHNOLOGY as string[];
      this._canUpdateMap = campus?.includes('mapUpdate');
      this._canCreateArea = corporate?.includes('areaCreate');
      this._canUpdateArea = corporate?.includes('areaUpdate');
      this._canDeleteArea = corporate?.includes('areaDelete');
      this._canManageSensor = technology?.includes('sensorManage');
      this._canManageGateway = technology?.includes('gatewayManage');
    });

    this.storage.getUser().then((res: any) => {
      this._imageUpload = toBoolean(res?.imageUpload);
    });
  }

  protected onDestroy(): void {
    this.dialog.closeAll();
    this.overlay.close();
    this.disposeMap();
    super.onDestroy();
  }

  private disposeMap(): void {
    if (this.map) {
      const layers = this.map.getLayers().getArray();
      for (let i = 0; i < layers.length; i++) {
        const layer = layers[i];
        this.map.removeLayer(layer);
        layer.dispose();
      }
      this.map.setTarget(null);
      this.map.dispose();
    }
  }

  setContextMenu(menu: MatMenuTrigger): void {
    this.contextMenu = menu;
  }

  setTooltip(tooltip: ITooltip): void {
    this.tooltip = tooltip;
  }

  closeOverlays(): void {
    this.overlay.close();
    if (this.contextMenu.menuOpen) {
      this.contextMenu.closeMenu();
    }
  }

  markLayersDirty(): void {
    this.updateLayers = true;
  }

  onSearch(): void {
    if (!this.mapId) {
      return;
    }
    if (!this.updateLayers && this.layerOptions.length) {
      return;
    }
    this.updateLayers = false;
    this.loadLayers(this.mapId);
  }

  filter(layers: string[]): void {
    showSelection(this.map, layers);
  }

  loadMapDetail(mapId: string, onComplete: (result: MapDetailVM) => void, policy?: LayerDraw): void {
    this.loadingSubject.next(true);
    const full = (policy == LayerDraw.Image || policy == LayerDraw.None) ? 0 : 1;
    const url: string = `map?MapId=${mapId}&isView=${full}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const map: MapDetailVM = (res?.items || [{}]).map((x: MapDetail) => mapDetailData(x))[0];
            this._map = map;
            if (onComplete) {
              onComplete(map);
            }
            if (!full) {
              if (policy == LayerDraw.Image) {
                this.updateImageLayer();
              }
              return;
            }
            const layers = this.getLayers(res);
            if (policy == LayerDraw.Vector) {
              this.updateVectorLayer(layers);
            } else {
              this.drawMap(layers)
            }
            this.count = res.count;
            this.updateFloorData(res);
            this.countMarkers();
          },
          error: this.errorFn
        }), 'mapDetailSub');
  }

  private countMarkers(): void {
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed || !this.map) {
        return;
      }
      this.markerCount = countMarkers(this.map);
    }, 200);
  }

  private updateFloorData(res: any): void {
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed) {
        return;
      }
      const timeZone = res?.timeZone;
      const floorSetup = res?.floorSetup || [];
      const floorConfig = floorSetup?.length ? floorSetup[0] : {};
      this.floorConfig = [floorConfig].map(
        (x: FloorConfig) => mapFloorConfig(x, timeZone, this.mapId)
      )[0];
      this.areas = (res?.areaLayers || []).map((x: LayerData) => {
        return { id: x.AreaId, name: x.areaName };
      });
    });
  }

  private getLayers(res: any): Layer[] {
    const layers: Layer[] = [
      ...res.areaLayers,
      ...res.vuAiSensorLayers,
      ...res.vuSensorLayers,
      ...res.undefinedSensorLayers,
      ...res.vuAiGatewayLayers
    ];
    return layers;
  }

  private updateImageLayer(): void {
    const data = new MapVM(this._map);
    updateImageLayer(this.map, data);
  }

  private updateVectorLayer(layers: Layer[]): void {
    updateVectorLayer(this.map, layers);
  }

  private drawMap(layers: Layer[]): void {
    this.disposeMap();
    const data = new MapVM(this._map);
    const map = drawMap(data, layers, (resizeFn: any) => {
      this.addSubscription(fromEvent(window, 'resize')
        .subscribe(() => {
          if (this.isDestroyed) {
            return;
          }
          if (resizeFn) {
            resizeFn();
          }
        }), 'mapResizeSub');
    });

    this.map = map;

    map.on('click', (event: MapBrowserEvent<any>) => {
      if (ignoreClick(event)) {
        return;
      }
      const features = map.getFeaturesAtPixel(event.pixel).filter(x => x.get('layer'));
      const feature = features?.length ? features[0] : null;
      if (!allowClick(feature)) {
        return;
      }
      this.openOverlay(event.originalEvent, feature);
    });

    map.getViewport().addEventListener('contextmenu', (event: MouseEvent) => {
      event.preventDefault();
      const pixel = map.getEventPixel(event);
      map.forEachFeatureAtPixel(pixel, (feature: FeatureLike) => {
        if (feature.get('hide')) {
          return;
        }
        const menu = new ContextMenu(map, feature);
        this.onContextMenu(event, menu);
      });
    });

    const select = selectFeature(this.selection);
    map.getInteractions().extend([select]);

    this.addDrawControls();

  }

  private addDrawControls(): void {
    const disableArea = !this.canUpdateMap || !this.canCreateArea;
    const disableMarker = !this.canUpdateMap || (!this.canManageSensor && !this.canManageGateway);
    addDrawControls(this.map, disableArea, disableMarker, this.tooltip);
  }

  private openOverlay(origin: Point, feature: FeatureLike): void {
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
        bll: this
      }).subscribe()
    );
  }

  private async onContextMenu(event: MouseEvent, menu: ContextMenu): Promise<void> {
    this.stopEvent(event);
    if (!this.contextMenu || !menu.layer) {
      return;
    }
    if (this.contextMenu['opening'] || this.contextMenu.menuOpen) {
      // If menu already opened/opening for a layer
      return;
    }
    menu.updateMenuItems(this.selection);
    if (!menu.menuItems?.length) {
      // If no menu items
      return;
    }
    this.contextMenu['opening'] = true;
    menu.storeStyle();
    const mainMenuOpen = await this.menu.isEnabled();
    const offsetX = mainMenuOpen ? 280 : 0; // Left menu width 280px
    this.contextMenuPosition.x = (event.clientX - offsetX) + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = menu;
    this.contextMenu.openMenu();
    this.contextMenu['opening'] = false;
  }

  onMenuClosed(): void {
    delete this.contextMenu['opening'];
    this.contextMenu.menuData = undefined;
  }

  deleteMap(mapId: string, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'map/delete';
    const formData = new FormData();
    formData.append('MapId', mapId);
    this.addSubscription(this.api.post(url, formData)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          if (onDelete) {
            onDelete();
          }
        },
        error: this.errorFn
      }), 'mapDeleteSub');
  }

  private loadLayers(mapId: string): void {
    const id = mapId || this.mapId;
    this.layersLoadingSubject.next(true);
    const url: string = `layer?MapId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.layersLoadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const groups = [];
          const items: { [key: string]: Layer[] } = res?.items || {};
          const names: { [key: string]: string } = {
            areas: 'Areas',
            sensors: 'Sensors',
            gateways: 'Gateways',
            undefined_sensors: 'Undefined Sensors'
          };
          const keys = Object.keys(names);
          for (let j = 0; j < keys.length; j++) {
            const key = keys[j];
            const layers = items[key];
            const length = layers?.length;
            const group: OptionGroup = {
              name: names[key],
              type: key,
              options: []
            };
            for (let i = 0; i < length; i++) {
              const x = layers[i];
              const option: Option = {
                value: x.LayerId,
                name: x.layerName,
                type: x.layerType
              };
              if (key.endsWith('sensors')) {
                option.disabled = this.isLayerDisabled(option);
              }
              group.options.push(option);
            }
            group.name = `${names[key]} (${length})`;
            group.disabled = !length;
            groups.push(group);
          }
          this.layerOptions = groups;
        },
        error: this.errorFn
      }), 'layersSub');
  }

  /* Context menu functions */

  createArea(layer: LayerGeom): MatDialogRef<AreaDialogComponent> {
    const area: any = {
      locationId: this._map.locationId,
      location: this._map.location,
      buildingId: this._map.buildingId,
      building: this._map.building,
      floorId: this._map.floorId,
      floor: this._map.floor
    };
    const data: any = { area, layer, flow: 'create', areas: this.areas };
    return this.openDialog(data);
  }

  editArea(a: LayerData): MatDialogRef<AreaDialogComponent> {
    if (!a?.AreaId) {
      return;
    }
    const area: any = {
      id: a.AreaId,
      name: a.areaName || a.layerName,
      areaType: a.areaTypeName,
      category: a.categoryName,
      locationId: this._map.locationId,
      location: this._map.location,
      buildingId: this._map.buildingId,
      building: this._map.building,
      floorId: this._map.floorId,
      floor: this._map.floor,
      motionZoneName: a.motionZoneName,
      trafficArea: toBoolean(a.isTrafficArea),
      bookable: toBoolean(a.isBookable),
      visible: toBoolean(a.isVisible)
    };
    const data: any = { area, flow: 'edit', areas: this.areas, explicit: true };
    return this.openDialog(data);
  }

  private openDialog(data: any): MatDialogRef<AreaDialogComponent> {
    const dialog = this.dialog.open(AreaDialogComponent, {
      data,
      width: '94%',
      height: '96%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    return dialog;
  }

  saveLayer(
    layer: LayerData,
    ctx: LayerContext,
    onResult: (result: Layer) => void,
    flow: string = 'edit',
    onFinalized?: () => void
  ): void {

    const isCreationFlow = flow == 'create';
    const formData = new FormData();
    formData.append('MapId', layer.MapId);
    if (!isCreationFlow) {
      formData.append('LayerId', layer.LayerId);
      formData.append('layerName', layer.layerName || '');
    }
    formData.append('layerType', layer.layerType);
    formData.append('geometry', JSON.stringify(layer.geometry));
    formData.append('layerBounds', layer.layerBounds || '""');
    formData.append('layerLatLng', layer.layerLatLng);

    let path: string;
    switch (ctx) {
      case LayerContext.Area:
        {
          path = ctx;
          formData.append('AreaId', layer.AreaId || '');
          if (isCreationFlow) {
            const layerName = layer.layerName || layer.areaName || layer.AreaId || '';
            formData.append('layerName', layerName);
          }
        }
        break;
      case LayerContext.Sensor:
      case LayerContext.Undefined_Sensor:
        {
          path = LayerContext.Sensor;
          formData.append('AreaId', layer.AreaId || '');
          formData.append('SensorId', layer.SensorId || '');
          if (isCreationFlow) {
            const layerName = layer.layerName || layer.SensorId || '';
            formData.append('layerName', layerName);
          }
        }
        break;
      case LayerContext.Gateway:
        {
          path = ctx;
          formData.append('GatewayId', layer.GatewayId);
          if (isCreationFlow) {
            const layerName = layer.layerName || layer.GatewayId || '';
            formData.append('layerName', layerName);
          }
        }
        break;
      default:
        break;
    }

    if (!path) {
      if (onFinalized) {
        onFinalized();
      }
      console.warn(`Unknown layer context ${ctx}.`);
      return;
    }

    if (!onFinalized) {
      this.busySubject.next(true);
    }

    const action = isCreationFlow ? 'create' : 'update';
    const url: string = `layer/${action}-${path}`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        if (this.isDestroyed) {
          return;
        }
        if (onFinalized) {
          onFinalized();
        } else {
          this.busySubject.next(false);
        }
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let message = isCreationFlow ? 'created successfully' : 'updated successfully';
          message = `${path.titlecase()} ${message}`;
          this.toast.showSnackbar({ message, panelClass: 'success' });
          if (onResult) {
            const result = res.item as Layer;
            onResult(result);
          }
          if (ctx != LayerContext.Area) {
            this.countMarkers();
          }
        },
        error: this.errorFn
      }), 'saveLayerSub');
  }

  deleteLayer(id: string, onComplete: () => void): void {
    this.busySubject.next(true);
    const url: string = 'layer/delete';
    const formData = new FormData();
    formData.append('LayerId', id);
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.busySubject.next(false)))
        .subscribe({
          next: () => {
            if (this.isDestroyed) {
              return;
            }
            if (onComplete) {
              onComplete();
            }
            this.countMarkers();
          },
          error: this.errorFn
        }), 'deleteLayerSub');
  }

  deleteLayers(ids: string[], onComplete: () => void): void {
    this.busySubject.next(true);
    const url: string = 'layer/delete-all';
    const formData = new FormData();
    formData.append('LayerIds', ids.join());
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.busySubject.next(false)))
        .subscribe({
          next: () => {
            if (this.isDestroyed) {
              return;
            }
            if (onComplete) {
              onComplete();
            }
          },
          error: this.errorFn
        }), 'deleteLayersSub');
  }

  /* Context menu functions end */

  /* Main menu functions */

  assignChannel(mapId: string): void {
    this.busySubject.next(true);
    const url: string = 'map/assign-channel';
    const formData = new FormData();
    formData.append('MapId', mapId);
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.busySubject.next(false)))
        .subscribe({
          next: () => {
            if (this.isDestroyed) {
              return;
            }
            this.onActionSuccess();
          },
          error: this.errorFn
        }), 'assignChannelSub');
  }

  requestImages(mapId: string): void {
    this.busySubject.next(true);
    const url: string = 'map/enable-image-upload';
    const formData = new FormData();
    formData.append('MapId', mapId);
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.busySubject.next(false)))
        .subscribe({
          next: () => {
            if (this.isDestroyed) {
              return;
            }
            this.onActionSuccess();
          },
          error: this.errorFn
        }), 'requestImagesSub');
  }

  dropPower(mapId: string): void {
    this.busySubject.next(true);
    const url: string = 'map/drop-power';
    const formData = new FormData();
    formData.append('MapId', mapId);
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.busySubject.next(false)))
        .subscribe({
          next: () => {
            if (this.isDestroyed) {
              return;
            }
            this.onActionSuccess();
          },
          error: this.errorFn
        }), 'dropPowerSub');
  }

  private onActionSuccess(): void {
    this.toast.showSnackbar({
      message: 'Action performed successfully',
      panelClass: 'success'
    });
  }

  /* Main menu functions end */

  loadGatewayData(id: string,
    onComplete: (data: any) => void,
    onFinalized?: () => void
  ): void {

    const url: string = `gateway?singleData=1&GatewayId=${id}`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        if (this.isDestroyed) {
          return;
        }
        if (onFinalized) {
          onFinalized();
        }
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          const gateway = items[0];
          if (onComplete && gateway) {
            onComplete(gateway);
          }
        },
        error: this.errorFn
      }), 'gatewaySub');
  }

  loadSensorData(id: string,
    onComplete: (data: any) => void,
    onFinalized?: () => void
  ): void {

    const url: string = `sensor?singleData=1&SensorId=${id}`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        if (this.isDestroyed) {
          return;
        }
        if (onFinalized) {
          onFinalized();
        }
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          const sensor = items[0];
          if (onComplete && sensor) {
            onComplete(sensor);
          }
        },
        error: this.errorFn
      }), 'sensorSub');
  }

}
