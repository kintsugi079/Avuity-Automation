
import { Injectable, Injector } from '@angular/core';
import { ModalController, PopoverController } from '@ionic/angular';
import Collection from 'ol/Collection.js';
import Feature from 'ol/Feature';
import Map from 'ol/Map';
import { LineString, Point } from 'ol/geom';
import Modify from 'ol/interaction/Modify';
import Vector from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Circle, Fill, Icon, Stroke, Style, Text } from 'ol/style';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { AlertService } from '../../../services/alerts/alerts.service';
import { MapService } from '../../../services/map/map.service';
import { AttachEntryElevatorComponent } from './attach-entry-elevator/attach-entry-elevator.component';
import { NodeInfoComponent } from './node-info/node-info.component';
import { UserData, layer, map, mapList } from './wayfinder.model';


@Injectable()
export class WayFinderBll extends BaseBll {

  constructor(
    injector: Injector,
    private mapService: MapService,
    private alert: AlertService,
    private modalController: ModalController,
    private popoverController: PopoverController
  ) {
    super(injector);
  }

  //#region Behavior Subjects
  //private entrys: BehaviorSubject<entry[]> = new BehaviorSubject<entry[]>([]);
  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private wayFinders: BehaviorSubject<UserData[]> = new BehaviorSubject<UserData[]>([]);
  private mapList: BehaviorSubject<mapList[]> = new BehaviorSubject<mapList[]>([]);
  private mapData: BehaviorSubject<map> = new BehaviorSubject<map>(null);
  private layers: BehaviorSubject<layer[]> = new BehaviorSubject<layer[]>([]);
  private map: BehaviorSubject<Map> = new BehaviorSubject<Map>(null);
  allLocations
  allAssets
  allBuildings
  allFloors
  allowedFloors
  assets
  location
  building
  floor
  parentCoor;
  selectedType;
  selectedCoor;
  accessFloors = [];
  disableButtons: boolean = false
  selectParentNode: boolean = false;
  isPopoverOpen: boolean = false;
  isDraw: string = null;
  pointType: string;
  buildingFloor;
  selectPoint: boolean;
  selectedAreas: string[] = [];
  selectAreas: boolean = false
  selectedAreaFeatures = [];
  assignedAreas = []
  selectedPointFeature;
  selectedAttachNodeFeature;
  selectedPoint;
  floorList = [];
  lastClickedPoint;
  selectAccessFloorPoint: boolean = false;
  accessFloorPoint;
  selectAttachNodePoint: boolean = false;
  selectParentPoint: boolean = false;
  attachNodeToPoint;
  attachedNodes;
  // update position variables
  selectUpdatePositionPoint: boolean = false;
  updatePostitionPointId;
  updatePositionFeature;
  dragFeature: boolean = false
  dragInteraction;
  updatedLatLong;
  featureLineStrings;
  // update position variables

  //delete variables
  selectDeletePoint: boolean = false;
  deletePoint;
  //delete variables

  source;

  //#endregion Behavior Subjects

  //#region Actions/Mutations
  public getStorageMap() {
    this.storage.getBuildingFloor().then(async (res) => {
      if (res) {
        this.buildingFloor = res
        this.getMapData(res.floor.floorId, 'configure-wayfinder-map');
      }
    })
  }

  onPopOverDismiss() {
    this.isPopoverOpen = false;
    this.floorList.forEach((floor) => {
      floor.selected = false
    })
    if (this.selectAccessFloorPoint) {
      this.selectAccessFloorPoint = false;
      this.disableButtons = false
      this.updateFloorAccess(this.accessFloorPoint.id, this.mapData.getValue().MapId, this.accessFloors)
    } else {
      if ((this.selectedType === 'exitElevator' || this.selectedType === 'exitStairs') && this.parentCoor && this.selectedCoor) {
        let points = [this.parentCoor, this.selectedCoor]
        this.getPath(this.mapData.getValue().MapId).then((path) => {
          let LatLng = this.selectedCoor[0] + ',' + this.selectedCoor[1];
          this.getIdByCoor(path, points[0]).then((id) => {
            this.createPath(this.mapData.getValue().MapId, this.selectedType, LatLng, [id], null, this.accessFloors)
          })

        })

      }
      else if ((this.selectedType === 'entryElevator' || this.selectedType === 'entryStairs') && this.selectedCoor) {
        let LatLng = this.selectedCoor[0] + ',' + this.selectedCoor[1];
        this.createPath(this.mapData.getValue().MapId, this.selectedType, LatLng, null, null, this.accessFloors)
      }
    }

  }

