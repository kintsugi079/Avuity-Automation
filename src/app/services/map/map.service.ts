import { Injectable } from '@angular/core';
import Feature from 'ol/Feature';
import Map from 'ol/Map';
import View from 'ol/View';
import { defaults } from 'ol/control';
import { getCenter } from 'ol/extent';
import { Circle as CircleObj, Point, Polygon } from 'ol/geom';
import Draw from 'ol/interaction/Draw';
import ImageLayer from 'ol/layer/Image';
import { default as Vector } from 'ol/layer/Vector';
import Projection from 'ol/proj/Projection';
import { Vector as VectorSource } from 'ol/source';
import Static from 'ol/source/ImageStatic';
import { Fill, Icon, Stroke, Style, Text } from 'ol/style';
import { fromEvent } from 'rxjs';
import { Base } from '../../commons/base';
import { isUndefined } from '../../utils/utils';
import { DeviceService } from '../device/device.service';
import { StorageService } from '../storage/storage.service';

@Injectable({
  providedIn: 'root'
})
export class MapService extends Base {

  source: any;

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(
    private device: DeviceService,
    private storage: StorageService
  ) {
    super();
  }

  createFeatures(layers: any[], labelFn?: (l: any) => string, textStyle?: boolean): any {
    const features = [];
    const length = layers.length;
    for (let i = 0; i < length; i++) {
      const x = layers[i];
      const layer = x.data;
      const layerType = layer.layerType;

      if (layerType == 'rectangle') {

        const lbn = layer.layerBounds.split('(')[1].split(',');
        const lll = layer.layerLatLng.split('(')[1].split(',');
        const x1 = +lbn[0];
        const y1 = +lbn[1].split(')')[0].trim();
        const x2 = +lll[0];
        const y2 = +lll[1].split(')')[0].trim();

        const w = x2 - x1;
        const h = y2 - y1;

        const x3 = x1 + w;
        const y3 = y2 - h;
        const x4 = x2 - w;
        const y4 = y1 + h;
        features.push(this.createPolygonFeatures([[[y4, x4], [y1, x1], [y3, x3], [y2, x2]]], x, labelFn));

      } else if (layerType == 'polygon') {
        const coorArr = [];
        const arr = layer.layerLatLng.split('LatLng(');
        const len = arr.length;
        for (let k = 0; k < len; k++) {
          const coords = arr[k];
          if (coords) {
            const c = coords.split(')')[0].split(',');
            const lat = +c[0];
            const long = +c[1].trim();
            coorArr.push([long, lat]);
          }
        }
        features.push(this.createPolygonFeatures([coorArr], x, labelFn));

      } else if (layerType == 'circle') {
        const lll = layer.layerLatLng.split('(')[1].split(',');
        const lat = +lll[0];
        const long = +lll[1].split(')')[0].trim();
        const radius: number = layer.layerBounds ? +layer.layerBounds : 70;
        features.push(this.createCircleFeatures([long, lat], radius, x, labelFn));

      } else if (layerType == 'Image') {
        if (layer.previousLayerType == 'polygon') {
          const coorArr = [];
          const arr = layer.layerLatLng.split('LatLng(');
          const len = arr.length;
          for (let j = 0; j < len; j++) {
            const coords = arr[j];
            if (coords) {
              const c = coords.split(')')[0].split(',');
              const lat = +c[0];
              const long = +c[1].trim();
              coorArr.push([long, lat]);
            }
          }
          const midLong = (coorArr[0][0] + coorArr[2][0]) / 2;
          const midLat = (coorArr[0][1] + coorArr[2][1]) / 2;
          features.push(this.createImageFeatures([midLong, midLat], x));

        } else if (layer.previousLayerType == 'rectangle') {

          const lbn = layer.layerBounds.split('(')[1].split(',');
          const lll = layer.layerLatLng.split('(')[1].split(',');

          const x1 = +lbn[0];
          const y1 = +lbn[1].split(')')[0].trim();
          const x2 = +lll[0];
          const y2 = +lll[1].split(')')[0].trim();

          const midLat = (x1 + x2) / 2;
          const midLong = (y2 + y1) / 2;

          features.push(this.createImageFeatures([midLong, midLat], x));

        } else if (layer.previousLayerType == 'circle') {
          const lll = layer.layerLatLng.split('(')[1].split(',');
          const lat = +lll[0];
          const long = +lll[1].split(')')[0].trim();
          features.push(this.createImageFeatures([long, lat], x));

        }
      }
      else if (layerType == 'marker') {
        // Adding marker handling
        const lll = layer.layerLatLng.split('(')[1].split(',');
        const lat = +lll[0];
        const long = +lll[1].split(')')[0].trim();

        const marker = this.createMarkerFeature([long, lat]);
        features.push(marker);

      }
    }

    return features.length > 0 ? this.createVectorLayer(features, textStyle) : new Vector();
  }

  private createPolygonFeatures(coordinates: any[], l: any, labelFn?: (l: any) => string): Feature {
    const layer = l.data;
    const color = l.color;
    const label = labelFn ? labelFn(l) : layer.areaName;

    const polygonFeature = new Feature({
      geometry: new Polygon(coordinates),
      name: label,
      id: layer.AreaId,
      color: color
    });
    polygonFeature.setId(layer.AreaId);
    return polygonFeature;
  }

