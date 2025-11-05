import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule, PopoverController } from '@ionic/angular';
import { finalize, take } from 'rxjs';
import { FilterPipeModule } from '../../../pipes/filter/filter.pipe.module';
import { exportAs, ExportColumn } from '../../../utils/export';
import { SearchSelectComponent } from '../../../views/shared/fields/search-select/search-select.component';
import { MultiSelectComponent } from '../../shared/fields/multi-select/multi-select.component';
import { BaseReport } from '../base.report';
import { BookingReportBll } from '../booking-report/booking-report.bll';
import { bookingReport, BookngData } from './booking-report-anonymous.model';

const DATE_FORMATS = {
  parse: {
    dateInput: 'YYYY-MM-DD HH:mm:ss'
  },
  display: {
    dateInput: 'MM/DD/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'YYYY-MM-DD HH:mm:ss',
    monthYearA11yLabel: 'MMMM YYYY'
  }
};

@Component({
  standalone: true,
  selector: 'app-booking-report-anonymous',
  templateUrl: './booking-report-anonymous.page.html',
  styleUrls: ['./booking-report-anonymous.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatExpansionModule,
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTableModule,
    // Material
    MultiSelectComponent,
    FilterPipeModule
  ],
  providers: [
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE]
    },
    {
      provide: MAT_DATE_FORMATS,
      useValue: DATE_FORMATS
    },
    BookingReportBll
  ]
})
export class BookingReportAnonymousPage extends BaseReport implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;

  @ViewChild(MatSort) sort: MatSort;

  startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  endDate = new Date(new Date().getTime());

  isLoading: boolean;

  showTable: boolean;

  selectedLocation: any;

  selectedBuilding: any;

  form: FormGroup;

  headers: string[];

  readonly displayedColumns: string[] = [
    'StartDate',
    'EndDate',
    'Location',
    'Building',
    'Floor',
    'Neighborhood',
    'Area',
    'AreaType',
    'CheckIn'
  ];

  readonly exportColumns: ExportColumn[] = [
    { name: 'Start Date', key: 'StartDate' },
    { name: 'End Date', key: 'EndDate' },
    { name: 'Location', key: 'Location' },
    { name: 'Building', key: 'Building' },
    { name: 'Floor', key: 'Floor' },
    { name: 'Neighborhood', key: 'Neighborhood' },
    { name: 'Area', key: 'Area' },
    { name: 'Area Type', key: 'AreaType' },
    { name: 'Check In', key: 'CheckIn' }
  ];

  dataSource: MatTableDataSource<BookngData>;

  panelOpenState: boolean = false;

  get locationName() {
    return this.form.get('locationName');
  }
  get buildingName() {
    return this.form.get('buildingName');
  }

  get tableData(): BookngData[] {
    return this.dataSource?.filteredData;
  }

  get isOperationRunning(): boolean {
    return this.bll.isLoading || this.isLoading;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && !!this.headers?.length && !!this.dataSource;
  }

  constructor(
    public bll: BookingReportBll,
    private formBuilder: FormBuilder,
    private popoverController: PopoverController
  ) {
    super();
    this.createForm();
  }

  ngOnInit(): void {
    this.headers = this.exportColumns.map(x => x.key);
    this.bll.loadLocationList();
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      locationName: [],
      buildingName: []
    })
  };

  private getAreaUsageData(startDate, endDate, locationId, buidlingId?) {
    this.isLoading = true;
    let url: string = `report-booking?startDate=${startDate}&endDate=${endDate}&LocationId=${locationId}&anonymous=1`;
    if (buidlingId) {
      url += `&BuildingId=${buidlingId}`;
    }
    this.addSubscription(this.bll.api.get(url)
      .pipe(take(1), finalize(() => this.isLoading = false))
      .subscribe({
        next: (res: bookingReport) => {
          if (this.isDestroyed) {
            return;
          }
          const list = (res?.items || []).map((x: any) => {
            return {
              StartDate: x.StartTs,
              EndDate: x.EndTs,
              Location: x.locationName,
              Building: x.buildingName,
              Floor: x.floorName,
              Neighborhood: x.neighborhoodName,
              Area: x.areaName,
              AreaType: x.areaTypeName,
              CheckIn: x.checkIn
            }
          })
          this.dataSource = new MatTableDataSource(list);
          this.showTable = true;
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
        },
        error: this.bll.errorFn
      }));
  }

  dateChanged(): void {
    // Do nothing
  }

  applyFilter(event: any): void {
    const filterValue = event.target.value.trim().toLowerCase();
    this.dataSource.filter = filterValue;
  }

  async openSelectPopUp(event: any, isLocation: boolean) {
    if (isLocation || (this.selectedLocation && this.selectedLocation !== '')) {
      let itemsList: any[];
      if (isLocation) {
        itemsList = this.bll.locationList.map((location) => {
          return { id: location.locationId, name: location.locationName };
        });
      } else {
        itemsList = this.bll.buildingList.map((building) => {
          return { id: building.buildingId, name: building.buildingName };
        });
      }

      const popover = await this.popoverController.create({
        component: SearchSelectComponent,
        event,
        cssClass: 'select-search-popover',
        componentProps: {
          items: itemsList
        }
      });

      await popover.present();

      const data: any = await popover.onDidDismiss();
      if (data.data) {
        if (isLocation) {
          this.selectedLocation = data.data
          this.locationName.setValue(data.data.name)
          this.bll.buildingList = this.bll.assets.filter((building) => { return (building.locationId === data.data.id) });
          this.bll.buildingList = [...new Map(this.bll.buildingList.map(item => [item['buildingName'], item])).values()];
          this.buildingName.setValue('');
          this.selectedBuilding = null
        } else {
          this.selectedBuilding = data.data
          this.buildingName.setValue(data.data.name)
        }
      }
    }
  }

  onSearchButtonClick(): void {
    const startDt = this.moment(this.startDate).format('YYYY-MM-DD');
    const endDt = this.moment(this.endDate).format('YYYY-MM-DD');
    this.getAreaUsageData(startDt, endDt, this.selectedLocation?.id, this.selectedBuilding?.id);
  }

  onExport(format: string): void {
    exportAs(format, this.tableData, this.headers, 'Booking-Report-Anonymous');
  }

}
