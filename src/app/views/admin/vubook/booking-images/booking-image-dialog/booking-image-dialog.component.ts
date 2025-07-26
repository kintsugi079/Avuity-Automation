import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ResizeSensor } from 'css-element-queries';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { Dimension, IFile, ImageFileValidation } from '../../../../../commons/file-wrap';
import { ApiService } from '../../../../../services/api/api.service';
import { focusElement } from '../../../../../utils/utils';
import { BookingImageBll } from '../booking-image.bll';
import { BookingImagesBll } from '../booking-images.bll';
import { BookingImageDetailVM } from '../booking-images.model';

interface DialogData {
  config: BookingImageDetailVM;
  flow: 'readonly' | 'edit' | 'create';
  readonly bll: BookingImagesBll;
  readonly canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-booking-image-dialog',
  templateUrl: './booking-image-dialog.component.html',
  styleUrls: ['./booking-image-dialog.component.scss'],
  providers: [BookingImageBll]
})
export class BookingImageDialogComponent extends Base implements OnInit {

  isLoading: boolean;

  busy: boolean;

  form: FormGroup;

  readonly bgImageFileValidation: ImageFileValidation = {
    dimension: {
      min: {
        width: 100,
        height: 100
      },
      max: {
        width: 1024,
        height: 768
      }
    } // in px
  };

  readonly logoFileValidation: ImageFileValidation = {
    size: { max: 200 } // in KB
  };

  readonly imageBox: Dimension = { width: '150px', height: '100px' };

  private bgImage: IFile;

  private logoImage: IFile;

  private initialValues: any;

  private contentSize: number;

  private sensor: ResizeSensor;

  get config(): BookingImageDetailVM {
    return this.data.config;
  }

  get listBll(): BookingImagesBll {
    return this.data.bll;
  }

  get flow(): string {
    return this.data.flow;
  }

  get isViewOnly(): boolean {
    return !this.isEditFlow && !this.isCreationFlow;
  }

  get isEditFlow(): boolean {
    return this.flow == 'edit';
  }

  get isCreationFlow(): boolean {
    return this.flow == 'create';
  }

  get title(): string {
    const txt = 'Image Configuration';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt}`;
  }

  get isOperationRunning(): boolean {
    return this.busy || this.isLoading;
  }

  get canReset(): boolean {
    return this.dirty;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
  }

  get canSave(): boolean {
    const canSave = !this.isOperationRunning && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    return this.form.valid;
  }

  get dirty(): boolean {
    return this.form.dirty;
  }

  get isSmallScreen(): boolean {
    return this.contentSize < 400;
  }

  get singleColumn(): boolean {
    return this.isSmallScreen;
  }

  constructor(
    private dialogRef: MatDialogRef<BookingImageDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    public bll: BookingImageBll,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    const content = document.getElementById('content');
    this.sensor = new ResizeSensor(content, () => {
      this.contentSize = content.clientWidth;
    });
    this.createForm();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.listBll.assets$.subscribe((res: any[]) => {
      this.bll.setAssets(res);
    }));
    if (this.isCreationFlow) {
      return;
    }
    this.bll.setConfig(this.config);
    this.bll.updateDetail(true);
    this.bll.loadDetail();
    this.addSubscription(this.bll.config$.subscribe(conf => {
      this.data.config = conf;
      this.updateForm(conf);
    }));
  }

  protected onDestroy(): void {
    if (this.sensor) {
      this.sensor.detach();
    }
    super.onDestroy();
  }

  private updateForm(image: BookingImageDetailVM): void {
    if (!this.form) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      const value = image[x];
      control.setValue(value);
    });
    this.storeValues(false);
  }

  private createForm(): void {
    const a = this.config;
    this.form = this.formBuilder.group({
      locationId: [a.locationId],
      buildingId: [a.buildingId],
      floorId: [a.floorId],
      areaId: [a.areaId],
      bgImage: [a.bgImage, Validators.required],
      logoImage: [a.logoImage, Validators.required]
    });
    this.bll.setForm(this.form);
    this.storeValues();
    if (this.isViewOnly) {
      this.form.disable({ emitEvent: false });
    }
  }

  private storeValues(pristine: boolean = true): void {
    this.initialValues = this.form.value;
    if (pristine) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      if (control.disabled) {
        this.initialValues[x] = control.value;
      }
    });
  }

  onLoad(file: IFile, key: string): void {
    this[key] = file;
  }

  getImage(key: string): string | undefined {
    return this.config && this.config[key];
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  get(key: string): any {
    return this.getControl(key).value;
  }

  showHint(key: string): boolean {
    return !this.get(key);
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.config);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    focusElement('focusField');
  }

  onReset(): void {
    this.form.reset(this.initialValues);
  }

  onSave(): void {
    this.busy = true;
    let url = 'vubook/create-booking-image';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'vubook/update-booking-image';
      url = `${url}?LocationId=${this.config.locationId || ''}`;
      url = `${url}&BuildingId=${this.config.buildingId || ''}`;
      url = `${url}&FloorId=${this.config.floorId || ''}`;
      url = `${url}&AreaId=${this.config.areaId || ''}`;
    }
    const location = this.get('locationId') || '';
    const building = this.get('buildingId') || '';
    const floor = this.get('floorId') || '';
    const area = this.get('areaId') || '';
    const bg = this.bgImage?.file
    const logo = this.logoImage?.file;

    formData.append('LocationId', location);
    formData.append('BuildingId', building);
    formData.append('FloorId', floor);
    formData.append('AreaId', area);
    bg && formData.append('bgUpload', bg);
    logo && formData.append('logoUpload', logo);

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: any = this.isEditFlow
            ? 'Updated successfully'
            : 'Created successfully';
          this.listBll.toast.showSnackbar({ message, panelClass: 'success' });
          this.config.locationId = location;
          this.config.buildingId = building;
          this.config.floorId = floor;
          this.config.areaId = area;
          this.close();
        },
        error: this.listBll.errorFn
      }), 'saveBookingImageSub');
  }

}
