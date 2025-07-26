import { Component, ElementRef, Input, OnInit } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import Map from 'ol/Map';
import Vector from 'ol/layer/Vector';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { MapService } from '../../../../../services/map/map.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { Area, Layer, MapData, MapVM, ModalData } from '../temperature-alerts.model';
import { CommonModule } from '@angular/common';

const FLOOR_COLOR = 7;

const SELECTION_COLOR = 8;

@Component({
  standalone: false,
  selector: 'app-select-areas-modal',
  templateUrl: './select-areas-modal.component.html',
  styleUrls: ['./select-areas-modal.component.scss'],
  providers: [MatTooltip]
})
export class SelectAreasModalComponent extends Base implements OnInit {

  @Input() data: ModalData;

  isLoading: boolean;

  private map: Map;

  private layers: Layer[];

  private areas: Area[];

  private _mapName: string;

  get mapName(): string {
    return this._mapName || this.data.mapName;
  }

  get floorId(): string {
    return this.data.floor;
  }

  get selectedAreas(): Area[] {
    return this.data.areas;
  }

  get selection(): Layer[] {
    return this.layers ? this.layers.filter(x => x.color == SELECTION_COLOR) : [];
  }

  get hasSelection(): boolean {
    return this.selection.length > 0;
  }

  get overlay(): any {
    return this.tooltip as any;
  }

  get isTooltipVisible(): boolean {
    return this.overlay.showing;
  }

  constructor(
    private el: ElementRef,
    private tooltip: MatTooltip,
    private mapService: MapService,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.tooltip.tooltipClass = 'map-tooltip';
    this.loadAreas();
  }

  protected onDestroy(): void {
    if (this.map) {
      this.map.dispose();
    }
    super.onDestroy();
  }

  private loadAreas(): void {
    this.isLoading = true;
    const url: string = `map/sensor-data?floorId=${this.floorId}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.isLoading = false))
      .subscribe({
        next: (data: MapData) => {
          if (this.isDestroyed) {
            return;
          }
          this._mapName = data.map.mapName;
          this.areas = data.areas;
          const ids = this.selectedAreas.filter(x => x.FloorId == this.floorId).map(x => `${x.AreaId}`);
          this.layers = data.layers.map(x => {
            const color = ids.includes(x.AreaId) ? SELECTION_COLOR : FLOOR_COLOR;
            return { data: x, color };
          })
          this.drawMap(data.map);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'loadAreasSub');
  }

  private drawMap(data: MapVM): void {
    this.map = this.mapService.generateMap(data, 'select-areas-floor-map');
    this.addFeatures();
    this.addEventListener('click'); // click to toggle selection
    this.addEventListener('pointermove'); // hover over to show tooltip
  }

  private addFeatures(): void {
    const features = this.mapService.createFeatures(this.layers);
    this.map.getLayers().extend([features]);
  }

  private showTooltip(event: any, area: Area): void {
    const style = document.documentElement.style;
    style.setProperty('--map-tooltip-panel-left', `${event.clientX - 120}px`);
    style.setProperty('--map-tooltip-panel-top', `${event.clientY - 130}px`);
    const overlay = this.overlay;
    if (overlay.id == area.AreaId) {
      // Already showing with same message
      return;
    }
    overlay.id = area.AreaId;
    const message: string = `Area Name: ${area.areaName}\nArea Type: ${area.areaTypeName}\nCapacity: ${area.capacity}`;
    this.tooltip.message = message;
    this.addTooltipInnerHtml(area);
    if (this.isTooltipVisible) {
      // Already showing
      return;
    }
    overlay.showing = true;
    this.tooltip.show();
    this.addTooltipInnerHtml(area);
  }

  private addTooltipInnerHtml(area: Area): void {
    if (!this.isTooltipVisible) {
      return;
    }
    const to = setTimeout(() => {
      const component = document.getElementsByTagName('mat-tooltip-component')[0];
      const child = component?.children[0];
      if (child) {
        const message: string = `<strong>Area Name:</strong> ${area.areaName}\n<strong>Area Type:</strong> ${area.areaTypeName}\n<strong>Capacity:</strong> ${area.capacity}`;
        child.innerHTML = message;
      }
      clearTimeout(to);
    });
  }

  private hideTooltip(): void {
    const overlay = this.overlay;
    if (overlay.id) {
      delete overlay.id;
    }
    if (!this.isTooltipVisible) {
      // Already hidden
      return;
    }
    delete overlay.showing;
    this.tooltip.hide();
  }

  private addEventListener(type: any): void {
    this.map.getViewport().addEventListener(type, (event: any) => {
      if (this.isDestroyed) {
        return;
      }
      let hovering = false;
      const pixel = this.map.getEventPixel(event);
      const length = this.areas.length;
      const size = this.layers.length;
      this.map.forEachFeatureAtPixel(pixel, (feature, _layer) => {
        for (let i = 0; i < length; i++) {
          const area = this.areas[i];
          const areaId = area.AreaId;
          if (areaId == feature.getProperties().id) {
            for (let j = 0; j < size; j++) {
              const layer = this.layers[j];
              if (areaId == layer.data.AreaId) {
                if (type == 'click') {
                  const color = layer.color == SELECTION_COLOR ? FLOOR_COLOR : SELECTION_COLOR;
                  layer.color = color;
                  this.redrawMap();
                } else if (type == 'pointermove') {
                  hovering = true;
                  this.showTooltip(event, area);
                }
              }
            }
          }
        }
      });

      if (!hovering) {
        this.hideTooltip();
      }
    });
  }

  private redrawMap(): void {
    if (!this.map) {
      return;
    }
    const layers = this.map.getLayers().getArray();
    const length = layers.length;
    for (let i = 0; i < length; i++) {
      const layer = layers[i];
      if (layer instanceof Vector) {
        this.map.removeLayer(layer);
      }
    }
    this.addFeatures();
  }

  toggleAllSelection(select: boolean): void {
    const length = this.layers?.length;
    if (!length) {
      return;
    }
    const color = select ? SELECTION_COLOR : FLOOR_COLOR;
    for (let i = 0; i < length; i++) {
      const layer = this.layers[i];
      layer.color = color;
    }
    this.redrawMap();
  }

  close(): void {
    const ids = this.selection.map(x => x.data.AreaId);
    const areas = this.areas.filter(x => ids.includes(x.AreaId));
    const event = new Event('close'); // positive flow
    event['data'] = areas;
    this.el.nativeElement.dispatchEvent(event);
  }

  cancel(): void {
    const event = new Event('cancel'); // negative flow
    this.el.nativeElement.dispatchEvent(event);
  }

}
