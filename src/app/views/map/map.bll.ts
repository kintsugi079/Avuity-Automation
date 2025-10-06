import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { extendMoment } from 'moment-range';
import { CountdownComponent } from 'ngx-countdown';
import Map from 'ol/Map';
import Vector from 'ol/layer/Vector';
import { BehaviorSubject, catchError, finalize, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { TimeRange } from '../../commons/dates';
import { Organizer } from '../../commons/organizer';
import { AlertService } from '../../services/alerts/alerts.service';
import { MapService } from '../../services/map/map.service';
import { copy } from '../../utils/copy';
import { EmergencyPersonnel } from '../admin/system/users/users.model';
import { ReserveBookingPage } from '../modals/reserve-booking/reserve-booking.page';
import { RecentBooking, recentBookings$ } from './../modals/reserve-booking/reserve-booking.shared';
import {
  Amenity, Area, AreaType, EmergencyPersonnelBooking, Floor,
  Layer, LayerData, MapData, Neighborhood
} from './map.model';

@Injectable()
export class MapBll extends BaseBll {

  loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private filtersLoadingSubject = new Subject<boolean>();
  isFiltersLoading$ = this.filtersLoadingSubject.asObservable();

  private clearCapacityFilterSubject = new Subject<void>();
  clearCapacityFilter$ = this.clearCapacityFilterSubject.asObservable();

  private amenitiesSubject = new BehaviorSubject<Amenity[]>([]);
  amenities$ = this.amenitiesSubject.asObservable();

  private areaTypesSubject = new BehaviorSubject<AreaType[]>([]);
  areaTypes$ = this.areaTypesSubject.asObservable();

  private neighborhoodsSubject = new BehaviorSubject<Neighborhood[]>([]);
  neighborhoods$ = this.neighborhoodsSubject.asObservable();

  private timeRangeSubject = new Subject<TimeRange>();
  timeRange$ = this.timeRangeSubject.asObservable();

  private nowAllowedFloorSubject = new Subject<void>();
  nowAllowedFloor$ = this.nowAllowedFloorSubject.asObservable();

  private pageRefreshSubject = new Subject<void>();
  pageRefresh$ = this.pageRefreshSubject.asObservable();

  private map: Map;

  private container: string;

  private layers: Layer[] = [];

  private areas: Area[] = [];

  private location: any;

  private building: any;

  private floor: any

  private countdown: CountdownComponent;

  private fromCommunity: boolean;

  private editAreaId: any;

  private bookingUID: any;

  private generalAdmissionId: any;

  private fromPopupScheduleInfo: boolean;

  private floorId: any;

  private _startTime: any;

  private _endTime: any;

  private date: any;

  private userId: any;

  private groupId: any;

  private Moment = extendMoment(this._moment as any);

  private filterList: any[]; // Filter list either recent bookings or favorites

  organizer: Organizer;

  guest?: Organizer;

  capacityFilter: string;

  amenityFilter: Amenity[];

  neighborhoodFilter: Neighborhood[];

  areaTypeFilter: AreaType[];

  timeZone: string;

  isNeighborhoodFilter: boolean = false;

  noMapFound: boolean;

  isCountdownRunning: boolean;

  assets: { [key: string]: any } = {}; // Storing for MapDetailsComponent

  bookingRestrictions: any; // Storing for MapDetailsComponent (for logged in user)

  isEPBookingsLoading: boolean;

  emergencyPersonnel: EmergencyPersonnel; // Selection

  get locationName(): string {
    return this.location?.locationName;
  }

  get buildingName(): string {
    return this.building?.buildingName;
  }

  get floorName(): string {
    return this.floor?.floorName;
  }

  get isHome(): boolean {
    return this.container == 'home-map-container';
  }

  private get organizerId(): string | null {
    return this.guest?.email || this.organizer?.UserId;
  }

  constructor(
    injector: Injector,
    private alert: AlertService,
    private mapService: MapService,
    public modalController: ModalController
  ) {
    super(injector);
    recentBookings$.next([]);
  }

  protected onDestroy(): void {
    this.clearMap();
    super.onDestroy();
  }

  clearMap(): void {
    const map = this.map;
    if (!map) return;
    const mapLayers = [...map.getLayers().getArray()];
    mapLayers.forEach(layer => {
      map.removeLayer(layer);
    });
    map.setTarget(null);
    map.dispose();
    this.map = null;
  }

  setCountdownComponent(countdown: CountdownComponent): void {
    this.countdown = countdown;
  }

  countdownEventHandler(event: any): void {
    if (event.action == 'done') {
      this.isCountdownRunning = false;
    }
  }

  getBookingRestrictions(floorId: string, month: any, selectedDate: any): Promise<any> {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('month', month.toString());
    if (this.organizerId) {
      formData.append('organizer', this.organizerId);
    }
    const url: string = 'user/booking-restriction';
    return new Promise((resolve, reject) => {
      this.addSubscription(
        this.api.post(url, formData)
          .pipe(
            take(1),
            catchError((error: any) => {
              this.loadingSubject.next(false);
              return throwError(() => error);
            })
          )
          .subscribe((res: any) => {
            if (this.isDestroyed) {
              return;
            }
            this.bookingRestrictions = res;
            const advanceBookingDays = +res.building.advanceBookingdays;
            if (advanceBookingDays > 0) {
              selectedDate = this.moment().add(advanceBookingDays - 1, 'days').format('YYYY-MM-DD');
            }
            selectedDate = this.checkIfValidDate(selectedDate, res);
            resolve(selectedDate);
          },
            (error: any) => {
              reject();
              switch (error.error?.statusCode) {
                case HttpStatusCode.NotFound:
                  this.toast.presentToast(error.error?.message);
                  break;
                default:
                  this.toast.presentToast('Errors.Issue-connecting-to-server');
                  break;
              }
            }), 'bookingRestrictionsSub');
    });
  }

  private checkIfValidDate(selectedDate: any, restrictions: any): any {
    let resolve = true;
    if (!restrictions.weekdaysAllowed.includes(this.moment(selectedDate).locale('en').format('ddd'))) {
      resolve = false;
      const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate, restrictions);
    }
    if (restrictions.datesBlocked?.length > 0
      && restrictions.datesBlocked.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate, restrictions);
    }
    if (restrictions.floorCapacity && restrictions.floorDates?.length > 0
      && restrictions.floorDates.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate, restrictions);
    }
    if (restrictions.userWeeklyLimit) {
      const startWeek = this.moment(selectedDate).startOf('week');
      const endWeek = this.moment(selectedDate).endOf('week');
      const weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));
      let bookedCount = 0;
      weekRange.forEach((wr) => {
        if (restrictions.userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          bookedCount++;
        }
      })
      if (bookedCount >= restrictions.userWeeklyLimit) {
        if (restrictions.userBookedDates.includes(selectedDate)) {
          resolve = true;
        } else {
          resolve = false;
          const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
          return this.checkIfValidDate(newDate, restrictions);
        }
      }
    }
    if (resolve) {
      return selectedDate;
    }
  }

  private addRecentColor(l: Layer, date: string, bookings: RecentBooking[]): void {
    for (let i = 0; i < bookings.length; i++) {
      const booking = bookings[i];
      if (booking.areaId == l.data.AreaId && booking.date == date) {
        l.color = 5;
        this.clearRecentBookings();
        break;
      }
    }
  }

  clearRecentBookings(): void {
    recentBookings$.next([]);
  }

  getMapData(floorId: string, date: any, startTime: any, endTime: any,
    container: string, fromCommunity?: boolean, userId?: any, UID?: any,
    editAreaId?: any, Id?: any, groupId?: any, filterList?: any[]): void {
    if (this.isDestroyed || !this.loadingSubject) {
      return;
    }
    this.loadingSubject.next(true);
    this.noMapFound = false;
    this.container = container;
    this.floorId = floorId;
    this._startTime = startTime;
    this._endTime = endTime;
    this.date = date;
    this.userId = userId;
    this.groupId = groupId;
    this.filterList = filterList;
    this.fromCommunity = fromCommunity;
    this.bookingUID = UID;
    this.generalAdmissionId = Id;
    this.editAreaId = editAreaId;

    const dt = this.moment(date).format('YYYY-MM-DD');
    let url: string = `map/map-data?floorId=${floorId}&date=${dt}`;
    if (this.organizerId) {
      url += `&organizer=${this.organizerId}`;
    }

    this.addSubscription(
      this.api.get(url)
        .pipe(
          take(1),
          catchError((error: any) => {
            this.loadingSubject.next(false);
            return throwError(() => error);
          })
        )
        .subscribe(async (data: MapData) => {
          if (this.isDestroyed || !data) {
            return;
          }
          const floor = data.floor;
          const allowed = this.saveFloorDetails(floor);
          if (!allowed) {
            this.loadingSubject.next(false);
            this.nowAllowedFloorSubject.next();
            return;
          }

          if (startTime == null || endTime == null) {
            const date = this.moment(this.date).format('YYYY-MM-DD');
            startTime = this._moment.tz(date + ' ' + floor.bookingStartTime, 'YYYY-MM-DD hh:mm A', this.timeZone).format('YYYY-MM-DDTHH:mm:ss');
            endTime = this._moment.tz(date + ' ' + floor.bookingEndTime, 'YYYY-MM-DD hh:mm A', this.timeZone).format('YYYY-MM-DDTHH:mm:ss');
            this._startTime = startTime;
            this._endTime = endTime;
            this.timeRangeSubject.next({ startTime, endTime });
          }

          const user = await this.storage.getUser();
          if (fromCommunity) {
            this.getCommunityMapAreaColors(date, user, userId, groupId);
          } else {
            this.getAreaColors(date, startTime, endTime, user);
          }

          this.areas = data.areas || [];
          const layers: Layer[] = (data.layers || []).map((raw: LayerData) => {
            return { data: raw };
          });
          this.layers = layers;
          if (!layers.length) {
            this.clearCapacityFilterSubject.next();
          }

          const map = this.mapService.generateMap(data.map, container);
          this.map = map;

          map.on('singleclick', (e: any) => {
            map.forEachFeatureAtPixel(e.pixel, async (feature) => {
              if (this.countdown && !this.isCountdownRunning) {
                this.alert.simpleAlert('', '', 'Refresh the map to confirm booking', 'OK');
                return;
              }

              const areaId = feature.getProperties().id;

              const length = this.areas.length;
              const size = this.layers.length;

              for (let i = 0; i < length; i++) {
                const a = this.areas[i];
                if (a.AreaId == areaId) {
                  let showAlert: boolean = false;

                  for (let j = 0; j < size; j++) {
                    const l = this.layers[j];
                    if (a.AreaId == l.data.AreaId) {
                      if (l.color == 2) {
                        showAlert = true;
                        this.alert.simpleAlert('', '', 'This area is already booked', 'ok');
                      } else if (l.color == 4) {
                        showAlert = true;
                      }
                      break;
                    }
                  }

                  if (!showAlert) {
                    const o365Name = a.o365_name;
                    switch (user.utype) {
                      case 'internal':
                        if (!o365Name) {
                          this.alert.simpleAlert('', '', 'This area is not bookable.', 'ok');
                        } else if (isNaN(o365Name)) {
                          if (o365Name.includes('google.com')) {
                            this.alert.simpleAlert('', '', 'Please login via Google to book this area', 'ok');
                          } else {
                            this.alert.simpleAlert('', '', 'Please login via Office365 to book this area.', 'ok');
                          }
                        } else {
                          this.popupScheduleInformation(areaId);
                        }
                        break;

                      case 'okta':
                      case 'office365':
                      case 'okta':
                        if (!o365Name) {
                          this.alert.simpleAlert('', '', 'This area is not bookable', 'ok');
                        } else if (isNaN(o365Name)) {
                          if (o365Name.includes('google.com')) {
                            this.alert.simpleAlert('', '', 'Please login via Google to book this area', 'ok');
                          } else {
                            this.popupScheduleInformation(areaId);
                          }
                        } else {
                          this.popupScheduleInformation(areaId);
                        }
                        break;

                      case 'google':
                        if (!o365Name) {
                          this.alert.simpleAlert('', '', 'This area is not bookable', 'ok');
                        } else if (isNaN(o365Name)) {
                          if (o365Name.includes('google.com')) {
                            this.popupScheduleInformation(areaId);
                          } else {
                            this.alert.simpleAlert('', '', 'Please login via Office365 to book this area.', 'ok');
                          }
                        } else {
                          this.popupScheduleInformation(areaId);
                        }
                        break;

                      default:
                        break;
                    }
                  }

                  break;
                }
              }
            });
          });

          this.storage.setMapFound(true);

          if (this.fromPopupScheduleInfo) {
            delete this.guest;
            delete this.fromPopupScheduleInfo;
          }
        },
          (err) => {
            switch (err.error.statusCode) {
              case HttpStatusCode.NotFound:
                this.toast.presentToast(err.error.message);
                if (err.error.message == 'Map not found') {
                  this.noMapFound = true;
                }
                this.storage.setMapFound(false);
                break;
              default:
                this.toast.presentToast('Errors.Issue-connecting-to-server');
                break;
            }
          }), 'mapDataSub');
  }

  private getAreaColors(date: any, startTime: any, endTime: any, user: any): void {
    if (this.isDestroyed || !this.loadingSubject) {
      return;
    }
    delete this.emergencyPersonnel;
    const dateStr = this.moment(date).format('YYYY-MM-DD');
    const start = this.moment(startTime).add(1, 'minute').format('hh:mmA');
    const end = this.moment(endTime).subtract(1, 'minute').format('hh:mmA');
    // Added date as parameter to solve issue mentiond in APD-3735
    const url = `map/get-area-colors?floorId=${this.floorId}&date=${dateStr}&startTime=${start}&endTime=${end}&timeZone=${this.zoneName}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => {
          this.loadingSubject.next(false);
          this.updateFilters();
        }))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }

          const colors = res.colors;
          const filters: string[] = (this.filterList || []).map(x => x.areaName);
          let keys: string[] = Object.keys(colors);
          if (filters.length) {
            keys = keys.filter(x => filters.includes(x));
          }

          const size = keys.length;
          const areas = this.areas;
          const layers = this.layers;
          const length = layers.length;
          const utype = user.utype;

          const bookings: RecentBooking[] = recentBookings$.getValue();
          const bookingsLength = bookings?.length;

          for (let i = 0; i < length; i++) {

            const li = layers[i];
            li.color = undefined;
            li.waiting = undefined;
            li.occupancy = undefined;

            for (let j = 0; j < size; j++) {

              const a = keys[j];
              const c = colors[a];

              if (li.data.areaName == a) {

                li.waiting = c.waiting;
                li.occupancy = c.occupancy;

                const k = areas.findIndex(x => x.areaName == a);
                const areaFound: boolean = k > -1;

                if (li.waiting) {
                  li.color = 1;
                } else if (li.occupancy > 0) {
                  li.color = 2;
                } else if (areaFound) {
                  li.color = 0;
                } else {
                  li.color = -1;
                }

                if (this.editAreaId && li.data.AreaId == this.editAreaId) {
                  li.color = 3;
                }

                if (areaFound) {
                  const o365Name = areas[k].o365_name;
                  switch (utype) {
                    case 'internal':
                      if (!o365Name || isNaN(o365Name)) {
                        li.color = -1;
                      } else if (bookingsLength) {
                        this.addRecentColor(li, dateStr, bookings);
                      }
                      break;

                    case 'okta':
                    case 'office365':
                    case 'okta':
                      if (!o365Name) {
                        li.color = -1;
                      } else if (isNaN(o365Name)) {
                        li.color = o365Name.includes('google.com') ? -1 : 0;
                      } else if (bookingsLength) {
                        this.addRecentColor(li, dateStr, bookings);
                      }
                      break;

                    case 'google':
                      if (!o365Name) {
                        li.color = -1;
                      } else if (isNaN(o365Name)) {
                        li.color = o365Name.includes('google.com') ? 0 : -1;
                      } else if (bookingsLength) {
                        this.addRecentColor(li, dateStr, bookings);
                      }
                      break;

                    default:
                      break;
                  }
                }

                break;
              }
            }
          }
          this.redrawLayers();
          this.startCount();

        }), 'areaColorsSub');
  }

  private getCommunityMapAreaColors(date: any, user: any, userId: string, groupId: string): void {
    if (this.isDestroyed || !this.loadingSubject) {
      return;
    }
    let url: string = `community/highlight-map?floorId=${this.floorId}&date=${date}`;
    if (userId) {
      url += `&UserId=${userId}`;
    } else if (groupId) {
      url += `&GroupId=${groupId}`;
    }
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => {
          this.loadingSubject.next(false);
          this.updateFilters();
        }))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }

          const colors = res.colors;
          const keys = Object.keys(colors);
          const size = keys.length;
          const areas = this.areas;
          const layers = this.layers;
          const length = layers.length;
          const utype = user.utype;

          for (let i = 0; i < length; i++) {

            const li = layers[i];
            li.color = undefined;
            li.waiting = undefined;
            li.occupancy = undefined;

            for (let j = 0; j < size; j++) {

              const a = keys[j];
              const c = colors[a];

              if (li.data.areaName == a) {

                li.waiting = c.waiting;
                li.occupancy = c.occupancy;

                const k = areas.findIndex(x => x.areaName == a);
                const areaFound: boolean = k > -1;

                if (li.waiting) {
                  li.color = 1;
                } else if (li.occupancy > 0) {
                  li.color = 2;
                } else if (areaFound) {
                  li.color = 0;
                } else {
                  li.color = -1;
                }

                if (areaFound) {
                  const o365Name = areas[k].o365_name;

                  switch (utype) {
                    case 'internal':
                      li.color = (!o365Name || isNaN(o365Name)) ? -1 : 0;
                      break;

                    case 'okta':
                    case 'office365':
                    case 'okta':
                      if (!o365Name) {
                        li.color = -1;
                      } else if (isNaN(o365Name)) {
                        li.color = o365Name.includes('google.com') ? -1 : 0;
                      }
                      break;

                    case 'google':
                      if (!o365Name) {
                        li.color = -1;
                      } else if (isNaN(o365Name)) {
                        li.color = o365Name.includes('google.com') ? 0 : -1;
                      }
                      break;

                    default:
                      break;
                  }
                }

                const u = c.user;
                if (u) {
                  if (li.data.layerType != 'Image') {
                    li.color = 4;
                    li.data.areaName = '';
                  }
                  const ll = { 'data': { ...li.data } };
                  layers.push(ll);
                  ll.data.previousLayerType = ll.data.layerType;
                  ll.data.layerType = 'Image';
                  ll.data.userName = u.firstName + ' ' + u.lastName;
                  ll.data.userPicture = u.picture;
                }

                break;
              }
            }
          }

          this.redrawLayers();
          this.startCount();

        }), 'communityColorsSub');
  }

  private startCount(): void {
    if (this.countdown) {
      const to = setTimeout(() => {
        clearTimeout(to);
        if (this.isDestroyed) {
          return;
        }
        this.countdown.restart();
        this.countdown.begin();
        this.isCountdownRunning = true;
      });
    }
  }

  clearAllFilters(): void {
    this.capacityFilter = null;
    this.amenityFilter = [];
    this.neighborhoodFilter = [];
    this.areaTypeFilter = [];
  }

  private redrawLayers(layers: Layer[] = this.layers): void {
    const map = this.map;
    if (!map) {
      return;
    }
    const array = [...map.getLayers().getArray()];
    for (let j = 0; j < array.length; j++) {
      const layer = array[j];
      if (layer instanceof Vector) {
        map.removeLayer(layer);
      }
    }
    const features = this.mapService.createFeatures(layers, null, true);
    map.getLayers().extend([features]);
  }

  updateMap(floorId: string, date: any, startTime: any, endTime: any, container: string, fromCommunity?: boolean, UID?, editAreaId?, Id?) {
    if (this.isDestroyed) {
      return;
    }
    this.isNeighborhoodFilter = false;
    this.clearMap();
    this.getMapData(floorId, date, startTime, endTime, container, fromCommunity, this.userId, UID, editAreaId, Id, this.groupId);
  }

  async refreshMap(): Promise<void> {
    this.loadingSubject.next(true);
    this.clearRecentBookings();
    const user = await this.storage.getUser();
    if (this.fromCommunity) {
      this.getCommunityMapAreaColors(this.date, user, this.userId, this.groupId);
    } else {
      this.getAreaColors(this.date, this._startTime, this._endTime, user);
    }
  }

  private updateFilters(): void {
    if (this.isHome) {
      return;
    }
    if (this.capacityFilter?.length > 0) {
      this.applyCapacityFilters(this.capacityFilter);
    }
    if (this.neighborhoodFilter?.length > 0) {
      this.applyNeighborhoodFilters(this.neighborhoodFilter);
    }
    if (this.areaTypeFilter?.length > 0) {
      this.applyAreaTypeFilters(this.areaTypeFilter);
    }
    if (this.amenityFilter?.length > 0) {
      this.applyAmenitiesFilters(this.amenityFilter);
    }
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed) {
        return;
      }
      this.getAmenitiesAreatypes();
    }, 3000);
  }

  private saveFloorDetails(data: Floor): boolean {
    if (!data) {
      return true;
    }
    if (!this.timeZone) {
      console.warn('No timezone found');
    }
    this.timeZone = data.timezone || this.timeZone;
    const location = {
      locationId: data.LocationId,
      locationName: data.locationName,
      timeZone: this.timeZone
    };
    const building = {
      locationId: data.LocationId,
      buildingId: data.BuildingId,
      buildingName: data.buildingName,
      bookingStartTime: data.bookingStartTime,
      bookingEndTime: data.bookingEndTime
    };
    const floor = {
      buildingId: data.BuildingId,
      floorId: data.FloorId,
      floorName: data.floorName
    };
    this.location = location;
    this.building = building;
    this.floor = floor;

    if (!data.isAllowed) {
      this.storage.saveBuildingFloor(undefined);
      return false;
    }

    this.storage.saveBuildingFloor({ location, building, floor });
    return true;
  }

  applyNeighborhoodFilters(neighborhoods: any[]): void {
    this.clearFilter('neighborhood');
    this.neighborhoodFilter = neighborhoods;
    let layersToRemove = [];

    this.layers.forEach(l => {
      // ===== Check for Capacity ====== //
      if (neighborhoods && neighborhoods.length > 0) {
        let foundNEcounter = 0;
        neighborhoods.forEach((ne) => {
          if (l.data.neighborhoodId == ne.Id) {
            foundNEcounter++;
          }
        });

        if (foundNEcounter < 1) {
          layersToRemove.push(l.data.AreaId);
        }
      }
    });

    if (layersToRemove.length > 0) {
      layersToRemove = layersToRemove.filter((elem, index, self) => {
        return index === self.indexOf(elem);
      });

      const mapLayers = [...this.map.getLayers().getArray()];
      mapLayers.forEach(layer => {
        if (layer instanceof Vector) {
          layersToRemove.forEach(r => {
            layer.getSource().removeFeature(layer.getSource().getFeatureById(r));
          });
        }
      });
    }
  }

  applyAmenitiesFilters(amenities: any[]): void {
    this.clearFilter('amenities');
    this.amenityFilter = amenities;
    let layersToRemove = [];

    this.layers.forEach(l => {
      // ===== Check for Capacity ====== //
      if (amenities?.length > 0) {
        let foundAMCounter = 0;
        amenities.forEach((am) => {
          if (l.data.amenities.length > 0) {
            l.data.amenities.forEach(a => {
              if (a.AmenityId == am.AmenityId) {
                foundAMCounter++;
              }
            })
          };
        });

        if (foundAMCounter < 1) {
          layersToRemove.push(l.data.AreaId);
        }
      }
    });

    if (layersToRemove.length > 0) {
      layersToRemove = layersToRemove.filter((elem, index, self) => {
        return index === self.indexOf(elem);
      });

      const mapLayers = [...this.map.getLayers().getArray()];
      mapLayers.forEach(layer => {
        if (layer instanceof Vector) {
          layersToRemove.forEach(r => {
            layer.getSource().removeFeature(layer.getSource().getFeatureById(r));
          });
        }
      });
    }
  }

  applyAreaTypeFilters(areaTypes: any[]): void {
    this.clearFilter('areaType');
    this.areaTypeFilter = areaTypes;
    let layersToRemove = [];
    this.layers.forEach(l => {
      // ===== Check for Capacity ====== //
      if (areaTypes?.length > 0) {
        let foundARCounter = 0;
        areaTypes.forEach((ar: any) => {
          if (l.data.AreaTypeId == ar.AreaTypeId) {
            foundARCounter++;
          }
        });

        if (foundARCounter < 1) {
          layersToRemove.push(l.data.AreaId);
        }
      }
    });

    if (layersToRemove.length > 0) {
      layersToRemove = layersToRemove.filter((elem, index, self) => {
        return index === self.indexOf(elem);
      });
      const mapLayers = [...this.map.getLayers().getArray()];
      mapLayers.forEach(layer => {
        if (layer instanceof Vector) {
          layersToRemove.forEach(r => {
            layer.getSource().removeFeature(layer.getSource().getFeatureById(r));
          });
        }
      });
    }
  }

  applyCapacityFilters(capacity: any): void {
    this.clearFilter('capacity');
    this.capacityFilter = capacity;
    if (!capacity) {
      return;
    }
    let layersToRemove = [];

    this.layers.forEach(l => {
      if (capacity == '16+') {
        if (+l.data.capacity < 16) {
          layersToRemove.push(l.data.AreaId);
        }
      } else {
        const lowerCap = +capacity.split('-')[0];
        const upperCap = +capacity.split('-')[1];
        if (!(+l.data.capacity >= lowerCap && +l.data.capacity <= upperCap)) {
          layersToRemove.push(l.data.AreaId);
        }
      }
    });

    if (layersToRemove.length > 0) {
      layersToRemove = layersToRemove.filter((elem, index, self) => {
        return index === self.indexOf(elem);
      });

      const mapLayers = [...this.map.getLayers().getArray()];
      mapLayers.forEach(layer => {
        if (layer instanceof Vector) {
          layersToRemove.forEach(r => {
            layer.getSource().removeFeature(layer.getSource().getFeatureById(r));
          });
        }
      })
    }
  }

  clearFilter(filter: string): void {
    if (this.isHome) {
      return;
    }
    this.redrawLayers();
    if (filter == 'capacity') {
      this.capacityFilter = null;
      if (this.areaTypeFilter) {
        this.applyAreaTypeFilters(this.areaTypeFilter);
      }
      if (this.amenityFilter) {
        this.applyAmenitiesFilters(this.amenityFilter);
      }
      if (this.neighborhoodFilter) {
        this.applyNeighborhoodFilters(this.neighborhoodFilter);
      }
    } else if (filter == 'neighborhood') {
      this.neighborhoodFilter = null;
      if (this.areaTypeFilter) {
        this.applyAreaTypeFilters(this.areaTypeFilter);
      }
      if (this.amenityFilter) {
        this.applyAmenitiesFilters(this.amenityFilter);
      }
      if (this.capacityFilter) {
        this.applyCapacityFilters(this.capacityFilter);
      }
    } else if (filter == 'areaType') {
      this.areaTypeFilter = null;
      if (this.neighborhoodFilter) {
        this.applyNeighborhoodFilters(this.neighborhoodFilter);
      }
      if (this.amenityFilter) {
        this.applyAmenitiesFilters(this.amenityFilter);
      }
      if (this.capacityFilter) {
        this.applyCapacityFilters(this.capacityFilter);
      }
    } else if (filter == 'amenities') {
      this.amenityFilter = null;
      if (this.neighborhoodFilter) {
        this.applyNeighborhoodFilters(this.neighborhoodFilter);
      }
      if (this.areaTypeFilter) {
        this.applyAreaTypeFilters(this.areaTypeFilter);
      }
      if (this.capacityFilter) {
        this.applyCapacityFilters(this.capacityFilter);
      }
    }
  }

  private getAmenitiesAreatypes(): void {
    if (this.amenitiesSubject?.getValue()?.length || !this.filtersLoadingSubject) {
      return;
    }
    this.filtersLoadingSubject.next(true);
    const url = `assets/get-amenities-areatypes?floorId=${this.floorId}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.filtersLoadingSubject.next(false)))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.amenitiesSubject.next(res.amenities);
          this.areaTypesSubject.next(res.areaTypes);
          const neighborhoods = res.neighborhoods.filter((n: any) => this.areas.some(a => a.neighborhoodId == n.Id));
          this.neighborhoodsSubject.next(neighborhoods);
        }), 'amenitiesAreaTypesSub');
  }

  private async popupScheduleInformation(areaId: string): Promise<any> {
    const modal = await this.modalController.create({
      component: ReserveBookingPage,
      breakpoints: [0, 0.2, 0.5, 1],
      initialBreakpoint: 1.0,
      canDismiss: true,
      componentProps: {
        areaId,
        floorId: this.floorId,
        selectedDate: this.date,
        startTime: this._startTime,
        endTime: this._endTime,
        timeZone: this.timeZone,
        bookingUID: this.bookingUID,
        generalAdmissionId: this.generalAdmissionId,
        editAreaId: this.editAreaId,
        organizer: this.organizer,
        guest: this.guest,
        source: 'map'
      }
    });
    modal.onDidDismiss().then((data) => {
      if (!data.data) {
        if (this.isHome) {
          this.pageRefreshSubject.next();
        } else if (this.editAreaId || this.generalAdmissionId) {
          this.updateMap(this.floorId, this.date, this._startTime, this._endTime, this.container);
        } else {
          this.fromPopupScheduleInfo = true;
          this.updateMap(this.floorId, this.date, this._startTime, this._endTime, this.container, this.fromCommunity);
        }
      }
    });
    await modal.present();
  }

  async getLastBooking(): Promise<any> {
    return new Promise((resolve, reject) => {
      const url: string = 'booking/my-last-booking';
      this.addSubscription(
        this.api.get(url)
          .pipe(take(1))
          .subscribe({
            next: (res: any) => {
              if (this.isDestroyed) {
                reject();
                return;
              }
              resolve(res.data);
            },
            error: (_error: any) => {
              resolve(null);
            }
          }
          ), 'lastBookingSub');
    });
  }

  loadEmergencyPersonnelBookings(ep: EmergencyPersonnel): void {
    if (!ep?.value) {
      this.redrawLayers();
      return;
    }
    this.isEPBookingsLoading = true;
    const date = this.moment(this.date).format('YYYY-MM-DD');
    const startTime = this.moment(this._startTime).format('HH:mm:ss');
    const endTime = this.moment(this._endTime).format('HH:mm:ss');
    const start = this.moment(`${date} ${startTime}`).format('YYYY-MM-DDTHH:mm:ss');
    const end = this.moment(`${date} ${endTime}`).format('YYYY-MM-DDTHH:mm:ss');
    const url: string = `booking/emergency-personnel-bookings?start=${start}&end=${end}&FloorId=${this.floorId}&emergencyPersonnel=${ep.value}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.isEPBookingsLoading = false))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const map = this.map;
          if (!map) {
            return;
          }
          const bookings: EmergencyPersonnelBooking[] = res.items || [];
          const layers: Layer[] = [];
          const size = this.layers.length;
          for (let i = 0; i < size; i++) {
            const li = copy(this.layers[i]);
            const booking = bookings.find(x => x.areaId == li.data.AreaId);
            if (booking) {
              layers.push(li);
              li.color = 4;
              li.data.areaName = '';
              const ll = { 'data': { ...li.data } };
              layers.push(ll);
              ll.data.previousLayerType = ll.data.layerType;
              ll.data.layerType = 'Image';
              ll.data.userName = booking.name;
              ll.data.userPicture = booking.picture;
            }
          }
          this.redrawLayers(layers);
        }), 'epBookingsSub');
  }

}
