import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { SortColumn } from '../../../../utils/export';
import { baseUrl, isNullOrEmpty } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { MapDialogComponent } from './map-dialog/map-dialog.component';
import { MapsBll } from './maps.bll';
import { FilterParams, Map, MapsResponse, MapVM, QueryParams } from './maps.model';

@Component({
  standalone: false,
  selector: 'app-maps',
  templateUrl: './maps.page.html',
  styleUrls: ['./maps.page.scss'],
  providers: [MapsBll]
})
export class MapsPage extends BasePage implements OnInit {

  private filters: FilterParams = {};

  private sortColumn: string;

  private sortDirection: string;

  private _canView: boolean;

  private _canCreate: boolean;

  private _canUpdate: boolean;

  private _canDelete: boolean;

  isLoading: boolean = true;

  busy: boolean;

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  nameFilter = new FormControl();

  dataSource: MatTableDataSource<MapVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-name',
    'header-building',
    'header-floor',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'name',
    'building',
    'floor',
    'star'
  ];

  private readonly sortColumns: SortColumn[] = [
    { name: 'mapName', key: 'name' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get data(): MapVM[] {
    return this.bll.maps;
  }

  get tableData(): MapVM[] {
    return this.dataSource?.data;
  }

  get hasTableData(): boolean {
    return !!this.tableData;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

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

  get pageTitle(): string {
    return 'Maps';
  }

  constructor(
    private nav: NavController,
    private dialog: MatDialog,
    private router: Router,
    public bll: MapsBll
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      if (params.refresh) {
        this.router.navigate(['.'], { relativeTo: this.bll.route, queryParams: {} });
        this.loadMaps();
      }
    }));

    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.subscribeData();
    this.loadMaps();

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canView = config?.includes('mapView');
      this._canCreate = config?.includes('mapCreate');
      this._canUpdate = config?.includes('mapUpdate');
      this._canDelete = config?.includes('mapDelete');
    });

    const debounce = debounceTime(200);
    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((mapName: string) => {
        this.onFilter({ mapName });
      }));
  }

  private onFilter(param: FilterParams): void {
    const entries = Object.entries(param);
    for (const [key, value] of entries) {
      const val = (value || '').trim();
      if (isNullOrEmpty(val)) {
        delete this.filters[key];
      } else {
        this.filters[key] = val;
      }
    }
    this.loadMaps(true);
  }

  private loadMaps(reset?: boolean, isExport?: boolean): void {
    const params = new QueryParams(isExport);
    params.filters = this.filters;
    if (!isExport) {
      if (reset) this.pageIndex = 0;
      params.page = this.pageIndex + 1; // page is 1-based
      params.limit = this.pageSize;
    }
    if (this.sortColumn && this.sortDirection) {
      params.sort = this.sortColumn;
      params.order = this.sortDirection;
    }
    this.bll.loadMaps(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.maps$
      .subscribe((result: MapsResponse) => {
        if (this.isDestroyed) {
          return;
        }
        const response = result.response;
        const items: Map[] = response?.items || [];
        if (!result.isExport) {
          const data = items.map((x: Map) => {
            return {
              id: x.MapId,
              name: x.mapName,
              floorId: x.FloorId,
              floor: x.floorName,
              buildingId: x.BuildingId,
              building: x.buildingName,
              locationId: x.LocationId,
              location: x.locationName,
              entries: x.entries || []
            };
          });
          this.totalCount = response?.totalCount;
          this.dataSource = new MatTableDataSource(data);
        }
      }));
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.nameFilter.reset('', opts);
    this.filters = {};
    this.loadMaps(true);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadMaps();
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  getMapLink(map: MapVM): string {
    return `${baseUrl}/maps/${map.id}`;
  }

  viewMap(map: MapVM, event?: any): void {
    this.stopEvent(event);
    this.nav.navigateForward(`maps/${map.id}`, { state: map });
  }

  createMap(): void {
    const map = {};
    const data = { map, bll: this.bll, flow: 'create' };
    this.openDialog(data);
  }

  editMap(map: MapVM, event?: any): void {
    this.stopEvent(event);
    const data = { map: copy(map), bll: this.bll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(MapDialogComponent, {
      data,
      width: '65%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: MapVM) => {
        if (!result) {
          return;
        }
        this.loadMaps();
      });
  }

  hasEntry(map: MapVM): boolean {
    return !!map.entries?.length;
  }

  openWayfinder(map: MapVM, legacy?: boolean): void {
    if (legacy) {
      const url = `${baseUrl}/current-occupancy-map?mapId=${map.id}`;
      window.open(url);
      return;
    }
    const url = `${baseUrl}/wayfinder-route/${map.entries[0]}`;
    window.open(url);
  }

  deleteMap(map: MapVM, event?: any): void {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Map',
      question: `Are you sure you want to delete map <strong>${map.name}<strong>?`,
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
        this.bll.deleteMap(map, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.loadMaps();
        });
      });
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name;
    this.loadMaps(true);
  }

}
