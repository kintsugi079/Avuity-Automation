import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { Base } from '../../../../commons/base';
import { AccessTokenBll } from '../access-token.component.bll';

interface DialogData {
  UserId: string;
  bll: AccessTokenBll;
}

@Component({
  standalone: true,
  selector: 'app-create-token',
  templateUrl: './create-token.component.html',
  styleUrls: ['./create-token.component.scss'],
  imports: [
    CommonModule,
    DragDropModule,
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule
  ]
})
export class CreateTokenComponent extends Base implements OnInit {

  isLoading: boolean;

  month: string = '6'; // default 6 month

  get bll(): AccessTokenBll {
    return this.data.bll;
  }

  constructor(
    private dialogRef: MatDialogRef<CreateTokenComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    super();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isTokenCreating$.subscribe((x: boolean) => {
      this.isLoading = x;
    }));
  }

  close(): void {
    this.dialogRef.close({ reload: true });
  }

  generateToken(): void {
    this.bll.createToken(this.month, this.data.UserId, () => this.close());
  }

}
