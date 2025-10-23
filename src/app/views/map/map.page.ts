import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AlertController, IonicModule, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { CountdownComponent, CountdownModule } from 'ngx-countdown';
import { take } from 'rxjs';
import { BasePage } from '../../commons/base.page';
import { TimeRange } from '../../commons/dates';
import { Organizer } from '../../commons/organizer';
import { AlertService } from '../../services/alerts/alerts.service';
import { DeviceService } from '../../services/device/device.service';
import { DayMonthTranslateService } from '../../services/i18n/day-month-translate.service';
import { SystemService } from '../../services/system/system.service';
import { EmergencyPersonnel, emergencyPersonnels } from '../admin/system/users/users.model';
import { GeneralAdmissionPage } from './general-admission/general-admission.page';
import { MapDetailsComponent } from './map-details/map-details.component';
import { MapFiltersPage } from './map-filters/map-filters.page';
import { MapPageRoutingModule } from './map-routing.module';
import { MapBll } from './map.bll';
import { Amenity, AreaType, Neighborhood } from './map.model';

@Component({
  standalone: true,
  selector: 'app-map',
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
  imports: [
    CommonModule,
    IonicModule,

    // Material
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatMenuModule,
    // Material

    CountdownModule,
    TranslateModule,
    MapPageRoutingModule
  ],
  providers: [MapBll]
})
export class MapPage extends BasePage {

  @ViewChild('cd', { static: false }) private countdown: CountdownComponent;

  isMobileDevice: boolean;

  isRealMobile: boolean;

  isLoading: boolean = true;

  isFiltersLoading: boolean;

  private selectedFilter: string;

  private editAreaId: any;

  private floorId: string;

  date = new Date();

  startTime: string;

  endTime: string;

  isGeneralAdmission: boolean = true;

  private fromFavorites: boolean;

  private fromBookings: boolean;

  private fromCalendar: boolean;

  private isFromCommunity: boolean;

  private isFromCommunityGA: boolean;

  private fromEditBooking: boolean;

  private fromViewMap: boolean;

  noFloorSelected: boolean = false;

  isAreaTypeFilter: boolean = false;

  isAmenitiesFilter: boolean = false;

  isCapacityFilter: boolean = false;

  private selectedAmenities: Amenity[];

  private updatedAmenities: Amenity[];

  private selectedAreaTypes: AreaType[];

  private updatedAreaTypes: AreaType[];

  private UID: any;

  private gaId: any;

  private groupId: number;

  private userId: number;

  // Filters
  private capacityFilter: string;

  private neighborhoodFilter: Neighborhood[];

  private areaTypeFilter: AreaType[];

  private amenityFilter: Amenity[];

  get emergencyPersonnel(): EmergencyPersonnel {
    return this.bll.emergencyPersonnel;
  }

  get showEmergencyPersonnel(): boolean {
    return this.system?.isEmergencyPersonnel;
  }

  get emergencyPersonnels(): EmergencyPersonnel[] {
    return emergencyPersonnels;
  }

  get emergencyPersonnelTxt(): string {
    const value: any = this.emergencyPersonnel?.value;
    if (!value) {
      return 'Emergency';
    }
    return value == 3 ? 'First Aider, Fire Warden' : this.emergencyPersonnel.type;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.bll.isEPBookingsLoading;
  }

  get isGuestMode(): boolean {
    return !!this.bll.guest;
  }

  constructor(
    public dmts: DayMonthTranslateService,
    private alertCtl: AlertController,
    private cdr: ChangeDetectorRef,
    private system: SystemService,
    private device: DeviceService,
    private alert: AlertService,
    private nav: NavController,
    public bll: MapBll
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
    this.isRealMobile = this.device.isRealMobile;
  }

  ngAfterViewInit(): void {
    this.bll.setCountdownComponent(this.countdown);
  }

  ionViewDidEnter(): void {
    this.initMap();
  }

  ionViewWillLeave(): void {
    super.ionViewWillLeave();
    this.bll.clearRecentBookings();
  }

  ionViewDidLeave(): void {
    this.bll.clearMap();
    this.date = new Date();
  }

