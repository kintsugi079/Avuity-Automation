import { Injectable } from '@angular/core';
import Feature from 'ol/Feature';
import Map from 'ol/Map';
import View from 'ol/View';
import { defaults } from 'ol/control';
import { getCenter } from 'ol/extent';
import { Circle as geomCircle, Point, Polygon } from 'ol/geom';
import ImageLayer from 'ol/layer/Image';
import Vector from 'ol/layer/Vector';
import 'ol/ol.css';
import Projection from 'ol/proj/Projection';
import { Vector as VectorSource } from 'ol/source';
import Static from 'ol/source/ImageStatic';
import { Circle, Fill, Icon, Stroke, Style, Text } from 'ol/style';
import { fromEvent } from 'rxjs';
import { Base } from '../../../commons/base';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';

interface Channels {
  [key: string]: string; // Keys are strings, and values are hex color strings
}

@Injectable()
export class MapService extends Base {

  // Map layer types to their corresponding SVG paths
  layerIcons: { [key: string]: string } = {
    gateway: '../assets/icon/svg/gateway.svg',
    sensor: '../assets/icon/svg/vu-ai-sensor.svg',
    occupancy: '../assets/icon/svg/vu-sensor.svg',
    pir: '../assets/icon/svg/pirStar.svg',
    pirGateway: '../assets/icon/svg/pirGateway_2.svg'
  };

  sensorColorIndexes = {};

