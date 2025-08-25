import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalController, PopoverController } from '@ionic/angular';
import { BasePage } from '../../../commons/base.page';
import { DeviceService } from '../../../services/device/device.service';
import { DatePickerPage } from '../date-picker/date-picker.page';
import { GeneralAdmissionBll } from './general-admission.bll';

@Component({
  standalone: false,
  selector: 'app-general-admission',
  templateUrl: './general-admission.page.html',
  styleUrls: ['./general-admission.page.scss'],
  providers: [GeneralAdmissionBll]
})
export class GeneralAdmissionPage extends BasePage implements OnInit {

  @Input() floorId: string;

  @Input() selectedDate: any;

  @Input() bookingUID: string;

  @Input() generalAdmissionId: string;

  @Input() areaId: string;

  @Input() timeZone: string;

  @Input() organizer: any;

  form!: FormGroup;

  selectedDates: any[];

  private isMobileDevice: boolean;

  private restrictionResponse: any;

  constructor(
    private popoverController: PopoverController,
    private modalController: ModalController,
    private formBuilder: FormBuilder,
    private device: DeviceService,
    public bll: GeneralAdmissionBll
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
  }

  ngOnInit(): void {
    this.selectedDate = this.moment(this.selectedDate).format('YYYY-MM-DD');
    if (this.organizer) {
      this.form.get('organizer').setValue(this.organizer.username);
    }
    this.bll.storage.getBuildingFloor().then((res: any) => {
      this.form.get('location').setValue(res.location.locationName);
      this.form.get('building').setValue(res.building.buildingName);
      this.form.get('floor').setValue(res.floor.floorName);
    });
    this.getBookingRestrictions();
    this.form.disable();
  }

  private getBookingRestrictions(): void {
    const month = this.moment(this.selectedDate).month() + 1;
    this.bll.getBookingRestrictions(this.floorId, month, this.organizer, this.selectedDate).then((res: any) => {
      this.restrictionResponse = res.response;
      this.selectedDate = res.date;
      this.selectedDates = res.date ? [this.selectedDate] : [];
    });
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      location: ['', [Validators.required]],
      building: ['', [Validators.required]],
      floor: ['', [Validators.required]],
      organizer: ['']
    });
  }

  onBookGeneralAdmission() {
    if (this.bookingUID && this.areaId) {
      this.bll.deleteBooking(this.areaId, this.bookingUID, this.modalController);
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
    const popover = await this.popoverController.create({
      component: DatePickerPage,
      cssClass: this.device.isMobile() ? 'popover-content-mobile' : 'popover-content-ga-web',
      ...opts,
      side: 'right',
      componentProps: {
        floorId: this.floorId,
        selectedDates: this.selectedDates,
        selectedType: 'multi',
        timeZone: this.timeZone,
        organizer: this.organizer,
        restrictionRes: this.restrictionResponse
      }
    });

    await popover.present();

    const data = await popover.onDidDismiss();
    if (data.data) {
      this.selectedDates = data.data;
    }
  }

  closeModal(): void {
    this.modalController.dismiss();
  }

}
