import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { DeviceService } from '../../../services/device/device.service';
import { CreateGroupBll } from './create-group.bll';

@Component({
  standalone: true,
  selector: 'app-create-group',
  templateUrl: './create-group.page.html',
  styleUrls: ['./create-group.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    TranslateModule
  ],
  providers: [CreateGroupBll]
})
export class CreateGroupPage implements OnInit {

  isMobileDevice: boolean;
  groupForm!: FormGroup;
  isLoading$: Observable<boolean>;
  isCreated$: Observable<boolean>;
  isSearching$: Observable<boolean>;
  peopleList$: Observable<any>;
  name: string
  members = [];

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  constructor(
    private modalController: ModalController,
    private formBuilder: FormBuilder,
    private device: DeviceService,
    public bll: CreateGroupBll
  ) {
    this.isMobileDevice = this.device.isMobile();
    this.createForm()
  }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$;
    this.peopleList$ = this.bll.peopleList$;
    this.isSearching$ = this.bll.isSearching$;
    this.initCreate()
  }

  initCreate() {
    this.bll.getPeopleList(this.members);
  }

  private createForm(): void {
    this.groupForm = this.formBuilder.group({
      groupName: ['', [Validators.required]]
    });
  }

  onCreateGroupClicked() {
    this.bll.createGroup(this.groupForm.get('groupName').value)
    this.isCreated$ = this.bll.isCreated$;
    this.groupForm.controls['groupName'].disable()
  }

  search(e) {
    if (e == '') {
      this.bll.searchUsers('')
    } else {
      this.bll.searchUsers(e)
    }
  }

  addMember(member) {
    this.bll.addMember(member)
    //this.bll.searchUsers('');
    this.name = ''
  }

  removeMember(member) {
    this.bll.removeMember(member)
    //this.bll.searchUsers('');
    this.name = ''
  }

  closeModal() {
    this.modalController.dismiss();
  }

  //#endregion FORM GETTERS


}

