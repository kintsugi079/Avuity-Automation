import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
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
import { SortColumn } from '../../../../../utils/export';
import { DeleteConfirmationComponent } from '../../../../shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../shared/pager/pager.component';
import { SensorDialogComponent } from '../sensor-dialog/sensor-dialog.component';
import { SensorsBll } from '../sensors.bll';
import { FilterParams, LastSensorMessage, MapData, MessagesResponse, Note, QueryParams, Sensor } from '../sensors.model';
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

  hasMap: boolean = true;

  showTable: boolean;

  viewTabletSettings: boolean;

  sortColumn: string;

  sortDirection: string;

  filters: FilterParams = {};

  sensor: Sensor;

  map: Map;

  mapData: MapData;

  notes: Note[] = [];

  dataSourceNotes: MatTableDataSource<any>;

  dataSource: MatTableDataSource<any>;

  totalCount: number = 0; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  innerDisplayedColumns = [
    'note',
    'ts',
    'star'
  ];

  displayedColumns: string[] = [
    'index',
    'SensorId',
    'ip',
    'ts',
    'status',
    'count',
    'occupancy',
    'uptime'
  ];

  sortColumns: SortColumn[] = [{ name: 'SensorId', key: 'SensorId' }];

  private userRoleName: string;

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): any[] {
    return this.dataSource?.data;
  }

  get hasTableData(): boolean {
    return !!this.tableData;
  }

  get sensorId(): string {
    return this.bll.route.snapshot.paramMap.get('id');
  }

  get isAvutyAdmin(): boolean {
    return this.userRoleName == 'AVUITY_ADMIN';
  }

  constructor(
    private dialog: MatDialog,
    private datePipe: DatePipe,
    public sensorsBll: SensorsBll,
    private mapService: MapService,
    private cdr: ChangeDetectorRef,
    public bll: ViewSensorBll
  ) {
    super(bll);
    this.getUserRole();
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.addSubscription(this.bll.route.params.subscribe(params => {
      const id = params['id'];
      this.bll.loadSensor(id);
    }));

    this.addSubscription(this.bll.sensor$.subscribe((res: any) => {
      if (res) {
        this.sensor = res;
        this.cdr.detectChanges(); // Trigger change detection
        this.loadSensorsLastMessage();
        this.subscribeData();
        this.loadUserAccessRole();
      }
    }));

    this.addSubscription(this.bll.map$.subscribe(res => {
      if (res?.length > 0) {

        this.hasMap = true;

        this.mapData = res[0];

        this.map = this.mapService.generateMap(this.mapData, 'sensor-map');

        const layerInfoArray: any[] = [];

        const layerInfo: any = {
          data: {
            LayerId: this.mapData.LayerId,
            layerName: this.mapData.layerName,
            layerType: this.mapData.layerType,
            layerIcon: this.mapData.layerIcon,
            layerLatLng: this.mapData.layerLatLng,
            layerBounds: this.mapData.layerBounds
          }
        };

        layerInfoArray.push(layerInfo);

        const features = this.mapService.createFeatures(layerInfoArray);
        this.map.getLayers().extend([features]);
      } else {
        this.hasMap = false;
      }
    }));

    this.addSubscription(this.bll.notes$.subscribe(res => {
      this.dataSourceNotes = new MatTableDataSource(res);
    }));
  }

  private async getUserRole() {
    await this.bll.storage.getUser().then((res) => {
      if (res) {
        this.userRoleName = res.role;
      }
    });
  }

  onSortChange(sort: Sort): void {
    this.dataSourceNotes.data = this.dataSourceNotes.data.sort((a: any, b: any) => {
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

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name;
    this.loadSensorsLastMessage(true);
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  private loadUserAccessRole(): void {
    this.bll.storage.getAccessRole().then((access: any) => {
      const vubook = access.VUBOOK as string[];
      if (vubook?.includes('tabletSettings')) {
        // Handle specific logic here
      }
      this.showTable = true;
    });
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
        this.bll.laodNotes(data.sensor.SensorId);
      });
  }

  createNote(SensorId: string): void {
    const note = new Note();
    const data = { sensor: { SensorId }, note, flow: 'create note' };
    this.openDialog(data);
  }

  editNote(note: Note): void {
    const SensorId = note.SensorId;
    const data = { sensor: { SensorId }, note, flow: 'update note' };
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

  deleteSensor(sensor: Sensor, _event?: any) {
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
    const data = { sensor: { SensorId }, note, flow: 'Replace Sensor' };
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

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadSensorsLastMessage();
  }

  private loadSensorsLastMessage(reset?: boolean): void {
    const params = new QueryParams();

    if (reset) this.pageIndex = 0;
    params.page = this.pageIndex + 1; // page is 1-based
    params.limit = this.pageSize;

    this.filters['SensorId'] = this.sensorId;
    params.filters = this.filters;

    if (this.sortColumn && this.sortDirection) {
      params.sort = this.sortColumn;
      params.order = this.sortDirection;
    }

    this.bll.loadSensorRecentMessages(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.recentMessages$
      .subscribe((result: MessagesResponse) => {
        if (this.isDestroyed) {
          return;
        }
        const response = result.response;
        const items: LastSensorMessage[] = response?.items || [];
        const data = items.map((x: LastSensorMessage) => {
          return {
            SensorId: x.SensorId,
            ip: this.sensor?.sensorTypeName === 'MONNIT_PIR' ? '' : x.ip,
            ts: this.sensor?.sensorTypeName === 'MONNIT_PIR' ? x.messageTs : x.ts,
            status: this.sensor?.sensorTypeName === 'MONNIT_PIR' ? x.sensorStatus : x.status,
            count: this.sensor?.sensorTypeName === 'MONNIT_PIR' ? '' : x.inCount + '/' + x.outCount,
            occupancy: this.sensor?.sensorTypeName === 'MONNIT_PIR' ? '' : x.occupancy,
            uptime: this.sensor?.sensorTypeName === 'MONNIT_PIR' ? '' : x.uptime
          };
        });
        this.totalCount = response?.totalCount;
        this.dataSource = new MatTableDataSource(data);
        this.scrollToLogs();
      }), 'subscribeData');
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
