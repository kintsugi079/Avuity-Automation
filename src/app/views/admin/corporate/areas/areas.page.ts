import { SelectionModel } from '@angular/cdk/collections';
import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Params, Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { ExportColumn, SortColumn, exportAs } from '../../../../utils/export';
import { isNullOrEmpty, toBoolean } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { AreaDialogComponent } from './area-dialog/area-dialog.component';
import { AreaBll } from './area.bll';
import { AreasBll } from './areas.bll';
import { Area, AreaVM, AreasResponse, FilterParams, QueryParams } from './areas.model';
import { ViewAreaComponent } from './view-area/view-area.component';

@Component({
  standalone: false,
  selector: 'app-areas',
  templateUrl: './areas.page.html',
  styleUrls: ['./areas.page.scss'],
  providers: [AreasBll, AreaBll]
})
export class AreasPage extends BasePage implements OnInit {

  private filters: FilterParams = {};

  private sortColumn: string;

  private sortDirection: string;

  private exportFormat: string;

  private _canView: boolean;

  private _canCreate: boolean;

  private _canUpdate: boolean;

  private _canDelete: boolean;

  private selections: { [key: string]: SelectionModel<string> } = {};

  private params: Params = {};

  private preventSelection: boolean;

  private regexCsv: RegExp = /[0-9]+(,[0-9]+)+|^[1-9]\d*$/;

  viewTabletSettings: boolean;

  showTable: boolean;

  isLoading: boolean = true;

  busy: boolean;

  headers: string[];

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  nameFilter = new FormControl();

  capacityFilter = new FormControl();

  areaTypeFilter = new FormControl();

  buildingFilter = new FormControl();

  floorFilter = new FormControl();

  motionZoneFilter = new FormControl();

  sensorFilter = new FormControl();

