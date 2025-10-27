import { animate, state, style, transition, trigger } from '@angular/animations';
import { SelectionModel } from '@angular/cdk/collections';
import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { isNullOrWhitespace } from '../../../../../utils/utils';
import { BookingRestrictionDetailBll } from '../booking-restriction-detail.bll';
import { User } from '../booking-restrictions.model';

@Component({
  standalone: false,
  selector: 'search-users',
  templateUrl: './search-users.component.html',
  styleUrls: ['./search-users.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('300ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ])
  ]
})
export class SearchUsersComponent extends Base implements OnInit {

  @Input() bll: BookingRestrictionDetailBll;

  isLoading: boolean;

  userFilter = new FormControl();

  deptFilter = new FormControl();

  dataSource: MatTableDataSource<User>;

  selection: SelectionModel<string> = new SelectionModel<string>(true, []);

  expandedRow: User | null;

  readonly extraHeaderColumns: string[] = [
    'header-select',
    'header-index',
    'header-email',
    'header-dept',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'select',
    'index',
    'email',
    'dept',
    'expand'
  ];

  get tableData(): User[] {
    return this.dataSource?.data;
  }

  get hasTableData(): boolean {
    return !!this.tableData?.length;
  }

  get totalCount(): number | undefined {
    return this.tableData?.length;
  }

  get selectedUsers(): string[] {
    return this.selection.selected;
  }

  get hasSelection(): boolean {
    return !!this.selectedUsers.length;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get filter(): string {
    return this.deptFilter.value || this.userFilter.value || '';
  }

  get hasFilter(): boolean {
    return !isNullOrWhitespace(this.filter);
  }

  constructor() {
    super();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isSearching$.subscribe(x => this.isLoading = x));
    this.bll.searchedUsers$.subscribe((users: User[]) => {
      this.onUpdateTable(users);
    });
    this.addSubscription(this.userFilter.valueChanges
      .pipe(debounceTime(800))
      .subscribe((txt: string) => {
        this.onUserFilter(txt);
      }));
    this.addSubscription(this.deptFilter.valueChanges
      .pipe(debounceTime(800))
      .subscribe((txt: string) => {
        this.onDeptFilter(txt);
      }));
  }

  private onUserFilter(txt: string): void {
    delete this.dataSource;
    this.deptFilter.reset('', { emitEvent: false });
    txt = (txt || '').trim();
    if (!txt) {
      delete this.bll.searchedUsers;
      return;
    }
    if (txt.length < 3) {
      this.bll.toast.showSnackbar({
        message: 'Type at least 3 characters',
        panelClass: 'warn'
      });
      return;
    }
    this.bll.searchUsers(txt, 'user');
  }

  private onDeptFilter(txt: string): void {
    delete this.dataSource;
    this.userFilter.reset('', { emitEvent: false });
    txt = (txt || '').trim();
    if (!txt) {
      delete this.bll.searchedUsers;
      return;
    }
    if (txt.length < 2) {
      this.bll.toast.showSnackbar({
        message: 'Type at least 2 characters',
        panelClass: 'warn'
      });
      return;
    }
    this.bll.searchUsers(txt, 'department');
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.userFilter.reset('', opts);
    this.deptFilter.reset('', opts);
    delete this.dataSource;
  }

  private onUpdateTable(data: User[]): void {
    this.dataSource = new MatTableDataSource(data);
  }

  getFullName(user: User): string {
    const firstName = user.firstName;
    const lastName = user.lastName;
    if (!firstName && !lastName) {
      return '(not set)';
    }
    return `${user.firstName} ${user.lastName}`;
  }

  expand(row: User, event?: any): void {
    this.stopEvent(event);
    this.expandedRow = this.expandedRow === row ? null : row;
  }

  rowIndex(i: number): number {
    return (i + 1);
  }

  toggle(row: User): void {
    const selection = this.selection;
    if (!selection) {
      return;
    }
    selection.toggle(row.UserId);
  }

  isSelected(row: User): boolean {
    const selection = this.selection;
    return selection && selection.isSelected(row.UserId);
  }

  /** Whether the number of selected elements matches the total number of rows. */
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
      return;
    }
    if (!this.hasTableData) {
      return;
    }
    const rows = this.tableData.map(x => x.UserId);
    selection.select(...rows);
  }

  addUsers(): void {
    const users = [...this.selectedUsers];
    this.bll.addUsers(users, () => {
      delete this.expandedRow;
      this.selection.clear();
    });
  }

}
