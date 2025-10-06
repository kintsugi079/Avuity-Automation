import { Injectable } from '@angular/core';
import Feature from 'ol/Feature';
import Map from 'ol/Map';
import View from 'ol/View';
import { defaults } from 'ol/control';
import { getCenter } from 'ol/extent';
import { Circle as CircleObj, Point, Polygon } from 'ol/geom';
import Draw from 'ol/interaction/Draw';
import ImageLayer from 'ol/layer/Image';
import Vector from 'ol/layer/Vector';
import 'ol/ol.css';
import Projection from 'ol/proj/Projection';
import { Vector as VectorSource } from 'ol/source';
import Static from 'ol/source/ImageStatic';
import { Circle, Fill, Icon, Stroke, Style, Text } from 'ol/style';
import { fromEvent } from 'rxjs';
import { Base } from '../../commons/base';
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

  private isDisposed(map: any): boolean {
    return map?.disposed;
  }

  createFeatures(layers: any[], labelFn?: (l: any) => string, textStyle?: boolean): any {
    const features = [];
    const length = layers.length;
    for (let i = 0; i < length; i++) {
      const layer = layers[i];
      const layerType = layer.data.layerType;

      if (layerType === 'rectangle') {

        const x1 = +layer.data.layerBounds.split('(')[1].split(',')[0];
        const y1 = +layer.data.layerBounds.split('(')[1].split(',')[1].split(')')[0].trim();
        const x2 = +layer.data.layerLatLng.split('(')[1].split(',')[0];
        const y2 = +layer.data.layerLatLng.split('(')[1].split(',')[1].split(')')[0].trim();

        const w = x2 - x1;
        const h = y2 - y1;

        const x3 = x1 + w;
        const y3 = y2 - h;
        const x4 = x2 - w;
        const y4 = y1 + h;
        features.push(this.createPolygonFeatures([[[y4, x4], [y1, x1], [y3, x3], [y2, x2]]], layer, labelFn));
      } else if (layerType === 'polygon') {
        const coorArr = [];
        const arr = layer.data.layerLatLng.split('LatLng(');
        const len = arr.length;
        for (let k = 0; k < len; k++) {
          const coords = arr[k];
          if (coords) {
            const lat = +coords.split(')')[0].split(',')[0];
            const long = +coords.split(')')[0].split(',')[1].trim();
            coorArr.push([long, lat]);
          }
        }
        features.push(this.createPolygonFeatures([coorArr], layer, labelFn));

      } else if (layerType === 'circle') {
        const lat = +layer.data.layerLatLng.split('(')[1].split(',')[0];
        const long = +layer.data.layerLatLng.split('(')[1].split(',')[1].split(')')[0].trim();
        let radius: number;
        if (layer.data.layerBounds) {
          radius = +layer.data.layerBounds;
        } else {
          radius = 70;
        }
        features.push(this.createCircleFeatures([long, lat], radius, layer, labelFn));
      } else if (layerType === 'Image') {
        if (layer.data.previousLayerType == 'polygon') {
          const coorArr = [];
          const arr = layer.data.layerLatLng.split('LatLng(');
          const len = arr.length;
          for (let j = 0; j < len; j++) {
            const coords = arr[j];
            if (coords) {
              const lat = +coords.split(')')[0].split(',')[0];
              const long = +coords.split(')')[0].split(',')[1].trim();
              coorArr.push([long, lat]);
            }
          }
          const midLong = (coorArr[0][0] + coorArr[2][0]) / 2;
          const midLat = (coorArr[0][1] + coorArr[2][1]) / 2;
          features.push(this.createImageFeatures([midLong, midLat], layer));

        } else if (layer.data.previousLayerType == 'rectangle') {
          const x1 = +layer.data.layerBounds.split('(')[1].split(',')[0];
          const y1 = +layer.data.layerBounds.split('(')[1].split(',')[1].split(')')[0].trim();
          const x2 = +layer.data.layerLatLng.split('(')[1].split(',')[0];
          const y2 = +layer.data.layerLatLng.split('(')[1].split(',')[1].split(')')[0].trim();

          const midLat = (x1 + x2) / 2;
          const midLong = (y2 + y1) / 2;

          features.push(this.createImageFeatures([midLong, midLat], layer));

        } else if (layer.data.previousLayerType == 'circle') {
          const lat = +layer.data.layerLatLng.split('(')[1].split(',')[0];
          const long = +layer.data.layerLatLng.split('(')[1].split(',')[1].split(')')[0].trim();
          features.push(this.createImageFeatures([long, lat], layer));
        }
      }
      else if (layerType === 'marker') {
        // Adding marker handling
        const lat = +layer.data.layerLatLng.split('(')[1].split(',')[0];
        const long = +layer.data.layerLatLng.split('(')[1].split(',')[1].split(')')[0].trim();

        const marker = this.createMarkerFeature([long, lat]);
        features.push(marker);
      }
    }
    return features.length > 0 ? this.generateVectorLayer(features, textStyle) : new Vector();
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

  private createImageFeatures(coordinates: number[], layer): Feature {
    const imageFeature = new Feature({
      type: 'icon',
      geometry: new Point(coordinates),
      id: layer.data.LayerId,
      name: layer.data.userName,
      image: layer.data.userPicture
    });
    imageFeature.setId(layer.data.LayerId);
    return imageFeature;
  }

  createMarkerFeature(coordinates: [number, number]): Feature {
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

  private generateVectorLayer(features: any[], textStyle?: boolean): any {
    const source = new VectorSource({
      features: features,
      useSpatialIndex: false
    });
    this.source = source;

    const layer = new Vector({
      source: source,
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

        //Paint Yellow
        if (color == 1) {
          style.setFill(new Fill({
            color: 'rgba(244, 208, 36, 0.8)'
          }));
          style.setStroke(new Stroke({
            color: '#f2b50b',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgba(244, 208, 63, 0.8)'
            })
          }));
        }
        //Paint Red
        else if (color == 2) {
          style.setFill(new Fill({
            color: 'rgba(224, 74, 74, 0.5)'
          }));
          style.setStroke(new Stroke({
            color: '#d90404',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgba(224, 74, 74, 0.5)'
            })
          }));
        }
        //Paint Light Green
        else if (color == -1) {
          style.setFill(new Fill({
            color: 'rgba(92, 174, 114, 0.3)'
          }));
          style.setStroke(new Stroke({
            color: 'rgba(92, 174, 114, 0.3)',
            width: 1
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgba(92, 174, 114, 0.3)'
            })
          }));
        }
        //Paint Grey
        else if (color == -2) {
          style.setFill(new Fill({
            color: '#c0c0c0'
          }));
          style.setStroke(new Stroke({
            color: '#aaaaaa',
            width: 1
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: '#c0c0c0'
            })
          }));
        }
        //Paint Orange
        else if (color == 3) {
          style.setFill(new Fill({
            color: 'rgba(255, 127, 80, 0.8)'
          }));
          style.setStroke(new Stroke({
            color: '#FF7F50',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgba(255, 127, 80, 0.8)'
            })
          }));
        }
        // Paint Violet
        else if (color == 4) {
          style.setFill(new Fill({
            color: 'rgba(221,160,221, 0.8 )'
          }));
          style.setStroke(new Stroke({
            color: '#DDA0DD',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgba(221,160,221, 0.8 )'
            })
          }));
        }
        //Paint Blue
        if (color == 5) {
          style.setFill(new Fill({
            color: 'rgb(114, 188, 212, 0.7)'
          }));
          style.setStroke(new Stroke({
            color: '#72bcd4',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgb(114, 188, 212, 0.7)'
            })
          }));
        }
        //Paint Vanilla
        else if (color == 6) {
          style.setFill(new Fill({
            color: '#FEE7A1'
          }));
          style.setStroke(new Stroke({
            color: '#FFD75D',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: '#FEE7A1'
            })
          }));
        }
        //Paint Light Blue
        else if (color == 7) {
          style.setFill(new Fill({
            color: '#3388ffa3'
          }));
          style.setStroke(new Stroke({
            color: '#3388ff',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: '#3388ffa3'
            })
          }));
        }
        //Paint Light Orange
        else if (color == 8) {
          style.setFill(new Fill({
            color: 'rgba(255, 154, 0, 0.5)'
          }));
          style.setStroke(new Stroke({
            color: 'rgba(255, 154, 0, 1)',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgba(255, 154, 0, 0.5)'
            })
          }));
        }
        //Paint Green
        else if (color == 0) {
          style.setFill(new Fill({
            color: 'rgba(92, 174, 114, 0.8)'
          }));
          style.setStroke(new Stroke({
            color: '#498057',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgba(92, 174, 114, 0.8)'
            })
          }));
        } else if (color == 9) {//Blue with opacity
          style.setFill(new Fill({
            color: 'rgb(24,144,255, 0.7)'
          }));
          style.setStroke(new Stroke({
            color: '#bfe0ff',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgb(24,144,255, 0.7)'
            })
          }));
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
      type: type,
    });
    map.addInteraction(draw);
    return { source: this.source, draw: draw, map: map };
  }

  generateMap(mapData: any, mapTarget: string, gap: number = 20): Map {
    const isMobile = this.device.isMobile();
    const width = mapData.mapWidth;
    const height = mapData.mapHeight;
    const scale = mapData.mapScale;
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
    }, 0);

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

}
