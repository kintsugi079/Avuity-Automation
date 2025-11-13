import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import Vector from 'ol/layer/Vector';
import { GREEN_COLOR_FEATURE, RED_COLOR_FEATURE } from '../../../utils/map';
import { FloorMapComponent } from '../../components/floor-map/floor-map.component';
import { BaseReport } from '../base.report';
import { AreaUtilizationMapBll } from './area-utilization-map.bll';

@Component({
  standalone: true,
  selector: 'app-area-utilization-map',
  templateUrl: './area-utilization-map.page.html',
  styleUrls: ['./area-utilization-map.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FloorMapComponent
  ],
  providers: [AreaUtilizationMapBll]
})
export class AreaUtilizationMapPage extends BaseReport implements OnInit {

  isLoading: boolean = true;

  selectedFloor: number;

  areas: string[] = [];

  params: any = { markerImageUrl: '', style: { width: '100%', height: '100vh' }, showControls: false };

  mapData: any;

  constructor(public bll: AreaUtilizationMapBll) {
    super();
  }

  async ngOnInit(): Promise<void> {
    this.addSubscription(this.bll.route.queryParams.subscribe((params) => {
      this.selectedFloor = params.floorId;
      this.areas = params.areas ? params.areas.split(',') : [];
      this.bll.getAllMapData(this.selectedFloor).then((mapData) => {
        this.isLoading = false;
        this.mapData = mapData;
      }).catch(error => {
        console.error('Error fetching map data:', error);
        this.isLoading = false;
        this.bll.toast.presentToast(error);
      });

    }));
  }

  onInitFloorMap($params: any) {
    let map = $params.map;

    const vectorLayer = map.getLayers().getArray().find(l => l instanceof Vector);
    vectorLayer.getSource().forEachFeature(feature => {
      let layer = feature.get('layer') || {};
      if (this.areas.find(a => a == layer['AreaId'])) {
        feature.setStyle(RED_COLOR_FEATURE);
      } else {
        feature.setStyle(GREEN_COLOR_FEATURE);
      }
    });
  }

}
