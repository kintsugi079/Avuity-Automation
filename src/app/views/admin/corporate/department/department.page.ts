import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { CreateEditDepartmentComponent } from './create-edit-department/create-edit-department.component';
import { DepartmentBll } from './department.bll';
import { department } from './department.model';
import { ViewDepartmentComponent } from './view-department/view-department.component';

@Component({
  standalone: false,
  selector: 'app-department',
  templateUrl: './department.page.html',
  styleUrls: ['./department.page.scss'],
  providers: [DepartmentBll]
})
export class DepartmentPage extends BasePage implements OnInit {

  @ViewChild('paginator') paginator: MatPaginator;

  isLoading: boolean;

  dataSource: MatTableDataSource<any>;

  busy: boolean;

  search: any = { name: '', desc: '' };

  departmentsData: any;

  filterData: any;

  businessDivisions: any[];

  constructor(
    public bll: DepartmentBll,
    private dialog: MatDialog
  ) {
    super(bll)
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));

    this.addSubscription(this.bll.divisions$.subscribe(res => {
      this.businessDivisions = res
    }));
    this.bll.loadDivisionsList();

    this.addSubscription(this.bll.departments$.subscribe(res => {
      this.departmentsData = res
      this.filterData = this.departmentsData;
      if (this.search.name) {
        this.filterData = this.bll.transform(this.filterData, 'departmentName', this.search.name)
      }

      if (this.search.desc) {
        this.filterData = this.bll.transform(this.filterData, 'departmentDesc', this.search.desc);
      }
      this.dataSource = new MatTableDataSource(this.filterData);
      this.dataSource.paginator = this.paginator;
    }));
    this.bll.getDepartments();


  }


  onSearch() {
    this.filterData = this.departmentsData;

    if (this.search.name) {
      this.filterData = this.bll.transform(this.filterData, 'departmentName', this.search.name);
    }

    if (this.search.desc) {
      this.filterData = this.bll.transform(this.filterData, 'departmentDesc', this.search.desc);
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
      if (sort.active == 'name' && direction) {
        const x = a.departmentName;
        const y = b.departmentName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (sort.active == 'desc' && direction) {
        const x = a.departmentDesc;
        const y = b.departmentDesc;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      }
    });
  }

  viewItem(item?: department) {
    this.dialog.open(ViewDepartmentComponent, {
      data: item,
      width: '40rem'
    });
  }

  createEditItem(item?: department) {
    const dialogRef = this.dialog.open(CreateEditDepartmentComponent, {
      data: item,
      width: '40rem'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.bll.getDepartments();
      }
    })
  }

  deleteItem(item: department) {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Department',
      question: `Are you sure you want to delete department <strong>${item.departmentName}<strong>?`,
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
        this.bll.deleteItem(item.DepartmentId)
      });
  }

  getDivisionName(businessDivisionId: string) {
    return this.businessDivisions.find(item => item.BusinessDivisionId == businessDivisionId)?.divisionName;
  }

}