  private async initMap(): Promise<void> {
    this.bll.storage.getAccessRole().then((access: any) => {
      if (!access.BOOKING?.includes('generalBuidlingCheckIn')) {
        this.isGeneralAdmission = false;
      }
    });

    this.noFloorSelected = false;

    this.addSubscription(this.bll.isLoading$.subscribe(loading => {
      if (this.isDestroyed) {
        return;
      }
      if (this.isLoading == loading) {
        return;
      }
      this.isLoading = loading;
      if (!loading && this.isMobileDevice) {
        this.cdr.detectChanges(); // Trigger change detection
      }
    }), 'loadingSub');

    this.subscribeFilters();

    this.addSubscription(this.bll.clearCapacityFilter$.pipe(take(1)).subscribe(() => {
      this.clearCapacityFilter();
    }), 'clearCapacityFilterSub');

    this.addSubscription(this.bll.timeRange$.subscribe((x: TimeRange) => {
      if (x) {
        this.startTime = x.startTime;
        this.endTime = x.endTime;
      }
    }), 'timeRangeSub');

    this.addSubscription(this.bll.nowAllowedFloor$.subscribe(() => {
      this.showMessageAndGoToHome();
    }), 'notAllowedSub');

    const state: any = history.state;
    this.isFromCommunity = state.fromCommunity;
    this.isFromCommunityGA = state.isFromCommunityGA;
    this.fromEditBooking = state.fromEditBooking;
    this.fromViewMap = state.fromViewMap;
    this.UID = state.UID;
    this.editAreaId = state.areaId;
    this.gaId = state.generalAdmissionId;
    this.fromBookings = state.fromBookings;
    this.fromFavorites = state.fromFavorites;
    this.fromCalendar = state.fromCalendar;
    this.startTime = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');
    this.endTime = this.moment().set('hour', 17).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');
    this.bll.timeZone = state.timeZone;

    if (this.isFromCommunity || this.isFromCommunityGA) {
      this.floorId = state.floorId;
      this.date = state.date;
      if (this.isFromCommunity) {
        this.startTime = state.startTime;
        this.endTime = state.endTime;
      }
      this.userId = state.userId;
      this.groupId = state.groupId;

      const month = this.moment(this.date).month() + 1;
      this.bll.getBookingRestrictions(this.floorId, month, this.date).then((date: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (date && !this.moment(this.date).startOf('day').isSame(this.moment(date).startOf('day'))) {
          this.alert.simpleAlert('', '', 'Map.messages.date-adjusted', 'General.ok');
          this.date = date;
          this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container');
        } else {
          this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', this.isFromCommunity, this.userId, null, null, null, this.groupId);
        }
      });
    } else if (this.fromEditBooking) {
      this.floorId = state.floorId;
      this.date = state.date;
      if (state.startTime) {
        this.startTime = state.startTime;
        this.endTime = state.endTime;
      }
      if (history.state.isGuest && history.state.organizer) {
        this.bll.guest = { email: history.state.organizer };
      }
      const month = this.moment(this.date).month() + 1;
      this.bll.getBookingRestrictions(this.floorId, month, this.date).then((date: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (date && !this.moment(this.date).startOf('day').isSame(this.moment(date).startOf('day'))) {
          this.alert.simpleAlert('', '', 'Map.messages.date-adjusted', 'General.ok');
          this.date = date;
        }
        this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', this.isFromCommunity, null, this.UID, this.editAreaId, this.gaId);
      });
    } else if (this.fromBookings) {
      this.floorId = state.floorId;
      this.date = state.date;
      if (state.startTime) {
        this.startTime = state.startTime;
        this.endTime = state.endTime;
      }
      const bookings = state.bookings;
      const month = this.moment(this.date).month() + 1;
      this.bll.getBookingRestrictions(this.floorId, month, this.date).then((date: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (date && !this.moment(this.date).startOf('day').isSame(this.moment(date).startOf('day'))) {
          this.alert.simpleAlert('', '', 'Map.messages.date-adjusted', 'General.ok');
          this.date = date;
        }
        this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', false, null, this.UID, null, this.gaId, null, bookings);
      });
    } else if (this.fromFavorites) {
      const user = await this.bll.storage.getUser();
      this.floorId = state.floorId;
      this.date = state.date;
      const favorites = state.favorites;
      this.editAreaId = state.areaId;

      const month = this.moment(this.date).month() + 1;
      this.bll.getBookingRestrictions(this.floorId, month, this.date).then((date: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (date) {
          this.date = date;
        }
        this.bll.getMapData(this.floorId, this.date, null, null, 'map-container', false, user, null, null, null, null, favorites);
      });
    } else if (this.fromViewMap) {
      this.floorId = state.floorId;
      if (state.date) {
        this.date = state.date;
      }
      const month = this.moment(this.date).month() + 1;
      this.bll.getBookingRestrictions(this.floorId, month, this.date).then((date: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (date) {
          this.date = date;
        }
        this.bll.getMapData(this.floorId, this.date, null, null, 'map-container');
      });
    } else {
      this.floorId = this.bll.route.snapshot.paramMap.get('floorId');

      if (!this.floorId || this.floorId == '-1') {

        if (state.date) {
          this.date = state.date;
        }

        this.bll.storage.getBuildingFloor().then(async (res: any) => {
          if (!res?.location) {
            const booking = await this.bll.getLastBooking();
            this.isLoading = false;
            if (booking) {
              this.floorId = booking.FloorId;
              this.createMap(booking.timeZone);
            } else {
              this.popupMapDetails(true);
            }
          } else {
            const timeZone = res.location.timeZone;
            this.floorId = res.floor.floorId;
            this.createMap(timeZone);
          }
        });
      } else {
        this.createMap();
      }
    }
    this.bll.clearAllFilters();
  }

