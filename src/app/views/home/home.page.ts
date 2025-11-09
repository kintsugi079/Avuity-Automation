import { CommonModule } from '@angular/common';
import { Component, inject, Injector, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { BarcodeScanner } from '@awesome-cordova-plugins/barcode-scanner/ngx';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { DeviceService } from 'src/app/services/device/device.service';
import { BasePage } from '../../commons/base.page';
import { DayMonthTranslateService } from '../../services/i18n/day-month-translate.service';
import { MapBll } from '../map/map.bll';
import { AlertPage } from '../modals/alert/alert.page';
import { BookingInfoPage } from '../modals/booking-info/booking-info.page';
import { ReserveBookingPage } from '../modals/reserve-booking/reserve-booking.page';
import { ViewMembersPageModule } from '../modals/view-members/view-members.module';
import { ViewMembersPage } from '../modals/view-members/view-members.page';
import { HomeBll } from './home.bll';
import { Booking, BookingData, CommunityFeed, CommunityGroup, Favorite, Feed, GeneralAdmission } from './home.model';

export const barcodeScannerFactory = () => {
  const device = inject(DeviceService);
  return device.isMobile() ? new BarcodeScanner() : null;
};

export const mapBllFactory = (injector: Injector) => {
  const device = inject(DeviceService);
  return device.isMobile() ? null : new MapBll(injector);
};

@Component({
  standalone: true,
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatIconModule,
    TranslateModule,
    ViewMembersPageModule
  ],
  providers: [
    {
      provide: BarcodeScanner,
      useFactory: barcodeScannerFactory
    },
    {
      provide: MapBll,
      useFactory: mapBllFactory,
      deps: [Injector]
    },
    HomeBll
  ]
})
export class HomePage extends BasePage implements OnInit {

  isMobileDevice: boolean;

  isLoading: boolean = true;

  isFavoritesLoading: boolean;

  bookingData: BookingData;

  uniqueFeed: Map<string, Map<string, Feed[]>>;

  communityFeed: CommunityFeed;

  communityGroups: CommunityGroup[] = [];

  generalAdmissions: GeneralAdmission[] = [];

  favorites: Favorite[] = [];

  allBookings: Booking[] = [];

  recentBookings: Booking[] = [];

  dates: string[] = [];

  start: string;

  location: any;

  building: any;

  floor: any;

  areaId: number = null;

  userName: string;

  isScanSpace: boolean = true;

  isGeneralAdmission: boolean = true;

  selectedSegment: string = 'bookings';

  selectedSegmentWeb: string = 'all';

  dmts: DayMonthTranslateService;

  private qr: BarcodeScanner;

  private mapBll: MapBll;

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  get alertCount(): string {
    return this.bll.alert.alertCount;
  }

