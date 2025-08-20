import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { Property } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { evaluate } from '../../../../../utils/utils';
import { NotificationDetailBll } from '../notification-detail.bll';
import { NotificationDialogComponent } from '../notification-dialog/notification-dialog.component';
import { NotificationsBll } from '../notifications.bll';
import { NotificationVM } from '../notifications.model';

interface DialogData {
  notification: NotificationVM;
  bll: NotificationsBll;
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-notification',
  templateUrl: './view-notification.component.html',
  styleUrls: ['./view-notification.component.scss'],
  providers: [NotificationDetailBll]
})
export class ViewNotificationComponent extends Base implements OnInit {

  isLoading: boolean = true;

  detail: Property[];

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get listBll(): NotificationsBll {
    return this.data.bll;
  }

  get notification(): NotificationVM {
    return this.data.notification;
  }

  get title(): string {
    const txt = 'Notification';
    return `${txt} - ${this.notification.name}`;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewNotificationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private bll: NotificationDetailBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.createDetail(this.notification);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadNotificationDetail(this.notification.id);
    this.addSubscription(this.bll.notification$.subscribe(() => {
      const notification = this.bll.notification;
      this.data.notification = notification;
      this.updateDetail(notification);
    }));
  }


  private updateDetail(notification: NotificationVM): void {
    if (!this.detail) {
      return;
    }
    this.detail.forEach(x => {
      const value = notification[x.key];
      x.value = evaluate(value);
    });
  }

  private createDetail(notification: NotificationVM): void {
    const id = new Property('id', 'Notification ID', notification.id);
    const name = new Property('name', 'Notification Name', notification.name);
    const interval = new Property('interval', 'Notification Interval (min)', notification.interval);
    const desc = new Property('description', 'Description', notification.description);
    const numberOfUsers = new Property('numberOfUsers', 'Number Of Users', notification.numberOfUsers);
    const users = new Property('emails', 'Users');
    this.detail = [id, name, interval, desc, numberOfUsers, users];
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.notification);
  }

  onEdit(): void {
    this.editParam(this.notification);
  }

  private editParam(a: NotificationVM): void {
    const obj = copy(a);
    const data = { notification: obj, bll: this.listBll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(NotificationDialogComponent, {
      data,
      width: '50%',
      height: '50%',
      minWidth: '500px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: NotificationVM) => {
        if (!result) {
          return;
        }
        this.bll.loadNotificationDetail(result.id);
        this.listBll.loadNotifications();
      });
  }

}
