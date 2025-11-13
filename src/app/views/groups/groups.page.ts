import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { take } from 'rxjs';
import { BasePage } from '../../commons/base.page';
import { DeviceService } from '../../services/device/device.service';
import { CreateGroupPage } from '../modals/create-group/create-group.page';
import { EditGroupPage } from '../modals/edit-group/edit-group.page';
import { ViewGroupMembersPage } from '../modals/view-group-members/view-group-members.page';
import { GroupsBll } from './groups.bll';
import { Group } from './groups.model';

@Component({
  standalone: true,
  selector: 'app-groups',
  templateUrl: './groups.page.html',
  styleUrls: ['./groups.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    TranslateModule
  ],
  providers: [GroupsBll]
})
export class GroupsPage extends BasePage implements OnInit {

  @Input() group: any;

  isMobileDevice: boolean;

  isLoading: boolean;

  members: any[];

  groupId: string;

  groupName: string;

  showMembersView: boolean = false;

  groups: Group[] = [];

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  constructor(
    public bll: GroupsBll,
    private device: DeviceService,
    private modalController: ModalController
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.groups$.subscribe(x => this.groups = x));
    this.initGroups();
  }

  private initGroups(): void {
    this.bll.loadGroupsData();
  }

  showMembers(group: any): void {
    this.groupId = group.GroupId;
    this.groupName = group.GroupName;
    this.members = group.members;
    this.members = [...new Set(this.members)];
    this.showMembersView = true;
  }

  closeMembersView(): void {
    this.showMembersView = false;
  }

  async removeMember(member: any) {
    const formData = new FormData();
    formData.append('UserId', member.UserId);
    let url: string = `group/remove-member`;
    if (this.groupId) {
      url += `?GroupId=${this.groupId}`;
      this.bll.api.post(url, formData).pipe(take(1)).subscribe((res) => {
        if (res.statusCode == 200) {
          this.members = this.members.filter(m => m.UserId !== member.UserId);
          this.bll.toast.presentToast('Community.groups.popup.messages.user-removed', 2000, 'success');
          this.initGroups();
        }
      })
    } else {
      this.bll.toast.presentToast('Community.groups.messages.group-not-exist');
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

  async editGroup(group: any) {
    const modal = await this.modalController.create({
      component: EditGroupPage,
      cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h' : 'sc-ion-modal-ga-web',
      componentProps: { group }
    });
    modal.onDidDismiss().then(() => {
      this.initGroups();
    });
    await modal.present();
  }

  async viewGroupMembers(group: any) {
    const modal = await this.modalController.create({
      component: ViewGroupMembersPage,
      cssClass: this.isMobileDevice ? 'sc-ion-modal-md-h' : '',
      componentProps: { group }
    });
    modal.onDidDismiss().then(() => {
      this.initGroups();
    });
    await modal.present();
  }

}
