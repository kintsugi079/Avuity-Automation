import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { AreaDetails, FloorDetails } from '../booking-info/booking-info.model';

@Injectable()
export class BookingPopupBll extends BaseBll {

  private areaDetails: BehaviorSubject<AreaDetails> = new BehaviorSubject<AreaDetails>(null);

  private floorDetails: BehaviorSubject<FloorDetails> = new BehaviorSubject<FloorDetails>(null);

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(injector: Injector) {
    super(injector);
  }

  async getAreaDetails(areaId: string, UID?: string) {
    this.isLoading.next(true);
    let url: string = `assets/get-area?areaId=${areaId}`;
    if (UID) {
      url += `&UID=${UID}`
    }
    this.addSubscription(this.api.get(url).pipe(take(1)).subscribe((res) => {
      this.isLoading.next(false);
      this.areaDetails.next(res.data);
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
    }), 'getAreaSub');
  }

  async getFloorDetails(floorId: string, generalAdmissionID: string) {
    this.isLoading.next(true);
    const url: string = `assets/get-floor-detail?floorId=${floorId}&Id=${generalAdmissionID}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1))
        .subscribe((res) => {
          this.isLoading.next(false);
          this.floorDetails.next(res.data);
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
        }), 'getFloorDetailSub');
  }

  async bookingCheckIn(areaId: string, UID: string) {
    const formData = new FormData();
    formData.append('areaId', areaId);
    formData.append('UID', UID);
    const url: string = `booking/check-in`;
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1))
        .subscribe((res) => {
          if (res.statusCode == 200) {
            this.toast.presentToast('You have checked-in successfully', 4000, 'success');
          }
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
        }), 'checkinSub');
  }

  async generalAdmissionCheckIn(floorId: string, generalAdmissionID: string) {
    const formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('Id', generalAdmissionID);
    let url: string = `booking/general-admission-check-in`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        this.toast.presentToast('You have checked-in successfully', 4000, 'success');
      }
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
    });
  }

  async cancelGeneralAdmission(generalAdmissionID: string) {
    const formData = new FormData();
    formData.append('Id', generalAdmissionID);
    let url: string = `booking/delete-general-admission`;
    this.isLoading.next(true);
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        this.toast.presentToast('Booking has been cancelled successfully', 4000, 'success');
      }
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
    });
  }

  async cancelBooking(areaId: string, UID: string) {
    const formData = new FormData();
    formData.append('areaId', areaId);
    formData.append('UID', UID);
    let url: string = 'booking/delete-event';
    this.isLoading.next(true);
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        this.toast.presentToast('Booking has been cancelled successfully', 4000, 'success');
      }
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
    });
  }

  get areaDetails$(): Observable<AreaDetails> {
    return this.areaDetails.asObservable();
  }

  get floorDetails$(): Observable<FloorDetails> {
    return this.floorDetails.asObservable();
  }

  get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

}
