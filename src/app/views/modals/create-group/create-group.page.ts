import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { Observable } from 'rxjs';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';
import { CreateGroupBll } from './create-group.bll';

@Component({
  standalone: false,
  selector: 'app-create-group',
  templateUrl: './create-group.page.html',
  styleUrls: ['./create-group.page.scss'],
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
    return this.storage.baseUrl;
  }

  constructor(
    private modalController: ModalController,
    public bll: CreateGroupBll,
    private formBuilder: FormBuilder,
    private storage: StorageService,
    private device: DeviceService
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

