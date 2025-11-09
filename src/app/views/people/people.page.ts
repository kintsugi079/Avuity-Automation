import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateAdapter, MAT_DATE_FORMATS, MatNativeDateModule } from '@angular/material/core';
import { MatCalendar, MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTabGroup, MatTabsModule } from '@angular/material/tabs';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { LocalizedDateAdapter } from 'src/app/services/i18n/localized-date-adapter';
import { CustomMatDatepickerIntl, DATE_FORMATS } from 'src/app/services/i18n/mat-datepicker-intl.service';
import { BasePage } from '../../commons/base.page';
import { DeviceService } from '../../services/device/device.service';
import { GroupsPage } from '../groups/groups.page';
import { CreateGroupPage } from '../modals/create-group/create-group.page';
import { DetailChangeService } from './people-details/detail-change.service';
import { DetailBll } from './people-details/detail.bll';
import { DetailPage } from './people-details/detail.page';
import { PeopleBll } from './people.bll';

@Component({
  standalone: true,
  selector: 'app-people',
  templateUrl: './people.page.html',
  styleUrls: ['./people.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSidenavModule,
    MatTabsModule,
    GroupsPage,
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
    },
    DetailBll,
    PeopleBll
  ]
})
export class PeoplePage extends BasePage implements AfterViewInit {

  @ViewChild(GroupsPage, { static: true }) child: GroupsPage;
  @ViewChild('searchBar') searchBar: ElementRef;
  @ViewChild('searchBarMobile') searchBarMobile: ElementRef;
  @ViewChild(MatTabGroup) mtGroup: MatTabGroup;

  selectedVal = 'profile';
  isMobileDevice: boolean;
  isLoading: boolean = false;
  isLoadingDetail: boolean = false;
  private timeZone: string;
  start: string;
  end: string;
  showGroups = true;
  selectedIndex;
  segmentIterate = false;

  selectedDate: Date = new Date();
  currentDrawer;


  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  constructor(
    public bll: PeopleBll,
    public dbll: DetailBll,
    private nav: NavController,
    private device: DeviceService,
    private modalController: ModalController,
    private detailChangeService: DetailChangeService
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
  }

  ngAfterViewInit(): void {
    this.bll.getSearchBar(this.searchBar, this.searchBarMobile);
  }

  onDateClick(date: Date, calendar: MatCalendar<Date>): void {
    this.selectedDate = date;
    if (this.dbll?.onDateChange) {
      this.dbll.onDateChange(this.moment(date).format('YYYY-MM-DD'));
    }
    if (calendar) {
      calendar.updateTodaysDate();
    }
  }

  onViewChanged(view: 'month' | 'year' | 'multi-year', calendar: MatCalendar<Date>) {
    if (view != 'month') {
      // force it back to year view
      calendar.currentView = 'year';
    }
  }

  watchDetailChange(): void {
    this.bll.isDrawerOpen = false;
    this.detailChangeService.followStatusChangedSubject.subscribe((_change) => {
      this.bll.getPeopleList();
    });
  }

  ionViewDidEnter(): void {
    if (!this.isMobileDevice) {
      this.onChange();
    }
    this.watchDetailChange();
    this.bll.isDrawerOpen = false;
    this.start = this.moment().format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.timeZone = this.zoneName;
    this.bll.isLoading$.subscribe(x => this.isLoading = x);
    this.dbll.isLoading$.subscribe(x => this.isLoadingDetail = x);
    this.bll.getPeopleList();
  }

  followRequest(requestId, id) {
    this.bll.followRequest(requestId, id);
    this.watchDetailChange();
  }

  segmentChanged(event: any): void {
    if (event.detail.value == 'calendar') {
      if (!this.segmentIterate) {
        this.segmentIterate = true;
        this.dbll.getBookings(this.timeZone, this.start, this.end);
      }
    }
  }

  onTabChanged(e) {
    if (this.currentDrawer && this.bll.isDrawerOpen) {
      this.currentDrawer.close();
      this.bll.isDrawerOpen = false;
    };
    this.bll.onTabChanged(e);
  }

  toggleMatDrawer(drawer, userId) {
    this.currentDrawer = drawer;
    this.selectedVal = 'profile';
    this.dbll.initData();
    this.dbll.getPeopleDetail(userId);
    if (this.bll.isDrawerOpen) {
      drawer.close();
    }
    drawer.open();
    this.bll.isDrawerOpen = true;
    this.segmentIterate = false;
  }

  closeDrawer(drawer) {
    this.bll.isDrawerOpen = false;
    drawer.close();
  }

  onChange() {
    const to = setTimeout(() => {
      if (!this.bll) {
        return;
      }
      this.bll.getSearchBar(this.searchBar, this.searchBarMobile);
      this.selectedIndex = this.bll.storage.selectedTabIndex;
      clearTimeout(to);
    }, 300);
  }

  async onPersonClicked(UserId, opts = {
    breakpoints: [0, 0.2, 0.5, 1],
    initialBreakpoint: 1.0,
    canDismiss: true,
  }) {
    const modal = await this.modalController.create({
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
    const modal = await this.modalController.create({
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
      this.nav.navigateForward('tabs/map', {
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
      this.nav.navigateForward('map', {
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
