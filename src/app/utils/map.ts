import { prototype } from 'events';
import $ from 'jquery';
import * as ol from 'ol';
import { Collection, Observable, Overlay } from 'ol';
import * as control from 'ol/control';
import { Control, Control as ControlClass } from 'ol/control';
import * as coordinate from 'ol/coordinate';
import { always } from 'ol/events/condition';
import Feature from 'ol/Feature';
import * as format from 'ol/format';
import { GeoJSON } from 'ol/format';
import * as geom from 'ol/geom';
import { Circle as CircleObj, Point, Polygon } from 'ol/geom';
import { fromExtent } from 'ol/geom/Polygon';
import * as interaction from 'ol/interaction';
import { Draw, Modify, Translate } from 'ol/interaction';
import { createBox } from 'ol/interaction/Draw';
import * as layer from 'ol/layer';
import * as LayerBase from 'ol/layer/Base';
import Vector from 'ol/layer/Vector';
import Map from 'ol/Map';
import { unByKey } from 'ol/Observable';
import * as source from 'ol/source';
import { Vector as VectorSource } from 'ol/source';
import * as sphere from 'ol/sphere';
import * as style from 'ol/style';
import { Circle, Fill, Icon, Stroke, Style, Text } from 'ol/style';

const LayerFn:any = {};

const numberPattern = /\d+(\.\d+)*/g;

LayerFn.default = function (layer) {
    console.warn(`This layer type (${layer.layerType}) didn't converted yet. Please contact administrator for more details.`, layer);
}

LayerFn.circle = function (layer) {
  let feature = new Feature();
  let coordinates = [...layer.layerLatLng.matchAll(numberPattern)];
  let radius = [...layer.layerBounds.matchAll(numberPattern)];
  const geoJson = JSON.parse(layer.geometry || "{}");
  if (geoJson.geometry) {
      feature.setGeometry(new CircleObj(geoJson.geometry.center.map(Number), Number(geoJson.geometry.radius)));
  } else {
      let x = coordinates[1][0];
      let y = coordinates[0][0];
      feature.setGeometry(new CircleObj([parseFloat(x), parseFloat(y)], parseFloat(radius[0][0])),);
  }
  // vectorSource.addFeature(new Feature(new Circle([5e6, 7e6], 1e6)));
  return feature;
}

