import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { isUndefined } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { BusinessDivisionDialogComponent } from './business-division-dialog/business-division-dialog.component';
import { BusinessDivision, BusinessDivisionsBll } from './business-divisions.bll';

@Component({
  standalone: false,
  selector: 'app-business-divisions',
  templateUrl: './business-divisions.page.html',
  styleUrls: ['./business-divisions.page.scss'],
  providers: [BusinessDivisionsBll]
})
export class BusinessDivisionsPage extends BasePage implements OnInit {

  isLoading: boolean;

  busy: boolean;

  get tableData(): BusinessDivision[] {
    return this.bll.dataSource;
  }

  get totalCount(): number | undefined {
    return this.tableData?.length;
  }

  get hasTableData(): boolean {
    return !isUndefined(this.totalCount);
  }

  constructor(
    public bll: BusinessDivisionsBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadBusinessDivisions();
  }

  createItem(): void {
    const data = { item: new BusinessDivision(), bll: this.bll };
    this.dialog.open(BusinessDivisionDialogComponent, {
      data: data,
      width: '400px'
    });
  }

  showItem(item: BusinessDivision, viewOnly = false): void {
    const data = { item: { ...item }, viewOnly: viewOnly, bll: this.bll };
    this.dialog.open(BusinessDivisionDialogComponent, {
      data: data,
      width: '400px'
    });
  }

  deleteItem(a: BusinessDivision): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Business Division',
      question: `Are you sure you want to delete Business Division <strong>${a.divisionName}<strong>??`,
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
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteItem(a);
      });
  }

}
