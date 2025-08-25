import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';

@Injectable()
export class GeneralAdmissionBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  constructor(injector: Injector) {
    super(injector)
  }

  checkInGeneralAdmission(floorId: string, dates: any, modalController: ModalController, organizer: any): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('dates', dates);
    if (organizer) {
      formData.append('organizer', organizer.UserId);
    }
    const url: string = 'booking/floor-check-in';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res: any) => {
          if (res.statusCode == 200) {
            this.toast.presentToast('Booking Successfull!', 2000, 'success');
            modalController.dismiss();
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'floorCheckInSub');
  }

  deleteBooking(areaId: string, UID: string, modalController: ModalController): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('areaId', areaId);
    formData.append('UID', UID);
    const url: string = 'booking/delete-event';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (res.statusCode == 200) {
            modalController.dismiss(true);
          } else {
            this.toast.presentToast('Please try again.', 4000, 'info');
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
        }), 'deleteBookignSub');
  }

  async deleteGeneralAdmission(Id: string, modalController: ModalController): Promise<boolean> {
    return new Promise(async (resolve, reject) => {
      const formData = new FormData();
      formData.append('Id', Id);
      const url = 'booking/delete-general-admission';
      this.addSubscription(
        this.api.post(url, formData)
          .pipe(take(1))
          .subscribe((res) => {
            if (res.statusCode == 200) {
              resolve(true);
              modalController.dismiss(true);
            } else {
              reject();
              this.toast.presentToast('Please try again.', 4000, 'info');
            }
          }, (error) => {
            reject();
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                break;
            }
          }), 'deleteGASub');
    })
  }

  getBookingRestrictions(floorId, month, organizer, date) {
    return new Promise(async (resolve, _reject) => {
      const formData = new FormData();
      formData.append('FloorId', floorId);
      formData.append('month', month.toString());
      if (organizer) {
        formData.append('organizer', organizer.UserId);
      }
      this.loadingSubject.next(true);
      const url: string = 'user/booking-restriction';
      this.addSubscription(
        this.api.post(url, formData)
          .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
          .subscribe((res: any) => {
            if (res.building.advanceBookingDays && res.building.advanceBookingDays > 0) {
              const advanceBookingDate = this.moment().add(res.building.advanceBookingDays - 1, 'days').toDate();
              if (this.moment(date).isBefore(advanceBookingDate)) {
                date = null;
              }
            }
            if (res.building.bookingDays && res.building.bookingDays > 0) {
              const bookingLimitDate = this.moment().add(res.building.bookingDays - 1, 'days').toDate();
              if (this.moment(date).isAfter(bookingLimitDate)) {
                date = null;
              }
            }
            if (res.weekdaysAllowed) {
              if (!res.weekdaysAllowed.includes(this.moment(date).format('ddd'))) {
                date = null;
              }
            }
            if (res.areaBookedDates && res.areaBookedDates.length > 0) {
              if (res.areaBookedDates.includes(this.moment(date).format('YYYY-MM-DD'))) {
                date = null;
              }
            }
            if (res.floorCapacity && res.floorDates && res.floorDates.length > 0) {
              if (res.floorDates.includes(this.moment(date).format('YYYY-MM-DD'))) {
                date = null;
              }
            }
            if (res.datesBlocked) {
              if (res.datesBlocked.includes(this.moment(date).format('YYYY-MM-DD'))) {
                date = null;
              }
            }
            if (res.userWeeklyLimit) {
              const startWeek = this.moment(date).startOf('isoWeek');
              const endWeek = this.moment(date).endOf('isoWeek');
              let count = 0;
              if (res.userBookedDates) {
                res.userBookedDates.forEach((bookedDate) => {
                  if (this.moment(bookedDate).isSameOrAfter(startWeek) && this.moment(bookedDate).isSameOrBefore(endWeek)) {
                    count++;
                  }
                })
              }
              if (count >= res.userWeeklyLimit) {
                date = null;
              }
            }
            resolve({ date: date, response: res });
          }), 'bookingRestrictionsSub');
    });
  }

}
