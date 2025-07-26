import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BasePage } from '../../../../../commons/base.page';
import { Location } from '../../model';
import { CreateEditLocationBll } from './create-edit-location.bll';
import { flatMap } from 'rxjs';

interface DialogData {
  type: string;
  location: Location;
}

@Component({
  standalone: false,
  selector: 'app-create-edit-location',
  templateUrl: './create-edit-location.component.html',
  styleUrls: ['./create-edit-location.component.scss'],
  providers: [CreateEditLocationBll]
})
export class CreateEditLocationComponent extends BasePage implements OnInit {

  isLoading: boolean;

  timeZones: any;

  locationForm!: FormGroup;

  get type(): string {
    return this.data.type;
  }

  get locationData(): Location {
    return this.data.location;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    public bll: CreateEditLocationBll
  ) {
    super();
    this.createForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.populateTimeZones()
    if (this.type == 'edit') {
      this.locationForm.patchValue({
        ...this.locationData,
        anonymizeBookingData: this.locationData.anonymizeBookingData === '1',
      })
    }
  }

  createForm(): void {
    this.locationForm = this.formBuilder.group({
      LocationId: [''],
      locationName: ['', Validators.required],
      ZoneId: ['', Validators.required],
      locationSpaceId: [''],
      anonymizeBookingData: [false],
      anonymizeAfterDays: [''],
      anonymizeRetentionDays: ['']
    });
  }

  populateTimeZones(): void {
    this.bll.loadTimezones()
    this.addSubscription(this.bll.timeZones$.subscribe(res => {
      this.timeZones = res;
    }));
  }

  onCreateUpdateLocation(): void {
    this.bll.createUpdateLocation(this.locationForm.value);
  }

  onCancel(): void {
    this.bll.closeModal();
  }

  isDisabled(): boolean {
    return !this.locationForm.controls.anonymizeBookingData.value;
  }

}
