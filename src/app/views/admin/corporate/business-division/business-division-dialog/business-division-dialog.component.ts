import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BusinessDivision, BusinessDivisionBll } from '../business-division.bll';

interface DialogData {
  item: BusinessDivision;
  bll: BusinessDivisionBll;
  viewOnly: boolean;
}

@Component({
  standalone: false,
  selector: 'app-business-division-dialog',
  templateUrl: './business-division-dialog.component.html',
  styleUrls: ['./business-division-dialog.component.scss']
})
export class BusinessDivisionDialogComponent {

  get bll(): BusinessDivisionBll {
    return this.data.bll;
  }

  get item(): BusinessDivision {
    return this.data.item;
  }

  get viewOnly(): boolean {
    return this.data.viewOnly;
  }

  constructor(public dialogRef: MatDialogRef<BusinessDivisionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData) {

  }

  ngOnInit() { }

  createUpdate() {
    this.data.bll.createEditItem(this.data.item);
    this.dialogRef.close();
  }

}
