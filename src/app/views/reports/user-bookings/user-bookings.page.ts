import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { AlertController, IonicModule, NavController } from '@ionic/angular';
import { debounceTime, finalize, take } from 'rxjs';
import { ExportColumn, exportAs } from '../../../utils/export';
import { isNullOrEmpty } from '../../../utils/utils';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { BaseReport } from '../base.report';
import { MaterialModule } from './material.module';
import { UserBookingsBll } from './user-bookings.bll';
import {
  Booking,
  BookingVM,
  BookingsResponse,
  FilterParams,
  QueryParams
} from './user-bookings.model';

@Component({
  standalone: true,
  selector: 'app-user-bookings',
  templateUrl: './user-bookings.page.html',
  styleUrls: ['./user-bookings.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    NoDataFoundComponent,
    MultiSelectComponent,
    PagerComponent
  ],
  providers: [UserBookingsBll]
})
export class UserBookingsPage extends BaseReport implements OnInit {

  userFilter = new FormControl();

  buildingFilter = new FormControl();

  floorFilter = new FormControl();

  areaFilter = new FormControl();

  private filters: FilterParams = {};

  readonly extraHeaderColumns: string[] = [
    'header-start',
    'header-end',
    'header-user',
    'header-building',
    'header-floor',
    'header-area',
    'header-areaType',
    'header-amenities',
    'header-checkin',
    'header-cancelled',
    'header-isGuest',
    'header-actions'
  ];

  readonly displayedColumns: string[] = [
    'StartDateTime',
    'EndDateTime',
    'User',
    'Building',
    'Floor',
    'Area',
    'AreaType',
    'Amenities',
    'CheckIn',
    'Cancelled',
    'IsGuest',
    'Actions'
  ];

  readonly exportColumns: ExportColumn[] = [
    { name: 'Start Date / Time', key: 'StartDateTime' },
    { name: 'End Date / Time', key: 'EndDateTime' },
    { name: 'User', key: 'User' },
    { name: 'Building', key: 'Building' },
    { name: 'Floor', key: 'Floor' },
    { name: 'Area', key: 'Area' },
    { name: 'Area Type', key: 'AreaType' },
    { name: 'Amenities', key: 'Amenities' },
    { name: 'Check-In', key: 'checkin' },
    { name: 'Cancelled', key: 'cancelled' },
    { name: 'Is Guest', key: 'isGuest' }
  ];

  dataSource: MatTableDataSource<Booking>;

  startDate: Date;

  endDate: Date;

  headers: string[];

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  isLoading: boolean;

  busy: boolean;

  private exportFormat: string;

