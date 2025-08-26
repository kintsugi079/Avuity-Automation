import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BasePage } from '../../../../../commons/base.page';
import { DepartmentBll } from '../department.bll';
import { department } from '../department.model';

@Component({
  standalone: false,
  selector: 'app-view-department',
  templateUrl: './view-department.component.html',
  styleUrls: ['./view-department.component.scss'],
  providers: [DepartmentBll]
})
export class ViewDepartmentComponent extends BasePage implements OnInit {

  isLoading: boolean;

  businessDivisions: any[];

  constructor(
    private dialogRef: MatDialogRef<ViewDepartmentComponent>,
    @Inject(MAT_DIALOG_DATA) public data: department,
    public bll: DepartmentBll
  ) {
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

  onCancel(): void {
    this.dialogRef.close()
  }

}
