import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { AlertService } from '../../services/alerts/alerts.service';
import { DeviceService } from '../../services/device/device.service';
import { Booking, CommunityFeed, Favorite, Feed, GeneralAdmission, Group, Home, RemoveFavorite } from './home.model';

@Injectable()
export class HomeBll extends BaseBll {

  isMobileDevice: boolean;

  private userName: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  private home: BehaviorSubject<Home> = new BehaviorSubject<Home>(null);
  private recentBookings: BehaviorSubject<Booking[]> = new BehaviorSubject<Booking[]>([]);
  private allBookings: BehaviorSubject<Booking[]> = new BehaviorSubject<Booking[]>([]);
  private generalAdmissions: BehaviorSubject<GeneralAdmission[]> = new BehaviorSubject<GeneralAdmission[]>([]);
  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(null);
  private communityFeed: BehaviorSubject<CommunityFeed> = new BehaviorSubject<CommunityFeed>(null)
  private uniqueFeed: BehaviorSubject<Map<string, Map<string, Feed[]>>> = new BehaviorSubject<Map<string, Map<string, Feed[]>>>(null)
  private groups: BehaviorSubject<Group[]> = new BehaviorSubject<Group[]>([])
  private dates: BehaviorSubject<string[]> = new BehaviorSubject<string[]>([])
  private areaDetails: BehaviorSubject<any> = new BehaviorSubject<any>(null)
  booking: Booking[] = [];
  all_Bookings: Booking[] = [];
  datesList: string[] = [];
  uniqueData: Map<string, Map<string, Feed[]>> = new Map();

