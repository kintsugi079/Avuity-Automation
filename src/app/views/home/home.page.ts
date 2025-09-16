import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';
import { BarcodeScanner } from '@awesome-cordova-plugins/barcode-scanner/ngx';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { BasePage } from '../../commons/base.page';
import { AlertService } from '../../services/alerts/alerts.service';
import { DeviceService } from '../../services/device/device.service';
import { DayMonthTranslateService } from '../../services/i18n/day-month-translate.service';
import { ToastService } from '../../services/toast/toast.service';
import { MapBll } from '../map/map.bll';
import { AlertPage } from '../modals/alert/alert.page';
import { BookingInfoPageModule } from '../modals/booking-info/booking-info.module';
import { BookingInfoPage } from '../modals/booking-info/booking-info.page';
import { ReserveBookingPageModule } from '../modals/reserve-booking/reserve-booking.module';
import { ReserveBookingPage } from '../modals/reserve-booking/reserve-booking.page';
import { ViewMembersPageModule } from '../modals/view-members/view-members.module';
import { ViewMembersPage } from '../modals/view-members/view-members.page';
import { HomeBll } from './home.bll';
import { Booking, CommunityFeed, Favorite, Feed, GeneralAdmission, Group, Home } from './home.model';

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
    BookingInfoPageModule,
    ViewMembersPageModule,
    ReserveBookingPageModule
  ],
  providers: [BarcodeScanner, MapBll, HomeBll]
})
export class HomePage extends BasePage implements OnInit {

  isMobileDevice: boolean;
  selectedSegment: string = 'bookings';
  userName$: Observable<string>;
  start: string;
  end: string;
  private timeZone: string;
  selectedSegmentWeb: string = 'all';

  isLoading$: Observable<boolean>;
  isFavoritesLoading$: Observable<boolean>;
  home$: Observable<Home>;

  favorites: Favorite[];
  recentBookings: Booking[];

  allBookings$: Observable<Booking[]>;
  generalAdmissions$: Observable<GeneralAdmission[]>;
  communityFeed$: Observable<CommunityFeed>;
  communityGroups$: Observable<Group[]>;
  areaDetails$: Observable<any>;
  uniqueFeed$: Observable<Map<string, Map<string, Feed[]>>>;
  datesList$: Observable<string[]>;

  location: any;
  building: any;
  floor: any;
  areaId: number = null;
  locationId: number;
  UID: any;

  // WayFinder Variables
  entryId: any;

  isScanSpace: boolean = true;

  isGeneralAdmission: boolean = true;

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  get alertCount(): string {
    return this.alert.alertCount;
  }

  constructor(
    public dmts: DayMonthTranslateService,
    private modalController: ModalController,
    private device: DeviceService,
    private route: ActivatedRoute,
    private alert: AlertService,
    private toast: ToastService,
    private qr: BarcodeScanner,
    private nav: NavController,
    private mapBll: MapBll,
    public bll: HomeBll
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.initHome();
    if (this.isMobileDevice) {
      this.areaDetails$ = this.bll.areaDetails$;
      this.getAreaDetailsSubscription();
    }
    this.addSubscription(this.mapBll.pageRefresh$.subscribe(() => {
      if (this.isDestroyed) {
        return;
      }
      this.initHome();
      this.ionViewWillEnter();
    }), 'pageRefreshSub');
  }

  async ionViewWillEnter(): Promise<void> {
    if (this.isMobileDevice) {
      this.locationId = +this.route.snapshot.paramMap.get('location');
      if (this.locationId && this.locationId !== -1) {
        this.openMasterCheckIn(this.locationId);
      }
      this.isLoading$ = this.bll.isLoading$;
      this.isFavoritesLoading$ = this.bll.isFavoritesLoading$;
      this.home$ = this.bll.home$;

      this.addSubscription(this.bll.favorites$.subscribe(x => this.favorites = x));
      this.addSubscription(this.bll.recentBookings$.subscribe(x => this.recentBookings = x));

      this.allBookings$ = this.bll.allBookings$;
      this.generalAdmissions$ = this.bll.generalAdmissions$;
      this.communityFeed$ = this.bll.communityFeed$;
      this.communityGroups$ = this.bll.communityGroups$;
      this.uniqueFeed$ = this.bll.uniqueFeed$;
      this.datesList$ = this.bll.dates$;
      this.userName$ = this.bll.userName$;
      this.start = this.moment().format('YYYY-MM-DDTHH:mm:ss');
      this.end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
      this.timeZone = this.zoneName;
      this.bll.getHomeData(this.start, this.end, this.timeZone);
    }
    const user = await this.bll.storage.getUser();
    user && this.alert.getAlertCount();
  }

