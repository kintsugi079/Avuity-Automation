import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { AlertService } from '../../services/alerts/alerts.service';
import { DeviceService } from '../../services/device/device.service';
import { Booking, BookingData, CommunityFeed, CommunityGroup, Favorite, Feed, GeneralAdmission, RemoveFavorite } from './home.model';

@Injectable()
export class HomeBll extends BaseBll {

  isMobileDevice: boolean;

  private loadingSubject = new BehaviorSubject<boolean>(false);
  isLoading$ = this.loadingSubject.asObservable();

  private favoritesLoadingSubject = new BehaviorSubject<boolean>(false);
  isFavoritesLoading$ = this.favoritesLoadingSubject.asObservable();

  private bookingDataSubject = new BehaviorSubject<BookingData>(null);
  bookingData$ = this.bookingDataSubject.asObservable();

  private favoritesSubject = new BehaviorSubject<Favorite[]>([]);
  favorites$ = this.favoritesSubject.asObservable();

  private recentBookingsSubject = new BehaviorSubject<Booking[]>([]);
  recentBookings$ = this.recentBookingsSubject.asObservable();

  private allBookingsSubject = new BehaviorSubject<Booking[]>([]);
  allBookings$ = this.allBookingsSubject.asObservable();

  private generalAdmissionsSubject = new BehaviorSubject<GeneralAdmission[]>([]);
  generalAdmissions$ = this.generalAdmissionsSubject.asObservable();

  private uniqueFeedSubject = new BehaviorSubject<Map<string, Map<string, Feed[]>>>(null);
  uniqueFeed$ = this.uniqueFeedSubject.asObservable();

  private communityFeedSubject = new BehaviorSubject<CommunityFeed>(null);
  communityFeed$ = this.communityFeedSubject.asObservable();

  private communityGroupsSubject = new BehaviorSubject<CommunityGroup[]>([]);
  communityGroups$ = this.communityGroupsSubject.asObservable();

  private datesSubject = new BehaviorSubject<string[]>([]);
  dates$ = this.datesSubject.asObservable();

  private areaDetailsSubject = new BehaviorSubject<any>(null);
  areaDetails$ = this.areaDetailsSubject.asObservable();

  constructor(
    injector: Injector,
    public alert: AlertService,
    private device: DeviceService
  ) {
    super(injector);
    this.isMobileDevice = this.device.isMobile();
  }

