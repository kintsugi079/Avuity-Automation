import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BasePage } from '../../../../../commons/base.page';
import { Floor } from '../../model';
import { CreateEditFloorBll } from './create-edit-floor.bll';

interface DialogData {
  type: string;
  floor: Floor;
  buildingId: string;
}

@Component({
  standalone: false,
  selector: 'app-create-edit-floor',
  templateUrl: './create-edit-floor.component.html',
  styleUrls: ['./create-edit-floor.component.scss'],
  providers: [CreateEditFloorBll]
})
export class CreateEditFloorComponent extends BasePage implements OnInit {

  isLoading: boolean;

  buildings: any;

  floorForm!: FormGroup;

  floor = Array

  floorCount: number = 100;

  get type(): string {
    return this.data.type;
  }

  get floorData(): Floor {
    return this.data.floor;
  }

  get buildingId(): string {
    return this.data.buildingId;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    public bll: CreateEditFloorBll
  ) {
    super();
    this.createForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.populateBuildings()
    if (this.type == 'edit') {
      this.floorForm.get('FloorId').setValidators(Validators.nullValidator);
      this.floorForm.patchValue(this.floorData)

      if (this.floorData['booking'] == '0') {
        this.floorForm.controls['booking'].setValue(false)
      } else {
        this.floorForm.controls['booking'].setValue(true)
      }

      if (this.floorData['nightlyIssueCountReset'] == '0') {
        this.floorForm.controls['nightlyIssueCountReset'].setValue(false)
      } else {
        this.floorForm.controls['nightlyIssueCountReset'].setValue(true)
      }

      if (this.floorData['autoCancelOverride'] == '0') {
        this.floorForm.controls['autoCancelOverride'].setValue(false)
      } else {
        this.floorForm.controls['autoCancelOverride'].setValue(true)
      }
    }

    if (this.buildingId) {
      this.floorForm.controls['BuildingId'].setValue(this.buildingId)
    }

  }

  private createForm(): void {
    this.floorForm = this.formBuilder.group({
      floorSpaceId: [],
      FloorId: [''],
      BuildingId: ['', Validators.required],
      floorName: ['', Validators.required],
      floorLevel: [''],
      capacity: [''],
      booking: [false],
      nightlyIssueCountReset: [false],
      autoCancelOverride: [false]
    });
  }

  populateBuildings() {
    this.addSubscription(this.bll.buildings$.subscribe(res => {
      this.buildings = res
      if (this.buildings && this.buildingId) {
        this.floorForm.controls['BuildingId'].setValue(this.buildingId)
      }
    }));
    this.bll.loadBuildings()
  }

  onCreateUpdateFloor() {
    this.bll.createUpdateFloor(this.floorForm.value)
  }

  onCancel(): void {
    this.bll.closeModal()
  }

}
