import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { Organizer } from '../../../commons/organizer';

@Injectable()
export class GeneralAdmissionBll extends BaseBll {

  organizer: Organizer;

  bookingRestrictions: any; // For logged in user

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
          if (res.statusCode == 200) {
            modal.dismiss(true);
          } else {
            this.toast.presentToast('Please try again.', 4000, 'info');
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }), 'deleteBookignSub');
  }

  async deleteGeneralAdmission(Id: string, modal: ModalController): Promise<boolean> {
    return new Promise(async (resolve, reject) => {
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
            if (res.statusCode == 200) {
              resolve(true);
              modal.dismiss(true);
            } else {
              reject();
              this.toast.presentToast('Please try again.', 4000, 'info');
            }
          }, (error) => {
            reject();
            switch (error.error?.statusCode) {
              case 400:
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
    return new Promise(async (resolve, _reject) => {

      // const user: any = await this.storage.getUser();
      // const bres = this.bookingRestrictions;
      // if (bres && (!this.organizer || (user.UserId == this.organizer.UserId))) {
      //   date = this.applyBookingRestrictions(bres, date);
      //   resolve({ response: bres, date });
      //   return;
      // }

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
    const building = res.building;
    if (building.advanceBookingDays > 0) {
      const advanceBookingDate = this.moment().add(building.advanceBookingDays - 1, 'days').toDate();
      if (this.moment(date).isBefore(advanceBookingDate)) {
        return null;
      }
    }
    if (building.bookingDays > 0) {
      const bookingLimitDate = this.moment().add(building.bookingDays - 1, 'days').toDate();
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
    if (res.userWeeklyLimit) {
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
      if (count >= res.userWeeklyLimit) {
        return null;
      }
    }
    return date;
  }

}