  private createCircleFeatures(coordinates: number[], radius: number, l: any, labelFn?: (l: any) => string): Feature {
    const layer = l.data;
    const color = l.color;
    const label = labelFn ? labelFn(l) : layer.areaName;

    const circleFeature = new Feature({
      geometry: new CircleObj(coordinates, radius),
      name: label,
      id: layer.AreaId,
      color: color
    });
    circleFeature.setId(layer.AreaId);
    return circleFeature;
  }

  private createImageFeatures(coordinates: number[], l: any): Feature {
    const layer = l.data;
    const imageFeature = new Feature({
      type: 'icon',
      geometry: new Point(coordinates),
      id: layer.LayerId,
      name: layer.userName,
      image: layer.userPicture
    });
    imageFeature.setId(layer.LayerId);
    return imageFeature;
  }

  private createMarkerFeature(coordinates: [number, number]): Feature {
    const marker = new Feature({
      geometry: new Point(coordinates),
    });

    marker.setStyle(new Style({
      image: new Icon({
        src: '../assets/icons/png/marker.png',
        scale: 0.8,
        anchor: [0.5, 1]
      })
    }));

    return marker;
  }

  private createVectorLayer(features: any[], textStyle?: boolean): any {
    const source = new VectorSource({ features, useSpatialIndex: false });
    this.source = source;

    const layer = new Vector({
      source,
      style: (feature) => {
        const style = new Style({
          text: textStyle ? new Text({
            text: feature.get('name'),
            font: 'bold 12px Calibri,sans-serif',
            fill: new Fill({ color: '#000' }),
            backgroundFill: new Fill({ color: '#fff' }),
            stroke: new Stroke({ color: '#fff', width: 1 }),
            padding: [0, 2, 0, 2]
          }) : new Text({
            text: feature.get('name'),
            font: 'bold 12px Calibri,sans-serif',
            fill: new Fill({ color: '#000' }),
            stroke: new Stroke({ color: '#fff', width: 2 })
          })
        });

        const image = feature.get('image');

        if (image === null) {
          style.setImage(new Icon({
            scale: 0.5,
            src: '../../../assets/icon/user-map.png',
            rotateWithView: true
          }));
          const textStyle = style.getText();
          textStyle.setOffsetY(15);
        } else if (image) {
          style.setImage(new Icon({
            scale: 0.5,
            src: `${this.baseUrl}${image}`,
            rotateWithView: true
          }));
          const targetWidth = 27;
          const im = style.getImage().getImage(1);
          if (im.width > 0) {
            style.getImage().setScale(targetWidth / im.width);
          } else if (im instanceof HTMLImageElement) {
            im.addEventListener('load', (_e) => {
              style.getImage().setScale(targetWidth / im.width);
            });
          }
          const textStyle = style.getText();
          textStyle.setOffsetY(15);
          textStyle.setFont('9px Calibri,sans-serif');
        }

        const color = feature.get('color');

        if (isUndefined(color)) {
          return style;
        }

        let fillColor: string;
        let strokeColor: string;
        let strokeWidth: number = 2;

        switch (color) {
          case -1:
            // Paint Light Green
            fillColor = 'rgba(92, 174, 114, 0.3)';
            strokeColor = 'rgba(92, 174, 114, 0.3)';
            strokeWidth = 1;
            break;

          case -2:
            // Paint Grey
            fillColor = '#c0c0c0';
            strokeColor = '#aaaaaa';
            strokeWidth = 1;
            break;

          case 0:
            // Paint Green
            fillColor = 'rgba(92, 174, 114, 0.8)';
            strokeColor = '#498057';
            break;

          case 1:
            // Paint Yellow
            fillColor = 'rgba(244, 208, 36, 0.8)';
            strokeColor = '#f2b50b';
            break;

          case 2:
            // Paint Red
            fillColor = 'rgba(224, 74, 74, 0.5)';
            strokeColor = '#d90404';
            break;

          case 3:
            // Paint Orange
            fillColor = 'rgba(255, 127, 80, 0.8)';
            strokeColor = '#FF7F50';
            break;

          case 4:
            // Paint Violet
            fillColor = 'rgba(221, 160, 221, 0.8)';
            strokeColor = '#DDA0DD';
            break;

          case 5:
            // Paint Blue
            fillColor = 'rgba(114, 188, 212, 0.7)';
            strokeColor = '#72bcd4';
            break;

          case 6:
            // Paint Vanilla
            fillColor = '#FEE7A1';
            strokeColor = '#FFD75D';
            break;

          case 7:
            // Paint Light Blue
            fillColor = '#3388ffa3';
            strokeColor = '#3388ff';
            break;

          case 8:
            // Paint Light Orange
            fillColor = 'rgba(255, 154, 0, 0.5)';
            strokeColor = 'rgba(255, 154, 0, 1)';
            break;

          case 9:
            // Paint Blue with opacity
            fillColor = 'rgba(24,144,255, 0.7)';
            strokeColor = '#bfe0ff';
            break;

          default:
            console.warn(`Unhandled color ${color}`);
            break;
        }

        if (fillColor) {
          style.setFill(new Fill({ color: fillColor }));
          style.setStroke(new Stroke({ color: strokeColor, width: strokeWidth }));
          // style.setImage(new Circle({ radius: 7, fill: new Fill({ color: fillColor }) }));
        }

        return style;
      }
    });
    return layer;
  }

