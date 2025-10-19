import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { NavController } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { Building } from '../model';
import { BuildingsBll } from './buildings.bll';
import { CreateEditBuildingComponent } from './create-edit-building/create-edit-building.component';
import { ViewBuildingComponent } from './view-building/view-building.component';

@Component({
  standalone: false,
  selector: 'app-buildings',
  templateUrl: './buildings.page.html',
  styleUrls: ['./buildings.page.scss'],
  providers: [BuildingsBll]
})
export class BuildingsPage extends BasePage implements OnInit, AfterViewInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  isLoading: boolean;

  expandedElements: any[] = [];

  dataSource: MatTableDataSource<any>;

  searchBuilding: string;

  selectedLocation: any = '0';

  buildingData: any;

  locationsArray: any;

  selectedStatus: any = '-1';

  filterData: any;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  displayedColumns: string[] = [
    'id',
    'location',
    'building',
    'status',
    'star'
  ];

  searchHeaderColumns: string[] = [
    'header-id',
    'select-location',
    'search-building',
    'select-status',
    'header-star'
  ];

  hasFilter: boolean = false;

  private _canView: boolean;

  private _canCreate: boolean;

  private _canUpdate: boolean;

  private _canDelete: boolean;

  get canView(): boolean {
    return this._canView;
  }

  get canCreate(): boolean {
    return !this.isLoading && this._canCreate;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this._canUpdate;
  }

  get canDelete(): boolean {
    return !this.isLoading && this._canDelete;
  }

  get totalCount(): number | undefined {
    return this.filterData?.length;
  }

  constructor(
    public bll: BuildingsBll,
    private dialog: MatDialog,
    private nav: NavController
  ) {
    super(bll)
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.addSubscription(this.bll.locations$.subscribe(res => {
      this.locationsArray = res;
    }));

    this.addSubscription(this.bll.buildings$.subscribe(res => {
      if (res) {
        this.buildingData = res;
        this.filter();
      }
    }));

    this.loadLocations();

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canView = config?.includes('buildingView');
      this._canCreate = config?.includes('buildingCreate');
      this._canUpdate = config?.includes('buildingUpdate');
      this._canDelete = config?.includes('buildingDelete');
    });
  }

  ngAfterViewInit(): void {
    const state = this.bll.router.currentNavigation()?.extras?.state as any;
    const locationId = state?.locationId;
    const building = state?.building;
    if (locationId || building) {
      const modal = state?.modal;
      switch (modal) {
        case 'create':
          this.createEditBuilding(modal, undefined, locationId);
          break;
        case 'edit':
          this.createEditBuilding(modal, building);
          break;
        default:
          this.viewBuilding(building);
          break;
      }
      this.clearHistory();
    }
  }

  private loadLocations(): void {
    this.bll.loadLocations();
  }

  private loadBuildings(): void {
    this.bll.loadBuildings();
  }

  allowed(building: Building): boolean {
    const locations = this.bll.allowedLocations || [];
    return locations.length ? locations.includes(building.LocationId) : true;
  }

  viewBuilding(building: Building): void {
    const data: any = { building };
    const dialogRef = this.dialog.open(ViewBuildingComponent, {
      data,
      minWidth: '65rem',
      maxHeight: '100vh'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadBuildings();
      }
    });
  }

  createEditBuilding(type: string, building?: Building, locationId?: string): void {
    const data: any = { type, building, locationId };
    const dialogRef = this.dialog.open(CreateEditBuildingComponent, {
      data,
      width: '60rem',
      maxHeight: '100vh'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadBuildings();
      }
    })
  }

  deleteBuilding(building: Building): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Building',
      question: `Are you sure you want to delete building <strong>${building.buildingName}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteBuilding(building.BuildingId);
        this.loadBuildings();
      });
  }

  filter(): void {
    this.filterData = this.buildingData;
    if (this.selectedLocation !== '0') {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'locationName', this.selectedLocation);
    }
    if (this.searchBuilding) {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'buildingName', this.searchBuilding);
    }
    if (this.selectedStatus != '-1') {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'isActive', this.selectedStatus);
    }
    if (this.selectedLocation == '0' && this.selectedStatus == '-1' && !this.searchBuilding) {
      this.hasFilter = false;
    }
    this.dataSource = new MatTableDataSource(this.filterData);
    this.dataSource.paginator = this.pager.paginator;
  }

  viewLocation(locationId: string): void {
    this.nav.navigateForward('locations', { state: { locationId } });
  }

  onSortChange(sort: Sort): void {
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'status' && direction) {
        const x = a.isActive;
        const y = b.isActive;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (sort.active == 'building' && direction) {
        const x = a.buildingName;
        const y = b.buildingName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.locationName;
        const y = b.locationName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      }
    });
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.filter();
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  resetFilters(): void {
    this.searchBuilding = null;
    this.selectedLocation = '0';
    this.selectedStatus = '-1';
    this.filter();
  }

}
