import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { FilterPipeModule } from '../../../pipes/filter/filter.pipe.module';
import { exportAs, ExportColumn } from '../../../utils/export';
import { MatSearchSelectComponent } from '../../shared/fields/material/search-select/search-select.component';
import { MultiSelectComponent } from '../../shared/fields/multi-select/multi-select.component';
import { BaseReport } from '../base.report';
import { BookingReportBll } from './booking-report.bll';
import { BookngData } from './booking-report.model';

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
  selector: 'app-booking-report',
  templateUrl: './booking-report.page.html',
  styleUrls: ['./booking-report.page.scss'],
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
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTableModule,
    // Material
    MultiSelectComponent,
    MatSearchSelectComponent,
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
export class BookingReportPage extends BaseReport implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;

  @ViewChild(MatSort) sort: MatSort;

  startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  endDate = new Date(new Date().getTime());

  showTable: boolean;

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
    'Amenities',
    'User',
    'Name',
    'DelegatedBy',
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
    { name: 'Amenities', key: 'Amenities' },
    { name: 'User', key: 'User' },
    { name: 'Name', key: 'Name' },
    { name: 'Delegated By', key: 'DelegatedBy' },
    { name: 'Check In', key: 'CheckIn' }
  ];

  dataSource: MatTableDataSource<BookngData>;

  get tableData(): BookngData[] {
    return this.dataSource?.filteredData;
  }

  get isOperationRunning(): boolean {
    return this.bll.isLoading || this.bll.busy;
  }

  get canSearch(): boolean {
    return !this.isOperationRunning && !!this.bll.building;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && !!this.headers?.length && !!this.dataSource;
  }

  constructor(
    public bll: BookingReportBll,
    private formBuilder: FormBuilder
  ) {
    super(bll);
    this.createForm();
  }

  ngOnInit(): void {
    this.headers = this.exportColumns.map(x => x.key);
    this.bll.loadAssets();
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      locationId: [],
      buildingId: []
    });
    this.bll.setForm(this.form);
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  applyFilter(event: any): void {
    const filter = event.target.value.trim().toLowerCase();
    this.dataSource.filter = filter;
  }

  onSearch(): void {
    const startDate = this.moment(this.startDate).format('YYYY-MM-DD');
    const endDate = this.moment(this.endDate).format('YYYY-MM-DD');
    this.bll.loadAreaUsageData(startDate, endDate, false, (list: BookngData[]) => {
      this.dataSource = new MatTableDataSource(list);
      this.showTable = true;
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    });
  }

  onExport(format: string): void {
    exportAs(format, this.tableData, this.headers, 'Booking-Report');
  }

}
