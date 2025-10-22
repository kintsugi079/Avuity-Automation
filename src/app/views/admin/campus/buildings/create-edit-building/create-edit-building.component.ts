import { Component, Inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BasePage } from '../../../../../commons/base.page';
import { toBoolean } from '../../../../../utils/utils';
import { Building } from '../../model';
import { CreateEditBuildingBll } from './create-edit-building.bll';
import { integerValidator, timeRangeValidator } from '../../../../../commons/validators';

interface DialogData {
  type: string;
  building: Building;
  locationId: string;
}

// removed inline timeValidator in favor of shared validator


@Component({
  standalone: false,
  selector: 'app-create-edit-building',
  templateUrl: './create-edit-building.component.html',
  styleUrls: ['./create-edit-building.component.scss'],
  providers: [CreateEditBuildingBll]
})
export class CreateEditBuildingComponent extends BasePage implements OnInit {

  isLoading: boolean;

  locations: any;

  form!: FormGroup;

  allowedBooking: any

  get type(): string {
    return this.data.type;
  }

  get buildingData(): Building {
    return this.data.building;
  }

  get locationId(): string {
    return this.data.locationId;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    public bll: CreateEditBuildingBll
  ) {
    super();
    this.createForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.locations$.subscribe(res => {
      this.locations = res
      if (this.locations && this.locationId) {
        this.form.controls['LocationId'].setValue(this.locationId)
      }
      this.bll.checkAllowedBookings()
    }));
    this.addSubscription(this.bll.isAllowedBooking$.subscribe(res => {
      if (res) {
        this.allowedBooking = res
        this.form.controls['is_allowed_booking'].setValue(res)
        if (res == 1) {
          this.form.get('bookingDays').setValidators(Validators.required);
          this.form.get('bookingTime').setValidators(Validators.required);
          this.form.get('checkInTimeLimit').setValidators(Validators.required);
        } else {
          this.form.get('bookingDays').setValidators(Validators.nullValidator);
          this.form.get('bookingTime').setValidators(Validators.nullValidator);
          this.form.get('checkInTimeLimit').setValidators(Validators.nullValidator);
        }
      }
    }));

    this.populateLocations()
    if (this.type == 'edit') {
      this.form.patchValue(this.buildingData);
      this.form.controls['latlng'].disable();
      const isActive = toBoolean(this.buildingData?.isActive);
      this.form.controls['isActive'].setValue(isActive);
    }
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      buildingSpaceId: [],
      BuildingId: [''],
      LocationId: ['', Validators.required],
      buildingName: ['', Validators.required],
      address: ['', Validators.required],
      latlng: [''],
      sqFtRate: [''],
      distance_ratio: [''],
      floor_separation: [''],
      isActive: [false],
      report_data: ['0'],
      is_allowed_booking: [],
      bookingDays: [''],
      bookingTime: [''],
      bookingStartTime: ['08:00 AM'],
      bookingEndTime: ['05:00 PM'],
      checkInTimeLimit: [''],
      mapHighlighting: [0],
      headcount: ['', integerValidator]
    }, { validators: timeRangeValidator('bookingStartTime', 'bookingEndTime') });
  }

  populateLocations() {
    this.bll.loadLocations()
  }

  onCreateUpdateBuilding() {
    this.bll.createUpdateBuilding(this.form.value)
  }

  onCancel(): void {
    this.bll.closeModal();
  }

}
