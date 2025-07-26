import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { isNullOrEmpty, isUndefined } from '../../../../utils/utils';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { SystemParamDialogComponent } from './system-param-dialog/system-param-dialog.component';
import { SystemParamsBll } from './system-params.bll';
import { FilterParams, SystemParamVM } from './system-params.model';
import { ViewSystemParamComponent } from './view-system-param/view-system-param.component';

@Component({
  standalone: false,
  selector: 'app-system-params',
  templateUrl: './system-params.page.html',
  styleUrls: ['./system-params.page.scss'],
  providers: [SystemParamsBll]
})
export class SystemParamsPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private filters: FilterParams = {};

  private _canView: boolean = false;

  private _canCreate: boolean = false;

  private _canUpdate: boolean = false;

  isLoading: boolean = true;

  busy: boolean;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  groupFilter = new FormControl();

  nameFilter = new FormControl();

  valueFilter = new FormControl();

  descFilter = new FormControl();

  dataSource: MatTableDataSource<SystemParamVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-group',
    'header-name',
    'header-value',
    'header-desc',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'group',
    'name',
    'value',
    'description',
    'star'
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get data(): SystemParamVM[] {
    return this.bll.params;
  }

  get tableData(): SystemParamVM[] {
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
    return false && !this.isLoading && this._canCreate;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this._canUpdate;
  }

  constructor(
    public bll: SystemParamsBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadSystemParams();

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access.SYSTEM as string[];
      if (config?.includes('systemParamView')) {
        this._canView = true;
      }
      if (config?.includes('systemParamCreate')) {
        this._canCreate = true;
      }
      if (config?.includes('systemParamUpdate')) {
        this._canUpdate = true;
      }
    });

    const debounce = debounceTime(200);
    this.addSubscription(this.groupFilter.valueChanges
      .pipe(debounce)
      .subscribe((group: string) => {
        this.onFilter({ group });
      }));

    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((name: string) => {
        this.onFilter({ name });
      }));

    this.addSubscription(this.valueFilter.valueChanges
      .pipe(debounce)
      .subscribe((value: string) => {
        this.onFilter({ value });
      }));

    this.addSubscription(this.descFilter.valueChanges
      .pipe(debounce)
      .subscribe((description: string) => {
        this.onFilter({ description });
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
    this.addSubscription(this.bll.params$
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
    const data = this.data.filter((x: SystemParamVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: SystemParamVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.nameFilter.reset('', opts);
    this.valueFilter.reset('', opts);
    this.descFilter.reset('', opts);
    this.groupFilter.reset('', opts);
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

  viewParam(param: SystemParamVM, event?: any): void {
    this.stopEvent(event);
    const data = { param, bll: this.bll, canUpdate: this.canUpdate };
    this.dialog.open(ViewSystemParamComponent, {
      data,
      width: '55%',
      height: '55%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  createParam(): void {
    const param = {};
    const data = { param, bll: this.bll, flow: 'create' };
    this.openDialog(data);
  }

  editParam(a: SystemParamVM, event?: any): void {
    this.stopEvent(event);
    if (!a.isUserEditable) {
      return;
    }
    const obj = copy(a);
    const data = { param: obj, bll: this.bll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(SystemParamDialogComponent, {
      data,
      width: '55%',
      height: '65%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: SystemParamVM) => {
        if (!result) {
          return;
        }
        this.bll.loadSystemParams();
      });
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column && direction) {
        const x: string = a[column] || '';
        const y: string = b[column] || '';
        return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
      } else {
        const x = a.id;
        const y = b.id;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}