  private async createMap(timeZone?: string): Promise<void> {
    if (!timeZone) {
      console.warn('No timezone found');
      // TODO: show floor selection popup for missing timeZone
    } else {
      this.bll.timeZone = timeZone;
      if (!this.fromCalendar) {
        this.date = this.moment(this.moment(this.date).tz(timeZone).format('YYYY-MM-DD')).toDate();
      }
    }
    let organizer: Organizer;
    const access: any = await this.bll.storage.getAccessRole();
    if (access.BOOKING?.includes('manageUserBooking')) {
      const user: any = await this.bll.storage.getUser();
      if (user) {
        organizer = {
          username: user.username,
          UserId: user.UserId,
          email: user.email
        };
      }
    }
    this.bll.organizer = organizer;
    const month = this.moment(this.date).month() + 1;
    this.bll.getBookingRestrictions(this.floorId, month, this.date).then((date: any) => {
      if (this.isDestroyed) {
        return;
      }

      if (this.fromCalendar && date && date != this.date) {
        this.bll.loadingSubject.next(false);
        this.popupMapDetails(true, true);
        return;
      }

      if (!this.fromCalendar && date) {
        this.date = date;
      }

      this.bll.getMapData(this.floorId, this.date, null, null, 'map-container');
    });
  }

  private async showMessageAndGoToHome(): Promise<void> {
    const buttons = [
      {
        text: 'OK',
        handler: () => {
          const route = this.isMobileDevice ? 'tabs/home' : 'home';
          this.nav.navigateRoot(route, { replaceUrl: true });
        }
      }
    ];
    if (!this.fromEditBooking && !this.fromFavorites && !this.fromBookings) {
      buttons.push({
        text: 'Change Floor',
        handler: () => {
          this.popupMapDetails(true);
        }
      });
    }
    const alert = await this.alertCtl.create({
      message: 'You are not allowed to book on this floor',
      backdropDismiss: false,
      buttons: buttons
    });
    await alert.present();
  }

  refreshMap(): void {
    this.clearNeighborhoodFilter();
    this.bll.refreshMap();
  }

