import { Component, OnInit } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import $ from 'jquery';
import { ChartService } from '../../../services/chart/chart.service';
import {
  RangeParamValue
} from '../../../services/system/system.service';
import { BaseReport } from '../base.report';
import { LocationPerformanceBll } from './location-performance.bll';
import { AreaCount } from './location-performance.model';

@Component({
  standalone: false,
  selector: 'app-location-performance',
  templateUrl: './location-performance.page.html',
  styleUrls: ['./location-performance.page.scss'],
  providers: [ChartService, LocationPerformanceBll]
})
export class LocationPerformancePage extends BaseReport implements OnInit {

  tooltipSection1: number = 0; // 0/1

  tooltipSection2: number = 0; // 0/1

  tooltipSection3: number = 0; // 0/1

  tooltipSection4: number = 0; // 0/1

  tooltipSection5: number = 0; // 0/1

  map: google.maps.Map;
  isLoading: boolean = false;
  isLoadingLocations: boolean = false;
  loadCount: number = 0;
  locationChartReady: boolean = false;
  buildingChartReady: boolean = false;
  styles: any[];
  locationForm: FormGroup;
  visibleLocations: any = [];
  googleMapId: string = environment.googleMapsMapId;

  get legends(): RangeParamValue[] {
    return this.bll.colorLegends;
  }

  get locationParam(): string {
    return this.bll.route.snapshot.queryParamMap.get('location');
  }

  constructor(
    protected chart: ChartService,
    private router: Router,
    private formBuilder: FormBuilder,
    public bll: LocationPerformanceBll
  ) {
    super(bll, chart);
    this.createForm();
  }

  async ngOnInit(): Promise<void> {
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

    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      if (!params || !Object.keys(params).length) {
        return;
      }
      this.setDateRange(params.startDate, params.endDate);
      this.bll.startTime = params.startTime;
      this.bll.endTime = params.endTime;
      this.bll.weekdays = params.weekdays.split(',');
      this.bll.location = params.location;
    }));

    this.addSubscription(this.bll.isLoading$.subscribe(res => {
      this.isLoading = res;
      this.showVisibleMarkers();
    }));

    this.addSubscription(this.bll.isLoadingLocations$.subscribe(res => {
      this.isLoadingLocations = res;
      this.showVisibleMarkers();
    }));

    this.addSubscription(this.bll.assetsWithSensor$.subscribe(() => {
      this.showVisibleMarkers();
      this.autoSearch();
    }));

    this.bll.getAssetsWithSensor();

    this.createLocationChart();
    this.createBuildingChart();
  }

  private createForm(): void {
    this.locationForm = this.formBuilder.group({
      locationId: [{ value: '0' }],
      areaCategory: [{ value: '0' }],
      areaType: [{ value: '0' }],
    });
    this.bll.setForm(this.locationForm);
  }

  private setDateRange(startDate: string, endDate: string): void {
    this.bll.dateSelection = {
      startDate: this.dayjs(startDate),
      endDate: this.dayjs(endDate)
    };
    this.bll.dateRange.from = startDate;
    this.bll.dateRange.to = endDate;
  }

  async onLocationClose() {
    await this.bll.onCloseLocationInfo();
  }

  choosedDate(event) {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD');
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD');
      this.bll.getLocations();
    }
  }

  mapReady(map) {
    this.map = map;
  }

  showVisibleMarkers(): void {
    const bounds = this.map?.getBounds();
    if (!bounds) return;
    this.visibleLocations = [];
    this.bll.mapLocations.forEach(location => {
      if (bounds.contains(new google.maps.LatLng(+location.buildingLatLng.split(',')[0], +location.buildingLatLng.split(',')[1])) === true) {
        this.visibleLocations.push(location);
      }
    });
  }

  private createLocationChart(): void {
    this.addSubscription(this.bll.locationChart$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.locationChartReady = true;
      this.initChart('locationChart', res);
      this.loadCount++;
      if (this.loadCount >= 2) {
        this.isLoading = false;
      }
    }));
  }

  private createBuildingChart(): void {
    this.addSubscription(this.bll.buildingChart$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.buildingChartReady = true;
      this.initChart('buildingChart', res);
      this.loadCount++;
      if (this.loadCount >= 2) {
        this.isLoading = false;
      }
    }));
  }

  private autoSearch(): void {
    if (!this.locationParam) {
      return;
    }
    this.onSearch(true);
  }

  onSearch(onQuery?: boolean): void {
    this.loadCount = 0;
    this.clickLocation(this.bll.location, onQuery);

    /*this.isLoading = true;
    this.bll.showLocationInfo = true;
    this.bll.getLocations();
    this.bll.loadLocationChart();
    this.bll.loadBuildingChart();
    this.bll.loadAreaCountsByAreaCategory();
    this.bll.loadAreaCountsByNeighborhood();*/
  }

  async clickLocation(locationId: string, onQuery?: boolean) {
    const route = this.bll.route;
    if (!onQuery && !!this.locationParam) {
      this.router.navigate(['.'], { relativeTo: route, queryParams: {} }); // reset route
    }
    await this.bll.clickLocation(locationId, onQuery);
  }

  changeAreaCountByAreaCategory() {
    this.bll.loadAreaCountsByAreaCategory();
  }

  changeAreaCountByNeighborhood() {
    this.bll.loadAreaCountsByNeighborhood();
  }

  setInputFocus() {
    $('.md-drppicker').hide();
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed) {
        return;
      }
      //alert($('#date-picker').offset().top);
      $('.md-drppicker').css({ "top": $('#date-picker').offset().top + 20 + "px" });
      $('.md-drppicker').show();
      //$('.md-drppicker').css({"inset": "auto auto"+$('#date-picker').offset().top+"px 42px"});
    }, 500);
  }

  // mouse over event
  manageTooltip(event: string, section: string): void {
    const value = event == 'hoverOn' ? 1 : 0;
    if (section === 'section-1') {
      this.tooltipSection1 = value;
    }
    else if (section === 'section-2') {
      this.tooltipSection2 = value;
    }
    else if (section === 'section-3') {
      this.tooltipSection3 = value;
    }
    else if (section === 'section-4') {
      this.tooltipSection4 = value;
    }
    else if (section === 'section-5') {
      this.tooltipSection5 = value;
    }
  }

  getColor(item: AreaCount): string | undefined {
    return this.bll.getColor(item.usedPercent);
  }

}
