import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { SelectionModel } from '@angular/cdk/collections';
import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { isNullOrEmpty } from '../../../../../utils/utils';
import { BookingRestrictionDetailBll } from '../booking-restriction-detail.bll';
import { User, UserFilterParams } from '../booking-restrictions.model';

@Component({
  standalone: false,
  selector: 'current-users',
  templateUrl: './current-users.component.html',
  styleUrls: ['./current-users.component.scss']
})
export class CurrentUsersComponent extends Base implements OnInit {

  @Input() bll: BookingRestrictionDetailBll;

  @Input('readonly') set _readonly(value: any) {
    this.readonly = coerceBooleanProperty(value);
  }

  readonly: boolean;

  isLoading: boolean = true;

  userFilter = new FormControl();

  dataSource: MatTableDataSource<User>;

  selection: SelectionModel<string> = new SelectionModel<string>(true, []);

  extraHeaderColumns: string[];

  displayedColumns: string[];

  private filters: UserFilterParams = {};

  get tableData(): User[] {
    return this.dataSource?.data;
  }

  get hasTableData(): boolean {
    return !!this.tableData?.length;
  }

  get totalCount(): number | undefined {
    return this.users?.length;
  }

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get users(): User[] {
    return this.bll.users;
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

  constructor() {
    super();
  }

  ngOnInit(): void {
    this.extraHeaderColumns = this.readonly ? [
      'header-index',
      'header-email',
      //'header-dept',
      'header-star'
    ] : [
      'header-select',
      'header-index',
      'header-email',
      //'header-dept',
      'header-star'
    ];

    this.displayedColumns = this.readonly ? [
      'index',
      'email',
      //'dept',
      'star'
    ] : [
      'select',
      'index',
      'email',
      //'dept',
      'star'
    ];

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.bookingRestriction$.subscribe(() => {
      this.updateTable();
    }));
    this.addSubscription(this.userFilter.valueChanges
      .pipe(debounceTime(200))
      .subscribe((email: string) => {
        this.onFilter({ email });
      }));
  }

  private onFilter(param: UserFilterParams): void {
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

  private updateTable(reset?: boolean): void {
    if (reset || !this.hasFilter) {
      this.onUpdateTable(this.users);
      return;
    }
    const filters = Object.entries(this.filters);
    const data = this.users.filter((x: User) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: User[]): void {
    this.dataSource = new MatTableDataSource(data);
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.userFilter.reset('', opts);
    this.filters = {};
    this.updateTable(true);
  }

  onSortChange(sort: Sort): void {
    if (!this.hasTableData) {
      return;
    }
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column && direction) {
        const x = a[column] || '';
        const y = b[column] || '';
        return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
      } else {
        const x = a.UserId;
        const y = b.UserId;
        return direction == 'desc' ? y - x : x - y;
      }
    });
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

  removeUsers(): void {
    this.bll.removeUsers(this.selectedUsers, () => {
      this.selection.clear();
      this.userFilter.setValue('');
    });
  }

}
