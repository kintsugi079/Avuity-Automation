import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ActivatedRoute, Params } from '@angular/router';
import { NavController } from '@ionic/angular';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { ExportColumn, SortColumn, exportAs } from '../../../../utils/export';
import { isNullOrEmpty } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { GatewayDialogComponent } from './gateway-dialog/gateway-dialog.component';
import { GatewaysBll } from './gateways.bll';
import { FilterParams, Gateway, GatewayVM, GatewaysResponse, QueryParams } from './gateways.model';

const VUAI = 'vuai';

@Component({
  standalone: false,
  selector: 'app-gateways',
  templateUrl: './gateways.page.html',
  styleUrls: ['./gateways.page.scss'],
  providers: [GatewaysBll]
})
export class GatewaysPage extends BasePage implements OnInit {

  private filters: FilterParams = {};

  private sortColumn: string;

  private sortDirection: string;

  private exportFormat: string;

  private params: Params = {};

  private regexCsv: RegExp = /[0-9]+(,[0-9]+)+|^[1-9]\d*$/;

  isLoading: boolean = true;

  busy: boolean;

  headers: string[];

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  GatewayIdFilter = new FormControl();

  NetworkIdFilter = new FormControl();

  gatewayNameFilter = new FormControl();

  gatewayTypeFilter = new FormControl();

  powerFilter = new FormControl();

  channelFilter = new FormControl();

  ipFilter = new FormControl();

  isMonitoredFilter = new FormControl();

  statusFilter = new FormControl();

  updatedTsFilter = new FormControl();

  mac_addressFilter = new FormControl();

  gatewayMACFilter = new FormControl();

  gatewayCodeFilter = new FormControl();

  signalLvlFilter = new FormControl();

  dataSource: MatTableDataSource<GatewayVM>;

  private readonly vuaiHeaderColumns: string[] = [
    'header-index',
    'header-GatewayId',
    'header-networkName',
    'header-gatewayName',
    'header-mac_address',
    'header-gatewayType',
    'header-power',
    'header-Channel',
    'header-ip',
    'header-isMonitored',
    'header-uptime',
    'header-img_processed',
    'header-avg_proc',
    'header-status',
    'header-updatedTs',
    'header-UrlProcess',
    'header-actions'
  ];

  private readonly pirHeaderColumns: string[] = [
    'header-index',
    'header-GatewayId',
    'header-networkName',
    'header-gatewayName',
    'header-gatewayCode',
    'header-mac_address',
    'header-gatewayType',
    'header-signalLvl',
    'header-isMonitored',
    'header-updatedTs',
    'header-actions'
  ];

  private readonly vuaiColumns: string[] = [
    'index',
    'GatewayId',
    'networkName',
    'gatewayName',
    'mac_address',
    'gatewayType',
    'power',
    'Channel',
    'ip',
    'isMonitored',
    'uptime',
    'img_processed',
    'avg_proc',
    'status',
    'updatedTs',
    'UrlProcess',
    'actions'
  ];

  private readonly pirColumns: string[] = [
    'index',
    'GatewayId',
    'networkName',
    'gatewayName',
    'gatewayCode',
    'mac_address',
    'gatewayType',
    'signalLvl',
    'isMonitored',
    'updatedTs',
    'actions'
  ];

  private readonly sortColumns: SortColumn[] = [
    { name: 'GatewayId', key: 'GatewayId' },
    { name: 'networkName', key: 'networkName' },
    { name: 'gatewayName', key: 'gatewayName' },
    { name: 'gatewayCode', key: 'gatewayCode' },
    { name: 'mac_address', key: 'mac_address' },
    { name: 'gatewayType', key: 'gatewayType' },
    { name: 'signalLvl', key: 'signalLvl' },
    { name: 'power', key: 'power' },
    { name: 'Channel', key: 'Channel' },
    { name: 'ip', key: 'ip' },
    { name: 'isMonitored', key: 'isMonitored' },
    { name: 'uptime', key: 'uptime' },
    { name: 'img_processed', key: 'img_processed' },
    { name: 'avg_proc', key: 'avg_proc' },
    { name: 'status', key: 'status' },
    { name: 'updatedTs', key: 'updatedTs' },
    { name: 'UrlProcess', key: 'UrlProcess' }
  ];

