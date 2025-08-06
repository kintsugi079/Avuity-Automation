import { Injectable } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import Feature from 'ol/Feature';
import Map from 'ol/Map';
import { getCenter } from 'ol/extent';
import { LineString, Point } from 'ol/geom';
import Vector from 'ol/layer/Vector';
import { fromLonLat } from 'ol/proj';
import VectorSource from 'ol/source/Vector';
import { Circle, Fill, Icon, Stroke, Style, Text } from 'ol/style';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { AlertService } from '../../../services/alerts/alerts.service';
import { ApiService } from '../../../services/api/api.service';
import { DeviceService } from '../../../services/device/device.service';
import { MapService } from '../../../services/map/map.service';
import { celsiusToFahrenheit } from '../../../utils/utils';
import { SelectDestinationComponent } from './select-destination/select-destination.component';
import { area, building, floor, layer, location, map } from './wayfinder-route.model';

const MARKER_FEATURE = new Style({
  image: new Icon({
    src: '../../../../assets/icons/png/marker.png',
    scale: 0.8,
    anchor: [0.5, 1]
  })
});

@Injectable({ providedIn: 'root' })
export class WayFinderRouteBll {

  isMobileDevice:boolean

  constructor(
    private api: ApiService,
    private mapService: MapService,
    private alert: AlertService,
    private device: DeviceService,
    private modalController: ModalController
  ) {
    this.isMobileDevice = this.device.isMobile()
  }

  //#region Behavior Subjects 
  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isAreaLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private mapData: BehaviorSubject<map> = new BehaviorSubject<map>(null);
  private areas: BehaviorSubject<area[]> = new BehaviorSubject<area[]>([]);
  private floorAreas: BehaviorSubject<[]> = new BehaviorSubject<[]>([]);
  private layers: BehaviorSubject<layer[]> = new BehaviorSubject<layer[]>([]);
  private map: BehaviorSubject<Map> = new BehaviorSubject<Map>(null);
  floorId;
  entryFloorId;
  buildingId;
  buildingName;
  allLocations
  allAssets
  allBuildings
  allFloors
  allowedFloors
  assets
  private location: BehaviorSubject<location> = new BehaviorSubject<location>(null);
  private building: BehaviorSubject<building> = new BehaviorSubject<building>(null);
  private floor: BehaviorSubject<floor> = new BehaviorSubject<floor>(null);
  buildingFloor;
  floorList = [];
  //get route variables
  selectEntryPoint: boolean = false;
  entryId;
  nextEntryId;
  prevStyle;
  selectdestinationAreaId: boolean = false;
  lastSelectedFeature;
  routes = [];
  currentIndex
  nextFloor
  destinationAreaId
  destinationAreaName

  currentFloorRoute
  //get route variables

  config: any = {};


  showLegend: boolean = false;

  private colors: [];

  highlightBy = new FormControl('occupancy');

  readonly highlightByList: { [key: string]: string }[] = [
    { label: 'Current Occupancy', value: 'occupancy' },
    { label: 'Temperature', value: 'temp' }
  ];

  legendList: {} = { unit: '˚F', range: ['<=68', '69-72', '73-76', '>=77'] };

  tempInF: boolean = true;

  tempUnit = new FormControl('1');

  //#endregion Behavior Subjects

  //#region Actions/Mutations

  async getfloorDetail(floorId) {
    this.isLoading.next(true);
    let url = 'way-finder/get-floor-detail?floorId=' + floorId
    this.api.get(url).pipe(take(1)).subscribe((res) => {
      let location = { locationId: res.data.LocationId, locationName: res.data.locationName }
      let building = { locationId: res.data.LocationId, buildingId: res.data.BuildingId, buildingName: res.data.buildingName }
      let floor = { buildingId: res.data.BuildingId, floorId: res.data.FloorId, floorName: res.data.floorName }
      this.location.next(location)
      this.building.next(building);
      this.floor.next(floor);
      //this.isLoading.next(false);
      //this.storageService.saveBuildingFloor({ location: location, building: building, floor: floor })
    });

  }


  public getPath(mapId: number, type?: string) {
    this.isLoading.next(true);
    return new Promise(async (resolve, reject) => {
      let url: string = `way-finder/get-path?MapId=` + mapId;
      if (type) url += '&type=' + type
      this.api.get(url).pipe(take(1)).subscribe((res) => {
        this.isLoading.next(false);
        resolve(res.paths)
      }, (err) => {
        reject(err.error)
        this.isLoading.next(false);
      })
    })
  }