  constructor(
    public bll: HomeBll,
    private nav: NavController,
    private device: DeviceService,
    private modalController: ModalController
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
    if (this.isMobileDevice) {
      this.qr = inject(BarcodeScanner);
      this.dmts = inject(DayMonthTranslateService);
    } else {
      this.mapBll = inject(MapBll);
    }
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.dates$.subscribe(x => this.dates = x));
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.favorites$.subscribe(x => this.favorites = x));
    this.addSubscription(this.bll.uniqueFeed$.subscribe(x => this.uniqueFeed = x));
    this.addSubscription(this.bll.allBookings$.subscribe(x => this.allBookings = x));
    this.addSubscription(this.bll.bookingData$.subscribe(x => this.bookingData = x));
    this.addSubscription(this.bll.communityFeed$.subscribe(x => this.communityFeed = x));
    this.addSubscription(this.bll.recentBookings$.subscribe(x => this.recentBookings = x));
    this.addSubscription(this.bll.communityGroups$.subscribe(x => this.communityGroups = x));
    this.addSubscription(this.bll.generalAdmissions$.subscribe(x => this.generalAdmissions = x));
    this.addSubscription(this.bll.isFavoritesLoading$.subscribe(x => this.isFavoritesLoading = x));

    if (this.isMobileDevice) {
      this.subscribeAreaDetails();
    } else {
      this.addSubscription(this.mapBll.pageRefresh$.subscribe(() => {
        if (this.isDestroyed) {
          return;
        }
        this.updateHome();
      }), 'pageRefreshSub');
    }

    this.bll.storage.getAccessRole().then((access: any) => {
      if (!access.BOOKING?.includes('generalBuidlingCheckIn')) {
        this.isGeneralAdmission = false;
      }
    });
  }

  ionViewWillEnter(): void {
    super.ionViewWillEnter();
    this.updateHome();
  }

  private async updateHome(): Promise<void> {

    const user = await this.bll.storage.getUser();
    this.userName = user?.firstName || '';

    const start = this.moment().format('YYYY-MM-DDTHH:mm:ss');
    const end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.start = start;

    this.bll.getHomeData(start, end).then(() => {
      if (!this.isMobileDevice) {
        this.getMap();
      }
    });

    if (this.isMobileDevice) {
      const locationId = +this.bll.route.snapshot.paramMap.get('location');
      if (locationId && locationId != -1) {
        this.openMasterCheckIn(locationId);
      }
    }

    if (user) {
      this.bll.alert.getAlertCount();
    }
  }

  private subscribeAreaDetails(): void {
    this.addSubscription(this.bll.areaDetails$.subscribe((data: any) => {
      if (this.isDestroyed) {
        return;
      }
      const a = data?.data;
      if (a) {
        // check if valid area id
        // this.UID = a.UID;
        const o365Name = a.o365_name;
        if (!o365Name) {
          this.areaId = null;
          this.bll.toast.presentToast('Errors.area-not-allowed');
        } else {
          this.bll.storage.getUser().then((user: any) => {
            switch (user.utype) {
              case 'internal':
                if (!o365Name) {
                  this.areaId = null;
                  this.bll.toast.presentToast('Errors.area-not-bookable');
                } else if (isNaN(o365Name)) {
                  if (o365Name.includes('google.com')) {
                    this.areaId = null;
                    this.bll.toast.presentToast('Errors.login-via-google');
                  } else if (!o365Name.includes('google.com')) {
                    this.areaId = null;
                    this.bll.toast.presentToast('Errors.login-via-office365');
                  } else {
                    this.areaId = null;
                    this.bll.toast.presentToast('Errors.area-not-bookable');
                  }
                } else {
                  this.bookingInfoScanSpace(this.areaId);
                }
                break;

              case 'okta':
              case 'office365':
                if (!o365Name) {
                  this.areaId = null;
                  this.bll.toast.presentToast('Errors.area-not-bookable');
                } else if (isNaN(o365Name)) {
                  if (o365Name.includes('google.com')) {
                    this.areaId = null;
                    this.bll.toast.presentToast('Errors.login-via-google');
                  } else if (!o365Name.includes('google.com')) {
                    this.bookingInfoScanSpace(this.areaId);
                  }
                } else {
                  this.bookingInfoScanSpace(this.areaId);
                }
                break;

              case 'google':
                if (!o365Name) {
                  this.areaId = null;
                  this.bll.toast.presentToast('Errors.area-not-bookable');
                } else if (isNaN(o365Name)) {
                  if (o365Name.includes('google.com')) {
                    this.bookingInfoScanSpace(this.areaId);
                  } else if (!o365Name.includes('google.com')) {
                    this.areaId = null;
                    this.bll.toast.presentToast('Errors.login-via-office365');
                  }
                } else {
                  this.bookingInfoScanSpace(this.areaId);
                }
                break;

              default:
                break;
            }
          });
        }
      }
    }), 'areaDetailsSub');
  }

  scan(): void {
    this.qr.scan({ disableSuccessBeep: true }).then(barcodeData => {
      if (barcodeData.format == 'QR_CODE') {
        let entryId: any;
        if (barcodeData.text) {
          if (barcodeData.text.search('MQR-') != -1) {
            const locationId = +barcodeData.text.split('MQR-')[1];
            this.openMasterCheckIn(locationId);
          } else if (barcodeData.text.search('WF-') != -1) {
            entryId = +barcodeData.text.split('WF-')[1];
            this.navigateToWayFinder(entryId);
          } else if (barcodeData.text.search('wayfinder-route') != -1) {
            const url: string = barcodeData.text.split('wayfinder-route/')[1];
            if (url.includes('/')) {
              entryId = url.split('/')[0]
            } else {
              entryId = url;
            }
            this.navigateToWayFinder(entryId);
          } else if (!isNaN(+barcodeData.text)) {
            this.areaId = +barcodeData.text;
            this.checkIfValidAreaId();
          } else {
            this.areaId = null;
            this.bll.toast.presentToast('Scan-QR.messages.QR-validation-check');
          }
        } else {
          this.areaId = null;
          this.bll.toast.presentToast('Scan-QR.messages.QR-code-check');
        }
      }
    }).catch(() => {
      this.areaId = null;
      this.bll.toast.presentToast('Scan-QR.messages.initiating-QR-error');
    });
  }

  // redirect to wayfinder route
  navigateToWayFinder(entryId: any): void {
    this.nav.navigateForward('tabs/wayfinder-route', {
      state: {
        entryId: +entryId
      }
    })
  }

  private async bookingInfoScanSpace(areaId: any): Promise<any> {
    const modal = await this.modalController.create({
      component: BookingInfoPage,
      cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h' : 'sc-ion-modal-web',
      componentProps: {
        isScanSpace: true,
        areaId: areaId
      }
    });
    modal.onDidDismiss().then((data) => {
      if (data.data?.isChanged) {
        this.updateHome();
      }
    });
    await modal.present();
  }

  private checkIfValidAreaId(): void {
    this.bll.loadAreaDetails(this.areaId);
  }

  async openReserveAreaModal(): Promise<any> {
    const modal = await this.modalController.create({
      component: ReserveBookingPage,
      breakpoints: [0, 0.2, 0.5, 1],
      initialBreakpoint: 1.0,
      cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h' : 'sc-ion-modal-ga-web',
      componentProps: {
        areaId: this.areaId
      }
    });
    modal.onDidDismiss().then((data) => {
      if (data?.data) {
        this.updateHome();
      } else {
        this.areaId = null;
      }
    });
    return await modal.present();
  }

  private openMasterCheckIn(locationId: any): void {
    this.bll.masterCheckIn(locationId);
  }

  private getMap(): void {
    this.bll.storage.getMapFound().then((mapFound: any) => {
      if (!mapFound) {
        return;
      }
      this.bll.storage.getBuildingFloor().then((res: any) => {
        if (res && this.mapBll) {
          this.location = res.location;
          this.building = res.building;
          this.floor = res.floor;
          const floorId = this.floor.floorId;
          const month = this.moment(this.start).month() + 1;
          this.mapBll.getBookingRestrictions(floorId, month, this.start).then((date: any) => {
            if (this.isDestroyed) {
              return;
            }
            if (date) {
              this.start = date;
            }
            const startDate = this.moment(this.start).format('YYYY-MM-DD');
            this.mapBll.getMapData(floorId, startDate, null, null, 'home-map-container');
          });
        }
      });
    });
  }

  refreshMap(): void {
    if (!this.mapBll) {
      return;
    }
    this.mapBll.refreshMap();
  }

  async removeFavorite(areaId: string): Promise<void> {
    await this.bll.removeFavorite(areaId).then(() => {
      this.updateHome();
    });
  }

  navigateToMapFromFavorites(fav: any): void {
    const route = this.isMobileDevice ? 'tabs/map' : 'map';
    this.nav.navigateForward(route, {
      state: {
        buldingId: fav.BuildingId,
        floorId: fav.FloorId,
        favorites: [fav],
        date: this.moment().format('YYYY-MM-DD'),
        fromFavorites: fav.AreaId ? true : false
      }
    });
  }

  navigateToMapFromBookings(booking: any): void {
    const route = this.isMobileDevice ? 'tabs/map' : 'map';
    const st = this.moment(booking.startDateTime).utc().tz(booking.timeZone);
    const et = this.moment(booking.endDateTime).utc().tz(booking.timeZone);
    this.nav.navigateForward(route, {
      state: {
        buldingId: booking.BuildingId,
        floorId: booking.FloorId,
        areaId: booking.areaId,
        UID: booking.UID,
        date: st.format('YYYY-MM-DD'),
        startTime: st.format('YYYY-MM-DDTHH:mm:ss'),
        endTime: et.format('YYYY-MM-DDTHH:mm:ss'),
        bookings: [booking],
        fromBookings: (booking.areaId || booking.Id) ? true : false
      }
    });
  }

  navigateToMapFromViewMap(booking: any): void {
    const route = this.isMobileDevice ? 'tabs/map' : 'map';
    this.nav.navigateForward(route, {
      state: {
        floorId: booking.FloorId,
        fromViewMap: true
      }
    });
  }

  navigateToMap(date: any, booking: any, groupId?: any): void {
    const route = this.isMobileDevice ? 'tabs/map' : 'map';
    this.nav.navigateForward(route, {
      state: {
        floorId: booking.FloorId,
        groupId: groupId,
        userId: booking.UserId,
        date: booking.AreaId ? this.moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DD') : date,
        startTime: booking.AreaId ? this.moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
        endTime: booking.AreaId ? this.moment(booking.EndTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
        fromCommunity: booking.AreaId ? true : false,
        isFromCommunityGA: booking.AreaId ? false : true
      }
    });
  }

  async viewMembers(members: any): Promise<any> {
    const modal = await this.modalController.create({
      component: ViewMembersPage,
      cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h' : '',
      componentProps: {
        feedGroupMembers: members
      }
    });
    await modal.present();
  }

  async bookingInfo(booking: any): Promise<any> {
    const modal = await this.modalController.create({
      component: BookingInfoPage,
      cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h' : 'sc-ion-modal-web',
      backdropDismiss: false,
      componentProps: {
        myBooking: booking,
        isGeneralAdmission: this.isGeneralAdmission
      }
    });
    modal.onDidDismiss().then((data: any) => {
      if (data.data?.isChanged) {
        this.updateHome();
      }
    });
    await modal.present();
  }

  async reserveFavorite(favorite: any): Promise<any> {
    const modal = await this.modalController.create({
      component: ReserveBookingPage,
      //cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h : 'sc-ion-modal-ga-web,
      breakpoints: [0, 0.2, 0.5, 1],
      initialBreakpoint: 1.0,
      backdropDismiss: false,
      canDismiss: true,
      componentProps: {
        areaId: favorite.AreaId,
        floorId: favorite.FloorId,
        source: 'favorite'
      }
    });
    modal.onDidDismiss().then((data) => {
      if (!data.data) {
        this.updateHome();
      }
    });
    await modal.present();
  }

  async openAlerts(): Promise<any> {
    this.bll.alert.resetAlertCount();
    const modal = await this.modalController.create({
      component: AlertPage
    });
    await modal.present();
  }

}
