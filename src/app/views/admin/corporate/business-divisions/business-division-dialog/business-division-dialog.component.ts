import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BusinessDivision, BusinessDivisionsBll } from '../business-divisions.bll';

interface DialogData {
  item: BusinessDivision;
  bll: BusinessDivisionsBll;
  viewOnly: boolean;
}

@Component({
  standalone: false,
  selector: 'app-business-division-dialog',
  templateUrl: './business-division-dialog.component.html',
  styleUrls: ['./business-division-dialog.component.scss']
})
export class BusinessDivisionDialogComponent {

  get bll(): BusinessDivisionsBll {
    return this.data.bll;
  }

  get item(): BusinessDivision {
    return this.data.item;
  }

  get viewOnly(): boolean {
    return this.data.viewOnly;
  }

  constructor(
    public dialogRef: MatDialogRef<BusinessDivisionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    // noop
  }

  createUpdate() {
    this.data.bll.createEditItem(this.data.item);
    this.dialogRef.close();
  }

}
