import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { IonicModule, ModalController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { Observable, take } from 'rxjs';
import { DeviceService } from '../../../services/device/device.service';
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { EditGroupBll } from './edit-group.bll';

@Component({
  standalone: true,
  selector: 'app-edit-group',
  templateUrl: './edit-group.page.html',
  styleUrls: ['./edit-group.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatDialogModule,
    TranslateModule
  ],
  providers: [EditGroupBll]
})
export class EditGroupPage implements OnInit {

  @Input() group: any;
  isMobileDevice: boolean;
  groupForm!: FormGroup;
  isLoading$: Observable<boolean>;
  isSearching$: Observable<boolean>;
  peopleList$: Observable<any>;
  name: string

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  constructor(
    private modalController: ModalController,
    public bll: EditGroupBll,
    private formBuilder: FormBuilder,
    private device: DeviceService,
    private dialog: MatDialog
  ) {
    this.isMobileDevice = this.device.isMobile();
    this.createForm()
  }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$;
    this.peopleList$ = this.bll.peopleList$;
    this.isSearching$ = this.bll.isSearching$;
    this.groupForm.get('groupName').setValue(this.group.GroupName)
    this.initEdit()
  }

  initEdit() {
    this.bll.getPeopleList(this.group.members);
  }

  private createForm(): void {
    this.groupForm = this.formBuilder.group({
      groupName: ['', [Validators.required]]
    });
  }

  onDeleteGroup() {

    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Group',
      question: `Are you sure you want to delete group <strong>${this.group.GroupName}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteGroup(this.group.GroupId, this.modalController);
      });

  }

  onUpdateGroupName() {
    this.bll.updateGroup(this.groupForm.get('groupName').value, this.group.GroupId)
  }

  search(e) {
    if (e == '') {
      this.bll.searchUsers('')
    } else {
      this.bll.searchUsers(e)
    }
  }

  addMember(member) {
    this.bll.addMember(member, this.group.GroupId);
    this.name = '';
    this.bll.searchUsers('');
  }

  removeMember(member) {
    this.bll.removeMember(member, this.group.GroupId);
    this.name = '';
    this.bll.searchUsers('');
  }

  closeModal() {
    this.modalController.dismiss();
  }

  //#endregion FORM GETTERS


}