  private handleNoRoutes(entry, destination) {
    this.getPath(this.mapData.getValue().MapId).then((paths: any) => {
      paths.forEach((path) => {
        if (+path.id === entry) {
          this.drawEntryPoint(path)
        }
      })
    })
    this.highlightDestinationArea();

    let layers = this.map.getValue().getLayers().getArray()
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        let src;
        if (layer.getSource() instanceof VectorSource) {
          src = layer.getSource()
          let allFeatures = src.getFeatures();
          allFeatures.forEach((feature) => {
            if (feature.getProperties().id === destination) {
              let iconFeature = new Feature({
                type: 'icon',
                showWhenNoRoute: true,
                geometry: new Point(fromLonLat(getCenter(feature.getGeometry().getExtent()), 'EPSG:4326')),
              });
              iconFeature.setStyle(MARKER_FEATURE);
              src.addFeature(iconFeature)
            }
          })
        }
      }
    })
  }
  public getRoutes(entry, destination) {
    this.isLoading.next(true);
    const formData = new FormData();
    formData.append('entryId', entry);
    formData.append('AreaId', destination);
    let url: string = `way-finder/get-routes?entryId=` + entry + `&AreaId=` + destination;

    return new Promise(async (resolve, reject) => {
      this.api.get(url).pipe(take(1)).subscribe((res) => {
        this.isLoading.next(false);
        if (!res.routes) {
          this.handleNoRoutes(entry, destination);
          reject(false);
        } else {
          resolve(res);
        }
      }, (err) => {
        this.handleNoRoutes(entry, destination);
        this.isLoading.next(false);
        reject(err.error);
      }
      )
    })
  }

  drawEntryPoint(entryPoint) {
    let features = []
    features.push(this.createFeature('Point', { latLng: entryPoint.latLng, type: entryPoint.type, id: entryPoint.id, accessFloors: entryPoint.floorAccess, areas: entryPoint.areas }))
    this.addLayer(features)
  }

  drawRoute(pathPoints) {
    if (pathPoints) {
      let features = []
      let points = [];
      pathPoints.forEach(point => {
        let coor = [+point.latLng.split(',')[0], +point.latLng.split(',')[1]]
        points.push(coor)
      });
      features.push(this.createFeature('Point', { latLng: pathPoints[0].latLng, type: pathPoints[0].type, id: pathPoints[0].id, accessFloors: pathPoints[0].floorAccess, areas: pathPoints[0].areas }))
      features.push(this.createFeature('Point', { latLng: pathPoints[pathPoints.length - 1].latLng, type: pathPoints[pathPoints.length - 1].type, id: pathPoints[pathPoints.length - 1].id, accessFloors: pathPoints[pathPoints.length - 1].floorAccess, areas: pathPoints[pathPoints.length - 1].areas }))
      let lineFeature = new Feature({
        geometry: new LineString(points),
        points: points
      });
      let style = new Style({
        stroke: new Stroke({
          color: '#FF0000'
        }),
        zIndex: 2
      })
      lineFeature.setStyle(style)
      features.push(lineFeature)
      this.addLayer(features)
    }
    this.highlightDestinationArea()
  }

  highlightDestinationArea() {
    let layers = this.map.getValue().getLayers().getArray()
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        let src;
        if (layer.getSource() instanceof VectorSource) {
          src = layer.getSource()
          let allFeatures = src.getFeatures();
          allFeatures.forEach((feature) => {
            if (feature.getProperties().showWhenNoRoute) {
              src.removeFeature(feature)
            }
            if (feature.getProperties().id === this.destinationAreaId) {
              let style = this.selectHighlightStyle(feature)
              feature.setStyle(style)
            }
          })
          //resolve(null)
        }
      }
    })
  }

  removeHighlightFromArea(id) {
    let layers = this.map.getValue().getLayers().getArray()
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        let src;
        if (layer.getSource() instanceof VectorSource) {
          src = layer.getSource()
          let allFeatures = src.getFeatures();
          allFeatures.forEach((feature) => {
            if (feature.getProperties().id === id) {
              let style = this.unselectHighlightStyle(feature)
              feature.setStyle(style)
            }
          })
          //resolve(null)
        }
      }
    })
  }

  addLayer(features) {
    let s = new VectorSource({
      features: features,
      useSpatialIndex: false
    });
    let vectorLayer = new Vector({
      source: s,
    })
    this.map.getValue().addLayer(vectorLayer);

  }

  getIdByCoor(path, latlng, feature?) {
    latlng = latlng?.length !== 2 ? [latlng.split(',')[0], latlng.split(',')[1]] : latlng;
    return new Promise(async (resolve, reject) => {
      path.forEach((point) => {
        if (point.latLng.split(',')[0] == latlng[0] && point.latLng.split(',')[1] == latlng[1]) {
          if (feature) feature.set('id', point.id)
          resolve(point.id);
        }
      })
    })
  }

  createFeature(type, data) {
    if (type === 'Point') {
      let pointFeature = new Feature({
        geometry: new Point([
          +data.latLng.split(',')[0],
          +data.latLng.split(',')[1]
        ]),
        coor: [
          +data.latLng.split(',')[0],
          +data.latLng.split(',')[1]
        ],
        id: data.id,
        type: data.type,
        accessFloors: data.accessFloors,
        areas: data.areas
      });
      let src
      if (data.type === 'entry') {
        src = '../../../../assets/icon/png/entry.png';
      }
      else if (data.type === 'general') {
        src = '../../../../assets/icon/png/grn-circle.png'
      }
      else if (data.type === 'exitElevator' || data.type === 'entryElevator') {
        src = '../../../../assets/icon/png/elevator.png'
      }
      else if (data.type === 'exitStairs' || data.type === 'entryStairs') {
        src = '../../../../assets/icon/png/stairs.png'
      }
      let image;
      if (data.type === 'general') {
        image = new Icon({
          anchor: [0.5, 1],
          scale: 0.5,
          src: src
        })
      } else if (data.type === 'entry') {
        image = new Icon({
          scale: 0.08,
          src: src
        })
      }
      else {
        image = new Icon({
          anchor: [0.5, 1],
          scale: 0.15,
          src: src
        })
      }
      let style = new Style({
        image: image,
        zIndex: 100,
        text: new Text({
          font: '12px Calibri,sans-serif',
          fill: new Fill({ color: '#000' }),
          stroke: new Stroke({
            color: '#fff', width: 2
          })
        })
      })
      if (+data.id === this.entryId) {
        let text = 'You are here'
        style.getText().setText(text);
        let textStyle = style.getText();
        textStyle.setOffsetY(21);
      }

      pointFeature.setStyle(style)
      return pointFeature
    } else if (type === 'LineString') {

      let lineFeature = new Feature({
        geometry: new LineString([
          [+data.points[0].split(',')[0], +data.points[0].split(',')[1]],
          [+data.points[1].split(',')[0], +data.points[1].split(',')[1]],
        ]),
        points: [
          [+data.points[0].split(',')[0], +data.points[0].split(',')[1]],
          [+data.points[1].split(',')[0], +data.points[1].split(',')[1]]
        ]
      });
      let style = new Style({
        stroke: new Stroke({
          color: '#FF0000'
        }),
        zIndex: 90
      })
      lineFeature.setStyle(style)
      return lineFeature
    }

  }

  addLineString(points) {
    let lineFeature = new Feature({
      geometry: new LineString(points),
      points: points
    });
    let style = new Style({
      stroke: new Stroke({
        color: '#FF0000'
      }),
      zIndex: 90
    })
    lineFeature.setStyle(style)
    let s = new VectorSource({
      features: [lineFeature],
      useSpatialIndex: false
    });
    let vectorLineLayer = new Vector({
      source: s,
    })
    this.map.getValue().addLayer(vectorLineLayer);
  }


  selectHighlightStyle(feature) {
    this.prevStyle = feature.getStyle();

    let styleSelect = new Style({
      text: new Text({
        font: '12px Calibri,sans-serif',
        fill: new Fill({ color: '#000' }),
        stroke: new Stroke({
          color: '#fff', width: 2
        })
      })
    });

    styleSelect.setFill(new Fill({
      color: 'rgb(24,144,255, 0.8)'
    }));

    styleSelect.setStroke(new Stroke({
      color: 'rgb(24,144,255, 1)',
      width: 2
    }));

    var styleClickSelect = () => {
      return [
        styleSelect
      ];
    };
    return styleClickSelect
  }

  unselectHighlightStyle(feature) {

    return this.prevStyle;

  }

  findFeatureByCoor(coor): any {
    return new Promise(async (resolve) => {

      let layers = this.map.getValue().getLayers().getArray()
      layers.forEach(layer => {
        if (layer instanceof Vector) {
          let src;
          if (layer.getSource() instanceof VectorSource) {
            src = layer.getSource()
            let allFeatures = src.getFeatures();
            allFeatures.forEach((feature) => {
              if (feature.getProperties().coor && feature.getProperties().coor[0] === coor[0] && feature.getProperties().coor[1] === coor[1]) {
                resolve(feature)
              }
            })
            //resolve(null)
          }
        }
      })
    })

  }

  removePreviousPath(id) {
    let layers = this.map.getValue().getLayers().getArray()
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        let src;
        if (layer.getSource() instanceof VectorSource) {
          src = layer.getSource()
          let allFeatures = src.getFeatures()

          allFeatures.forEach((f, index) => {
            if (index !== allFeatures.findIndex(feature => feature.getProperties().id === f.getProperties().id)) {
              src.removeFeature(f)
            }
            if (((f.getProperties().coor) || f.getProperties().points) && +f.getProperties().id != +this.entryId)
              src.removeFeature(f)
          })

        }
      }
    })
    if (id) {
      this.removeHighlightFromArea(id);
    }


  }

  async getMapData(floorId, mapContainer: string) {
    this.isLoading.next(true);
    return new Promise(async (resolve, reject) => {

      let url = 'way-finder/map-data?floorId=' + floorId;
      this.api.get(url).pipe(take(1)).subscribe((data) => {
        this.floorId = floorId
        this.mapData.next(data.map);
        data.areas.sort((a, b) => {
          const nameA = a.areaName.toLowerCase();
          const nameB = b.areaName.toLowerCase();
          if (nameA < nameB) {
            return -1;
          }
          if (nameA > nameB) {
            return 1;
          }
          return 0;
        });
        this.areas.next(data.areas)
        let l = data.layers.map((raw) => {
          return { data: raw, isSensor: 0, color: null, waiting: null, occupancy: null };
        });
        this.layers.next(l);
        data.map.showZoomCntrl = false;
        this.map.next(this.mapService.generateMap(data.map, mapContainer, 150));

        this.map.getValue().getLayers().extend([this.mapService.createFeatures(this.layers.getValue())]);

        const scale = data.map.mapScale;
        const height = data.map.mapHeight;
        const width = data.map.mapWidth;
        const extent = [0, 0, width / scale, height / scale];
        const options = { padding: [20, 20, 20, 20] };

        const to = setTimeout(() => {
          this.map.getValue().getView().fit(extent, options);
          clearTimeout(to);
        }, 800);


        this.getOccupancyLayers(floorId).then(() => {
          this.isLoading.next(false)
          resolve(true)
        });


      })


    });
  }

  async getOccupancyLayers(floorId?: string) {
    let url;
    if (floorId) {
      url = 'way-finder/get-area-colors?floorId=' + floorId + '&include_booking_data=1'
    } else {
      url = 'way-finder/get-area-colors?floorId=' + this.floorId + '&include_booking_data=1'
    }
    return new Promise(async (resolve, _reject) => {
      this.isLoading.next(true);
      // Assign Colors Based on Logged In User
      this.api.get(url).pipe(take(1)).subscribe((areas) => {
        this.colors = areas.colors;
        for (let [index, _val] of this.layers.getValue().entries()) {
          Object.keys(areas.colors).forEach((x) => {
            const l = this.layers.getValue()[index];
            if (l.data.areaName === x) {
              const c = areas.colors[x];
              l.waiting = c.waiting;
              l.occupancy = c.occupancy;
              l.temperature = c.temperature;
              l.humidity = c.humidity;
              l.sound = c.sound;
              l.light = c.light;
              l.sensorStatus = c.sensorStatus;
              l.sensorStatusMessage = c.sensorStatusMessage;

              if (l.data.is_sensor_down == 1) {
                l.color = -2; // grey
              }
              else if (l.sensorStatus == 16 || l.sensorStatus == 36) {
                l.color = 6; // vanilla
              }
              else if (l.occupancy == 0) {
                l.color = 0; // green
              }
              else if (l.occupancy > 0) {
                l.color = 2; // red
              }
            }
          });
        };
        this.redrawOriginalLayers().then((_res) => {
          if (this.highlightBy.value == 'temp' && this.showLegend) {
            this.onHighlight();
          }
          resolve(true);
          this.isLoading.next(false);
        });
        //this.isOccupancyLoading = false;
      });
    }).catch((e) => {
      console.error(e);
    })
  }

  async getWayfinderConfig(mapId?: number) {

    let url = 'map/get-wayfinder-config?MapId=' + mapId;

    return new Promise(async (resolve, reject) => {
      this.isLoading.next(true);

      this.api.get(url).pipe(take(1)).subscribe(
        (res) => {
          resolve(res.config);
          this.isLoading.next(false);
        },
        (err) => {
          reject(false);
          this.isLoading.next(false);
        }
      );

    }).catch((e) => {
      //console.error(e);
    })
  }

  unSelectLastfeature(feature) {

    let unSelectStyle =
      new Style({
        text: new Text({
          font: '12px Calibri,sans-serif',
          fill: new Fill({ color: '#000' }),
          stroke: new Stroke({
            color: '#fff', width: 2
          })
        })
      });
    unSelectStyle.setFill(new Fill({
      color: 'rgb(114,188,212, 0.7)'
    }));
    unSelectStyle.setStroke(new Stroke({
      color: '#72bcd4',
      width: 2
    }));
    unSelectStyle.setImage(new Circle({
      radius: 7,
      fill: new Fill({
        color: 'rgb(114,188,212, 0.7)'
      })
    }));
    unSelectStyle.getText().setText(this.lastSelectedFeature.get('name'));
    feature.setStyle(unSelectStyle)
  }

  async redrawOriginalLayers() {
    return new Promise(async (resolve, reject) => {
      const mapLayers = [...this.map.getValue().getLayers().getArray()];

      mapLayers.forEach(layer => {
        if (layer instanceof Vector) {
          this.map.getValue().removeLayer(layer);
        }
      })
      this.map.getValue().getLayers().extend([this.mapService.createFeatures(this.layers.getValue())]);
      resolve(true);
    }).catch((e) => {
      console.error(e);
      this.isLoading.next(false)
    })
  }

  updateMap(floorId) {
    return new Promise(async (resolve, reject) => {
      const mapLayers = [...this.map?.getValue()?.getLayers().getArray()];
      mapLayers?.forEach(layer => {
        this.map?.getValue().removeLayer(layer);
      });

      this.map?.getValue().setTarget(null);
      this.map?.next(null);
      this.getMapData(floorId, 'wayfinder-map-container').then((res) => {
        resolve(true)
      });
    })
  }

  clearData() {
    this.floorId = null;
    this.entryFloorId = null;
    this.buildingId = null;
    this.buildingName = null;
    this.allLocations = null
    this.allAssets = null
    this.allBuildings = null
    this.allFloors = null
    this.allowedFloors = null
    this.assets = null
    this.buildingFloor = null
    this.floorList = [];
    this.selectEntryPoint = false;
    this.entryId = null
    this.nextEntryId = null
    this.selectdestinationAreaId = false;
    this.lastSelectedFeature = null;
    this.routes = [];
    this.currentIndex = null
    this.nextFloor = null
    this.destinationAreaId = null
    this.destinationAreaName = null
    this.currentFloorRoute = null;
  }

  removeMap() {
    const mapLayers = [...this.map?.getValue()?.getLayers().getArray()];
    mapLayers?.forEach(layer => {
      this.map?.getValue().removeLayer(layer);
    });
    this.map?.getValue().setTarget(null);
    this.map?.next(null);
  }


  changeFloor(type) {
    if (type === 'back' && (this.currentIndex - 1) > -1) {
      --this.currentIndex;
      let floor = this.floorList[this.currentIndex]
      this.updateMap(floor).then(() => {
        this.getfloorDetail(floor)
        this.drawRoute(this.currentFloorRoute)
        this.isLoading.next(false)
      });
    }
    else if (type === 'next' && (this.currentIndex + 1) < this.floorList.length) {
      ++this.currentIndex;
      let floor = this.floorList[this.currentIndex]
      this.updateMap(floor).then(() => {
        this.getfloorDetail(floor);
        this.getRoutes(this.nextEntryId, this.destinationAreaId).then((res: any) => {
          this.routes = res.routes
          let totalDistanceArr = []
          if (this.routes.length > 1) {
            this.routes.forEach((route) => {
              let totalDistance = 0
              route.forEach((node, index) => {
                if (index != route.length - 1) {
                  let lat1 = +node.latLng.split(',')[0]
                  let lon1 = +node.latLng.split(',')[1]
                  let lat2 = +route[index + 1].latLng.split(',')[0]
                  let lon2 = +route[index + 1].latLng.split(',')[1]
                  totalDistance += this.distance(lat1, lon1, lat2, lon2)
                }
              })
              totalDistanceArr.push(totalDistance)

            })

            let minIndex = totalDistanceArr.reduce((iMin, x, i, arr) => x < arr[iMin] ? i : iMin, 0);
            let route = this.routes[minIndex]
            this.drawRoute(route)
          } else if (this.routes.length === 1) {
            this.drawRoute(this.routes[0])
          }
        })
      }).catch((err) => {
        this.alert.simpleAlert('', '', 'Wayfinder-route.messages.no-result-found', 'General.ok')
        this.isLoading.next(false);
        this.floorList.splice(1, 1)
      })
    }


  }

  // Get all areas based on selected floor

  getAreas(buildingId?, floorId?) {
    this.isAreaLoading.next(true)
    let url = `way-finder/get-areas?`;
    if (floorId)
      url += `floorId=${floorId}`
    else if (buildingId)
      url += `BuildingId=${buildingId}`
    return new Promise(async (resolve, reject) => {
      this.api.get(url).pipe(take(1)).subscribe((res: any) => {
        this.floorAreas.next(res.items)
        this.isAreaLoading.next(false)
        resolve(true)
      })
    })

  }

  // Get all areas based on selected floor 


  public getBuildingFloor(entryId: number) {
    this.isLoading.next(true);
    let url: string = `way-finder/get-building-floor?entryId=` + entryId;
    return new Promise(async (resolve, reject) => {
      this.api.get(url).pipe(take(1)).subscribe((res) => {
        this.isLoading.next(false);
        this.entryId = entryId
        this.getMapData(res.data.FloorId, 'wayfinder-map-container').then((res) => {
          if (this.isMobileDevice) {
            this.getEntryPoint(entryId);
          } else {
            this.getWayfinderConfig(this.mapData.getValue().MapId).then((config) => {
              this.config = config || {};
              this.getEntryPoint(entryId);
            });
          }
        })


        this.entryFloorId = res.data.FloorId
        this.buildingId = res.data.BuildingId;
        this.buildingName = res.data.buildingName;
        // this.openDestinationModal(res.data.BuildingId,res.data.buildingName,res.data.FloorId)
        this.getfloorDetail(res.data.FloorId)
        resolve(true)
      }, (err) => {
        this.alert.simpleAlert('', '', 'Wayfinder-route.messages.no-result-found', 'General.ok')
        reject(err.error)
        this.isLoading.next(false);
      }
      )
    })
  }

  getEntryPoint(entryId, type: string = 'entry') {
    this.getPath(this.mapData.getValue().MapId, type).then((paths: any) => {
      paths.forEach((path) => {
        if (+path.id === entryId) {
          this.drawEntryPoint(path)
        }
      })
    })
  }


  async openDestinationModal(buildingId, buildingName, floorId) {
    let opts
    if (this.isMobileDevice) {
      opts = {
        breakpoints: [0, 0.5, 0.8, 1.0],
        initialBreakpoint: 1.0,
      }
    }
    const modal = await this.modalController.create({
      ...opts,
      component: SelectDestinationComponent,
      backdropDismiss: false,
      componentProps: {
        buildingId: buildingId,
        buildingName: buildingName,
        floorId: floorId
      }
    });
    modal.onDidDismiss().then((data: any) => {
      if (data.data) {
        if (data.data.floorId != this.floorId) {
          this.getfloorDetail(data.data.floorId)
          this.updateMap(data.data.floorId).then(() => {
            this.removePreviousPath(this.destinationAreaId);
            this.drawShortestRoute(data, data.data.floorId)
          })
        } else {
          this.removePreviousPath(this.destinationAreaId);
          this.drawShortestRoute(data)
        }
      }

    })
    return await modal.present();

  }

  changeDestination(data) {
    this.getOccupancyLayers(this.floorId).then((res) => {
      this.drawShortestRoute(data)
    })
  }

  drawShortestRoute(data, floorUpdatedId?) {
    this.destinationAreaId = data.data.areaId
    this.destinationAreaName = data.data.areaName
    this.floorList = []
    this.getRoutes(this.entryId, data.data.areaId).then((res: any) => {
      if (!res.nextFloor) {
        this.routes = res.routes
        this.nextEntryId = null
        this.nextFloor = null
        let totalDistanceArr = []
        if (this.routes.length > 1) {
          this.routes.forEach((route) => {
            let totalDistance = 0
            route.forEach((node, index) => {
              if (index != route.length - 1) {
                let lat1 = +node.latLng.split(',')[0]
                let lon1 = +node.latLng.split(',')[1]
                let lat2 = +route[index + 1].latLng.split(',')[0]
                let lon2 = +route[index + 1].latLng.split(',')[1]
                totalDistance += this.distance(lat1, lon1, lat2, lon2)
              }
            })
            totalDistanceArr.push(totalDistance)

          })

          let minIndex = totalDistanceArr.reduce((iMin, x, i, arr) => x < arr[iMin] ? i : iMin, 0);
          let route = this.routes[minIndex]
          this.drawRoute(route)
        } else if (this.routes.length === 1) {
          this.drawRoute(this.routes[0])
        }
      } else {
        this.floorList.push(this.floorId)
        this.floorList.push(res.nextFloor)
        this.currentIndex = 0
        this.nextFloor = res.nextFloor
        let allExitDistanceArr = []
        let preference = data.data.preference === 'elevator' ? 'exitElevator' : 'exitStairs';
        if (res.routes[preference]) {
          Object.values(res.routes[preference]).forEach((routes: any, index) => {
            this.routes = routes
            let totalDistanceArr = []
            this.routes.forEach((route) => {
              let totalDistance = 0
              route.forEach((node, index) => {
                if (index != route.length - 1) {
                  let lat1 = +node.latLng.split(',')[0]
                  let lon1 = +node.latLng.split(',')[1]
                  let lat2 = +route[index + 1].latLng.split(',')[0]
                  let lon2 = +route[index + 1].latLng.split(',')[1]
                  totalDistance += this.distance(lat1, lon1, lat2, lon2)
                }
              })
              totalDistanceArr.push(totalDistance)

            })
            let minIndex = totalDistanceArr.reduce((iMin, x, i, arr) => x < arr[iMin] ? i : iMin, 0);
            allExitDistanceArr.push({ minDistance: totalDistanceArr[minIndex], route: this.routes[minIndex] })

          })
          if (allExitDistanceArr.length > 0) {
            let minIndex = allExitDistanceArr.reduce((minIndex, currentValue, currentIndex, array) => {
              return array[minIndex].minDistance < currentValue.minDistance ? minIndex : currentIndex;
            }, 0);
            let route = allExitDistanceArr[minIndex].route
            let exit = res.exits.find((e) => { return e.id === route[0].id })
            this.nextEntryId = exit.floorAccess[res.nextFloor]
            this.currentFloorRoute = route
            this.drawRoute(route)
          } else {
            let exit = res.exits.find((e) => { return e.id === route[0].id })
            this.nextEntryId = exit.floorAccess[res.nextFloor]
            let route = allExitDistanceArr[0].route
            this.currentFloorRoute = route
            this.drawRoute(route)
          }

        }
        else {
          this.alert.simpleAlert('', '', 'Wayfinder-route.messages.no-route-' + data.data.preference, 'General.ok')
          if (floorUpdatedId === this.floorId) {
            this.getPath(this.mapData.getValue().MapId, 'entry').then((paths: any) => {
              paths.forEach((path) => {
                if (+path.id === +this.entryId) {
                  this.drawEntryPoint(path)
                }
              })
            })
          }
        }
      }

    }).catch((err) => {
      if (floorUpdatedId === this.floorId) {
        this.getPath(this.mapData.getValue().MapId, 'entry').then((paths: any) => {
          paths.forEach((path) => {
            if (+path.id === +this.entryId) {
              this.drawEntryPoint(path)
            }
          })
        })
      }
    })


  }


  distance(lat1, lon1, lat2, lon2) {
    lat1 = lat1 * Math.PI / 180;
    lon1 = lon1 * Math.PI / 180;
    lat2 = lat2 * Math.PI / 180;
    lon2 = lon2 * Math.PI / 180;
    const R = 6371; // radius of the Earth in km
    return Math.acos(Math.sin(lat1) * Math.sin(lat2) +
      Math.cos(lat1) * Math.cos(lat2) *
      Math.cos(lon2 - lon1)) * R * 0.621371; // convert km to miles
  }

  applyFilter(drawerLeft) {
    this.showLegend = true;
    drawerLeft.toggle();
    this.onHighlight();
  }

  onHighlight(): void {
    const highlight = this.highlightBy.value;
    this.tempInF = this.tempUnit.value === '1';
    if (this.showLegend && this.colors) {
      const areaIds = Object.keys(this.colors);
      const layers = this.layers.getValue().entries();
      for (let [_i, l] of layers) {
        areaIds.forEach((x: string) => {
          if (l.data.areaName === x) {
            const c = this.colors[x];
            l.waiting = c.waiting;
            l.occupancy = c.occupancy;
            l.temperature = c.temperature;
            l.sensorStatus = c.sensorStatus;
            l.sensorStatusMessage = c.sensorStatusMessage;
            if (highlight == 'occupancy') {
              if (l.data.is_sensor_down == 1) {
                l.color = -2; // grey
              }
              else if (l.sensorStatus == 16 || l.sensorStatus == 36) {
                l.color = 6; // vanilla
              }
              else if (l.occupancy == 0) {
                l.color = 0; // green
              }
              else if (l.occupancy > 0) {
                l.color = 2; // red
              }
            } else if (this.tempInF) {
              if (l.temperature == 'Not available') {
                l.color = -2; // grey
              } else if (celsiusToFahrenheit(parseInt(l.temperature.toString())) <= 68) {
                l.color = 9; //Blue
              } else if (celsiusToFahrenheit(parseInt(l.temperature.toString())) > 68 && celsiusToFahrenheit(parseInt(l.temperature.toString())) < 73) {
                l.color = 0; //Green 
              } else if (celsiusToFahrenheit(parseInt(l.temperature.toString())) >= 73 && celsiusToFahrenheit(parseInt(l.temperature.toString())) < 77) {
                l.color = 1; // Yellow
              } else if (celsiusToFahrenheit(parseInt(l.temperature.toString())) >= 77) {
                l.color = 2; // red
              }
            } else {
              if (l.temperature == 'Not available') {
                l.color = -2; // grey
              } else if (parseInt(l.temperature.toString()) <= 20) {
                l.color = 9; //Blue
              } else if (parseInt(l.temperature.toString()) >= 21 && parseInt(l.temperature.toString()) <= 22) {
                l.color = 0; //Green 
              } else if (parseInt(l.temperature.toString()) >= 23 && parseInt(l.temperature.toString()) <= 24) {
                l.color = 1; // Yellow
              } else if (parseInt(l.temperature.toString()) >= 25) {
                l.color = 2; // red
              }
            }
          }
        });
      }

      this.redrawOriginalLayers();
      if (this.destinationAreaId) {
        this.drawShortestRoute({ data: { areaId: this.destinationAreaId, areaName: this.destinationAreaName, floorId: this.floorId } })
      } else{
        this.getEntryPoint(this.entryId)
      }
    }

  }


  //#endregion Actions/Mutations

  //#region Observable Getters

  public get allAreas$(): Observable<[]> {
    return this.floorAreas.asObservable();
  }
  public get areas$(): Observable<area[]> {
    return this.areas.asObservable();
  }
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }
  public get isAreaLoading$(): Observable<boolean> {
    return this.isAreaLoading.asObservable();
  }
  public get location$(): Observable<location> {
    return this.location.asObservable();
  }
  public get building$(): Observable<building> {
    return this.building.asObservable();
  }
  public get floor$(): Observable<floor> {
    return this.floor.asObservable();
  }
  //#endregion Observable Getters


}


