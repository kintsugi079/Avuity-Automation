import { AfterViewInit, Component, DoCheck, ElementRef, ViewChild } from '@angular/core';
import { MatTabGroup } from '@angular/material/tabs';
import { ModalController, NavController } from '@ionic/angular';
import moment from 'moment-timezone';
import { DeviceService } from '../../services/device/device.service';
import { StorageService } from '../../services/storage/storage.service';
import { GroupsPage } from '../groups/groups.page';
import { CreateGroupPage } from '../modals/create-group/create-group.page';
import { DetailChangeService } from './people-details/detail-change.service';
import { DetailBll } from './people-details/detail.bll';
import { DetailPage } from './people-details/detail.page';
import { PeopleBll } from './people.bll';
import { CalendarOptions } from '@fullcalendar/core';

@Component({
  standalone:false,
  selector: 'app-people',
  templateUrl: './people.page.html',
  styleUrls: ['./people.page.scss'],
  providers: [DetailBll, PeopleBll]
})
export class PeoplePage implements AfterViewInit, DoCheck {

  @ViewChild(GroupsPage, { static: true }) child: GroupsPage;
  @ViewChild('searchBar') searchBar: ElementRef;
  @ViewChild('searchBarMobile') searchBarMobile: ElementRef;
  @ViewChild(MatTabGroup) mtGroup: MatTabGroup;

  // isDrawerOpen = false;
  selectedVal = 'profile';
  // drawerToggle: any;
  isMobileDevice: boolean;
  isLoading: boolean = false;
  isLoadingDetail: boolean = false;
  private _isLoadingDetail: boolean = false;
  timezone: string;
  start: string;
  end: string;
  showGroups = true;
  selectedIndex;
  segmentIterate = false;

  calendarOptions: CalendarOptions = {
    initialView: 'dayGridMonth',
    dateClick: this.handleDateClick.bind(this),
    events: [],
    // You can add more options as needed
  };

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(
    private device: DeviceService,
    private modal: ModalController,
    private storage: StorageService,
    private nav: NavController,
    private detailChangeService: DetailChangeService,
    public bll: PeopleBll,
    public dbll: DetailBll
  ) {
    this.isMobileDevice = this.device.isMobile();
  }

  ngAfterViewInit(): void {
    this.bll.getSearchBar(this.searchBar, this.searchBarMobile);
    // If bookings are loaded asynchronously, update events
    if (this.dbll && this.dbll.bookings) {
      this.setCalendarEvents();
    }
    // Removed reference to dbll.bookings$
  }

  setCalendarEvents() {
    if (this.dbll && this.dbll.bookings) {
      this.calendarOptions = {
        ...this.calendarOptions,
        events: this.dbll.bookings.map(cb => ({
          title: cb.areaName || 'General Admission',
          start: cb.StartTimeTz,
          end: cb.EndTimeTz,
          // Optionally, add more fields (id, extendedProps, etc.)
        }))
      };
    }
  }

  handleDateClick(arg: any) {
    if (this.dbll && this.dbll.onDateChange) {
      this.dbll.onDateChange(arg.dateStr);
    }
  }

  ngDoCheck(): void {
    this.isLoadingDetail = this._isLoadingDetail;
  }

  watchDetailChange() {
    this.bll.isDrawerOpen = false;
    this.detailChangeService.followStatusChangedSubject.subscribe((change) => {
      this.bll.getPeopleList();
    });
  }

  ionViewDidEnter() {
    if (!this.isMobileDevice) this.onChange();
    this.watchDetailChange();
    this.bll.isDrawerOpen = false;
    // this.bll.selectedPeopleFilter = 'All';
    this.start = moment().format('YYYY-MM-DDTHH:mm:ss');
    this.end = moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.timezone = moment.tz.guess();
    this.bll.isLoading$.subscribe(x => this.isLoading = x);
    this.dbll.isLoading$.subscribe(x => this._isLoadingDetail = x);
    this.bll.getPeopleList();
  }

  followRequest(requestId, id) {
    this.bll.followRequest(requestId, id);
    this.watchDetailChange();
  }

  segmentChanged(event) {
    if (event.detail.value === 'calendar') {
      if (!this.segmentIterate) {
        this.segmentIterate = true;
        this.dbll.getBookings(this.timezone, this.start, this.end);
      }
    }
  }

  toggleMatDrawer(drawer, userId) {
    this.selectedVal = 'profile';
    this.dbll.getPeopleDetail(userId);
    if (!this.bll.isDrawerOpen) { drawer.toggle(); };
    this.bll.isDrawerOpen = true;
    this.segmentIterate = false;
  }

  closeDrawer(drawer) {
    this.bll.isDrawerOpen = false;
    drawer.close();
  }

  onChange() {
    const to = setTimeout(() => {
      this.bll.getSearchBar(this.searchBar, this.searchBarMobile);
      this.selectedIndex = this.storage.selectedTabIndex;
      clearTimeout(to);
    }, 300);
  }

  async onPersonClicked(UserId, opts = {
    breakpoints: [0, 0.2, 0.5, 1],
    initialBreakpoint: 1.0,
    canDismiss: true,
  }) {
    const modal = await this.modal.create({
      component: DetailPage,
      ...opts,
      componentProps: {
        UserId,
        bll: this.dbll
      }
    });
    modal.onDidDismiss().then(() => {
      if (this.isMobileDevice) {
        if (this.bll.searchTerm)
          this.bll.SearchPeopleFunc(this.bll.searchTerm);
      }
    })
    modal.present();
  }

  async createGroup() {
    this.showGroups = false;
    const modal = await this.modal.create({
      component: CreateGroupPage,
      cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h' : 'sc-ion-modal-ga-web',
      componentProps: {}
    });
    modal.onDidDismiss().then(() => {
      if (this.isMobileDevice) {
        this.showGroups = true;
      }
    });
    await modal.present();
  }

  navigateToMap(booking, groupId?) {
    if (this.isMobileDevice)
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
      this.nav.navigateRoot('map',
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
