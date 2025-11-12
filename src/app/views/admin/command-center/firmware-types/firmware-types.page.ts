import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { ModalPanelModule } from '../../../modals/modal-panel/modal-panel.module';
import { EditFirmwareTypeModalComponent, ModalData } from './edit-firmware-type-modal/edit-firmware-type-modal.component';
import { FirmwareTypesBll } from './firmware-types.bll';
import { DeviceType, FirmwareType, LoadOptions } from './firmware-types.model';
import { FirmwaresPage } from './firmwares/firmwares.page';

@Component({
  standalone: true,
  selector: 'app-firmware-types',
  templateUrl: './firmware-types.page.html',
  styleUrls: ['./firmware-types.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    FirmwaresPage,
    EditFirmwareTypeModalComponent,
    NoDataFoundComponent,
    ModalPanelModule
  ],
  providers: [FirmwareTypesBll]
})
export class FirmwareTypesPage extends BasePage implements OnInit {

  @ViewChild(MatSort) sort!: MatSort;

  openModal: boolean;

  modalData: ModalData;

  dataSource: MatTableDataSource<FirmwareType>;

  isLoading: boolean;

  tooltipSection1: number; // 0/1

  readonly displayedColumns: string[] = [
    'id',
    'name',
    'client',
    'device',
    'star'
  ];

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

  get hasSelection(): boolean {
    return this.bll.hasSelection;
  }

  constructor(public bll: FirmwareTypesBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.data$.subscribe((opts: LoadOptions) => {
      this.dataSource = new MatTableDataSource(this.bll.firmwareTypes);
      this.dataSource.sort = this.sort;
      this.updateSelection(opts);
    }));
    this.bll.loadFirmwareTypes();
  }

  // mouse over event
  manageTooltip(event: string, el: string): void {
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

  select(row: FirmwareType): void {
    this.bll.select(row);
    this.showFirmwares();
  }

  selectById(id: string): void {
    this.bll.selectById(id);
    this.showFirmwares();
  }

  isSelected(row: FirmwareType): boolean {
    return this.bll.isSelected(row);
  }

  createFirmwareType(): void {
    const type = { DeviceType: DeviceType.Sensor };
    const data = { type, bll: this.bll, flow: 'create' };
    this.showModal(data);
  }

  editFirmwareType(event: any, type: FirmwareType): void {
    this.stopEvent(event);
    const obj = copy(type);
    const data = { type: obj, bll: this.bll, flow: 'edit' };
    this.showModal(data);
  }

  private showModal(data: any): void {
    this.modalData = data;
    this.openModal = true;
  }

  onModalDismissed(event: any): void {
    this.openModal = false;
    if (event.code != 1) {
      return;
    }
    const data: ModalData = event.data;
    if (!data?.type) {
      return;
    }
    const opts: LoadOptions = {
      loadFirmwares: true,
      flow: data.flow,
      selection: data.type.FirmwareTypeId
    };
    this.bll.loadFirmwareTypes(opts);
  }

  private updateSelection(opts: LoadOptions): void {
    switch (opts.flow) {
      case 'create':
      case 'edit':
        this.selectById(opts.selection);
        break;
      default:
        break;
    }
  }

  private showFirmwares(): void {
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const el = document.getElementById('firmwares');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      } finally {
        clearTimeout(to);
      }
    });
  }

  presentPopover(event: any, type: FirmwareType): void {
    this.stopEvent(event);
    type['isOpen'] = true;
  }

  closePopover(type: FirmwareType): void {
    type['isOpen'] = false;
  }

  deleteFirmwareType(type: FirmwareType): void {
    this.closePopover(type);
    this.bll.deleteFirmwareType(type);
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
      } else if (sort.active == 'name' && direction) {
        const x = a.FirmwareType || 0;
        const y = b.FirmwareType || 0;
        return direction == 'desc' ? y - x : x - y;
      } else {
        const x = a.FirmwareTypeId;
        const y = b.FirmwareTypeId;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}
