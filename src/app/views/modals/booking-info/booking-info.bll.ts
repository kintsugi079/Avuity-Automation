import { Injectable, Injector } from '@angular/core';
import { finalize, Observable, Subject, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { AreaDetails, FloorDetails } from './booking-info.model';

@Injectable()
export class BookingInfoBll extends BaseBll {

  isFav: boolean = false;
  remFav: boolean = false;
  isChanged: boolean = false;

  private areaDetails = new Subject<AreaDetails>();

  private floorDetails = new Subject<FloorDetails>();

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  constructor(readonly injector: Injector) {
    super(injector);
  }

  getAreaDetails(areaId: string, UID?: string): void {
    this.loadingSubject.next(true);
    let url: string = `assets/get-area?areaId=${areaId}&date=${this.moment().format('YYYY-MM-DD')}`;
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
          this.areaDetails.next(res.data);
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'getAreaSub');
  }

  getFloorDetails(floorId: string, generalAdmissionID: string) {
    this.loadingSubject.next(true);
    const url: string = `assets/get-floor-detail?floorId=${floorId}&Id=${generalAdmissionID}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          this.floorDetails.next(res);
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'floorDetailSub');
  }

  async bookingCheckIn(areaId: string, UID: string): Promise<boolean> {
    this.loadingSubject.next(true);
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('areaId', areaId);
      formData.append('UID', UID);
      const url: string = 'booking/check-in';
      this.addSubscription(
        this.api.post(url, formData)
          .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
          .subscribe((res) => {
            if (this.isDestroyed) {
              return;
            }
            if (res.statusCode == 200) {
              this.toast.presentToast('Success.check-in-successful', 4000, 'success');
            }
            resolve(true);
          }, (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                break;
            }
            reject(false);
          }), 'bookingCheckInSub');
    });
  }

  generalAdmissionCheckIn(floorId: string, generalAdmissionID: string) {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('Id', generalAdmissionID);
    const url: string = 'booking/general-admission-check-in';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.presentToast('Success.check-in-successful', 4000, 'success');
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'gaCheckInSub');
  }

  cancelGeneralAdmission(generalAdmissionID: string, modal): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('Id', generalAdmissionID);
    const url: string = 'booking/delete-general-admission';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.presentToast('Success.booking-cancelled', 4000, 'success');
            modal.dismiss({
              isEditBooking: false,
              isFavorite: this.isFav,
              removedFavorite: this.remFav,
              isChanged: true
            });
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'cancelGASub');
  }

  cancelBooking(areaId: string, UID: string, modal): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('areaId', areaId);
    formData.append('UID', UID);
    const url: string = 'booking/delete-event';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.presentToast('Success.booking-cancelled', 4000, 'success');
            modal.dismiss({
              isEditBooking: false,
              isFavorite: this.isFav,
              removedFavorite: this.remFav,
              isChanged: true
            })
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'cancelBookingSub');
  }

  addFavorite(areaId: string): void {
    this.loadingSubject.next(true)
    const formData = new FormData();
    formData.append('areaId', areaId);
    const url: string = 'user/add-favorite';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.isFav = true;
            this.toast.presentToast('Booking-info-popup.messages.favorites-space-added', 4000, 'success');
          }
        }, (error) => {
          this.isFav = false;
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'addFavoriteSub');
  }

  removeFavorite(areaId: string): void {
    this.loadingSubject.next(true)
    const formData = new FormData();
    formData.append('areaId', areaId);
    const url: string = 'user/remove-favorite';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.remFav = true;
            this.toast.presentToast('Booking-info-popup.messages.favorites-space-removed', 4000, 'success');
          }
        }, (error) => {
          this.remFav = false;
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'removeFavorite');
  }

  public get areaDetails$(): Observable<AreaDetails> {
    return this.areaDetails.asObservable();
  }

  public get floorDetails$(): Observable<FloorDetails> {
    return this.floorDetails.asObservable();
  }

}
