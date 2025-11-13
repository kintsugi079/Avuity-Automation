import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { IonicModule, NavController } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { ExportColumn, exportAs } from '../../../utils/export';
import { baseUrl } from '../../../utils/utils';
import { ChangeConfirmationComponent, DialogData, Result } from '../../../views/shared/dialogs/change-confirmation/change-confirmation.component';
import { ChangeConfirmationModule } from '../../../views/shared/dialogs/change-confirmation/change-confirmation.module';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { GatewayStatusBll } from './gateway-status.bll';
import { MaterialModule } from './material.module';

@Component({
  standalone: true,
  selector: 'app-gateway-status',
  templateUrl: './gateway-status.page.html',
  styleUrls: ['./gateway-status.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    PagerComponent,
    NoDataFoundComponent,
    ReactiveFormsModule,
    MultiSelectComponent,
    ChangeConfirmationModule
  ],
  providers: [GatewayStatusBll]
})
export class GatewayStatusPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  isLoading: boolean;

  dataSource: MatTableDataSource<any>;

  allGatewaysSelected: boolean = false;

  selectedGatewayList: string[] = [];

  searchGateway: any;

  gatewaysArray: any;

  filterData: any;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  private exportFormat: string;

  headers: string[];

  get canExport(): boolean {
    return this.displayedColumns?.length && !!this.dataSource;
  }

  readonly exportColumns: ExportColumn[] = [
    { name: 'Gateway ID', key: 'GatewayID' },
    { name: 'Network ID', key: 'NetworkID' },
    { name: 'Location / Building / Floor', key: 'Location/Building/Floor' },
    { name: 'Last Message', key: 'LastMessage' },
    { name: 'Last Log', key: 'LastLog' }
  ];

  displayedColumns: string[] = [
    'id',
    'select',
    'GatewayID',
    'NetworkID',
    'Location/Building/Floor',
    'LastMessage',
    'LastLog'
  ];

  searchHeaderColumns: string[] = [
    'header-id',
    'header-select',
    'search-GatewayID',
    'header-NetworkID',
    'header-Location/Building/Floor',
    'header-LastMessage',
    'header-LastLog',

  ];

  hasFilter: boolean = false;

  get totalCount(): number | undefined {
    return this.filterData?.length;
  }

  get baseUrl(): string {
    return baseUrl;
  }

  constructor(
    public bll: GatewayStatusBll,
    private nav: NavController,
    private dialog: MatDialog
  ) {
    super(bll)
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.headers = this.exportColumns.map(x => x.key);
    this.addSubscription(this.bll.gateways$.subscribe(res => {
      this.allGatewaysSelected = false;
      this.selectedGatewayList = [];
      this.gatewaysArray = res
      this.filter()
    }));

    this.getGateways();
  }

  updateGateway(): void {
    const data: DialogData = {
      title: 'Confirmation',
      question: 'Are you sure you want to set Gateway to Active?',
      keepEditingButtonText: 'Not Now',
      saveChangesButtonText: 'Yes, Continue'
    }
    const dialog = this.dialog.open(ChangeConfirmationComponent, { width: '520px', data });
    dialog
      .afterClosed()
      .pipe(take(1))
      .subscribe((result: Result) => {
        if (result == Result.Save) {
          this.bll.updateGateways(this.selectedGatewayList)
        }
      });
  }

  selectGateway(e: any) {
    if (e.checked) {
      const isAreaSelected = this.selectedGatewayList.find((gateway: any) => gateway.GatewayID == e.source.ariaLabel.GatewayID)
      if (!isAreaSelected) {
        this.selectedGatewayList.push(e.source.ariaLabel.GatewayID)
      }
    } else {
      const index = this.selectedGatewayList.indexOf(e.source.ariaLabel.GatewayID);
      if (index !== -1) {
        this.selectedGatewayList.splice(index, 1);
      }
    }
  }

  selectAllGateways(e: any) {
    this.allGatewaysSelected = e.checked
    if (this.allGatewaysSelected) {
      this.filterData.forEach(area => {
        this.selectedGatewayList.push(area.GatewayID)
      });
    } else {
      this.selectedGatewayList = []
    }
  }

  getGateways(): void {
    this.bll.getGateways();
  }


  filter(): void {
    this.filterData = this.gatewaysArray;
    if (this.searchGateway) {
      this.hasFilter = true
      this.filterData = this.bll.transform(this.filterData, 'GatewayID', this.searchGateway)
    }
    if (!this.searchGateway) {
      this.hasFilter = false
    }
    this.dataSource = new MatTableDataSource(this.filterData);
    this.dataSource.paginator = this.pager.paginator;
  }

  onSortChange(sort: Sort): void {
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'GatewayID' && direction) {
        const x = a.GatewayID;
        const y = b.GatewayID;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (sort.active == 'NetworkID' && direction) {
        const x = a.NetworkID;
        const y = b.NetworkID;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (sort.active == 'LastMessage' && direction) {
        const x = a.LastMessage;
        const y = b.LastMessage;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (sort.active == 'LastLog' && direction) {
        const x = a.LastLog;
        const y = b.LastLog;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.GatewayID;
        const y = b.GatewayID;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      }
    });
  }

  onExport(format: string): void {
    this.exportFormat = format;
    this.doExport()
  }

  private doExport(): void {
    exportAs(this.exportFormat, this.filterData, this.headers, 'Gateway-Status');
  }

  viewGateway(a: any, event?: any): void {
    this.stopEvent(event);
    this.nav.navigateForward(`gateway/view-gateway/${a.GatewayID}`);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.filter()
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  resetFilters(): void {
    this.searchGateway = null
    this.filter()
  }

}