  async getHomeData(start: string, end: string): Promise<void> {
    this.resetHomeData();
    this.loadingSubject.next(true);
    const tz: string = this.zoneName;
    const url: string = `booking/my-bookings?start=${start}&end=${end}&timeZone=${tz}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(
          take(1),
          catchError((error: any) => {
            this.loadingSubject.next(false);
            return throwError(() => error);
          })
        )
        .subscribe((res: BookingData) => {
          if (this.isDestroyed) {
            return;
          }

          //convert utc timezone to local timezone
          res.data.forEach((booking: any) => {
            booking.startDateTime = this._moment.utc(booking.startDateTime).tz(tz).format('YYYY-MM-DDTHH:mm:ss');
            booking.endDateTime = this._moment.utc(booking.endDateTime).tz(tz).format('YYYY-MM-DDTHH:mm:ss');
          });
          //convert utc timezone to local timezone
          this.bookingDataSubject.next(res);

          let dates: string[] = [];
          const recentBookings = [];
          const allBookings = [];
          for (let [i, b] of res.data.entries()) {
            if (i <= 4) {
              recentBookings.push(b);
            }
            //add dates to list
            dates.push(this.moment(b.startDateTime).format('YYYY-MM-DD'));
            allBookings.push(b);
          }
          res.generalAdmissions.forEach((g) => {
            dates.push(g.date);
          });

          this.recentBookingsSubject.next(recentBookings);
          this.favoritesSubject.next(res.favorites);
          this.allBookingsSubject.next(allBookings);
          this.generalAdmissionsSubject.next(res.generalAdmissions);

          // Community feed
          const feedUrl: string = `community/feed?start=${start}&end=${end}&timeZone=${tz}`;
          this.addSubscription(
            this.api.get(feedUrl)
              .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
              .subscribe((res: CommunityFeed) => {
                if (this.isDestroyed) {
                  return;
                }
                // res.feed['2022-08-19']['167'].push(res.feed['2022-08-19']['167'][0])
                this.communityFeedSubject.next(res);

                //community groups
                let feedGroup: CommunityGroup[] = []
                for (let [i, g] of res.groups.entries()) {
                  feedGroup.push(g);
                }
                //community groups

                //unique bookings (feed)
                const uniqueData = new Map();
                for (let [date, feedArray] of Object.entries(res.feed)) {
                  let arrayUnique: any[];
                  let unique: Map<string, Feed[]> = new Map();
                  for (let [i, j] of Object.entries(feedArray)) {
                    if (i != 'no_group') {
                      arrayUnique = [...new Map(j.map(item => [item['UserId'], item])).values()];
                      unique.set(i, arrayUnique);
                    }
                    //convert utc timezone to local timezone
                    j.forEach((booking: any) => {
                      booking.StartTs = this._moment.utc(booking.StartTs).tz(tz).format('YYYY-MM-DDTHH:mm:ss');
                      booking.EndTs = this._moment.utc(booking.EndTs).tz(tz).format('YYYY-MM-DDTHH:mm:ss');
                    })
                    //convert utc timezone to local timezone
                  }
                  uniqueData.set(date, unique);
                }

                this.uniqueFeedSubject.next(uniqueData);
                //unique bookings (feed)

                //add dates to array(dateList)
                for (let [date, _feedArray] of Object.entries(res.feed)) {
                  dates.push(this.moment(date).format('YYYY-MM-DD'));
                }
                //add dates to array

                //sort and get distinct values from datelist
                dates = [...new Set(dates)].sort();
                this.datesSubject.next(dates);
                //sort and get distinct values from datelist
                this.communityGroupsSubject.next(feedGroup);
              }), 'communityFeedSub');
          //Community feed
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;

            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }), 'myBookingsSub');
  }

  loadAreaDetails(areaId: number, UID?: string): void {
    this.loadingSubject.next(true);
    let url: string = `assets/get-area?areaId=${areaId}`;
    if (UID) {
      url += `&UID=${UID}`;
    }
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          this.areaDetailsSubject.next(res);
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }), 'areaDetailsSub');
  }

  async removeFavorite(areaId: string): Promise<boolean> {
    const formData = new FormData();
    formData.append('areaId', areaId);
    this.favoritesLoadingSubject.next(true);
    const url: string = 'user/remove-favorite';
    return new Promise((resolve, _reject) => {
      this.addSubscription(
        this.api.post(url, formData)
          .pipe(take(1), finalize(() => this.favoritesLoadingSubject.next(false)))
          .subscribe((_res: RemoveFavorite) => {
            if (this.isDestroyed) {
              return;
            }
            resolve(true);
          }), 'removeFavoriteSub');
    });
  }

  masterCheckIn(locationId: any): void {
    this.loadingSubject.next(true)
    const url: string = `booking/master-check-in?LocationId=${locationId}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.alert.simpleAlert('', '', res.message, 'ok');
        }), 'masterCheckInSub');
  }

  private resetHomeData(): void {
    this.bookingDataSubject.next(null);
    this.favoritesSubject.next([]);
    this.recentBookingsSubject.next([]);
    this.allBookingsSubject.next([]);
    this.communityFeedSubject.next(null);
    this.communityGroupsSubject.next([]);
    this.datesSubject.next([]);
    this.uniqueFeedSubject.next(null);
    this.generalAdmissionsSubject.next([]);
  }

  protected onDestroy(): void {
    if (this.isMobileDevice) {
      this.areaDetailsSubject.next(null);
    }
    super.onDestroy();
  }

}
