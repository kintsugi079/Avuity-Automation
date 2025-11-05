import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule, MatOption } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule, PopoverController } from '@ionic/angular';
import { pick } from 'lodash';
import { BehaviorSubject, Observable, take } from 'rxjs';
import * as XLSX from 'xlsx';
import { FilterPipeModule } from '../../../pipes/filter/filter.pipe.module';
import { DeviceService } from '../../../services/device/device.service';
import { SearchSelectComponent } from '../../../views/shared/fields/search-select/search-select.component';
import { BaseReport } from '../base.report';
import { BookingReportBll } from '../booking-report/booking-report.bll';
import { BookngData, bookingReport } from './booking-report-anonymous.model';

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
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatExpansionModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTableModule,
    // Material
    FilterPipeModule
  ],
  providers: [BookingReportBll]
})
export class BookingReportAnonymousPage extends BaseReport implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('select') select: MatSelect;

  tableHeaders = new FormControl();
  startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  endDate = new Date(new Date().getTime());
  isLoading: boolean = false;
  showTable: boolean = false;
  selectedLocation;
  selectedBuilding;

  bookingAnonymousForm: FormGroup;

  allSelected;
  headers = [];
  isDownloading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  displayedColumns = ['StartDate', 'EndDate', 'Location', 'Building', 'Floor', 'Neighborhood', 'Area', 'AreaType', 'CheckIn'];
  dataSource: MatTableDataSource<BookngData>;

  panelOpenState = false;
  isMobileDevice: boolean;
  dailyReportList: BookngData[] = [];
  singleReportData: BookngData;
  dailyUsageReport$: Observable<bookingReport>;

  get locationName() {
    return this.bookingAnonymousForm.get('locationName');
  }
  get buildingName() {
    return this.bookingAnonymousForm.get('buildingName');
  }

  constructor(
    public bll: BookingReportBll,
    private device: DeviceService,
    private formBuilder: FormBuilder,
    private popoverController: PopoverController
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.createForm();
    this.bll.loadLocationList();
  }

  private createForm(): void {
    this.bookingAnonymousForm = this.formBuilder.group({
      locationName: [{ value: '', disabled: false }],
      buildingName: [{ value: '', disabled: false }],
    })
  };

  markSelected(): void {
    this.headers = [];
    this.select.options.forEach((item: MatOption) => {
      item.select()
      this.headers.push(item.value);
    });
    this.allSelected = true;
  }

  private getAreaUsageData(startDate, endDate, locationId, buidlingId?) {
    this.isLoading = true;
    let url: string = `report-booking?startDate=${startDate}&endDate=${endDate}&LocationId=${locationId}&anonymous=1`;
    if (buidlingId) {
      url += `&BuildingId=${buidlingId}`;
    }
    this.addSubscription(this.bll.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: bookingReport) => {
          if (this.isDestroyed) {
            return;
          }
          this.isLoading = false;
          this.dailyReportList = []
          this.dailyReportList = res.items.map((item) => {
            return {
              StartDate: item.StartTs,
              EndDate: item.EndTs,
              Location: item.locationName,
              Building: item.buildingName,
              Floor: item.floorName,
              Neighborhood: item.neighborhoodName,
              Area: item.areaName,
              AreaType: item.areaTypeName,
              CheckIn: item.checkIn
            }
          })
          this.dataSource = new MatTableDataSource(this.dailyReportList);
          this.showTable = true;
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.markSelected();
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.bll.toast.presentToast(error.error?.message);
              this.isLoading = false;
              break;
            default:
              this.bll.toast.presentToast('Errors.issue-connecting-to-server');
              this.isLoading = false;
              break;
          }
        }
      }));
  }

  dateChanged(): void {
    // Do nothing
  }

  onValueChange(val: string): void {
    if (val == 'excel') {
      this.exportExcel();
    } else {
      this.exportCsv(this.headers);
    }
  }

  toggleAllSelection(): void {
    this.headers = [];
    if (this.allSelected) {
      this.select.options.forEach((item: MatOption) => {
        item.select();
        this.headers.push(item.value);
      });
    } else {
      this.select.options.forEach((item: MatOption) => item.deselect());
    }
  }

  optionClick(): void {
    let newStatus = true;
    this.select.options.forEach((item: MatOption) => {
      if (!item.selected) {
        newStatus = false;
        if (this.headers.includes(item.value)) {
          let elemIndex = this.headers.findIndex(val => val === item.value);
          this.headers.splice(elemIndex, 1);
        }
      } else {
        this.headers.push(item.value);
      }
    });
    this.headers = this.headers.filter((item, index, self) => self.indexOf(item) === index);
    this.headers.sort((a, b) => this.displayedColumns.indexOf(a) - this.displayedColumns.indexOf(b));
    this.allSelected = newStatus;
  }

  applyFilter(event: any): void {
    let filterValue: string = event.target.value;

    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
    this.dataSource.filter = filterValue;
  }

  async openSelectPopUp(event: any, isLocation: boolean) {
    if (isLocation || (this.selectedLocation && this.selectedLocation !== '')) {
      let itemsList: any[];
      if (isLocation) {
        itemsList = this.bll.locationList.map((location) => {
          return { id: location.locationId, name: location.locationName }
        });
      } else {
        itemsList = this.bll.buildingList.map((building) => {
          return { id: building.buildingId, name: building.buildingName }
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

      let data: any = await popover.onDidDismiss();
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
    let startDt = this.moment(this.startDate).format('YYYY-MM-DD');
    let endDt = this.moment(this.endDate).format('YYYY-MM-DD');
    this.getAreaUsageData(startDt, endDt, this.selectedLocation?.id, this.selectedBuilding?.id);
  }

  exportExcel(): void {
    this.isDownloading.next(true)
    let selectiveData = [];
    if (this.dataSource.filteredData.length > 0)
      selectiveData = this.dataSource.filteredData.map((obj) => { return pick(obj, this.headers) });
    else selectiveData.push(['No Records Found']);
    const workSheet = XLSX.utils.json_to_sheet(selectiveData, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    var wscols = [];
    this.headers.forEach(() => {
      wscols.push({ wch: 20 })
    })
    workSheet['!cols'] = wscols;
    XLSX.writeFile(workBook, 'Booking-Report-Anonymous.xlsx');
    this.isDownloading.next(false);
  }

  exportCsv(rows, fileTitle?): void {
    this.isDownloading.next(true);
    let selectiveData = [];
    if (this.dataSource.filteredData.length > 0)
      selectiveData = this.dataSource.filteredData.map((obj) => { return pick(obj, rows) });
    else selectiveData.push(['No Records Found']);
    const csv = this.convertToCSV(selectiveData); // support Chinese
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', fileTitle || 'Booking-Report-Anonymous.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  convertToCSV(objArray): any {
    const replacer = (_key, value) => (value === null ? '' : value); // specify how you want to handle null values here
    const header = Object.keys(objArray[0]);
    const csv = objArray.map((row) =>
      header
        .map((fieldName) => JSON.stringify(row[fieldName], replacer))
        .join(',')
    );
    csv.unshift(header.join(','));
    const csvArray = csv.join('\r\n');
    return csvArray;
  }

}
