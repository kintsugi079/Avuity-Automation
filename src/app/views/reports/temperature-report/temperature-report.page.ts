import { animate, state, style, transition, trigger } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTable, MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import $ from 'jquery';
import { Observable } from 'rxjs';
import { ChartEvent } from '../../../commons/events/chart.event';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { baseUrl, celsiusToFahrenheit, fahrenheitToCelsius } from '../../../utils/utils';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { BaseReport } from '../base.report';
import { TemperatureReportBll } from './temperature-report.bll';
import { NestedTable } from './temperature-report.model';

@Component({
  standalone: true,
  selector: 'app-temperature-report',
  templateUrl: './temperature-report.page.html',
  styleUrls: ['./temperature-report.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatTableModule,
    MatDateRangeModule
  ],
  providers: [ChartService, TemperatureReportBll],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('300ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ])
  ]
})
export class TemperatureReportPage extends BaseReport implements OnInit {

  @ViewChildren('innerTables') innerTables: QueryList<MatTable<NestedTable>>;

  data: NestedTable[];

  dataSource: MatTableDataSource<NestedTable>;

  tableData: NestedTable[] = [];

  columnsToDisplay = ['name', 'areaCount', 'avgDayTime', 'avgNightTime', 'coldAreas', 'hotAreas', 'avgHumidity', 'empty'];

  innerDisplayedColumns = ['name', 'areaCount', 'avgDayTime', 'avgNightTime', 'coldAreas', 'hotAreas', 'avgHumidity', 'empty'];

  innerInnerDisplayedColumns = ['name', 'areaCount', 'avgDayTime', 'avgNightTime', 'coldAreas', 'hotAreas', 'avgHumidity', 'Show Floor Map'];

  expandedElement: NestedTable | null;

  expandedElements: any[] = [];

  isMobileDevice: boolean;

  isLoading$: Observable<boolean>;

  isDaytimeTempLoading$: Observable<boolean>;

  isNighttimeTempLoading$: Observable<boolean>;

  isResponseLoading$: Observable<boolean>;

  isScatterPlotChartsFetched$: Observable<boolean>;

  isTableLoading$: Observable<boolean>

  start: string;

  showCharts: boolean = false //remove me

  end: string;

  TREE_DATA: NestedTable[] = [];

  //temp alerts
  tooltip_temp_alerts = 0;

  //  temp report
  tooltip_temp_report = 0;

  // temp calendar
  tooltip_temp_calendar = 0;

  // daytime temp
  tooltip_dt_temp = 0;

  // nighttime temp
  tooltip_nt_temp = 0;

  // temp table
  tooltip_temp_tbl = 0;

  temp_calendar_chart: boolean = false;

  dt_temp_chart: boolean = false;

  nt_temp_chart: boolean = false;

  show_temp_tbl: boolean = false;

