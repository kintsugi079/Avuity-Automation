import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { SortColumn } from '../../../../utils/export';
import { isNullOrEmpty, isUndefined } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { UserDialogComponent } from './user-dialog/user-dialog.component';
import { UsersBll } from './users.bll';
import { EmergencyPersonnel, FilterParams, QueryParams, UserVM } from './users.model';
import { ViewUserComponent } from './view-user/view-user.component';

@Component({
  standalone: false,
  selector: 'app-users',
  templateUrl: './users.page.html',
  styleUrls: ['./users.page.scss'],
  providers: [UsersBll]
})
export class UsersPage extends BasePage implements OnInit {

  private filters: FilterParams = {};

  private sortColumn: string = 'username';

  private sortDirection: string = 'asc';

  private _canView: boolean = false;

  private _canUpdate: boolean = false;

  private _canDelete: boolean = false;

  private _canManage: boolean = false;

  isLoading: boolean = true;

  busy: boolean;

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  usernameFilter = new FormControl();

  firstNameFilter = new FormControl();

  lastNameFilter = new FormControl();

  emailFilter = new FormControl();

  roleFilter = new FormControl('');

  emergencyPersonnelFilter = new FormControl('');

  statusFilter = new FormControl('');

  dataSource: MatTableDataSource<UserVM> = new MatTableDataSource([]);

  emergencyPersonnels: EmergencyPersonnel[]; // Custom list for filter field

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-username',
    'header-firstName',
    'header-lastName',
    'header-email',
    'header-role',
    'header-status',
    'header-lastLogin',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'username',
    'firstName',
    'lastName',
    'email',
    'role',
    'status',
    'lastLogin',
    'star'
  ];

  private readonly sortColumns: SortColumn[] = [
    { name: 'username', key: 'username' },
    { name: 'firstName', key: 'firstName' },
    { name: 'lastName', key: 'lastName' },
    { name: 'email', key: 'email' },
    { name: 'UserTypeId', key: 'role' },
    { name: 'emergencyPersonnel', key: 'emergencyPersonnel' },
    { name: 'status', key: 'status' },
    { name: 'last_login', key: 'lastLogin' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): UserVM[] {
    return this.dataSource?.data;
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

  get canUpdate(): boolean {
    return !this.isLoading && this._canUpdate;
  }

  get canDelete(): boolean {
    return !this.isLoading && this._canDelete;
  }

  constructor(
    public bll: UsersBll,
    private dialog: MatDialog
  ) {
    super(bll);
    this.emergencyPersonnels = this.bll.emergencyPersonnels.map((x: any, i: number) => {
      return {
        type: i == 0 ? 'All' : x.type,
        value: i == 0 ? '' : x.value
      }
    });
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.addSubscription(this.bll.system.params$.subscribe((loaded: boolean) => {
      if (!loaded) {
        return;
      }
      if (this.bll.showEmergencyPersonnel) {
        this.extraHeaderColumns.splice(6, 0, 'header-emergencyPersonnel');
        this.displayedColumns.splice(6, 0, 'emergencyPersonnel');
      }
    }));

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access.SYSTEM as string[];
      if (config?.includes('userView')) {
        this._canView = true;
      }
      if (config?.includes('userUpdate')) {
        this._canUpdate = true;
      }
      if (config?.includes('userDelete')) {
        this._canDelete = true;
      }
      if (config?.includes('userManage')) {
        this._canManage = true;
      }
    });

    this.subscribeData();
    this.loadUsers();
    this.bll.loadUserRoles();
    this.bll.loadBookingRestrictions();

    this.addSubscription(this.bll.loadUsers$.subscribe(x => {
      this.loadUsers();
    }));

    const debounce = debounceTime(200);
    this.addSubscription(this.usernameFilter.valueChanges
      .pipe(debounce)
      .subscribe((username: string) => {
        this.onFilter({ username });
      }));

    this.addSubscription(this.firstNameFilter.valueChanges
      .pipe(debounce)
      .subscribe((firstName: string) => {
        this.onFilter({ firstName });
      }));

    this.addSubscription(this.lastNameFilter.valueChanges
      .pipe(debounce)
      .subscribe((lastName: string) => {
        this.onFilter({ lastName });
      }));

    this.addSubscription(this.emailFilter.valueChanges
      .pipe(debounce)
      .subscribe((email: string) => {
        this.onFilter({ email });
      }));

    this.addSubscription(this.roleFilter.valueChanges
      .pipe(debounce)
      .subscribe((userRole: string) => {
        this.onFilter({ userRole });
      }));

    this.addSubscription(this.emergencyPersonnelFilter.valueChanges
      .pipe(debounce)
      .subscribe((emergencyPersonnel: string) => {
        this.onFilter({ emergencyPersonnel });
      }));

    this.addSubscription(this.statusFilter.valueChanges
      .pipe(debounce)
      .subscribe((status: string) => {
        this.onFilter({ status });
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
    this.loadUsers(true);
  }

  private loadUsers(reset?: boolean, isExport?: boolean): void {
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
    this.bll.loadUsers(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.users$
      .subscribe((res: any) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.totalCount = res.totalCount;
        this.dataSource = new MatTableDataSource(res.data);
      }));
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.usernameFilter.reset('', opts);
    this.firstNameFilter.reset('', opts);
    this.lastNameFilter.reset('', opts);
    this.emailFilter.reset('', opts);
    this.roleFilter.reset('', opts);
    this.emergencyPersonnelFilter.reset('', opts);
    this.statusFilter.reset('', opts);
    this.filters = {};
    this.loadUsers(true);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadUsers();
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  getStatus(user: UserVM): string {
    const status = user.status;
    const found = this.bll.statusOptions.find(x => x.value == status);
    return found ? found.label : status;
  }

  getEmergencyPersonnel(value: any): string {
    return this.bll.emergencyPersonnels.find(x => x.value == value)?.type;
  }

  getLastLogin(user: UserVM): string {
    const time = user.lastLogin;
    return time ? this._moment.utc(time).local().format('MMM DD, YYYY hh:mm A') : '';
  }

  viewUser(user: UserVM, event?: any): void {
    this.stopEvent(event);
    const data = {
      user,
      bll: this.bll,
      canUpdate: this.canUpdate,
      canManage: this._canManage
    };
    this.dialog.open(ViewUserComponent, {
      data,
      width: '65%',
      height: '95%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  createUser(): void {
    const user = {};
    const data = {
      user,
      bll: this.bll,
      flow: 'create',
      canUpdate: this.canUpdate,
      canManage: this._canManage
    };
    this.openDialog(data);
  }

  editUser(a: UserVM, event?: any): void {
    this.stopEvent(event);
    const user = copy(a);
    const data = {
      user,
      bll: this.bll,
      flow: 'edit',
      canUpdate: this.canUpdate,
      canManage: this._canManage
    };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(UserDialogComponent, {
      data,
      width: '75%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: UserVM) => {
        if (!result) {
          return;
        }
        this.loadUsers();
      });
  }

  deleteUser(user: UserVM, event?: any): void {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete User',
      question: `Are you sure you want to delete user <strong>${user.username}<strong>?`,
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
        this.bll.deleteUser(user, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.loadUsers();
        });
      });
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name;
    this.loadUsers(true);
  }

}
