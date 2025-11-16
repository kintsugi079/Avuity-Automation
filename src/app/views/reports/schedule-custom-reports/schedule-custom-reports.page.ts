import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { CreateEditItemComponent } from './create-edit-item/create-edit-item.component';
import { CustomReport, ScheduleCustomReportsBll } from './schedule-custom-reports.bll';

@Component({
  standalone: true,
  selector: 'app-schedule-custom-reports',
  templateUrl: './schedule-custom-reports.page.html',
  // styleUrls: ['./schedule-custom-reports.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatPaginatorModule,
    MatStepperModule,
    MatTableModule
  ],
  providers: [ScheduleCustomReportsBll]
})
export class ScheduleCustomReportsPage extends BasePage implements OnInit {

  @ViewChild('paginator') paginator: MatPaginator;

  @ViewChild(MatSort) sort: MatSort;

  isLoading: boolean;

  dataSource: MatTableDataSource<any>;

  busy: boolean;

  search: any = { reportName: '' };

  reportsData: CustomReport[] = [];

  constructor(
    public bll: ScheduleCustomReportsBll,
    private dialog: MatDialog
  ) {
    super(bll)
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.reports$.subscribe(res => {
      this.reportsData = res;
      this.reportsData.forEach(i => { i.isActiveTxt = i.isActive == "1" ? 'Yes' : 'No' });
      this.dataSource = new MatTableDataSource(this.reportsData);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    }));
    this.bll.getCustomReports();
  }

  createEditItem(item?: CustomReport): void {
    const dialogRef = this.dialog.open(CreateEditItemComponent, {
      data: item,
      width: '90%',
      panelClass: 'resize-dialog'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.bll.getCustomReports();
      }
    })
  }

  applyFilter(event: any): void {
    let filterValue: string = event.target.value;
    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
    this.dataSource.filter = filterValue;
  }

  deleteItem(item: CustomReport): void {

    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Scheduled Report',
      question: `Are you sure you want to delete Scheduled Report <strong>${item.reportName}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      disableClose: true,
      data: data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteItem(item.ReportId);
      });

  }

  async sendNow(item: CustomReport) {
    this.isLoading = true;
    const formData = new FormData();
    formData.append('ReportId', item.ReportId);
    let url: string = `scheduled-report/run-scheduled-report-now?ReportId=${item.ReportId}`;
    this.addSubscription(this.bll.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.bll.toast.presentToast('Sent successfully', 1000, 'success')
          this.isLoading = false;
        },
        error: (error) => {
          switch (error.error.statusCode) {
            case 400:
              this.bll.toast.presentToast(error.error.message);
              this.isLoading = false;
              break;
            default:
              this.bll.toast.presentToast('Errors.issue-connecting-to-server');
              this.isLoading = false;
              break;
          }
        }
      }));
  }

}
