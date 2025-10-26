import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { debounceTime } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../../pipes/highlight/highlight.pipe.module';
import { isNullOrEmpty } from '../../../../../utils/utils';
import { PagerComponent } from '../../../../../views/shared/pager/pager.component';
import { ModalPanelModule } from '../../../../modals/modal-panel/modal-panel.module';
import { QueryParams } from '../users.model';
import { UserLog, UserLogsBll } from './user-logs.bll';

@Component({
  standalone: true,
  selector: 'app-user-logs',
  templateUrl: './user-logs.page.html',
  styleUrls: ['./user-logs.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    ModalPanelModule,
    PagerComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule
  ],
  providers: [UserLogsBll]
})
export class UserLogsPage extends BasePage implements OnInit {

  @ViewChild('paginator') paginator: MatPaginator;

  @ViewChild(MatSort) sort: MatSort;

  isLoading: boolean;

  dataSource: MatTableDataSource<UserLog>;

  detailTableData: any[] = [];

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  private sortColumn: string = 'dateTime';

  private sortDirection: string = 'desc';

  private filters: UserLog = {};

  dateTimeFilter = new FormControl();

  usernameFilter = new FormControl();

  actionFilter = new FormControl();

  dataFilter = new FormControl();

  openModal = false;

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): UserLog[] {
    return this.dataSource?.data;
  }

  constructor(public bll: UserLogsBll) {
    super(bll)
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => {
      this.isLoading = res;
    }));
    this.addSubscription(this.bll.logs$.subscribe(res => {
      this.totalCount = res.totalCount;
      let localTimezone = this.zoneName;
      this.dataSource = new MatTableDataSource(res.items.map(item => ({ ...item, dateTime: this._moment.utc(item.dateTime, 'YYYY-MM-DD HH:mm:ss').clone().tz(localTimezone).format('MM-DD-YYYY hh:mm A'), data: typeof item.data === 'object' ? JSON.stringify(item.data) : item.data })));
      this.dataSource.paginator = this.paginator;
      this.dataSource.sortingDataAccessor = (item, property) => {
        switch (property) {
          case 'dateTime': return this.moment(item.dateTime, 'MM-DD-YYYY hh:mm A').toDate();
          default: return item[property];
        }
      };
      this.isLoading = false;
    }));

    const debounce = debounceTime(200);
    this.addSubscription(this.dateTimeFilter.valueChanges
      .pipe(debounce)
      .subscribe((dateTime: string) => {
        try {
          const conv = this.moment(dateTime).utc().format('YYYY-MM-DD');
          if (conv != 'Invalid date') {
            dateTime = conv;
          }
        } catch {
          dateTime
        } finally {
          this.onFilter({ dateTime });
        }
        this.onFilter({ dateTime });
      }));

    this.addSubscription(this.usernameFilter.valueChanges
      .pipe(debounce)
      .subscribe((username: string) => {
        this.onFilter({ username });
      }));

    this.addSubscription(this.actionFilter.valueChanges
      .pipe(debounce)
      .subscribe((action: string) => {
        this.onFilter({ action });
      }));

    this.addSubscription(this.dataFilter.valueChanges
      .pipe(debounce)
      .subscribe((data: string) => {
        this.onFilter({ data });
      }));

    this.loadUserLogs();
  }

  private onFilter(param: UserLog): void {
    const entries = Object.entries(param);
    for (const [key, value] of entries) {
      const val = (value || '').trim();
      if (isNullOrEmpty(val)) {
        delete this.filters[key];
      } else {
        this.filters[key] = val;
      }
    }
    this.loadUserLogs(true);
  }

  applyFilter(event: any) {
    let filterValue: string = event.target.value;
    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
    this.dataSource.filter = filterValue;
  }

  private loadUserLogs(reset?: boolean, isExport?: boolean): void {
    const params = new QueryParams(isExport);
    params.filters = { ...this.filters };
    if (!isExport) {
      if (reset) this.pageIndex = 0;
      params.page = this.pageIndex + 1; // page is 1-based
      params.limit = this.pageSize;
    }
    if (this.sortColumn && this.sortDirection) {
      params.sort = this.sortColumn;
      params.order = this.sortDirection;
    }
    this.bll.loadUserLogs(params);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadUserLogs();
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = sort.active;
    this.loadUserLogs(true);
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.usernameFilter.reset('', opts);
    this.dataFilter.reset('', opts);
    this.dateTimeFilter.reset('', opts);
    this.actionFilter.reset('', opts);
    this.filters = {};
    this.loadUserLogs(true);
  }

  async openLogDetails(log: any) {
    // Call the API to get detailed log information
    let getLogDetails = await this.bll.getLogDetails(log.id) as any[] || [];
    this.detailTableData = [];
    getLogDetails.forEach((detail) => {
      if (detail.new) {
        let fields = Object.keys(detail.new);
        fields.forEach((field) => {
          this.detailTableData.push({ field: field, newValue: detail.new[field], oldValue: detail.old ? detail.old[field] : '' });
        });
      }

      if (detail.old) {
        let fields = Object.keys(detail.old);
        fields.forEach((field) => {
          if (!this.detailTableData.find(x => x.field == field)) {
            this.detailTableData.push({ field: field, newValue: detail.new ? detail.new[field] : '', oldValue: detail.old[field] });
          }
        });
      }
    });

    this.openModal = true;
  }

  viewLog(log: UserLog, event?: any): void {
    this.stopEvent(event);
    this.openLogDetails(log);
  }

  onModalDismissed(_event: any): void {
    this.openModal = false;
  }

}
