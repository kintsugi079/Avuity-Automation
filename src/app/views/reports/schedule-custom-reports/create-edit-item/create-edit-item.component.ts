import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { fullTimeValues } from '../../../../commons/time-picker';
import { FilterPipeModule } from '../../../../pipes/filter/filter.pipe.module';
import { MatMultiSelectComponent } from '../../../../views/shared/fields/material/multi-select/multi-select.component';
import { NgxDualListboxModule } from '../../../components/ngx-dual-listbox';
import { BaseReport } from '../../base.report';
import { CustomReport, ScheduleCustomReportsBll } from '../schedule-custom-reports.bll';

const DATE_FORMATS = {
  parse: {
    dateInput: 'LL',
  },
  display: {
    dateInput: 'MM/DD/YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  standalone: true,
  selector: 'app-create-edit-item',
  templateUrl: './create-edit-item.component.html',
  styleUrls: ['./create-edit-item.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
    MatIconModule,
    MatSelectModule,
    MatStepperModule,
    MatTableModule,
    // Material
    FilterPipeModule,
    MatMultiSelectComponent,
    NgxDualListboxModule
  ],
  providers: [
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE]
    },
    {
      provide: MAT_DATE_FORMATS,
      useValue: DATE_FORMATS
    },
    ScheduleCustomReportsBll
  ]
})
export class CreateEditItemComponent extends BaseReport implements OnInit {

  @ViewChild('stepper') private stepper: MatStepper;

  isLoading: boolean;

  basicForm: FormGroup;

  spaceForm: FormGroup;

  startMinDate: Date = new Date();

  endMinDate: Date = new Date();

  areaCategories: any[];

  selectedFields = [];

  currentHelpText: string = '';

  get tableData(): any[] {
    return this.bll?.locationTableData;
  }

  get getSelectedBuildingIds(): string[] {
    return [...new Set(this.bll.assets.rawData.filter(it => this.bll.selectedFloors.includes(it.floorId)).map(item => item.buildingId))];
  }

  get validFloors(): boolean {
    if (this.bll.selectedFloors.length == 0) {
      return false;
    }
    if (this.getControl('groupBy').value == 'NEIGHBORHOOD' && this.bll.allFloorsNotSelected) {
      return false;
    }
    return true;
  }

  get customReport(): CustomReport {
    return {
      ReportId: this.data?.ReportId,
      reportName: this.basicForm.controls.reportName.value,
      reportFrequency: this.basicForm.controls.reportFrequency.value,
      deliveryDay: this.basicForm.controls.delivery.value,
      deliveryTime: this.moment(this.basicForm.controls.deliveryTime.value, 'HH:mm A').format('HH:mm:SS'),
      startDate: this.moment(this.basicForm.controls.startDate.value).format('YYYY-MM-DD'),
      endDate: this.basicForm.controls.endDate.value ? this.moment(this.basicForm.controls.endDate.value).format('YYYY-MM-DD') : null,
      emails: this.basicForm.controls.emails.value,
      lastReport: '',
      isActive: this.basicForm.controls.isActive.value,
      isActiveTxt: this.basicForm.controls.isActive.value == "1" ? 'Yes' : 'No',
      sendNow: '',
      LocationId: this.spaceForm.controls.location.value,
      BuildingId: this.getSelectedBuildingIds,
      FloorId: this.bll.selectedFloors,
      AreaCategory: this.spaceForm.controls.AreaCategory.value,
      AreaType: this.spaceForm.controls.AreaType.value,
      Neighborhood: this.spaceForm.controls.Neighborhood.value,
      groupBy: this.spaceForm.controls.groupBy.value,
      selectedFields: this.selectedFields.map(obj => obj.id).toString(),
      timeSlot: this.bll.timeSlots.toString(),
      weekdays: this.bll.weekdays.toString()
    };
  }

  constructor(
    private dialogRef: MatDialogRef<CreateEditItemComponent>,
    private formBuilder: FormBuilder,
    public bll: ScheduleCustomReportsBll,
    @Inject(MAT_DIALOG_DATA) public data: CustomReport
  ) {
    super();
    this.createForm();
  }

  ngOnInit(): void {
    if (this.data?.ReportId) {
      this.data.isActive = this.data.isActive == '0' ? '' : '1';
      this.startMinDate = this.moment(this.data.startDate).toDate();
      this.endMinDate = this.moment(this.data.endDate).toDate();
      this.basicForm.patchValue(this.data);
      this.basicForm.controls.deliveryTime.setValue(this.moment(this.data.deliveryTime, 'HH:mm:SS').format('HH:mm A'));
      this.bll.timeSlots = this.data.timeSlot.map(i => parseInt(i));
      this.bll.weekdays = this.data.weekdays;
    }
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.loadingCats$.subscribe(areaCats => {
      this.areaCategories = areaCats;
      if (this.data?.ReportId && !this.spaceForm.dirty) {
        this.getControl('AreaCategory').setValue(this.data.AreaCategory);
        this.getControl('AreaType').setValue(this.data.AreaType);
        this.getControl('Neighborhood').setValue(this.data.Neighborhood);
        this.getControl('groupBy').setValue(this.data.groupBy);
      }
      if (this.data?.ReportId && this.getControl('AreaCategory').value && this.getControl('AreaCategory').value.length > 0) {
        this.onAreaCatChanged(null);
      }
    }));

