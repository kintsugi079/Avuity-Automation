import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { Organizer } from '../../../commons/organizer';

@Injectable()
export class GeneralAdmissionBll extends BaseBll {

  organizer: Organizer;

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  constructor(injector: Injector) {
    super(injector)
  }

  checkInGeneralAdmission(floorId: string, dates: any, modal: ModalController): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('dates', dates);
    if (this.organizer) {
      formData.append('organizer', this.organizer.UserId);
    }
    const url: string = 'booking/floor-check-in';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            this.toast.presentToast('Booking Successfull!', 2000, 'success');
            modal.dismiss();
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }), 'floorCheckInSub');
  }

  deleteBooking(areaId: string, UID: string, modal: ModalController): void {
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
          if (res.statusCode == HttpStatusCode.Ok) {
            modal.dismiss(true);
          } else {
            this.toast.presentToast('Please try again.', 4000, 'info');
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }), 'deleteBookignSub');
  }

  async deleteGeneralAdmission(Id: string, modal: ModalController): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('Id', Id);
      const url = 'booking/delete-general-admission';
      this.addSubscription(
        this.api.post(url, formData)
          .pipe(take(1))
          .subscribe((res) => {
            if (this.isDestroyed) {
              return;
            }
            if (res.statusCode == HttpStatusCode.Ok) {
              resolve(true);
              modal.dismiss(true);
            } else {
              reject();
              this.toast.presentToast('Please try again.', 4000, 'info');
            }
          }, (error) => {
            reject();
            switch (error.error?.statusCode) {
              case HttpStatusCode.BadRequest:
                this.toast.presentToast(error.error?.message);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                break;
            }
          }), 'deleteGASub');
    })
  }

  getBookingRestrictions(floorId: string, month: number, date: any): Promise<any> {
    return new Promise((resolve, _reject) => {
      this.loadingSubject.next(true);
      const formData = new FormData();
      formData.append('FloorId', floorId);
      formData.append('month', month.toString());
      if (this.organizer) {
        formData.append('organizer', this.organizer.UserId);
      }
      const url: string = 'user/booking-restriction';
      this.addSubscription(
        this.api
          .post(url, formData)
          .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
          .subscribe((response: any) => {
            if (this.isDestroyed) {
              return;
            }
            date = this.applyBookingRestrictions(response, date);
            resolve({ response, date });
          }), 'bookingRestrictionsSub');
    });
  }

  private applyBookingRestrictions(res: any, date: any): any {

    const advanceBookingDays: number = res.building.advanceBookingdays;
    const bookingDays: number = res.building.bookingDays;

    if (advanceBookingDays > 0) {
      const advanceBookingDate = this.moment().add(advanceBookingDays - 1, 'days').toDate();
      if (this.moment(date).isBefore(advanceBookingDate)) {
        return null;
      }
    }

    if (bookingDays > 0) {
      const bookingLimitDate = this.moment().add(bookingDays - 1, 'days').toDate();
      if (this.moment(date).isAfter(bookingLimitDate)) {
        return null;
      }
    }

    if (res.weekdaysAllowed) {
      if (!res.weekdaysAllowed.includes(this.moment(date).format('ddd'))) {
        return null;
      }
    }

    if (res.areaBookedDates?.length > 0) {
      if (res.areaBookedDates.includes(this.moment(date).format('YYYY-MM-DD'))) {
        return null;
      }
    }

    if (res.floorCapacity && res.floorDates?.length > 0) {
      if (res.floorDates.includes(this.moment(date).format('YYYY-MM-DD'))) {
        return null;
      }
    }

    if (res.datesBlocked) {
      if (res.datesBlocked.includes(this.moment(date).format('YYYY-MM-DD'))) {
        return null;
      }
    }

    const weeklyLimit: number = res.userWeeklyLimit;
    if (weeklyLimit) {
      const startWeek = this.moment(date).startOf('isoWeek');
      const endWeek = this.moment(date).endOf('isoWeek');
      let count = 0;
      if (res.userBookedDates) {
        res.userBookedDates.forEach((bookedDate: any) => {
          if (this.moment(bookedDate).isSameOrAfter(startWeek) && this.moment(bookedDate).isSameOrBefore(endWeek)) {
            count++;
          }
        })
      }
      if (count >= weeklyLimit) {
        return null;
      }
    }
    return date;
  }

}