  async openMapFilters(opts = {}) {
    const modal = await this.bll.modalController.create({
      component: MapFiltersPage,
      ...opts
    });
    modal.onDidDismiss().then((data: any) => {
      if (data.data === undefined) {
        return;
      }
      if (this.selectedFilter == 'capacity') {
        this.capacityFilter = data.data;
        if (data.data == null) {
          this.bll.clearFilter(this.selectedFilter);
          this.isCapacityFilter = false;
        } else {
          this.bll.applyCapacityFilters(data.data);
          if (data.data.length > 0) {
            this.isCapacityFilter = true;
          }
        }
      } else if (this.selectedFilter == 'neighborhood') {
        this.neighborhoodFilter = data.data;
        if (data.data == null) {
          this.bll.clearFilter(this.selectedFilter);
          this.bll.isNeighborhoodFilter = false;
        } else {
          this.bll.applyNeighborhoodFilters(data.data);
          if (data.data.length > 0) {
            this.bll.isNeighborhoodFilter = true;
          }
        }
      } else if (this.selectedFilter == 'areaType') {
        this.areaTypeFilter = data.data;
        if (data.data == null) {
          this.clearAreaTypeFilter();
        } else {
          this.bll.applyAreaTypeFilters(data.data);
          if (data.data.length > 0) {
            this.isAreaTypeFilter = true;
            this.selectedAreaTypes = data.data.map((x: any) => {
              return {
                AreaTypeId: x.AreaTypeId,
                AreaTypeName: x.AreaTypeName
              }
            });
          }
        }
      } else if (this.selectedFilter == 'amenities') {
        this.amenityFilter = data.data;
        if (data.data == null) {
          this.clearAmenityFilter();
        } else {
          this.bll.applyAmenitiesFilters(data.data);
          if (data.data.length > 0) {
            this.isAmenitiesFilter = true;
            this.selectedAmenities = data.data.map((x: any) => {
              return {
                AmenityId: x.AmenityId,
                Name: x.Name
              }
            });
          }
        }
      }
    })
    await modal.present();
  }

  async openMapFilterModal(filter: string): Promise<void> {
    this.selectedFilter = filter;
    await this.openMapFilters({
      breakpoints: [0, 0.2, 0.5, 1],
      initialBreakpoint: 0.5,
      canDismiss: true,
      componentProps: {
        floorId: this.floorId,
        selectedFilter: this.selectedFilter,
        selectedCapacity: this.capacityFilter,
        selectedNeighborhoods: this.neighborhoodFilter,
        selectedAmenities: this.amenityFilter,
        selectedAreaTypes: this.areaTypeFilter,
        bll: this.bll
      }
    });
  }

  async popupMapDetails(firstEntry?: boolean, fromRestrictions?: boolean): Promise<any> {
    this.noFloorSelected = false;
    const opts = this.isMobileDevice ? {
      breakpoints: [0, 0.5, 0.8, 1.0],
      initialBreakpoint: 1.0,
    } : {};
    const modal = await this.bll.modalController.create({
      ...opts,
      component: MapDetailsComponent,
      backdropDismiss: true,
      cssClass: this.isMobileDevice ? '' : 'map-details-web',
      componentProps: {
        fromRestrictions,
        fromNavigation: (!this.fromBookings && !this.fromFavorites && !(this.fromEditBooking && !this.isGuestMode) && !this.isFromCommunity && !this.isFromCommunityGA && !this.fromViewMap) ? true : false,
        date: this.date,
        startTime: this.startTime,
        endTime: this.endTime,
        mapBll: this.bll
      }
    });
    modal.onDidDismiss().then((res: any) => {
      const data = res.data;
      if (data) {
        this.noFloorSelected = false;
        this.bll.clearRecentBookings();
        this.clearNeighborhoodFilter();
        this.date = data.date
        this.floorId = data.floorId;
        this.bll.timeZone = data.timeZone;
        this.startTime = data.startTime;
        this.endTime = data.endTime;
        this.bll.organizer = data.organizer;
        this.bll.guest = data.guest;
        this.isFromCommunity = false;
        if (!firstEntry) {
          this.bll.updateMap(this.floorId, this.date, this.startTime, this.endTime, 'map-container');
        } else {
          this.bll.clearMap();
          this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', false, null, this.UID, this.editAreaId, this.gaId);
        }
      } else {
        if (this.fromCalendar && fromRestrictions) {
          this.nav.back();
        }
        if (!this.floorId) {
          this.noFloorSelected = true;
        }
      }
    });
    return await modal.present();
  }

