import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../commons/base';
import { ApiService } from '../../../../services/api/api.service';
import { ToastService } from '../../../../services/toast/toast.service';
import { ColorComponent } from '../../../../views/shared/fields/color/color.component';
import { SingleSelectComponent } from '../../../../views/shared/fields/single-select/single-select.component';
import { GymOccupancyConfigsBll } from '../gym-occupancy-configs.bll';
import { GymConfig, OccupancyMap } from '../gym-occupancy-configs.model';

export interface ModalData {
  readonly config: GymConfig;
  readonly bll: GymOccupancyConfigsBll;
  readonly editFlow?: boolean;
}

@Component({
  standalone: true,
  selector: 'create-or-update-modal',
  templateUrl: './create-or-update-modal.component.html',
  styleUrls: ['./create-or-update-modal.component.scss'],
  imports: [
    CommonModule,
    MatButtonModule,
    MatProgressBarModule,
    SingleSelectComponent,
    ColorComponent
  ],
})
export class CreateOrUpdateModalComponent extends Base implements OnInit {

  @Input() data: ModalData;

  mapId: string;

  bgColor: string;

  fontColor: string;

  busy: boolean;

  get bll(): GymOccupancyConfigsBll {
    return this.data.bll;
  }

  get config(): GymConfig {
    return this.data.config;
  }

  get maps(): OccupancyMap[] {
    return this.bll.maps;
  }

  get isEditFlow(): boolean {
    return this.data.editFlow;
  }

  get canSave(): boolean {
    const canSave = !this.busy && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    return !!this.mapId && !!this.bgColor && !!this.fontColor;
  }

  get dirty(): boolean {
    const config = this.config;
    return this.mapId != config.MapId
      || this.bgColor != config.bgColor
      || this.fontColor != config.fontColor;
  }

  get headerStyle(): any {
    const style = {};
    style['background-color'] = this.bgColor;
    style['color'] = this.fontColor;
    return style;
  }

  get map(): OccupancyMap | undefined {
    const mapId = this.mapId;
    return mapId ? this.maps.find(x => x.MapId == mapId) : undefined;
  }

  get mapName(): string | undefined {
    return this.map?.mapName;
  }

  get displayName(): string {
    return `${this.config.MapId} - ${this.config.floorName}`;
  }

  get previewText(): string {
    return this.mapName || (this.isEditFlow ? this.displayName : 'Title');
  }

  constructor(
    private el: ElementRef,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    const config = this.config;
    this.mapId = config.MapId;
    const bgColor = config.bgColor;
    const fontColor = config.fontColor;
    this.bgColor = this.isEditFlow ? bgColor : (bgColor || '#ffffff');
    this.fontColor = this.isEditFlow ? fontColor : (fontColor || '#888888');
  }

  close(): void {
    const event = new Event('close'); // positive flow
    event['data'] = this.config;
    this.el.nativeElement.dispatchEvent(event);
  }

  cancel(): void {
    const event = new Event('cancel'); // neutral flow
    this.el.nativeElement.dispatchEvent(event);
  }

  onSave(): void {
    this.busy = true;
    const formData = new FormData();
    formData.append('MapId', this.mapId);
    formData.append('bgColor', this.bgColor);
    formData.append('fontColor', this.fontColor);
    const url = 'gym-occupancy-config/create-update';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          this.close();
        },
        error: (error: any) => {
          switch (error.status) {
            case 400:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'updateConfigSub');
  }

}
