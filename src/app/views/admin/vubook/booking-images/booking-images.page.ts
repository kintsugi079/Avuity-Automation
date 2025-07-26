import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { isNullOrEmpty, isUndefined } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { BookingImageDialogComponent } from './booking-image-dialog/booking-image-dialog.component';
import { BookingImagesBll } from './booking-images.bll';
import { BookingImageVM, FilterParams } from './booking-images.model';
import { ViewBookingImageComponent } from './view-booking-image/view-booking-image.component';

@Component({
  standalone: false,
  selector: 'app-booking-images',
  templateUrl: './booking-images.page.html',
  styleUrls: ['./booking-images.page.scss'],
  providers: [BookingImagesBll]
})
export class BookingImagesPage extends BasePage implements OnInit {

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

  locationFilter = new FormControl();

  buildingFilter = new FormControl();

  floorFilter = new FormControl();

  areaFilter = new FormControl();

  dataSource: MatTableDataSource<BookingImageVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-location',
    'header-building',
    'header-floor',
    'header-area',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'location',
    'building',
    'floor',
    'area',
    'star'
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get data(): BookingImageVM[] {
    return this.bll.configs;
  }

  get tableData(): BookingImageVM[] {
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
    return 'Configure Images';
  }

  constructor(
    private dialog: MatDialog,
    public bll: BookingImagesBll
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.bll.storage.getAccessRole().then((access: any) => {
      const vubook = access.VUBOOK as string[];
      const configureImage = vubook?.includes('configureImage');
      this._canView = configureImage;
      this._canCreate = configureImage;
      this._canUpdate = configureImage;
      this._canDelete = configureImage;
      if (configureImage) {
        this.initView();
      }
    });
  }

  private initView(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadConfigs();
    this.bll.loadAssets();

    const debounce = debounceTime(200);
    this.addSubscription(this.locationFilter.valueChanges
      .pipe(debounce)
      .subscribe((location: string) => {
        this.onFilter({ location });
      }));

    this.addSubscription(this.buildingFilter.valueChanges
      .pipe(debounce)
      .subscribe((building: string) => {
        this.onFilter({ building });
      }));

    this.addSubscription(this.floorFilter.valueChanges
      .pipe(debounce)
      .subscribe((floor: string) => {
        this.onFilter({ floor });
      }));

    this.addSubscription(this.areaFilter.valueChanges
      .pipe(debounce)
      .subscribe((area: string) => {
        this.onFilter({ area });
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

  private updateTable(reset?: boolean): boolean {
    if (reset || !this.hasFilter) {
      this.onUpdateTable(this.data);
      return;
    }
    const filters = Object.entries(this.filters);
    const data = this.data.filter((x: BookingImageVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: BookingImageVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.locationFilter.reset('', opts);
    this.buildingFilter.reset('', opts);
    this.floorFilter.reset('', opts);
    this.areaFilter.reset('', opts);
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

  viewConfig(config: BookingImageVM, event?: any): void {
    this.stopEvent(event);
    const data = { config, bll: this.bll, canUpdate: this._canUpdate };
    this.dialog.open(ViewBookingImageComponent, {
      data: data,
      width: '65%',
      height: '98%',
      minWidth: '300px',
      maxWidth: '98%',
      maxHeight: '98%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  createConfig(): void {
    const config = {};
    const data = { config, bll: this.bll, flow: 'create' };
    this.openDialog(data);
  }

  editConfig(a: BookingImageVM, event?: any): void {
    this.stopEvent(event);
    const config = copy(a);
    const data = { config, bll: this.bll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(BookingImageDialogComponent, {
      data: data,
      width: '70%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: BookingImageVM) => {
        if (!result) {
          return;
        }
        this.bll.loadConfigs();
        this.viewConfig(result);
      });
  }

  deleteConfig(config: BookingImageVM, event?: any): void {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Alert',
      question: 'Are you sure you want to delete this <strong>Image Configuration<strong>?',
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
        this.bll.deleteConfig(config, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.bll.loadConfigs();
        });
      });
  }

  onSort(sort: Sort): void {
    const column = sort.active || 'location';
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      const x: string = a[column] || '';
      const y: string = b[column] || '';
      return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
    });
  }

}
