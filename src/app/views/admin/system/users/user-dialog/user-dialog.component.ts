import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ResizeSensor } from 'css-element-queries';
import { finalize, take } from 'rxjs';
import { AcceptType } from '../../../../../commons/accept-types';
import { Base } from '../../../../../commons/base';
import { FileWrapper, IFile, ImageFileValidation } from '../../../../../commons/file-wrap';
import {
  focusElement,
  getFileExtension,
  getFileNameWithoutExtension
} from '../../../../../utils/utils';
import { AcessTokenComponent } from '../../../../../views/modals/acess-token/acess-token.component';
import { UserDetailBll } from '../user-detail.bll';
import { UsersBll } from '../users.bll';
import { UserDetailVM, UserVM } from '../users.model';

interface DialogData {
  user: UserVM;
  bll: UsersBll;
  flow: 'readonly' | 'edit' | 'create';
  canUpdate: boolean;
  canManage: boolean;
}

@Component({
  standalone: false,
  selector: 'app-user-dialog',
  templateUrl: './user-dialog.component.html',
  styleUrls: ['./user-dialog.component.scss'],
  providers: [UserDetailBll]
})
export class UserDialogComponent extends Base implements OnInit {

  @ViewChild('fileInput') fileInput: ElementRef;

  isLoading: boolean = true;

  busy: boolean;

  form: FormGroup;

  dropIndicator: boolean;

  acceptTypes: string = AcceptType.Image;

  readonly imageFileValidation: ImageFileValidation = {
    name: {},
    size: { max: 500 } // in KB
  };

  private initialValues: any;

  private contentSize: number;

  private sensor: ResizeSensor;

  canCreateAccessToken: boolean = false;

  get maxSize(): number {
    return this.imageFileValidation.size?.max;
  }

  get profileImage(): string {
    return this.user.picture;
  }

  get picture(): string {
    return this.get('picture');
  }

  get hasImageType(): boolean {
    const picture = this.picture;
    return picture && picture.startsWith('data:image/');
  }

  get user(): any {
    return this.data.user;
  }

