import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { debounceTime, fromEvent, take } from 'rxjs';
import { IPage } from '../../../../../commons/page';
import { DataType, Property, PropertyRow } from '../../../../../commons/property';
import { RoutePage } from '../../../../../commons/route.page';
import { copy } from '../../../../../utils/copy';
import { evaluate, getAbsoluteUrl, toAnciable } from '../../../../../utils/utils';
import { ChangeConfirmationComponent, DialogData, Result } from '../../../../../views/shared/dialogs/change-confirmation/change-confirmation.component';
import { DeleteConfirmationComponent } from '../../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { MapDialogComponent } from '../map-dialog/map-dialog.component';
import { MapDetailVM } from '../maps.model';
import { FloorConfigComponent } from './floor-config/floor-config.component';
import { ContextMenu, FeatureWrapper as Feature } from './map';
import { MapBll } from './map.bll';
import { Layer, LayerContext, LayerDraw } from './map.model';
import { OverlayService } from './popup/overlay.service';
import { SensorMapComponent } from './sensor-map/sensor-map.component';

@Component({
  standalone: false,
  selector: 'app-map',
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
  providers: [OverlayService, MapBll, MatTooltip]
})
export class MapPage extends RoutePage implements OnInit, IPage {

  @ViewChild(MatMenuTrigger, { static: true }) contextMenuRef: MatMenuTrigger;

  Context = LayerContext; // layer context

  map: MapDetailVM;

  isLayersLoading: boolean;

  isLoading: boolean;

  busy: boolean;

  fullscreen: boolean;

  layersControl = new FormControl([]);

  private detail: PropertyRow[];

  private _canView: boolean;

  private _canUpdate: boolean;

