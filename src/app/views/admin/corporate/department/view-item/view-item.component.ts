import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BasePage } from '../../../../../commons/base.page';
import { DepartmentBll } from '../department.bll';
import { department } from '../department.model';

@Component({
  standalone: false,
  selector: 'app-view-item',
  templateUrl: './view-item.component.html',
  styleUrls: ['./view-item.component.scss'],
  providers: [DepartmentBll]
})
export class ViewItemComponent extends BasePage implements OnInit {

  isLoading: boolean;
  businessDivisions: any[];

  constructor(
    private dialogRef: MatDialogRef<ViewItemComponent>,
    public bll: DepartmentBll,
    @Inject(MAT_DIALOG_DATA) public data: department) {
    super();
  }

  ngOnInit(): void {
    this.populateDivisions();
  }

  populateDivisions() {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.divisions$.subscribe(res => {
      this.businessDivisions = res
      this.data.businessDivisionName = this.businessDivisions.find(item => item.BusinessDivisionId == this.data.BusinessDivisionId)?.divisionName
    }));
    this.bll.loadDivisionsList();
  }

  onCancel() {
    this.dialogRef.close()
  }

}
