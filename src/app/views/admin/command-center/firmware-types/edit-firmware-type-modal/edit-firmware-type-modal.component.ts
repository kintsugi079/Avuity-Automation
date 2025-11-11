import { CommonModule } from '@angular/common';
import { HttpStatusCode } from '@angular/common/http';
import { Component, ElementRef, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatRadioModule } from '@angular/material/radio';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { isNullOrWhitespace } from '../../../../../utils/utils';
import { SingleSelectComponent } from '../../../../../views/shared/fields/single-select/single-select.component';
import { FirmwareTypesBll } from '../firmware-types.bll';
import { Client, DeviceType, FirmwareType } from '../firmware-types.model';

export interface ModalData {
  type: FirmwareType;
  bll: FirmwareTypesBll;
  flow: 'edit' | 'create';
}

@Component({
  standalone: true,
  selector: 'app-edit-firmware-type-modal',
  templateUrl: './edit-firmware-type-modal.component.html',
  styleUrls: ['./edit-firmware-type-modal.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatProgressBarModule,
    MatRadioModule,
    SingleSelectComponent,
    DirectivesModule
  ]
})
export class EditFirmwareTypeModalComponent extends Base implements OnInit {

  @Input() data: ModalData;

  deviceTypes: string[];

  busy: boolean;

  device: DeviceType; // firmware device type

  name: string; // firmware type

  client: string; // firmware client id

  desc: string; // firmware type description

  get element(): HTMLElement {
    return this.el.nativeElement;
  }

  get bll(): FirmwareTypesBll {
    return this.data.bll;
  }

  get type(): FirmwareType {
    return this.data.type;
  }

  get isEditFlow(): boolean {
    return this.data.flow == 'edit';
  }

  get deviceType(): DeviceType | undefined {
    return this.type?.DeviceType;
  }

  get clientId(): string | undefined {
    return this.type?.ClientId;
  }

  get firmwareTypeId(): string {
    return this.type?.FirmwareTypeId;
  }

  get firmwareType(): string | undefined {
    return this.type?.FirmwareType;
  }

  get description(): string | undefined {
    return this.type?.Description;
  }

  get isGateway(): boolean {
    return this.device == DeviceType.Gateway;
  }

  get isSensor(): boolean {
    return this.device == DeviceType.Sensor;
  }

  get canSave(): boolean {
    const canSave = !this.busy && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    if (this.isGateway) {
      return !!this.client;
    }
    if (this.isSensor) {
      return !isNullOrWhitespace(this.name)
    }
  }

  get dirty(): boolean {
    if (this.isGateway) {
      return this.clientId != this.client || this.description != this.desc;
    }
    if (this.isSensor) {
      return this.firmwareType != this.name || this.description != this.desc;
    }
  }

  get firmwareTypes(): FirmwareType[] {
    return this.bll.firmwareTypes || [];
  }

  get clients(): Client[] {
    return this.bll.clients;
  }

  readonly isClientDisabled = (c: Client) => {
    return this.isGateway && !!this.firmwareTypes.find(x => x.ClientId == c.ClientId);
  };

  constructor(
    private el: ElementRef,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.deviceTypes = Object.values(DeviceType);
    this.device = this.deviceType;
    this.client = this.clientId;
    this.name = this.firmwareType;
    this.desc = this.description;
  }

  close(): void {
    const event = new Event('close'); // positive flow
    event['data'] = this.data;
    this.element.dispatchEvent(event);
  }

  cancel(): void {
    const event = new Event('cancel'); // negative flow
    this.element.dispatchEvent(event);
  }

  onEnter(): void {
    this.save();
  }

  onSave(): void {
    this.save();
  }

  private save(): void {
    this.busy = true;
    const url = 'firmware-management/create-update-firmware-type';
    const formData = new FormData();
    if (this.isEditFlow) {
      formData.append('FirmwareTypeId', `${this.firmwareTypeId}`);
    }
    if (this.isGateway) {
      formData.append('ClientId', this.client);
    } else if (this.isSensor) {
      formData.append('FirmwareType', this.name);
    }
    formData.append('DeviceType', this.device);
    formData.append('Description', this.desc);
    this.addSubscription(this.api.post(url, formData, true)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: (res: any) => {
          if (!this.isEditFlow && res?.data) {
            this.type.FirmwareTypeId = String(res.data.FirmwareTypeId);
          }
          this.close();
        },
        error: (error: any) => {
          switch (error.status) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            case HttpStatusCode.Unauthorized:
            case HttpStatusCode.Forbidden:
              this.cancel();
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'updateFirmwareTypeSub');
  }

}
