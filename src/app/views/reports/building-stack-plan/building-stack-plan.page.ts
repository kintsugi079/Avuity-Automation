import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { baseUrl } from '../../../utils/utils';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { MultiSelectComponent } from '../../shared/fields/multi-select/multi-select.component';
import { BaseReport } from '../base.report';
import { BuildingStackPlanBll } from './building-stack-plan.bll';

@Component({
  standalone: true,
  selector: 'app-building-stack-plan',
  templateUrl: './building-stack-plan.page.html',
  styleUrls: ['./building-stack-plan.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatSelectModule,
    MultiSelectComponent,
    MatDateRangeModule
  ],
  providers: [ChartService, BuildingStackPlanBll]
})
export class BuildingStackPlanPage extends BaseReport implements OnInit {

  isMobileDevice: boolean;

  isLoading: boolean;

  isResponseLoading: boolean;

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

  dropdownList: any[] = [];

  selectedItems: any[] = [];

  get isOperationRunning(): boolean {
    return this.isLoading || this.isResponseLoading;
  }

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: BuildingStackPlanBll
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isResponseLoading$.subscribe(x => this.isResponseLoading = x));
    this.start = this.moment(new Date()).format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment(new Date()).add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.bll.storage.getReportsWeekdays().then((weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays;
      }
    }));
    this.bll.loadSensorAssets();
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
  manageTooltip(event: any, selectedtbl): void {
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
  navigateToHeatMap(floor: any): void {
    let url = this.bll.router.serializeUrl(this.bll.router.createUrlTree(['/heat-map'], {
      queryParams: {
        floorId: floor[6],
        locationId: this.bll.location,
        buildingId: this.bll.selectedBuilding,
        areaTypes: this.bll.selectedAreaTypes,
        areaCategory: this.bll.selectedCategory,
        startDate: this.moment(this.bll.dateRange.from).format('YYYY-MM-DD'),
        endDate: this.moment(this.bll.dateRange.to).format('YYYY-MM-DD'),
      }
    }));
    url = `${baseUrl}${url}`;
    const newTab = window.open(url, '_blank');

    if (newTab) {
      newTab.opener = null;
    }
  }

  async downloadAsPdf(): Promise<void> {
    const pdf = new jsPDF('p', 'cm');
    const pageWidth = pdf.internal.pageSize.width;
    // const pageHeight = pdf.internal.pageSize.height;
    const dataUrl1 = await htmlToImage.toPng(document.getElementById('filter-chart1'),
      { quality: 1, height: document.getElementById('filter-chart1').offsetWidth, width: document.getElementById('filter-chart1').offsetWidth });
    const dataUrl2 = await htmlToImage.toPng(document.getElementById('charts'),
      { quality: 1, height: document.getElementById('charts').offsetWidth, width: document.getElementById('charts').offsetWidth });
    pdf.text('Building Stack Plan', (pageWidth / 2) - 2.5, 1, null, { fontSize: 16, bold: true });
    pdf.addImage(dataUrl1, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.addPage();
    pdf.addImage(dataUrl2, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.save('BuildingStackPlan.pdf');
  }

}
