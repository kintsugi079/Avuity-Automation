import { AfterViewInit, ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertController, ModalController, NavController } from '@ionic/angular';
import { CountdownComponent } from 'ngx-countdown';
import { distinctUntilChanged, take } from 'rxjs';
import { BasePage } from '../../commons/base.page';
import { Time, timeValues } from '../../commons/time-picker';
import { AlertService } from '../../services/alerts/alerts.service';
import { DeviceService } from '../../services/device/device.service';
import { DayMonthTranslateService } from '../../services/i18n/day-month-translate.service';
import { StorageService } from '../../services/storage/storage.service';
import { SystemService } from '../../services/system/system.service';
import { EmergencyPersonnel, emergencyPersonnels } from '../admin/system/users/users.model';
import { GeneralAdmissionPage } from '../modals/general-admission/general-admission.page';
import { MapDetailsComponent } from './map-details/map-details/map-details.component';
import { MapFiltersPage } from './map-filters/map-filters.page';
import { MapBll } from './map.bll';
import { Amenity, AreaType, Neighborhood } from './map.model';

@Component({
  standalone: false,
  selector: 'app-map',
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
  providers: [MapBll]
})
export class MapPage extends BasePage implements AfterViewInit {

  @ViewChild('cd', { static: false }) private countdown: CountdownComponent;

  isLoading: boolean = true;

  isFiltersLoading: boolean;

  selectedFilter: string;

  editAreaId: any;

  isGeneralAdmission: boolean = true;

  filter: any;

  floorId: number;

  date = new Date();

  startTime: any = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');

  endTime: any = this.moment().set('hour', 17).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');

  fromFavorites: boolean;

  fromBookings: boolean;

  isFromCommunity: boolean;

  isFromCommunityGA: boolean;

  fromEditBooking: boolean;

  fromViewMap: boolean;

  noFloorSelected: boolean = false;

  isAreaTypeFilter: boolean = false;

  isAmenitiesFilter: boolean = false;

  isCapacityFilter: boolean = false;

  selectedAmenities: Amenity[];

  updatedAmenities: Amenity[];

  selectedAreaTypes: AreaType[];

  updatedAreaTypes: AreaType[];

  UID: any;

  generalAdmissionId: any;

  groupId: number;

  userId: number;

  isMobileDevice: boolean;

  isIOS: boolean;

  isRealMobile: boolean;

  // Filters
  capacityFilter: string;

  amenityFilter: Amenity[];

  neighborhoodFilter: Neighborhood[];

  areaTypeFilter: AreaType[];

  selectedOrganizer: any;

  readonly timeValues: Time[] = timeValues;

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

  constructor(
    public dmts: DayMonthTranslateService,
    private alertCtl: AlertController,
    private storage: StorageService,
    private modalController: ModalController,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private system: SystemService,
    private device: DeviceService,
    private alert: AlertService,
    private nav: NavController,
    public bll: MapBll
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
    this.isRealMobile = this.device.isRealMobile;
    this.isIOS = this.device.isIOS;
  }

