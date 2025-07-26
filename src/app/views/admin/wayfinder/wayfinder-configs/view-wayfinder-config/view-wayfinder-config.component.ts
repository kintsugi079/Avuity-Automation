import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { DataType, Property } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { WayfinderConfigDialogComponent } from '../wayfinder-config-dialog/wayfinder-config-dialog.component';
import { WayfinderConfigBll } from '../wayfinder-config.bll';
import { WayfinderConfigsBll } from '../wayfinder-configs.bll';
import { WayfinderConfigVM } from '../wayfinder-configs.model';

interface DialogData {
  config: WayfinderConfigVM;
  bll: WayfinderConfigsBll;
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-wayfinder-config',
  templateUrl: './view-wayfinder-config.component.html',
  styleUrls: ['./view-wayfinder-config.component.scss'],
  providers: [WayfinderConfigBll]
})
export class ViewWayfinderConfigComponent extends Base implements OnInit {

  DataType = DataType;

  isLoading: boolean;

  detail: Property[];

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get listBll(): WayfinderConfigsBll {
    return this.data.bll;
  }

  get config(): WayfinderConfigVM {
    return this.data.config;
  }

  get mapId(): string {
    return this.config.mapId;
  }

  get title(): string {
    const txt = 'Wayfinder Configuration';
    return `${txt} - ${this.configName}`;
  }

  get configName(): string {
    const id = this.mapId;
    const configs = this.bll.configs || [];
    return configs.find(x => x.MapId == id)?.mapName || id;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewWayfinderConfigComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private bll: WayfinderConfigBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.createDetail(this.config);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadConfigs();
    this.bll.loadDetail(this.mapId);
    this.addSubscription(this.bll.config$.subscribe((config: WayfinderConfigVM) => {
      this.data.config = config;
      this.updateDetail(config);
      this.isLoading = false;
    }));
    this.addSubscription(this.bll.configs$
      .subscribe((res: boolean) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.detail[0].value = this.configName;
      }));
  }

  private updateDetail(config: WayfinderConfigVM): void {
    if (!this.detail) {
      return;
    }
    this.detail.forEach(x => {
      const key = x.key;
      const value = config[key];
      if (key == 'mapId') {
        x.value = this.configName;
      } else if (key == 'logo') {
        x.value = this.getImageUrl(value);
      } else {
        x.value = value;
      }
    });
  }

  private getImageUrl(url: string): string {
    return url ? `${url}&ts=${Date.now()}` : url;
  }

  private createDetail(config: WayfinderConfigVM): void {
    const mapId = new Property('mapId', 'Map', config.mapId);
    const logo = new Property('logo', 'Logo', config.logo, DataType.Image);
    const bgColor = new Property('bgColor', 'Background Color', config.bgColor, DataType.Color);
    const buttonColor = new Property('buttonColor', 'Button Color', config.buttonColor, DataType.Color);
    const fontColor = new Property('fontColor', 'Font Color', config.fontColor, DataType.Color);
    const showResRooms = new Property('showResRooms', 'Show Reservable Rooms Buttons', config.showResRooms, DataType.Boolean);
    const showCapacity = new Property('showCapacity', 'Show Capacity Buttons', config.showCapacity, DataType.Boolean);
    const showAmenities = new Property('showAmenities', 'Show Amenities Buttons', config.showAmenities, DataType.Boolean);
    const showAreaTypes = new Property('showAreaTypes', 'Show Area Types Buttons', config.showAreaTypes, DataType.Boolean);
    this.detail = [
      mapId, logo, bgColor, buttonColor, fontColor,
      showResRooms, showCapacity, showAmenities, showAreaTypes
    ];
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.config);
  }

  onEdit(): void {
    this.editConfig(this.config);
  }

  private editConfig(a: WayfinderConfigVM): void {
    const config = copy(a);
    const data = {
      config,
      bll: this.listBll,
      flow: 'edit',
      canUpdate: this.canUpdate
    };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const isEditFlow = data.flow == 'edit';
    const dialog = this.dialog.open(WayfinderConfigDialogComponent, {
      data,
      width: '65%',
      height: isEditFlow ? '98%' : undefined,
      minWidth: '300px',
      maxWidth: '98%',
      maxHeight: '98%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: WayfinderConfigVM) => {
        if (!result) {
          return;
        }
        this.bll.loadDetail(result.mapId);
        this.listBll.loadConfigs();
      });
  }

}
