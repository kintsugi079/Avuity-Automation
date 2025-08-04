import { Injectable } from '@angular/core';
import moment from 'moment-timezone';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';

@Injectable()
export class GeneralAdmissionBll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    private api: ApiService,
    private toast: ToastService
  ) { }

  async checkInGeneralAdmission(floorId, dates,modalController, organizer) {
    this.isLoading.next(true)
    let formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('dates', dates);
    if(organizer)
    formData.append('organizer', organizer.UserId)

    let url: string = `booking/floor-check-in `;
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        this.toast.presentToast('Booking Successfull!', 2000, 'success')
        modalController.dismiss()
        this.isLoading.next(false);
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
  async deleteBooking(areaId, UID,modalController) {
    const formData = new FormData();
    formData.append('areaId', areaId);
    formData.append('UID', UID);
    let url = `booking/delete-event`
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        modalController.dismiss(true)
      } else {
        this.toast.presentToast('Please try again.', 4000, 'info');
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
  async deleteGeneralAdmission(Id,modalController) {
    return new Promise(async (resolve,reject) => {
    const formData = new FormData();
    formData.append('Id', Id);
    let url = `booking/delete-general-admission`
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        resolve(true)
        modalController.dismiss(true)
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
    });
   })
  }

  getBookingRestrictions(floorId, month, organizer, date){
    return new Promise(async (resolve,reject) => {

    const formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('month', month.toString());
    if (organizer) formData.append('organizer', organizer.UserId);
    this.isLoading.next(true);
    let url: string = `user/booking-restriction`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      //res.areaBookedDates = ['2023-03-14']
      //res.userWeeklyLimit = 4
      if (res.building.advanceBookingDays && res.building.advanceBookingDays > 0) {
        let advanceBookingDate = moment().add(res.building.advanceBookingDays - 1, 'days').toDate();
        if(moment(date).isBefore(advanceBookingDate)) date = null
      }
      if (res.building.bookingDays && res.building.bookingDays > 0) {
        let bookingLimitDate = moment().add(res.building.bookingDays - 1, 'days').toDate();
        if(moment(date).isAfter(bookingLimitDate)) date = null
      }
      if (res.weekdaysAllowed) {
        if(!res.weekdaysAllowed.includes(moment(date).format('ddd'))){
          date = null 
        }
      }
      if (res.areaBookedDates && res.areaBookedDates.length > 0) {
          if(res.areaBookedDates.includes(moment(date).format('YYYY-MM-DD'))){
            date = null
          }  
      }
      if (res.floorCapacity && res.floorDates && res.floorDates.length > 0) {
        if(res.floorDates.includes(moment(date).format('YYYY-MM-DD'))){
          date = null
        }        
      }
      if (res.datesBlocked) {
        if(res.datesBlocked.includes(moment(date).format('YYYY-MM-DD'))){
          date = null
        } 
      }
      if (res.userWeeklyLimit) {
        let startWeek = moment(date).startOf('isoWeek');
        let endWeek = moment(date).endOf('isoWeek');
        let count = 0
        if(res.userBookedDates){
          res.userBookedDates.forEach((bookedDate)=>{
            if(moment(bookedDate).isSameOrAfter(startWeek) && moment(bookedDate).isSameOrBefore(endWeek)){
              count++
            }
          })
        }
        if(count>=res.userWeeklyLimit){
          date = null
        }
      }
      this.isLoading.next(false);
      resolve({date:date, response:res})
    })
   });


  }


  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }
}