LayerFn.rectangle = function (layer) {
  let feature = new Feature();
  let coordinates1 = [...layer.layerLatLng.matchAll(numberPattern)];
  let coordinates2 = [...layer.layerBounds.matchAll(numberPattern)];
  const geoJson = JSON.parse(layer.geometry || "{}");
  if (geoJson.geometry) {
      feature.setGeometry(new Polygon([geoJson.geometry.coordinates[0].map(v => v.map(Number))]));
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

LayerFn.polygon = function (layer) {
  let feature = new Feature();
  let matches = [...layer.layerLatLng.matchAll(numberPattern)].map(i => parseFloat(i[0]));
  const geoJson = JSON.parse(layer.geometry || "{}");
  let coordinates = [];
  if (geoJson.geometry) {
      coordinates = geoJson.geometry.coordinates[0].map(v => v.map(Number));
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

LayerFn.label = function (layer) {
  let feature = new Feature();
  let coordinates = [...layer.layerLatLng.matchAll(numberPattern)];

  let x = parseFloat(coordinates[1][0]);
  let y = parseFloat(coordinates[0][0]);
  const geoJson = JSON.parse(layer.geometry || "{}");
  if (geoJson.geometry) {
      feature.setGeometry(new Point(geoJson.geometry.coordinates.map(Number)));
  } else {
      feature.setGeometry(new Point(
          [x, y]
      ));
  }
  feature.setStyle(
      new Style({
          text: new Text({
              text: layer.layerName,
              // scale: 0.8,
              offsetX: 25
          })
      })
  );
  return feature;
}

LayerFn.marker = function (layer, markerImageUrl) {
    let feature = new Feature();
    let coordinates = [...layer.layerLatLng.matchAll(numberPattern)];
    const geoJson = JSON.parse(layer.geometry || "{}");
    if (geoJson.geometry) {
      feature.setGeometry(new Point(geoJson.geometry.coordinates.map(Number)));
    } else {
      let x = parseFloat(coordinates[1][0]);
      let y = parseFloat(coordinates[0][0]);
      feature.setGeometry(new Point(
        [x, y]
      ));
    }
    feature.setStyle(
      new Style({
        image: new Icon({
          src: markerImageUrl,
          scale: 0.8,
          anchor: [0.5, 1]
        })
      })
    );
    return feature;
}

LayerFn.node = function (layer, nodeImageUrl) {
    let feature = new Feature();
    let coordinates = [...layer.layerLatLng.matchAll(numberPattern)];

    let x = parseFloat(coordinates[1][0]);
    let y = parseFloat(coordinates[0][0]);
    const geoJson = JSON.parse(layer.geometry || "{}");
    if (geoJson.geometry) {
        feature.setGeometry(new Point(geoJson.geometry.coordinates.map(Number)));
    } else {
        feature.setGeometry(new Point(
        [x, y]
        ));
    }
    feature.setStyle(
        new Style({
        image: new Icon({
            src: nodeImageUrl,
            scale: 0.8,
            anchor: [0.5, 1]
        })
        })
    );
    return feature;
}

LayerFn.icon = function (layer, iconImage) {
    let feature = new Feature();
    let coordinates = [...layer.layerLatLng.matchAll(numberPattern)];

    let x = parseFloat(coordinates[1][0]);
    let y = parseFloat(coordinates[0][0]);
    feature.setGeometry(new Point(
        [x, y]
    ));
    feature.setStyle(
        new Style({
        image: new Icon({
            src: 'data:' + iconImage[layer.layerIcon].iconImageType + ';base64,' + iconImage[layer.layerIcon].iconImage,
            // imgSize: [<?= $iconSize ?>, <?= $iconSize ?>],
            scale: 0.4,
            // anchor: [0.5, 1]
        })
        })
    );
    return feature;

}
  

var VECTOR_SOURCE;

export function makeVectorLayerSource({ layers, iconImage, markerImageUrl, nodeImageUrl, cbFn, sensorId = "" }) {
    const vectorSource = new VectorSource({
        format: new GeoJSON()
    });
    VECTOR_SOURCE = vectorSource;
    for (let layer of layers) {
        let images = null;
        let fnName = layer.layerType;
        if (layer.layerType == 'marker' && layer.layerIcon == null) {
            fnName = 'marker';
            images = markerImageUrl;
        } else if (layer.layerType == 'marker' && layer.layerIcon == 'label') {
            fnName = 'label';
        } else if (layer.layerType == 'marker') {
            fnName = 'icon';
            images = iconImage;
        } else if (layer.layerType == 'node') {
            images = nodeImageUrl;
        }
  
        const feature = cbFn && cbFn(layer) || (LayerFn[fnName] ? LayerFn[fnName](layer, images) : LayerFn.default(layer));
  
        feature.set('id', layer.LayerId+sensorId);
        feature.set('layer', layer);
  
        vectorSource.addFeature(feature);
    }
    
    return vectorSource;
  }


  const createDomElement = (node, attributes = {}, text = null) => {
    const container = document.createElement(node);
    for (let [key, value] of Object.entries(attributes)) {
        container.setAttribute(key, value);
    }
    return container;
  }
  


  export class CustomControl extends Control {

    map: Map;
    vectorSource;
    type;
    geometryFn
    constructor(map: Map, {vectorSource, geometryFn, type, image = "", classes = ""}) {  

        var anchor = document.createElement('a');
        var img = document.createElement('img');
        img.src = image;
        anchor.href = "javascript:void(0)";
        anchor.appendChild(img);
  
        var element = document.createElement('div');
        element.className = classes;
        element.appendChild(anchor);

        super({
            element: element
        })
        this.map = map
        this.vectorSource = vectorSource
        this.geometryFn = geometryFn
        this.type = type
        element.addEventListener('click', this.handleClick.bind(this),false)
    }

    handleClick(){
       
        const draw = new Draw({
            source: this.vectorSource,
            type: this.type,
            geometryFunction: this.geometryFn
        });
        draw.on('drawend', function (event) {
            event.feature.set('oldStyle', DEFAULT_COLOR_FEATURE);
            if (this.type == 'Point') {
                event.feature.set('oldStyle', MARKER_FEATURE);
                event.feature.setStyle(MARKER_FEATURE)
            } else {
                event.feature.setStyle(EDIT_FEATURE_STYLE)
            }
            event.feature.set('layer', {
                layerType: this.type.toLowerCase()
            })
  
            this.map.removeInteraction(draw);
        }.bind(this));
        this.map.addInteraction(draw);
    }
  }
/*
  const DrawControl = function (geometryFn, type, imageSrc = "", classes = "") {
  
    const Control = ControlClass;
  
    function _control(opt_options) {
        var options = opt_options || {};
        this.vectorSource = options.vectorSource;
  
        var anchor = document.createElement('a');
        var image = document.createElement('img');
        image.src = imageSrc;
        anchor.href = "javascript:void(0)";
        anchor.appendChild(image);
  
        var element = document.createElement('div');
        element.className = classes;
        element.appendChild(anchor);
  
        new ControlClass({
            element: element,
            target: options.target,
        });
  
        image.addEventListener('click', this.onClick.bind(this), false);
    }
  
    if (Control) _control.__proto__ = Control;
    _control.prototype = Object.create(Control && Control.prototype);
    _control.prototype.constructor = _control;
  
    _control.prototype.onClick = function () {
        const draw = new Draw({
            source: this.vectorSource,
            type: type,
            geometryFunction: geometryFn
        });
        draw.on('drawend', function (event) {
            event.feature.set('oldStyle', DEFAULT_COLOR_FEATURE);
            if (type == 'Point') {
                event.feature.set('oldStyle', MARKER_FEATURE);
                event.feature.setStyle(MARKER_FEATURE)
            } else {
                event.feature.setStyle(EDIT_FEATURE_STYLE)
            }
            event.feature.set('layer', {
                layerType: type.toLowerCase()
            })
  
            this.map_.removeInteraction(draw);
        });
        this.map_.addInteraction(draw);
    };
    return _control;
  };
  
  const DrawIconControl = function (geometryFn, type, imageSrc = "", classes = "") {
    //const Control = ControlClass;
  
    function _control(opt_options) {
      var options = opt_options || {};
      const images = options.iconImage;
  
      const element:any = document.createElement('div');
      element.className = classes;
      element.style = 'background: transparent;'
      const anchor = document.createElement('a');
      const image = document.createElement('img');
      image.src = imageSrc;
      anchor.href = "javascript:void(0)";
      anchor.appendChild(image);
      element.appendChild(anchor);
  
      const childElement:any = document.createElement('div');
      childElement.id = 'icon-list'
      childElement.style = 'display: none';
      element.appendChild(childElement);
  
      for (let icon in images) {
        let anchor = document.createElement('a');
        let image = document.createElement('img');
        image.src = 'data:' + images[icon].iconImageType + ';base64,' + images[icon].iconImage,
          anchor.href = "javascript:void(0)";
        anchor.appendChild(image);
  
        childElement.appendChild(anchor);
        image.addEventListener('click', this.onClick.bind(this, images[icon]), false);
      }
  
      Control.call(this, {
        element: element,
        target: options.target,
      });
  
      // $(element).mouseover(function () {
      //     // element.style = 'display: none';
      //     childElement.style = 'display: block';
      // });
      // $(element).mouseleave(function () {
      //     // element.style = 'display: inline-block';
      //     childElement.style = 'display: none';
      // });
  
      element.addEventListener('click', () => {
        if (childElement.style.display == 'none') {
        childElement.style = 'display: block';
      } else {
        childElement.style = 'display: none';
      }
    }, false);
  
    }
  
    if (Control) _control.__proto__ = Control;
    _control.prototype = Object.create(Control && Control.prototype);
    _control.prototype.constructor = _control;
  
    _control.prototype.onClick = function (icon) {
      const draw = new Draw({
        source: VECTOR_SOURCE,
        type: type,
        geometryFunction: geometryFn
      });
      draw.on('drawend', function (event) {
        let style = new Style({
          image: new Icon({
            src: 'data:' + icon.iconImageType + ';base64,' + icon.iconImage,
            scale: 0.5,
            anchor: [0.5, 0.5]
          })
        });
        event.feature.set('oldStyle', style);
        event.feature.setStyle(style)
        event.feature.set('layer', {
          layerType: type.toLowerCase(),
          layerIcon: icon.iconName,
          layerName: icon.iconName,
        })
  
        this.map_.removeInteraction(draw);
      });
      this.map_.addInteraction(draw);
    };
    return _control;
  };
  
  const DrawLabelControl = function (geometryFn, type, imageSrc = "", classes = "") {
    const Control = ControlClass;
  
    function _control(opt_options) {
      var options = opt_options || {};
  
      var anchor = document.createElement('a');
      var image = document.createElement('img');
      image.src = imageSrc;
      anchor.href = "javascript:void(0)";
      anchor.appendChild(image);
  
      var element = document.createElement('div');
      element.className = classes;
      element.appendChild(anchor);
  
      Control.call(this, {
        element: element,
        target: options.target,
      });
  
      image.addEventListener('click', this.onClick.bind(this), false);
    }
  
    if (Control) _control.__proto__ = Control;
    _control.prototype = Object.create(Control && Control.prototype);
    _control.prototype.constructor = _control;
  
    const onSave = function () {
      const layer = this.feature.get('layer');
      //layer.layerName = $('#input-overlay').val();
      this.feature.set('layer', layer);
  
      this.feature.setStyle(new Style({
        text: new Text({
          //text: $('#input-overlay').val(),
          // scale: 0.8,
          offsetX: 25
        })
      }));
      //$('#input-overlay').val('');
      LABEL_OVERLAY.setPosition(undefined);
    }
  
    _control.prototype.onClick = function () {
      const draw = new Draw({
        source: VECTOR_SOURCE,
        type: type,
        geometryFunction: geometryFn
      });
      draw.on('drawend', function (event) {
        //$('#input-overlay-cancel-button').prop('disabled', true);
        //LABEL_OVERLAY.setPosition(event.feature.getGeometry().getCoordinates());
        // this.feature = event.feature;
        //$('#input-overlay-button').off('click').click(onSave.bind({ feature: event.feature }));
        event.feature.set('layer', {
          layerType: type.toLowerCase(),
          layerIcon: 'label'
        })
  
        this.map_.removeInteraction(draw);
      });
      this.map_.addInteraction(draw);
    };
    return _control;
  };
*/
export const DRAW_CONTROL = {
    RECTANGLE : {geometryFn: createBox(), type: "Circle", image : './../assets/icon/svg/rectangle.svg', classes: 'ol-control-icon draw-rectangle ol-unselectable ol-control ol-custom-control'},
    POLYGON : {geometryFn:null, type: "Polygon" , image: './../assets/icon/svg/polygon.svg', classes: 'ol-control-icon draw-polygon ol-unselectable ol-control ol-custom-control'},
    //CIRCLE : DrawControl(null, "Circle", './../assets/icon/svg/circle.svg', 'ol-control-icon draw-circle ol-unselectable ol-control'),
    //MARKER : DrawControl(null, "Point", './../assets/icon/svg/marker.svg', 'ol-control-icon draw-marker ol-unselectable ol-control'),
    //ICON: DrawIconControl(null, "Point", '../../right_arrow.png', 'ol-control-icon draw-icon ol-unselectable ol-control'),
    //LABEL: DrawLabelControl(null, "Point", '../../images/type.svg', 'ol-control-icon draw-label ol-unselectable ol-control'),
  }
  
  const OVERLAY_CONTAINER = createDomElement('div', {
    class: 'ol-popup'
  });
  
export const OVERLAY_CLOSER = createDomElement('a', {
    href: 'javascript:void(0)',
    class: 'ol-popup-closer'
  });
  
  const OVERLAY_CONTENT = createDomElement('div', {
  });
  
  OVERLAY_CONTAINER.appendChild(OVERLAY_CLOSER);
  OVERLAY_CONTAINER.appendChild(OVERLAY_CONTENT);
  
export const OVERLAY = new Overlay({
    element: OVERLAY_CONTAINER,
    autoPan: true
  });
  
  const INPUT_OVERLAY_CONTAINER = createDomElement('div', {
    id: 'input-overlay-container'
  });
  
  INPUT_OVERLAY_CONTAINER.appendChild(createDomElement('input', {
    id: 'input-overlay'
  }));
  INPUT_OVERLAY_CONTAINER.appendChild(createDomElement('input', {
    id: 'input-overlay-button',
    type: 'button',
    value: 'Done'
  }));
  
  INPUT_OVERLAY_CONTAINER.appendChild(createDomElement('input', {
    id: 'input-overlay-cancel-button',
    type: 'button',
    value: 'Cancel'
  }));
  
export const LABEL_OVERLAY = new Overlay({
    element: INPUT_OVERLAY_CONTAINER,
    autoPan: true
  })
  
  OVERLAY_CLOSER.onclick = function () {
    OVERLAY.setPosition(undefined);
    OVERLAY_CLOSER.blur();
    return false;
  };
  
  const createStyle = (fill, stroke = STROKE_STYLE, image = IMAGE_STYLE) => {
    return new Style(
        Object.assign({}, {
            stroke: stroke,
            image: image
        }, {
            fill: new Fill(fill),
        }));
  }
  
export const createFeatureLabelStyle = feature => {
    return new Text({
        text: feature.get('layer').layerName,
        font: 'bold 12px "Open Sans", "Arial Unicode MS", "sans-serif"',
        fill: new Fill({
          color: 'black',
        }),
      });
  }
  
  const STROKE_STYLE = new Stroke({
    color: '#3388ff',
    width: 0
  });
  
  const IMAGE_STYLE = new Circle({
    radius: 7,
    fill: new Fill({
        color: '#3388ff'
    })
  });
  
  
  

export const RED_COLOR_FEATURE = createStyle({
    color: 'rgba(204, 0, 0, 0.65)'
  }, new Stroke({
    color: 'rgba(204, 0, 0, 1)',
    width: 2
  }));
  
export const GREEN_COLOR_FEATURE = createStyle({
    color: 'rgba(0, 153, 51, 0.65)'
  }, new Stroke({
    color: 'rgba(0, 153, 51, 1)',
    width: 2
  }));
  
  const YELLOW_COLOR_FEATURE = createStyle({
    color: 'rgba(240, 230, 140, 0.65)'
  }, new Stroke({
    color: 'rgba(240, 230, 140, 1)',
    width: 2
  }));
  
  const BLUE_COLOR_FEATURE = createStyle({
    color: 'rgba(51, 136, 255, 0.2)',
  });
  
  export const MARKER_FEATURE = new Style({
    image: new Icon({
        src: '../assets/icons/png/marker.png',
        scale: 0.8,
        anchor: [0.5, 1]
    })
  })
  
  const INACTIVE_MARKER_FEATURE = new Style({
    image: new Icon({
        src: '../assets/icons/png/marker-inactive.png',
        scale: 0.8,
        anchor: [0.5, 1]
    })
  })
  
export const DEFAULT_COLOR_FEATURE = createStyle({
    color: BLUE_COLOR_FEATURE.getFill().getColor()
  }, (() => {
    const _style = Object.create({})
    _style.__proto__ = STROKE_STYLE;
    _style.setWidth(2);
    return _style;
  })());
  
  export const EDIT_FEATURE_STYLE = new Style({
    fill: new Fill({
        color: 'rgba(255, 0, 0, 0.2)'
    }),
    stroke: new Stroke({
        color: 'red',
        width: 2
    }),
    image: new Circle({
        radius: 7,
        fill: new Fill({
            color: 'rgba(255, 0, 0, 0.2)'
        })
    })
  })
  
  

  /*
  
  const updateColor = async function (url, vectorLayer, showLabel, interval = 60000, getColorFn = null, keyField = null) {
    const cache = new Map();
    const findFeatureFn = findFeatureByAreaId(vectorLayer);
  
    async function closure() {
        let response = await getColorData(url);
        if(keyField) {
            response = response[keyField];
        }
  
        for (let [AreaId, value] of Object.entries(response)) {
            let feature = cache.get(AreaId) || findFeatureFn(AreaId);
            if (feature == undefined) continue;
            cache.set(AreaId, feature);
            let colorProfile = value.waiting && YELLOW_COLOR_FEATURE;
            colorProfile = colorProfile || (value.occupancy > 0 && RED_COLOR_FEATURE);
            colorProfile = colorProfile || GREEN_COLOR_FEATURE;
            colorProfile = getColorFn? getColorFn(feature, colorProfile): colorProfile;
  
            colorProfile = Object.assign(Object.create(Object.getPrototypeOf(colorProfile)), colorProfile);
            if(showLabel) {
                colorProfile.setText(createFeatureLabelStyle(feature));
            }
            feature.set('occupancy', value.occupancy);
            feature.setStyle(colorProfile);
            feature.unset('oldStyle')
        }
    }
    closure();
    setInterval(() => {
        closure();
    }, interval);
  }*/
  
  const findFeatureByAreaId = vectorLayer => {
    const features = vectorLayer.getSource().getFeatures();
    return AreaId => {
        for (let feature of features) {
            let layer = feature.get('layer');
            if (layer.AreaId == AreaId) {
                return feature;
            }
        }
    }
  }
  
  /*
  const getColorData = async (service, url) => {
    return new Promise((resolve, reject) => {
      service
            .get(url+ '&key=AreaId')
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
  }*/

  
  const showHideContextMenu = (contextMenuList, contextMenuElement, sensorId, areaId) => {
    const items = {
        'edit': { 'text': 'Edit', 'icon': 'edit' },
        'editLabel': { 'text': 'Edit', 'icon': 'edit' },
        'drag': { 'text': 'Drag', 'icon': 'arrows' },
        'delete': { 'text': 'Delete', 'icon': 'trash' },
        'clone': { 'text': 'Clone', 'icon': 'copy' },
        'rotate': { 'text': 'Rotate', 'icon': 'undo' },
        'save': { 'text': 'Save', 'icon': 'save' },
        'scale': { 'text': 'Resize & Drag', 'icon': 'expand' },
    }
  
    for (let key of contextMenuList) {
        let item = items[key];
        let childItem = createDomElement('div', { 'class': 'item', 'id': `${key}Feature${sensorId}-${areaId}` });
        let icon = createDomElement('i', { 'class': `fa fa-${item.icon}` });
        let textNode = document.createTextNode(`  ${item.text}`);
        childItem.appendChild(icon);
        childItem.appendChild(textNode);
        contextMenuElement.appendChild(childItem);
    }
  }
  

  const generateGeoJSONControl = function(opt_options) {
    var options = opt_options || {};
  
    var anchor = document.createElement('a');
    anchor.href = '#export-geojson';
    anchor.innerHTML = 'G';
  
    var element = document.createElement('div');
    element.className = 'export-geojson ol-unselectable';
    element.appendChild(anchor);
  
    new ControlClass({
      element: element,
      target: options.target
    });
  };
  
  
export const RotateNorthControl = (function () {
    const Control = ControlClass;
  
    function RotateNorthControl(opt_options) {
      var options = opt_options || {};
  
      var button = document.createElement('button');
      button.innerHTML = 'N';
  
      var element = document.createElement('div');
      element.className = 'rotate-north ol-unselectable ol-control';
      element.appendChild(button);
  
      new Control({
        element: element,
        target: options.target,
      });
  
      button.addEventListener('click', this.handleRotateNorth.bind(this), false);
    }
  
    if (Control) RotateNorthControl.__proto__ = Control;
    RotateNorthControl.prototype = Object.create(Control && Control.prototype);
    RotateNorthControl.prototype.constructor = RotateNorthControl;
  
    RotateNorthControl.prototype.handleRotateNorth = function handleRotateNorth() {
      this.getMap().getView().setRotation(0);
    };
  
    return RotateNorthControl;
  }());


  function getLayer(map) {
    return map.getLayers().getArray().find(l => l instanceof Vector);
  }

  export function addSensorMarkers(map , sensorIds) {
    getLayer(map).getSource().forEachFeature(feature => {
        let layer = feature.get('layer') || {};
        if (sensorIds.find(i=>i==layer.layerName)) {
          feature.setStyle(MARKER_FEATURE);
          feature.on('click', function(_e) {
            console.debug('Feature clicked:', feature);
          });
          return;
        }
      
      }); 
  }
  

export function drawArea(map , areaId) {
    getLayer(map).getSource().forEachFeature(feature => {
        let layer = feature.get('layer') || {};
        if (layer['AreaId'] == areaId) {
        feature.setStyle(DEFAULT_COLOR_FEATURE);
        return;
        }
        feature.setStyle(
        new Style({
            fill: new Fill({
            color: 'rgba(255, 0, 0, 0)'
            }),
            stroke: new Stroke({
            color: 'rgba(255, 0, 0, 0)',
            width: 0
            })
        }));
    });
}

export const enableEditMode = (map, { enabled: editOptionsEnabled = false, onSaveCB = null, onDeleteCB = null, contextMenuList = [] }, sensorId, areaId) => {

  const contextMenuElement = createDomElement('div', { 'id': "context-menu-"+sensorId, 'class':'sensor-map-context-menu' });

  showHideContextMenu(contextMenuList, contextMenuElement, sensorId, areaId);

  if (contextMenuList.length == 0 && (onSaveCB || editOptionsEnabled)) {
      showHideContextMenu(['save'], contextMenuElement, sensorId, areaId);
  }

  const contextMenu = new Overlay({
      element: contextMenuElement,
      // element: document.getElementById('context-menu'),
      // element: OVERLAY_CONTAINER,
      autoPan: true
  });
  map.on('click', function () {
      contextMenu.setPosition(undefined);
  });
  map.addOverlay(contextMenu);
  const deleteInteractions = function() {
      const interactions = this.feature.get('interactions') || [];
      for (let interaction of interactions) {
          map.removeInteraction(interaction);
      }
      this.feature.set('interactions', []);
  }
  const editFeature = function (reset = true) {
      reset && deleteInteractions.call(this);
      this.feature.setStyle(EDIT_FEATURE_STYLE);
      const modify = new Modify({
          features: new Collection([this.feature]),
          // insertVertexCondition: ol.events.condition.never
      });
      const interactions = this.feature.get('interactions') || [];
      interactions.push(modify);
      this.feature.set('interactions', interactions);
      map.addInteraction(modify);
      contextMenu.setPosition(undefined);

      if (this.feature.getGeometry().getType() == 'Circle') {
          dragFeature.call(this, false);
      }
  }

  const editLabelFeature = function (reset = true) {
      reset && deleteInteractions.call(this);

      const layer = this.feature.get('layer');
      $('#input-overlay').val(layer.layerName);
      $('#input-overlay-cancel-button').prop('disabled', false);
      $('#input-overlay-cancel-button').off('click').click(() => {
          LABEL_OVERLAY.setPosition(undefined);
      })
      LABEL_OVERLAY.setPosition(this.feature.getGeometry().getCoordinates());
      $('#input-overlay-button').off('click').click(() => {
          layer.layerName = $('#input-overlay').val();
          this.feature.set('layer', layer);

          this.feature.setStyle(new Style({
              text: new Text({
                  text: $('#input-overlay').val(),
                  // scale: 0.8,
                  offsetX: 25
              })
          }));
          $('#input-overlay').val('');
          LABEL_OVERLAY.setPosition(undefined);
      });
      contextMenu.setPosition(undefined);
  }
  const scaleFeature = async function (reset = true) {
      reset && deleteInteractions.call(this);
      window['ol'] = {...ol};
      window['ol']['color'] = {};
      window['ol']['sphere'] = {...sphere};
      window['ol']['control'] = {...control};
      window['ol']['style'] = {...style};
      window['ol']['layer'] = {...layer};
      window['ol']['layer']['Base'] = {...LayerBase};
      window['ol']['layer']['Base']['prototype']  = {...prototype};
      window['ol']['format'] = {...format};
      window['ol']['geom'] = {...geom};
      window['ol']['extent'] = {...(await import('ol/extent'))};
      window['ol']['coordinate'] = {...coordinate};
      window['ol']['source'] = {...source};
      window['ol']['interaction'] = {...interaction};
      Polygon['fromExtent'] = fromExtent;
      Observable['unByKey'] = unByKey;
      import('ol-ext').then(olext => {
          this.feature.setStyle(EDIT_FEATURE_STYLE);
          const transform = new  window['ol']['interaction'].Transform({
              features: new Collection([this.feature]),
              enableRotatedTransform: false,
              hitTolerance: 2,
              translateFeature: true,
              scale: true,
              rotate: false,
              keepAspectRatio: always,
              translate: false,
              stretch: true
          });
          const interactions = this.feature.get('interactions') || [];
          interactions.push(transform);
          this.feature.set('interactions', interactions);
          map.addInteraction(transform);
          contextMenu.setPosition(undefined);
      });

      
  }
  const dragFeature = function (reset = true) {
      reset && deleteInteractions.call(this);

      if (this.feature.getGeometry().getType() == "Point") {
          if (!this.feature.get('layer').layerIcon) {
              this.feature.setStyle(INACTIVE_MARKER_FEATURE);
          } else {

          }
      } else {
          this.feature.setStyle(EDIT_FEATURE_STYLE);
      }
      const translate = new Translate({
          features: new Collection([this.feature])
      });
      const interactions = this.feature.get('interactions') || [];
      interactions.push(translate);
      this.feature.set('interactions', interactions);
      map.addInteraction(translate);
      contextMenu.setPosition(undefined);
  }
  const rotateFeature = function (reset = true) {
      reset && deleteInteractions.call(this);

      this.feature.setStyle(EDIT_FEATURE_STYLE);
      const coordinates = this.feature.getGeometry().getCoordinates()[0];
      const sumX = coordinates.reduce((sum, curr) => sum + curr[0], 0);
      const sumY = coordinates.reduce((sum, curr) => sum + curr[1], 0);
      /*const rotate = new RotateFeatureInteraction({
          features: new ol.Collection([this.feature]),
          anchor: [sumX / coordinates.length, sumY / coordinates.length],
          angle: -90 * Math.PI / 180
      })
      const interactions = this.feature.get('interactions') || [];
      if (interactions.findIndex(obj => obj instanceof RotateFeatureInteraction) == -1) {
          interactions.push(rotate);
          this.feature.set('interactions', interactions);
          map.addInteraction(rotate);
      }
      contextMenu.setPosition(undefined);*/
  }
  const deleteFeature = function () {
      if (onDeleteCB) {
          onDeleteCB(this.feature);
      } else {
          const layer = map.getLayers().getArray().find(l => l instanceof Vector);
          layer.getSource().removeFeature(this.feature)
      }
      contextMenu.setPosition(undefined);
  };
  const cloneFeature = function () {
      const layer = map.getLayers().getArray().find(l => l instanceof Vector);
      const source = layer.getSource();
      const newFeature = this.feature.clone();
      let coordinates = [];
      if (this.feature.getGeometry().getType() == "Circle") {
          coordinates = this.feature.getGeometry().getCenter();
          newFeature.getGeometry().translate(this.feature.getGeometry().getRadius(), 0);
      } else {
          coordinates = this.feature.getGeometry().getCoordinates()[0];
          coordinates.sort((a, b) => a[0] - b[0]);
          const [[x1, y1], [x2, y2]] = [coordinates[0], coordinates.slice(-1)[0]];
          newFeature.getGeometry().translate(x2 - x1, 0);
      }
      newFeature.setStyle(EDIT_FEATURE_STYLE);
      newFeature.set('oldStyle', DEFAULT_COLOR_FEATURE);
      const layerObj = this.feature.get('layer');
      newFeature.set('layer', { layerType: layerObj.layerType });
      newFeature.set('status', 'new');

      source.addFeature(newFeature);
      dragFeature.call({ feature: newFeature }, false);
      contextMenu.setPosition(undefined);
  }

  const saveFeature = function () {

      this.feature.set('oldStyle', undefined);
      contextMenu.setPosition(undefined);
      deleteInteractions.call(this);
      onSaveCB && onSaveCB(this.feature);
      onSaveCB || this.feature.setStyle(this.feature.get('oldStyle'));
  }
  let cnt = 0;
  map.getViewport().addEventListener('contextmenu', function (e) {
      e.preventDefault();
      var feature = map.forEachFeatureAtPixel(map.getEventPixel(e),
          function (feature, layer) {
              if (layer)
                  return feature;
          });
      if (!feature) {
          this.feature = undefined;
          return;
      }
      let featureType = feature.getGeometry().getType();

      this.feature = feature;
      const oldStyle = this.feature.get('oldStyle');
      const style = this.feature.getStyle();
      if (feature == "point") {
          !oldStyle && this.feature.set('oldStyle', MARKER_FEATURE);
      } else {
          !oldStyle && this.feature.set('oldStyle', style || DEFAULT_COLOR_FEATURE);
      }
      contextMenu.setPosition(map.getCoordinateFromPixel([e.layerX, e.layerY]));

      let contextMenuElement = contextMenu.getElement();
      contextMenuElement.innerHTML = null;
      if (featureType == "Circle") {
          let cloneContextMenuList = [...contextMenuList];
          let idx = cloneContextMenuList.indexOf('scale');

          if (idx != -1) {
              cloneContextMenuList.splice(idx, 1, 'drag');
          }
          idx = cloneContextMenuList.indexOf('rotate');
          if (idx != -1) {
              cloneContextMenuList.splice(idx, 1);
          }
          showHideContextMenu(cloneContextMenuList, contextMenuElement, sensorId, areaId);
      } else if (featureType == "Point") {
          let cloneContextMenuList = [...contextMenuList];
          let idx = cloneContextMenuList.indexOf('scale');
          if (idx != -1) {
              cloneContextMenuList.splice(idx, 1, 'drag');
          }

          idx = cloneContextMenuList.indexOf('edit');
          if (idx != -1) {
              cloneContextMenuList.splice(idx, 1);
          }

          idx = cloneContextMenuList.indexOf('clone');
          if (idx != -1) {
              cloneContextMenuList.splice(idx, 1);
          }

          idx = cloneContextMenuList.indexOf('rotate');
          if (idx != -1) {
              cloneContextMenuList.splice(idx, 1);
          }

          if (feature.get('layer').layerIcon) {
              cloneContextMenuList.push('delete');
          }

          if (feature.get('layer').layerIcon == 'label') {
              cloneContextMenuList.unshift('editLabel');
          }


          showHideContextMenu(cloneContextMenuList, contextMenuElement, sensorId, areaId);
      } else {
          showHideContextMenu(contextMenuList, contextMenuElement, sensorId, areaId);
      }
      $('#editFeature'+sensorId+'-'+areaId).on('click', editFeature.bind(this));
      $('#editLabelFeature'+sensorId+'-'+areaId).on('click', editLabelFeature.bind(this));
      $('#dragFeature'+sensorId+'-'+areaId).on('click', dragFeature.bind(this));
      $('#deleteFeature'+sensorId+'-'+areaId).on('click', deleteFeature.bind(this));
      $('#cloneFeature'+sensorId+'-'+areaId).on('click', cloneFeature.bind(this));
      $('#saveFeature'+sensorId+'-'+areaId).on('click',  saveFeature.bind(this));
      $('#rotateFeature'+sensorId+'-'+areaId).on('click', rotateFeature.bind(this));
      $('#scaleFeature'+sensorId+'-'+areaId).on('click', scaleFeature.bind(this));

  });
}



String.prototype['template'] = function (params) {
  return new Function(...Object.keys(params), `return \`${this}\`;`)(...Object.values(params))
}

export function showOverlay(popupTemplate = "<h3>${layer.layerName}<h3>", cbFn = null) {
  const paramsPattern = /\$\{(\w+)/g;
  let select = new interaction.Select({
      style: null
  });
  select.on('select', e => {
      let length = e.target.getFeatures().getLength();
      let feature = e.target.getFeatures().item(length - 1);
      let layer = feature.get('layer');
      if (feature == undefined)
          return;


      let templateText = cbFn && cbFn(layer);
      templateText = templateText || popupTemplate;

      const keys = [...templateText.matchAll(paramsPattern)].map(curr => curr[1]);
      const params = {};
      for (let key of keys) {
          params[key] = feature.get(key) == undefined ? "" : feature.get(key);
      }
      OVERLAY_CONTENT.innerHTML = templateText.template(params);

      if (layer == undefined || layer.motionZoneName == undefined || OVERLAY_CONTENT.innerHTML == '<h3>undefined</h3>') {
          return;
      }
      OVERLAY.setPosition(e.mapBrowserEvent.coordinate);
  });
  return select;
}

function onSelect(cbFn) {
  let select = new interaction.Select({
      style: null
  });
  select.on('select', e => {
      let length = e.target.getFeatures().getLength();
      let feature = e.target.getFeatures().item(length - 1);
      if (feature == undefined)
          return;
      select.getFeatures().clear();
      cbFn && cbFn(feature);

  });
  return select;
}

export function showSensorLog(popupTemplate = "<h3>${layer.layerName}<h3>", cbFn = null) {

  let select = new interaction.Select({
      style: null
  });
  select.on('select', e => {
      let length = e.target.getFeatures().getLength();
      let feature = e.target.getFeatures().item(length - 1);
      let layer = feature.get('layer');
      if (feature == undefined) {
        return;
      }
      
      let templateText = cbFn && cbFn(layer);
      templateText = templateText || popupTemplate;

      const keys = [...templateText.matchAll(/\$\{(\w+)/g)].map(curr => curr[1]);
      const params = {};
      for (let key of keys) {
          params[key] = feature.get(key) == undefined ? "" : feature.get(key);
      }
      OVERLAY_CONTENT.innerHTML = templateText.template(params);

      if (layer == undefined || layer.LayerId == undefined || OVERLAY_CONTENT.innerHTML == '<h3>undefined</h3>') {
          return;
      }
      OVERLAY.setPosition(e.mapBrowserEvent.coordinate);
  });
  return select;
}
