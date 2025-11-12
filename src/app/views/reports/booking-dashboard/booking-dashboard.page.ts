import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GoogleMapsModule } from '@angular/google-maps';
import { IonicModule } from '@ionic/angular';
import { Observable } from 'rxjs';
import { environment as env } from '../../../../environments/environment';
import { ChartEvent } from '../../../commons/events/chart.event';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { baseUrl } from '../../../utils/utils';
import { BaseReport } from '../base.report';
import { BookingDashboardBll } from './booking-dashboard.bll';

@Component({
  standalone: true,
  selector: 'app-booking-dashboard',
  templateUrl: './booking-dashboard.page.html',
  styleUrls: ['./booking-dashboard.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    GoogleMapsModule
  ],
  providers: [ChartService, BookingDashboardBll]
})
export class BookingDashboardPage extends BaseReport implements OnInit {

  isMobileDevice: boolean;
  isLoading$: Observable<boolean>;
  filter = '';
  start;
  end;
  utilizationWSChart = null;
  utilizationTimeChart = null;
  occupancyTimeChart = null;
  mostBookedChart = null;
  leastBookedChart = null;
  busiestDayChart = null;
  daysBookedChart = null;
  amenitiesChart = null;
  bookingDashboardForm: FormGroup;
  locationSelected = '0'
  buildingSelected = '0'
  tooltip_Booking = 0;
  tooltip_Workstation = 0;
  tooltip_Time = 0;
  tooltip_MostBooked = 0;
  tooltip_LeastBooked = 0;
  tooltip_Busiest = 0;
  tooltip_Advance = 0;
  tooltip_Amenities = 0;
  styles: google.maps.MapTypeStyle[];
  mapOptions: google.maps.MapOptions;
  googleMapId: string = env.googleMapsMapId;

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: BookingDashboardBll,
    private formBuilder: FormBuilder
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();
    this.bookingDashboardForm = this.formBuilder.group({
      locationId: [{ value: '0' }],
      buildingId: [{ value: '0' }]
    });
  }

  ngOnInit(): void {
    this.styles = [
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
    const hasMapId = !!this.googleMapId;
    this.mapOptions = hasMapId ? {} : { styles: this.styles };
    if (new Date().getDate() < 8) {
      this.filter = 'last-7-days'
      this.start = this.moment(new Date()).subtract(7, 'd').format('YYYY-MM-DD');
      this.end = this.moment(new Date()).format('YYYY-MM-DD');
    } else {
      this.filter = 'this-month'
      this.start = this.moment(new Date()).startOf('month').format('YYYY-MM-DD');
      this.end = this.moment(new Date()).format('YYYY-MM-DD');
    }
    this.isLoading$ = this.bll.isLoading$
    this.bookingDashboardForm.controls['locationId'].setValue('0');
    this.bookingDashboardForm.controls['buildingId'].setValue('0');
    this.bll.setForm(this.bookingDashboardForm);
    this.bll.getLocations(this.start, this.end);
    this.subscribeData();
  }

  onDateFilterChange(filter) {
    switch (filter) {
      case 'last-7-days': {
        this.start = this.moment(new Date()).subtract(7, 'd').format('YYYY-MM-DD');
        this.end = this.moment(new Date()).format('YYYY-MM-DD');
        this.bll.getBuildings(this.start, this.end, true)
        break;
      }
      case 'last-week': {
        this.start = this.moment().startOf('week').subtract(7, 'days').format('YYYY-MM-DD');
        this.end = this.moment().endOf('week').subtract(7, 'days').format('YYYY-MM-DD');
        this.bll.getBuildings(this.start, this.end, true)
        break;
      }
      case 'this-month': {
        this.start = this.moment().startOf('month').format('YYYY-MM-DD');
        this.end = this.moment(new Date()).format('YYYY-MM-DD');
        this.bll.getBuildings(this.start, this.end, true)
        break;
      }
      case 'last-month': {
        this.start = this.moment(new Date()).subtract(1, 'months').startOf('month').format('YYYY-MM-DD');
        this.end = this.moment(new Date()).subtract(1, 'months').endOf('month').format('YYYY-MM-DD');
        this.bll.getBuildings(this.start, this.end, true)
        break;
      }
      case 'last-3-months': {
        this.start = this.moment(new Date()).subtract(3, 'months').startOf('month').format('YYYY-MM-DD');
        this.end = this.moment(new Date()).subtract(1, 'months').endOf('month').format('YYYY-MM-DD');
        this.bll.getBuildings(this.start, this.end, true)
        break;
      }
      default: {
        this.start = this.moment().startOf('month').format('YYYY-MM-DD');
        this.end = this.moment(new Date()).format('YYYY-MM-DD');
        this.bll.getBuildings(this.start, this.end, true)
        break;
      }
    }
  }

  private subscribeData(): void {
    this.createUtilizationWSChart();
    this.createUtilizationTimeChart();
    this.createMostBookedFloorsChart();
    this.createLeastBookedFloorsChart();
    this.createBusiestDayWeekChart();
    this.createDaysBookedChart();
    this.createAmenitiesChart();
  }

  private createUtilizationWSChart(): void {
    this.addSubscription(this.bll.utilizationWS$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('UtilizationbyWSChart', res);
    }));
  }

  private createUtilizationTimeChart(): void {
    this.addSubscription(this.bll.utilizationTime$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('UtilizationbyTimeChart', res);
    }));
  }

  private createMostBookedFloorsChart(): void {
    this.addSubscription(this.bll.mostBooked$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      const event = new ChartEvent('click', (params: any) => {
        if (params.targetType == 'axisLabel') {
          const floor = this.bll.most_booked.find((x: any) => x.areaName == params.value);
          if (floor) {
            this.navigateToHeatMap(floor);
          }
        }
      });
      this.initChart('MostBookedChart', res, event);
    }));
  }

  navigateToHeatMap(floor: any): void {
    const id = floor.floorId;
    const source = this.bll.assetData.find(e => e.floorId == id);
    const queryParams = {
      queryParams: {
        locationId: source?.locationId,
        buildingId: source?.buildingId,
        floorId: id,
        startDate: this.moment(this.start).format('YYYY-MM-DD'),
        endDate: this.moment(this.end).format('YYYY-MM-DD')
      }
    };
    const route = this.bll.router.serializeUrl(this.bll.router.createUrlTree(['/booking-heat-map'], queryParams));
    const url = `${baseUrl}${route}`;
    const newTab = window.open(url, '_blank');
    if (newTab) {
      newTab.opener = null;
    }
  }

  private createLeastBookedFloorsChart(): void {
    this.addSubscription(this.bll.leastBooked$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      const event = new ChartEvent('click', (params) => {
        if (params.targetType == 'axisLabel') {
          const floor = this.bll.least_booked.find((x: any) => x.areaName == params.value);
          if (floor) {
            this.navigateToHeatMap(floor);
          }
        }
      });
      this.initChart('LeastBookedChart', res, event);
    }));
  }

  private createBusiestDayWeekChart(): void {
    this.addSubscription(this.bll.busiestDay$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('BusiestDayChart', res);
    }));
  }

  private createDaysBookedChart(): void {
    this.addSubscription(this.bll.daysBooked$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('DaysBookedChart', res);
    }));
  }

  private createAmenitiesChart(): void {
    this.addSubscription(this.bll.amenities$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.initChart('AmenitiesChart', res);
    }));
  }

  async onLocationChanged() {
    this.locationSelected = this.bookingDashboardForm.get('locationId').value;
    this.bll.onLocationChanged(this.start, this.end, this.locationSelected)
    this.buildingSelected = '0'
    this.bookingDashboardForm.controls['buildingId'].setValue('0');
  }

  async onBuildingChanged() {
    this.buildingSelected = this.bookingDashboardForm.get('buildingId').value;
    this.bll.onBuildingChanged(this.start, this.end, this.buildingSelected)
  }

  mouseleave(index) {
    switch (index) {
      case 0: this.tooltip_Booking = 0; break;
      case 1: this.tooltip_Workstation = 0; break;
      case 2: this.tooltip_Time = 0; break;
      case 3: this.tooltip_MostBooked = 0; break;
      case 4: this.tooltip_LeastBooked = 0; break;
      case 5: this.tooltip_Busiest = 0; break;
      case 6: this.tooltip_Advance = 0; break;
      case 7: this.tooltip_Amenities = 0; break;
    }
  }

  mouseover(index) {
    switch (index) {
      case 0: this.tooltip_Booking = 1; break;
      case 1: this.tooltip_Workstation = 1; break;
      case 2: this.tooltip_Time = 1; break;
      case 3: this.tooltip_MostBooked = 1; break;
      case 4: this.tooltip_LeastBooked = 1; break;
      case 5: this.tooltip_Busiest = 1; break;
      case 6: this.tooltip_Advance = 1; break;
      case 7: this.tooltip_Amenities = 1; break;
    }
  }
}