  private favorites: BehaviorSubject<Favorite[]> = new BehaviorSubject<Favorite[]>([])
  private isFavoritesLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    injector: Injector,
    private alert: AlertService,
    private device: DeviceService
  ) {
    super(injector);
    this.isMobileDevice = this.device.isMobile();
  }

  //#region Actions/Mutations

  public async getHomeData(start: string, end: string, timezone: string) {
    this.home.next(null);
    this.favorites.next([]);
    this.recentBookings.next([]);
    this.allBookings.next([]);
    this.communityFeed.next(null);
    this.groups.next([]);
    this.dates.next([]);
    this.uniqueFeed.next(null);
    this.generalAdmissions.next([]);
    this.booking = [];
    this.all_Bookings = [];
    this.datesList = [];
    this.uniqueData = new Map();
    this.isLoading.next(true);
    return new Promise(async (resolve, _reject) => {
      const url: string = `booking/my-bookings?start=${start}&end=${end}&timeZone=${timezone}`;
      this.addSubscription(
        this.api.get(url)
          .pipe(take(1))
          .subscribe((res: Home) => {
            if (this.isDestroyed) {
              return;
            }
            //convert utc timezone to local timezone
            res.data.forEach((booking: any) => {
              booking.startDateTime = this._moment.utc(booking.startDateTime).tz(this.zoneName).format('YYYY-MM-DDTHH:mm:ss');
              booking.endDateTime = this._moment.utc(booking.endDateTime).tz(this.zoneName).format('YYYY-MM-DDTHH:mm:ss');
            });
            //convert utc timezone to local timezone
            this.home.next(res);
            for (let [i, b] of res.data.entries()) {
              if (i <= 4) {
                this.booking.push(b);
              }
              //add dates to list
              this.datesList.push(this.moment(b.startDateTime).format('YYYY-MM-DD'));
              this.all_Bookings.push(b);
            }
            res.generalAdmissions.forEach((g) => {
              this.datesList.push(g.date);
            });
            this.recentBookings.next(this.booking);
            this.favorites.next(res.favorites);
            this.allBookings.next(this.all_Bookings);
            this.generalAdmissions.next(res.generalAdmissions);
            //Community feed

            let feed_url: string = `community/feed?start=${start}&end=${end}&timeZone=${timezone}`;

            this.addSubscription(
              this.api.get(feed_url)
                .pipe(take(1))
                .subscribe((res: CommunityFeed) => {
                  if (this.isDestroyed) {
                    return;
                  }
                  // res.feed['2022-08-19']['167'].push(res.feed['2022-08-19']['167'][0])
                  this.communityFeed.next(res);

                  //community groups
                  let feed_group: Group[] = []
                  for (let [i, g] of res.groups.entries()) {
                    feed_group.push(g);
                  }
                  //community groups

                  //unique bookings (feed)
                  for (let [date, feedArray] of Object.entries(res.feed)) {
                    let arrayUnique;
                    let unique: Map<string, Feed[]> = new Map();
                    for (let [i, j] of Object.entries(feedArray)) {
                      if (i != 'no_group') {
                        arrayUnique = [...new Map(j.map(item => [item['UserId'], item])).values()];
                        unique.set(i, arrayUnique);
                      }
                      //convert utc timezone to local timezone
                      j.forEach((booking: any) => {
                        booking.StartTs = this._moment.utc(booking.StartTs).tz(this.zoneName).format('YYYY-MM-DDTHH:mm:ss');
                        booking.EndTs = this._moment.utc(booking.EndTs).tz(this.zoneName).format('YYYY-MM-DDTHH:mm:ss');
                      })
                      //convert utc timezone to local timezone
                    }
                    this.uniqueData.set(date, unique)
                  }

                  this.uniqueFeed.next(this.uniqueData);
                  //unique bookings (feed)

                  //add dates to array(dateList)
                  for (let [date, _feedArray] of Object.entries(res.feed)) {
                    this.datesList.push(this.moment(date).format('YYYY-MM-DD'));
                  }
                  //add dates to array

                  //sort and get distinct values from datelist
                  this.datesList = [...new Set(this.datesList)];
                  this.dates.next(this.datesList);
                  this.datesList.sort();
                  //sort and get distinct values from datelist

                  this.groups.next(feed_group);
                  this.isLoading.next(false);
                  if (this.isLoading.value == false) {
                    resolve(true);
                  }
                }), 'communityFeedSub');
            //Community feed

          }, (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                this.isLoading.next(false);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                this.isLoading.next(false);
                break;
            }
          }), 'myBookingsSub');
    });
  }

  public async getAreaDetails(areaId, UID?: string) {
    this.isLoading.next(true);
    let url: string = `assets/get-area?areaId=${areaId}`;
    if (UID) {
      url += `&UID=${UID}`;
    }
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          this.isLoading.next(false);
          this.areaDetails.next(res);
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              break;
          }
        }), 'areaDetailsSub');
  }


  public async getUserName() {
    await this.storage.getUser().then(async (res) => {
      if (res) {
        let name = res.firstName
        this.userName.next(name)
      }
    })
  }

  public async removeFavorite(areaId: string) {
    const formData = new FormData();
    formData.append('areaId', areaId);
    this.isFavoritesLoading.next(true);
    const url: string = 'user/remove-favorite';
    return new Promise(async (resolve, _reject) => {
      this.addSubscription(
        this.api.post(url, formData)
          .pipe(take(1))
          .subscribe((_res: RemoveFavorite) => {
            if (this.isDestroyed) {
              return;
            }
            this.isFavoritesLoading.next(false);
            resolve(true);
          }), 'removeFavoriteSub');
    });
  }

  async masterCheckIn(locId) {
    this.isLoading.next(true)
    let url: string = `booking/master-check-in?LocationId=${locId}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.isLoading.next(false);
          this.alert.simpleAlert('', '', res.message, 'ok');
        }), 'masterCheckInSub');
  }

  protected onDestroy(): void {
    if (this.isMobileDevice) {
      this.areaDetails.next(null);
    }
    super.onDestroy();
  }

  //#endregion Actions/Mutations

  //#region Observable Getters

  public get userName$(): Observable<string> {
    return this.userName.asObservable();
  }

  public get home$(): Observable<Home> {
    return this.home.asObservable();
  }

  public get favorites$(): Observable<Favorite[]> {
    return this.favorites.asObservable();
  }

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isFavoritesLoading$(): Observable<boolean> {
    return this.isFavoritesLoading.asObservable();
  }

  public get recentBookings$(): Observable<Booking[]> {
    return this.recentBookings.asObservable();
  }

  public get allBookings$(): Observable<Booking[]> {
    return this.allBookings.asObservable();
  }

  public get generalAdmissions$(): Observable<GeneralAdmission[]> {
    return this.generalAdmissions.asObservable();
  }

  public get communityFeed$(): Observable<CommunityFeed> {
    return this.communityFeed.asObservable();
  }

  public get uniqueFeed$(): Observable<Map<string, Map<string, Feed[]>>> {
    return this.uniqueFeed.asObservable();
  }

  public get communityGroups$(): Observable<Group[]> {
    return this.groups.asObservable();
  }

  public get dates$(): Observable<string[]> {
    return this.dates.asObservable();
  }
  public get areaDetails$(): Observable<any> {
    return this.areaDetails.asObservable();
  }
  //#endregion Observable Getters

}
