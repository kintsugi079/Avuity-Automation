import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BasePage } from '../../../../../commons/base.page';
import { DepartmentBll } from '../department.bll';
import { department } from '../department.model';

@Component({
  standalone: false,
  selector: 'app-create-edit-department',
  templateUrl: './create-edit-department.component.html',
  styleUrls: ['./create-edit-department.component.scss'],
  providers: [DepartmentBll]
})
export class CreateEditDepartmentComponent extends BasePage implements OnInit {

  isLoading: boolean;

  businessDivisions: any[];

  form: FormGroup;

  constructor(
    private dialogRef: MatDialogRef<CreateEditDepartmentComponent>,
    private formBuilder: FormBuilder,
    public bll: DepartmentBll,
    @Inject(MAT_DIALOG_DATA) public data: department) {
    super();
    this.createForm();
  }

  ngOnInit(): void {
    this.populateDivisions();
    if (this.data?.DepartmentId) {
      this.form.patchValue(this.data);
    }
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      DepartmentId: [''],
      BusinessDivisionId: ['', Validators.required],
      departmentName: ['', Validators.required],
      departmentDesc: [''],
      capacity: [''],
    });
  }

  populateDivisions() {
    this.bll.loadDivisionsList()
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.divisions$.subscribe(res => {
      this.businessDivisions = res
    }));
  }

  createUpdateItem() {
    this.bll.createUpdateItem(this.form.value, this.dialogRef);
  }

  onCancel(): void {
    this.dialogRef.close()
  }
}
