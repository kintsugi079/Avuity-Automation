import { Injectable, Injector } from '@angular/core';
import { ModalController, NavController } from '@ionic/angular';
import { extendMoment } from 'moment-range';
import { CountdownComponent } from 'ngx-countdown';
import Map from 'ol/Map';
import Vector from 'ol/layer/Vector';
import { BehaviorSubject, catchError, finalize, Observable, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { AlertService } from '../../services/alerts/alerts.service';
import { MapService } from '../../services/map/map.service';
import { copy } from '../../utils/copy';
import { EmergencyPersonnel } from '../admin/system/users/users.model';
import { ReserveBookingPage } from '../modals/reserve-booking/reserve-booking.page';
import { recentBookings$ } from './../modals/reserve-booking/reserve-booking.shared';
import { Amenity, Area, AreaType, EmergencyPersonnelBooking, Layer, MapData, Neighborhood } from './map.model';

@Injectable()
export class MapBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private filtersLoadingSubject = new Subject<boolean>();
  isFiltersLoading$ = this.filtersLoadingSubject.asObservable();

  private layersSubject = new BehaviorSubject<Layer[]>([]);
  layers$ = this.layersSubject.asObservable();

  private amenitiesSubject = new BehaviorSubject<Amenity[]>([]);
  private areaTypesSubject = new BehaviorSubject<AreaType[]>([]);
  private neighborhoodsSubject = new BehaviorSubject<Neighborhood[]>([]);

  private map: Map;

  private layers: Layer[] = [];

  private areas: Area[] = [];

  private location: any;

  private building: any;

  private floor: any

  private countDown!: CountdownComponent;

  private fromCommunity: boolean;

  private editAreaId: any;

  private bookingUID: any;

  private generalAdmissionId: any;

  private fromPopupScheduleInfo: boolean = false;

  private floorId: any;

  private _startTime: any;

  private _endTime: any;

  private date: any;

  private userId: any;

  private organizer: any;

  private groupId: any;

  private Moment = extendMoment((this._moment as any).default || this._moment);

  private filterList: any[]; // filter list either recent bookings or favorites

  capacityFilter: string;

  amenityFilter: Amenity[];

  neighborhoodFilter: Neighborhood[];

  areaTypeFilter: AreaType[];

  timeZone: string;

  isNeighborhoodFilter: boolean = false;

  noMapFound: boolean = false;

  isCountdownRunning: boolean = false;

  assets: any; // Storing for MapDetailsComponent

  isEPBookingsLoading: boolean;

  emergencyPersonnel: EmergencyPersonnel; // selection

  get locationName(): string {
    return this.location?.locationName;
  }

  get buildingName(): string {
    return this.building?.buildingName;
  }

  get floorName(): string {
    return this.floor?.floorName;
  }

  constructor(
    injector: Injector,
    private nav: NavController,
    private alert: AlertService,
    private modalController: ModalController,
    private mapService: MapService,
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

  setOrganizer(organizer: any): void {
    this.organizer = organizer;
  }

  getBookingRestrictions(floorId, organizer, month, selectedDate) {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('month', month.toString());
    if (organizer) formData.append('organizer', organizer.UserId);
    const url: string = 'user/booking-restriction';
    return new Promise(async (resolve, reject) => {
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
            if (+res.building.advanceBookingdays && +res.building.advanceBookingdays > 0) {
              selectedDate = this.moment().add(+res.building.advanceBookingdays - 1, 'days').format('YYYY-MM-DD');
            }
            selectedDate = this.checkIfValidDate(selectedDate, res);
            resolve(selectedDate);
          },
            (err) => {
              reject()
              switch (err.error.statusCode) {
                case 404:
                  this.toast.presentToast(err.error.message, 2000);
                  break;
                default:
                  this.toast.presentToast('Errors.Issue-connecting-to-server', 4000);
                  break;
              }
            }), 'bookingRestrictionsSub');
    });
  }

  checkIfValidDate(selectedDate, restrictions) {
    let resolve = true;
    if (!restrictions.weekdaysAllowed.includes(this.moment(selectedDate).locale('en').format('ddd'))) {
      resolve = false;
      let newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate, restrictions)
    }
    if (restrictions.datesBlocked && restrictions.datesBlocked.length > 0
      && restrictions.datesBlocked.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      let newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate, restrictions)
    }
    if (restrictions.floorCapacity && restrictions.floorDates && restrictions.floorDates.length > 0
      && restrictions.floorDates.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      let newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate, restrictions)
    }
    if (restrictions.userWeeklyLimit) {
      let startWeek = this.moment(selectedDate).startOf('week');
      let endWeek = this.moment(selectedDate).endOf('week');
      let weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));
      let bookedCount = 0
      weekRange.forEach((wr) => {
        if (restrictions.userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          bookedCount++
        }
      })
      if (bookedCount >= restrictions.userWeeklyLimit) {
        if (restrictions.userBookedDates.includes(selectedDate)) {
          resolve = true;
        } else {
          resolve = false;
          let newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
          return this.checkIfValidDate(newDate, restrictions);
        }
      }
    }
    if (resolve) {
      return selectedDate;
    }
  }

  clearRecentBookings(): void {
    recentBookings$.next([]);
  }

  async getMapData(
    floorId: number, date, startTime, endTime, container: string,
    fromCommunity?: boolean, userId?: any, UID?: any, editAreaId?: any,
    Id?: any, isHome?: boolean, groupId?: any, filterList?: any[]
  ) {
    if (this.isDestroyed || !this.loadingSubject) {
      return;
    }
    this.loadingSubject.next(true);
    this.noMapFound = false;
    const d = this.moment(date).format('YYYY-MM-DD');
    let url = `map/map-data?floorId=${floorId}&date=${d}`;
    if (this.organizer) {
      url += '&organizer=' + this.organizer.UserId;
    }
    this.floorId = floorId;
    this._startTime = startTime;
    this._endTime = endTime;
    this.date = date;
    this.userId = userId;
    this.groupId = groupId;

    this.filterList = filterList;

    this.addSubscription(
      this.api.get(url)
        .pipe(
          take(1),
          catchError((error: any) => {
            this.loadingSubject.next(false);
            return throwError(() => error);
          })
        )
        .subscribe((data: MapData) => {
          if (this.isDestroyed) {
            return;
          }
          this.areas = data?.areas || [];
          const layers = (data?.layers || []).map((raw) => {
            return { data: raw, isSensor: 0, color: null, waiting: null, occupancy: null };
          });
          this.layers = layers;
          this.layersSubject.next(layers);
          this.fromCommunity = fromCommunity;
          this.bookingUID = UID;
          this.generalAdmissionId = Id;
          this.editAreaId = editAreaId;

          if (isHome) {
            startTime = this._moment.tz(this.date + ' ' + data.map.bookingStartTime, 'YYYY-MM-DD hh:mm A', this.timeZone).format('YYYY-MM-DDTHH:mm:ss');
            endTime = this._moment.tz(this.date + ' ' + data.map.bookingEndTime, 'YYYY-MM-DD hh:mm A', this.timeZone).format('YYYY-MM-DDTHH:mm:ss');
          }

          this.map = this.mapService.generateMap(data.map, container);
          const features = this.mapService.createFeatures(layers, null, true);
          this.map.getLayers().extend([features]);

          this.map.on('singleclick', (e: any) => {
            this.map.forEachFeatureAtPixel(e.pixel, async (feature, _layer) => {
              if (this.isCountdownRunning) {
                this.storage.getUser().then((user) => {
                  this.areas.forEach((a: Area) => {
                    if (a.AreaId === +feature.getProperties().id) {
                      let isAlert = false;
                      this.layers.forEach((l: any) => {
                        if (a.AreaId == l.data.AreaId) {
                          if (l.color == 2) {
                            isAlert = true;
                            this.alert.simpleAlert('', '', 'This area is already booked', 'ok');
                          } else if (l.color == 4) {
                            isAlert = true;
                          }
                        }
                      })
                      if (!isAlert) {
                        switch (user.utype) {
                          case 'internal':
                            if (!a.o365_name) {
                              this.alert.simpleAlert('', '', 'This area is not bookable.', 'ok');
                            } else if (isNaN(a.o365_name)) {
                              if (a.o365_name.includes('google.com')) {
                                this.alert.simpleAlert('', '', 'Please login via Google to book this area', 'ok');
                              } else if (!a.o365_name.includes('google.com')) {
                                this.alert.simpleAlert('', '', 'Please login via Office365 to book this area.', 'ok');
                              } else {
                                this.alert.simpleAlert('', '', 'This area is not bookable.', 'ok');
                              }
                            } else {
                              if (isHome) {
                                this.popupScheduleInformation(feature.getProperties().id, feature.getProperties().name, floorId, date, startTime, endTime, true);
                              } else {
                                this.popupScheduleInformation(feature.getProperties().id, feature.getProperties().name, floorId, date, startTime, endTime);
                              }
                            }
                            break;
                          case 'office365':
                            if (!a.o365_name) {
                              this.alert.simpleAlert('', '', 'This area is not bookable', 'ok');
                            } else if (isNaN(a.o365_name)) {
                              if (a.o365_name.includes('google.com')) {
                                this.alert.simpleAlert('', '', 'Please login via Google to book this area', 'ok');
                              } else if (!a.o365_name.includes('google.com')) {
                                if (isHome) {
                                  this.popupScheduleInformation(feature.getProperties().id, feature.getProperties().name, floorId, date, startTime, endTime, true);
                                } else {
                                  this.popupScheduleInformation(feature.getProperties().id, feature.getProperties().name, floorId, date, startTime, endTime);
                                }
                              }
                            } else {
                              if (isHome) {
                                this.popupScheduleInformation(feature.getProperties().id, feature.getProperties().name, floorId, date, startTime, endTime, true);
                              } else {
                                this.popupScheduleInformation(feature.getProperties().id, feature.getProperties().name, floorId, date, startTime, endTime);
                              }
                            }
                            break;
                          case 'google':
                            if (!a.o365_name) {
                              this.alert.simpleAlert('', '', 'This area is not bookable', 'ok');
                            } else if (isNaN(a.o365_name)) {
                              if (a.o365_name.includes('google.com')) {
                                this.popupScheduleInformation(feature.getProperties().id, feature.getProperties().name, floorId, date, startTime, endTime);
                              } else if (!a.o365_name.includes('google.com')) {
                                this.alert.simpleAlert('', '', 'Please login via Office365 to book this area.', 'ok');
                              }
                            } else {
                              if (isHome) {
                                this.popupScheduleInformation(feature.getProperties().id, feature.getProperties().name, floorId, date, startTime, endTime, true);
                              } else {
                                this.popupScheduleInformation(feature.getProperties().id, feature.getProperties().name, floorId, date, startTime, endTime);
                              }
                            }
                            break;
                        }
                      }
                    }
                  });
                });
              } else {
                this.alert.simpleAlert('', '', 'Refresh the map to confirm booking', 'Ok');
              }
            });
          });

          this.storage.getUser().then((user: any) => {
            if (fromCommunity) {
              this.getComminityMapAreaColors(floorId, date, user, userId, groupId);
            } else {
              this.getOccupancyLayers(floorId, date, startTime, endTime, user);
            }
          });
          this.storage.setMapFound(true);
        },
          (err) => {
            switch (err.error.statusCode) {
              case 404:
                this.toast.presentToast(err.error.message, 2000);
                if (err.error.message == 'Map not found') {
                  this.noMapFound = true;
                }
                this.storage.setMapFound(false);
                break;
              default:
                this.toast.presentToast('Errors.Issue-connecting-to-server', 4000);
                break;
            }
          }), 'mapDataSub');
  }

  private getOccupancyLayers(floorId, date, startTime, endTime, user): void {
    this.loadingSubject.next(true);
    delete this.emergencyPersonnel;
    const tz = this.zoneName;
    const dt = this.moment(date).format('YYYY-MM-DD');
    const start = this.moment(startTime).add(1, 'minute').format('hh:mmA');
    const end = this.moment(endTime).subtract(1, 'minute').format('hh:mmA');
    // Added date as parameter to solve issue mentiond in APD-3735
    const url = 'map/get-area-colors?date=' + dt + '&floorId=' + floorId + '&startTime=' + start + '&endTime=' + end + '&timeZone=' + tz
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => {
          this.updateFilters();
          this.loadingSubject.next(false);
        }))
        .subscribe((areas: any) => {
          if (this.isDestroyed) {
            return;
          }
          const filters: string[] = (this.filterList || []).map(x => x.areaName);
          let keys: string[] = Object.keys(areas.colors);
          if (filters?.length) {
            keys = keys.filter(x => filters.includes(x));
          }

          const av = this.areas;
          const layers = this.layers;
          for (let [index, _val] of layers.entries()) {

            const li = layers[index];

            keys.forEach((a: string) => {
              if (li.data.areaName === a) {
                let j = av?.findIndex(i => i.areaName === a)
                li.waiting = areas.colors[a].waiting;
                li.occupancy = areas.colors[a].occupancy;

                if (li.waiting) {
                  li.color = 1;
                } else if (li.occupancy > 0) {
                  li.color = 2;
                }

                if (!li.color && j != null && j != undefined && j > -1) {
                  li.color = 0;
                } else if (!li.color) {
                  li.color = -1;
                }

                if (this.editAreaId) {
                  if (li.data.AreaId == this.editAreaId) {
                    li.color = 3;
                  }
                }
                if (j != null && j != undefined && j > -1) {
                  if (user.utype === 'internal') {
                    if (!av[j].o365_name) {
                      li.color = -1;
                    } else if (isNaN(Number(av[j].o365_name))) {
                      if (av[j].o365_name.includes('google.com')) {
                        li.color = -1;
                      } else if (!av[j].o365_name.includes('google.com')) {
                        li.color = -1;
                      }
                      else {
                        li.color = 0;
                      }
                    } else {
                      this.addRecentColor(li, dt);
                    }
                  }
                  else if (user.utype === 'office365') {
                    if (!av[j].o365_name) {
                      li.color = -1;
                    } else if (isNaN(Number(av[j].o365_name))) {
                      if (av[j].o365_name.includes('google.com')) {
                        li.color = -1;
                      } else {
                        li.color = 0;
                      }
                    } else {
                      this.addRecentColor(li, dt);
                    }
                  }
                  else if (user.utype === 'google') {
                    if (!av[j].o365_name) {
                      li.color = -1;
                    } else if (isNaN(Number(av[j].o365_name))) {
                      if (!av[j].o365_name.includes('google.com')) {
                        li.color = -1;
                      } else {
                        li.color = 0;
                      }
                    }
                  }
                }

              }
            });
          }

          this.redrawOriginalLayers();

          if (this.fromPopupScheduleInfo) {
            if (this.capacityFilter)
              this.applyCapacityFilters(this.capacityFilter);
            if (this.neighborhoodFilter)
              this.applyNeighborhoodFilters(this.neighborhoodFilter);
            if (this.amenityFilter)
              this.applyAmenitiesFilters(this.amenityFilter);
            if (this.areaTypeFilter)
              this.applyAreaTypeFilters(this.areaTypeFilter);

            this.fromPopupScheduleInfo = false;
          }
          if (this.countDown) {
            this.countDown.restart();
            this.countDown.begin();
            this.isCountdownRunning = true;
          }
        }), 'areaColorsSub');
  }

  private addRecentColor(l: Layer, date: string): void {
    const bookings = recentBookings$.getValue();
    const length = bookings?.length;
    if (!length) {
      return;
    }
    for (let i = 0; i < length; i++) {
      const booking = bookings[i];
      if (booking.areaId == l.data.AreaId && booking.date == date) {
        l.color = 5;
        this.clearRecentBookings();
        break;
      }
    }
  }

  setCountDownComponent(countDown: CountdownComponent): void {
    this.countDown = countDown;
  }

  refreshMap(): void {
    this.isNeighborhoodFilter = false;
    this.clearRecentBookings();
    this.storage.getUser().then((user: any) => {
      if (this.fromCommunity) {
        this.getComminityMapAreaColors(this.floorId, this.date, user, this.userId, this.groupId);
      } else {
        this.getOccupancyLayers(this.floorId, this.date, this._startTime, this._endTime, user);
      }
    });
  }

  countdownEventHandler(event: any): void {
    if (event.action === 'done') {
      this.isCountdownRunning = false;
    }
  }

  private getComminityMapAreaColors(floorId, date, user, userId, groupId): void {
    this.loadingSubject.next(true);
    let url = `community/highlight-map?date=${date}&floorId=${floorId}`;
    if (userId) {
      url += `&UserId=${userId}`;
    } else if (groupId) {
      url += `&GroupId=${groupId}`;
    }
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => {
          this.updateFilters();
          this.loadingSubject.next(false);
        }))
        .subscribe((areas: any) => {
          if (this.isDestroyed) {
            return;
          }
          const keys = Object.keys(areas.colors);
          const av = this.areas;
          const layers = this.layers;

          for (let [index, _val] of layers.entries()) {

            const li = layers[index];

            keys.forEach((a) => {

              if (li.data.areaName === a) {
                let j = av?.findIndex(i => i.areaName === a)
                if (j != null && j != undefined && j > -1) {
                  switch (user.utype) {
                    case 'internal':
                      if (!av[j].o365_name) {
                        li.color = -1;
                      } else if (isNaN(Number(av[j].o365_name))) {
                        if (av[j].o365_name.includes('google.com')) {
                          li.color = -1;
                        } else if (!av[j].o365_name.includes('google.com')) {
                          li.color = -1;
                        } else {
                          li.color = -1;
                        }
                      } else {
                        li.color = 0;
                      }
                      break;
                    case 'office365':
                      if (!av[j].o365_name) {
                        li.color = -1;
                      } else if (isNaN(Number(av[j].o365_name))) {
                        if (av[j].o365_name.includes('google.com')) {
                          li.color = -1;
                        } else {
                          li.color = 0;
                        }
                      }
                      break;
                    case 'google':
                      if (!av[j].o365_name) {
                        li.color = -1;
                      } else if (isNaN(Number(av[j].o365_name))) {
                        if (!av[j].o365_name.includes('google.com')) {
                          li.color = -1;
                        } else {
                          li.color = 0;
                        }
                      }
                      break;
                  }
                }
                li.waiting = areas.colors[a].waiting;
                li.occupancy = areas.colors[a].occupancy;

                if (li.waiting) {
                  li.color = 1;
                } else if (li.occupancy > 0) {
                  li.color = 2;
                }
                const u = areas.colors[a].user;
                if (u) {
                  if (li.data.layerType != 'Image') {
                    li.color = 4;
                    li.data.areaName = '';
                  }
                  const ll = { 'data': { ...li.data } };
                  layers.push(ll);
                  ll.data.previousLayerType = ll.data.layerType;
                  ll.data.layerType = 'Image';
                  ll.data.userName = u.firstName + ' ' + u.lastName
                  ll.data.userPicture = u.picture;
                }

                if (!li.color && j != null && j != undefined && j > -1) {
                  li.color = 0;
                } else if (!li.color) {
                  li.color = -1;
                }
              }
            });
          };

          this.redrawOriginalLayers();

          if (this.countDown) {
            this.countDown.restart();
            this.countDown.begin();
            this.isCountdownRunning = true;
          }
        }), 'communityColorsSub');
  }

  clearAllFilters(): void {
    this.capacityFilter = null;
    this.amenityFilter = [];
    this.neighborhoodFilter = [];
    this.areaTypeFilter = [];
  }

  private redrawOriginalLayers(): void {
    const map = this.map;
    if (!map) {
      return;
    }
    const array = [...map.getLayers().getArray()];
    const length = array.length;
    for (let j = 0; j < length; j++) {
      const layer = array[j];
      if (layer instanceof Vector) {
        map.removeLayer(layer);
      }
    }
    const features = this.mapService.createFeatures(this.layers, null, true);
    map.getLayers().extend([features]);
  }

  updateMap(floorId, date, startTime, endTime, container, fromCommunity, UID?, editAreaId?, Id?, isHome?) {
    if (this.isDestroyed) {
      return;
    }
    this.isNeighborhoodFilter = false;
    this.clearMap();
    this.getMapData(floorId, date, startTime, endTime, container, fromCommunity, this.userId, UID, editAreaId, Id, isHome, this.groupId);
  }

  private updateFilters(): void {
    if (this.areaTypeFilter && this.areaTypeFilter.length > 0) {
      this.applyAreaTypeFilters(this.areaTypeFilter);
    }
    if (this.capacityFilter && this.capacityFilter.length > 0) {
      this.applyCapacityFilters(this.capacityFilter);
    }
    if (this.amenityFilter && this.amenityFilter.length > 0) {
      this.applyAmenitiesFilters(this.amenityFilter);
    }
  }

  async getFloorDetail(floorId: any, organizer?: any): Promise<any> {
    this.loadingSubject.next(true);
    return new Promise(async (resolve, _reject) => {
      let url = 'assets/get-floor-detail?floorId=' + floorId;
      if (organizer) url += `&organizer=` + organizer.UserId;
      this.addSubscription(
        this.api.get(url)
          .pipe(
            take(1),
            catchError((error: any) => {
              this.loadingSubject.next(false);
              return throwError(() => error);
            })
          )
          .subscribe((res) => {
            if (this.isDestroyed) {
              return;
            }
            const location = { locationId: res.data.LocationId, locationName: res.data.locationName, timeZone: this.timeZone }
            const building = {
              locationId: res.data.LocationId,
              buildingId: res.data.BuildingId,
              buildingName: res.data.buildingName,
              bookingStartTime: res.data.bookingStartTime,
              bookingEndTime: res.data.bookingEndTime
            };
            const floor = { buildingId: res.data.BuildingId, floorId: res.data.FloorId, floorName: res.data.floorName };
            this.location = location;
            this.building = building;
            this.floor = floor;
            if (!res.data.isAllowed) {
              this.loadingSubject.next(false);
              this.storage.saveBuildingFloor(undefined)
              resolve(false);
            } else {
              this.storage.saveBuildingFloor({ location: location, building: building, floor: floor })
              resolve(res.data);
            }
          }), 'floorsDataSub');
    });
  }

  applyNeighborhoodFilters(neighborhoods): void {
    this.clearFilter('neighborhood')
    this.neighborhoodFilter = neighborhoods;
    let layersToRemove = [];

    this.layers.forEach(l => {
      // ===== Check for Capacity ====== //
      if (neighborhoods && neighborhoods.length > 0) {
        let foundNEcounter = 0;
        neighborhoods.forEach((ne) => {
          if (l.data.neighborhoodId === ne.Id) {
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
      if (amenities && amenities.length > 0) {
        let foundAMCounter = 0;
        amenities.forEach((am) => {
          if (l.data.amenities.length > 0) {
            l.data.amenities.forEach(a => {
              if (a.Name.toLowerCase() === am.Name.toLowerCase()) {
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

  applyAreaTypeFilters(areaTypes): void {
    this.clearFilter('areaType');
    this.areaTypeFilter = areaTypes;
    let layersToRemove = [];
    this.layers.forEach(l => {
      // ===== Check for Capacity ====== //
      if (areaTypes && areaTypes.length > 0) {
        let foundARCounter = 0;
        areaTypes.forEach((ar) => {
          if (l.data.AreaTypeId === ar.AreaTypeId) {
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

  applyCapacityFilters(capacity): void {
    this.clearFilter('capacity');
    this.capacityFilter = capacity;
    let layersToRemove = [];

    this.layers.forEach(l => {
      if (capacity) {
        if (capacity === '16+') {
          if (+l.data.capacity < 16) {
            layersToRemove.push(l.data.AreaId);
          }
        } else {
          const lowerCap = +capacity.split('-')[0];
          const upperCap = +capacity.split('-')[1];
          if (+l.data.capacity >= lowerCap && +l.data.capacity <= upperCap) {
            // noop
          } else {
            layersToRemove.push(l.data.AreaId);
          }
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
    if (filter === 'capacity') {
      this.capacityFilter = null;
      this.redrawOriginalLayers();
      if (this.areaTypeFilter) {
        this.applyAreaTypeFilters(this.areaTypeFilter)
      }
      if (this.amenityFilter) {
        this.applyAmenitiesFilters(this.amenityFilter)
      }
      if (this.neighborhoodFilter) {
        this.applyNeighborhoodFilters(this.neighborhoodFilter);
      }
    } else if (filter === 'neighborhood') {
      this.neighborhoodFilter = null;
      this.redrawOriginalLayers();
      if (this.areaTypeFilter) {
        this.applyAreaTypeFilters(this.areaTypeFilter)
      }
      if (this.amenityFilter) {
        this.applyAmenitiesFilters(this.amenityFilter)
      }
      if (this.capacityFilter) {
        this.applyCapacityFilters(this.capacityFilter);
      }
    } else if (filter === 'areaType') {
      this.areaTypeFilter = null;
      this.redrawOriginalLayers();
      if (this.neighborhoodFilter) {
        this.applyNeighborhoodFilters(this.neighborhoodFilter)
      }
      if (this.amenityFilter) {
        this.applyAmenitiesFilters(this.amenityFilter)
      }
      if (this.capacityFilter) {
        this.applyCapacityFilters(this.capacityFilter);
      }
    } else if (filter === 'amenities') {
      this.amenityFilter = null;
      this.redrawOriginalLayers();
      if (this.neighborhoodFilter) {
        this.applyNeighborhoodFilters(this.neighborhoodFilter)
      }
      if (this.areaTypeFilter) {
        this.applyAreaTypeFilters(this.areaTypeFilter)
      }
      if (this.capacityFilter) {
        this.applyCapacityFilters(this.capacityFilter);
      }
    }
  }

  async getAmenitiesAreatypes(floorId: any): Promise<any> {
    this.filtersLoadingSubject.next(true);
    const url = `assets/get-amenities-areatypes?floorId=${floorId}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.filtersLoadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          this.amenitiesSubject.next(res.amenities);
          this.areaTypesSubject.next(res.areaTypes);
          const neighborhoods = res.neighborhoods.filter((n: any) => this.areas.some(a => a.neighborhoodId == n.Id));
          this.neighborhoodsSubject.next(neighborhoods);
        }), 'amenitiesAreaTypesSub');
  }

  private async popupScheduleInformation(areaId, _areaName, floorId, date, startTime, endTime, isHome?) {
    const modal = await this.modalController.create({
      component: ReserveBookingPage,
      breakpoints: [0, 0.2, 0.5, 1],
      initialBreakpoint: 1.0,
      canDismiss: true,
      componentProps: {
        areaId: areaId,
        floorId: floorId,
        selectedDate: date,
        startTime: startTime,
        endTime: endTime,
        timeZone: this.timeZone,
        bookingUID: this.bookingUID,
        generalAdmissionId: this.generalAdmissionId,
        editAreaId: this.editAreaId,
        organizer: this.organizer,
        areas: this.areas,
        source: 'map'
      }
    });
    modal.onDidDismiss().then((data) => {
      if (!data.data) {
        if (isHome) {
          this.fromPopupScheduleInfo = true;
          this.nav.navigateRoot('');
        } else {
          if (this.editAreaId || this.generalAdmissionId) {
            window.location.reload();
          } else {
            this.updateMap(floorId, date, startTime, endTime, 'map-container', this.fromCommunity);
            this.fromPopupScheduleInfo = true;
          }
        }
      }
    });
    await modal.present();
  }

  async getLastBooking(organizer: any): Promise<any> {
    const moment = this.moment();
    const start: string = moment.format('YYYY-MM-DD');
    const end: string = moment.add(1, 'month').format('YYYY-MM-DD');
    return new Promise(async (resolve, _reject) => {
      let url: string = `booking/my-bookings?start=${start}&end=${end}&timeZone=${this.zoneName}`;
      if (organizer) {
        url += `&organizer=${organizer.UserId}`;
      }
      this.addSubscription(
        this.api.get(url)
          .pipe(take(1))
          .subscribe((res: any) => {
            if (this.isDestroyed) {
              resolve(null);
              return;
            }
            const bookings: any[] = (res.data || []).sort((a: any, b: any) => {
              return a.bookedTime > b.bookedTime ? -1 : 1;
            });
            resolve(bookings[0]);
          }), 'getLastBookingSub');
    });
  }

  loadEmergencyPersonnelBookings(ep: EmergencyPersonnel): void {
    if (!ep?.value) {
      this.redrawOriginalLayers();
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

          const array = [...map.getLayers().getArray()];
          const length = array.length;
          for (let j = 0; j < length; j++) {
            const layer = array[j];
            if (layer instanceof Vector) {
              map.removeLayer(layer);
            }
          }

          const features = this.mapService.createFeatures(layers, null, true);
          map.getLayers().extend([features]);
        }), 'epBookingsSub');
  }

  //#region Observable Getters
  public get amenities$(): Observable<Amenity[]> {
    return this.amenitiesSubject.asObservable();
  }

  public get areaTypes$(): Observable<AreaType[]> {
    return this.areaTypesSubject.asObservable();
  }

  public get neighborhoods$(): Observable<Neighborhood[]> {
    return this.neighborhoodsSubject.asObservable();
  }
  //#endregion Observable Getters

}
