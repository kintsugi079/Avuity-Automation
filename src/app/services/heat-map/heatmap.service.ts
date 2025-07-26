import { Injectable } from '@angular/core';
import Feature from 'ol/Feature';
import Map from 'ol/Map';
import View from 'ol/View';
import { defaults } from 'ol/control';
import { getCenter } from 'ol/extent';
import { Circle as CircleObj, Point, Polygon } from 'ol/geom';
import BaseLayer from 'ol/layer/Base';
import ImageLayer from 'ol/layer/Image';
import Vector from 'ol/layer/Vector';
import Projection from 'ol/proj/Projection';
import { Vector as VectorSource } from 'ol/source';
import Static from 'ol/source/ImageStatic';
import { Circle, Fill, Icon, Stroke, Style, Text } from 'ol/style';
import { fromEvent } from 'rxjs';
import { Base } from '../../commons/base';
import { startDownload } from '../../utils/download';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class HeatMapService extends Base {

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(private storage: StorageService) {
    super();
  }

  private isDisposed(map: any): boolean {
    return map?.disposed;
  }

  createFeatures(layers: any[]): any {
    const features = [];
    const length = layers.length;
    for (let i = 0; i < length; i++) {
      const layer = layers[i];
      if (layer.data.layerType === 'rectangle') {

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
        features.push(this.createPolygonFeatures([[[y4, x4], [y1, x1], [y3, x3], [y2, x2],]], layer));
      } else if (layer.data.layerType === 'polygon') {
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
        features.push(this.createPolygonFeatures([coorArr,], layer));

      } else if (layer.data.layerType === 'circle') {
        const lat = +layer.data.layerLatLng.split('(')[1].split(',')[0];
        const long = +layer.data.layerLatLng.split('(')[1].split(',')[1].split(')')[0].trim();
        const radius = +layer.data.layerBounds;
        features.push(this.createCircleFeatures([long, lat], radius, layer));
      }

      if (layer.data.layerType === 'Image') {
        if (layer.data.previousLayerType == 'polygon') {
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
    }
    return features.length ? this.generateVectorLayer(features) : new Vector();
  }

  private createPolygonFeatures(coordinates: any[], l: any): Feature {
    const layer = l.data;
    const color = l.color;

    const polygonFeature = new Feature({
      geometry: new Polygon(coordinates),
      name: layer.label,
      id: layer.AreaId,
      color: color,
      areaName: layer.areaName
    });

    polygonFeature.setId(layer.AreaId);

    return polygonFeature;
  }

  private createCircleFeatures(coordinates: number[], radius: number, l: any): Feature {
    const layer = l.data;
    const color = l.color;

    const circleFeature = new Feature({
      geometry: new CircleObj(coordinates, radius),
      name: layer.label,
      id: layer.AreaId,
      color: color,
      areaName: layer.areaName
    });

    circleFeature.setId(layer.AreaId);

    return circleFeature;
  }

  private createImageFeatures(coordinates: number[], layer: any): Feature {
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

  private generateVectorLayer(features: any[], print?: boolean): any {
    const source = new VectorSource({
      features: features,
      useSpatialIndex: false
    });

    return new Vector({
      source: source,
      style: (feature) => {
        const style = new Style({
          text: new Text({
            text: feature.get('name'),
            font: print ? 'normal 16px "Open Sans", "Arial Unicode MS", "sans-serif"' : 'bold 12px Calibri,sans-serif',
            fill: new Fill({ color: 'black' }),
            stroke: print ? undefined : new Stroke({ color: 'white', width: 2 })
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
          textStyle.setFont('9px Calibri,sans-serif')
        }

        const color = feature.get('color');
        // Paint Cyan
        if (color == 'cyan') {
          style.setFill(new Fill({
            color: 'rgb(133, 239, 239, 0.8)'
          }));
          style.setStroke(new Stroke({
            color: '#e3ffff',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgb(133, 239, 239, 0.8)'
            })
          }));
        }
        // Paint Blue
        else if (color == 'blue') {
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
        // Paint Green
        else if (color == 'green') {
          style.setFill(new Fill({
            color: 'rgb(50, 205, 50, 0.7)'
          }));
          style.setStroke(new Stroke({
            color: '#bfe0ff',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgb(50, 205, 50, 0.7)'
            })
          }));
        }
        // Paint Yellow
        else if (color == 'yellow') {
          style.setFill(new Fill({
            color: 'rgb(254, 231, 161, 0.7)'
          }));
          style.setStroke(new Stroke({
            color: '#FEE7A1',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgb(254, 231, 161, 0.7)'
            })
          }));
        }
        // Paint Red
        else if (color == 'red') {
          style.setFill(new Fill({
            color: 'rgb(219, 57, 57, 0.7)'
          }));
          style.setStroke(new Stroke({
            color: '#db3939',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: 'rgb(219, 57, 57, 0.7)'
            })
          }));
        }
        else if (color) {
          style.setFill(new Fill({
            color: color
          }));
          style.setStroke(new Stroke({
            color: 'rgba(0, 0, 0, 0.12)',
            width: 2
          }));
          style.setImage(new Circle({
            radius: 7,
            fill: new Fill({
              color: color
            })
          }));
        }
        return style;
      }
    });
  }

  generateMap(mapData: any, mapTarget: string): Map {
    const scale = mapData.mapScale;
    const width = mapData.mapWidth;
    const height = mapData.mapHeight;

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
            imageExtent: extent,
            crossOrigin: 'anonymous'
          })
        })
      ],
      pixelRatio: 1,
      target: mapTarget,
      view: new View({
        projection: projection,
        center: center,
        maxZoom: 6,
        rotation: 0
      }),
      controls: defaults({
        attribution: false,
        zoom: true,
        rotate: false
      })
    });

    const padding = [20, 20, 20, 20];
    map['extent'] = extent;
    map['padding'] = padding;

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
      clearTimeout(to);
    }, 800);

    this.addSubscription(fromEvent(window, 'mapResize')
      .subscribe(() => {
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

  downloadPng(map: Map, file: string, callback?: any, zoom: any = 'auto'): void {

    const size = map.getSize();
    const width = size[0];
    const height = size[1];

    if (zoom < 1) {
      zoom = 1;
    } else if (zoom == 'auto') {
      zoom = width ? Math.floor(10000 / width) : 6;
    }

    const extent = map['extent'];
    const padding = map['padding'];

    let orgLayer: BaseLayer;
    let orgSize: number[];
    if (zoom > 1) {
      orgSize = [width, height];
      const newSize = [width * zoom, height * zoom];
      map.setSize(newSize);
      map.getView().fit(extent, { size: newSize, padding });
      orgLayer = this.redraw(map, true);
    }

    map.once('rendercomplete', () => {
      if (this.isDestroyed) {
        return;
      }
      if (this.isDisposed(map)) {
        return;
      }
      const targetCanvas = document.createElement('canvas');
      const size = map.getSize(); // Get updated size array
      targetCanvas.width = size[0];
      targetCanvas.height = size[1];
      const mapContext = targetCanvas.getContext('2d');

      Array.prototype.forEach.call(
        map.getViewport().querySelectorAll('.ol-layer canvas, canvas.ol-layer'),
        function (canvas: any) {
          if (canvas.width > 0) {
            const opacity =
              canvas.parentNode.style.opacity || canvas.style.opacity;
            mapContext.globalAlpha = opacity === '' ? 1 : Number(opacity);
            let matrix: any;
            const transform = canvas.style.transform;
            if (transform) {
              // Get the transform parameters from the style's transform matrix
              matrix = transform
                .match(/^matrix\(([^\(]*)\)$/)[1]
                .split(',')
                .map(Number);
            } else {
              matrix = [
                parseFloat(canvas.style.width) / canvas.width,
                0,
                0,
                parseFloat(canvas.style.height) / canvas.height,
                0,
                0
              ];
            }
            // Apply the transform to the export map context
            CanvasRenderingContext2D.prototype.setTransform.apply(
              mapContext,
              matrix
            );
            const backgroundColor = canvas.parentNode.style.backgroundColor;
            if (backgroundColor) {
              mapContext.fillStyle = backgroundColor;
              mapContext.fillRect(0, 0, canvas.width, canvas.height);
            }
            mapContext.drawImage(canvas, 0, 0);
          }
        },
      );
      mapContext.globalAlpha = 1;
      mapContext.setTransform(1, 0, 0, 1, 0, 0);
      const url = targetCanvas.toDataURL('image/png');
      startDownload(url, file);

      if (orgSize) {
        this.redraw(map, false, orgLayer);
        map.setSize(orgSize);
        map.getView().fit(extent, { size: orgSize, padding });
      }

      if (callback) {
        map.once('rendercomplete', callback);
      }
    });

    map.renderSync();
  }

  // Redraw for print and return the original layer to backup
  private redraw(map: Map, print: boolean, orgLayer?: BaseLayer): BaseLayer | undefined {
    let removedLayer: BaseLayer;
    const layers = map.getLayers().getArray();
    const vector: any = layers.find(x => x instanceof Vector);
    const features: Feature[] = vector.getSource().getFeatures();
    layers.forEach((layer: BaseLayer) => {
      if (layer instanceof Vector) {
        removedLayer = map.removeLayer(layer);
      }
    });
    const layer = orgLayer || this.generateVectorLayer(features, print);
    map.getLayers().extend([layer]);
    return removedLayer;
  }

}
