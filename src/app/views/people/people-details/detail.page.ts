import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateAdapter, MAT_DATE_FORMATS, MatNativeDateModule } from '@angular/material/core';
import { MatCalendar, MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { BaseMoment } from '../../../commons/base.moment';
import { DeviceService } from '../../../services/device/device.service';
import { LocalizedDateAdapter } from '../../../services/i18n/localized-date-adapter';
import { CustomMatDatepickerIntl, DATE_FORMATS } from '../../../services/i18n/mat-datepicker-intl.service';
import { StorageService } from '../../../services/storage/storage.service';
import { DetailBll } from './detail.bll';

@Component({
  standalone: true,
  selector: 'app-people-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatDatepickerModule,
    MatNativeDateModule,
    TranslateModule
  ],
  providers: [
    {
      provide: DateAdapter,
      useClass: LocalizedDateAdapter
    },
    {
      provide: MAT_DATE_FORMATS,
      useValue: DATE_FORMATS
    },
    {
      provide: MatDatepickerIntl,
      useClass: CustomMatDatepickerIntl
    }
  ]
})
export class DetailPage extends BaseMoment implements OnInit {

  @Input() UserId: any;
  @Input() bll: DetailBll;

  @ViewChild(MatCalendar) calendar!: MatCalendar<Date>;

  isMobileDevice: boolean;
  selectedVal = 'profile';
  imageBaseURL: string;
  private timeZone: string;
  start: string;
  end: string;
  segmentIterate = false;

  isLoading$: Observable<boolean>;

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(
    private nav: NavController,
    private device: DeviceService,
    private storage: StorageService,
    private modalController: ModalController
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$;
    this.bll.getPeopleDetail(this.UserId);
    this.start = this.moment().format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.timeZone = this.zoneName;
  }

  closeModal() {
    this.modalController.dismiss();
    this.segmentIterate = false;
  }

  segmentChanged(event) {

    if (event.detail.value === "calendar") {
      if (!this.segmentIterate) {
        this.segmentIterate = true;
        this.bll.getBookings(this.timeZone, this.start, this.end);
      }
    }
  }

  onDateClick(date: Date): void {
    this.bll.onDateChange(date);
    if (this.calendar) {
      this.calendar.updateTodaysDate();
    }
  }

  onViewChanged(view: 'month' | 'year' | 'multi-year'): void {
    if (view != 'month') {
      this.calendar.currentView = 'year';
    }
  }

  navigateToMap(booking, groupId?) {
    this.modalController.dismiss();
    if (this.device.isMobile())
      this.nav.navigateForward('tabs/map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.AreaId ? this.moment(booking.StartTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date,
            userId: booking.UserId,
            groupId: groupId,
            startTime: booking.AreaId ? this.moment(booking.StartTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.AreaId ? this.moment(booking.EndTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromCommunity: booking.AreaId ? true : false,
            isFromCommunityGA: booking.AreaId ? false : true,
          }
        });
    else
      this.nav.navigateForward('map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.AreaId ? this.moment(booking.StartTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date,
            userId: booking.UserId,
            groupId: groupId,
            startTime: booking.AreaId ? this.moment(booking.StartTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.AreaId ? this.moment(booking.EndTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromCommunity: booking.AreaId ? true : false,
            isFromCommunityGA: booking.AreaId ? false : true
          }
        });
  }
}
