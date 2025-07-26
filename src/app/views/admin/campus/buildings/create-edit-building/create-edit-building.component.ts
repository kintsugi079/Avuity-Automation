import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BasePage } from '../../../../../commons/base.page';
import { toBoolean } from '../../../../../utils/utils';
import { Building } from '../../model';
import { CreateEditBuildingBll } from './create-edit-building.bll';
import { CommonModule } from '@angular/common';


interface DialogData {
  type: string;
  building: Building;
  locationId: string;
}

// Custom validator function
function timeValidator(group: AbstractControl): ValidationErrors | null {
  const startTime = group.get('bookingStartTime')?.value;
  const endTime = group.get('bookingEndTime')?.value;
  
  if (startTime && endTime) {
    const start = new Date(`2000-01-01 ${startTime}`);
    const end = new Date(`2000-01-01 ${endTime}`);
    
    if (end <= start) {
      return { invalidTimeRange: true };
    }
  }
  return null;
}


@Component({
  standalone:false,
  selector: 'app-create-edit-building',
  templateUrl: './create-edit-building.component.html',
  styleUrls: ['./create-edit-building.component.scss'],
  providers: [CreateEditBuildingBll]
})
export class CreateEditBuildingComponent extends BasePage implements OnInit {

  isLoading: boolean;

  locations: any;

  buildingForm!: FormGroup;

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

  ngOnInit() {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.locations$.subscribe(res => {
      this.locations = res
      if (this.locations && this.locationId) {
        this.buildingForm.controls['LocationId'].setValue(this.locationId)
      }
      this.bll.checkAllowedBookings()
    }));
    this.addSubscription(this.bll.isAllowedBooking$.subscribe(res => {
      if (res) {
        this.allowedBooking = res
        this.buildingForm.controls['is_allowed_booking'].setValue(res)
        if (res == 1) {
          this.buildingForm.get('bookingDays').setValidators(Validators.required);
          this.buildingForm.get('bookingTime').setValidators(Validators.required);
          this.buildingForm.get('checkInTimeLimit').setValidators(Validators.required);
        } else {
          this.buildingForm.get('bookingDays').setValidators(Validators.nullValidator);
          this.buildingForm.get('bookingTime').setValidators(Validators.nullValidator);
          this.buildingForm.get('checkInTimeLimit').setValidators(Validators.nullValidator);
        }
      }
    }));

    this.populateLocations()
    if (this.type == 'edit') {
      this.buildingForm.patchValue(this.buildingData);
      this.buildingForm.controls['latlng'].disable();
      const isActive = toBoolean(this.buildingData?.isActive);
      this.buildingForm.controls['isActive'].setValue(isActive);
    }
  }

  createForm() {
    this.buildingForm = this.formBuilder.group({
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
      mapHighlighting: [0]
    }, { validators: timeValidator });
  }

  populateLocations() {
    this.bll.loadLocations()
  }

  onCreateUpdateBuilding() {
    this.bll.createUpdateBuilding(this.buildingForm.value)
  }

  onCancel() {
    this.bll.closeModal()
  }

}