  get listBll(): UsersBll {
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
    const txt = 'User';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.user.username}`;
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

  get canManage(): boolean {
    return !this.isLoading && this.data.canManage;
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
    return this.contentSize < 437;
  }

  get imageUrl(): string {
    return `${this.bll.apiBase}user/picture?UserId=${this.user.id}`;
  }

  get image(): string {
    return this.hasImageType ? this.picture : this.imageUrl;
  }

  constructor(
    private dialogRef: MatDialogRef<UserDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    private bll: UserDetailBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    const content = document.getElementById('content');
    this.sensor = new ResizeSensor(content, () => {
      this.contentSize = content.clientWidth;
    });
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.createForm();
    this.bll.loadUserDetail(this.user.id);
    this.addSubscription(this.bll.user$.subscribe(() => {
      const user = this.bll.user;
      this.data.user = user;
      this.updateDetail(user);
    }));
    this.bll.storage.getAccessRole().then((access: any) => {
      const system = access.SYSTEM as string[];
      if (system?.includes('accessTokenCreate')) {
        this.canCreateAccessToken = true;
      }
    });
  }

  protected onDestroy(): void {
    if (this.sensor) {
      this.sensor.detach();
    }
    super.onDestroy();
  }

  private updateDetail(user: UserDetailVM): void {
    if (!this.form) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      const value = user[x];
      control.setValue(value);
    });

    this.storeValues(false);
  }

  private createForm(): void {
    const a = this.user as any;
    this.form = this.formBuilder.group({
      firstName: [a.firstName],
      lastName: [a.lastName],
      email: [a.email, Validators.required],
      typeId: [a.typeId],
      groupId: [a.groupId],
      status: [a.status],
      optIn: [a.optIn],
      unitOfTempInF: [a.unitOfTempInF],
      picture: [a.picture]
    });
    if (this.listBll.showEmergencyPersonnel) {
      const control = new FormControl(a.emergencyPersonnel);
      this.form.addControl('emergencyPersonnel', control);
    }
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
    this.dialogRef.close(this.user);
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
    let url = 'user/create-single-user';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'user/update-single-user';
      formData.append('UserId', this.user.id);
    }
    const groupId = this.get('groupId');
    formData.append('email', this.get('email'));
    formData.append('firstName', this.get('firstName'));
    formData.append('lastName', this.get('lastName'));
    formData.append('status', this.get('status'));
    formData.append('UserTypeId', this.get('typeId'));
    formData.append('UserGroupId', groupId || '');
    formData.append('optIn', this.get('optIn'));
    formData.append('unitOfTempInF', this.get('unitOfTempInF'));

    if (this.listBll.showEmergencyPersonnel) {
      formData.append('emergencyPersonnel', this.get('emergencyPersonnel') || '');
    }

    const picture = this.picture;
    if (!picture) {
      formData.append('picture', '');
    } else if (this.hasImageType) {
      formData.append('picture', picture);
    }

    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow ? 'Updated successfully' : `User "${this.user.username}" created`;
          this.listBll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.listBll.errorFn
      }), 'saveUserSub');
  }

  generateAccessToken(): void {
    this.bll.setUserAccessToken(this.user.id);
  }

  addFiles(event: any): void {
    this.stopEvent(event);
    this.clearFileInput();
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.click(event);
    }
  }

  // Clear the file input field to make sure the change event fire.
  private clearFileInput(): void {
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }
  }

  // At the drag drop area
  // (dragover)="onDragOverFile($event)"
  onDragOverFile(event: any): void {
    this.dropIndicator = true;
    this.stopEvent(event);
  }

  // At the drag drop area
  // (dragleave)="onDragLeaveFile($event)"
  onDragLeaveFile(event: any): void {
    this.dropIndicator = false;
    this.stopEvent(event);
  }

  // At the drag drop area
  // (drop)="onDropFile($event)"
  onDropFile(event: DragEvent): void {
    event.preventDefault();
    this.dropIndicator = false;
    const array = Array.from(event.dataTransfer.files);
    this.attachFiles(array);
  }

  // At the file input element
  // (change)="selectFiles($event)"
  selectFiles(event: any): void {
    const files = Array.from(event.target.files) as File[];
    this.attachFiles(files);
  }

  private attachFiles(array: File[]): void {
    const files = array.map((x: File) => new FileWrapper(x));
    if (!this.shouldUpload(files)) {
      return;
    }
    // Hanlde single file only
    const file = files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file.file);
    reader.onload = () => {
      const data = reader.result as string;
      const picture = this.getControl('picture');
      picture.setValue(data);
      picture.markAsDirty();
    };
  }

  private shouldUpload(files: IFile[]): boolean {
    if (this.busy) {
      this.failureMessage('Please wait to complete running operation.');
      return false;
    }
    if (!files?.length) {
      return false;
    }
    if (!this.validateFiles(files)) {
      return false;
    }
    return true;
  }

  private validateFiles(files: IFile[]): boolean {
    const types = this.acceptTypes.split(',');
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const extension = getFileExtension(file.name);
      if (!types.includes(file.type) && !types.includes(extension)) {
        this.dropIndicator = false;
        this.failureMessage(`The file ${file.name} is not a valid type of file.`);
        return false;
      }

      const name = getFileNameWithoutExtension(file.name);
      const length = name.length;
      const min = this.imageFileValidation.name?.min;
      const max = this.imageFileValidation.name?.max;
      if (min && length < min) {
        this.failureMessage(`File name should be at least ${min} characters long.`);
        return false;
      }
      if (max && length > max) {
        this.failureMessage(`File name should be at most ${max} characters long.`);
        return false;
      }

      const maxSize = this.maxSize;
      const fileSize = file.file.size / 1000; // converted to kilobyte (KB)
      if (fileSize > maxSize) {
        this.failureMessage(`Maximum file size ${maxSize} kilobyte (KB)`);
        return false;
      }
    }
    return true;
  }

  private failureMessage(message: string): void {
    this.bll.toast.showSnackbar(message);
  }

  addImage(event: any): void {
    this.addFiles(event);
  }

  clearImage(): void {
    const picture = this.getControl('picture');
    picture.setValue('');
    picture.markAsDirty();
  }

  viewAccessTokens(): void {
    this.dialog.open(AcessTokenComponent, {
      data: { UserId: this.user.id },
      width: '50%',
      maxWidth: '500px',
      minHeight: '500px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

}