  private readonly vuaiExportColumns: ExportColumn[] = [
    { name: 'Gateway ID', key: 'GatewayId' },
    { name: 'Network', key: 'networkName' },
    { name: 'Name', key: 'gatewayName' },
    { name: 'MAC Address', key: 'mac_address' },
    { name: 'Type', key: 'gatewayType' },
    { name: 'Power', key: 'power' },
    { name: 'Channel', key: 'Channel' },
    { name: 'IP', key: 'ip' },
    { name: 'Monitored?', key: 'isMonitored' },
    { name: 'Up Time', key: 'uptime' },
    { name: 'Image Processed', key: 'img_processed' },
    { name: 'AVG Process Time', key: 'avg_proc' },
    { name: 'Status', key: 'status' },
    { name: 'Last Check-in', key: 'updatedTs' },
    { name: 'Url Process', key: 'UrlProcess' },
    { name: 'Firmware Version', key: 'firmware' }
  ];

  private readonly pirExportColumns: ExportColumn[] = [
    { name: 'Gateway ID', key: 'GatewayId' },
    { name: 'Network', key: 'networkName' },
    { name: 'Name', key: 'gatewayName' },
    { name: 'Gateway Code', key: 'gatewayCode' },
    { name: 'MAC Address', key: 'mac_address' },
    { name: 'Type', key: 'gatewayType' },
    { name: 'Signal', key: 'signalLvl' },
    { name: 'Monitored?', key: 'isMonitored' },
    { name: 'Last Check-in', key: 'updatedTs' },
  ];

  extraHeaderColumns: string[];

  displayedColumns: string[];

