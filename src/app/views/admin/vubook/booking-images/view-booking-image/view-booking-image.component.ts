import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { Property } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { evaluate } from '../../../../../utils/utils';
import { BookingImageDialogComponent } from '../booking-image-dialog/booking-image-dialog.component';
import { BookingImageBll } from '../booking-image.bll';
import { BookingImagesBll } from '../booking-images.bll';
import { BookingImageDetailVM } from '../booking-images.model';

interface DialogData {
  config: BookingImageDetailVM;
  readonly bll: BookingImagesBll;
  readonly canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-booking-image',
  templateUrl: './view-booking-image.component.html',
  styleUrls: ['./view-booking-image.component.scss'],
  providers: [BookingImageBll]
})
export class ViewBookingImageComponent extends Base implements OnInit {

  isLoading: boolean;

  detail: Property[];

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get listBll(): BookingImagesBll {
    return this.data.bll;
  }

  get config(): BookingImageDetailVM {
    return this.data.config;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get canUpdate(): boolean {
    return this.data.canUpdate;
  }

  get bgImageUrl(): string | undefined {
    return this.config?.bgImage;
  }

  get logoImageUrl(): string | undefined {
    return this.config?.logoImage;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewBookingImageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private bll: BookingImageBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.createDetail();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.setConfig(this.config);
    this.bll.updateDetail();
    this.bll.loadDetail();
    this.addSubscription(this.bll.config$.subscribe(conf => {
      const ts = Date.now();
      conf.bgImage = `${conf.bgImage}&ts=${ts}`;
      conf.logoImage = `${conf.logoImage}&ts=${ts}`;
      this.data.config = conf;
      this.updateDetail(conf);
    }));
  }

  private updateDetail(config: BookingImageDetailVM): void {
    if (!this.detail) {
      return;
    }
    this.detail.forEach(x => {
      const value = config[x.key];
      x.value = evaluate(value);
    });
  }

  private createDetail(): void {
    const a = this.config;
    const location = new Property('location', 'Location', a.location);
    const building = new Property('building', 'Building', a.building);
    const floor = new Property('floor', 'Floor', a.floor);
    const area = new Property('area', 'Area', a.area);
    this.detail = [location, building, floor, area];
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

  private editConfig(a: BookingImageDetailVM): void {
    const config = copy(a);
    const data = { config, bll: this.listBll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(BookingImageDialogComponent, {
      data: data,
      width: '70%',
      minWidth: '300px',
      maxWidth: '98%',
      maxHeight: '98%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: BookingImageDetailVM) => {
        if (!result) {
          return;
        }
        this.bll.loadDetail(result);
        this.listBll.loadConfigs();
      });
  }

}
