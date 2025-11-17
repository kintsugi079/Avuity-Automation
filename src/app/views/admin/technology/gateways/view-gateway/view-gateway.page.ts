import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import Map from 'ol/Map';
import { take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { MapService } from '../../../../../services/map/map.service';
import { DeleteConfirmationComponent } from '../../../../shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../shared/fallback/no-data-found/no-data-found.component';
import { GatewayDialogComponent } from '../gateway-dialog/gateway-dialog.component';
import { GatewaysBll } from '../gateways.bll';
import { Gateway, GatewayVM, Note } from '../gateways.model';
import { ViewGatewayBll } from './view-gateway.bll';

@Component({
  standalone: true,
  selector: 'app-view-gateway',
  templateUrl: './view-gateway.page.html',
  styleUrls: ['./view-gateway.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    NoDataFoundComponent
  ],
  providers: [GatewaysBll, ViewGatewayBll]
})
export class ViewGatewayPage extends BasePage implements OnInit {

  id: string | null = null;

  isLoading: boolean;

  gateway: Gateway;

  map: Map;

  hasMap: boolean = true;

  notes: Note[] = [];

  dataSourceNotes: MatTableDataSource<any>;

  private userRoleName: string;

  get gatewayData(): Gateway {
    return this.gateway;
  }

  innerDisplayedColumns: string[] = [
    'note',
    'ts',
    'star'
  ];

  get isAvutyAdminRole(): boolean {
    return this.userRoleName == 'AVUITY_ADMIN';
  }

  constructor(
    private dialog: MatDialog,
    private datePipe: DatePipe,
    public bll: ViewGatewayBll,
    private mapService: MapService,
    public gatewaysBll: GatewaysBll
  ) {
    super(bll);
    this.getUserRole();
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.gateway$.subscribe(res => {
      if (res) {
        this.gateway = res.items[0];
      }
      this.drawMap(res?.map);
    }));

    this.addSubscription(this.bll.notes$.subscribe(res => {
      this.dataSourceNotes = new MatTableDataSource(res);
    }));

    this.id = this.bll.route.snapshot.paramMap.get('id');
    this.bll.loadGateway(this.id);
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

      this.map = this.mapService.generateMap(mapData, 'gateway-map');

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
        this.bll.loadNotes(data.gateway.GatewayId);
      });
  }

  createNote(GatewayId: string) {
    const data = { gateway: { GatewayId }, flow: 'create note' };
    this.openDialog(data);
  }

  editNote(note: Note) {
    const GatewayId = note.GatewayId;
    const data = { gateway: { GatewayId }, note, flow: 'update note' };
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
      message: 'Once it will be deleted it can not be restored.',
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
        this.bll.deleteNote(note.id, note.GatewayId);
      });
  }

  deleteGateway(gateway: Gateway, event?: any) {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Gateway',
      question: `Are you sure you want to delete gateway id <strong>${gateway.GatewayId}<strong>?`,
      message: 'Once it is deleted it can not be restored',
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
        this.gatewaysBll.deleteGateway(gateway, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.bll.router.navigate(['/gateways']);
        });
      });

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

  resetSensor(id: string) {
    this.bll.resetSensor(id);
  }

  reclaimSensor(id: string) {
    this.bll.reclaimSensor(id);
  }

  onCancel(): void {
    this.bll.router.navigate(['/gateways']);
  }

  onUpdate(gatewayId: string) {
    this.bll.router.navigate(['/gateways/edit-gateway', gatewayId]);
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

}
