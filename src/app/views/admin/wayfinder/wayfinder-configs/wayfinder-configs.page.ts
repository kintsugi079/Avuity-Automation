import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { isNullOrEmpty, isUndefined } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { CopyWayfinderConfigComponent } from './copy-wayfinder-config/copy-wayfinder-config.component';
import { ViewWayfinderConfigComponent } from './view-wayfinder-config/view-wayfinder-config.component';
import { WayfinderConfigDialogComponent } from './wayfinder-config-dialog/wayfinder-config-dialog.component';
import { WayfinderConfigsBll } from './wayfinder-configs.bll';
import { FilterParams, WayfinderConfigVM } from './wayfinder-configs.model';

@Component({
  standalone: false,
  selector: 'app-wayfinder-configs',
  templateUrl: './wayfinder-configs.page.html',
  styleUrls: ['./wayfinder-configs.page.scss'],
  providers: [WayfinderConfigsBll]
})
export class WayfinderConfigsPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private filters: FilterParams = {};

  private _canView: boolean;

  private _canCreate: boolean;

  private _canUpdate: boolean;

  private _canDelete: boolean;

  isLoading: boolean;

  busy: boolean;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  mapFilter = new FormControl();

  dataSource: MatTableDataSource<WayfinderConfigVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-mapId',
    'header-logo',
    'header-bgColor',
    'header-buttonColor',
    'header-fontColor',
    'header-showResRooms',
    'header-showCapacity',
    'header-showAmenities',
    'header-showAreaTypes',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'mapId',
    'logo',
    'bgColor',
    'buttonColor',
    'fontColor',
    'showResRooms',
    'showCapacity',
    'showAmenities',
    'showAreaTypes',
    'star'
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get data(): WayfinderConfigVM[] {
    return this.bll.configs;
  }

  get tableData(): WayfinderConfigVM[] {
    return this.dataSource?.data;
  }

  get totalCount(): number | undefined {
    return this.tableData?.length;
  }

  get hasTableData(): boolean {
    return !isUndefined(this.totalCount);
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

  get paginator(): MatPaginator {
    return this.pager.paginator;
  }

  get pageTitle(): string {
    return 'Wayfinder Configurations';
  }

  constructor(
    private dialog: MatDialog,
    public bll: WayfinderConfigsBll,
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access.WAYFINDER as string[];
      const wayfinderConfig = config?.includes('wayfinderConfig');
      this._canView = wayfinderConfig;
      this._canCreate = wayfinderConfig;
      this._canUpdate = wayfinderConfig;
      this._canDelete = wayfinderConfig;
      if (wayfinderConfig) {
        this.initView();
      }
    });
  }

  private initView(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadConfigs();

    const debounce = debounceTime(200);
    this.addSubscription(this.mapFilter.valueChanges
      .pipe(debounce)
      .subscribe((mapId: string) => {
        this.onFilter({ mapId });
      }));
  }

  private moveToFirstPage(): void {
    this.paginator.firstPage();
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
    this.pageIndex == 0 ? this.updateTable() : this.moveToFirstPage();
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.configs$
      .subscribe((res: boolean) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.updateTable();
      }));
  }

  private updateTable(reset?: boolean): void {
    if (reset || !this.hasFilter) {
      this.onUpdateTable(this.data);
      return;
    }
    const filters = Object.entries(this.filters);
    const data = this.data.filter((x: WayfinderConfigVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: WayfinderConfigVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.mapFilter.reset('', opts);
    this.filters = {};
    this.pageIndex == 0 ? this.updateTable() : this.moveToFirstPage();
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.updateTable();
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  viewConfig(config: WayfinderConfigVM, event?: any): void {
    this.stopEvent(event);
    const data = { config, bll: this.bll, canUpdate: this._canUpdate };
    this.dialog.open(ViewWayfinderConfigComponent, {
      data,
      width: '65%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  createConfig(): void {
    const config = {};
    const data = { config, bll: this.bll, flow: 'create' };
    this.openDialog(data);
  }

  cloneConfig(): void {
    const config = {};
    const data = { config, flow: 'create' };
    this.openDialog(data, true);
  }

  editConfig(a: WayfinderConfigVM, event?: any): void {
    this.stopEvent(event);
    const config = copy(a);
    const data = { config, bll: this.bll, flow: 'edit', canUpdate: this._canUpdate };
    this.openDialog(data);
  }

  private openDialog(data: any, copy?: boolean): void {
    let dialog: MatDialogRef<any>;
    if (copy) {
      dialog = this.dialog.open(CopyWayfinderConfigComponent, {
        data,
        width: '55%',
        minWidth: '300px',
        maxWidth: '98%',
        maxHeight: '98%',
        disableClose: true,
        panelClass: 'resize-dialog'
      });
    } else {
      const isEditFlow = data.flow == 'edit';
      dialog = this.dialog.open(WayfinderConfigDialogComponent, {
        data,
        width: '65%',
        height: isEditFlow ? '98%' : undefined,
        minWidth: '300px',
        maxWidth: '98%',
        maxHeight: '98%',
        disableClose: true,
        panelClass: 'resize-dialog'
      });
    }
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: WayfinderConfigVM) => {
        if (!result) {
          return;
        }
        this.bll.loadConfigs();
      });
  }

  deleteConfig(config: WayfinderConfigVM, event?: any): void {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Wayfinder Configuration',
      question: `Are you sure you want to delete this <strong>configuration for Map ${config.mapId}<strong>?`,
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
        this.bll.deleteConfig(config.mapId, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.bll.loadConfigs();
        });
      });
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column && column != 'mapId' && direction) {
        const x: string = a[column] || '';
        const y: string = b[column] || '';
        return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
      } else {
        const x = a.mapId;
        const y = b.mapId;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}
