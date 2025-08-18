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
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { UserRoleDialogComponent } from './user-role-dialog/user-role-dialog.component';
import { UserRolesBll } from './user-roles.bll';
import { FilterParams, UserRoleVM } from './user-roles.model';
import { ViewUserRoleComponent } from './view-user-role/view-user-role.component';

@Component({
  standalone: false,
  selector: 'app-user-roles',
  templateUrl: './user-roles.page.html',
  styleUrls: ['./user-roles.page.scss'],
  providers: [UserRolesBll]
})
export class UserRolesPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private filters: FilterParams = {};

  private _canView: boolean = false;

  private _canCreate: boolean = false;

  private _canUpdate: boolean = false;

  private _canDelete: boolean = false;

  isLoading: boolean = true;

  busy: boolean;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  nameFilter = new FormControl();

  descFilter = new FormControl();

  hierarchyFilter = new FormControl('');

  dataSource: MatTableDataSource<UserRoleVM>;

  readonly hierarchyOptions: any[] = [
    { label: 'All', value: '' },
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 },
    { label: '5', value: 5 }
  ];

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-name',
    'header-desc',
    'header-hierarchy',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'name',
    'description',
    'hierarchy',
    'star'
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get data(): UserRoleVM[] {
    return this.bll.roles;
  }

  get tableData(): UserRoleVM[] {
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

  constructor(
    public bll: UserRolesBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  async ngOnInit(): Promise<void> {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    await this.bll.storage.getUser().then(async (res) => {
      if (res) {
        this.bll.userRoleName = res.role;
      }
    });

    this.bll.loadUserRoles();
    this.bll.loadLocations();

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access.SYSTEM as string[];
      if (config?.includes('userTypeView')) {
        this._canView = true;
      }
      if (config?.includes('userTypeCreate')) {
        this._canCreate = true;
      }
      if (config?.includes('userTypeUpdate')) {
        this._canUpdate = true;
      }
      if (config?.includes('userTypeDelete')) {
        this._canDelete = true;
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


    this.addSubscription(this.hierarchyFilter.valueChanges
      .pipe(debounce)
      .subscribe((hierarchy: number) => {
        this.onFilter({ hierarchy });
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
    this.addSubscription(this.bll.roles$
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
    const data = this.data.filter((x: UserRoleVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: UserRoleVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.nameFilter.reset('', opts);
    this.descFilter.reset('', opts);
    this.hierarchyFilter.reset('', opts);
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

  viewRole(role: UserRoleVM, event?: any): void {
    this.stopEvent(event);
    const data = { role, bll: this.bll, canUpdate: this.canUpdate };
    this.dialog.open(ViewUserRoleComponent, {
      data,
      width: '70%',
      height: '96%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  createRole(): void {
    const role = {};
    const data = { role, bll: this.bll, flow: 'create' };
    this.openDialog(data);
  }

  editRole(a: UserRoleVM, event?: any): void {
    this.stopEvent(event);
    const role = copy(a);
    const data = { role, bll: this.bll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const isCreationFlow = data.flow == 'create';
    const dialog = this.dialog.open(UserRoleDialogComponent, {
      data,
      width: isCreationFlow ? '55%' : '94%',
      height: isCreationFlow ? undefined : '96%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: UserRoleVM) => {
        if (!result) {
          return;
        }
        this.bll.loadUserRoles();
      });
  }

  deleteRole(a: UserRoleVM, event?: any): void {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete User Role',
      question: 'Are you sure you want to delete this User Role?',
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
        this.bll.deleteUserRole(a, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.bll.loadUserRoles();
        });
      });
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column && direction) {
        if (column == 'hierarchy') {
          const x = a[column] || 0;
          const y = b[column] || 0;
          return direction == 'desc' ? y - x : x - y;
        }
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
