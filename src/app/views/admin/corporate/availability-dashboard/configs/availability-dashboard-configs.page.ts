import { Component, OnInit } from '@angular/core';
import { BasePage } from '../../../../../commons/base.page';
import { copy } from '../../../../../utils/copy';
import { baseUrl } from '../../../../../utils/utils';
import { Group } from '../availability-dashboard.model';
import { AvailabilityDashboardConfigsBll } from './availability-dashboard-configs.bll';
import { ModalData } from './create-or-update-modal/create-or-update-modal.component';

@Component({
  standalone: false,
  selector: 'app-availability-dashboard-configs',
  templateUrl: './availability-dashboard-configs.page.html',
  styleUrls: ['./availability-dashboard-configs.page.scss'],
  providers: [AvailabilityDashboardConfigsBll]
})
export class AvailabilityDashboardConfigsPage extends BasePage implements OnInit {

  isGroupsLoading: boolean;

  isFloorsLoading: boolean;

  isLoading: boolean;

  busy: boolean;

  openModal: boolean;

  modalData: ModalData;

  tooltipSection1: number; // 0/1

  readonly displayedColumns: string[] = [
    'icon',
    'group',
    'active',
    'color',
    'areaTypes',
    'star'
  ];

  get dataSource(): Group[] {
    return this.bll.dataSource;
  }

  get isOperationRunning(): boolean {
    return this.isFloorsLoading || this.isGroupsLoading || this.isLoading || this.busy;
  }

  get canCreate(): boolean {
    return !this.busy;
  }

  get canSave(): boolean {
    return !this.isOperationRunning && this.bll.canSaveFloors;
  }

  get canViewDashboard(): boolean {
    return !this.isOperationRunning && this.bll.canViewDashboard;
  }

  get canUpdate(): boolean {
    return !this.isOperationRunning;
  }

  get canDelete(): boolean {
    return !this.isOperationRunning;
  }

  get isFloorsBusy(): boolean {
    return this.isFloorsLoading || this.busy;
  }

  constructor(public bll: AvailabilityDashboardConfigsBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isGroupsLoading$.subscribe(x => this.isGroupsLoading = x));
    this.addSubscription(this.bll.isFloorsLoading$.subscribe(x => this.isFloorsLoading = x));
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));
    this.bll.loadAreaTypes();
    this.bll.loadSensorAssets();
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

  viewDashboard(): void {
    const url = `${baseUrl}/availability-dashboard?buildingId=${this.bll.building}`;
    window.open(url, '_blank');
  }

  createGroup(): void {
    const group = new Group();
    group.isActive = 1;
    const data = { group, bll: this.bll };
    this.showModal(data);
  }

  editGroup(group: Group): void {
    group = copy(group);
    const data = { group, bll: this.bll, editFlow: true };
    this.showModal(data);
  }

  private showModal(data: ModalData): void {
    this.modalData = data;
    this.openModal = true;
  }

  presentPopover(group: Group): void {
    group['isOpen'] = true;
  }

  closePopover(group: Group): void {
    group['isOpen'] = false;
  }

  deleteGroup(group: Group): void {
    this.closePopover(group);
    this.bll.deleteGroup(group);
  }

  onModalDismissed(event: any): void {
    this.openModal = false;
    if (event.code != 1) {
      return;
    }
    if (!event.data) {
      return;
    }
    this.bll.loadAreaTypes();
  }

}
