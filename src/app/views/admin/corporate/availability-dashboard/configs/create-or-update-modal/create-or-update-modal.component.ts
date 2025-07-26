import { Component, ElementRef, Input } from '@angular/core';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../../commons/base';
import { Dimension, IFile, ImageFileValidation } from '../../../../../../commons/file-wrap';
import { isValidColor } from '../../../../../../utils/forms';
import { boolToNumberStr } from '../../../../../../utils/utils';
import { AreaType, Group } from '../../availability-dashboard.model';
import { AvailabilityDashboardConfigsBll } from '../availability-dashboard-configs.bll';

export interface ModalData {
  group: Group;
  bll: AvailabilityDashboardConfigsBll;
  editFlow?: boolean;
}

@Component({
  standalone: false,
  selector: 'app-create-or-update-modal',
  templateUrl: './create-or-update-modal.component.html',
  styleUrls: ['./create-or-update-modal.component.scss']
})
export class CreateOrUpdateModalComponent extends Base {

  @Input() data: ModalData;

  busy: boolean;

  readonly iconFileValidation: ImageFileValidation = {
    name: {},
    size: { max: 200 } // in KB
  };

  readonly imageBox: Dimension = { width: '150px', height: '100px' };

  readonly isAreaTypeDisabled = (x: AreaType) => {
    const id = x.AvailabilityGroupId;
    return id && id != `${this.group.AvailabilityGroupId}`;
  };

  private imageFile: IFile;

  get bll(): AvailabilityDashboardConfigsBll {
    return this.data.bll;
  }

  get group(): Group {
    return this.data.group;
  }

  get isEditFlow(): boolean {
    return this.data.editFlow;
  }

  get allAreaTypes(): AreaType[] {
    return this.bll.allAreaTypes;
  }

  get canSave(): boolean {
    return !this.busy && !!this.group.name && (!!this.imageFile?.file || (this.isEditFlow && !!this.group.iconImage));
  }

  constructor(private el: ElementRef) {
    super();
  }

  ngOnInit(): void {
    if (!this.group.areaTypes) {
      this.group.areaTypes = [];
    }
  }

  onLoad(file: IFile): void {
    this.imageFile = file;
  }

  close(): void {
    const event = new Event('close'); // positive flow
    event['data'] = this.group;
    this.el.nativeElement.dispatchEvent(event);
  }

  cancel(): void {
    const event = new Event('cancel'); // neutral flow
    this.el.nativeElement.dispatchEvent(event);
  }

  onSave(): void {
    this.busy = true;
    const formData = new FormData();
    let url = 'availability-dashboard/create-group';
    if (this.isEditFlow) {
      url = 'availability-dashboard/update-group';
      formData.append('AvailabilityGroupId', String(this.group.AvailabilityGroupId));
    }
    formData.append('name', this.group.name);
    const file = this.imageFile?.file;
    if (file) {
      formData.append('iconImage', file);
    }
    const color = this.group.color;
    if (color && isValidColor(color)) {
      formData.append('color', color);
    }
    formData.append('isActive', boolToNumberStr(this.group.isActive));
    const areaTypes = (this.group.areaTypes || []).join();
    formData.append('areaTypes', areaTypes);
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          this.close();
        },
        error: this.bll.errorFn
      }), 'updateGroupSub');
  }

}
