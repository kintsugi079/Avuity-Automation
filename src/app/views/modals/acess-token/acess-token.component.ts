import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { take } from 'rxjs';
import { Base } from '../../../commons/base';
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { AccessTokenBll, Token } from './access-token.component.bll';
import { CreateTokenComponent } from './create-token/create-token.component';
import { DragDropModule } from '@angular/cdk/drag-drop';

interface DialogData {
  UserId: string;
}

@Component({
  standalone: true,
  selector: 'app-acess-token',
  templateUrl: './acess-token.component.html',
  styleUrls: ['./acess-token.component.scss'],
  imports: [
    CommonModule,
    DragDropModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressBarModule,
    MatTooltipModule
  ],
  providers: [AccessTokenBll]
})
export class AcessTokenComponent extends Base implements OnInit {

  isMobileDevice: boolean;

  isLoading: boolean = true;

  tokens: Token[] = [];

  get userId(): string {
    return this.data.UserId;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private dialog: MatDialog,
    private bll: AccessTokenBll
  ) {
    super();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe((x: boolean) => {
      this.isLoading = x;
    }));
    this.addSubscription(this.bll.tokens$.subscribe((res: Token[]) => {
      this.tokens = res;
    }));
    this.bll.loadTokens(this.userId);
  }

  copyToClipboard(token: string): void {
    navigator.clipboard.writeText(token);
    this.bll.toast.presentToast('Copied to clipboard', 2000, 'success');
  }

  deleteToken(tokenId: string): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Token',
      question: 'Are you sure you want to delete this token?',
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe((result) => {
        if (!result) {
          return;
        }
        this.bll.deleteToken(tokenId, this.userId);
      });
  }

  openCreateTokenModal(): void {
    const dialogRef = this.dialog.open(CreateTokenComponent, {
      data: { UserId: this.userId, bll: this.bll },
      width: '50%',
      maxWidth: '450px',
      height: '230px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe((data: any) => {
        if (data?.reload) {
          this.bll.loadTokens(this.userId);
        }
      });
  }

}