  showGuestBookingsOnly: boolean = false;

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && this.headers?.length && !!this.dataSource;
  }

  constructor(
    public bll: UserBookingsBll,
    private nav: NavController,
    private alert: AlertController
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.headers = this.exportColumns.map(x => x.key);
    const today = new Date().getTime();
    this.startDate = new Date(today);
    this.endDate = new Date(today + 2419200000);

    this.subscribeData();
    this.loadUserBookings();

    const debounce = debounceTime(200);
    this.addSubscription(this.userFilter.valueChanges
      .pipe(debounce)
      .subscribe((user: string) => {
        this.onFilter({ user });
      }));

    this.addSubscription(this.buildingFilter.valueChanges
      .pipe(debounce)
      .subscribe((building: string) => {
        this.onFilter({ building });
      }));

    this.addSubscription(this.floorFilter.valueChanges
      .pipe(debounce)
      .subscribe((floor: string) => {
        this.onFilter({ floor });
      }));

    this.addSubscription(this.areaFilter.valueChanges
      .pipe(debounce)
      .subscribe((area: string) => {
        this.onFilter({ area });
      }));
  }

  ionViewWillEnter(): void {
    super.ionViewWillEnter();
    this.loadUserBookings();
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadUserBookings();
  }

  private onFilter(param: FilterParams): void {
    const entries = Object.entries(param);
    for (const [key, value] of entries) {
      const val = (value || '').trim();
      if (isNullOrEmpty(val)) {
        delete this.filters[key];
      } else {
        this.filters[key] = val;
      }
    }
    this.loadUserBookings(true);
  }

  private loadUserBookings(reset?: boolean, isExport?: boolean): void {
    const params = new QueryParams(isExport);
    params.StartTs = this.moment(this.startDate).format('YYYY-MM-DD');
    params.EndTs = this.moment(this.endDate).format('YYYY-MM-DD');
    params.filters = this.filters;
    if (!isExport) {
      if (reset) this.pageIndex = 0;
      params.page = this.pageIndex + 1; // page is 1-based
      params.limit = this.pageSize;
    }
    this.bll.loadUserBookings(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.userBookings$
      .subscribe((result: BookingsResponse) => {
        if (this.isDestroyed) {
          return;
        }
        const response = result.response;
        const items = response?.items || [];
        if (result.isExport) {
          const data: BookingVM[] = items.map((item: any) => {
            return {
              StartDateTime: item.StartTs,
              EndDateTime: item.EndTs,
              User: item.isGuest == 1 ? item.organizer : item.username,
              Building: item.buildingName,
              Floor: item.floorName,
              Area: item.areaName,
              AreaType: item.areaTypeName,
              Amenities: item.amenities,
              checkin: item.checkin,
              cancelled: item.cancelled,
              isGuest: item.isGuest === 1 || item.isGuest === true
            };
          });
          this.doExport(data);
        } else {
          const data: Booking[] = items.map((item: any) => {
            return {
              StartDateTime: item.StartTs,
              EndDateTime: item.EndTs,
              User: item.isGuest == 1 ? item.organizer : item.username,
              Building: item.buildingName,
              Floor: item.floorName,
              Area: item.areaName,
              AreaType: item.areaTypeName,
              Amenities: item.amenities,
              gaDate: item.gadate,
              Id: item.Id,
              UID: item.UID,
              areaId: item.AreaId,
              floorId: item.FloorId,
              timeZone: item.zoneName,
              pastBooking: this.isPastBooking(item),
              checkInStatus: this.checkInStatus(item),
              isCheckedIn: item.status == 0 ? false : true,
              isCancelled: item.status == 2 ? true : false,
              checkin: item.checkin,
              cancelled: item.cancelled,
              isGuest: item.isGuest === 1 || item.isGuest === true
            };
          });
          this.totalCount = response?.totalCount;
          this.dataSource = new MatTableDataSource(data);
        }
      }));
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.userFilter.reset('', opts);
    this.buildingFilter.reset('', opts);
    this.floorFilter.reset('', opts);
    this.areaFilter.reset('', opts);
    this.filters = {};
    this.showGuestBookingsOnly = false;
    this.loadUserBookings(true);
  }

  onDateChange(): void {
    if (this.moment(this.endDate).isBefore(this.moment(this.startDate))) {
      this.bll.timeError = true;
    } else {
      this.bll.timeError = false;
      this.loadUserBookings(true);
    }
  }

  toggleGuestBookings(): void {
    this.showGuestBookingsOnly = !this.showGuestBookingsOnly;
    if (this.showGuestBookingsOnly) {
      (this.filters as any).isGuest = 1;
    } else {
      delete (this.filters as any).isGuest;
    }
    this.loadUserBookings(true);
  }

  onExport(val: string): void {
    this.exportFormat = val;
    this.loadUserBookings(false, true);
  }

  private doExport(data: BookingVM[]): void {
    exportAs(this.exportFormat, data, this.headers, 'User-Bookings');
  }

  async showConfirmDialog(areaId: string, UID: string, Id: string) {
    const alertDialog = await this.alert.create({
      header: 'Confirm Delete',
      message: 'Are you sure you want to delete this Record?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Ok',
          handler: () => {
            areaId ? this.cancelBooking(areaId, UID) : this.cancelGeneralAdmission(Id);
          }
        },
      ]
    });
    alertDialog.present();
  }

  editBooking(row: any): void {
    const areaId = row.areaId;
    const startTs = row.StartDateTime;
    const endTs = row.EndDateTime;

    const format: string = 'MM/DD/YY hh:mm A';
    const date: any = areaId ? startTs : row.gaDate;
    this.nav.navigateForward('map', {
      state: {
        areaId,
        floorId: row.floorId,
        date: this.moment(new Date(date), format).format('YYYY-MM-DD'),
        startTime: areaId ? this.moment(new Date(startTs), format).format('YYYY-MM-DDTHH:mm:ss') : null,
        endTime: areaId ? this.moment(new Date(endTs), format).format('YYYY-MM-DDTHH:mm:ss') : null,
        fromEditBooking: true,
        isGuest: row.isGuest,
        organizer: row.User,
        timeZone: row.timeZone,
        UID: row.UID,
        generalAdmissionId: row.Id
      }
    });
  }

  private isPastBooking(item: any): boolean {
    const currentTime = this.moment().tz(item.zoneName).format('YYYY-MM-DDTHH:mm:ss');
    const endTime = this.moment(item.EndTs, 'MM/DD/YY hh:mm A').format('YYYY-MM-DDTHH:mm:ss');
    return item.UID ? this.moment(endTime).tz(item.zoneName).isBefore(this.moment(currentTime))
      : this.moment(item.gadate).startOf('day').isBefore(this.moment(currentTime).startOf('day'));
  }

  private checkInStatus(item: any): boolean {
    const format: string = 'MM/DD/YY hh:mm A';
    const startDate = this.moment(item.StartTs, format).format('YYYY-MM-DD');
    const currentTime = this.moment().tz(item.zoneName).format('YYYY-MM-DDTHH:mm:ss');
    const endTime = this.moment(item.EndTs, format).format('YYYY-MM-DDTHH:mm:ss');
    if (startDate === this.moment().tz(item.zoneName).format('YYYY-MM-DD')
      && this.moment(currentTime).isBefore(this.moment(endTime)) && item.status == 0) {
      return true;
    }
    return false;
  }

  checkIn(areaId: string, UID: string, Id: string, floorId: string): void {
    if (areaId) {
      this.bookingCheckIn(areaId, UID);
    } else {
      this.generalAdmissionCheckIn(floorId, Id);
    }
  }

  private bookingCheckIn(areaId: string, UID: string): void {
    const formData = new FormData();
    formData.append('areaId', areaId);
    formData.append('UID', UID);
    const url: string = 'booking/check-in';
    this.busy = true;
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.bll.toast.presentToast('You have checked-in successfully', 1000, 'success');
            this.loadUserBookings();
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.bll.toast.presentToast(error.error?.message);
              break;
            default:
              this.bll.toast.presentToast('Errors.issue-connecting-to-server', 1000);
              break;
          }
        }
      }));
  }

  private generalAdmissionCheckIn(floorId: string, generalAdmissionID: string): void {
    const formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('Id', generalAdmissionID);
    const url: string = 'booking/general-admission-check-in';
    this.busy = true;
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.bll.toast.presentToast('You have checked-in successfully', 1000, 'success');
            this.loadUserBookings();
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.bll.toast.presentToast(error.error?.message);
              break;
            default:
              this.bll.toast.presentToast('Errors.issue-connecting-to-server', 1000);
              break;
          }
        }
      }));
  }

  private cancelBooking(areaId: string, UID: string): void {
    const formData = new FormData();
    formData.append('areaId', areaId);
    formData.append('UID', UID);
    const url: string = 'booking/delete-event';
    this.busy = true;
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.bll.toast.presentToast('Booking has been deleted successfully', 1000, 'success');
            this.loadUserBookings();
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.bll.toast.presentToast(error.error?.message);
              break;
            default:
              this.bll.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }
      }));
  }

  private cancelGeneralAdmission(generalAdmissionID: string): void {
    const formData = new FormData();
    formData.append('Id', generalAdmissionID);
    const url: string = 'booking/delete-general-admission';
    this.busy = true;
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.bll.toast.presentToast('Booking has been deleted successfully', 1000, 'success');
          }
          this.loadUserBookings();
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.bll.toast.presentToast(error.error?.message);
              break;
            default:
              this.bll.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }
      }));
  }

}
