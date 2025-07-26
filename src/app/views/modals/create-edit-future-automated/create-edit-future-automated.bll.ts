import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';

@Injectable()
export class CreateEditFABll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    private api: ApiService,
    private toast: ToastService
  ) {

  }

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }
}