  private subscribeFilters(): void {

    this.addSubscription(
      this.bll.areaTypes$
        .pipe(take(1))
        .subscribe((areaTypes: any[]) => {
          if (this.isDestroyed) {
            return;
          }
          if (!areaTypes?.length) {
            this.clearAreaTypeFilter();
          } else {
            this.updatedAreaTypes = this.checkAreaTypes(areaTypes);
            if (this.updatedAreaTypes?.length > 0) {
              this.bll.areaTypeFilter = this.updatedAreaTypes;
              this.areaTypeFilter = this.updatedAreaTypes;
              this.selectedAreaTypes = this.updatedAreaTypes;
            } else {
              this.clearAreaTypeFilter();
            }
          }
        }), 'areaTypesSub');

    this.addSubscription(
      this.bll.amenities$
        .pipe(take(1))
        .subscribe((amenities: any[]) => {
          if (this.isDestroyed) {
            return;
          }
          if (!amenities?.length) {
            this.clearAmenityFilter();
          } else {
            this.updatedAmenities = this.checkAmenities(amenities);
            if (this.updatedAmenities?.length > 0) {
              this.bll.amenityFilter = this.updatedAmenities;
              this.amenityFilter = this.updatedAmenities;
              this.selectedAmenities = this.updatedAmenities;
            } else {
              this.clearAmenityFilter();
            }
          }
        }), 'amenitiesSub');
  }

  private checkAmenities(amenities: any[]): Amenity[] {
    const _amenities: Amenity[] = [];
    if (this.selectedAmenities?.length > 0) {
      amenities.forEach(_amenity => {
        this.selectedAmenities.forEach(amenity => {
          if (_amenity.AmenityId == amenity.AmenityId) {
            _amenities.push(amenity);
          }
        });
      });
    }
    return _amenities;
  }

  private checkAreaTypes(areaTypes: any[]): AreaType[] {
    const _areaTypes: AreaType[] = [];
    if (this.selectedAreaTypes?.length > 0) {
      areaTypes.forEach(_areaType => {
        this.selectedAreaTypes.forEach(areaType => {
          if (_areaType.AreaTypeId == areaType.AreaTypeId) {
            _areaTypes.push(areaType);
          }
        });
      });
    }
    return _areaTypes;
  }

  private clearCapacityFilter(): void {
    if (this.isCapacityFilter) {
      this.isCapacityFilter = false;
      this.capacityFilter = null;
      this.bll.capacityFilter = null;
      this.bll.clearFilter('capacity');
    }
  }

  private clearNeighborhoodFilter(): void {
    this.bll.isNeighborhoodFilter = false;
    this.neighborhoodFilter = null;
    this.bll.neighborhoodFilter = null;
    this.bll.clearFilter('neighborhood');
  }

  private clearAmenityFilter(): void {
    if (this.isAmenitiesFilter) {
      this.isAmenitiesFilter = false;
      this.amenityFilter = [];
      this.bll.amenityFilter = [];
      this.bll.clearFilter('amenities');
      this.selectedAmenities = [];
    }
  }

  private clearAreaTypeFilter(): void {
    if (this.isAreaTypeFilter) {
      this.isAreaTypeFilter = false;
      this.areaTypeFilter = [];
      this.bll.areaTypeFilter = [];
      this.bll.clearFilter('areaType');
      this.selectedAreaTypes = [];
    }
  }

  async openGeneralAdmissionModal(): Promise<any> {
    const opts = this.isMobileDevice ? {
      breakpoints: [0, 0.5, 0.8, 1.0],
      initialBreakpoint: 1.0
    } : {};
    const modal = await this.bll.modalController.create({
      ...opts,
      component: GeneralAdmissionPage,
      backdropDismiss: false,
      cssClass: this.isMobileDevice ? '' : 'map-ga-web',
      componentProps: {
        floorId: this.floorId,
        selectedDate: this.date,
        bookingUID: this.UID,
        gaId: this.gaId,
        areaId: this.editAreaId,
        timeZone: this.bll.timeZone,
        organizer: this.bll.organizer
      }
    });
    modal.onDidDismiss().then((data: any) => {
      if (data.data) {
        this.bll.clearMap();
        this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', false, null, this.UID, this.editAreaId, this.gaId);
      }
    });
    return await modal.present();
  }

  isSelected(ep: EmergencyPersonnel): boolean {
    return this.emergencyPersonnel?.value == ep.value;
  }

  onEmergencyPersonnel(ep: EmergencyPersonnel): void {
    if (ep.value == this.bll.emergencyPersonnel?.value) {
      return;
    }
    this.bll.emergencyPersonnel = ep;
    this.bll.loadEmergencyPersonnelBookings(ep);
  }

}
