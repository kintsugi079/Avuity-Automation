import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { take } from 'rxjs';
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { AccessTokenBll, Token } from './access-token.component.bll';
import { CreateTokenComponent } from './create-token/create-token.component';

interface DialogData {
  UserId: string;
}

@Component({
  standalone: false,
  selector: 'app-acess-token',
  templateUrl: './acess-token.component.html',
  styleUrls: ['./acess-token.component.scss'],
  providers: [AccessTokenBll]
})
export class AcessTokenComponent implements OnInit {

  isMobileDevice: boolean;

  isLoading: boolean = false;

  tokenList: Token[] = [];

  get userId(): string {
    return this.data.UserId;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private dialog: MatDialog,
    private bll: AccessTokenBll
  ) {
    // noop
  }

  ngOnInit(): void {
    this.bll.isLoading$.subscribe((res: boolean) => {
      this.isLoading = res;
    });
    this.bll.tokens$.subscribe((res: Token[]) => {
      this.tokenList = res;
    });
    this.bll.getTokens(this.userId);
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
      data: { UserId: this.userId },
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
          this.bll.getTokens(this.userId);
        }
      });
  }

}
