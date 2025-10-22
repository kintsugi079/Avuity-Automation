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
import { Floor } from '../model';
import { CreateEditFloorComponent } from './create-edit-floor/create-edit-floor.component';
import { FloorsBll } from './floors.bll';
import { ViewFloorComponent } from './view-floor/view-floor.component';

@Component({
  standalone: false,
  selector: 'app-floors',
  templateUrl: './floors.page.html',
  styleUrls: ['./floors.page.scss'],
  providers: [FloorsBll]
})
export class FloorsPage extends BasePage implements OnInit, AfterViewInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  isLoading: boolean;

  expandedElements: any[] = [];

  dataSource: MatTableDataSource<any>;

  searchFloor: string;

  selectedBuilding: any = '0';

  floorData: any;

  buildingsArray: any;

  selectedStatus: any = '-1';

  filterData: any;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  displayedColumns: string[] = [
    'id',
    'building',
    'floor',
    'map',
    'star'
  ];

  searchHeaderColumns: string[] = [
    'header-id',
    'select-building',
    'search-floor',
    'header-map',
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
    private dialog: MatDialog,
    private nav: NavController,
    public bll: FloorsBll
  ) {
    super(bll)
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.addSubscription(this.bll.buildings$.subscribe(res => {
      this.buildingsArray = res;
    }));

    this.addSubscription(this.bll.floors$.subscribe(res => {
      if (res) {
        this.floorData = res;
        this.filter();
      }
    }));

    this.loadBuildings();

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canView = config?.includes('floorView');
      this._canCreate = config?.includes('floorCreate');
      this._canUpdate = config?.includes('floorUpdate');
      this._canDelete = config?.includes('floorDelete');
    });
  }

  ngAfterViewInit(): void {
    const state = this.bll.router.currentNavigation()?.extras?.state as any;
    const buildingId = state?.buildingId;
    const floor = state?.floor;
    if (buildingId || floor) {
      const modal = state?.modal;
      switch (modal) {
        case 'create':
          this.createEditFloor('create', null, buildingId);
          break;
        case 'edit':
          this.createEditFloor('edit', floor);
          break;
        default:
          this.viewFloor(floor);
          break;
      }
      this.clearHistory();
    }
  }

  loadBuildings(): void {
    this.bll.loadBuildings();
  }

  loadFloors(): void {
    this.bll.loadFloors();
  }

  allowed(floor: Floor): boolean {
    const locations = this.bll.allowedLocations || [];
    return locations.length ? locations.includes(floor.LocationId) : true;
  }

  createEditFloor(type: string, floor?: Floor, buildingId?: string): void {
    const data: any = { type, floor, buildingId };
    const dialogRef = this.dialog.open(CreateEditFloorComponent, {
      data,
      width: '40rem',
      minHeight: '500px'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadFloors()
      }
    });
  }

  viewFloor(floor: Floor): void {
    const data: any = { floor };
    const dialogRef = this.dialog.open(ViewFloorComponent, {
      data,
      width: '60rem',
      minHeight: '500px'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadFloors();
      }
    });
  }

  deleteFloor(floor: Floor): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Floor',
      question: `Are you sure you want to delete floor <strong>${floor.floorName}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteFloor(floor.FloorId);
        this.loadFloors();
      });
  }

  filter(): void {
    this.filterData = this.floorData;
    if (this.selectedBuilding !== '0') {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'buildingName', this.selectedBuilding);
    }
    if (this.searchFloor) {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'floorName', this.searchFloor);
    }
    if (this.selectedStatus != '-1') {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'isActive', this.selectedStatus);
    }
    if (this.selectedBuilding == '0' && this.selectedStatus == '-1' && !this.searchFloor) {
      this.hasFilter = false;
    }
    this.dataSource = new MatTableDataSource(this.filterData);
    this.dataSource.paginator = this.pager.paginator;
  }

  onSortChange(sort: Sort): void {
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'building' && direction) {
        const x = a.buildingName;
        const y = b.buildingName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.floorName;
        const y = b.floorName;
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
    this.selectedBuilding = '0';
    this.searchFloor = null;
    this.selectedStatus = '-1';
    this.filter();
  }

  viewBuilding(buildingId: string): void {
    this.nav.navigateForward('buildings', { state: { building: { BuildingId: buildingId }, modal: 'view' } });
  }

  viewMap(floor: Floor): void {
    this.nav.navigateForward(`maps/${floor.MapId}`, {
      state: {
        id: floor.MapId,
        name: floor.mapName
      }
    });
  }

}