    this.goToSpaceSelection();
    this.goToFieldSelection();

  }

  initTimeValues(): void {
    this.timeValues = [...fullTimeValues];
  }

  private createForm(): void {
    this.basicForm = this.formBuilder.group({
      ReportId: [''],
      reportName: ['', Validators.required],
      reportFrequency: ['DAILY', Validators.required],
      delivery: ['0', Validators.required],
      deliveryTime: ['08:00 AM'],
      startDate: [null, Validators.required],
      endDate: [null],
      emails: ['', Validators.required],
      isActive: [1],
    });

    this.spaceForm = this.formBuilder.group({
      location: [''],
      slelctedFloors: [[]],
      AreaCategory: [[]],
      AreaType: [[]],
      Neighborhood: [[]],
      groupBy: ['AREA']
    });
  }

  changeLocaiton(selectedFloors = []) {
    this.bll.loadBuildingsForTable(this.spaceForm.get('location').value, selectedFloors);
    this.bll.populateNeighborhood();
  }

  changeFloorSelection(item) {

    if (item.floorId == '0') {
      item.isIndeterminate = false;
      this.bll.locationTableData.forEach(i => {
        if (i.buildingId == item.buildingId) {
          i.isFloorChecked = item.isFloorChecked;
        }
      });

      this.bll.assets.rawData.forEach(i => {
        if (i.buildingId == item.buildingId) {
          if (item.isFloorChecked && !this.bll.selectedFloors.includes(i.floorId)) {
            this.bll.selectedFloors.push(i.floorId);
          }
          if (!item.isFloorChecked) {
            this.bll.selectedFloors.splice(this.bll.selectedFloors.indexOf(i.floorId), 1);
          }
        }
      });

    } else {

      if (item.isFloorChecked && !this.bll.selectedFloors.includes(item.floorId)) {
        this.bll.selectedFloors.push(item.floorId);
      }
      if (!item.isFloorChecked) {
        this.bll.selectedFloors.splice(this.bll.selectedFloors.indexOf(item.floorId), 1);
      }

      this.bll.locationTableData.forEach(i => {
        if (i.buildingId == item.buildingId && i.floorId == '0') {
          i.isFloorChecked = this.bll.locationTableData.filter(it => it.buildingId == i.buildingId && it.floorId != '0' && it.isFloorChecked).length == this.bll.locationTableData.filter(it => it.buildingId == i.buildingId && it.floorId != '0').length;
          i.isIndeterminate = !i.isFloorChecked && this.bll.locationTableData.filter(it => it.buildingId == i.buildingId && it.floorId != '0' && it.isFloorChecked).length > 0;
        }
      });
    }

    this.bll.selectedFloors = [...this.bll.selectedFloors];
    //this.bll.populateNeighborhood();
    //this.getControl('Neighborhood').setValue(this.bll.neighborhoods.map(i=>i.id));

    this.bll.getAreaCategories();
  }

  onAreaCatChanged(_event?: any): void {
    this.bll.areaTypes = [];
    let areaTypes = [];
    this.areaCategories.forEach(obj => {
      if (this.getControl('AreaCategory').value.includes(obj.AreaCategoryId)) {
        obj.areaTypes.forEach(item => {
          if (!this.bll.areaTypes.find(i => i.id == item.id)) {
            this.bll.areaTypes.push(item);
            areaTypes.push(item.id);
          }
        });
      }
    });
    //this.getControl('AreaType').setValue(areaTypes);
  }

  onAreaTypeChange() {

  }

  async goToSpaceSelection() {
    await this.bll.loadSensorAssets();
    if (this.data?.ReportId && !this.spaceForm.controls.location.value) {
      this.spaceForm.controls.location.setValue(this.data.LocationId);
      this.changeLocaiton(this.data.FloorId);
    }
  }

  async goToFieldSelection() {
    await this.bll.getAllFields();
    if (this.data?.ReportId) {
      this.selectedFields = this.bll.allFields.filter(i => this.data.selectedFields.includes(i.id.toString()));
    }
  }

  goToDateTimePage() {
    this.bll.endTime = '05:00 PM'
  }

  createUpdateItem() {
    this.bll.createUpdateItem(this.customReport, this.dialogRef);
  }

  getControl(key: string): FormControl {
    return this.spaceForm.controls[key] as FormControl;
  }

  onCancel(): void {
    this.dialogRef.close()
  }

  // datepicker
  choosedStartDate(event: any): void {
    if (event.value) {
      this.endMinDate = event.value;
      this.basicForm.controls.endDate.setValue(null);
    }
  }

  clearEndDate(): void {
    this.basicForm.controls.endDate.setValue(null);
    this.customReport.endDate = null;
  }

  manageFieldTooltip(currentHelpText: string): void {
    this.currentHelpText = currentHelpText;
  }

  onStepChange(event: any): void {
    if (event.selectedIndex == 1) {
      this.goToSpaceSelection();
    } else if (event.selectedIndex == 2) {
      this.goToFieldSelection();
    }
  }

  goToStep(index: number) {
    this.stepper.selectedIndex = index;
  }

}
