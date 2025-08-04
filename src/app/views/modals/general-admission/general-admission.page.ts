import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalController, PopoverController } from '@ionic/angular';
import moment from 'moment-timezone';
import { Observable } from 'rxjs';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';
import { DatePickerPage } from '../date-picker/date-picker.page';
import { GeneralAdmissionBll } from './general-admission.bll';

@Component({
  standalone:false,
  selector: 'app-general-admission',
  templateUrl: './general-admission.page.html',
  styleUrls: ['./general-admission.page.scss'],
  providers: [GeneralAdmissionBll]
})
export class GeneralAdmissionPage implements OnInit {

  floorName
  buildingName
  locationName
  @Input() floorId
  @Input() selectedDate
  @Input() bookingUID
  @Input() generalAdmissionId
  @Input() areaId
  @Input() timeZone: string;
  @Input() organizer
  gaForm!: FormGroup;
  isMobileDevice: boolean;
  selectedDates
  restrictionResponse;
  isLoading$: Observable<boolean>;


  constructor(
    private modalController: ModalController,
    private formBuilder: FormBuilder,
    private storage: StorageService,
    private bll: GeneralAdmissionBll,
    private popoverController: PopoverController,
    private device: DeviceService,
  ) {
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
  }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$;
    this.selectedDate = moment(this.selectedDate).format('YYYY-MM-DD');
    if (this.organizer)
      this.gaForm.get('organizer').setValue(this.organizer.username)

    this.storage.getBuildingFloor().then((res: any) => {
      this.gaForm.get('location').setValue(res.location.locationName);
      this.gaForm.get('building').setValue(res.building.buildingName)
      this.gaForm.get('floor').setValue(res.floor.floorName);
    }).catch((e) => {
    })
    this.getBookingRestrictions()
    this.gaForm.disable()
  }

  async getBookingRestrictions() {
    let month = moment(this.selectedDate).month() + 1;
    await this.bll.getBookingRestrictions(this.floorId, month, this.organizer, this.selectedDate).then((res: any) => {
      this.restrictionResponse = res.response
      this.selectedDate = res.date
      if (res.date) {
        this.selectedDates = [this.selectedDate];
      } else {
        this.selectedDates = [];
      }

    })

  }

  ngOnDestroy(): void {
  }

  createForm() {
    this.gaForm = this.formBuilder.group({
      location: ['', [Validators.required]],
      building: ['', [Validators.required]],
      floor: ['', [Validators.required]],
      organizer: ['']
    });
  }

  onBookGeneralAdmission() {
    if (this.bookingUID && this.areaId) {
      this.bll.deleteBooking(this.areaId, this.bookingUID, this.modalController)
    }
    if (this.generalAdmissionId) {
      this.bll.deleteGeneralAdmission(this.generalAdmissionId, this.modalController).then(() => {
        this.bll.checkInGeneralAdmission(this.floorId, this.selectedDates, this.modalController, this.organizer);
      })
    } else {
      this.bll.checkInGeneralAdmission(this.floorId, this.selectedDates, this.modalController, this.organizer);
    }
  }

  async popUpDatePicker(e: Event) {
    let opts = this.isMobileDevice ? {} : { event: e }
    const popoverController = await this.popoverController.create({
      component: DatePickerPage,
      cssClass: this.device.isMobile() ? 'popover-content-mobile' : 'popover-content-ga-web',
      ...opts,
      side: "right",
      componentProps: {
        floorId: this.floorId,
        selectedDates: this.selectedDates,
        selectedType: 'multi',
        timeZone: this.timeZone,
        organizer: this.organizer,
        restrictionRes: this.restrictionResponse
      },
    });

    await popoverController.present();

    let data = await popoverController.onDidDismiss();
    if (data.data)
      this.selectedDates = data.data;
  }


  closeModal() {
    this.modalController.dismiss();
  }

  //#endregion FORM GETTERS


}

