import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ModalController, NavController } from '@ionic/angular';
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
export class FloorsPage extends BasePage implements OnInit {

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
    public bll: FloorsBll,
    private dialog: MatDialog,
    private modalController: ModalController,
    private nav: NavController
  ) {
    super(bll)
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));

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

    if (history.state.floor) {
      switch (history.state.modal) {
        case 'view':
          this.viewFloor(history.state.floor);
          break;
        case 'create':
          this.createEditFloor('create');
          break;
        case 'edit':
          this.createEditFloor('edit', history.state.floor);
          break;
        default:
          this.viewFloor(history.state.floor);
          break;
      }
    }

    if (history.state.buildingId) {
      this.createEditFloor('create', null, history.state.buildingId);
    }

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canView = config?.includes('floorView');
      this._canCreate = config?.includes('floorCreate');
      this._canUpdate = config?.includes('floorUpdate');
      this._canDelete = config?.includes('floorDelete');
    });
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
    const data = { type: type, floor: floor, buildingId: buildingId };
    const dialogRef = this.dialog.open(CreateEditFloorComponent, {
      data,
      width: '40rem'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadFloors()
      }
    })
  }

  async viewFloor(floor: Floor): Promise<void> {
    const modal = await this.modalController.create({
      component: ViewFloorComponent,
      cssClass: 'sc-ion-modal-ga-web',
      componentProps: {
        floor: floor
      }
    });
    modal.onDidDismiss().then((result: any) => {
      if (result && result.data) {
        this.loadFloors();
      }
    });
    await modal.present();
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
      data: data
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
    this.nav.navigateRoot('buildings', { state: { building: { BuildingId: buildingId }, modal: 'view' } });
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
