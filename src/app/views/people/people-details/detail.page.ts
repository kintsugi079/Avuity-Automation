import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ModalController, NavController } from '@ionic/angular';
import moment from 'moment-timezone';
import { Observable } from 'rxjs';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';
import { DetailBll } from './detail.bll';
import { MatCalendar } from '@angular/material/datepicker';

@Component({
  standalone: false,
  selector: 'app-people-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss']
})
export class DetailPage implements OnInit {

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
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$;
    this.bll.getPeopleDetail(this.UserId);
    this.start = moment().format('YYYY-MM-DDTHH:mm:ss');
    this.end = moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.timeZone = moment.tz.guess();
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

  onDateClick(date: Date) {
    console.log(date);
    const clickedDate = moment(date).format('YYYY-MM-DD');
    this.bll.onDateChange(clickedDate);
     if (this.calendar) {
      this.calendar.updateTodaysDate();
    }
  }

  onViewChanged(view: 'month' | 'year' | 'multi-year') {
    if (view !== 'month') {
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
            date: booking.AreaId ? moment(booking.StartTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date,
            userId: booking.UserId,
            groupId: groupId,
            startTime: booking.AreaId ? moment(booking.StartTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.AreaId ? moment(booking.EndTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromCommunity: booking.AreaId ? true : false,
            isFromCommunityGA: booking.AreaId ? false : true,
          }
        });
    else
      this.nav.navigateForward('map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.AreaId ? moment(booking.StartTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date,
            userId: booking.UserId,
            groupId: groupId,
            startTime: booking.AreaId ? moment(booking.StartTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.AreaId ? moment(booking.EndTimeTz).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromCommunity: booking.AreaId ? true : false,
            isFromCommunityGA: booking.AreaId ? false : true
          }
        });
  }

}
