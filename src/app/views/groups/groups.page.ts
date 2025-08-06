import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Observable, take } from 'rxjs';
import { ApiService } from '../../services/api/api.service';
import { DeviceService } from '../../services/device/device.service';
import { StorageService } from '../../services/storage/storage.service';
import { ToastService } from '../../services/toast/toast.service';
import { CreateGroupPage } from '../modals/create-group/create-group.page';
import { EditGroupPage } from '../modals/edit-group/edit-group.page';
import { ViewGroupMembersPage } from '../modals/view-group-members/view-group-members.page';
import { GroupsBll } from './groups.bll';
import { group } from './groups.model';

@Component({
  standalone: false,
  selector: 'app-groups',
  templateUrl: './groups.page.html',
  styleUrls: ['./groups.page.scss'],
  providers: [GroupsBll]
})
export class GroupsPage implements OnInit {

  @Input() group;
  isMobileDevice: boolean;
  isLoading$: Observable<boolean>;
  groupId
  members;
  groupName;
  showMembersView: boolean = false;
  groups$: Observable<group[]>;

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(
    private device: DeviceService,
    private storage: StorageService,
    private modalController: ModalController,
    private api: ApiService,
    private toast: ToastService,
    public bll: GroupsBll
  ) {
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$;
    this.groups$ = this.bll.groups$;
    this.initGroups();
  }

  private initGroups(): void {
    this.bll.getGroupsData();
  }

  showMembers(group) {
    this.groupId = group.GroupId;
    this.groupName = group.GroupName;
    this.members = group.members;
    this.members = [...new Set(this.members)];
    this.showMembersView = true;
  }

  closeMembersView() {
    this.showMembersView = false;
  }

  public async removeMember(member) {
    const formData = new FormData();
    formData.append('UserId', member.UserId);
    let url: string = `group/remove-member`;
    if (this.groupId) {
      url += `?GroupId=${this.groupId}`;
      this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
        if (res.statusCode == 200) {
          this.members = this.members.filter(m => m.UserId !== member.UserId);
          this.toast.presentToast('Community.groups.popup.messages.user-removed', 2000, 'success');
          this.initGroups();
        }
      })
    } else {
      this.toast.presentToast('Community.groups.messages.group-not-exist', 2000);
    }
  }

  async createGroup() {
    const modal = await this.modalController.create({
      component: CreateGroupPage,
      cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h' : 'sc-ion-modal-ga-web',
      componentProps: {}
    });
    modal.onDidDismiss().then(() => {
      this.initGroups();
    });
    await modal.present();
  }

  async editGroup(Group) {
    const modal = await this.modalController.create({
      component: EditGroupPage,
      cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h' : 'sc-ion-modal-ga-web',
      componentProps: {
        group: Group
      }
    });
    modal.onDidDismiss().then(() => {
      this.initGroups();
    });
    await modal.present();
  }

  async viewGroupMembers(Group) {
    const modal = await this.modalController.create({
      component: ViewGroupMembersPage,
      cssClass: this.isMobileDevice ? "sc-ion-modal-md-h" : "",
      componentProps: {
        group: Group
      }
    });
    modal.onDidDismiss().then(() => {
      this.initGroups();
    });
    await modal.present();
  }

}
