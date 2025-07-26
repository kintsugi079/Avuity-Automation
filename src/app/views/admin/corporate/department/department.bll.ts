import { Injectable, Injector } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { CreateEditItemComponent } from './create-edit-item/create-edit-item.component';
import { department } from './department.model';

@Injectable()
export class DepartmentBll extends BaseBll {


  departmentsArray: department[] = [];

  data: any = {};

  errorMessage: string;

  get dataSource(): any[] {
    return this.data.items || [];
  }

  // get dataSourceBuildings(): any[] {
  //   return this.dataBuildings.items || [];
  // }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private departments = new Subject<any>();
  public departments$ = this.departments.asObservable();

  private divisions = new Subject<any>();
  public divisions$ = this.divisions.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  getDepartments(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `department`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.departmentsArray = res.items.sort((a, b) => a.departmentName.localeCompare(b.departmentName));
          this.data = res;
          this.departments.next(this.departmentsArray);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'dataSub');
  }


  loadDivisionsList(): void {
    this.loadingSubject.next(true);
    const url: string = 'business-division';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.divisions.next(res.items);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'alertsSub');
  }

  createUpdateItem(data: { DepartmentId: string, departmentName: string, departmentDesc: string, capacity: string, BusinessDivisionId: string }, dialogRef: MatDialogRef<CreateEditItemComponent>): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('departmentName', data.departmentName);
    formData.append('departmentDesc', data.departmentDesc);
    formData.append('BusinessDivisionId', data.BusinessDivisionId);
    if (data.capacity) {
      formData.append('capacity', data.capacity);
    }
    let url: string;
    if (data.DepartmentId == '') {
      url = `department/create`
    } else {
      formData.append('DepartmentId', data.DepartmentId);
      url = `department/update`
    }
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        if (data.DepartmentId == '') {
          this.toast.presentToast('Department Created Successfully', 2000, 'success');
        } else {
          this.toast.presentToast('Department Updated Successfully', 2000, 'success');
        }
        this.loadingSubject.next(false);
        dialogRef.close(true);
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'dataSub');
  }



  deleteItem(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('DepartmentId', id);
    const url: string = `department/delete`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.toast.presentToast('Department Deleted Successfully', 2000, 'success');
        this.loadingSubject.next(false)
        this.getDepartments()
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'dataSub');
  }


  transform(data: any[], filterProperty: string, filter: string): any[] {
    const filterValue = filter.toLowerCase();
    return filterValue
      ? data.filter(item => item[filterProperty].toLowerCase().includes(filterValue))
      : data;
  }

  sort(sortProperty: string) {
    const sorted_data = this.departmentsArray
    return sorted_data
      ? sorted_data.sort((a, b) => a[sortProperty].localeCompare(b[sortProperty]))
      : sorted_data;
  }

}