  public createPath(mapId: number, type: string, LatLng: string, attachedNodes?, areas?, floorAccess?) {
    this.lastClickedPoint?.set('accessFloors', floorAccess)
    this.lastClickedPoint?.set('areas', areas)
    const formData = new FormData();
    formData.append('MapId', mapId.toString());
    formData.append('type', type);
    formData.append('latLng', LatLng);
    if (attachedNodes && attachedNodes.length > 0) {
      attachedNodes = '[' + attachedNodes + ']'
      formData.append('attachedNodes', attachedNodes);
    }
    if (areas && areas.length > 0) {
      areas = '[' + areas + ']'
      formData.append('areas', areas);
    }
    formData.append('MapId', mapId.toString());
    if (floorAccess && floorAccess.length > 0) {
      if (typeof floorAccess === 'string') {
        formData.append('floorAccess', floorAccess);
      } else {
        floorAccess = '[' + floorAccess + ']'
        formData.append('floorAccess', floorAccess);
      }
    }
    this.isLoading.next(true);
    let url: string = `way-finder/create-path`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      this.accessFloors = [];
      this.selectedAreas = [];
      this.getPath(mapId).then((pathPoints) => {
        this.drawPath(pathPoints);
        this.isLoading.next(false);
      })
    }), (err) => {
      this.disableButtons = false
      this.isLoading.next(false)
    }
  }

  public updatePath(id, mapId: number, type: string, LatLng: string, attachedNodes?, areas?, floorAccess?) {
    this.lastClickedPoint.set('areas', areas)
    const formData = new FormData();
    formData.append('id', id);
    formData.append('MapId', mapId.toString());
    formData.append('type', type);
    formData.append('latLng', LatLng);
    if (attachedNodes && attachedNodes.length > 0) {
      attachedNodes = '[' + attachedNodes + ']'
      formData.append('attachedNodes', attachedNodes);
    }
    if (areas && areas.length > 0) {
      areas = '[' + areas + ']'
      formData.append('areas', areas);
    }
    if (floorAccess && floorAccess.length > 0) {
      floorAccess = '[' + floorAccess + ']'
      formData.append('floorAccess', floorAccess);
    }
    this.isLoading.next(true);
    let url: string = `way-finder/update-path`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      this.isLoading.next(false);
      this.accessFloors = [];
      this.selectedAreas = [];
      this.selectedPoint = null
      this.accessFloorPoint = null;
      this.selectedAreaFeatures = [];
      this.selectedPointFeature = null;
      this.selectAttachNodePoint = false;
      this.selectParentPoint = false;
      this.attachNodeToPoint = null;
      this.toast.presentToast('updated successfully', 2000, 'success');
    }), (err) => {
      this.isLoading.next(false)
      this.disableButtons = false
    }
  }

  public updateFloorAccess(id, mapId: number, floorAccess) {
    this.lastClickedPoint.set('id', id)
    const formData = new FormData();
    formData.append('id', id);
    formData.append('MapId', mapId.toString());
    if (floorAccess && floorAccess.length > 0) {
      if (typeof floorAccess === 'string') {
        formData.append('floorAccess', floorAccess);
      } else {
        floorAccess = '[' + floorAccess + ']'
        formData.append('floorAccess', floorAccess);
      }
    }
    this.isLoading.next(true);
    let url: string = `way-finder/update-floor-access`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      this.isLoading.next(false);
      this.accessFloors = [];
      this.selectedPoint = null
      this.accessFloorPoint = null;
      this.selectedPointFeature = null;
      this.toast.presentToast('updated successfully', 2000, 'success');
    }),
      (err) => {
        this.disableButtons = false
        this.isLoading.next(false)
      }
  }

  public updateAreaAccess(id, mapId: number, areas) {
    this.lastClickedPoint.set('id', id)
    const formData = new FormData();
    formData.append('id', id);
    formData.append('MapId', mapId.toString());
    if (areas && areas.length > 0) {
      areas = '[' + areas + ']'
      formData.append('areas', areas);
    } else formData.append('areas', '[]')
    this.isLoading.next(true);
    let url: string = `way-finder/update-area-access`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      this.isLoading.next(false);
      this.selectedAreas = [];
      this.assignedAreas = [];
      this.selectedPoint = null
      this.selectedAreaFeatures = [];
      this.selectedPointFeature = null;
      this.toast.presentToast('updated successfully', 2000, 'success');
    }), (err) => {
      this.disableButtons = false
      this.isLoading.next(false)
    }
  }

  public updateAttachedNodes(id, mapId: number, nodes) {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('MapId', mapId.toString());
    if (nodes && nodes.length > 0) {
      nodes = '[' + nodes + ']'
      formData.append('attachedNodes', nodes);
    }
    this.isLoading.next(true);
    let url: string = `way-finder/update-attached-node`;
    return new Promise(async (resolve, reject) => {

      this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
        if (this.isDestroyed) {
          return;
        }
        this.isLoading.next(false);
        this.selectedPoint = null
        this.selectedAttachNodeFeature = null;
        this.selectAttachNodePoint = false;
        this.selectParentPoint = false;
        this.attachNodeToPoint = null;
        this.toast.presentToast('updated successfully', 2000, 'success');
        resolve(true)
      }, (err) => {
        this.disableButtons = false;
        this.isLoading.next(false)
        reject(err)
      }
      )
    })
  }

  updatePathPosition() {
    this.dragFeature = false
    this.disableButtons = false;
    this.map.getValue().removeInteraction(this.dragInteraction);
    this.updatedLatLong = this.updatePositionFeature.getGeometry().getCoordinates()

    let coor = this.updatePositionFeature.getProperties().coor
    this.featureLineStrings.forEach((feature) => {
      if (feature.getProperties().points[0][0] == coor[0] && feature.getProperties().points[0][1] == coor[1]) {
        let points = feature.getProperties().points
        points[0][0] = this.updatedLatLong[0]
        points[0][1] = this.updatedLatLong[1]
        feature.set('points', points)
      } else if (feature.getProperties().points[1][0] == coor[0] && feature.getProperties().points[1][1] == coor[1]) {
        let points = feature.getProperties().points
        points[1][0] = this.updatedLatLong[0]
        points[1][1] = this.updatedLatLong[1]
        feature.set('points', points)
      }
    })
    this.updatePositionFeature.set('id', this.updatePostitionPointId)
    this.updatePositionFeature.set('coor', this.updatedLatLong)
    this.updatePosition(this.updatePostitionPointId, this.mapData.getValue().MapId, this.updatedLatLong)
  }

  public deletePath(id, mapId: number) {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('MapId', mapId.toString());

    this.isLoading.next(true);
    let url: string = `way-finder/delete-path`;
    return new Promise(async (resolve, reject) => {
      this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
        if (this.isDestroyed) {
          return;
        }
        this.isLoading.next(false);
        if (res.statusCode == 200) {
          this.refreshRoute();
          resolve(res)
          this.toast.presentToast('deleted successfully', 2000, 'success');
        }

      }, (err) => {
        reject(err.error)
        this.disableButtons = false
        this.isLoading.next(false);
      });
    })
  }

  public updatePosition(id, mapId: number, latLng: string) {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('MapId', mapId.toString());
    formData.append('latLng', latLng);

    this.isLoading.next(true);
    let url: string = `way-finder/update-position`;
    return new Promise(async (resolve, reject) => {
      this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
        if (this.isDestroyed) {
          return;
        }
        this.isLoading.next(false);
        if (res.statusCode == 200) {
          resolve(res)
          this.toast.presentToast('updated position successfully', 2000, 'success');
          this.updatePositionFeature = null
          this.updatePostitionPointId = null;
          this.dragFeature = false
          this.dragInteraction = null;
          this.updatedLatLong = null;
        }
      }, (err) => {
        reject(err.error)
        this.disableButtons = false
        this.isLoading.next(false);
      });
    });
  }

  public getPath(mapId: number) {
    this.isLoading.next(true);
    let url: string = `way-finder/get-path?MapId=` + mapId;
    return new Promise(async (resolve, reject) => {
      this.api.get(url).pipe(take(1)).subscribe((res) => {
        if (this.isDestroyed) {
          return;
        }
        this.isLoading.next(false);
        resolve(res.paths)
      }, (err) => {
        reject(err.error)
        this.disableButtons = false
        this.isLoading.next(false);
      }
      )
    })
  }

  drawPath(pathPoints) {
    let features = []
    pathPoints.forEach(point => {
      let attachedNodes = pathPoints.filter((p) => {
        return point.attachedNodes?.toString().includes(+p.id)
      });
      features.push(this.createFeature('Point', { latLng: point.latLng, type: point.type, id: point.id, accessFloors: point.floorAccess, areas: point.areas }))
      attachedNodes.forEach((node) => {
        let points = [point.latLng, node.latLng]
        features.push(this.createFeature('LineString', { points: points }))
      })
    });
    this.addLayer(features)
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
        image = new Icon(({
          anchor: [0.5, 1],
          scale: 0.5,
          src: src
        }))
      } else if (data.type === 'entry') {
        image = new Icon(({
          scale: 0.08,
          src: src
        }))
      }
      else {
        image = new Icon(({
          anchor: [0.5, 1],
          scale: 0.15,
          src: src
        }))
      }

      let style = new Style({
        image: image,
        text: new Text({
          font: '12px Calibri,sans-serif',
          fill: new Fill({ color: '#000' }),
          stroke: new Stroke({
            color: '#fff', width: 2
          })
        }),
        zIndex: 100
      })
      if (data.type !== 'general' || data.type !== 'entry') {
        let type = data.type === 'entryElevator' || data.type === 'entryStairs' ? 'Entry' : data.type === 'exitElevator' || data.type === 'exitStairs' ? 'Exit' : '';
        style.getText().setText(type);
        let textStyle = style.getText();
        textStyle.setOffsetY(11);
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

  drawFeature(type) {
    this.disableButtons = true;
    this.isDraw = type;
    this.source = this.mapService.drawFeature(this.map.getValue(), 'Point');
    // if(type==='general')
    // all = this.mapService.drawFeature(this.map.getValue(),'LineString');
    //let coor;
    let src
    if (type === 'entry') {
      src = '../../../../assets/icon/png/entry.png';
    }
    else if (type === 'general') {
      src = '../../../../assets/icon/png/grn-circle.png'
    }
    else if (type === 'exitElevator' || type === 'entryElevator') {
      src = '../../../../assets/icon/png/elevator.png'
    }
    else if (type === 'exitStairs' || type === 'entryStairs') {
      src = '../../../../assets/icon/png/stairs.png'
    }
    let image;
    if (type === 'general') {
      image = new Icon(({
        anchor: [0.5, 1],
        scale: 0.5,
        src: src
      }))
    } else if (type === 'entry') {
      image = new Icon(({
        scale: 0.04,
        src: src
      }))
    }
    else {
      image = new Icon(({
        anchor: [0.5, 1],
        scale: 0.15,
        src: src
      }))
    }
    let style = new Style({
      image: image,
      zIndex: 100
    })
    this.source.draw.on('drawend', (feature) => {
      this.source.map.removeInteraction(this.source.draw);
      this.map.getValue().removeInteraction(this.source.draw)
      let coor = feature.feature.getGeometry().getCoordinates();
      let LatLng = coor[0] + ',' + coor[1];
      this.selectedCoor = coor
      if ((type === 'exitElevator' || type === 'exitStairs') && this.parentCoor) {
        let points = [this.parentCoor, coor]
        if (this.floorList.length > 0) {
          this.openAttachEntryModal(type);
        }
        else {
          this.getPath(this.mapData.getValue().MapId).then((path) => {
            this.getIdByCoor(path, points[0]).then((id) => {
              this.createPath(this.mapData.getValue().MapId, type, LatLng, [id])
            })
          })
        }

        this.selectedType = type
        this.addLineString(points)
        this.selectParentNode = false
      }
      else if (type === 'general' && this.parentCoor) {
        let points = [this.parentCoor, coor]
        this.getPath(this.mapData.getValue().MapId).then((path) => {
          this.getIdByCoor(path, points[0]).then((id) => {
            this.createPath(this.mapData.getValue().MapId, type, LatLng, [id])
          })

        })
        this.addLineString(points)
        this.selectParentNode = false
      }
      else if (type === 'entryElevator' || type === 'entryStairs') {
        if (this.floorList.length > 0) {
          this.isPopoverOpen = true;
        }
        else {
          this.createPath(this.mapData.getValue().MapId, type, LatLng)
        }
        this.selectedType = type
        this.selectParentNode = false
      }
      else if (type === 'entry') {
        this.createPath(this.mapData.getValue().MapId, type, LatLng)
        this.selectParentNode = false
      }
      this.isDraw = null;
      this.disableButtons = false
      feature.feature.setStyle(style)
      feature.feature.set('type', type)
      feature.feature.set('coor', coor)

    });
  }

  onSelectFloorAccess(evt) {
    let id = evt.detail.value.floorId
    let checked = evt.detail.checked
    if (!checked) {
      let index = this.accessFloors.findIndex((x) => +x === +id);
      this.accessFloors.splice(index, 1)
    } else
      this.accessFloors.push(id)
  }

  selectParent(type) {
    this.getPath(this.mapData.getValue().MapId).then((pathPoints: any) => {
      if (pathPoints?.length > 0) {
        this.selectParentNode = true;
        this.disableButtons = true;
        this.isDraw = type;
        this.pointType = type;
        this.alert.simpleAlert('', '', 'Select a attaching node first', 'ok');
      } else {
        this.alert.simpleAlert('', '', 'Create a attaching node first', 'ok');
      }
    })
  }

  selectUpdatePositionPath() {
    this.getPath(this.mapData.getValue().MapId).then((pathPoints: any) => {
      if (pathPoints?.length > 0) {
        this.selectUpdatePositionPoint = true;
        this.disableButtons = true;
        this.alert.simpleAlert('', '', `Select a node and drag to change it's position`, 'ok');
      } else {
        this.alert.simpleAlert('', '', 'No nodes exist on this floor', 'ok');
      }
    });
  }

  selectDeletePath() {
    this.getPath(this.mapData.getValue().MapId).then((pathPoints: any) => {
      if (pathPoints?.length > 0) {
        this.selectDeletePoint = true;
        this.disableButtons = true;
        this.alert.simpleAlert('', '', 'Select a node to delete', 'ok');
      } else {
        this.alert.simpleAlert('', '', 'No nodes exist on this floor', 'ok');
      }
    });
  }

  selectHighlightStyle(feature) {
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
      color: 'rgba(255,127,80 ,0.8 )'
    }));
    styleSelect.setStroke(new Stroke({
      color: '#FF7F50',
      width: 2
    }));
    styleSelect.setImage(new Circle({
      radius: 7,
      fill: new Fill({
        color: 'rgba(255,127,80 ,0.8 )'
      })
    }));
    styleSelect.getText().setText(feature.get('name'));
    var styleClickSelect = () => {
      return [
        styleSelect
      ];
    };
    return styleClickSelect;
  }

  assignedAreaHighlightStyle(feature) {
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
      color: 'rgba(224, 74, 74, 0.5)'
    }));
    styleSelect.setStroke(new Stroke({
      color: '#d90404',
      width: 2
    }));
    styleSelect.setImage(new Circle({
      radius: 7,
      fill: new Fill({
        color: 'rgba(224, 74, 74, 0.5)'
      })
    }));
    styleSelect.getText().setText(feature.get('name'));
    var styleClickSelect = () => {
      return [
        styleSelect
      ];
    };
    return styleClickSelect;
  }

  unselectHighlightStyle(feature) {
    let styleUnSelect = new Style({
      text: new Text({
        font: '12px Calibri,sans-serif',
        fill: new Fill({ color: '#000' }),
        stroke: new Stroke({
          color: '#fff', width: 2
        })
      })
    });
    styleUnSelect.setFill(new Fill({
      color: 'rgb(114,188,212, 0.7)'
    }));
    styleUnSelect.setStroke(new Stroke({
      color: '#72bcd4',
      width: 2
    }));
    styleUnSelect.setImage(new Circle({
      radius: 7,
      fill: new Fill({
        color: 'rgb(114,188,212, 0.7)'
      })
    }));
    var styleClickUnselect = () => {
      return [
        styleUnSelect
      ];
    };
    styleUnSelect.getText().setText(feature.get('name'));
    return styleClickUnselect;
  }

  selectPath() {
    this.getPath(this.mapData.getValue().MapId).then((pathPoints: any) => {
      if (pathPoints?.length > 0) {
        this.selectPoint = true;
        this.disableButtons = true;
        this.alert.simpleAlert('', '', 'Select a node first', 'ok');
      } else {
        this.alert.simpleAlert('', '', 'Create a node first', 'ok');
      }
    })
  }

  selectAccessFloorPath() {
    this.getPath(this.mapData.getValue().MapId).then((pathPoints: any) => {
      if (pathPoints?.length > 0 && this.floorList.length > 0) {
        this.selectAccessFloorPoint = true;
        this.disableButtons = true;
        this.alert.simpleAlert('', '', 'Select an entry or exit point', 'ok');
      } else if (this.floorList.length < 1) {
        this.alert.simpleAlert('', '', 'There are no other floors on this building', 'ok');
      } else if (pathPoints?.length < 1) {
        this.alert.simpleAlert('', '', 'Create an elevator/stair node first', 'ok');
      }
    })
  }

  selectAttachNodePath() {
    this.getPath(this.mapData.getValue().MapId).then((pathPoints: any) => {
      if (pathPoints?.length > 0) {
        this.selectAttachNodePoint = true;
        this.disableButtons = true;
        this.alert.simpleAlert('', '', 'Select a node first', 'ok');
      } else {
        this.alert.simpleAlert('', '', 'Create a node first', 'ok');
      }
    });
  }

  removeFeaturePoint(feature) {
    let layers = this.map.getValue().getLayers().getArray()
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        let src;
        if (layer.getSource() instanceof VectorSource) {
          src = layer.getSource()
          let removeId = feature.getProperties().id
          let allFeatures = src.getFeatures()
          let removeFeaturePoint = allFeatures.find((f) => f.getProperties().id == removeId)
          if (removeFeaturePoint) {
            src.removeFeature(removeFeaturePoint)
          }
        }
      }
    });
  }

  removeLineFeatureOfPoint(feature) {
    let layers = this.map.getValue().getLayers().getArray()
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        let src;
        if (layer.getSource() instanceof VectorSource) {
          src = layer.getSource()
          let removePoints = feature.getProperties().coor
          let allFeatures = src.getFeatures()
          let removeFeatureLineStrings = allFeatures.filter((f) => {
            if (f.getProperties().points)
              return ((f.getProperties().points[0][0] == removePoints[0] && f.getProperties().points[0][1] == removePoints[1])
                || (f.getProperties().points[1][0] == removePoints[0] && f.getProperties().points[1][1] == removePoints[1]))
          })
          removeFeatureLineStrings?.forEach((lineString) => {
            src.removeFeature(lineString)
          })
        }
      }
    })
  }

  removeSingleLineFeature(points) {
    let layers = this.map.getValue().getLayers().getArray()
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        let src;
        if (layer.getSource() instanceof VectorSource) {
          src = layer.getSource()
          let allFeatures = src.getFeatures()
          let removeFeatureLineStrings = allFeatures.filter((f) => {
            if (f.getProperties().points)
              return (((f.getProperties().points[0][0] == points[0][0] && f.getProperties().points[0][1] == points[0][1])
                && (f.getProperties().points[1][0] == points[1][0] && f.getProperties().points[1][1] == points[1][1])) || ((f.getProperties().points[0][0] == points[1][0] && f.getProperties().points[0][1] == points[1][1]) && (f.getProperties().points[1][0] == points[0][0] && f.getProperties().points[1][1] == points[0][1])))
          })
          removeFeatureLineStrings?.forEach((lineString) => {
            src.removeFeature(lineString)
          })
        }
      }
    });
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

  findLineFeature(coor): any {
    return new Promise(async (resolve) => {

      let layers = this.map.getValue().getLayers().getArray()
      let featureLineStrings = []
      layers.forEach(layer => {
        if (layer instanceof Vector) {
          let src;
          if (layer.getSource() instanceof VectorSource) {
            src = layer.getSource()
            let allFeatures = src.getFeatures();
            let lines = allFeatures.filter((f) => {
              if (f.getProperties().points)
                return ((f.getProperties().points[0][0] == coor[0] && f.getProperties().points[0][1] == coor[1])
                  || (f.getProperties().points[1][0] == coor[0] && f.getProperties().points[1][1] == coor[1]))
            })

            featureLineStrings = featureLineStrings.concat(lines)
          }
        }
      });
      resolve(featureLineStrings);
    })
  }

  async getMapData(floorId: string, mapContainer: string) {
    const protocol = location.protocol;
    this.isLoading.next(true);
    const url = `map/map-data?floorId=${floorId}`;
    this.api.get(url).pipe(take(1)).subscribe((data) => {
      if (this.isDestroyed) {
        return;
      }
      this.getPath(data.map.MapId).then((pathPoints) => {
        this.drawPath(pathPoints);
      })
      this.mapData.next(data.map);
      let l = data.layers.map((raw) => {
        return { data: raw, isSensor: 0, color: null, waiting: null, occupancy: null };
      });
      this.layers.next(l);
      this.map.next(this.mapService.generateMap(data.map, mapContainer));

      this.map.getValue().getLayers().extend([this.mapService.createFeatures(this.layers.getValue())]);

      this.map.getValue().getViewport().addEventListener("click", (e) => {
        this.map.getValue().forEachFeatureAtPixel(this.map.getValue().getEventPixel(e), async (feature: Feature, _layer) => {
          if (feature.getGeometry().getType() === 'Point') {
            this.lastClickedPoint = feature;
            if (!this.disableButtons && feature.getProperties().type === 'entry') {
              if (feature.getProperties().id)
                this.popUpNodeInfo(e, feature.getProperties().id, feature.getProperties().type)
              else
                this.getPath(this.mapData.getValue().MapId).then((pathValue) => {
                  this.getIdByCoor(pathValue, feature.getProperties().coor).then((id: string) => {
                    feature.set('id', id)
                    this.popUpNodeInfo(e, id, feature.getProperties().type)
                  })
                })
            } else if (!this.disableButtons && feature.getProperties().type !== 'general') {
              this.popUpNodeInfo(e, null, feature.getProperties().type)
            }
          }
          if (this.selectDeletePoint) {
            this.selectDeletePoint = false
            if (feature.getGeometry().getType() === 'Point' && feature.getProperties().coor) {
              this.getPath(this.mapData.getValue().MapId).then((pathValue: any) => {
                this.getIdByCoor(pathValue, feature.getProperties().coor).then((id) => {
                  let path = pathValue.filter((p) => { return p.id == id });
                  this.deletePoint = path[0];
                  feature.set('id', id)
                  this.deletePath(id, this.mapData.getValue().MapId).then((res: any) => {
                    if (res.statusCode == 200) {
                      this.disableButtons = false
                      this.removeFeaturePoint(feature)
                      this.removeLineFeatureOfPoint(feature)
                      this.selectDeletePoint = false
                    }

                  })
                })
              })
            }
          }
          if (this.selectUpdatePositionPoint) {
            if (feature.getGeometry().getType() === 'Point') {
              this.selectUpdatePositionPoint = false
              this.dragFeature = true

              if (feature.getProperties().coor) {
                this.updatePositionFeature = feature
                if (feature.getProperties().id) {
                  this.updatePostitionPointId = feature.getProperties().id
                } else {
                  this.getPath(this.mapData.getValue().MapId).then((pathValue: any) => {
                    this.getIdByCoor(pathValue, feature.getProperties().coor).then((id) => {
                      this.updatePostitionPointId = id
                    })
                  })
                }
                this.findLineFeature(feature.getProperties().coor).then((lines) => {
                  if (lines) {
                    this.featureLineStrings = lines
                    let arr = [feature].concat(lines)
                    var dragInteraction = new Modify({
                      features: new Collection(arr),
                      style: null
                    });
                    this.dragInteraction = dragInteraction
                    this.map.getValue().addInteraction(dragInteraction);
                  }
                })
              }

            }

          }
          if (this.selectAccessFloorPoint) {
            if (feature.getGeometry().getType() === 'Point') {
              if (feature.getProperties().type === 'exitElevator' || feature.getProperties().type === 'entryElevator' || feature.getProperties().type === 'entryStairs' || feature.getProperties().type === 'exitStairs') {
                this.getPath(this.mapData.getValue().MapId).then((pathValue: any) => {
                  this.getIdByCoor(pathValue, feature.getProperties().coor).then((id) => {
                    let path = pathValue.filter((p) => { return p.id == id });
                    this.accessFloorPoint = path[0];
                    if (this.accessFloorPoint.type === 'exitElevator' || this.accessFloorPoint.type === 'exitStairs')
                      this.openAttachEntryModal(this.accessFloorPoint.type, this.accessFloorPoint.floorAccess)
                    else {
                      if (this.accessFloorPoint.floorAccess) {
                        this.accessFloors = this.accessFloorPoint.floorAccess
                      }
                      this.isPopoverOpen = true;
                    }
                  })
                })
              }
              else this.alert.simpleAlert('', '', 'Please select an entry or exit points', 'ok')

            }
          }
          if (this.selectAttachNodePoint) {
            if (feature.getGeometry().getType() === 'Point') {
              this.getPath(this.mapData.getValue().MapId).then((pathValue: any) => {
                this.getIdByCoor(pathValue, feature.getProperties().coor).then((id) => {
                  let path = pathValue.filter((p) => { return p.id == id });
                  this.attachNodeToPoint = path[0];
                  if (this.attachNodeToPoint.type === 'general') {
                    let style = new Style({
                      image: new Icon(({
                        anchor: [0.5, 1],
                        scale: 0.5,
                        src: `${protocol}//maps.google.com/mapfiles/kml/paddle/red-circle.png`
                      })),
                      zIndex: 100
                    })
                    feature.setStyle(style)
                  }
                  this.selectedAttachNodeFeature = feature
                  let nodes = pathValue.filter((p) => { return path[0].attachedNodes?.includes(+p.id) });
                  this.attachedNodes = nodes;
                  this.attachedNodes.forEach((node) => {
                    if (node.type === 'general') {
                      let coorAttachNode
                      if (node.latLng.length == 2) {
                        coorAttachNode = [+node.latLng[0], +node.latLng[1]]
                      } else {
                        coorAttachNode = [+node.latLng.split(',')[0], +node.latLng.split(',')[1]]
                      }
                      this.findFeatureByCoor(coorAttachNode).then((f) => {
                        let style = new Style({
                          image: new Icon(({
                            anchor: [0.5, 1],
                            scale: 0.5,
                            src: `${protocol}//maps.google.com/mapfiles/kml/paddle/orange-circle.png`
                          })),
                          zIndex: 100
                        })
                        f.setStyle(style)
                      })
                    }

                  })
                  this.selectAttachNodePoint = false;
                  this.selectParentPoint = true
                  this.alert.simpleAlert('', '', 'Now, select attaching node', 'ok')
                })
              })
            }
            else this.alert.simpleAlert('', '', 'Please select a node', 'ok')

          }
          if (this.selectParentPoint) {
            if (feature.getGeometry().getType() === 'Point') {
              this.getPath(this.mapData.getValue().MapId).then((pathValue: any) => {
                this.getIdByCoor(pathValue, feature.getProperties().coor).then((id) => {
                  let pathClicked = pathValue.filter((p) => { return p.id == id });
                  //check if selected node is already attached
                  if (this.attachNodeToPoint.attachedNodes?.includes(+pathClicked[0].id)) {
                    this.attachNodeToPoint.attachedNodes = this.attachNodeToPoint.attachedNodes.filter((id) => { return id !== +pathClicked[0].id })
                    this.attachedNodes = this.attachedNodes.filter((node) => { return node.id !== pathClicked[0].id })
                    let coorAttachNode
                    if (pathClicked[0].latLng.length == 2) {
                      coorAttachNode = [+pathClicked[0].latLng[0], +pathClicked[0].latLng[1]]
                    } else {
                      coorAttachNode = [+pathClicked[0].latLng.split(',')[0], +pathClicked[0].latLng.split(',')[1]]
                    }
                    if (pathClicked[0].type === 'general') {
                      this.findFeatureByCoor(coorAttachNode).then((feature) => {
                        let style = new Style({
                          image: new Icon(({
                            anchor: [0.5, 1],
                            scale: 0.5,
                            src: '../../../../assets/icon/png/grn-circle.png'
                          })),
                          zIndex: 100
                        })
                        feature.setStyle(style)
                      })
                    }

                    let coorAttachNodeToPoint
                    if (this.attachNodeToPoint.latLng.length == 2) {
                      coorAttachNodeToPoint = [+this.attachNodeToPoint.latLng[0], +this.attachNodeToPoint.latLng[1]]
                    } else {
                      coorAttachNodeToPoint = [+this.attachNodeToPoint.latLng.split(',')[0], +this.attachNodeToPoint.latLng.split(',')[1]]
                    }
                    let points = [coorAttachNode, coorAttachNodeToPoint]
                    this.removeSingleLineFeature(points)
                  } else {
                    if (!this.attachNodeToPoint.attachedNodes) this.attachNodeToPoint.attachedNodes = []
                    if (pathClicked[0].type === 'general') {
                      let coorAttachNode
                      if (pathClicked[0].latLng.length == 2) {
                        coorAttachNode = [+pathClicked[0].latLng[0], +pathClicked[0].latLng[1]]
                      } else {
                        coorAttachNode = [+pathClicked[0].latLng.split(',')[0], +pathClicked[0].latLng.split(',')[1]]
                      }
                      this.findFeatureByCoor(coorAttachNode).then((feature) => {
                        let style = new Style({
                          image: new Icon(({
                            anchor: [0.5, 1],
                            scale: 0.5,
                            src: `${protocol}//maps.google.com/mapfiles/kml/paddle/orange-circle.png`
                          })),
                          zIndex: 100
                        })
                        feature.setStyle(style)
                      })
                    }

                    this.attachNodeToPoint.attachedNodes.push(+pathClicked[0].id)
                    let points = []
                    if (pathClicked[0].latLng.length === 2) {
                      points.push([+pathClicked[0].latLng[0], +pathClicked[0].latLng[1]])
                    } else {
                      points.push([+pathClicked[0].latLng.split(',')[0], +pathClicked[0].latLng.split(',')[1]])
                    }
                    if (this.attachNodeToPoint.latLng.length === 2) {
                      points.push([+this.attachNodeToPoint.latLng[0], +this.attachNodeToPoint.latLng[1]])
                    } else {
                      points.push([+this.attachNodeToPoint.latLng.split(',')[0], +this.attachNodeToPoint.latLng.split(',')[1]])
                    }
                    this.attachedNodes.push(pathClicked[0])
                    this.addLineString(points)
                  }
                })
              })
            }

          }
          if (this.selectPoint) {
            if (feature.getGeometry().getType() === 'Point') {
              this.selectPoint = false;
              this.getPath(this.mapData.getValue().MapId).then((pathValue: any) => {
                this.getIdByCoor(pathValue, feature.getProperties().coor, feature).then((id) => {
                  let path = pathValue.filter((p) => { return p.id == id });
                  this.selectedPoint = path[0];
                  pathValue.forEach((node) => {
                    if (node.areas && node.id != this.selectedPoint.id) {
                      this.assignedAreas = this.assignedAreas.concat(node.areas)
                    }
                  })
                  let layers = this.map.getValue().getLayers().getArray()
                  layers.forEach(layer => {
                    if (layer instanceof Vector) {
                      let src;
                      if (layer.getSource() instanceof VectorSource) {
                        src = layer.getSource()
                        let pathFeature = src.getFeatures()
                        pathFeature.forEach((f) => {
                          if (f.getProperties().id === this.selectedPoint.id) {
                            let style = new Style({
                              image: new Icon(({
                                anchor: [0.5, 1],
                                scale: 0.5,
                                src: `${protocol}//maps.google.com/mapfiles/kml/paddle/red-circle.png`
                              })),
                              zIndex: 100
                            })
                            this.selectedPointFeature = f;
                            f.setStyle(style)
                          }
                        })
                        this.assignedAreas.forEach((area) => {
                          let areaFeature = src.getFeatureById(area.toString())
                          if (areaFeature) {
                            this.selectedAreaFeatures.push(areaFeature)
                            let styleAssigned = this.assignedAreaHighlightStyle(areaFeature)
                            areaFeature.setStyle(styleAssigned)
                          }
                        })
                        if (path[0].areas) {
                          // this.selectedAreas = path[0].areas;
                          this.selectedAreas = [];
                          path[0].areas.forEach(area => {
                            this.selectedAreas.push(area.toString())
                          });
                          this.selectedAreas.forEach((area) => {
                            let areaFeature = src.getFeatureById(area.toString())
                            if (areaFeature) {
                              this.selectedAreaFeatures.push(areaFeature)
                              let styleSelect = this.selectHighlightStyle(areaFeature)
                              areaFeature.setStyle(styleSelect)
                            }
                          })
                        }

                      }

                    }


                  });


                })
              })
              this.selectAreas = true;
              this.alert.simpleAlert('', '', 'Now, select associated areas', 'ok');
            }

          }
          else if (this.selectAreas) {
            if (!this.assignedAreas.includes(+feature.getProperties().id))
              this.selectFeature(feature)
          }
          if (this.selectParentNode === true) {
            if (feature.getGeometry().getType() === 'Point') {
              if (feature.getProperties().coor) {
                this.drawFeature(this.pointType)
                this.parentCoor = feature.getProperties().coor
              }
            }

          }
        }, {
          hitTolerance: 10
        });

      });
      //Add Click Listener to each Featuer

      //Add Blue Color to Layers
      for (let [index, val] of this.layers.getValue().entries()) {
        this.layers.getValue()[index].color = 5;
      }

      this.redrawOriginalLayers().then((res) => {
        this.isLoading.next(false)
      });
      //Add Blue Color to Layers


    }), (err) => {
      this.disableButtons = false
      this.isLoading.next(false);
    }
  }
  updatePathAttachedNodes() {
    this.selectParentPoint = false;
    this.disableButtons = false;
    let src
    if (this.attachNodeToPoint.type === 'entry') {
      src = '../../../../assets/icon/png/entry.png';
    }
    else if (this.attachNodeToPoint.type === 'general') {
      src = '../../../../assets/icon/png/grn-circle.png'
    }
    else if (this.attachNodeToPoint.type === 'exitElevator' || this.attachNodeToPoint.type === 'entryElevator') {
      src = '../../../../assets/icon/png/elevator.png'
    }
    else if (this.attachNodeToPoint.type === 'exitStairs' || this.attachNodeToPoint.type === 'entryStairs') {
      src = '../../../../assets/icon/png/stairs.png'
    }
    let image;
    if (this.attachNodeToPoint.type === 'general') {
      image = new Icon(({
        anchor: [0.5, 1],
        scale: 0.5,
        src: src
      }))
    } else if (this.attachNodeToPoint.type === 'entry') {
      image = new Icon(({
        scale: 0.08,
        src: src
      }))
    }
    else {
      image = new Icon(({
        anchor: [0.5, 1],
        scale: 0.15,
        src: src
      }))
    }
    let style = new Style({
      image: image,
      zIndex: 100
    })
    this.selectedAttachNodeFeature.setStyle(style)
    this.attachedNodes.forEach((node) => {
      let src
      if (node.type === 'entry') {
        src = '../../../../assets/icon/png/entry.png';
      }
      else if (node.type === 'general') {
        src = '../../../../assets/icon/png/grn-circle.png'
      }
      else if (node.type === 'exitElevator' || node.type === 'entryElevator') {
        src = '../../../../assets/icon/png/elevator.png'
      }
      else if (node.type === 'exitStairs' || node.type === 'entryStairs') {
        src = '../../../../assets/icon/png/stairs.png'
      }

      let image;
      if (node.type === 'general') {
        image = new Icon(({
          anchor: [0.5, 1],
          scale: 0.5,
          src: src
        }))
      } else if (node.type === 'entry') {
        image = new Icon(({
          scale: 0.04,
          src: src
        }))
      }
      else {
        image = new Icon(({
          anchor: [0.5, 1],
          scale: 0.15,
          src: src
        }))
      }

      let style = new Style({
        image: image,
        zIndex: 100
      })
      let coorAttachNode
      if (node.latLng.length == 2) {
        coorAttachNode = [+node.latLng[0], +node.latLng[1]]
      } else {
        coorAttachNode = [+node.latLng.split(',')[0], +node.latLng.split(',')[1]]
      }
      this.findFeatureByCoor(coorAttachNode).then((f) => {
        f.setStyle(style)
      })
    })
    this.updateAttachedNodes(this.attachNodeToPoint.id, this.mapData.getValue().MapId, this.attachNodeToPoint.attachedNodes)

  }
  updatePathAreas(cancel?: boolean) {
    this.selectAreas = false;
    this.disableButtons = false;
    let areaIds = [];
    let src
    if (this.selectedPoint.type === 'entry') {
      src = '../../../../assets/icon/png/entry.png';
    }
    else if (this.selectedPoint.type === 'general') {
      src = '../../../../assets/icon/png/grn-circle.png'
    }
    else if (this.selectedPoint.type === 'exitElevator' || this.selectedPoint.type === 'entryElevator') {
      src = '../../../../assets/icon/png/elevator.png'
    }
    else if (this.selectedPoint.type === 'exitStairs' || this.selectedPoint.type === 'entryStairs') {
      src = '../../../../assets/icon/png/stairs.png'
    }
    let image;
    if (this.selectedPoint.type === 'general') {
      image = new Icon(({
        anchor: [0.5, 1],
        scale: 0.5,
        src: src
      }))
    } else if (this.selectedPoint.type === 'entry') {
      image = new Icon(({
        scale: 0.08,
        src: src
      }))
    }
    else {
      image = new Icon(({
        anchor: [0.5, 1],
        scale: 0.15,
        src: src
      }))
    }
    let pointStyle = new Style({
      image: image,
      zIndex: 100
    })

    this.selectedPointFeature.setStyle(pointStyle)
    this.selectedAreaFeatures.forEach((feature) => {
      areaIds.push(feature.getProperties().id);
      let style = new Style({
        text: new Text({
          font: '12px Calibri,sans-serif',
          fill: new Fill({ color: '#000' }),
          stroke: new Stroke({
            color: '#fff', width: 2
          })
        })
      });
      style.setFill(new Fill({
        color: 'rgb(114,188,212, 0.7)'
      }));
      style.setStroke(new Stroke({
        color: '#72bcd4',
        width: 2
      }));
      style.setImage(new Circle({
        radius: 7,
        fill: new Fill({
          color: 'rgb(114,188,212, 0.7)'
        })
      }));
      var styleClick = () => {
        return [
          style
        ];
      };
      style.getText().setText(feature.get('name'));
      feature.setStyle(styleClick);
      // if(this.selectedPoint){
      //   feature.set('id',this.selectedPoint.id)
      // }
    })
    let areas = this.selectedAreas
    if (areas && !cancel) {
      this.updateAreaAccess(this.selectedPoint.id, this.mapData.getValue().MapId, areas)
    } else {
      this.selectedAreaFeatures = [];
      this.selectedPoint = null;
      this.selectedPointFeature = null;
    }
  }
  selectFeature(feature) {
    var styleClickSelect = this.selectHighlightStyle(feature)
    var styleClickUnselect = this.unselectHighlightStyle(feature)
    this.layers.getValue().forEach((layer) => {
      if (feature.getProperties().id == layer.data.AreaId) {
        if (!this.selectedAreas.includes(layer.data.AreaId)) {
          this.selectedAreaFeatures.push(feature)
          feature.setStyle(styleClickSelect);
          this.selectedAreas.push(layer.data.AreaId)
        } else {
          feature.setStyle(styleClickUnselect);
          let index = this.selectedAreas.findIndex((a) => { return a == layer.data.AreaId })
          this.selectedAreas.splice(index, 1)
          let i = this.selectedAreaFeatures.findIndex((f) => { return f.getProperties().id == layer.data.AreaId })
          this.selectedAreaFeatures.splice(i, 1)

        }
      }
    })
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
      this.isLoading.next(false)
    })
  }

  async getWayFinders() {
    this.isLoading.next(true);
    let url = `way-finder/way-finders`
    this.api.get(url).pipe(take(1)).subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      let wayFinders: UserData[] = []
      res.items.forEach((item, index) => {
        let wayFinder: UserData = {
          '#': index.toString(),
          'map': item.MapId,
          //'logo-image': item.logoImage,
          'logo-image': '',
          'bg-color': item.bgColor,
          'btn-color': item.buttonColor,
          'font-color': item.fontColor,
          'search-field': item.showSearch == 1 ? 'Yes' : 'No',
          'reservable': item.showResRooms == 1 ? 'Yes' : 'No',
          'capacity': item.showCapacity == 1 ? 'Yes' : 'No',
          'amenities': item.showAmenities == 1 ? 'Yes' : 'No',
          'area-types': item.showAreaTypes == 1 ? 'Yes' : 'No',
          'actions': ''
        }
        wayFinders.push(wayFinder);
      })
      this.wayFinders.next(wayFinders);
      this.isLoading.next(false);

    }),
      (err) => {
        this.disableButtons = false
        this.isLoading.next(false)
      }

  }

  async getMapList() {
    this.isLoading.next(true);
    let url = `way-finder/map-lists`
    this.api.get(url).pipe(take(1)).subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      this.mapList.next(res.items)
      this.isLoading.next(false);
    }), (err) => {
      this.isLoading.next(false)
    }

  }

  getAssets() {
    this.isLoading.next(true);
    const url: string = 'assets/get-assets?include_all_locations=1';
    this.api.get(url).pipe(take(1)).subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      if (this.buildingFloor) {
        this.location = this.buildingFloor.location.locationId;
        this.building = this.buildingFloor.building.buildingId;
        this.floor = this.buildingFloor.floor.floorId;
      }
      let assets = { locations: [], buildings: [], floors: [] };
      this.allAssets = res;
      this.allowedFloors = res.allowedFloors;
      assets.locations = res.data.map((obj) => { return { locationId: obj.locationId, locationName: obj.locationName } });


      assets.buildings = res.data.map((obj) => { return { locationId: obj.locationId, buildingId: obj.buildingId, buildingName: obj.buildingName } })

      assets.floors = res.data.map((obj) => { return { buildingId: obj.buildingId, floorId: obj.floorId, floorName: obj.floorName } })

      assets.locations = assets.locations.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.locations.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      });

      assets.buildings = assets.buildings.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.buildings.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      });

      assets.floors = assets.floors.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.floors.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      });

      this.allBuildings = assets.buildings;
      this.allFloors = assets.floors;
      this.allLocations = assets.locations;
      this.assets = this.filterByAllowedFloors(assets);
      // if (this.assets.buildings.length < 1)
      //   this.alert.simpleAlert("", "", "FIND-SPACE.not-allowed-to-book-buildings", "GENERAL.ok");
      // else {
      //   await this.setDefaultBuildingAndFloor();
      // }

      if (this.location) {
        assets.buildings = assets.buildings.filter((building) => { return (building.locationId === this.location) });
      }

      if (this.building) {
        assets.floors = assets.floors.filter((floor) => { return (floor.buildingId === this.building) });
      }

      this.assets = assets;

      this.isLoading.next(false)
    }),
      (err) => {
        this.isLoading.next(false)
        this.disableButtons = false
      }
  }

  onLocationChanged() {
    this.assets.buildings = this.allBuildings.filter((val) => val.locationId === this.location);
    this.building = null;
    this.floor = null;
  }
  onBuildingsChanged() {
    this.assets.floors = this.allFloors.filter((floor) => { return (floor.buildingId === this.building) });
    this.floor = null;
  }

  onFloorChanged() {
    //reset all variables
    this.resetVariables();

    if (this.floor && this.map.getValue())
      this.updateMap(this.floor)
    else if (this.floor)
      this.getMapData(this.floor, 'configure-wayfinder-map');
    this.floorList = this.assets.floors.filter((f) => { return f.floorId !== this.floor })
  }

  updateMap(floorId) {
    const mapLayers = [...this.map?.getValue()?.getLayers().getArray()];
    mapLayers?.forEach(layer => {
      this.map?.getValue().removeLayer(layer);
    });
    this.map?.getValue().setTarget(null);
    this.map?.next(null);
    this.getMapData(floorId, 'configure-wayfinder-map');
  }

  filterByAllowedFloors(assets) {

    if (this.allowedFloors && this.allowedFloors.length > 0) {

      assets.locations = this.allAssets.data.reduce((results, obj) => {
        if (this.allowedFloors.includes(obj.floorId.toString())) results.push({ locationId: obj.locationId, locationName: obj.locationName }) // modify is a fictitious function that would apply some change to the items in the array
        return results
      }, []);
      assets.locations = assets.locations.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.locations.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      })
      assets.buildings = this.allAssets.data.reduce((results, obj) => {
        if (this.allowedFloors.includes(obj.floorId.toString())) results.push({ locationId: obj.locationId, buildingId: obj.buildingId, buildingName: obj.buildingName }) // modify is a fictitious function that would apply some change to the items in the array
        return results
      }, []);
      assets.buildings = assets.buildings.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.buildings.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      })
      assets.floors = this.allAssets.data.reduce((results, obj) => {
        if (this.allowedFloors.includes(obj.floorId.toString())) results.push({ buildingId: obj.buildingId, floorId: obj.floorId, floorName: obj.floorName }) // modify is a fictitious function that would apply some change to the items in the array
        return results
      }, [])
      assets.floors = assets.floors.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.floors.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      })

      this.allLocations = assets.locations;
      this.allBuildings = assets.buildings;
      this.allFloors = assets.floors;

      if (this.allLocations.findIndex((l) => { return +l.locationId == this.location }) != -1) {
        assets.buildings = assets.buildings.filter((building) => { return (building.locationId === this.location) });
      } else {
        this.location = null
      }

      if (this.allBuildings.findIndex((l) => { return +l.buildingId == this.building }) != -1) {
        assets.floors = assets.floors.filter((floor) => { return (floor.buildingId === this.building) });
      } else {
        this.building = null
      }

    }
    else {
      assets.locations = this.allLocations;
      assets.buildings = this.allBuildings;
      assets.floors = this.allFloors;
    }
    return assets;
  }

  async openAttachEntryModal(type, accessFloors?) {
    const modal = await this.modalController.create({
      component: AttachEntryElevatorComponent,
      backdropDismiss: false,
      cssClass: 'attach-entry-modal',
      componentProps: {
        floorList: this.floorList,
        accessFloors: accessFloors,
        type: type,
        bll: this
      }
    });
    modal.onDidDismiss().then((data: any) => {
      if (data.data) {
        let accessPointString = '{'
        data.data.forEach((d, index) => {
          accessPointString = accessPointString.concat('"' + Object.entries(d)[0][0].toString() + '"')
          accessPointString = accessPointString.concat(':')
          accessPointString = accessPointString.concat(Object.entries(d)[0][1].toString())
          if (index != data.data.length - 1)
            accessPointString = accessPointString.concat(',')
        })
        accessPointString = accessPointString.concat('}')
        if (this.selectAccessFloorPoint) {
          this.selectAccessFloorPoint = false;
          this.disableButtons = false
          this.updateFloorAccess(this.accessFloorPoint.id, this.mapData.getValue().MapId, accessPointString)
        } else {
          if (this.parentCoor && this.selectedCoor) {
            let points = [this.parentCoor, this.selectedCoor]
            this.getPath(this.mapData.getValue().MapId).then((path) => {
              let LatLng = this.selectedCoor[0] + ',' + this.selectedCoor[1];
              this.getIdByCoor(path, points[0]).then((id) => {
                this.createPath(this.mapData.getValue().MapId, this.selectedType, LatLng, [id], null, accessPointString)
              })

            })

          }
        }
      } else {
        this.selectAccessFloorPoint = false;
        this.disableButtons = false
      }
    })
    return await modal.present();
  }

  removePreviousPath() {
    let layers = this.map.getValue().getLayers().getArray()
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        let src;
        if (layer.getSource() instanceof VectorSource) {
          src = layer.getSource()
          let allFeatures = src.getFeatures()
          allFeatures.forEach((f) => {
            if ((f.getProperties().coor) || f.getProperties().points)
              src.removeFeature(f)
          })
        }
      }
    });
  }

  refreshRoute() {
    this.removePreviousPath();
    this.getPath(this.mapData.getValue().MapId).then((path) => {
      this.drawPath(path);
    })
    if (this.source) {
      this.source.map.removeInteraction(this.source.draw);
    }
  }

  cancelAction() {
    this.resetVariables(true)
  }

  resetVariables(isCancel?: boolean): void {
    if (this.selectAreas) {
      this.selectedAreas = [];
      this.updatePathAreas(isCancel)
    }
    this.parentCoor = null;
    this.selectedCoor = null;
    this.accessFloors = [];
    this.disableButtons = false
    this.selectParentNode = false;
    this.isPopoverOpen = false;
    this.isDraw = null;
    this.pointType = null;
    this.selectPoint = null;
    this.assignedAreas = []
    this.selectedAttachNodeFeature = null;
    this.lastClickedPoint = null;
    this.selectAccessFloorPoint = false;
    this.accessFloorPoint = null;
    this.selectAttachNodePoint = false;
    if (this.selectParentPoint) {
      this.refreshRoute()
      this.selectParentPoint = false;
    }
    this.attachNodeToPoint = null;
    this.attachedNodes = null;
    // update position variables
    this.selectUpdatePositionPoint = false;
    this.updatePostitionPointId = null;
    this.updatePositionFeature = null;
    this.dragFeature = false
    if (this.dragInteraction) {
      this.map.getValue().removeInteraction(this.dragInteraction)
    }
    this.updatedLatLong = null;
    this.featureLineStrings = null;
    // update position variables

    //delete variables
    this.selectDeletePoint = false;
    this.deletePoint = null;
    //delete variables
    if (this.source) {
      this.source.map.removeInteraction(this.source.draw);
      this.source = null
    }
  }

  async popUpNodeInfo(event: Event, entryId?, type?) {
    const popover = await this.popoverController.create({
      component: NodeInfoComponent,
      backdropDismiss: true,
      event: event,
      cssClass: 'entry-id-popup',
      translucent: true,
      side: 'right',
      alignment: 'center',
      reference: 'event',
      componentProps: {
        entryId: entryId,
        type: type
      },
    });
    if (entryId || type) {
      return await popover.present();
    }
  }
  //#endregion Actions/Mutations

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get wayFinders$(): Observable<UserData[]> {
    return this.wayFinders.asObservable();
  }

  public get mapList$(): Observable<mapList[]> {
    return this.mapList.asObservable();
  }
  //#endregion Observable Getters

}
