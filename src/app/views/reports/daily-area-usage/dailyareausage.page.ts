import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule, ModalController } from '@ionic/angular';
import { Observable, take } from 'rxjs';
import { DeviceService } from '../../../services/device/device.service';
import { UsageBookingService } from '../../../services/usage-booking/usage-booking.service';
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { CreateEditPageModule } from '../../modals/create-edit-report/create-edit.module';
import { CreateEditPage } from '../../modals/create-edit-report/create-edit.page';
import { BaseReport } from '../base.report';
import { DailyAreaUsageBll } from './dailyareausage.bll';
import { DailyUsageReport, UsageData } from './dailyareausage.model';

@Component({
  standalone: true,
  selector: 'app-dailyareausage',
  templateUrl: './dailyareausage.page.html',
  styleUrls: ['./dailyareausage.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    MatDialogModule,
    CreateEditPageModule
  ],
  providers: [DailyAreaUsageBll]
})
export class DailyAreaUsagePage extends BaseReport implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;

  @ViewChild(MatSort) sort: MatSort;

  displayedColumns: string[] = ['location', 'reportTime', 'actions'];

  dataSource: MatTableDataSource<UsageData>;

  isMobileDevice: boolean;

  dailyReportList: UsageData[] = [];

  singleReportData: UsageData;

  isLoading: boolean;

  dailyUsageReport$: Observable<DailyUsageReport>;

  constructor(
    private dialog: MatDialog,
    private device: DeviceService,
    public bll: DailyAreaUsageBll,
    private modalController: ModalController,
    private usageBooking: UsageBookingService
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.getAreaUsageData();
    this.usageBooking.getLocationList();
  }

  public getAreaUsageData(): void {
    this.isLoading = true;
    let url: string = `usage-and-booking/daily-reports`;
    this.addSubscription(this.bll.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: DailyUsageReport) => {
          if (this.isDestroyed) {
            return;
          }
          this.isLoading = false;
          this.dailyReportList = []
          this.dailyReportList = res.items.map((item) => { return { id: item.id, location: item.locationName, LocationId: item.LocationId, reportTime: item.reportTime } })
          this.dataSource = new MatTableDataSource(this.dailyReportList);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.bll.toast.presentToast(error.error?.message);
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

  applyFilter($event): void {
    let filterValue: string = $event.target.value;

    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
    this.dataSource.filter = filterValue;
  }

  async createModal(opts = {
    cssClass: 'create-edit-popup',
    canDismiss: true
  }) {
    const modal = await this.modalController.create({
      component: CreateEditPage,
      ...opts,
      componentProps: {
        actionType: 'Create',
        reportType: 'daily',
      }
    });
    modal.present();

    modal.onDidDismiss().then((res) => {
      if (res.data.reportCreated == true) {
        this.bll.toast.presentToast('Report Created Successfully', 3000, 'success')
        this.getAreaUsageData();
      } else if (!res.data.reportCreated && !res.data.modalClosed) {
        this.bll.toast.presentToast('Some error occured, please try again', 3000)
      }
    })
  }

  async openEditModal(id) {
    let url: string = `usage-and-booking/daily-reports?id=${id}`;
    this.isLoading = true;
    this.addSubscription(this.bll.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.isLoading = false;
          this.singleReportData = res.items.map((item) => { return { id: item.id, location: item.locationName, LocationId: item.LocationId, reportTime: item.reportTime, booking: item.booking, emails: item.emails } })
          this.editModal(id);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.bll.toast.presentToast(error.error?.message);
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

  async editModal(id, opts = {
    cssClass: 'create-edit-popup',
    canDismiss: true,
  }) {
    const modal = await this.modalController.create({
      component: CreateEditPage,
      ...opts,
      componentProps: {
        actionType: 'Update',
        reportType: 'daily',
        loading: this.isLoading,
        reportData: this.singleReportData,
        id: id,
      }
    });
    modal.present();

    modal.onDidDismiss().then((res) => {
      if (res.data.reportCreated == true) {
        this.bll.toast.presentToast('Report Updated Successfully', 3000, 'success')
        this.getAreaUsageData();
      } else if (!res.data.reportCreated && !res.data.modalClosed) {
        this.bll.toast.presentToast('Some error occured, please try again', 3000)
      }
    })
  }

  async deleteReport(item: UsageData) {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Daily Area Usage Report',
      question: `Are you sure you want to delete report <strong>${item.location}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.isLoading = true;
        const formData = new FormData();
        formData.append('id', item.id.toString());
        let url: string = `usage-and-booking/delete-daily-report`;
        this.addSubscription(this.bll.api.post(url, formData)
          .pipe(take(1))
          .subscribe({
            next: (_res: any) => {
              if (this.isDestroyed) {
                return;
              }
              this.getAreaUsageData();
              this.bll.toast.presentToast('Report deleted successfully', 1000, 'success')
              this.isLoading = false;
            },
            error: (error) => {
              switch (error.error?.statusCode) {
                case 400:
                  this.bll.toast.presentToast(error.error?.message);
                  this.isLoading = false;
                  break;
                default:
                  this.bll.toast.presentToast('Errors.issue-connecting-to-server');
                  this.isLoading = false;
                  break;
              }
            }
          }));
      });


  }

  async runReportNow(id) {
    this.isLoading = true;
    const formData = new FormData();
    formData.append('id', id);
    let url: string = `usage-and-booking/run-daily-report-now?id=${id}`;
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1))
      .subscribe({
        next: (_res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.getAreaUsageData();
          this.bll.toast.presentToast('Updated successfully', 1000, 'success')
          this.isLoading = false;
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.bll.toast.presentToast(error.error?.message);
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