  private _canDelete: boolean;

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy || this.isLayersLoading;
  }

  get canView(): boolean {
    return this._canView;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this._canUpdate;
  }

  get canDelete(): boolean {
    return !this.isLoading && this._canDelete;
  }

  get canRequestImage(): boolean {
    return this.bll.canManageImage;
  }

  get mapId(): string {
    return this.map.id;
  }

  get isSmallScreen(): boolean {
    return this.windowWidth < 800;
  }

  get properties(): Property[] | undefined {
    return this.detail && this.detail.reduce((acc: Property[], one: PropertyRow) => acc.concat(one.data), []);
  }

  get tableData(): any[] | undefined {
    if (!this.isSmallScreen) {
      return this.detail;
    }
    const properties = this.properties || [];
    return properties.sort((a, b) => a.order - b.order);
  }

  get displayedColumns(): string[] {
    return this.isSmallScreen ? [
      'label1',
      'value1'
    ] : [
      'label1',
      'value1',
      'label2',
      'value2'
    ];
  }

  /* Context menu get accessors */
  get contextMenu(): ContextMenu | undefined {
    return this.contextMenuRef.menuData;
  }

  get menuList(): string[] {
    return this.contextMenu?.menuItems || [];
  }

  get canDeleteArea(): boolean {
    return this.bll.canDeleteArea;
  }

  get canDeleteLayers(): boolean {
    if (!this.canDeleteArea) {
      return false;
    }
    return this.bll.selection.length > 0;
  }

  get canDeleteLayer(): boolean {
    const menu = this.contextMenu;
    if (menu.isNewLayer) {
      return true;
    }
    const context = menu._context;
    if (context == LayerContext.Gateway) {
      return this.bll.canManageGateway;
    }
    if (context == LayerContext.Sensor) {
      return this.bll.canManageSensor;
    }
    return context == LayerContext.Undefined_Sensor;
  }

  get tooltipDeleteLayer(): string {
    const menu = this.contextMenu;
    const context = menu._context;
    if (context == LayerContext.Gateway) {
      return 'Delete Gateway not allowed';
    }
    if (context == LayerContext.Sensor) {
      return 'Delete Sensor not allowed';
    }
    return '';
  }

  get canSaveLayer(): boolean {
    return this.contextMenu?.canSave;
  }

  get canDiscardLayer(): boolean {
    return this.contextMenu?.canDiscard;
  }
  /* Context menu get accessors end */

  get canSave(): boolean {
    return false; // Don't show 'Save Changes' button
  }

  get canDeactivate(): boolean {
    return !this.dirty;
  }

  get dirty(): boolean {
    return this.bll.isMapDirty;
  }

  get dialog(): MatDialog {
    return this.bll.dialog;
  }

  get pageTitle(): string {
    return this.map?.name || 'Map View';
  }

  constructor(
    private router: Router,
    private nav: NavController,
    private tooltip: MatTooltip,
    public bll: MapBll
  ) {
    super();
  }

  private updateTitle(): void {
    this.setPageTitle(this.pageTitle);
  }

  ngOnInit(): void {
    this.tooltip.tooltipClass = 'map-tooltip';
    this.bll.setTooltip(this.tooltip);
    this.addResizeListener();
    const state = this.router.getCurrentNavigation()?.extras?.state as any;
    if (state?.id) {
      this.map = state;
      this.updateTitle();
    }
    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canView = config?.includes('mapView');
      this._canUpdate = config?.includes('mapUpdate');
      this._canDelete = config?.includes('mapDelete');
      if (this._canView) {
        this.initView();
      }
    });
  }

  private initView(): void {
    this.addFullscreenListener();
    this.addSubscription(this.bll.isLayersLoading$.subscribe(x => this.isLayersLoading = x));
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));

    this.addSubscription(this.layersControl.valueChanges
      .pipe(debounceTime(200))
      .subscribe((ids: string[]) => {
        this.bll.filter(ids);
      }));

    this.createDetail();
    this.bll.setContextMenu(this.contextMenuRef);
    this.addSubscription(this.bll.route.params.subscribe(params => {
      const id: string = params.id;
      this.bll.loadMapDetail(id, (map: MapDetailVM) => {
        this.map = map;
        this.updateTitle();
        this.updateDetail();
        this.markLayersDirty();
      });
    }));
  }

  private addResizeListener(): void {
    this.addSubscription(fromEvent(window, 'resize').subscribe((event: any) => {
      this.windowWidth = event.target.innerWidth;
      const enable = !this.isSmallScreen;
      this.bll.menu.enable(enable);
    }));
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
          this.bll.closeOverlays();
          this.fullscreen = false;
        }
      }));
  }

  private markLayersDirty(): void {
    this.bll.markLayersDirty();
  }

  getLabel(a: any): string {
    return a instanceof PropertyRow ? a.data[0]?.label : a.label;
  }

  getValue(a: any): string {
    return a instanceof PropertyRow ? a.data[0]?.value : a.value;
  }

  toggleFullscreen(): void {
    const div = document.getElementById('map-wrapper');
    this.bll.closeOverlays();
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

  private updateDetail(): void {
    if (!this.detail) {
      return;
    }
    this.properties.forEach(x => {
      if (!x) return;
      const value = this.map[x.key];
      x.value = x.type == DataType.Boolean ? toAnciable(value) : evaluate(value);
    });
  }

  private createDetail(): void {
    const location = new Property('location', 'Location', this.map?.location, DataType.String, 1);
    const building = new Property('building', 'Building', this.map?.building, DataType.String, 2);
    const floor = new Property('floor', 'Floor', this.map?.floor, DataType.String, 3);
    const asset = new Property('assetEnabled', 'Asset Enabled', toAnciable(this.map?.assetEnabled), DataType.Boolean, 4);

    const row1 = new PropertyRow();
    row1.data.push(location, floor);

    const row2 = new PropertyRow();
    row2.data.push(building, asset);

    this.detail = [row1, row2];
  }

  editMap(): void {
    const map = copy(this.map);
    const data = { map, bll: this.bll, flow: 'edit' };
    const dialog = this.dialog.open(MapDialogComponent, {
      data,
      width: '65%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: MapDetailVM) => {
        if (!result) {
          return;
        }
        const update = result.imageUpdated ? LayerDraw.Image : LayerDraw.None;
        this.updateMap(update);
      });
  }

  private updateMap(policy?: LayerDraw): void {
    this.bll.loadMapDetail(this.mapId, (map: MapDetailVM) => {
      this.map = map;
      this.updateTitle();
      this.updateDetail();
    }, policy);
  }

  deleteMap(): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Map',
      question: `Are you sure you want to delete map <strong>${this.map.name}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteMap(this.mapId, () => {
          this.bll.toast.showSnackbar({
            message: 'Map deleted successfully',
            panelClass: 'success'
          });
          this.openMapsPage(true);
        });
      });
  }

  /* Context menu functions */

  isVisible(key: string): boolean {
    return this.menuList.includes(key);
  }

  edit(): void {
    const menu = this.contextMenu;
    if (menu.isPoint) {
      this.saveSensorLayer();
      return;
    }
    this.contextMenu.edit();
  }

  // Resize & Drag
  resize(): void {
    this.contextMenu.resize();
  }

  drag(): void {
    this.contextMenu.drag();
  }

  rotate(): void {
    this.contextMenu.rotate();
  }

  clone(): void {
    this.contextMenu.clone();
  }

  discard(): void {
    this.contextMenu.discard();
  }

  save(): void {
    const menu = this.contextMenu;
    menu.removeInteractions();
    if (menu.isNewLayer) {
      menu.ctx == LayerContext.Area
        ? this.createAreaLayer()
        : this.saveSensorLayer();
    } else {
      this.updateLayer();
    }
  }

  private createAreaLayer(): void {
    const menu = this.contextMenu;
    const layer = menu.getLayerGeom(this.mapId);
    const dialog = this.bll.createArea(layer);
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: Layer) => {
        if (!result) {
          return;
        }
        this.onSave(menu, result);
      });
  }

  private updateLayer(): void {
    const menu = this.contextMenu;
    const layer = menu.getLayer(this.mapId);
    this.bll.saveLayer(layer, menu.context, (_result: Layer) => {
      this.onSave(menu, layer);
    });
  }

  private saveSensorLayer(): void {
    const menu = this.contextMenu;
    const layer = menu.getLayer(this.mapId);
    const flow = menu.isNewLayer ? 'create' : 'edit';
    const data = {
      layer,
      flow,
      bll: this.bll,
      base: menu.baseLayer,
      ctx: menu.context
    };
    const dialog = this.dialog.open(SensorMapComponent, {
      data,
      width: '50%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog
      .afterClosed()
      .pipe(take(1))
      .subscribe((result: Layer) => {
        if (!result) {
          return;
        }
        const l = Object.assign({}, layer, result);
        l.sensorAreaId = l.AreaId;
        this.onSave(menu, l);
      });
  }

  private onSave(menu: ContextMenu, layer: Layer): void {
    if (menu) {
      const feature = menu.feature;
      feature.set('id', layer.LayerId);
      feature.set('layer', layer);
      menu.onSave();
    }
    this.markLayersDirty();
  }

  delete(): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const menu = this.contextMenu;
    const layerId = menu.layer?.LayerId;
    const names: { [key: string]: string } = {
      area: 'Area',
      marker: 'Marker',
      sensor: 'Sensor',
      gateway: 'Gateway',
      undefined_sensor: 'Undefined Sensor'
    };
    const context = menu.context || menu.ctx;
    const layer: string = names[context];
    const data: any = {
      title: `Delete ${layer}`,
      question: `Are you sure you want to delete this <strong>${layer}<strong>?`,
      message: menu.isNewLayer ? undefined : 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '500px',
      data: data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        if (!layerId) {
          menu && menu.delete();
          return;
        }
        const onDelete = () => {
          menu && menu.delete();
          this.bll.toast.showSnackbar({
            message: `${layer} deleted successfully`,
            panelClass: 'success'
          });
          this.markLayersDirty();
        };
        this.bll.deleteLayer(layerId, onDelete);
      });
  }

  deleteAll(): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const menu = this.contextMenu;
    const selection = this.bll.selection;
    const count = selection.length;
    const data: any = {
      title: 'Delete Areas',
      question: `Are you sure you want to delete the <strong>selected (${count}) areas<strong>?`,
      message: 'Once they are deleted they can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        const layers = selection
          .map(x => new Feature(x))
          .map(x => x.id)
          .filter(x => !!x);
        if (!layers.length) {
          menu && menu.deleteAll(selection);
          return;
        }
        const onDelete = () => {
          menu && menu.deleteAll(selection);
          this.bll.toast.showSnackbar({
            message: `Selected Areas (${count}) deleted successfully`,
            panelClass: 'success'
          });
          this.updateMap(LayerDraw.Vector);
          this.markLayersDirty();
        };
        this.bll.deleteLayers(layers, onDelete);
      });
  }

  /* Context menu functions end */

  /* Main menu functions */

  updateConfig(): void {
    const data = { bll: this.bll };
    this.dialog.open(FloorConfigComponent, {
      data,
      width: '50%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  assignChannel(): void {
    const data: DialogData = {
      title: 'Confirmation',
      question: 'You have to complete Gateway channel mapping first. Are you sure you want to continue?',
      keepEditingButtonText: 'Not Now',
      saveChangesButtonText: 'Yes, Continue'
    }
    const dialog = this.dialog.open(ChangeConfirmationComponent, { width: '520px', data });
    dialog
      .afterClosed()
      .pipe(take(1))
      .subscribe((result: Result) => {
        if (result == Result.Save) {
          this.bll.assignChannel(this.mapId);
        }
      });
  }

  requestImages(): void {
    const data: DialogData = {
      title: 'Confirmation',
      question: 'This will enable image uplaod. Are you sure you want to continue?',
      keepEditingButtonText: 'Not Now',
      saveChangesButtonText: 'Yes, Continue'
    }
    const dialog = this.dialog.open(ChangeConfirmationComponent, { width: '520px', data });
    dialog
      .afterClosed()
      .pipe(take(1))
      .subscribe((result: Result) => {
        if (result == Result.Save) {
          this.bll.requestImages(this.mapId);
        }
      });
  }

  dropPower(): void {
    const data: DialogData = {
      title: 'Confirmation',
      question: 'This will set sensor/gateway power to lowest setting. Are you sure you want to continue?',
      keepEditingButtonText: 'Not Now',
      saveChangesButtonText: 'Yes, Continue'
    }
    const dialog = this.dialog.open(ChangeConfirmationComponent, { width: '520px', data });
    dialog
      .afterClosed()
      .pipe(take(1))
      .subscribe((result: Result) => {
        if (result == Result.Save) {
          this.bll.dropPower(this.mapId);
        }
      });
  }

  /* Main menu functions end */

  private openMapsPage(refresh?: boolean): void {
    this.nav.navigateBack(`maps?refresh=${refresh}`);
  }

  saveChanges(): void {
    // noop
  }

  discardChanges(): void {
    // noop
  }

  getLink(url: string): string {
    return getAbsoluteUrl(url);
  }

}
