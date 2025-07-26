import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { Observable } from 'rxjs';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';
import { baseUrl } from '../../../utils/utils';
import { BaseReport } from '../base.report';
import { BuildingStackPlanBll } from './building-stack-plan.bll';

@Component({
  standalone: false,
  selector: 'app-building-stack-plan',
  templateUrl: './building-stack-plan.page.html',
  styleUrls: ['./building-stack-plan.page.scss'],
  providers: [ChartService, BuildingStackPlanBll]
})
export class BuildingStackPlanPage extends BaseReport implements OnInit {

  //#region Data Variables And Declarations
  isMobileDevice: boolean;
  isLoading$: Observable<boolean>;
  isResponseLoading$: Observable<boolean>;
  panelOpenState = false;
  start: string;
  end: string;

  //avg. occupancy chart
  tooltip_avg_occupancy = 0;
  show_avg_occupancy_chart: boolean = false;

  //avg. people chart
  tooltip_avg_people = 0;
  show_avg_people_chart: boolean = false;

  //building stack plan
  show_bldng_stack_plan_chart: boolean = false;
  tooltip_bldng_stack_plan = 0;

  //#endregion Data Variables And Declarations

  dropdownList = [];
  selectedItems = [];

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: BuildingStackPlanBll,
    private router: Router,
    private storage: StorageService
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.subscribeData();
    this.start = this.moment(new Date()).format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment(new Date()).add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.isLoading$ = this.bll.isLoading$;
    this.isResponseLoading$ = this.bll.isResponseLoading$;
    this.storage.getReportsWeekdays().then((weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays
      }
    }));
    this.bll.getSensorAssets().then(() => {
      this.storage.getReportsData().then((data) => {
        if (data) {
          let storage_location = this.bll.assets.locations.find(location => location.locationId === data.location?.locationId)
          if (storage_location) {
            this.bll.selectedLocationObj = storage_location
            this.bll.location = storage_location.locationId
            if (this.bll.location && this.bll.location != 0) {
              let storage_building = this.bll.assets.buildings.find(building => building.buildingId === data.building?.buildingId)
              if (storage_building) {
                this.bll.selectedBuildingObj = storage_building
                this.bll.selectedBuilding = storage_building.buildingId
              }
            }
          }
        }
      })
    });
  }

  // datepicker
  choosedDate(event: any): void {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD');
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD');
    }
  }

  //#region Stacked Bar Chart
  private stackedBarChartReport(): void {
    this.show_bldng_stack_plan_chart = false;
    this.addSubscription(this.bll.stackedBarOptions$.subscribe(
      (res) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.show_bldng_stack_plan_chart = true;
        const id = 'stacked-bar-chart-container';
        const dom = document.getElementById(id);
        const height = 50 + Object.keys(this.bll.buildingFloors).length * 70;
        dom.style.height = `${height}px`;
        dom.style.width = '550px';
        this.initChart(id, res, null, { width: 550, height });
      }
    ));
  }
  //#endregion Stacked Bar Chart

  //#region avg. occupancy Chart
  private getAvgOccupancyChart(): void {
    this.addSubscription(this.bll.avgOccupancyOption$.subscribe(
      (res) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.show_avg_occupancy_chart = true;
        this.initChart('avg_occupancy_chart', res);
      }
    ));
  }
  //#endregion avg. occupancy Chart

  //#region avg. people Chart
  private getAvgPeopleChart(): void {
    this.show_avg_people_chart = false;
    this.addSubscription(this.bll.avgPeopleOption$.subscribe(
      (res) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.show_avg_people_chart = true;
        this.initChart('avg_people_chart', res);
      }
    ));
  }
  //#endregion avg. people Chart

  private subscribeData(): void {
    this.stackedBarChartReport();
    this.getAvgOccupancyChart();
    this.getAvgPeopleChart();
  }

  onSearch(): void {
    this.bll.onSearchButtonClick();
  }

  //mouse hover event
  manageTooltip(event, selectedtbl) {
    if (event === 'hoverOn') {
      if (selectedtbl === 'tooltip_bldng_stack_plan') {
        this.tooltip_bldng_stack_plan = 1;
      } else if (selectedtbl === 'tooltip_avg_occupancy') {
        this.tooltip_avg_occupancy = 1;
      } else if (selectedtbl === 'tooltip_avg_people') {
        this.tooltip_avg_people = 1;
      }
    } else if (event === 'hoverOut') {
      if (selectedtbl === 'tooltip_bldng_stack_plan') {
        this.tooltip_bldng_stack_plan = 0;
      } else if (selectedtbl === 'tooltip_avg_occupancy') {
        this.tooltip_avg_occupancy = 0;
      } else if (selectedtbl === 'tooltip_avg_people') {
        this.tooltip_avg_people = 0;
      }
    }
  }

  //navigate to heat Map
  navigateToHeatMap(floor) {
    let url = this.router.serializeUrl(this.router.createUrlTree(['/heat-map'], {
      queryParams: {
        floorId: floor[6],
        locationId: this.bll.location,
        buildingId: this.bll.selectedBuilding,
        areaTypes: this.bll.selectedAreaTypes,
        areaCategory: this.bll.selectedCategory,
        startDate: this.moment(this.bll.dateRange.from).format('YYYY-MM-DD'),
        endDate: this.moment(this.bll.dateRange.to).format('YYYY-MM-DD'),
      }
    }))
    url = `${baseUrl}${url}`;
    const newTab = window.open(url, '_blank');

    if (newTab) {
      newTab.opener = null;
    }
  }

  async downloadAsPdf() {
    var pdf = new jsPDF('p', 'cm');
    var pageWidth = pdf.internal.pageSize.width;
    // var pageHeight = pdf.internal.pageSize.height;
    let dataUrl1 = await htmlToImage.toPng(document.getElementById('filter-chart1'),
      { quality: 1, height: document.getElementById('filter-chart1').offsetWidth, width: document.getElementById('filter-chart1').offsetWidth });
    let dataUrl2 = await htmlToImage.toPng(document.getElementById('charts'),
      { quality: 1, height: document.getElementById('charts').offsetWidth, width: document.getElementById('charts').offsetWidth });
    pdf.text('Building Stack Plan', (pageWidth / 2) - 2.5, 1, null, { fontSize: 16, bold: true });
    pdf.addImage(dataUrl1, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.addPage();
    pdf.addImage(dataUrl2, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.save('BuildingStackPlan.pdf')
  }

}