  getAreaDetailsSubscription() {
    this.addSubscription(this.areaDetails$.subscribe((data) => {
      if (this.isDestroyed) {
        return;
      }
      if (data?.data) {
        //check if valid area id
        this.UID = data.data.UID;
        if (!data.data.o365_name) {
          this.areaId = null;
          this.toast.presentToast('Errors.area-not-allowed', 4000);
        }
        else {
          this.bll.storage.getUser().then((user: any) => {
            let a = data.data;
            switch (user.utype) {
              case 'internal':
                if (!a.o365_name) {
                  this.areaId = null;
                  this.toast.presentToast('Errors.area-not-bookable', 4000);
                } else if (isNaN(a.o365_name)) {
                  if (a.o365_name.includes('google.com')) {
                    this.areaId = null;
                    this.toast.presentToast('Errors.login-via-google', 4000);
                  } else if (!a.o365_name.includes('google.com')) {
                    this.areaId = null;
                    this.toast.presentToast('Errors.login-via-office365', 4000);
                  } else {
                    this.areaId = null;
                    this.toast.presentToast('Errors.area-not-bookable', 4000);
                  }
                } else {
                  this.bookingInfoScanSpace(this.areaId);
                }
                break;
              case 'office365':
              case 'okta':
                if (!a.o365_name) {
                  this.areaId = null;
                  this.toast.presentToast('Errors.area-not-bookable', 4000);
                } else if (isNaN(a.o365_name)) {
                  if (a.o365_name.includes('google.com')) {
                    this.areaId = null;
                    this.toast.presentToast('Errors.login-via-google', 4000);
                  } else if (!a.o365_name.includes('google.com')) {
                    this.bookingInfoScanSpace(this.areaId);
                  }
                } else {
                  this.bookingInfoScanSpace(this.areaId);
                }
                break;
              case 'google':
                if (!a.o365_name) {
                  this.areaId = null;
                  this.toast.presentToast('Errors.area-not-bookable', 4000);
                } else if (isNaN(a.o365_name)) {
                  if (a.o365_name.includes('google.com')) {
                    this.bookingInfoScanSpace(this.areaId);
                  } else if (!a.o365_name.includes('google.com')) {
                    this.areaId = null;
                    this.toast.presentToast('Errors.login-via-office365', 4000);
                  }
                } else {
                  this.bookingInfoScanSpace(this.areaId);
                }
                break;
            }
          });
        }
      }
    }), 'areaDetailSub');
  }

  scan() {
    this.qr.scan({
      disableSuccessBeep: true,
    }).then(barcodeData => {
      if (barcodeData.format === 'QR_CODE')
        if (barcodeData.text)
          if (barcodeData.text.search('MQR-') != -1) {
            this.locationId = +barcodeData.text.split("MQR-")[1];
            this.openMasterCheckIn(this.locationId);
          } else if (barcodeData.text.search('WF-') != -1) {
            this.entryId = +barcodeData.text.split("WF-")[1];
            this.navigateToWayFinder(this.entryId);
          } else if (barcodeData.text.search('wayfinder-route') != -1) {
            const url: string = barcodeData.text.split('wayfinder-route/')[1];
            if (url.includes('/')) {
              this.entryId = url.split('/')[0]
            } else {
              this.entryId = url
            }
            this.navigateToWayFinder(this.entryId);
          } else if (!isNaN(+barcodeData.text)) {
            this.areaId = +barcodeData.text;
            this.checkIfValidAreaID();
          } else {
            this.areaId = null;
            this.toast.presentToast('Scan-QR.messages.QR-validation-check', 2000);
            // this.scan();
          }
        else {
          this.areaId = null;
          this.toast.presentToast('Scan-QR.messages.QR-code-check', 2000);
          // this.scan();
        }
    }).catch(() => {
      this.areaId = null;
      this.toast.presentToast('Scan-QR.messages.initiating-QR-error', 2000);
    });
  }

