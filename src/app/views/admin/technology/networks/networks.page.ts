import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { SortColumn } from '../../../../utils/export';
import { isNullOrEmpty } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { CreateEditNetworkComponent } from './create-edit-network/create-edit-network.component';
import { NetworksBll } from './networks.bll';
import { FilterParams, Network, NetworksResponse, QueryParams } from './networks.model';
import { ViewNetworkComponent } from './view-network/view-network.component';

@Component({
  standalone: false,
  selector: 'app-networks',
  templateUrl: './networks.page.html',
  styleUrls: ['./networks.page.scss'],
  providers: [NetworksBll]
})
export class NetworksPage extends BasePage implements OnInit {

  isLoading: boolean = true;

  private filters: FilterParams = {};

  private sortColumn: string;

  private sortDirection: string;

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  private readonly sortColumns: SortColumn[] = [
    { name: 'NetworkId', key: 'NetworkId' },
    { name: 'networkName', key: 'networkName' },
    { name: 'floorName', key: 'floorName' }
  ];

  readonly searchColumns: string[] = [
    'search-NetworkId',
    'search-networkName',
    'search-Floor',
    'search-actions'
  ];

  readonly displayedColumns: string[] = [
    'NetworkId',
    'networkName',
    'floorName',
    'actions'
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  dataSource: MatTableDataSource<Network>;

  idFilter = new FormControl();

  nameFilter = new FormControl();

  floorFilter = new FormControl();

  constructor(
    public bll: NetworksBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  async ngOnInit(): Promise<void> {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.networks$
      .subscribe((result: NetworksResponse) => {
        if (this.isDestroyed) {
          return;
        }

        const items: Network[] = result.response || [];
        this.totalCount = result.totalCount;
        this.dataSource = new MatTableDataSource(items);

      }));

    const debounce = debounceTime(200);
    this.addSubscription(this.idFilter.valueChanges
      .pipe(debounce)
      .subscribe((network: string) => {
        this.onFilter({ network });
      }));

    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((networkName: string) => {
        this.onFilter({ networkName });
      }));

    this.addSubscription(this.floorFilter.valueChanges
      .pipe(debounce)
      .subscribe((floorName: string) => {
        this.onFilter({ floorName });
      }));

    this.loadNetworks();
    this.bll.loadNetworkTypes();
    await this.bll.getSensorAssets();

  }

  private loadNetworks(reset?: boolean, isExport?: boolean): void {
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
    this.bll.loadNetworks(params);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadNetworks();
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
    this.loadNetworks(true);
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name;
    this.loadNetworks(true);
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.idFilter.reset('', opts);
    this.nameFilter.reset('', opts);
    this.floorFilter.reset('', opts);
    this.filters = {};
    this.loadNetworks(true);
  }

  createNetwork(item?: Network) {
    const dialogRef = this.dialog.open(CreateEditNetworkComponent, {
      data: { bll: this.bll, item: item },
      width: '40rem'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadNetworks(true);
      }
    })
  }

  viewNetwork(network: Network, _event?: any) {
    this.dialog.open(ViewNetworkComponent, {
      data: network,
      width: '65rem'
    });
  }

  editNetwork(network: Network, _event?: any) {
    const dialogRef = this.dialog.open(CreateEditNetworkComponent, {
      data: { bll: this.bll, item: network },
      width: '40rem'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadNetworks(true);
      }
    })
  }

  deleteNetwork(network: Network, _event?: any) {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Network',
      question: `Are you sure you want to delete network <strong>${network.networkName}<strong>?`,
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
        this.bll.deleteNetwork(network, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.loadNetworks(true);
        });
      });
  }

}
