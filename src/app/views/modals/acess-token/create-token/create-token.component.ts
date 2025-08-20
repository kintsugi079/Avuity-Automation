import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AccessTokenBll } from '../access-token.component.bll';

interface DialogData {
  UserId: string;
}

@Component({
  standalone: false,
  selector: 'app-create-token',
  templateUrl: './create-token.component.html',
  styleUrls: ['./create-token.component.scss'],
  providers: [AccessTokenBll]
})
export class CreateTokenComponent {

  month: string = '6'; // default 6 month

  constructor(
    private dialogRef: MatDialogRef<CreateTokenComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public bll: AccessTokenBll
  ) {
    // noop
  }

  close(): void {
    this.dialogRef.close({ reload: true });
  }

  generateToken(): void {
    this.bll.createToken(this.month, this.data.UserId, () => this.close());
  }

}
