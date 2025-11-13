import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import Feature from 'ol/Feature';
import { Point } from 'ol/geom';
import Vector from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Fill, Icon, Stroke, Style, Text } from 'ol/style';
import { take } from 'rxjs';
import { AlertService } from './../../../../services/alerts/alerts.service';
import { ApiService } from './../../../../services/api/api.service';
import { MapService } from './../../../../services/map/map.service';
import { WayFinderBll } from './../wayfinder.bll';
import { mapData } from './../wayfinder.model';

@Component({
  standalone: true,
  selector: 'app-attach-entry-elevator',
  templateUrl: './attach-entry-elevator.component.html',
  // styleUrls: ['./attach-entry-elevator.component.scss'],
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class AttachEntryElevatorComponent implements OnInit {

  @Input() floorList;
  @Input() accessFloors;
  @Input() type;
  @Input() bll: WayFinderBll;

  entryId;
  isLoading: boolean = false;
  floorId;
  map;
  mapData;
  layers;
  selectedFloors = [];
  pathPoints;

  constructor(
    private api: ApiService,
    private alert: AlertService,
    private mapService: MapService,
    private modalController: ModalController
  ) { }

  ngOnInit(): void {
    if (this.accessFloors && !this.accessFloors.length) {
      Object.entries(this.accessFloors).forEach((floor) => {
        let floorObj = {
          [floor[0]]: floor[1].toString()
        }
        this.selectedFloors.push(floorObj)
        let index = this.floorList.findIndex((f: any) => { return +f.floorId === +floor[0] })
        if (index != -1)
          this.floorList[index].accessFloor = true;
      })
    } else {
      this.accessFloors = [];
    }
  }

  async getMapData(floorId: string) {
    this.isLoading = true;
    this.floorId = floorId;
    const url = `map/map-data?floorId=${floorId}`;
    this.api.get(url).pipe(take(1)).subscribe((data: mapData) => {
      this.mapData = data.map;
      let l = data.layers.map((raw) => {
        return { data: raw, isSensor: 0, color: null, waiting: null, occupancy: null };
      });

      this.layers = l;

      this.map = this.mapService.generateMap(data.map, 'entry-map-container');

      this.map.getLayers().extend([this.mapService.createFeatures(this.layers)]);

      //Add Click Listener to each Feature
      this.map.on("singleclick", (e) => {
        this.map.forEachFeatureAtPixel(e.pixel, async (feature, _layer) => {
          if (feature.getGeometry().getType() === 'Point') {
            this.entryId = feature.getProperties().id
            let floorObj = {
              [this.floorId.toString()]: this.entryId
            }
            let index = this.selectedFloors.findIndex((f) => { return +f[this.floorId.toString()] === +this.entryId })
            if (index != -1) {
              let src = this.type === 'exitElevator' ? './../../../../../assets/icon/png/elevator.png' : './../../../../../assets/icon/png/stairs.png'
              let style = new Style({
                image: new Icon(({
                  anchor: [0.5, 1],
                  scale: 0.15,
                  src: src,
                })),
                text: new Text({
                  font: '12px Calibri,sans-serif',
                  fill: new Fill({ color: '#000' }),
                  stroke: new Stroke({
                    color: '#fff', width: 2
                  })
                }),
                zIndex: 100
              })
              let type = this.type === 'entryElevator' || this.type === 'entryStairs' ? 'Entry' : this.type === 'exitElevator' || this.type === 'exitStairs' ? 'Exit' : '';
              style.getText().setText(type);
              let textStyle = style.getText();
              textStyle.setOffsetY(11);
              feature.setStyle(style)
              this.selectedFloors.splice(index, 1)
            } else if (index == -1) {
              let isExistIndex = this.selectedFloors.findIndex((f) => { return +f[this.floorId.toString()] })
              let entry = this.selectedFloors[isExistIndex]
              if (entry)
                this.findFeatureById(entry[this.floorId.toString()]).then((entryFeature: any) => {
                  let src = this.type === 'exitElevator' ? './../../../../../assets/icon/png/elevator.png' : './../../../../../assets/icon/png/stairs.png'
                  let style = new Style({
                    image: new Icon(({
                      anchor: [0.5, 1],
                      scale: 0.15,
                      src: src

                    })),
                    text: new Text({
                      font: '12px Calibri,sans-serif',
                      fill: new Fill({ color: '#000' }),
                      stroke: new Stroke({
                        color: '#fff', width: 2
                      })
                    }),
                    zIndex: 100
                  })
                  let type = this.type === 'entryElevator' || this.type === 'entryStairs' ? 'Entry' : this.type === 'exitElevator' || this.type === 'exitStairs' ? 'Exit' : '';
                  style.getText().setText(type);
                  let textStyle = style.getText();
                  textStyle.setOffsetY(11);
                  entryFeature.setStyle(style)
                })
              if (isExistIndex != -1) {
                this.selectedFloors.splice(isExistIndex, 1)
              }


              let src = this.type === 'exitElevator' ? './../../../../../assets/icon/png/selected-elevator.png' : './../../../../../assets/icon/png/selected-stairs.png'
              let style = new Style({
                image: new Icon(({
                  anchor: [0.5, 1],
                  scale: this.type === 'exitElevator' ? 0.05 : 0.4,
                  src: src
                })),
                text: new Text({
                  font: '12px Calibri,sans-serif',
                  fill: new Fill({ color: '#000' }),
                  stroke: new Stroke({
                    color: '#fff', width: 2
                  })
                }),
                zIndex: 100
              })
              let type = this.type === 'entryElevator' || this.type === 'entryStairs' ? 'Entry' : this.type === 'exitElevator' || this.type === 'exitStairs' ? 'Exit' : '';
              style.getText().setText(type);
              let textStyle = style.getText();
              textStyle.setOffsetY(11);
              feature.setStyle(style)
              this.selectedFloors.push(floorObj)

            }

            // show current floor selected
            let i = this.floorList.findIndex((floor) => { return floor.floorId == this.floorId })
            if (this.selectedFloors.find((f) => { return f[this.floorId.toString()] })) {
              this.floorList[i].accessFloor = true;
            } else {
              this.floorList[i].accessFloor = false;
            }
            // show current floor selected
          }

        });
      });
      //Add Click Listener to each Feature


      for (let [index, val] of this.layers.entries()) {
        this.layers[index].color = 5;
      }
      this.redrawOriginalLayers().then(() => {
        this.isLoading = false;
        this.bll.getPath(this.mapData.MapId).then((pathPoints) => {
          this.pathPoints = pathPoints
          this.drawPath(pathPoints)
        })
      })

    });

  }

  updateMap(floorId) {
    this.floorList.forEach((floor) => {
      if (floor.floorId === floorId) {
        floor.selected = true;
      } else {
        floor.selected = false;
      }
    })

    if (this.map) {
      const mapLayers = [...this.map.getLayers().getArray()];
      mapLayers.forEach(layer => {
        this.map.removeLayer(layer);
      });

      this.map.setTarget(null);
      this.map = null;
      this.getMapData(floorId)
    }
    else {
      this.getMapData(floorId)
    }
  }
  async redrawOriginalLayers() {
    return new Promise(async (resolve, reject) => {
      const mapLayers = [...this.map.getLayers().getArray()];

      mapLayers.forEach(layer => {
        if (layer instanceof Vector) {
          this.map.removeLayer(layer);
        }
      })
      this.map.getLayers().extend([this.mapService.createFeatures(this.layers)]);
      resolve(true);
    }).catch((e) => {
      this.isLoading = false
    })
  }

  drawPath(pathPoints) {
    let features = []
    pathPoints.forEach(point => {
      if (this.type === 'exitElevator') {
        if (point.type === 'entryElevator') {
          features.push(this.createFeature({ latLng: point.latLng, type: point.type, id: point.id, accessFloors: point.floorAccess, areas: point.areas }))
        }
      } else {
        if (point.type === 'entryStairs') {
          features.push(this.createFeature({ latLng: point.latLng, type: point.type, id: point.id, accessFloors: point.floorAccess, areas: point.areas }))
        }
      }
    });
    if (features.length > 0)
      this.addLayer(features)
    else
      this.alert.simpleAlert("", "", 'There are no entry nodes to attach on this floor', 'ok')

  }


  createFeature(data) {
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
    if (this.selectedFloors.find((f) => { return f[this.floorId.toString()] })) {
      this.floorList.forEach((floor) => {
        if (floor.floorId == this.floorId)
          floor.accessFloor = true;
      })
    }
    let src
    let scale = 0.15;
    if (data.type === 'entryElevator') {
      src = './../../../../../assets/icon/png/elevator.png'
    }
    else if (data.type === 'entryStairs') {
      src = './../../../../../assets/icon/png/stairs.png'
    }

    let preSelected
    if (this.selectedFloors.length > 0) {
      preSelected = this.selectedFloors.find((f) => { return f[this.floorId.toString()] })
      if (preSelected && +preSelected[this.floorId.toString()] === +data.id) {
        if (data.type === 'entryElevator') {
          src = './../../../../../assets/icon/png/selected-elevator.png'
          scale = 0.05
        } else {
          src = './../../../../../assets/icon/png/selected-stairs.png'
          scale = 0.4
        }
      }
    }

    let style = new Style({
      stroke: new Stroke({
        color: 'rgba(255, 255, 255, 0.7)',
        width: 5,
      }),
      image: new Icon(({
        anchor: [0.5, 1],
        scale: scale,
        src: src
      })),
      text: new Text({
        font: '12px Calibri,sans-serif',
        fill: new Fill({ color: '#000' }),
        stroke: new Stroke({
          color: '#fff', width: 2
        })
      }),
      zIndex: 100
    })
    let type = data.type === 'entryElevator' || data.type === 'entryStairs' ? 'Entry' : data.type === 'exitElevator' || data.type === 'exitStairs' ? 'Exit' : '';
    style.getText().setText(type);
    let textStyle = style.getText();
    textStyle.setOffsetY(11);
    pointFeature.setStyle(style)
    return pointFeature
  }

  findFeatureById(id) {
    return new Promise((resolve, _reject) => {
      const layers = this.map.getLayers().getArray();
      layers.forEach(layer => {
        if (layer instanceof Vector) {
          if (layer.getSource() instanceof VectorSource) {
            const src = layer.getSource();
            let allFeatures = src.getFeatures()
            allFeatures.forEach((f) => {
              if (f.getProperties().id === id) {
                resolve(f);
              }
            });
          }
        }
      })
      resolve(null);
    })
  }

  addLayer(features: any[]): void {
    const s = new VectorSource({
      features: features,
      useSpatialIndex: false
    });
    const vectorLayer = new Vector({ source: s });
    this.map.addLayer(vectorLayer);
  }

  closeModal(data: any): void {
    this.floorList.forEach((floor: any) => {
      floor.selected = false;
      floor.accessFloor = false;
    });
    if (data) {
      this.modalController.dismiss(this.selectedFloors);
    } else {
      this.modalController.dismiss();
    }
  }

}
