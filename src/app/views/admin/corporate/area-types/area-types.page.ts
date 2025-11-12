import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { ExportColumn, exportAs } from '../../../../utils/export';
import { isNullOrEmpty, isUndefined } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { AreaTypeDialogComponent } from './area-type-dialog/area-type-dialog.component';
import { AreaTypesBll } from './area-types.bll';
import { AreaTypeVM, FilterParams } from './area-types.model';

@Component({
  standalone: false,
  selector: 'app-area-types',
  templateUrl: './area-types.page.html',
  styleUrls: ['./area-types.page.scss'],
  providers: [AreaTypesBll]
})
export class AreaTypesPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private filters: FilterParams = {};

  isLoading: boolean = true;

  busy: boolean;

  headers: string[];

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  readonly capacityOptions: any[] = [
    { label: 'All', value: '' },
    { label: 'Yes', value: '1' },
    { label: 'No', value: '0' }
  ];

  categoryFilter = new FormControl();

  nameFilter = new FormControl();

  descFilter = new FormControl();

  useInCapacityFilter = new FormControl('');

  dataSource: MatTableDataSource<AreaTypeVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-category',
    'header-name',
    'header-description',
    'header-useInCapacity',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'category',
    'name',
    'description',
    'useInCapacity',
    'star'
  ];

  readonly exportColumns: ExportColumn[] = [
    { name: 'Area Type ID', key: 'id' },
    { name: 'Area Type Name', key: 'name' },
    { name: 'Area Category', key: 'category' },
    { name: 'Use In Capacity', key: 'useInCapacity' },
    { name: 'Use In Capacity (%)', key: 'useInCapacityPct' },
    { name: 'Yellow Timeout (minutes)', key: 'timeout' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get data(): AreaTypeVM[] {
    return this.bll.areaTypes;
  }

  get tableData(): AreaTypeVM[] {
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
    return !this.isLoading;
  }

  get canCreate(): boolean {
    return !this.isLoading;
  }

  get canUpdate(): boolean {
    return !this.isLoading;
  }

  get canDelete(): boolean {
    return !this.isLoading;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && !!this.headers?.length && !!this.dataSource;
  }

  constructor(
    public bll: AreaTypesBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.headers = this.exportColumns.map(x => x.key);
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadAreaTypes();
    this.bll.loadAreaCategories();

    const debounce = debounceTime(200);
    this.addSubscription(this.categoryFilter.valueChanges
      .pipe(debounce)
      .subscribe((category: string) => {
        this.onFilter({ category });
      }));

    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((name: string) => {
        this.onFilter({ name });
      }));

    this.addSubscription(this.descFilter.valueChanges
      .pipe(debounce)
      .subscribe((description: string) => {
        this.onFilter({ description });
      }));

    this.addSubscription(this.useInCapacityFilter.valueChanges
      .subscribe((useInCapacity: string) => {
        this.onFilter({ useInCapacity });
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
    this.updateTable();
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.areaTypes$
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
    const data = this.data.filter((x: AreaTypeVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: AreaTypeVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.categoryFilter.reset('', opts);
    this.nameFilter.reset('', opts);
    this.descFilter.reset('', opts);
    this.useInCapacityFilter.reset(undefined, opts);
    this.filters = {};
    this.updateTable(true);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.updateTable();
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  onExport(format: string): void {
    const columns = this.exportColumns.filter(x => this.headers.includes(x.key));
    exportAs(format, this.tableData, columns, 'Area-Types');
  }

  openAreaType(type: AreaTypeVM): void {
    const data = { type, bll: this.bll, flow: 'view' };
    this.openDialog(data);
  }

  createAreaType(): void {
    const type = { useInCapacity: '1', timeout: '0' };
    const data = { type, bll: this.bll, flow: 'create' };
    this.openDialog(data);
  }

  editAreaType(a: AreaTypeVM): void {
    const obj = copy(a);
    const data = { type: obj, bll: this.bll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(AreaTypeDialogComponent, {
      data,
      width: '600px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: AreaTypeVM) => {
        if (!result) {
          return;
        }
        this.bll.loadAreaTypes();
      });
  }

  presentPopover(a: AreaTypeVM): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Area Type',
      question: `Are you sure you want to delete area type <strong>${a.name}<strong>?`,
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
        this.bll.deleteAreaType(a);
      });
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column == 'category' && direction) {
        const x = a.category;
        const y = b.category;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (column == 'name' && direction) {
        const x = a.name;
        const y = b.name;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (column == 'description' && direction) {
        const x = a.description;
        const y = b.description;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (column == 'useInCapacity' && direction) {
        const x = a.useInCapacity || 0;
        const y = b.useInCapacity || 0;
        return direction == 'desc' ? y - x : x - y;
      } else {
        const x = a.id;
        const y = b.id;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}
