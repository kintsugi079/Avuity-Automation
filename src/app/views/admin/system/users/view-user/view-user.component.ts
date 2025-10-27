import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { BaseMoment } from '../../../../../commons/base.moment';
import { DataType, Property } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { evaluate } from '../../../../../utils/utils';
import { AccessTokenComponent } from '../../../../../views/modals/access-token/access-token.component';
import { UserDetailBll } from '../user-detail.bll';
import { UserDialogComponent } from '../user-dialog/user-dialog.component';
import { UsersBll } from '../users.bll';
import { UserVM } from '../users.model';

interface DialogData {
  user: UserVM;
  bll: UsersBll;
  canUpdate: boolean;
  canManage: boolean;
}

@Component({
  standalone: false,
  selector: 'app-user',
  templateUrl: './view-user.component.html',
  styleUrls: ['./view-user.component.scss'],
  providers: [UserDetailBll]
})
export class ViewUserComponent extends BaseMoment implements OnInit {

  isLoading: boolean = true;

  detail: Property[];

  canCreateAccessToken: boolean = false;

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get listBll(): UsersBll {
    return this.data.bll;
  }

  get user(): UserVM {
    return this.data.user;
  }

  get title(): string {
    const txt = 'User';
    return `${txt} - ${this.user.username}`;
  }

  get picture(): string {
    return (this.user as any).picture;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get canUpdate(): boolean {
    return !this.isOperationRunning && this.data.canUpdate;
  }

  get canManage(): boolean {
    return !this.isOperationRunning && this.data.canManage;
  }

  get imageUrl(): string {
    return `${this.bll.apiBase}user/picture?UserId=${this.user.id}`;
  }

  get hasImageType(): boolean {
    const picture = this.picture;
    return picture && picture.startsWith('data:image/');
  }

  get image(): string {
    return this.hasImageType ? this.picture : this.imageUrl;
  }

  get isInternal(): boolean {
    return (this.user as any)?.utype === 'internal';
  }

  constructor(
    private dialogRef: MatDialogRef<ViewUserComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private bll: UserDetailBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.bll.storage.getAccessRole().then((access: any) => {
      const system = access.SYSTEM as string[];
      if (system?.includes('accessTokenCreate')) {
        this.canCreateAccessToken = true;
      }
      this.createDetail(this.user);
    });

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadUserDetail(this.user.id);
    this.addSubscription(this.bll.user$.subscribe(() => {
      const user = this.bll.user;
      this.data.user = user;
      this.updateDetail(user);
    }));

  }

  private updateDetail(param: UserVM): void {
    if (!this.detail) {
      return;
    }
    this.detail.forEach(x => {
      const key = x.key;
      const value = param[key];
      if (key == 'picture') {
        x.value = value;
        return;
      }
      if (key == 'optIn') {
        x.value = this.getOptIn(value);
      } else if (key == 'unitOfTempInF') {
        x.value = this.getUnitOfTemp(value);
      } else if (key == 'lastLogin') {
        x.value = this.getLastLogin(value);
      } else if (key == 'status') {
        x.value = this.getStatus(value);
      } else if (key == 'emergencyPersonnel') {
        x.value = this.getEmergencyPersonnel(value);
      } else {
        x.value = evaluate(value);
      }
    });
  }

  private createDetail(user: any): void {
    const username = new Property('username', 'Username', user.username);
    const firstName = new Property('firstName', 'First Name', user.firstName);
    const lastName = new Property('lastName', 'Last Name', user.lastName);
    const company = new Property('company', 'Company', user.company);
    const email = new Property('email', 'Email', user.email);
    const role = new Property('role', 'User Role', user.role);
    const emergencyPersonnel = new Property('emergencyPersonnel', 'Emergency Personnel', this.getEmergencyPersonnel(user.emergencyPersonnel));
    const groupName = new Property('groupName', 'Booking Restriction Name', user.groupName);
    const status = new Property('status', 'Status', this.getStatus(user.status));
    const lastLogin = new Property('lastLogin', 'Last Login', this.getLastLogin(user.lastLogin));
    const accessToken = new Property('accessToken', 'API Access Token', user.accessToken);
    const pin = new Property('pin', 'PIN', user.pin);
    const badgeNumber = new Property('badgeNumber', 'Badge Number', user.badgeNumber);
    const picture = new Property('picture', 'Profile Picture', user.picture, DataType.Image);
    const optIn = new Property('optIn', 'Auto Accept Follow Request', this.getOptIn(user.optIn));
    const unitOfTempInF = new Property('unitOfTempInF', 'Unit of Temperature', this.getUnitOfTemp(user.unitOfTempInF));
    let detail = [
      username, firstName, lastName, company, email, role, emergencyPersonnel, groupName,
      status, lastLogin, accessToken, pin, badgeNumber, picture, optIn, unitOfTempInF
    ];
    if (!this.listBll.showEmergencyPersonnel) {
      detail = detail.filter(x => x.key !== 'emergencyPersonnel');
    }
    if (!this.canCreateAccessToken) {
      detail = detail.filter(x => x.key !== 'accessToken');
    }
    this.detail = detail;
  }

  private getLastLogin(time: string): string {
    return time ? this._moment.utc(time).local().format('MMM DD, YYYY hh:mm A') : '(not set)';
  }

  private getStatus(status: string): string {
    const found = this.listBll.statusOptions.find(x => x.value == status);
    return found ? found.label : status;
  }

  private getUnitOfTemp(value: any): string {
    return value == 1 ? '°F' : '°C';
  }

  private getOptIn(value: any): string {
    return value == 1 ? 'Yes' : 'No';
  }

  private getEmergencyPersonnel(value: any): string {
    if (!value) {
      return '(not set)';
    }
    const found = this.listBll.emergencyPersonnels.find(x => x.value == value);
    return found?.type;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.user);
  }

  onEdit(): void {
    this.editParam(this.user);
  }

  private editParam(a: UserVM): void {
    const user = copy(a);
    const data = {
      user,
      bll: this.listBll,
      flow: 'edit',
      canUpdate: this.canUpdate,
      canManage: this.canManage
    };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(UserDialogComponent, {
      data,
      width: '75%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: UserVM) => {
        if (!result) {
          return;
        }
        this.bll.loadUserDetail(result.id);
        this.listBll.loadUsersSubject.next(true);
      });
  }

  resetAccessToken(): void {
    this.bll.setUserAccessToken(this.user.id);
  }

  resetPassword(): void {
    this.bll.resetPassword(this.user.email);
  }

  viewAccessTokens(): void {
    this.dialog.open(AccessTokenComponent, {
      data: { UserId: this.user.id },
      width: '50%',
      maxWidth: '500px',
      minHeight: '500px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

}
