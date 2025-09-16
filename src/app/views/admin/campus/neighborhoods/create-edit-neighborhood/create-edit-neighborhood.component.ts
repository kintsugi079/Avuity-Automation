import { Component, Inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { BasePage } from '../../../../../commons/base.page';
import { Neighborhood } from '../../model';
import { CreateEditNeighborhoodBll } from './create-edit-neighborhood.bll';
import { AreaItem } from './dual-listbox/dual-listbox.component';
import { integerValidator } from '../../../../../commons/validators';

interface DialogData {
  type: string;
  neighborhood: Neighborhood;
  buildingId: string;
}

@Component({
  standalone: false,
  selector: 'app-create-edit-neighborhood',
  templateUrl: './create-edit-neighborhood.component.html',
  styleUrls: ['./create-edit-neighborhood.component.scss'],
  providers: [CreateEditNeighborhoodBll]
})
export class CreateEditNeighborhoodComponent extends BasePage implements OnInit {

  isLoading: boolean;

  buildings: any;

  neighborhoodForm!: FormGroup;

  neighborhoodData: Neighborhood;

  neighborhoodCount: number = 100;

  picture: any = null;

  url: any;

  csvError: boolean;

  fileName: any;

  // Dual-listbox data
  availableAreas: AreaItem[] = [];
  assignedAreas: AreaItem[] = [];

  // Legacy properties (kept for compatibility)
  dataSourceAreas: MatTableDataSource<any>;
  filterData: any;
  searchFloorName: string;
  searchAreaName: string;
  allAreasSelected: boolean = false;
  selectedAreaList: string[] = [];
  neighborhoodAreas: string[];
  innerDisplayedColumns = [
    'select',
    'floorName',
    'areaName',
    'areaType'
  ];
  searchHeaderColumns: string[] = [
    'header-select',
    'search-floorName',
    'search-areaName',
    'header-areaType'
  ];
  areasList: any;

  get totalCount(): number | undefined {
    return this.filterData?.length;
  }

  get type(): string {
    return this.data.type;
  }

  get neighborhoodId(): string {
    return this.data.neighborhood.id;
  }

  get buildingId(): string {
    return this.data.buildingId;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    public bll: CreateEditNeighborhoodBll
  ) {
    super();
    this.createForm();
    this.neighborhoodData = this.data.neighborhood
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));

    if (this.type == 'upload') {
      this.isLoading = false
    } if (this.type == 'edit') {

      this.addSubscription(this.bll.neighborhood$.subscribe(res => {
        if (res) {
          this.neighborhoodData = res[0]
          this.neighborhoodForm.patchValue(this.neighborhoodData)
          this.neighborhoodForm.get('NeighborhoodId').setValidators(Validators.nullValidator);
          this.neighborhoodForm.controls['NeighborhoodId'].setValue(this.neighborhoodData.id)
          this.populateBuildings(this.neighborhoodData.BuildingId)
        }
      }));

      this.addSubscription(this.bll.areas$.subscribe(res => {
        this.areasList = res
        this.neighborhoodAreas = Object.keys(this.neighborhoodData.areas)
        this.selectedAreaList = this.neighborhoodAreas
        this.initializeDualListbox()
      }));

      this.bll.loadNeighborhood(this.neighborhoodId)

    } else {
      this.populateBuildings()
    }
  }

  private createForm(): void {
    this.neighborhoodForm = this.formBuilder.group({
      NeighborhoodId: [''],
      BuildingId: ['', Validators.required],
      neighborhoodName: ['', Validators.required],
      maxAllowableOccupancy: ['', Validators.required],
      headcount: ['', integerValidator],
      directoryListing: [''],
    });
  }

  populateBuildings(buildingId?: string) {
    this.addSubscription(this.bll.buildings$.subscribe(res => {
      this.buildings = res
      if (this.buildings && this.buildingId) {
        this.neighborhoodForm.controls['BuildingId'].setValue(this.buildingId)
      }

    }));
    this.bll.loadBuildings(buildingId)
  }

  // Initialize dual-listbox with current data
  initializeDualListbox() {
    if (!this.areasList || !this.neighborhoodAreas) return;

    // Convert areas to AreaItem format
    const allAreas: AreaItem[] = this.areasList.map((area: any) => ({
      AreaId: area.AreaId,
      AreaName: area.AreaName,
      floorName: area.floorName,
      areaTypeName: area.areaTypeName,
      neighborhoodId: area.neighborhoodId
    }));

    // Separate assigned and available areas
    this.assignedAreas = allAreas.filter(area =>
      this.neighborhoodAreas.includes(area.AreaId)
    );

    this.availableAreas = allAreas.filter(area =>
      !this.neighborhoodAreas.includes(area.AreaId) && !area.neighborhoodId
    );

    // Update legacy properties for compatibility
    this.selectedAreaList = this.neighborhoodAreas;
    this.filterData = this.areasList;
    this.dataSourceAreas = new MatTableDataSource(this.filterData);
  }

  // Handle dual-listbox changes
  onAreasChanged(event: { assigned: AreaItem[], available: AreaItem[] }) {
    this.assignedAreas = event.assigned;
    this.availableAreas = event.available;

    // Update legacy properties
    this.selectedAreaList = this.assignedAreas.map(area => area.AreaId);
  }

  // Legacy methods (kept for compatibility but simplified)
  selectArea(e: any) {
    // This method is no longer used with dual-listbox
    // Kept for backward compatibility
  }

  selectAllAreas(e: any) {
    // This method is no longer used with dual-listbox
    // Kept for backward compatibility
  }

  onUpdateAreas() {
    // Show confirmation dialog if removing many areas
    const currentAssignedCount = this.neighborhoodAreas.length;
    const newAssignedCount = this.assignedAreas.length;
    const removedCount = currentAssignedCount - newAssignedCount;

    if (removedCount > 10) {
      const confirmed = confirm(
        `You are about to remove ${removedCount} areas from this neighborhood. ` +
        `This will change the assignment from ${currentAssignedCount} to ${newAssignedCount} areas. ` +
        `Are you sure you want to continue?`
      );

      if (!confirmed) {
        return false;
      }
    }

    this.bll.updateAreas(this.neighborhoodForm.get('NeighborhoodId').value, this.selectedAreaList);
    return true;
  }

  onSave() {
    if (this.type === 'edit') {
      // Save both form and area assignments
      if (this.onUpdateAreas()) {
        this.bll.createUpdateNeighborhood({
          ...this.neighborhoodForm.value,
          assignedAreas: this.selectedAreaList
        });
      }
    } else {
      this.bll.createUpdateNeighborhood(this.neighborhoodForm.value);
    }
  }

  onUploadNeighborhood() {
    if (this.url != '') {
      this.bll.uploadNeighborhood(this.url)
    }
  }

  uploadFile(event: any): void {
    this.url = event.target.files[0];
    this.fileName = this.url.name;

    if (event.target.files[0].type === 'text/csv' || event.target.files[0].name.endsWith('.csv')) {
      this.csvError = false
      this.picture = event.target.files[0].name

    } else {
      this.csvError = true
    }

    var reader = new FileReader();
    reader.readAsDataURL(event.target.files[0]);
  }

  // Legacy filter method (simplified for dual-listbox)
  filter() {
    // This method is no longer needed with dual-listbox
    // Kept for backward compatibility
    this.filterData = this.areasList;
    this.dataSourceAreas = new MatTableDataSource(this.filterData);
  }

  onSortChange(sort: Sort): void {
    // This method is no longer needed with dual-listbox
    // Kept for backward compatibility
  }

  onCancel(): void {
    this.bll.closeModal()
  }
}
