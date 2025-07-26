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
import { NotificationDialogComponent } from './notification-dialog/notification-dialog.component';
import { NotificationsBll } from './notifications.bll';
import { FilterParams, NotificationVM } from './notifications.model';
import { ViewNotificationComponent } from './view-notification/view-notification.component';

@Component({
  standalone: false,
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
  providers: [NotificationsBll]
})
export class NotificaitonsPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private filters: FilterParams = {};

  private _canView: boolean = false;

  private _canCreate: boolean = false;

  private _canUpdate: boolean = false;

  isLoading: boolean = true;

  busy: boolean;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  nameFilter = new FormControl();

  descFilter = new FormControl();

  intervalFilter = new FormControl();

  dataSource: MatTableDataSource<NotificationVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-name',
    'header-description',
    'header-interval',
    'header-users',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'name',
    'description',
    'interval',
    'users',
    'star'
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get data(): NotificationVM[] {
    return this.bll.notifications;
  }

  get tableData(): NotificationVM[] {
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
    public bll: NotificationsBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadNotifications();

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access.SYSTEM as string[];
      if (config?.includes('notificationView')) {
        this._canView = true;
      }
      if (config?.includes('notificationCreate')) {
        this._canCreate = true;
      }
      if (config?.includes('notificationUpdate')) {
        this._canUpdate = true;
      }
    });

    const debounce = debounceTime(200);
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

    this.addSubscription(this.intervalFilter.valueChanges
      .pipe(debounce)
      .subscribe((interval: string) => {
        this.onFilter({ interval });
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
    this.addSubscription(this.bll.notifications$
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
    const data = this.data.filter((x: NotificationVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: NotificationVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.nameFilter.reset('', opts);
    this.descFilter.reset('', opts);
    this.intervalFilter.reset('', opts);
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

  viewNotification(notification: NotificationVM, event?: any): void {
    this.stopEvent(event);
    const data = { notification, bll: this.bll, canUpdate: this.canUpdate };
    this.dialog.open(ViewNotificationComponent, {
      data,
      width: '60%',
      height: '60%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  createNotification(): void {
    const notification = {};
    const data = { notification, bll: this.bll, flow: 'create' };
    this.openDialog(data);
  }

  editNotification(a: NotificationVM, event?: any): void {
    this.stopEvent(event);
    const obj = copy(a);
    const data = { notification: obj, bll: this.bll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(NotificationDialogComponent, {
      data,
      width: '50%',
      height: '50%',
      minWidth: '500px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: NotificationVM) => {
        if (!result) {
          return;
        }
        this.bll.loadNotifications();
      });
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column && direction) {
        if (column == 'interval') {
          const x = a.interval;
          const y = b.interval;
          return direction == 'desc' ? y - x : x - y;
        } else {
          const x: string = a[column] || '';
          const y: string = b[column] || '';
          return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
        }
      } else {
        const x = a.id;
        const y = b.id;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}