  // redirect to wayfinder route
  navigateToWayFinder(entryId) {
    this.nav.navigateForward('tabs/wayfinder-route', {
      state: {
        entryId: +entryId
      }
    })
  }

  async bookingInfoScanSpace(areaId: any): Promise<any> {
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
        this.ionViewWillEnter();
        this.initHome();
      }
    });
    await modal.present();
  }

  async checkIfValidAreaID() {
    this.bll.getAreaDetails(this.areaId);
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
      if (data.data) {
        this.initHome();
        this.ionViewWillEnter();
      } else {
        this.areaId = null;
      }
    });
    return await modal.present();
  }

  async openMasterCheckIn(locationID) {
    this.bll.masterCheckIn(locationID);
  }

  private initHome(): void {
    this.bll.getUserName();

    this.bll.storage.getAccessRole().then((access: any) => {
      if (!access.BOOKING?.includes('generalBuidlingCheckIn')) {
        this.isGeneralAdmission = false;
      }
    })

    if (!this.isMobileDevice) {
      this.isLoading$ = this.bll.isLoading$;
      this.isFavoritesLoading$ = this.bll.isFavoritesLoading$;
      this.home$ = this.bll.home$;

      this.addSubscription(this.bll.favorites$.subscribe(x => this.favorites = x));
      this.addSubscription(this.bll.recentBookings$.subscribe(x => this.recentBookings = x));

      this.allBookings$ = this.bll.allBookings$;
      this.generalAdmissions$ = this.bll.generalAdmissions$;
      this.communityFeed$ = this.bll.communityFeed$;
      this.communityGroups$ = this.bll.communityGroups$;
      this.uniqueFeed$ = this.bll.uniqueFeed$;
      this.datesList$ = this.bll.dates$;
      this.userName$ = this.bll.userName$;

      this.start = this.moment().format('YYYY-MM-DDTHH:mm:ss');
      this.end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
      this.timeZone = this.zoneName;
      this.bll.getHomeData(this.start, this.end, this.timeZone).then(() => {
        this.getMap();
      });
    }
  }

  private getMap(): void {
    this.bll.storage.getMapFound().then((mapFound: any) => {
      if (mapFound) {
        this.bll.storage.getBuildingFloor().then((res: any) => {
          if (res) {
            this.location = res.location;
            this.building = res.building;
            this.floor = res.floor;
            const month = this.moment(this.start).month() + 1;
            this.mapBll.getBookingRestrictions(this.floor.floorId, null, month, this.start).then((date: any) => {
              if (this.isDestroyed) {
                return;
              }
              if (date) {
                this.start = date;
              }
              if (this.mapBll) {
                const date = this.moment(this.start).format('YYYY-MM-DD');
                this.mapBll.getMapData(this.floor.floorId, date, null, null, 'home-map-container');
              }
            });
          }
        });
      }
    });
  }

  refreshMap(): void {
    if (!this.mapBll) {
      return;
    }
    this.mapBll.refreshMap();
  }

  async removeFavorite(areaId: string) {
    await this.bll.removeFavorite(areaId).then(() => {
      this.ionViewWillEnter();
      this.initHome();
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

  navigateToMapfromViewMap(booking: any): void {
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
        this.ionViewWillEnter();
        this.initHome();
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
        this.ionViewWillEnter();
        this.initHome();
      }
    });
    await modal.present();
  }

  async openAlerts(): Promise<any> {
    this.alert.refreshAlertCount();
    const modal = await this.modalController.create({
      component: AlertPage
    });
    await modal.present();
  }

}