  ngAfterViewInit(): void {
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed) {
        return;
      }
      this.bll.setCountDownComponent(this.countdown);
    }, 300);
  }

  ionViewDidEnter(): void {
    this.initMap();
  }

  ionViewWillLeave(): void {
    this.bll.clearRecentBookings();
  }

  ionViewDidLeave(): void {
    this.bll.clearMap();
    this.date = new Date();
  }

  private async initMap(): Promise<void> {
    this.storage.getAccessRole().then((access: any) => {
      if (!access.BOOKING?.includes('generalBuidlingCheckIn')) {
        this.isGeneralAdmission = false;
      }
    });
    this.noFloorSelected = false;
    this.addSubscription(this.bll.isLoading$.pipe(distinctUntilChanged()).subscribe(loading => {
      if (this.isDestroyed) {
        return;
      }
      this.isLoading = loading;
      if (!loading && this.isRealMobile) {
        this.cdr.detectChanges(); // Trigger change detection
      }
      if (!loading && this.floorId) {
        this.getAreaTypesAmenities(this.floorId);
        this.addSubscription(this.bll.layers$.pipe(take(1)).subscribe(layers => {
          if (this.isDestroyed) {
            return;
          }
          if (layers.length <= 0) {
            this.clearCapacityFilter();
          }
        }), 'lasyersSub');
      }
    }), 'loadingSub');

    this.isFromCommunity = history.state.fromCommunity;
    this.isFromCommunityGA = history.state.isFromCommunityGA;
    this.fromEditBooking = history.state.fromEditBooking;
    this.fromViewMap = history.state.fromViewMap;
    this.UID = history.state.UID;
    this.editAreaId = history.state.areaId;
    this.generalAdmissionId = history.state.generalAdmissionId;
    this.fromBookings = history.state.fromBookings
    this.fromFavorites = history.state.fromFavorites
    this.startTime = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');
    this.endTime = this.moment().set('hour', 17).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');
    this.bll.timeZone = history.state.timeZone;
    let data: any;

    if (this.isFromCommunity || this.isFromCommunityGA) {
      this.floorId = history.state.floorId;
      this.date = history.state.date;
      if (this.isFromCommunity) {
        this.startTime = history.state.startTime;
        this.endTime = history.state.endTime;
      }
      this.userId = history.state.userId;
      this.groupId = history.state.groupId

      this.bll.getFloorDetail(this.floorId).then((resolve) => {
        if (resolve) {
          let month = this.moment(this.date).month() + 1;
          this.bll.getBookingRestrictions(this.floorId, this.selectedOrganizer, month, this.date).then((date: any) => {
            if (this.isDestroyed) {
              return;
            }
            if (date && !this.moment(this.date).startOf('day').isSame(this.moment(date).startOf('day'))) {
              this.alert.simpleAlert('', '', 'Map.messages.date-adjusted', 'General.ok')
              this.date = date;
              this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', false, null, null, null, null, null, null);
            } else
              this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', this.isFromCommunity, this.userId, null, null, null, null, this.groupId);
          })
        } else {
          this.showMessageAndRedirectToHomePage();
        }
      });
    } else if (this.fromEditBooking) {
      this.floorId = history.state.floorId;
      this.date = history.state.date;
      if (history.state.startTime) {
        this.startTime = history.state.startTime;
        this.endTime = history.state.endTime;
      }
      this.bll.getFloorDetail(this.floorId).then((resolve) => {
        if (resolve) {
          let month = this.moment(this.date).month() + 1;
          this.bll.getBookingRestrictions(this.floorId, this.selectedOrganizer, month, this.date).then((date: any) => {
            if (this.isDestroyed) {
              return;
            }
            if (date && !this.moment(this.date).startOf('day').isSame(this.moment(date).startOf('day'))) {
              this.alert.simpleAlert('', '', 'Map.messages.date-adjusted', 'General.ok')
              this.date = date;
            }
            this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', this.isFromCommunity, null, this.UID, this.editAreaId, this.generalAdmissionId, false);
          })
        } else {
          this.showMessageAndRedirectToHomePage();
        }
      });
    } else if (this.fromBookings) {
      this.floorId = history.state.floorId;
      this.date = history.state.date;
      if (history.state.startTime) {
        this.startTime = history.state.startTime;
        this.endTime = history.state.endTime;
      }
      const bookings = history.state.bookings;

      this.bll.getFloorDetail(this.floorId).then((resolve) => {
        if (resolve) {
          const month = this.moment(this.date).month() + 1;
          this.bll.getBookingRestrictions(this.floorId, this.selectedOrganizer, month, this.date).then((date: any) => {
            if (this.isDestroyed) {
              return;
            }
            if (date && !this.moment(this.date).startOf('day').isSame(this.moment(date).startOf('day'))) {
              this.alert.simpleAlert('', '', 'Map.messages.date-adjusted', 'General.ok')
              this.date = date;
            }
            this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', false, null, this.UID, null, this.generalAdmissionId, false, null, bookings);
          })
        } else {
          this.showMessageAndRedirectToHomePage();
        }
      });
    } else if (this.fromFavorites) {

      const userid = await this.storage.getUser();
      this.floorId = history.state.floorId;
      this.date = history.state.date;
      const favorites = history.state.favorites;
      this.editAreaId = history.state.areaId;

      this.bll.getFloorDetail(this.floorId).then((resolve) => {
        if (resolve) {
          let month = this.moment(this.date).month() + 1;
          this.bll.getBookingRestrictions(this.floorId, this.selectedOrganizer, month, this.date).then((date: any) => {
            if (this.isDestroyed) {
              return;
            }
            if (date) {
              this.date = date;
            }
            this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', false, userid, null, null, null, false, null, favorites);
          })
        } else {
          this.showMessageAndRedirectToHomePage();
        }
      });
    } else if (this.fromViewMap) {

      this.floorId = history.state.floorId;
      if (history.state.date) {
        this.date = history.state.date;
      }
      this.bll.getFloorDetail(this.floorId).then((floorDetail: any) => {
        if (floorDetail) {
          let month = this.moment(this.date).month() + 1;
          this.bll.getBookingRestrictions(this.floorId, this.selectedOrganizer, month, this.date).then((date: any) => {
            if (this.isDestroyed) {
              return;
            }
            if (date) {
              this.date = date;
              const st = floorDetail.bookingStartTime || '08:00 AM';
              const et = floorDetail.bookingEndTime || '05:00 PM';
              this.resetStartEndTime(st, et);
            }
            this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', false, null, null, null, null, false, null);
          })
        } else {
          this.showMessageAndRedirectToHomePage();
        }
      });
    } else {
      this.floorId = +this.route.snapshot.paramMap.get('floorId');
      if (!this.floorId || this.floorId === -1) {
        this.storage.getBuildingFloor().then(async (res: any) => {
          if (!res?.location) {
            const booking = await this.bll.getLastBooking(this.selectedOrganizer);
            this.isLoading = false;
            if (booking) {
              this.floorId = booking.FloorId;
              this.createMap(booking.timeZone);
            } else {
              this.popupMapDetails(true);
            }
          } else {
            this.floorId = res.floor.floorId;
            this.createMap(res.location.timeZone);
          }
        }).catch((e) => {
          console.error(e);
        })
      } else {

        this.storage.getAccessRole().then((access: any) => {
          if (access.BOOKING?.includes('manageUserBooking')) {
            this.storage.getUser().then((user) => {
              this.selectedOrganizer = { username: user.username, UserId: user.UserId, email: user.email }
              this.bll.setOrganizer(this.selectedOrganizer);
            });
          } else {
            this.selectedOrganizer = null;
          }

          this.bll.getFloorDetail(this.floorId).then((resolve) => {
            if (resolve) {
              let month = this.moment(this.date).month() + 1;
              this.bll.getBookingRestrictions(this.floorId, this.selectedOrganizer, month, this.date).then((date: any) => {
                if (this.isDestroyed) {
                  return;
                }
                if (date) {
                  this.date = date;
                }
                this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', this.isFromCommunity, null, null, null, null, false, null);
              })
            } else {
              this.showMessageAndRedirectToHomePage();
            }
          });
        });
      }
    }
    this.bll.clearAllFilters();
  }

  private createMap(timeZone: string): void {
    this.date = this.moment(this.moment(this.date).tz(timeZone || this._moment.tz.guess()).format('YYYY-MM-DD')).toDate();
    this.bll.timeZone = timeZone;
    this.storage.getAccessRole().then(async (access: any) => {
      if (access.BOOKING?.includes('manageUserBooking')) {
        this.storage.getUser().then((user: any) => {
          this.selectedOrganizer = {
            username: user.username,
            UserId: user.UserId,
            email: user.email
          };
          this.bll.setOrganizer(this.selectedOrganizer);
        });
      } else {
        this.selectedOrganizer = null;
      }
      this.bll.getFloorDetail(this.floorId, this.selectedOrganizer).then((floorDetail: any) => {
        if (floorDetail) {
          let month = this.moment(this.date).month() + 1;
          this.bll.getBookingRestrictions(this.floorId, this.selectedOrganizer, month, this.date).then((date: any) => {
            if (this.isDestroyed) {
              return;
            }
            if (date) {
              this.date = date;
              const st = floorDetail.bookingStartTime || '08:00 AM';
              const et = floorDetail.bookingEndTime || '05:00 PM';
              this.resetStartEndTime(st, et);
            }
            this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', this.isFromCommunity, null, null, null, null, false, null)
          })
        } else {
          this.showMessageAndRedirectToHomePage();
        }
      });
    });
  }

  private async showMessageAndRedirectToHomePage(): Promise<void> {
    const buttons = [
      {
        text: 'ok',
        handler: () => {
          if (this.isMobileDevice) {
            this.nav.navigateRoot('tabs/home');
          } else
            this.nav.navigateRoot('home');
        }
      }
    ]
    if (!this.fromEditBooking && !this.fromFavorites && !this.fromBookings) {
      buttons.push(
        {
          text: 'Change Floor',
          handler: () => {
            this.popupMapDetails(true)
          }
        })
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
    const modal = await this.modalController.create({
      component: MapFiltersPage,
      ...opts,
    });
    modal.onDidDismiss().then((data: any) => {
      if (data.data !== undefined) {
        if (this.selectedFilter === 'capacity') {
          this.capacityFilter = data.data;
          if (data.data === null) {
            this.bll.clearFilter(this.selectedFilter);
            this.isCapacityFilter = false;
          } else {
            this.bll.applyCapacityFilters(data.data);
            if (data.data.length > 0)
              this.isCapacityFilter = true;
          }
        }
        else if (this.selectedFilter === 'neighborhood') {
          this.neighborhoodFilter = data.data;
          if (data.data === null) {
            this.bll.clearFilter(this.selectedFilter);
            this.bll.isNeighborhoodFilter = false;
          } else {
            this.bll.applyNeighborhoodFilters(data.data);
            if (data.data.length > 0)
              this.bll.isNeighborhoodFilter = true;
          }
        }
        else if (this.selectedFilter === 'areaType') {
          this.areaTypeFilter = data.data;
          if (data.data === null) {
            this.clearAreaTypeData();
          } else {
            this.bll.applyAreaTypeFilters(data.data);
            if (data.data.length > 0) {
              this.isAreaTypeFilter = true;
              this.selectedAreaTypes = data.data.map(areaType => { return { AreaTypeId: areaType.AreaTypeId, AreaTypeName: areaType.AreaTypeName } });
            }
          }
        }
        else if (this.selectedFilter === 'amenities') {
          this.amenityFilter = data.data;
          if (data.data === null) {
            this.clearAmenityData();
          } else {
            this.bll.applyAmenitiesFilters(data.data);
            if (data.data.length > 0) {
              this.isAmenitiesFilter = true;
              this.selectedAmenities = data.data.map(amenity => { return { AmenityId: amenity.AmenityId, Name: amenity.Name } })
            }
          }
        }
      }
    })
    await modal.present();
  }

  async openMapFilterModal(filter: string) {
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
      },
    });
  }

  async popupMapDetails(firstEntry?: boolean): Promise<any> {
    this.noFloorSelected = false;
    const opts = this.isMobileDevice ? {
      breakpoints: [0, 0.5, 0.8, 1.0],
      initialBreakpoint: 1.0,
    } : {};
    const modal = await this.modalController.create({
      ...opts,
      component: MapDetailsComponent,
      backdropDismiss: true,
      cssClass: this.isMobileDevice ? '' : 'map-details-web',
      componentProps: {
        fromNavigation: (!this.fromBookings && !this.fromFavorites && !this.fromEditBooking && !this.isFromCommunity && !this.isFromCommunityGA && !this.fromViewMap) ? true : false,
        date: this.date,
        startTime: this.startTime,
        endTime: this.endTime,
        mapBll: this.bll
      }
    });
    modal.onDidDismiss().then((data: any) => {
      if (data.data) {
        this.noFloorSelected = false;
        this.clearNeighborhoodFilter();
        this.date = data.data.date
        this.floorId = data.data.floorId;
        this.bll.timeZone = data.data.timeZone;
        this.startTime = data.data.startTime;
        this.endTime = data.data.endTime;
        this.selectedOrganizer = data.data.organizer;
        this.bll.setOrganizer(this.selectedOrganizer);
        if (!firstEntry) {
          this.isFromCommunity = false;
          this.bll.getFloorDetail(this.floorId, this.selectedOrganizer).then((resolve) => {
            if (resolve) {
              this.bll.updateMap(this.floorId, this.date, this.startTime, this.endTime, 'map-container', false);
            } else {
              this.showMessageAndRedirectToHomePage();
            }
          });
        } else {
          this.isFromCommunity = false;
          this.bll.getFloorDetail(this.floorId, this.selectedOrganizer).then((resolve) => {
            if (resolve) {
              this.bll.clearMap();
              this.bll.getMapData(this.floorId, this.date, this.startTime, this.endTime, 'map-container', false, null, this.UID, this.editAreaId, this.generalAdmissionId, false, null);
            } else {
              this.showMessageAndRedirectToHomePage();
            }
          });
        }
      } else {
        if (!this.floorId) {
          this.noFloorSelected = true;
        }
      }
    });
    return await modal.present();
  }

  private getAreaTypesAmenities(floorId: any): void {
    this.bll.getAmenitiesAreatypes(floorId).then(() => {
      if (this.isDestroyed || !this.bll?.isFiltersLoading$) {
        return;
      }
      this.addSubscription(this.bll.isFiltersLoading$.subscribe(isFiltersLoading => {
        if (this.isDestroyed) {
          return;
        }
        this.isFiltersLoading = isFiltersLoading;
        if (!isFiltersLoading) {
          this.addSubscription(this.bll.areaTypes$.pipe(take(1)).subscribe(areaType => {
            if (this.isDestroyed) {
              return;
            }
            if (areaType.length <= 0) this.clearAreaTypeData();
            else {
              this.updatedAreaTypes = this.checkAreaTypes(areaType);
              if (this.updatedAreaTypes?.length > 0) {
                this.bll.areaTypeFilter = this.updatedAreaTypes;
                this.areaTypeFilter = this.updatedAreaTypes;
                this.selectedAreaTypes = this.updatedAreaTypes;
              } else {
                this.clearAreaTypeData();
              }
            }
          }), 'areaTypesSub');
          this.addSubscription(this.bll.amenities$.pipe(take(1)).subscribe(amenity => {
            if (this.isDestroyed) {
              return;
            }
            if (amenity.length <= 0) {
              this.clearAmenityData();
            }
            else {
              this.updatedAmenities = this.checkAmenities(amenity);
              if (this.updatedAmenities?.length > 0) {
                this.bll.amenityFilter = this.updatedAmenities;
                this.amenityFilter = this.updatedAmenities;
                this.selectedAmenities = this.updatedAmenities;
              } else {
                this.clearAmenityData();
              }
            }
          }), 'amenitiesSub');
        }
      }), 'isFilterLoadingSub');
    });
  }

  checkAmenities(amenities: any[]) {
    const _amenities: Amenity[] = [];
    if (this.selectedAmenities?.length > 0) {
      amenities.forEach(_amenity => {
        this.selectedAmenities.forEach(amenity => {
          if (_amenity.AmenityId === amenity.AmenityId)
            _amenities.push(amenity);
        })
      })
    }
    return _amenities;
  }

  checkAreaTypes(areaTypes: any[]) {
    let _areaTypes: AreaType[] = [];
    if (this.selectedAreaTypes?.length > 0) {
      areaTypes.forEach(_areaType => {
        this.selectedAreaTypes.forEach(areaType => {
          if (_areaType.AreaTypeId === areaType.AreaTypeId)
            _areaTypes.push(areaType);
        })
      })
    }
    return _areaTypes;
  }

  private clearNeighborhoodFilter(): void {
    this.bll.isNeighborhoodFilter = false;
    this.neighborhoodFilter = null;
    this.bll.neighborhoodFilter = null;
    this.bll.clearFilter('neighborhood');
  }

  private clearCapacityFilter(): void {
    if (this.isCapacityFilter) {
      this.isCapacityFilter = false;
      this.capacityFilter = null;
      this.bll.capacityFilter = null;
      this.bll.clearFilter('capacity');
    }
  }

  private clearAmenityData(): void {
    if (this.isAmenitiesFilter) {
      this.isAmenitiesFilter = false;
      this.amenityFilter = [];
      this.bll.amenityFilter = [];
      this.bll.clearFilter('amenities');
      this.selectedAmenities = [];
    }
  }

  private clearAreaTypeData(): void {
    if (this.isAreaTypeFilter) {
      this.isAreaTypeFilter = false;
      this.areaTypeFilter = [];
      this.bll.areaTypeFilter = [];
      this.bll.clearFilter('areaType');
      this.selectedAreaTypes = [];
    }
  }

  async openGeneralAdmissionModal() {
    let opts = {};
    if (this.isMobileDevice) {
      opts = {
        breakpoints: [0, 0.5, 0.8, 1.0],
        initialBreakpoint: 1.0,
      };
    }
    const modal = await this.modalController.create({
      ...opts,
      component: GeneralAdmissionPage,
      backdropDismiss: false,
      cssClass: this.isMobileDevice ? '' : 'map-ga-web',
      componentProps: {
        floorId: this.floorId,
        selectedDate: this.date,
        bookingUID: this.UID,
        generalAdmissionId: this.generalAdmissionId,
        areaId: this.editAreaId,
        timeZone: this.bll.timeZone || this._moment.tz.guess(),
        organizer: this.selectedOrganizer
      }
    });
    modal.onDidDismiss().then((data: any) => {
      if (data.data) {
        window.location.reload();
      }
    });
    return await modal.present();
  }

  private resetStartEndTime(startTime: any, endTime: any): void {
    if (this.canBookInTime(startTime) == false && this.timeValues.find(i => this.canBookInTime(i.timeValue))) {
      try {
        this.startTime = this.timeValues.find(i => this.canBookInTime(i.timeValue)).timeValue;
        if (this.moment(this.startTime, 'hh:mm A').isSameOrAfter(this.moment(endTime, 'hh:mm A'))) {
          this.endTime = this.timeValues.find(i => this.moment(i.timeValue, 'hh:mm A').isAfter(this.moment(this.startTime, 'hh:mm A')) && this.canBookInTime(i.timeValue)).timeValue;
        } else {
          this.endTime = endTime;
        }
      } catch (e) {
        this.startTime = startTime;
        this.endTime = endTime;
      }
    } else {
      this.startTime = startTime;
      this.endTime = endTime;
    }
    this.startTime = this.moment(this.startTime, 'hh:mm A').toDate();
    this.endTime = this.moment(this.endTime, 'hh:mm A').toDate();
  }

  private canBookInTime(time: any): boolean {
    if (this.moment(this.date).format('YYYY-MM-DD') == this.moment().format('YYYY-MM-DD')) {
      return true;
    }
    const tz = this.bll.timeZone;
    if (this.date && time && tz) {
      const tzTime = this._moment.tz(this.moment(this.date).format('YYYY-MM-DD') + ' ' + time, 'YYYY-MM-DD hh:mm A', tz);
      return tzTime.isAfter(this._moment.tz(new Date(), tz));
    }
    return false;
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
