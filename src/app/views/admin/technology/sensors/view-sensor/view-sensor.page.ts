import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import Map from 'ol/Map';
import { take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { MapService } from '../../../../../services/map/map.service';
import { equalsIgnoreCase, isUndefined, safeValue } from '../../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../shared/pager/pager.component';
import { SensorDialogComponent } from '../sensor-dialog/sensor-dialog.component';
import { SensorsBll } from '../sensors.bll';
import { ActivityEvent, ActivityLog, FilterParams, LastSensorMessage, Note, QueryParams, Sensor } from '../sensors.model';
import { ViewSensorBll } from './view-sensor.bll';

@Component({
  standalone: true,
  selector: 'app-view-sensor',
  templateUrl: './view-sensor.page.html',
  styleUrls: ['./view-sensor.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    PagerComponent,
    NoDataFoundComponent
  ],
  providers: [SensorsBll, ViewSensorBll]
})
export class ViewSensorPage extends BasePage implements OnInit {

  isLoading: boolean;

  busy: boolean;

  hasMap: boolean = true; // default must be true

  sortColumn: string;

  sortDirection: string;

  filters: FilterParams = {};

  sensor: Sensor;

  map: Map;

  notes: Note[] = [];

  notesDataSource: MatTableDataSource<any>;

  activityDataSource: MatTableDataSource<any>;

  logsDataSource: MatTableDataSource<any>;

  activityTotalCount: number = 0; // default 10

  activityPageSize: number = 10; // default 10

  activityPageIndex: number = 0; // 0-based, default 0

  logsTotalCount: number = 0; // default 10

  logsPageSize: number = 10; // default 10

  logsPageIndex: number = 0; // 0-based, default 0

  notesDisplayedColumns: string[] = [
    'note',
    'ts',
    'star'
  ];

  activityDisplayedColumns: string[] = [
    'index',
    'id',
    'ts',
    'name',
    'event',
    'user',
    'expand'
  ];

  logsDisplayedColumns: string[] = [
    'index',
    'SensorId',
    'ip',
    'ts',
    'status',
    'count',
    'occupancy',
    'uptime'
  ];

  private expandedRow: ActivityLog | null;

  private userRoleName: string;

  get sensorId(): string {
    return this.bll.route.snapshot.paramMap.get('id');
  }

  get isAvutyAdminRole(): boolean {
    return this.userRoleName == 'AVUITY_ADMIN';
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  constructor(
    private dialog: MatDialog,
    private datePipe: DatePipe,
    public sensorsBll: SensorsBll,
    private mapService: MapService,
    public bll: ViewSensorBll
  ) {
    super(bll);
    this.getUserRole();
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));

    this.addSubscription(this.bll.route.params.subscribe(params => {
      const id = params['id'];
      this.bll.loadSensor(id);
    }));

    this.subscribeData();

    this.addSubscription(this.bll.sensor$.subscribe((res: any) => {
      if (res) {
        this.sensor = res;
        this.loadActivityLogs();
        this.loadRecentMessages();
      }
      this.drawMap(res?.map);
    }));

    this.addSubscription(this.bll.notes$.subscribe(res => {
      this.notesDataSource = new MatTableDataSource(res);
    }));
  }

  protected onDestroy(): void {
    this.clearMap();
    super.onDestroy();
  }

  private clearMap(): void {
    const map = this.map;
    if (!map) return;
    const mapLayers = [...map.getLayers().getArray()];
    mapLayers.forEach(layer => {
      map.removeLayer(layer);
    });
    map.setTarget(null);
    map.dispose();
    this.map = null;
  }

  private drawMap(res: any): void {
    if (res?.length) {

      this.hasMap = true;

      const mapData = res[0];

      this.map = this.mapService.generateMap(mapData, 'sensor-map');

      const layerInfoArray: any[] = [];

      const layerInfo: any = {
        data: {
          LayerId: mapData.LayerId,
          layerName: mapData.layerName,
          layerType: mapData.layerType,
          layerIcon: mapData.layerIcon,
          layerLatLng: mapData.layerLatLng,
          layerBounds: mapData.layerBounds
        }
      };

      layerInfoArray.push(layerInfo);

      const features = this.mapService.createFeatures(layerInfoArray);
      this.map.getLayers().extend([features]);
    } else {
      this.hasMap = false;
    }
  }

  private async getUserRole(): Promise<void> {
    await this.bll.storage.getUser().then((res: any) => {
      this.userRoleName = res?.role;
    });
  }

  onSortNotes(sort: Sort): void {
    this.notesDataSource.data = this.notesDataSource.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'note' && direction) {
        const x = a.note;
        const y = b.note;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.ts;
        const y = b.ts;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      }
    });
  }

  onSortLogs(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = sort.active;
    this.loadRecentMessages(true);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(SensorDialogComponent, {
      data: data,
      width: '520px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: any) => {
        if (!result) {
          return;
        }
        this.bll.loadNotes(data.sensor.SensorId);
      });
  }

  createNote(SensorId: string): void {
    const note = new Note();
    const data = { sensor: { SensorId }, note, flow: 'create-note' };
    this.openDialog(data);
  }

  editNote(note: Note): void {
    const SensorId = note.SensorId;
    const data = { sensor: { SensorId }, note, flow: 'update-note' };
    this.openDialog(data);
  }

  deleteNote(note: Note): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Note',
      question: `Are you sure you want to delete note <strong>${note.note}<strong>?`,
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
        this.bll.deleteNote(note.id, note.SensorId);
      });
  }

  deleteSensor(sensor: Sensor): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Sensor',
      question: `Are you sure you want to delete sensor id <strong>${sensor.SensorId}<strong>?`,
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
        this.sensorsBll.deleteSensor(sensor, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.bll.router.navigate(['/sensors']);
        });
      });

  }

  replaceSensor(SensorId: string): void {
    const note = new Note();
    const data = { sensor: { SensorId }, note, flow: 'replace-sensor' };
    this.openDialog(data);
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

  resetBattery(id: string): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Confirmation',
      question: 'Are you sure you want to RESET battery level?',
      positiveButtonText: 'Ok',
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
        this.bll.resetBattery(id);
      });
  }

  reclaimSensor(id: string): void {
    this.bll.reclaimSensor(id);
  }

  onCancel(): void {
    this.bll.router.navigate(['/sensors']);
  }

  onUpdate(sensorId: string): void {
    this.bll.router.navigate(['/sensors/edit-sensor', sensorId]);
  }

  signalLevelImage(signalVal: string): string | undefined {
    let level = Number(signalVal ?? 0);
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

  handlePageEvent(e: PageEvent, table: string): void {
    if (table == 'activity') {
      this.activityPageSize = e.pageSize;
      this.activityPageIndex = e.pageIndex;
      this.loadActivityLogs();
    } else if (table == 'logs') {
      this.logsPageSize = e.pageSize;
      this.logsPageIndex = e.pageIndex;
      this.loadRecentMessages();
    }
  }

  rowIndex(i: number, table: string): number {
    if (table == 'activity') {
      return (this.activityPageIndex * this.activityPageSize) + (i + 1);
    } else if (table == 'logs') {
      return (this.logsPageIndex * this.logsPageSize) + (i + 1);
    }
  }

  isExpanded(row: ActivityLog): boolean {
    return this.expandedRow === row;
  }

  expandRow(row: ActivityLog, event?: any): void {
    this.stopEvent(event);
    this.expandedRow = this.expandedRow === row ? null : row;
    if (!this.expandedRow) {
      return;
    }
    createLogTable(row.properties?.old, `old-data-${row.id}`, row.event);
    createLogTable(row.properties?.attributes, `new-data-${row.id}`, row.event);
  }

  private loadActivityLogs(reset?: boolean): void {
    const params = new QueryParams();

    if (reset) this.activityPageIndex = 0;
    params.page = this.activityPageIndex + 1; // page is 1-based
    params.limit = this.activityPageSize;

    this.filters['SensorId'] = this.sensorId;
    params.filters = this.filters;

    if (this.sortColumn && this.sortDirection) {
      params.sort = this.sortColumn;
      params.order = this.sortDirection;
    }

    this.bll.loadActivityLogs(params);
  }

  private loadRecentMessages(reset?: boolean): void {
    const params = new QueryParams();

    if (reset) this.logsPageIndex = 0;
    params.page = this.logsPageIndex + 1; // page is 1-based
    params.limit = this.logsPageSize;

    this.filters['SensorId'] = this.sensorId;
    params.filters = this.filters;

    if (this.sortColumn && this.sortDirection) {
      params.sort = this.sortColumn;
      params.order = this.sortDirection;
    }

    this.bll.loadRecentMessages(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.activityLogs$
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        const data: ActivityLog[] = res?.items || [];
        this.activityTotalCount = res?.totalCount;
        this.activityDataSource = new MatTableDataSource(data);
      }));

    this.addSubscription(this.bll.recentMessages$
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        const items: LastSensorMessage[] = res?.items || [];
        const sensorType = this.sensor?.sensorTypeName;
        const isMonitPIR = sensorType == 'MONNIT_PIR';
        const data = items.map((x: LastSensorMessage) => {
          return {
            SensorId: x.SensorId,
            ip: isMonitPIR ? '' : x.ip,
            ts: isMonitPIR ? x.messageTs : x.ts,
            status: isMonitPIR ? x.sensorStatus : x.status,
            count: isMonitPIR ? '' : x.inCount + '/' + x.outCount,
            occupancy: isMonitPIR ? '' : x.occupancy,
            uptime: isMonitPIR ? '' : x.uptime
          };
        });
        this.logsTotalCount = res?.totalCount;
        this.logsDataSource = new MatTableDataSource(data);
        this.scrollToLogs();
      }));
  }

  private scrollToLogs(): void {
    const anchor: string = this.bll.route.snapshot.queryParamMap.get('anchor');
    if (anchor) {
      const to = setTimeout(() => {
        clearTimeout(to);
        if (this.isDestroyed) {
          return;
        }
        const el = document.getElementById(anchor);
        el && el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }

}

function createLogTable(jsonData: any, tableId: string, event: ActivityEvent): void {
  const tableContainer = document.getElementById(tableId);
  if (!tableContainer) {
    console.error(`Table container with ID '${tableId}' not found.`);
    return;
  }

  // Ensure jsonData is not null and not empty
  const columns = Object.keys(jsonData || {}); // Get keys from the first object for headers
  if (!columns.length) {
    tableContainer.innerHTML = '<p>No data to display.</p>';
    return;
  }

  const isUpdateEvent = !event || equalsIgnoreCase(event, ActivityEvent.Update);
  const table = document.createElement('table');
  table.className = 'w-1/3 text-sm text-left rtl:text-right';

  for (let i = 0; i < columns.length; i++) {
    const col = columns[i];

    const data = safeValue(jsonData[col]);
    if (!isUpdateEvent && !data) {
      // Skip missing values for create and delete events
      continue;
    }

    const tr = document.createElement('tr');
    tr.className = 'bg-white';

    const th = document.createElement('th');
    th.textContent = colName(col);
    th.className = 'px-6 py-3 whitespace-nowrap border capitalize';
    tr.appendChild(th);

    const td = document.createElement('td');
    td.textContent = !isUndefined(data) ? data : '(not set)'; // Handle missing values
    td.className = 'px-6 py-3 whitespace-nowrap border';
    tr.appendChild(td);

    table.appendChild(tr);
  }

  tableContainer.innerHTML = ''; // Clear previous content
  tableContainer.appendChild(table);
}

function colName(key: string): string {
  if (key.includes('.')) {
    key = key.split('.').pop();
  }
  return key.replaceAll('_', ' ').replace(/([a-z](?=[A-Z]))/g, '$1 ');
}
