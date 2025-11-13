import { SelectionChange } from '@angular/cdk/collections';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { copy } from '../../../../../utils/copy';
import { NoDataFoundComponent } from '../../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { EditFirmwareDialogComponent } from '../edit-firmware-dialog/edit-firmware-dialog.component';
import { FirmwareTypesBll } from '../firmware-types.bll';
import { DeviceType, Firmware, FirmwareType } from '../firmware-types.model';

@Component({
  standalone: true,
  selector: 'firmwares',
  templateUrl: './firmwares.page.html',
  styleUrls: ['./firmwares.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    NoDataFoundComponent
  ]
})
export class FirmwaresPage extends BasePage implements OnInit {

  @ViewChild(MatSort) sort!: MatSort;

  private firmwareType: FirmwareType; // selected firmware type

  private data: Firmware[];

  dataSource: MatTableDataSource<Firmware>;

  isLoading: boolean;

  tooltipSection1: number; // 0/1

  displayedColumns: string[];

  get count(): number {
    return this.dataSource?.data?.length || 0;
  }

  get canCreate(): boolean {
    return !this.isLoading;
  }

  get canUpdate(): boolean {
    return !this.isLoading;
  }

  get canDelete(): boolean {
    return !this.isLoading;
  }

  get deviceType(): DeviceType | undefined {
    return this.firmwareType?.DeviceType;
  }

  get isGateway(): boolean {
    return this.deviceType == DeviceType.Gateway;
  }

  get isSensor(): boolean {
    return this.deviceType == DeviceType.Sensor;
  }

  constructor(
    public bll: FirmwareTypesBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.firmwares$.subscribe((data: Firmware[]) => {
      this.data = data;
      this.updateTable();
    }));
    this.bll.selectionChange.subscribe((res: SelectionChange<FirmwareType>) => {
      this.firmwareType = res.added[0];
      this.updateTable();
    });
    this.bll.loadFirmwares();
  }

  private updateTable(): void {
    if (!this.firmwareType || !this.data) {
      return;
    }
    this.setDisplayedColumns();
    const id = this.firmwareType.FirmwareTypeId;
    const data = this.data.filter(x => x.FirmwareTypeId == id);
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.sort = this.sort;
  }

  private setDisplayedColumns(): void {
    this.displayedColumns = this.isGateway ?
      ['id', 'client', 'location', 'device', 'star'] :
      ['id', 'firmwareType', 'location', 'device', 'star'];
  }

  // mouse over event
  manageTooltip(event: any, el: any): void {
    if (event === 'hoverOn') {
      if (el === 'section-1') {
        this.tooltipSection1 = 1;
      }
    }
    else if (event === 'hoverOut') {
      if (el === 'section-1') {
        this.tooltipSection1 = 0;
      }
    }
  }

  createFirmware(): void {
    const type = this.firmwareType;
    if (!type) {
      return;
    }
    const firmware: Firmware = {
      FirmwareTypeId: type.FirmwareTypeId,
      FirmwareType: type.FirmwareType,
      ClientId: type.ClientId,
      DeviceType: type.DeviceType,
      FirmwareId: null,
      FirmwareLocation: null
    };
    const data = { firmware };
    this.openDialog(data);
  }

  editFirmware(firmware: Firmware): void {
    const obj = copy(firmware);
    const data = { firmware: obj };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(EditFirmwareDialogComponent, {
      data,
      width: '650px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: Firmware) => {
        if (!result) {
          return;
        }
        this.bll.loadFirmwares();
      });
  }

  presentPopover(firmware: Firmware): void {
    firmware['isOpen'] = true;
  }

  closePopover(firmware: Firmware): void {
    firmware['isOpen'] = false;
  }

  deleteFirmware(firmware: Firmware): void {
    this.closePopover(firmware);
    this.bll.deleteFirmware(firmware);
  }

  onSortChange(sort: Sort): void {
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'device' && direction) {
        const x = a.DeviceType;
        const y = b.DeviceType;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (sort.active == 'client' && direction) {
        const x = a.ClientId;
        const y = b.ClientId;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (sort.active == 'firmwareType' && direction) {
        const x = a.FirmwareType || 0;
        const y = b.FirmwareType || 0;
        return direction == 'desc' ? y - x : x - y;
      } else {
        const x = a.FirmwareId;
        const y = b.FirmwareId;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}