  exportColumns: ExportColumn[];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): GatewayVM[] {
    return this.dataSource?.data;
  }

  get hasTableData(): boolean {
    return !!this.tableData;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && this.headers?.length && !!this.dataSource;
  }

  get enableTabletSettings(): boolean {
    if (this.isOperationRunning) {
      return false;
    }
    const param = this.selectedDownSensors;
    return param && this.regexCsv.test(param);
  }

  private get selectedDownSensors(): string | undefined {
    return this.params['selectedDownSensors'];
  }

  constructor(
    public bll: GatewaysBll,
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private nav: NavController,
    private datePipe: DatePipe
  ) {
    super(bll);
  }

  ngOnInit(): void {

    this.init();

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.addSubscription(this.route.queryParams.subscribe(params => {
      this.params = params;
    }));

    this.addSubscription(this.bll.networks$.subscribe(() => {
      this.handleQueryParams();
    }));

    this.bll.loadAssets();

    this.subscribeData();

    this.loadGateways();

    this.addSubscription(this.bll.gatewayTypes$.subscribe(_res => {
      if (this.isDestroyed) {
        return;
      }
      this.gatewayTypeFilter.setValue(VUAI, { emitEvent: false });
    }));

    const debounce = debounceTime(200);

    this.addSubscription(this.GatewayIdFilter.valueChanges
      .pipe(debounce)
      .subscribe((GatewayId: string) => {
        this.onFilter({ GatewayId });
      }));

    this.addSubscription(this.NetworkIdFilter.valueChanges
      .pipe(debounce)
      .subscribe((NetworkId: string) => {
        this.onFilter({ NetworkId });
      }));

    this.addSubscription(this.gatewayNameFilter.valueChanges
      .pipe(debounce)
      .subscribe((gatewayName: string) => {
        this.onFilter({ gatewayName });
      }));

    this.addSubscription(this.gatewayTypeFilter.valueChanges
      .pipe(debounce)
      .subscribe((gatewayType: string) => {
        this.init(gatewayType);
        this.onFilter({ gatewayType });
      }));

    this.addSubscription(this.powerFilter.valueChanges
      .pipe(debounce)
      .subscribe((power: string) => {
        this.onFilter({ power });
      }));

    this.addSubscription(this.channelFilter.valueChanges
      .pipe(debounce)
      .subscribe((Channel: string) => {
        this.onFilter({ Channel });
      }));

    this.addSubscription(this.ipFilter.valueChanges
      .pipe(debounce)
      .subscribe((ip: string) => {
        this.onFilter({ ip });
      }));

    this.addSubscription(this.isMonitoredFilter.valueChanges
      .pipe(debounce)
      .subscribe((isMonitored: string) => {
        this.onFilter({ isMonitored });
      }));

    this.addSubscription(this.statusFilter.valueChanges
      .pipe(debounce)
      .subscribe((status: number) => {
        this.onFilter({ status });
      }));

    this.addSubscription(this.updatedTsFilter.valueChanges
      .pipe(debounce)
      .subscribe((updatedTs: string) => {
        this.onFilter({ updatedTs });
      }));

    this.addSubscription(this.mac_addressFilter.valueChanges
      .pipe(debounce)
      .subscribe((mac_address: string) => {
        this.onFilter({ mac_address });
      }));

    this.addSubscription(this.gatewayMACFilter.valueChanges
      .pipe(debounce)
      .subscribe((gatewayMAC: string) => {
        this.onFilter({ gatewayMAC });
      }));

    this.addSubscription(this.gatewayCodeFilter.valueChanges
      .pipe(debounce)
      .subscribe((gatewayCode: string) => {
        this.onFilter({ gatewayCode });
      }));

    this.addSubscription(this.signalLvlFilter.valueChanges
      .pipe(debounce)
      .subscribe((signalLvl: string) => {
        this.onFilter({ signalLvl });
      }));
  }

  private init(gatewayType?: string): void {
    if (gatewayType === 'pir') {
      this.displayedColumns = this.pirColumns;
      this.extraHeaderColumns = this.pirHeaderColumns;
      this.exportColumns = this.pirExportColumns;
    } else {
      this.displayedColumns = this.vuaiColumns;
      this.extraHeaderColumns = this.vuaiHeaderColumns;
      this.exportColumns = this.vuaiExportColumns;
    }
    this.headers = this.exportColumns.map(x => x.key);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadGateways();
  }

  private handleQueryParams() {
    if (this.params.GatewayId) {
      this.filters.GatewayId = this.params.GatewayId;
    }

    if (this.params.networkName) {
      let selectedNetwork = this.bll.networks.find(s => s.networkName == this.params.networkName);
      if (selectedNetwork) {
        if (this.NetworkIdFilter.value != selectedNetwork.NetworkId) {
          this.NetworkIdFilter.reset(selectedNetwork.NetworkId);
        }
        this.filters.NetworkId = selectedNetwork.NetworkId;
      }
    }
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
    this.loadGateways(true);
  }

  private loadGateways(reset?: boolean, isExport?: boolean): void {
    const params = new QueryParams(isExport);
    params.filters = this.filters || {};
    if (!isExport) {
      if (reset) this.pageIndex = 0;
      params.page = this.pageIndex + 1; // page is 1-based
      params.limit = this.pageSize;
      if (!params.filters?.gatewayType) {
        params.filters.gatewayType = VUAI;
      }
    }
    else {
      params.limit = this.totalCount;
    }

    if (this.sortColumn && this.sortDirection) {
      params.sort = this.sortColumn;
      params.order = this.sortDirection;
    }

    this.bll.loadGateways(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.gateways$
      .subscribe((result: GatewaysResponse) => {
        if (this.isDestroyed) {
          return;
        }
        const response = result.response;
        const items: Gateway[] = response?.items || [];

        const data = items.map((x: Gateway) => {
          return {
            GatewayId: x.GatewayId,
            networkName: x.networkName,
            gatewayName: x.gatewayName,
            gatewayCode: x.gatewayCode,
            NetworkId: x.NetworkId,
            mac_address: x.gatewayType == VUAI ? x.vuaiGateway.mac_address : x.gatewayMAC,
            gatewayType: x.gatewayType,
            signalLvl: x.signalLvl,
            power: x.power,
            Channel: x?.vuaiGateway?.Channel ? parseInt(x?.vuaiGateway?.Channel) : '(not set)',
            ip: x.vuaiGateway.ip,
            isMonitored: x.isMonitored === '1' ? 'Yes' : 'No',
            uptime: x.vuaiGateway.uptime,
            img_processed: x.vuaiGateway.img_processed,
            avg_proc: x.vuaiGateway.avg_proc,
            status: x.vuaiGateway.status,
            updatedTs: x.updatedTs,
            UrlProcess: x.vuaiGateway.UrlProcess,
            isMapped: x.isMapped === '1' ? 'Yes' : 'No',
            switch_and_port: x.switch_and_port,
            vuaiGateway: x.vuaiGateway,
            firmware: x?.vuaiGateway?.firmware ? x?.vuaiGateway?.firmware : '(not set)'
          };
        });

        if (result.isExport) {
          this.doExport(data);
        }

        this.totalCount = response?.totalCount;
        this.dataSource = new MatTableDataSource(data);
      }));
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name;
    this.loadGateways(true);
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.GatewayIdFilter.reset('', opts);
    this.NetworkIdFilter.reset('', opts);
    this.gatewayNameFilter.reset('', opts);
    this.powerFilter.reset('', opts);
    this.channelFilter.reset('', opts);
    this.ipFilter.reset('', opts);
    this.isMonitoredFilter.reset('', opts);
    this.statusFilter.reset('', opts);
    this.updatedTsFilter.reset('', opts);
    this.mac_addressFilter.reset('', opts);
    this.gatewayMACFilter.reset('', opts);

    this.filters = {};

    this.gatewayTypeFilter.reset(VUAI);
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  onExport(format: string): void {
    this.exportFormat = format;
    this.loadGateways(false, true);
  }

  private doExport(data: any): void {
    const columns = this.exportColumns.filter(x => this.headers.includes(x.key));
    exportAs(this.exportFormat, data, columns, 'Gateways');
  }

  cancelExport(): void {
    if (!this.bll.exporting) {
      return;
    }
    this.bll.stopSubscription('areasExportSub');
    this.bll.toast.showSnackbar({ message: 'Export canceled', panelClass: 'info' });
  }

  allowed(area: GatewayVM): boolean {
    const locations = this.bll.allowedLocations || [];
    return false;
  }

  getTimestamp(utcDateString: string | null | undefined): string | null {
    if (!utcDateString) {
      // Handle null or empty input
      return '';
    }

    // Convert the non-ISO format string to ISO format
    const isoDateString = utcDateString.replace(' ', 'T') + 'Z';

    // Create a Date object from the ISO string
    const utcDate = new Date(isoDateString);

    // Check if the date is valid
    if (isNaN(utcDate.getTime())) {
      return '';
    }

    // Format the local date and time
    const localDateString = this.datePipe.transform(utcDate, 'MMM d, yyyy, hh:mm a');

    return localDateString;
  }

  get canUpdate(): boolean {
    return true;
  }

  signalLevelImage(level: number): string | undefined {
    if (level <= 100 && level > 75) {
      return 'signal_full.png';
    } else if (level <= 75 && level > 50) {
      return 'signal_3.png';
    } else if (level <= 50 && level > 25) {
      return 'signal_2.png';
    } else if (level <= 25 && level > 0) {
      return 'signal_1.png';
    } else if (level == 0) {
      return 'signal_none.png';
    }
    return undefined;
  }

  viewGateway(gateway: Gateway, _event?: any) {
    this.nav.navigateForward(`gateways/view-gateway/${gateway.GatewayId}`);
  }

  editGateway(gateway: Gateway, _event?: any) {
    this.nav.navigateForward(`gateways/edit-gateway/${gateway.GatewayId}`);
  }

  deleteGateway(gateway: Gateway, _event?: any) {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Gateway',
      question: `Are you sure you want to delete gateway id <strong>${gateway.GatewayId}<strong>?`,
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
        this.bll.deleteGateway(gateway, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.loadGateways(true);
        });
      });

  }

  createGateway(): void {
    const data = { gateway: { gatewayType: VUAI }, flow: 'create' };
    this.openDialog(data);
  }

  uploadGateway(): void {
    const data = { gateway: {}, flow: 'upload' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(GatewayDialogComponent, {
      data: data,
      width: '520px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: GatewayVM) => {
        if (!result) {
          return;
        }
        this.loadGateways();
      });
  }

}
