import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { IFile, ImageFileValidation } from '../../../../../commons/file-wrap';
import { copy } from '../../../../../utils/copy';
import { boolToNumberStr, focusElement, toBoolean } from '../../../../../utils/utils';
import { CopyWayfinderConfigComponent } from '../copy-wayfinder-config/copy-wayfinder-config.component';
import { WayfinderConfigBll } from '../wayfinder-config.bll';
import { WayfinderConfigsBll } from '../wayfinder-configs.bll';
import { WayfinderConfigVM } from '../wayfinder-configs.model';

interface DialogData {
  config: WayfinderConfigVM;
  flow: 'readonly' | 'edit' | 'create';
  readonly bll: WayfinderConfigsBll;
  readonly canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-wayfinder-config-dialog',
  templateUrl: './wayfinder-config-dialog.component.html',
  styleUrls: ['./wayfinder-config-dialog.component.scss'],
  providers: [WayfinderConfigBll]
})
export class WayfinderConfigDialogComponent extends Base implements OnInit {

  isLoading: boolean;

  busy: boolean;

  form: FormGroup;

  readonly logoFileValidation: ImageFileValidation = {
    size: { max: 200 }, // in KB
  };

  private imageFile: IFile;

  private initialValues: any;

  private readonly bools: string[] = [
    'showResRooms',
    'showCapacity',
    'showAmenities',
    'showAreaTypes'
  ];

  get config(): WayfinderConfigVM {
    return this.data.config;
  }

  get listBll(): WayfinderConfigsBll {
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
    const txt = 'Wayfinder Configuration';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.configName}`;
  }

  get configName(): string {
    const id = this.config.mapId;
    const configs = this.bll.configs || [];
    return configs.find(x => x.MapId == id)?.mapName || id;
  }

  get isOperationRunning(): boolean {
    return this.busy || this.isLoading;
  }

  get canCopy(): boolean {
    return this.data.canUpdate;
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

  constructor(
    private dialogRef: MatDialogRef<WayfinderConfigDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public bll: WayfinderConfigBll,
    private formBuilder: FormBuilder,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.createForm();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    const creationFlow = this.isCreationFlow;
    this.bll.loadConfigs(true, creationFlow);
    if (creationFlow) {
      return;
    }
    this.bll.loadDetail(this.config.mapId);
    this.addSubscription(this.bll.config$.subscribe((config: WayfinderConfigVM) => {
      this.data.config = config;
      this.updateForm(config);
    }));
  }

  private updateForm(config: WayfinderConfigVM): void {
    if (!this.form) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      let value = config[x];
      if (this.bools.includes(x)) {
        value = toBoolean(value);
      } else if (x == 'upload') {
        value = this.getImageUrl(config.logo);
      }
      control.setValue(value);
    });
    this.storeValues(false);
  }

  private getImageUrl(url: string): string {
    return url ? `${url}&ts=${Date.now()}` : url;
  }

  private createForm(): void {
    const a = this.config;
    this.form = this.formBuilder.group({
      mapId: [a.mapId, Validators.required],
      bgColor: [a.bgColor, Validators.required],
      buttonColor: [a.buttonColor, Validators.required],
      fontColor: [a.fontColor, Validators.required],
      showResRooms: [toBoolean(a.showResRooms)],
      showCapacity: [toBoolean(a.showCapacity)],
      showAmenities: [toBoolean(a.showAmenities)],
      showAreaTypes: [toBoolean(a.showAreaTypes)],
      upload: this.isCreationFlow ? [a.logo, Validators.required] : [a.logo]
    });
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

  onLoad(file: IFile): void {
    this.imageFile = file;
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
    if (this.imageFile) {
      this.imageFile.clear();
    }
  }

  onSave(): void {
    this.busy = true;
    let url = 'way-finder/create-way-finder';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'way-finder/update-way-finder';
    }
    formData.append('MapId', this.get('mapId'));
    formData.append('bgColor', this.get('bgColor') || '');
    formData.append('buttonColor', this.get('buttonColor') || '');
    formData.append('fontColor', this.get('fontColor') || '');
    formData.append('showResRooms', boolToNumberStr(this.get('showResRooms')));
    formData.append('showCapacity', boolToNumberStr(this.get('showCapacity')));
    formData.append('showAmenities', boolToNumberStr(this.get('showAmenities')));
    formData.append('showAreaTypes', boolToNumberStr(this.get('showAreaTypes')));

    const file = this.imageFile?.file;
    if (file) {
      formData.append('upload', file);
    }

    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow
            ? 'Updated successfully'
            : 'Created successfully';
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.bll.errorFn
      }), 'saveConfigSub');
  }

  copyConfig(event?: any): void {
    this.stopEvent(event);
    const config = copy(this.config);
    const data = { config, bll: this.bll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    let dialog: MatDialogRef<any>;
    dialog = this.dialog.open(CopyWayfinderConfigComponent, {
      data,
      width: '55%',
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
