import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GoogleMapsModule } from '@angular/google-maps';
import { IonicModule } from '@ionic/angular';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { BaseReport } from '../base.report';
import { SensorDashboardBll } from './sensor-dashboard.bll';

@Component({
  standalone: true,
  selector: 'app-sensor-dashboard',
  templateUrl: './sensor-dashboard.page.html',
  styleUrls: ['./sensor-dashboard.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    GoogleMapsModule
  ],
  providers: [ChartService, SensorDashboardBll]
})
export class SensorDashboardPage extends BaseReport implements OnInit {

  isMobileDevice: boolean;
  isLoading$: Observable<boolean>;
  isTempLoading$: Observable<boolean>;
  isSoundLoading$: Observable<boolean>;
  isUtilLoading$: Observable<boolean>;
  tempInF: boolean = true;

  isLoadingUtilizationChart: boolean = true;
  isLoadingOccupancyTimeChart: boolean = true;
  isLoadingAverageOccupancyChart: boolean = true;
  isLoadingTemperatureChart: boolean = true;
  isLoadingSoundChart: boolean = true;
  isLoadingAvgUtilizationChart: boolean = true;

  tooltip_Building = 0;
  tooltip_Utilization = 0;
  tooltip_Occupancy = 0;
  tooltip_People = 0;
  tooltip_Temperature = 0;
  tooltip_Sound = 0;
  tooltip_Util = 0;
  filter = '';
  start;
  end;
  sensorForm: FormGroup;
  temperatureChart = null;
  soundChart = null;
  avgUtilizationChart = null
  locationSelected = '0'
  buildingSelected = '0'
  areaCategorySelected = '0'
  areaTypesSelected = '0'
  mapOptions: google.maps.MapOptions;
  googleMapId: string = environment.googleMapsMapId;

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: SensorDashboardBll,
    private formBuilder: FormBuilder
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();
    this.sensorForm = this.formBuilder.group({
      locationId: [{ value: '0' }],
      buildingId: [{ value: '0' }],
    });
  }

  async ngOnInit(): Promise<void> {
    const hasMapId = !!this.googleMapId;
    const styles: google.maps.MapTypeStyle[] = [
      {
        featureType: "poi",
        elementType: "labels",
        stylers: [{ visibility: "off" }]
      },
      {
        featureType: "transit",
        elementType: "labels.icon",
        stylers: [{ visibility: "off" }],
      },
      {
        featureType: "landscape",
        elementType: "labels",
        stylers: [{ visibility: "off" }]
      }
    ];
    this.mapOptions = hasMapId ? {} : { styles };
    if (new Date().getDate() < 8) {
      this.filter = 'last-7-days'
      this.start = this.moment().subtract(7, 'days').toDate();
      this.end = this.moment().startOf('day').toDate();
    } else {
      this.filter = 'this-month'
      this.start = this.moment().startOf('month').toDate();
      this.end = this.moment().startOf('day').toDate();
    }
    this.isLoading$ = this.bll.isLoading$;
    this.isTempLoading$ = this.bll.isTempLoading$;
    this.isSoundLoading$ = this.bll.isSoundLoading$;
    this.isUtilLoading$ = this.bll.isUtilLoading$;
    this.sensorForm.controls['locationId'].setValue('0');
    this.sensorForm.controls['buildingId'].setValue('0');
    this.bll.setForm(this.sensorForm);
    await this.bll.getLocations(this.start, this.end);
    this.bll.areaCategory = 0;
    await this.bll.storage.getUser().then((res: any) => {
      if (res) {
        this.tempInF = res.unitOfTempInF == 1;
        this.bll.setUnitOfTemp(this.tempInF);
      }
    });
    this.subscribeData();
  }

  onDateFilterChange(filter) {
    this.bll.onDateFilterChange(filter);
  }

  private subscribeData(): void {
    this.createUtilizationChart();
    this.createOccupancyTimeChart();
    this.createAverageOccupancyChart();
    this.createTemperatureChart();
    this.createSoundChart();
    this.createAvgUtilizationChart();
  }

  private createUtilizationChart(): void {
    this.isLoadingUtilizationChart = true;
    this.addSubscription(this.bll.utilization$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('UtilizationChart', res);
      this.isLoadingUtilizationChart = false;
    }));
  }

  private createOccupancyTimeChart(): void {
    this.isLoadingOccupancyTimeChart = true;
    this.addSubscription(this.bll.occupancyTime$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('OccupancyTimeChart', res);
      this.isLoadingOccupancyTimeChart = false;
    }));
  }

  private createAverageOccupancyChart(): void {
    this.isLoadingAverageOccupancyChart = true;
    this.addSubscription(this.bll.avgOccupancy$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('AverageOccupancyChart', res);
      this.isLoadingAverageOccupancyChart = false;
    }));
  }

  private createTemperatureChart(): void {
    this.isLoadingTemperatureChart = true;
    this.addSubscription(this.bll.temperature$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('TemperatureChart', res);
      this.isLoadingTemperatureChart = false;
    }));
  }

  private createSoundChart(): void {
    this.isLoadingSoundChart = true;
    this.addSubscription(this.bll.sound$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('SoundChart', res);
      this.isLoadingSoundChart = false;
    }));
  }

  private createAvgUtilizationChart(): void {
    this.isLoadingAvgUtilizationChart = true;
    this.addSubscription(this.bll.util$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('AvgUtilizationChart', res);
      this.isLoadingAvgUtilizationChart = false;
    }));
  }

  async onLocationChanged() {
    this.locationSelected = this.sensorForm.get('locationId').value;
    this.bll.onLocationChanged(this.locationSelected);
    this.buildingSelected = '0';
  }

  async onBuildingChanged() {
    this.buildingSelected = this.sensorForm.get('buildingId').value;
    this.bll.onBuildingChanged(this.buildingSelected);
  }

  async onAreaCategoryChanged() {
    this.bll.onAreaCategoryChanged(this.areaCategorySelected);
    this.areaTypesSelected = '0';
  }

  onAreaTypeChanged() {
    this.bll.onAreaTypeChanged(this.areaTypesSelected);
  }

  async onBuildingClose() {
    await this.bll.onCloseBuildingInfo(this.start, this.end);
  }

  mouseleave(index) {
    switch (index) {
      case 0: this.tooltip_Building = 0; break;
      case 1: this.tooltip_Utilization = 0; break;
      case 2: this.tooltip_Occupancy = 0; break;
      case 3: this.tooltip_People = 0; break;
      case 4: this.tooltip_Temperature = 0; break;
      case 5: this.tooltip_Sound = 0; break;
      case 6: this.tooltip_Util = 0; break;
    }
  }

  mouseover(index) {
    switch (index) {
      case 0: this.tooltip_Building = 1; break;
      case 1: this.tooltip_Utilization = 1; break;
      case 2: this.tooltip_Occupancy = 1; break;
      case 3: this.tooltip_People = 1; break;
      case 4: this.tooltip_Temperature = 1; break;
      case 5: this.tooltip_Sound = 1; break;
      case 6: this.tooltip_Util = 1; break;
    }
  }
}