  /**
   * Creates content element compatible with Google Advanced Marker.
   * Allows optional label styling to fit different report UIs.
   */
  public createAdvancedContent(
    text: string,
    iconUrl: string,
    labelOptions?: { color?: string; fontWeight?: string; fontFamily?: string; fontSize?: string }
  ): HTMLElement {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.alignItems = 'center';
    container.style.gap = '6px';

    const toColor = (url: string): string => {
      if (!url) return '#1890FF';
      if (url.includes('red-dot')) return '#EA4335';
      if (url.includes('green-dot')) return '#34A853';
      if (url.includes('yellow-dot')) return '#FBBC04';
      if (url.includes('blue-dot')) return '#4285F4';
      if (url.includes('marker-black')) return '#000000';
      return '#1890FF';
    };
    const bg = toColor(iconUrl);

    try {
      const PinCtor: any = (google as any)?.maps?.marker?.PinElement;
      if (PinCtor) {
        const pin = new PinCtor({ background: bg, borderColor: '#202124', glyphColor: '#ffffff' });
        container.appendChild(pin.element || pin);
      } else {
        const pin = document.createElement('div');
        pin.style.width = '24px';
        pin.style.height = '24px';
        pin.style.borderRadius = '50%';
        pin.style.background = bg;
        pin.style.border = '2px solid #fff';
        pin.style.boxShadow = '0 1px 2px rgba(0,0,0,0.3)';
        container.appendChild(pin);
      }
    } catch {
      const pin = document.createElement('div');
      pin.style.width = '24px';
      pin.style.height = '24px';
      pin.style.borderRadius = '50%';
      pin.style.background = bg;
      pin.style.border = '2px solid #fff';
      pin.style.boxShadow = '0 1px 2px rgba(0,0,0,0.3)';
      container.appendChild(pin);
    }

    const label = document.createElement('span');
    label.textContent = text || '';
    // Default styling (Booking/Sensor dashboards)
    label.style.color = labelOptions?.color ?? 'blue';
    label.style.fontWeight = labelOptions?.fontWeight ?? 'bold';
    if (labelOptions?.fontFamily) label.style.fontFamily = labelOptions.fontFamily;
    if (labelOptions?.fontSize) label.style.fontSize = labelOptions.fontSize;
    container.appendChild(label);

    return container;
  }

  drawFeature(map: Map, type: any): any {
    const draw = new Draw({
      source: this.source,
      type,
    });
    map.addInteraction(draw);
    return { source: this.source, draw, map };
  }

  generateMap(mapData: any, mapTarget: string, gap: number = 20): Map {
    const isMobile = this.device.isMobile();
    // Coerce values and provide safe fallbacks to avoid undefined mapWidth/mapHeight/scale
    let width = Number(mapData?.mapWidth);
    let height = Number(mapData?.mapHeight);
    let scale = Number(mapData?.mapScale);

    if (!isFinite(width) || width <= 0) {
      width = 1000; // fallback width
    }
    if (!isFinite(height) || height <= 0) {
      height = 1000; // fallback height
    }
    if (!isFinite(scale)) {
      scale = 1; // fallback scale
    }

    const showZoomCntrl = mapData.hasOwnProperty('showZoomCntrl') ? mapData.showZoomCntrl : !isMobile;
    const crs = 'EPSG:4326';

    const extent = [0, 0, width / scale, height / scale];
    const projection = new Projection({
      code: crs,
      units: 'pixels',
      extent: extent
    });
    const center = getCenter(extent);

    const map = new Map({
      layers: [
        new ImageLayer({
          source: new Static({
            url: `${mapData.floorplanImg}`,
            projection: projection,
            imageExtent: extent
          })
        })
      ],
      moveTolerance: 5,
      pixelRatio: 1,
      target: mapTarget,
      view: new View({
        projection: projection,
        center: center,
        rotation: 0
      }),
      controls: defaults({
        attribution: false,
        zoom: showZoomCntrl,
        rotate: false
      })
    });
    const padding = [gap, gap, gap, gap];
    const options = { padding };
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      if (this.isDisposed(map)) {
        return;
      }
      map.updateSize();
      map.getView().fit(extent, options);
      if (isMobile && width == 4944 && height == 3141 && scale == 5) {
        map.getView().setZoom(1.2);
      }
      clearTimeout(to);
    });

    this.addSubscription(fromEvent(window, 'mapResize')
      .subscribe((_event: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (this.isDisposed(map)) {
          return;
        }
        map.updateSize();
        map.getView().fit(extent, options);
      }), mapTarget);
    return map;
  }

  private isDisposed(map: any): boolean {
    return map?.disposed;
  }

}
