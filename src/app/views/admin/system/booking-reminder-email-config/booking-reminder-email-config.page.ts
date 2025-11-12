import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { BookingReminderEmailConfigBll } from './booking-reminder-email-config.bll';
import { BookingReminder, Location } from './booking-reminder-email-config.model';
import { CreateEditItemComponent } from './create-edit-item/create-edit-item.component';
@Component({
  standalone: true,
  selector: 'app-booking-reminder-email-config',
  templateUrl: './booking-reminder-email-config.page.html',
  styleUrls: ['./booking-reminder-email-config.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule
    // Material
  ],
  providers: [BookingReminderEmailConfigBll]
})
export class BookingReminderEmailConfigPage extends BasePage implements OnInit {

  @ViewChild('paginator') paginator: MatPaginator;

  isLoading: boolean;

  dataSource: MatTableDataSource<any>;

  busy: boolean;

  search: any = { location: '', language: '' };

  listData: any;

  filterData: any;

  locations: Location[] = [];


  constructor(
    public bll: BookingReminderEmailConfigBll,
    private dialog: MatDialog) {
    super(bll);
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));

    this.addSubscription(this.bll.locations$.subscribe(items => {
      this.locations = items;
      this.bll.getAllItems();
    }));

    this.bll.loadlocatiosList();

    this.addSubscription(this.bll.items$.subscribe(res => {
      this.listData = res
      this.filterData = this.listData;
      if (this.search.location) {
        this.filterData = this.bll.transform(this.filterData, 'locationName', this.search.location)
      }

      if (this.search.language) {
        this.filterData = this.bll.transform(this.filterData, 'language', this.search.language);
      }
      this.dataSource = new MatTableDataSource(this.filterData);
      this.dataSource.paginator = this.paginator;

    }));



  }

  onSearch() {
    this.filterData = this.listData;

    if (this.search.location) {
      this.filterData = this.bll.transform(this.filterData, 'locationName', this.search.location);
    }

    if (this.search.language) {
      this.filterData = this.bll.transform(this.filterData, 'language', this.search.language);
    }

    this.dataSource = new MatTableDataSource(this.filterData);
    this.dataSource.paginator = this.paginator;
  }

  onSort(sortBy: string) {
    let sorted_data = this.bll.sort(sortBy)
    this.dataSource = new MatTableDataSource(sorted_data);
    this.dataSource.paginator = this.paginator;
  }

  onSortChange(sort: Sort): void {
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'location' && direction) {
        const x = a.locationName;
        const y = b.locationName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (sort.active == 'language' && direction) {
        const x = a.language;
        const y = b.language;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      }
    });
  }

  createEditItem(item?: BookingReminder) {
    const dialogRef = this.dialog.open(CreateEditItemComponent, {
      data: item,
      width: '40rem'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.bll.getAllItems();
      }
    })
  }


  deleteItem(item: BookingReminder) {

    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Booking Reminder Email',
      question: `Are you sure you want to delete Booking Reminder Email for location: <strong>${item.locationName}<strong>?`,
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
        this.bll.deleteItem(item.id)
      });
  }

}