  // Define the channels object
  channels: Channels = {
    "1": "#4c00b0",
    "6": "#fb4f89",
    "7": "#fb4f89",
    "8": "#fb4f89",
    "9": "#fb4f89",
    "10": "#7c05ff",
    "11": "#7c05ff",
    "12": "#7c05ff",
    "13": "#7c05ff",
    "14": "#00b1e2",
    "15": "#00b1e2",
    "16": "#00b1e2",
    "17": "#00b1e2",
    "18": "#ff8205",
    "19": "#ff8205",
    "20": "#ff8205",
    "21": "#ff8205",
    "22": "#de05ff",
    "23": "#de05ff",
    "24": "#de05ff",
    "25": "#de05ff",
    "26": "#70a05c",
    "27": "#70a05c",
    "28": "#70a05c",
    "29": "#70a05c",
    "30": "#2bf1ed",
    "31": "#2bf1ed",
    "32": "#2bf1ed",
    "33": "#2bf1ed",
    "34": "#7de603",
    "35": "#7de603",
    "36": "#7de603",
    "37": "#7de603",
    "38": "#b59700",
    "39": "#b59700",
    "40": "#b59700",
    "41": "#b59700",
    "42": "#ffe415",
    "43": "#ffe415",
    "44": "#ffe415",
    "45": "#ffe415",
    "46": "#c59a8c",
    "47": "#c59a8c",
    "48": "#c59a8c",
    "49": "#c59a8c",
    "50": "#4ade8e",
    "51": "#4ade8e",
    "52": "#4ade8e",
    "53": "#4ade8e",
    "54": "#4ade8e",
    "55": "#00bfbd",
    "56": "#00bfbd",
    "57": "#00bfbd",
    "58": "#00bfbd",
    "59": "#027ea0",
    "60": "#027ea0",
    "61": "#027ea0",
    "62": "#027ea0",
    "63": "#939fe4",
    "64": "#939fe4",
    "65": "#939fe4",
    "66": "#939fe4",
    "67": "#027df0",
    "68": "#027df0",
    "69": "#027df0",
    "70": "#027df0",
    "71": "#ffa6f0",
    "72": "#ffa6f0",
    "73": "#ffa6f0",
    "74": "#ffa6f0",
    "75": "#00a999",
    "76": "#00a999",
    "77": "#00a999",
    "78": "#00a999",
    "79": "#ded822",
    "80": "#ded822",
    "81": "#ded822",
    "-1": '#575757',
    "-2": '#ff0000',
    "-3": '#367d22',
    "-4": '#00b1e2a8',
    "-5": '#FFD433',
    "-6": "#b6b7b8",
    "-7": "#000000",
  };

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
    return map.disposed;
  }

  createFeatures(layers: any[], channelIpMap: any, gateWayNetworkIdArr: any, gateWayIPArr: any, type: string = ''): any {
    const features = [];

    // Helper function to push feature based on layer type
    const pushFeature = (layerData, featureType) => {
      let feature;
      switch (featureType) {
        case 'gateway':
          feature = this.createGatewayFeature(layerData);
          break;
        case 'sensor':
          feature = this.createVuAiSensorFeature(layerData, channelIpMap, gateWayNetworkIdArr, gateWayIPArr);
          break;
        case 'occupancy':
          feature = this.createVuSensorFeature(layerData);
          break;
        case 'pir':
          feature = this.createPirSensorFeature(layerData);
          break;
        case 'ms_pir':
            feature = this.createMsPirSensorFeature(layerData);
            break;   
        case 'pirGateway':
          feature = this.createPirGatewayFeature(layerData);
          break;
        case 'area':
          feature = this.areaFeature(layerData);
          break;
        default:
          return;
      }
      features.push(feature);
    };

    for (const layer of layers) {
      const sensorLayerType = this.layerType(layer.data);

      // If no specific type is provided or matches the sensorLayerType, add feature
      if (type === '' || sensorLayerType === type) {
        pushFeature(layer.data, sensorLayerType);
      }
    }

    return features.length > 0 ? this.generateVectorLayer(features) : new Vector();
  }

  private generateVectorLayer(features: any[]): any {
    const source = new VectorSource({
      features: features,
      useSpatialIndex: false
    });
    this.source = source;

    const layer = new Vector({
      source: source,
      style: (feature) => {
        const style = new Style({
          text: new Text({
            font: '12px Calibri,sans-serif',
            fill: new Fill({ color: '#000' }),
            stroke: new Stroke({ color: '#fff', width: 2 })
          })
        });
        style.getText().setText(feature.get('name'));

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
            imageExtent: extent,
            crossOrigin: 'anonymous'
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

  layerType(layer) {
    let featureType = '';
    if (layer.AreaId && layer.layerType != 'marker') {
      featureType = 'area';
    } else if (layer.SensorId != null) {
      if (layer.SensorTypeName == "OCCUPANCY_SENSOR") {
        featureType = 'occupancy';
      } else if (layer.SensorTypeName == "MONNIT_PIR") {
        featureType = 'pir';
      } else if (layer.SensorTypeName == "MS_PIR") {
        featureType = 'ms_pir';
      } else if (layer.SensorTypeName == "XOVIS_SENSOR") {
        featureType = 'occupancy';
      } else {
        featureType = 'sensor';
      }
    } else if (layer.GatewayId != null) {
      if (layer.gatewayType == "pir") {
        featureType = 'pirGateway';
      } else {
        featureType = 'gateway';
      }
    }

    return featureType;
  }

  createGatewayFeature(layer: any): Feature {

    const numberPattern = /\d+(.\d+)*/g;
    const geometry = layer.geometry;

    let x: number, y: number;

    // Extract coordinates
    if (geometry && geometry.geometry && geometry.geometry.coordinates) {
      [x, y] = geometry.geometry.coordinates.map(Number);
    } else {
      const coordinates = [...layer.layerLatLng.matchAll(numberPattern)];
      x = parseFloat(coordinates[1]?.[0] || '0'); // Default to 0 if undefined
      y = parseFloat(coordinates[0]?.[0] || '0'); // Default to 0 if undefined
    }

    const x1 = x - 20;
    const y1 = y - 20;
    const x3 = x + 20;
    const y3 = y + 20;
    const [x2, y2] = [x3, y1];
    const [x4, y4] = [x1, y3];

    let feature = new Feature({
      geometry: new Point([x, y]),
    });

    const colorIndex = layer.is_down === '1' ? -2 : Number(layer.gatewayChannel);

    // Set the style based on the conditions
    if (layer.gatewayIP == null) {
      feature.setStyle([this.getFeatureImageStyle(-6, '../assets/icon/svg/gateway.svg')]); // Make sure gatewayImage is defined or imported
    } else if (layer.is_down === '1') {
      feature.setStyle(this.getFeatureImageStyle(colorIndex, '../assets/icon/svg/gateway.svg'));
    } else if (!layer.sensors) {
      feature.setStyle([this.getFeatureImageStyle(colorIndex, '../assets/icon/svg/gateway.svg'), this.getStatusFeatureImageStyle()]);
    } else {
      feature.setStyle(this.getFeatureImageStyle(colorIndex, '../assets/icon/svg/gateway.svg'));
    }

    feature.set('layer', layer);

    return feature;
  }

  createVuAiSensorFeature(layer: any, channelIpMap: any, gateWayNetworkIdArr: any, gateWayIPArr: any): Feature {
    const feature = new Feature();
    const numberPattern = /\d+(.\d+)*/g;

    const sensorChannel = channelIpMap[layer.sensorIP];

    const colorIndex = layer.is_down === '1' ? -2 : sensorChannel || -1;
    const geometry = layer.geometry;

    let x: number;
    let y: number;

    // Extract coordinates
    if (geometry && geometry.geometry && geometry.geometry.coordinates) {
      [x, y] = geometry.geometry.coordinates.map(Number);
    } else {
      const coordinates = [...layer.layerLatLng.matchAll(numberPattern)];
      x = parseFloat(coordinates[1]?.[0] || '0'); // Default to 0 if undefined
      y = parseFloat(coordinates[0]?.[0] || '0'); // Default to 0 if undefined
    }

    this.sensorColorIndexes[layer.SensorId] = colorIndex;
    feature.setStyle(this.getFeatureStyle(colorIndex));

    if ((layer.sensorIP == null || !layer.sensorIP)) {
      this.sensorColorIndexes[layer.SensorId] = -6;
      feature.setStyle(this.getFeatureImageStyle(-6, '../assets/icon/svg/vu-ai-sensor.svg'));
    } else if (layer.is_down === '1') {
      this.sensorColorIndexes[layer.SensorId] = -2;
      feature.setStyle(this.getFeatureImageStyle(-2, '../assets/icon/svg/vu-ai-sensor.svg'));
    } else if (layer.sensorIP && (!Object.values(gateWayNetworkIdArr).includes(layer.NetworkId) || !Object.values(gateWayIPArr).includes(layer.sensorIP))) {
      this.sensorColorIndexes[layer.SensorId] = -1;
      feature.setStyle(this.getFeatureImageStyle(-1, '../assets/icon/svg/vu-ai-sensor.svg'));
    } else if (layer.status === '16' || layer.status === '36') {
      feature.setStyle([this.getFeatureImageStyle(Number(colorIndex), '../assets/icon/svg/vu-ai-sensor.svg'), this.getStatusFeatureImageStyle()]);
    } else {
      feature.setStyle(this.getFeatureImageStyle(Number(colorIndex), '../assets/icon/svg/vu-ai-sensor.svg'));
    }

    feature.setGeometry(new Point([x, y]));
    feature.set('layer', layer);

    return feature;
  }

  createVuSensorFeature(layer: any): Feature {
    const feature = new Feature();
    const numberPattern = /\d+(.\d+)*/g;
    const colorIndex = layer.is_down === '1' ? -2 : -3;
    const geometry = layer.geometry;

    let x: number;
    let y: number;

    if (geometry && geometry.geometry && geometry.geometry.coordinates) {
      [x, y] = geometry.geometry.coordinates.map(Number);
    } else {
      const coordinates = [...layer.layerLatLng.matchAll(numberPattern)];
      x = parseFloat(coordinates[1]?.[0] || '0');
      y = parseFloat(coordinates[0]?.[0] || '0');
    }

    const length = 20;
    feature.setStyle(this.getFeatureStyle(colorIndex));

    const diagonal = Math.sqrt(4 * (length ** 2 + length ** 2));
    const points = [
      [x, y + diagonal / 2],
      [x + length, y],
      [x, y - diagonal / 2],
      [x - length, y],
    ];

    feature.setGeometry(new Point([x, y]));
    this.sensorColorIndexes[layer.SensorId] = colorIndex;

    if ((layer.sensorIP == null || !layer.sensorIP)) {
      this.sensorColorIndexes[layer.SensorId] = -6;
      feature.setStyle(this.getFeatureImageStyle(-6, '../assets/icon/svg/vu-sensor.svg'));
    } else if (layer.is_down === '1') {
      this.sensorColorIndexes[layer.SensorId] = -2;
      feature.setStyle(this.getFeatureImageStyle(-2, '../assets/icon/svg/vu-sensor.svg'));
    } else {
      feature.setStyle(this.getFeatureImageStyle(colorIndex, '../assets/icon/svg/vu-sensor.svg'));
    }

    feature.set('layer', layer);

    return feature;
  }

  createPirSensorFeature(layer: any): Feature {
    const feature = new Feature();
    const numberPattern = /\d+(.\d+)*/g;

    const colorIndex = layer.is_down === '1' ? -2 : -3;
    const geometry = layer.geometry;

    let x: number;
    let y: number;

    if (geometry && geometry.geometry && geometry.geometry.coordinates) {
      [x, y] = geometry.geometry.coordinates.map(Number);
    } else {
      const coordinates = [...layer.layerLatLng.matchAll(numberPattern)];
      x = parseFloat(coordinates[1]?.[0] || '0');
      y = parseFloat(coordinates[0]?.[0] || '0');
    }

    this.sensorColorIndexes[layer.SensorId] = colorIndex;
    feature.setGeometry(new Point([x, y]));

    if (!layer.lastLogTs || layer.lastLogTs == null) {
      this.sensorColorIndexes[layer.SensorId] = -6;
      feature.setStyle(this.getFeatureImageStyle(-6, '../assets/icon/svg/pirStar.svg'));
    } else if (layer.is_down == '1') {
      this.sensorColorIndexes[layer.SensorId] = -2;
      feature.setStyle(this.getFeatureImageStyle(-2, '../assets/icon/svg/pirStar.svg'));
    } else {
      feature.setStyle(this.getFeatureImageStyle(colorIndex, '../assets/icon/svg/pirStar.svg'));
    }

    feature.set('layer', layer);

    return feature;
  }

  createMsPirSensorFeature(layer: any): Feature {

    console.log('createMsPirSensorFeature')

    const geometry = layer.geometry;
    let x: number;
    let y: number;
    let radius: number = 30;

    const numberPattern = /\d+(.\d+)*/g;

    if (geometry && geometry.geometry && geometry.geometry.coordinates) {
      [x, y] = geometry.geometry.coordinates.map(Number);
    } else {
      const coordinates = [...layer.layerLatLng.matchAll(numberPattern)];
      x = parseFloat(coordinates[1]?.[0] || '0');
      y = parseFloat(coordinates[0]?.[0] || '0');
    }

    const feature = new Feature();
    const points = 5;
    const angle = (2 * Math.PI) / points;
    const coordinates = [];
    for (let i = 0; i < points; i++) {
      coordinates.push([
        x + radius * Math.cos(i * angle - Math.PI / 2),
        y + radius * Math.sin(i * angle - Math.PI / 2)
      ]);
    }
    // Close the pentagon
    coordinates.push(coordinates[0]);
    feature.setGeometry(new Polygon([coordinates]));
    feature.setStyle(new Style({
      fill: new Fill({ color: '#fb4f89' }), // Use your desired color
      stroke: new Stroke({ color: '#000', width: 2 })
    }));
    return feature;
  }


  createPirGatewayFeature(layer: any): Feature {
    const numberPattern = /\d+(.\d+)*/g;
    const feature = new Feature();

    const colorIndex = layer.is_down === '1' ? -2 : -3;
    const geometry = layer.geometry;

    let x: number;
    let y: number;

    if (geometry && geometry.geometry && geometry.geometry.coordinates) {
      [x, y] = geometry.geometry.coordinates.map(Number);
    } else {
      const coordinates = [...layer.layerLatLng.matchAll(numberPattern)];
      x = parseFloat(coordinates[1]?.[0] || '0');
      y = parseFloat(coordinates[0]?.[0] || '0');
    }

    feature.setGeometry(new Point([x, y]));

    if (!layer.updatedTs || layer.updatedTs == null) {
      feature.setStyle([this.getFeatureImageStyle(-6, '../assets/icon/svg/pirGateway_2.svg')]);
    } else if (layer.is_down == '1') {
      feature.setStyle(this.getFeatureImageStyle(colorIndex, '../assets/icon/svg/pirGateway_2.svg'));
    } else {
      feature.setStyle(this.getFeatureImageStyle(colorIndex, '../assets/icon/svg/pirGateway_2.svg'));
    }

    feature.set('layer', layer);

    return feature;
  }

  areaFeature(layer: any): Feature {
    let areaFeature = layer.layerType == 'rectangle' ? this.areaRectangleFeature(layer) : (layer.layerType == 'circle' ? this.areaCircleFeature(layer) : this.areaPolygonFeature(layer));
    areaFeature.setStyle(this.getFeatureStyle('-4'));

    areaFeature.set('layer', layer);

    return areaFeature;
  }

  areaCircleFeature(layer: any): Feature {
    const numberPattern = /\d+(.\d+)*/g;
    let feature = new Feature();

    let coordinates = [...layer.layerLatLng.matchAll(numberPattern)];
    let radius = [...layer.layerBounds.matchAll(numberPattern)];

    const geometry = layer.geometry;

    if (geometry.geometry) {
      feature.setGeometry(new geomCircle(geometry.geometry.center.map(Number), Number(geometry.geometry.radius)));
    } else {
      let x = coordinates[1][0];
      let y = coordinates[0][0];
      feature.setGeometry(new geomCircle([parseFloat(x), parseFloat(y)], parseFloat(radius[0][0])),);
    }

    return feature;
  }

  areaPolygonFeature(layer: any): Feature {
    const numberPattern = /\d+(.\d+)*/g;
    let feature = new Feature();

    let matches = [...layer.layerLatLng.matchAll(numberPattern)].map(i => parseFloat(i[0]));

    const geometry = layer.geometry;
    let coordinates = [];
    if (geometry.geometry) {
      coordinates = geometry.geometry.coordinates[0].map(v => v.map(Number));
    } else {
      for (let i = 1; i < matches.length; i += 2) {
        coordinates.push([matches[i], matches[i - 1]]);
      }
    }
    feature.setGeometry(new Polygon([
      coordinates
    ]));
    return feature;
  }

  areaRectangleFeature(layer: any): Feature {
    const numberPattern = /\d+(.\d+)*/g;
    let feature = new Feature();

    let coordinates1 = [...layer.layerLatLng.matchAll(numberPattern)];
    let coordinates2 = [...layer.layerBounds.matchAll(numberPattern)];

    const geometry = layer.geometry;
    if (geometry.geometry) {
      feature.setGeometry(new Polygon([geometry.geometry.coordinates[0].map(v => v.map(Number))]));
    } else {
      let x1 = parseFloat(coordinates1[1][0]);
      let y1 = parseFloat(coordinates1[0][0]);

      let x3 = parseFloat(coordinates2[1][0]);
      let y3 = parseFloat(coordinates2[0][0]);

      let [x2, y2] = [x3, y1];

      let [x4, y4] = [x1, y3];
      feature.setGeometry(new Polygon([
        [
          [x1, y1],
          [x2, y2],
          [x3, y3],
          [x4, y4],
        ]
      ]));
    }
    return feature;
  }

  getFeatureImageStyle(colorIndex: number, path: string): Style {
    return new Style({
      image: new Icon({
        color: colorIndex in this.channels ? `${this.channels[colorIndex]}ff` : this.channels[-1],
        src: path,
        scale: 1.5,
        anchor: [0.5, 1],
      }),
    });
  }

  getStatusFeatureImageStyle() {
    return new Style({
      image: new Icon({
        color: 'red',
        src: '../assets/icon/svg/vu-ai-sensor.svg',
        scale: 0.5,
        anchor: [0.6, 2.0]
      }), zIndex: 1
    })
  }

  getFeatureStyle(colorIndex) {
    return new Style({
      fill: new Fill({
        color: this.channels[colorIndex]
      }),
      stroke: new Stroke({
        color: '#3388ff',
        width: 0
      })
    })
  }

  getStyle(colorIndex, path) {
    if (colorIndex == undefined) {
      return new Style({
        fill: new Fill({
          color: 'rgba(255, 0, 0, 0)'
        }),
        stroke: new Stroke({
          color: 'rgba(255, 0, 0, 0)',
          width: 0
        })
      });
    }
    return this.getFeatureImageStyle(colorIndex, path);
  }

  getBatteryFeatureStyle(layer) {
    return new Style({
      text: new Text({
        text: layer.SensorId.substring(layer.SensorId.length - 5),
        font: 'bold 12px "Open Sans", "Arial Unicode MS", "sans-serif"',
        fill: new Fill({ color: 'white' }),
        backgroundFill: new Fill({ color: 'black' }),
        padding: [5, 5, 3, 7]
      }),
      zIndex: 1
    });
  }

  getPath(layerType: string): string | undefined {
    return this.layerIcons[layerType];
  }

  showSensorId(layer: any) {
    layer.getSource().forEachFeature(feature => {

      let layer = feature.get('layer') || {};

      let layerType = this.layerType(layer);

      if (layerType == 'sensor') {
        if (layer.is_down == '1') {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getBatteryFeatureStyle(layer)]);
        } else if (layerType == 'sensor' && (layer.status == '16' || layer.status == '36')) {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle(), this.getBatteryFeatureStyle(layer)]);
        } else {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getBatteryFeatureStyle(layer)]);
        }
        return;
      }
    });
  }

  showVuBook(layer: any) {

    this.hideAll(layer);

    layer.getSource().forEachFeature(feature => {

      let layer = feature.get('layer') || {};
      if (layer.AreaId && layer.TabletSettingsId) {
        feature.setStyle(this.getAreaStyle());
        return;
      }
    });
  }

  showDownSensor(layer: any) {

    this.hideAll(layer);

    layer.getSource().forEachFeature(feature => {
      let layer = feature.get('layer') || {};
      let layerType = this.layerType(layer);
      if (layer.SensorId && layer.is_down == '1') {
        feature.setStyle(this.getStyle(-2, this.getPath(layerType)));
      }
      return;
    });
  }

  showDownSensorId(layer: any) {
    layer.getSource().forEachFeature(feature => {

      let layer = feature.get('layer') || {};

      let layerType = this.layerType(layer);

      if (layer.SensorId && layer.is_down == '1') {
        feature.setStyle([this.getStyle(-2, this.getPath(layerType)), this.getBatteryFeatureStyle(layer)]);
      }
      return;
    });
  }

  showDownGateway(layer: any) {

    this.hideAll(layer);

    layer.getSource().forEachFeature(feature => {
      let layer = feature.get('layer') || {};
      let layerType = this.layerType(layer);
      if (layer.GatewayId && layer.is_down == '1') {
        feature.setStyle(this.getStyle(-2, this.getPath(layerType)));
      }
    });
  }

  showInterference(layer: any) {

    this.hideAll(layer);

    layer.getSource().forEachFeature(feature => {
      let layer = feature.get('layer') || {};
      let layerType = this.layerType(layer);
      if (layer.gatewayType == 'vuai') {
        if ((layer.status == '16' || layer.status == '36')) {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle()]);
        } else {
          feature.setStyle(this.getStyle(this.getColorIndex(layer), this.getPath(layerType)));
        }
      }
      if (layer.SensorTypeName == 'VUAI_SENSOR' && Number(layer.interferenceCount) > 0) {
        if ((layer.status == '16' || layer.status == '36')) {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle(), this.getInterferenceAutoscanStyle(layer.interferenceCount)]);
        } else {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getInterferenceAutoscanStyle(layer.interferenceCount)]);
        }
      }
    });
  }

  showAutoscan(layer: any) {

    this.hideAll(layer);

    layer.getSource().forEachFeature(feature => {
      let layer = feature.get('layer') || {};
      let layerType = this.layerType(layer);
      if (layer.gatewayType == 'vuai') {
        if ((layer.status == '16' || layer.status == 36)) {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle()]);
        } else {
          feature.setStyle(this.getStyle(this.getColorIndex(layer), this.getPath(layerType)));
        }
      }
      if (layer.SensorTypeName == 'VUAI_SENSOR' && Number(layer.autoscanCount) > 0) {
        if ((layer.status == '16' || layer.status == '36')) {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle(), this.getInterferenceAutoscanStyle(layer.autoscanCount)]);
        } else {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getInterferenceAutoscanStyle(layer.autoscanCount)]);
        }
      }
    });
  }

  showIsMonitored(layer: any) {

    this.hideAll(layer);

    layer.getSource().forEachFeature(feature => {
      let layer = feature.get('layer') || {};
      if (layer.AreaId) { return; }
      let layerType = this.layerType(layer);
      if (layer.isMonitored == '1') {
        if (layer.is_down == '1') {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType))]);
        } else if (layerType == 'sensor' && (layer.status == '16' || layer.status == '36')) {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle()]);
        } else {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType))]);
        }
        return;
      }
    });
  }

  showIsMonitoredSensorId(layer: any) {

    layer.getSource().forEachFeature(feature => {

      let layer = feature.get('layer') || {};

      let layerType = this.layerType(layer);

      if (layer.isMonitored == '1') {
        if (layerType == 'sensor') {
          if (layer.is_down == '1') {
            feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getBatteryFeatureStyle(layer)]);
          } else if (layerType == 'sensor' && (layer.status == '16' || layer.status == '36')) {
            feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle(), this.getBatteryFeatureStyle(layer)]);
          } else {
            feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getBatteryFeatureStyle(layer)]);
          }
          return;
        } else {
          if (layer.is_down == '1') {
            feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType))]);
          } else if (layerType == 'sensor' && (layer.status == '16' || layer.status == '36')) {
            feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle()]);
          } else {
            feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType))]);
          }
          return;
        }
      }

      feature.setStyle(this.getStyle(undefined, ''));
    });
  }

  showBattreyStatus(layer: any) {
    layer.getSource().forEachFeature(feature => {
      let layer = feature.get('layer') || {};
      if (Number(layer.sensorBatteryLvlCalc) > 1 && Number(layer.sensorBatteryLvlCalc) < 15 && layer.is_down == '0') {
        feature.setStyle([this.getBatteryStyle(layer.batterySupport), this.getBatteryFeatureStyle(layer)]);
      }
      else
        feature.setStyle(this.getStyle(undefined, ''));
    });
  }

  showArea(layer: any, layerIds: any) {

    layer.getSource().forEachFeature(feature => {
      let layer = feature.get('layer') || {};
      let layerType = this.layerType(layer);
      if (layerIds.indexOf(layer.LayerId) != -1) {
        if (layer.AreaId) {
          feature.setStyle(this.getAreaStyle());
        } else {

          if (layer.is_down == '1') {
            feature.setStyle(this.getStyle(this.getColorIndex(layer), this.getPath(layerType)));
          } else if ((layerType == 'pirGateway' && layer.is_down == '1') || (layerType == 'pir' && (layer.status == '16' || layer.status == '36'))) {
            feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle2()]);
          } else if ((layerType == 'gateway' && (layer.is_down == '1' || !layer.sensors)) || ((layerType == 'sensor' || layerType == 'occupancy') && (layer.status == '16' || layer.status == '36'))) {
            feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle()]);
          } else {
            feature.setStyle(this.getStyle(this.getColorIndex(layer), this.getPath(layerType)));
          }
        }
        return;
      }

      feature.setStyle(new Style({
        fill: new Fill({
          color: 'rgba(255, 0, 0, 0)'
        }),
        stroke: new Stroke({
          color: 'rgba(255, 0, 0, 0)',
          width: 0
        })
      }))
    });
  }

  hideAll(layer: any) {
    layer.getSource().forEachFeature(feature => {
      feature.setStyle(this.getStyle(undefined, ''));
    });
  }

  showAll(layer: any) {
    layer.getSource().forEachFeature(feature => {
      let layer = feature.get('layer') || {};
      let layerType = this.layerType(layer);
      if (layer.AreaId) {
        feature.setStyle(this.getAreaStyle());
      } else {
        if (layer.is_down == '1') {
          feature.setStyle(this.getStyle(this.getColorIndex(layer), this.getPath(layerType)));
        } else if ((layerType == 'pirGateway' && layer.is_down == '1') || (layerType == 'pir' && (layer.status == '16' || layer.status == '36'))) {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle2()]);
        } else if ((layerType == 'gateway' && (layer.is_down == '1' || !layer.sensors)) || ((layerType == 'sensor' || layerType == 'occupancy') && (layer.status == '16' || layer.status == '36'))) {
          feature.setStyle([this.getStyle(this.getColorIndex(layer), this.getPath(layerType)), this.getStatusFeatureImageStyle()]);
        } else {
          feature.setStyle(this.getStyle(this.getColorIndex(layer), this.getPath(layerType)));
        }
      }
    });
  }

  getGatewayColorIndex(layer, isDead) {
    if (layer.ts == null || layer.gatewayIP == null) {
      return -6;
    }
    return isDead ? -2 : Number(layer.gatewayChannel);
  }

  getSensorColorIndex(layer) {
    return this.sensorColorIndexes[layer.SensorId];
  }

  getOccupancyColorIndex(layer, isDead) {
    return this.sensorColorIndexes[layer.SensorId];
  }

  getPirGatewayColorIndex(layer) {
    if (layer.updatedTs == null) {
      return -6;
    } else if (layer.is_down == '1') {
      return -2;
    } else {
      return -3;
    }
  }

  getColorIndex(layer) {
    const fnDict = {
      'gateway': this.getGatewayColorIndex.bind(this),
      'sensor': this.getSensorColorIndex.bind(this),
      'occupancy': this.getOccupancyColorIndex.bind(this),
      'pir': this.getSensorColorIndex.bind(this),
      'pirGateway': this.getPirGatewayColorIndex.bind(this),
    }
    return Number(fnDict[this.layerType(layer)](layer, layer.is_down == '1'));
  }

  getInterferenceAutoscanStyle(intrAutoScanVal) {
    return new Style({
      text: new Text({
        text: intrAutoScanVal,
        font: 'bold 12px "Open Sans", "Arial Unicode MS", "sans-serif"',
        fill: new Fill({ color: 'white' }),
        backgroundFill: new Fill({ color: 'black' }),
        padding: [5, 5, 3, 7]
      }),
      zIndex: 1
    });
  }

  getAreaStyle() {
    return new Style({
      fill: new Fill({
        color: this.channels[-4]
      }),
      stroke: new Stroke({
        color: '#3388ff',
        width: 0
      })
    })
  }

  getStatusFeatureImageStyle2() {
    return new Style({
      image: new Icon({
        color: 'red',
        src: '../assets/icon/svg/vu-ai-sensor.svg',
        scale: 0.5,
        anchor: [0.5, 3]
      }), zIndex: 1
    })
  }

  getBatteryStyle(batterySupport) {
    return new Style({
      image: new Icon({
        color: batterySupport == "1" ? '#4c00b0' : '#FF0016',
        src: '../assets/icon/svg/vu-ai-sensor.svg',
        scale: 1.5,
        anchor: [0.5, 1]
      })
    });
  }

}