  tempInF: boolean = true;

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: TemperatureReportBll,
    private cd: ChangeDetectorRef
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();
  }

  async ngOnInit(): Promise<void> {
    this.subscribeData();
    this.start = this.moment(new Date()).format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment(new Date()).add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.isLoading$ = this.bll.isLoading$;
    this.isTableLoading$ = this.bll.isTableLoading$;
    this.isDaytimeTempLoading$ = this.bll.isDaytimeTempLoading$;
    this.isNighttimeTempLoading$ = this.bll.isNighttimeTempLoading$;

    this.isResponseLoading$ = this.bll.isResponseLoading$;
    this.isScatterPlotChartsFetched$ = this.bll.isScatterPlotChartsFetched$;
    this.bll.storage.getReportsWeekdays().then((weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays
      }
    }))

    await this.bll.getSensorAssets().then(() => {
      this.bll.storage.getReportsData().then((data) => {
        if (data) {
          let storage_location = this.bll.assets.locations.find(location => location.locationId === data.location?.locationId)
          if (storage_location) {
            this.bll.selectedLocationObj = storage_location
            this.bll.location = storage_location.locationId
            this.bll.locationName = storage_location.locationName
            this.bll.onLocationChanged()
          }
        }
      })
    });

    this.bll.getRecentAlerts();

    await this.bll.storage.getUser().then((res) => {
      if (res) {
        this.tempInF = res.unitOfTempInF == 1;
        this.bll.setUnitOfTemp(this.tempInF);
      }
    })

    if (this.tempInF) {
      this.bll.coldTemp = this.bll.coldTemp || 70;
      this.bll.hotTemp = this.bll.hotTemp || 75;
      this.bll.coldTemp = this.bll.coldTemp < 40 ? celsiusToFahrenheit(this.bll.coldTemp) : this.bll.coldTemp;
      this.bll.hotTemp = this.bll.hotTemp < 40 ? celsiusToFahrenheit(this.bll.hotTemp) : this.bll.hotTemp;
    } else {
      this.bll.coldTemp = this.bll.coldTemp || fahrenheitToCelsius(70);
      this.bll.hotTemp = this.bll.hotTemp || fahrenheitToCelsius(75);
      this.bll.coldTemp = this.bll.coldTemp > 40 ? fahrenheitToCelsius(this.bll.coldTemp) : this.bll.coldTemp;
      this.bll.hotTemp = this.bll.hotTemp > 40 ? fahrenheitToCelsius(this.bll.hotTemp) : this.bll.hotTemp;
    }
  }

  //  #region Temperature Alert Chart
  private createTempAlertsChart(): void {
    this.addSubscription(this.bll.tempAlertOptions$.subscribe(
      (res) => {
        if (this.isDestroyed || !res) {
          return;
        }
        const id = 'temp_alert_chart';
        const dom = document.getElementById(id);
        const height = 50 + Object.keys(this.bll.stackedBarData.categories).length * 70;
        dom.style.height = `${height}px`;
        dom.style.width = '550px';
        this.initChart(id, res, null, { width: 550, height });
      }
    ));
  }
  // #endregion Temperature Alert Chart

  onSearch(): void {
    this.temp_calendar_chart = false;
    this.dt_temp_chart = false;
    this.nt_temp_chart = false;
    this.show_temp_tbl = false;
    this.bll.onSearch();
  }

  private onDateClicked(selectedDate: any): void {
    this.bll.calendarChartData.selectedDate = selectedDate;
    this.bll.getWeatherData();
  }

  private subscribeData(): void {
    this.createTempCalendarChart();
    this.createTempAlertsChart();
    this.createDayTimeTempChart();
    this.createNightTimeTempChart();
    this.getTempTblData();
  }

  // datepicker
  choosedDate(event: any) {
    this.bll.calendarChartData.selectedDate = null;
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD')
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD')
    }
    const duration = this.moment(this.bll.dateRange.to).diff(this.moment(this.bll.dateRange.from), 'days');
    if (duration > 31) {
      this.bll.dateSelection = {
        startDate: event.startDate,
        endDate: this.dayjs(event.startDate).add(1, 'months'),
      };
      this.bll.dateRange.from = this.bll.dateSelection.startDate.format('YYYY-MM-DD')
      this.bll.dateRange.to = this.bll.dateSelection.endDate.format('YYYY-MM-DD')

      this.bll.toast.presentToast('You are not allowed to select more than one month.', 5000, 'warn');
    }
  }

  //  #region Temperature Calendar Chart
  private createTempCalendarChart(): void {
    this.addSubscription(this.bll.calendarTempOptions$.subscribe(
      (res) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.temp_calendar_chart = true;
        const event = new ChartEvent('click', (params) => {
          const value = params.value[0];
          this.onDateClicked(value);
          res.series[2].data = [[value, 300]];
          const chart = event.chart;
          if (chart) {
            chart.setOption(res, true);
          }
        });
        this.initChart('temp_calendar_chart', res, event);
      }
    ));
  }
  // #endregion Temperature Calendar Chart

  //  #region Daytime Temperature Chart
  private createDayTimeTempChart(): void {
    this.addSubscription(this.bll.dtTempOptions$.subscribe(
      (res) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.dt_temp_chart = true;
        this.initChart('dt_temp_chart', res);
      }
    ));
  }
  // #endregion Daytime Temperature  Chart

  //  #region Nighttime Temperature Chart
  private createNightTimeTempChart(): void {
    this.addSubscription(this.bll.ntTempOptions$.subscribe(
      (res) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.nt_temp_chart = true;
        this.initChart('nt_temp_chart', res);
      }
    ));
  }
  // #endregion nighttime Temperature  Chart

  // #region temperature Table Data
  private getTempTblData(): void {
    this.addSubscription(this.bll.tempTblData$.subscribe(
      (res) => {
        if (this.isDestroyed) {
          return;
        }
        if (res) {
          this.tableData = res
          this.dataSource = new MatTableDataSource(res);
          this.show_temp_tbl = true
        }
      }
    ));
  }

  //navigate to heat Map
  navigateToHeatMap(floor: any): void {
    let url = this.bll.router.serializeUrl(this.bll.router.createUrlTree(['/heat-map'], {
      queryParams: {
        floorId: floor.id,
        startDate: this.moment(this.bll.calendarChartData.selectedDate).format('YYYY-MM-DD'),
      }
    }));
    url = `${baseUrl}${url}`;
    const newTab = window.open(url, '_blank');

    if (newTab) {
      newTab.opener = null;
    }
  }
  // #endregion temperature Table Data

  applyFilter(filterValue: string) {
    this.innerTables.forEach(
      (table, index) =>
      ((table.dataSource as MatTableDataSource<
        NestedTable
      >).filter = filterValue.trim().toLowerCase())
    );
  }

  toggleRow(element: NestedTable) {
    element.children &&
      (element.children as unknown as MatTableDataSource<NestedTable>).data.length
      ? this.toggleElement(element)
      : null;
    this.cd.detectChanges();
  }

  toggleElement(row: NestedTable) {
    const index = this.expandedElements.findIndex(x => x.name == row.name);
    if (index === -1) {
      this.expandedElements.push(row);
    } else {
      this.expandedElements.splice(index, 1);
    }
  }

  setTableHeaders(colName, table) {
    if (colName == 'name') {
      if (table == 'Location') {
        return 'Location'
      }
      if (table == 'Building') {
        return 'Building'
      }
      if (table == 'Floor') {
        return 'Floor'
      }
    }
    switch (colName) {
      case 'areaCount':
        return '# Area';
      case 'avgDayTime':
        return 'Avg. Daytime (' + (this.tempInF ? '°F' : '°C') + ')';
      case 'avgNightTime':
        return 'Avg. Nighttime (' + (this.tempInF ? '°F' : '°C') + ')';
      case 'coldAreas':
        return 'Area Count < Threshold (Hrs.)';
      case 'hotAreas':
        return 'Area Count > Threshold (Hrs.)';
      case 'avgHumidity':
        return 'Avg. Humidity (%)';
      case 'Show Floor Map':
        return ''
    }
  }

  //mouse hover event
  manageTooltip(event, selectedtbl) {
    if (event === 'hoverOn') {
      if (selectedtbl === 'tooltip_temp_alerts') {
        this.tooltip_temp_alerts = 1;
      }
      else if (selectedtbl === 'tooltip_temp_report') {
        this.tooltip_temp_report = 1;
      }
      else if (selectedtbl === 'tooltip_temp_calendar') {
        this.tooltip_temp_calendar = 1;
      }
      else if (selectedtbl === 'tooltip_dt_temp') {
        this.tooltip_dt_temp = 1;
      }
      else if (selectedtbl === 'tooltip_nt_temp') {
        this.tooltip_nt_temp = 1;
      }
      else if (selectedtbl === 'tooltip_temp_tbl') {
        this.tooltip_temp_tbl = 1;
      }
    } else if (event === 'hoverOut') {

      if (selectedtbl === 'tooltip_temp_alerts') {
        this.tooltip_temp_alerts = 0;
      }
      else if (selectedtbl === 'tooltip_temp_report') {
        this.tooltip_temp_report = 0;
      }
      else if (selectedtbl === 'tooltip_temp_calendar') {
        this.tooltip_temp_calendar = 0;
      }
      else if (selectedtbl === 'tooltip_dt_temp') {
        this.tooltip_dt_temp = 0;
      }
      else if (selectedtbl === 'tooltip_nt_temp') {
        this.tooltip_nt_temp = 0;
      }
      else if (selectedtbl === 'tooltip_temp_tbl') {
        this.tooltip_temp_tbl = 0;
      }
    }
  }

  adjustDatePickerPosition(event: any): void {
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed) {
        return;
      }
      $('.md-drppicker').css({ "top": ($('#date-picker').offset().top - 20) + "px" });
    }, 100);
  }
}
