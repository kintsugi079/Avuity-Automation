import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { BasePage } from '../../../commons/base.page';
import { copy } from '../../../utils/copy';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { ModalPanelModule } from '../../modals/modal-panel/modal-panel.module';
import { CreateOrUpdateModalComponent, ModalData } from './create-or-update-modal/create-or-update-modal.component';
import { GymOccupancyConfigsBll } from './gym-occupancy-configs.bll';
import { GymConfig } from './gym-occupancy-configs.model';

@Component({
  standalone: true,
  selector: 'app-gym-occupancy-configs',
  templateUrl: './gym-occupancy-configs.page.html',
  styleUrls: ['./gym-occupancy-configs.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    ModalPanelModule,
    NoDataFoundComponent,
    CreateOrUpdateModalComponent
  ],
  providers: [GymOccupancyConfigsBll]
})
export class GymOccupancyConfigsPage extends BasePage implements OnInit {

  isLoading: boolean;

  busy: boolean;

  openModal: boolean;

  modalData: ModalData;

  readonly displayedColumns: string[] = [
    'map',
    'building',
    'floor',
    'bgColor',
    'color',
    'star'
  ];

  get dataSource(): GymConfig[] {
    return this.bll.dataSource;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get canCreate(): boolean {
    return !this.isOperationRunning;
  }

  get canSave(): boolean {
    return !this.isOperationRunning;
  }

  get canUpdate(): boolean {
    return !this.isOperationRunning;
  }

  get canDelete(): boolean {
    return !this.isOperationRunning;
  }

  constructor(public bll: GymOccupancyConfigsBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));
    this.bll.loadConfigs();
    this.bll.loadMaps();
  }

  createConfig(): void {
    const config = new GymConfig();
    const data: ModalData = { config, bll: this.bll };
    this.modalData = data;
    this.openModal = true;
  }

  editConfig(config: GymConfig): void {
    config = copy(config);
    const data = { config, bll: this.bll, editFlow: true };
    this.modalData = data;
    this.openModal = true;
  }

  presentPopover(config: GymConfig): void {
    config['isOpen'] = true;
  }

  closePopover(config: GymConfig): void {
    config['isOpen'] = false;
  }

  deleteConfig(config: GymConfig): void {
    this.closePopover(config);
    this.bll.deleteConfig(config);
  }

  onModalDismissed(event: any): void {
    this.openModal = false;
    if (event.code != 1) {
      return;
    }
    if (!event.data) {
      return;
    }
    this.bll.loadConfigs(true);
  }

  openMap(config: GymConfig): void {
    this.bll.openMap(config);
  }

}
