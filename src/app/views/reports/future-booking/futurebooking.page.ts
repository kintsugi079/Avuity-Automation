import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ModalController } from '@ionic/angular';
import { take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { DeviceService } from '../../../services/device/device.service';
import { ToastService } from '../../../services/toast/toast.service';
import { UsageBookingService } from '../../../services/usage-booking/usage-booking.service';
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { CreateEditFAPage } from '../../modals/create-edit-future-automated/create-edit-future-automated.page';
import { BaseReport } from '../base.report';
import { FutureBookingBll } from './futurebooking.bll';
import { UsageData, frequencyData, futureBookingReport } from './futurebooking.model';

@Component({
  standalone: false,
  selector: 'app-dailyareausage',
  templateUrl: './futurebooking.page.html',
  styleUrls: ['./futurebooking.page.scss'],
  providers: [FutureBookingBll]
})
export class FutureBookingPage extends BaseReport implements OnInit {

  displayedColumns = ['location', 'reportTime', 'reportFrequency', 'actions'];
  dataSource: MatTableDataSource<UsageData>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  days: frequencyData[] = [
    { name: 'Monday', value: 'mon' },
    { name: 'Tuesday', value: 'tue' },
    { name: 'Wednesday', value: 'wed' },
    { name: 'Thursday', value: 'thu' },
    { name: 'Friday', value: 'fri' }
  ];

  isMobileDevice: boolean;
  dailyReportList: UsageData[] = [];
  singleReportData: UsageData;
  isLoading: boolean;

  constructor(
    private device: DeviceService,
    private modalController: ModalController,
    public bll: FutureBookingBll,
    private api: ApiService,
    private toast: ToastService,
    private usageBooking: UsageBookingService,
    private dialog: MatDialog
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.getAreaUsageData();
  }

  ngAfterViewInit() {
    this.usageBooking.getLocationList();
  }

  public getAreaUsageData() {
    this.isLoading = true;
    let url: string = `usage-and-booking/future-reports`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: futureBookingReport) => {
          if (this.isDestroyed) {
            return;
          }
          this.isLoading = false;
          this.dailyReportList = []
          this.dailyReportList = res.items.map((item) => {
            return {
              id: item.id, location: item.locationName, LocationId: item.LocationId,
              reportTime: item.reportTime, reportFrequency: item.frequency, dayOfWeek: item.dayOfWeek
            }
          });
          this.dailyReportList.forEach((data, index) => {
            this.days.forEach(day => {
              if (data.dayOfWeek === day.value) {
                this.dailyReportList[index].reportFrequency = 'Every ' + day.name;
              }
            })
          })
          this.dataSource = new MatTableDataSource(this.dailyReportList);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading = false;
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading = false;
              break;
          }
        }
      }));
  }

  applyFilter(event: any): void {
    let filterValue: string = event.target.value;

    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
    this.dataSource.filter = filterValue;
  }

  async CreateModal(opts = {
    cssClass: 'create-edit-popup',
    canDismiss: true,
  }) {
    const modal = await this.modalController.create({
      component: CreateEditFAPage,
      ...opts,
      componentProps: {
        actionType: 'Create',
        reportType: 'future',
        days: this.days
      }
    });
    modal.present();

    modal.onDidDismiss().then((res) => {
      if (res.data.reportCreated == true) {
        this.toast.presentToast('Report Created Successfully', 3000, 'success')
        this.getAreaUsageData();
      } else if (!res.data.reportCreated && !res.data.modalClosed) {
        this.toast.presentToast('Some error occured, please try again', 3000)
      }
    })
  }

  async openEditModal(id) {
    let url: string = `usage-and-booking/future-reports?id=${id}`;
    this.isLoading = true;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.isLoading = false;
          this.singleReportData = res.items.map((item) => { return { id: item.id, location: item.locationName, LocationId: item.LocationId, reportTime: item.reportTime, booking: item.booking, emails: item.emails, reportFrequency: item.frequency, dayOfWeek: item.dayOfWeek } })
          this.EditModal(id);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading = false;
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading = false;
              break;
          }
        }
      }));
  }

  async EditModal(id, opts = {
    cssClass: 'create-edit-popup',
    canDismiss: true,
  }) {
    const modal = await this.modalController.create({
      component: CreateEditFAPage,
      ...opts,
      componentProps: {
        actionType: 'Update',
        reportType: 'future',
        loading: this.isLoading,
        reportData: this.singleReportData,
        id: id,
        days: this.days
      }
    });
    modal.present();

    modal.onDidDismiss().then((res) => {
      if (res.data.reportCreated == true) {
        this.toast.presentToast('Report Updated Successfully', 3000, 'success')
        this.getAreaUsageData();
      } else if (!res.data.reportCreated && !res.data.modalClosed) {
        this.toast.presentToast('Some error occured, please try again', 3000)
      }
    })
  }

  async deleteReport(item: UsageData) {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Future Booking Report',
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
        let url: string = 'usage-and-booking/delete-future-report';
        this.addSubscription(this.api.post(url, formData)
          .pipe(take(1))
          .subscribe({
            next: (_res: any) => {
              if (this.isDestroyed) {
                return;
              }
              this.getAreaUsageData();
              this.toast.presentToast('Report deleted successfully', 1000, 'success')
              this.isLoading = false;
            },
            error: (error) => {
              switch (error.error?.statusCode) {
                case 400:
                  this.toast.presentToast(error.error?.message, 2000);
                  this.isLoading = false;
                  break;
                default:
                  this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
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
    let url: string = `usage-and-booking/run-future-report-now?id=${id}`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1))
      .subscribe({
        next: (_res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.getAreaUsageData();
          this.toast.presentToast('Updated successfully', 1000, 'success')
          this.isLoading = false;
        }, error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading = false;
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading = false;
              break;
          }
        }
      }));
  }
}