  dataSource: MatTableDataSource<AreaVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-name',
    'header-capacity',
    'header-areaType',
    'header-building',
    'header-floor',
    'header-motionZone',
    'header-sensor',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'name',
    'capacity',
    'areaType',
    'building',
    'floor',
    'motionZone',
    'sensor',
    'star'
  ];

  private readonly sortColumns: SortColumn[] = [
    { name: 'areaName', key: 'name' },
    { name: 'capacity', key: 'capacity' },
    { name: 'areaTypeName', key: 'areaType' },
    { name: 'buildingName', key: 'building' },
    { name: 'floorName', key: 'floor' },
    { name: 'motionZoneName', key: 'motionZone' },
    { name: 'SensorId', key: 'sensor' }
  ];

  readonly exportColumns: ExportColumn[] = [
    { name: 'Area ID', key: 'AreaId' },
    { name: 'Building', key: 'buildingName' },
    { name: 'Floor', key: 'floorName' },
    { name: 'Neighborhood', key: 'neighborhoodName' },
    { name: 'Area Name', key: 'areaName' },
    { name: 'Area Category', key: 'categoryName' },
    { name: 'Area Type', key: 'areaTypeName' },
    { name: 'o365_name', key: 'o365_name' },
    { name: 'Capacity', key: 'capacity' },
    { name: 'Motion Zone', key: 'motionZone' },
    { name: 'Sensor', key: 'SensorId' },
    { name: 'Amenities', key: 'amenities' },
    { name: 'Is Traffic Area', key: 'isTrafficArea' },
    { name: 'Is Bookable', key: 'isBookable' },
    { name: 'Is Visible', key: 'isVisible' },
    { name: 'Area Space ID', key: 'areaSpaceId' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): AreaVM[] {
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

  get canExport(): boolean {
    return !this.isOperationRunning && this.headers?.length && !!this.dataSource;
  }

  get enableTabletSettings(): boolean {
    if (this.isOperationRunning) {
      return false;
    }
    const param = this.selectedAreas;
    return param && this.regexCsv.test(param);
  }

  private get allSelections(): SelectionModel<string>[] {
    return Object.values(this.selections).filter(x => x && x.hasValue());
  }

  private get allSelectionIds(): string[] {
    return this.allSelections
      .reduce((acc, x) => acc.concat(x.selected), [])
      .sort((a: any, b: any) => a - b);
  }

  private get selectedAreas(): string | undefined {
    return this.params['selectedAreas'];
  }

  private get selection(): SelectionModel<string> {
    return this.selections[this.pageIndex];
  }

  private set selection(model: SelectionModel<string>) {
    this.selections[this.pageIndex] = model;
  }

  constructor(
    public bll: AreasBll,
    private areaBll: AreaBll,
    private dialog: MatDialog,
    private nav: NavController,
    private router: Router
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.headers = this.exportColumns.map(x => x.key);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.bll.storage.getAccessRole().then((access: any) => {
      const vubook = access.VUBOOK as string[];
      if (vubook?.includes('tabletSettings')) {
        this.extraHeaderColumns.unshift('header-select');
        this.displayedColumns.unshift('select');
        this.viewTabletSettings = true;
        this.setSelectionModel();
        this.addSubscription(this.bll.route.queryParams.subscribe(params => {
          this.params = params;
          this.setSelections();
        }));
      }
      this.showTable = true;
      const config = access.CORPORATE as string[];
      this._canView = config?.includes('areaView');
      this._canCreate = config?.includes('areaCreate');
      this._canUpdate = config?.includes('areaUpdate');
      this._canDelete = config?.includes('areaDelete');
    });

    this.subscribeData();
    this.loadAreas();
    this.addSubscription(this.areaBll.areas$.subscribe(() => {
      this.loadAreas();
    }));

    const debounce = debounceTime(200);
    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((areaName: string) => {
        this.onFilter({ areaName });
      }));

    this.addSubscription(this.capacityFilter.valueChanges
      .pipe(debounce)
      .subscribe((capacity: string) => {
        this.onFilter({ capacity });
      }));

    this.addSubscription(this.areaTypeFilter.valueChanges
      .pipe(debounce)
      .subscribe((areaTypeName: string) => {
        this.onFilter({ areaTypeName });
      }));

    this.addSubscription(this.buildingFilter.valueChanges
      .pipe(debounce)
      .subscribe((buildingName: string) => {
        this.onFilter({ buildingName });
      }));

    this.addSubscription(this.floorFilter.valueChanges
      .pipe(debounce)
      .subscribe((floorName: string) => {
        this.onFilter({ floorName });
      }));

    this.addSubscription(this.motionZoneFilter.valueChanges
      .pipe(debounce)
      .subscribe((motionZoneName: string) => {
        this.onFilter({ motionZoneName });
      }));

    this.addSubscription(this.sensorFilter.valueChanges
      .pipe(debounce)
      .subscribe((SensorId: string) => {
        this.onFilter({ SensorId });
      }));
  }

  protected onDestroy(): void {
    this.clearAllSelections();
    super.onDestroy();
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadAreas();
    this.setSelectionModel();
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
    this.loadAreas(true);
  }

  private loadAreas(reset?: boolean, isExport?: boolean): void {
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
    this.bll.loadAreas(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.areas$
      .subscribe((result: AreasResponse) => {
        if (this.isDestroyed) {
          return;
        }
        const response = result.response;
        const items: Area[] = response?.items || [];
        if (result.isExport) {
          this.doExport(items);
        } else {
          const data = items.map((x: Area) => {
            return {
              id: x.AreaId,
              name: x.areaName,
              description: x.areaDesc,
              capacity: x.capacity,
              category: x.categoryName,
              categoryId: x.AreaCategoryId,
              areaType: x.areaTypeName,
              areaTypeId: x.AreaTypeId,
              areaGroup: x.groupName,
              areaGroupId: x.group_id,
              location: x.locationName,
              locationId: x.LocationId,
              building: x.buildingName,
              buildingId: x.BuildingId,
              floor: x.floorName,
              floorId: x.FloorId,
              o365Name: x.o365_name,
              useInternal: x.o365_name == x.AreaId,
              motionZone: x.motionZone,
              motionZoneName: x.motionZoneName,
              motionZoneId: x.MotionZoneId,
              sensor: x.SensorId,
              neighborhood: x.neighborhoodName,
              neighborhoodId: x.neighborhoodId,
              department: x.departmentName,
              departmentId: x.DepartmentId,
              bookingStandardId: x.booking_standard_id,
              trafficArea: toBoolean(x.isTrafficArea),
              bookable: toBoolean(x.isBookable),
              visible: toBoolean(x.isVisible),
              private: toBoolean(x.isPrivate),
              spaceId: x.areaSpaceId
            };
          });
          this.totalCount = response?.totalCount;
          this.dataSource = new MatTableDataSource(data);
          this.setSelections();
        }
      }));
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name;
    this.loadAreas(true);
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.nameFilter.reset('', opts);
    this.capacityFilter.reset('', opts);
    this.areaTypeFilter.reset('', opts);
    this.buildingFilter.reset('', opts);
    this.floorFilter.reset('', opts);
    this.motionZoneFilter.reset('', opts);
    this.sensorFilter.reset('', opts);
    this.filters = {};
    this.loadAreas(true);
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  onExport(format: string): void {
    this.exportFormat = format;
    this.loadAreas(false, true);
  }

  private doExport(data: Area[]): void {
    const columns = this.exportColumns.filter(x => this.headers.includes(x.key));
    exportAs(this.exportFormat, data, columns, 'Areas');
  }

  cancelExport(): void {
    if (!this.bll.exporting) {
      return;
    }
    this.bll.stopSubscription('areasExportSub');
    this.bll.toast.showSnackbar({ message: 'Export canceled', panelClass: 'info' });
  }

  allowed(area: AreaVM): boolean {
    const locations = this.bll.allowedLocations || [];
    return locations.length ? locations.includes(area.locationId) : true;
  }

  viewArea(area: AreaVM, event?: any): void {
    this.stopEvent(event);
    const data = { area, bll: this.areaBll, canUpdate: this._canUpdate };
    this.dialog.open(ViewAreaComponent, {
      data,
      width: '94%',
      height: '96%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  createArea(): void {
    const area = {};
    const data = { area, bll: this.areaBll, flow: 'create' };
    this.openDialog(data);
  }

  editArea(area: AreaVM, event?: any): void {
    this.stopEvent(event);
    area = copy(area);
    const data = { area, bll: this.areaBll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(AreaDialogComponent, {
      data,
      width: '94%',
      height: '96%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: AreaVM) => {
        if (!result) {
          return;
        }
        this.loadAreas();
        const to = setTimeout(() => {
          clearTimeout(to);
          if (this.isDestroyed) {
            return;
          }
          this.viewArea(result);
        }, 1000);
      });
  }

  deleteArea(area: AreaVM, event?: any): void {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Area',
      question: `Are you sure you want to delete area <strong>${area.name}<strong>?`,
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
        this.bll.deleteArea(area, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.loadAreas();
        });
      });
  }

  private setSelectionModel(): void {
    if (!this.viewTabletSettings || this.selection) {
      return;
    }
    this.selection = new SelectionModel<string>(true, []);
  }

  private setSelections(): void {
    if (!this.viewTabletSettings) {
      return;
    }
    if (this.preventSelection) {
      return;
    }
    const areas = this.selectedAreas;
    if (!areas?.length) {
      this.clearAllSelections();
      return;
    }
    if (!this.tableData) {
      return;
    }
    const ids = areas.split(',');
    const rows = this.tableData.filter(x => ids.includes(x.id)).map(x => x.id);
    if (!rows.length) {
      return;
    }
    const selection = this.selection;
    if (selection) {
      if (selection.hasValue()) {
        selection.clear();
      }
      selection.select(...rows);
    }
  }

  private clearAllSelections(): void {
    this.allSelections.forEach(x => x.clear());
  }

  toggle(row: AreaVM): void {
    const selection = this.selection;
    if (!selection) {
      return;
    }
    selection.toggle(row.id);
    this.updateRoute();
  }

  isSelected(row: AreaVM): boolean {
    const selection = this.selection;
    return selection && selection.isSelected(row.id);
  }

  /** Whether the number of selected elements matches the total number of rows in the current page. */
  isAllSelected(): boolean {
    const selection = this.selection;
    if (!selection || !selection.hasValue() || !this.hasTableData) {
      return false;
    }
    return selection.selected.length == this.tableData.length;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  toggleAllRows(): void {
    const selection = this.selection;
    if (!selection) {
      return;
    }
    if (this.isAllSelected()) {
      selection.clear();
      this.updateRoute();
      return;
    }
    if (!this.hasTableData) {
      return;
    }
    const rows = this.tableData.map(x => x.id);
    selection.select(...rows);
    this.updateRoute();
  }

  private updateRoute(): void {
    this.preventSelection = true;
    let ids: string[] = this.allSelectionIds;
    const params = this.selectedAreas;
    if (params) {
      const rows = this.tableData.map(x => x.id);
      const others = params.split(',').filter(x => !rows.includes(x));
      ids = Array.from(new Set(ids.concat(others)));
    }
    const queryParams: any = ids.length ? { selectedAreas: ids.join() } : undefined;
    this.router.navigate([], {
      relativeTo: this.bll.route, // stay on same route
      queryParams: queryParams
    }).then(() => this.preventSelection = false);
  }

  openTabletSetting(): void {
    const selection = this.selection;
    if (!selection) {
      return;
    }
    const url: string = `tablet-settings?areas=${this.selectedAreas}`;
    this.nav.navigateForward(url);
  }

}
