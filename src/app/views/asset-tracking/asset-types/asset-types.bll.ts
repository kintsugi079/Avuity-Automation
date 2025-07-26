import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { AssetType, AssetTypeVM } from './asset-types.model';

@Injectable()
export class AssetTypesBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private assetTypesSubject = new Subject<AssetType[]>();
  public assetTypes$ = this.assetTypesSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadAssetTypes(): void {
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get('asset-type')
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.assetTypesSubject.next(data);
        },
        error: this.errorFn
      }), 'assetTypeSub');
  }

  deleteAssetType(a: AssetTypeVM): void {
    this.loadingSubject.next(true);
    const url = 'asset-type/delete';
    const formData = new FormData();
    formData.append('assetTypeId', a.id);
    this.addSubscription(this.api.post(url, formData)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }

          const message: any = 'Asset Type deleted successfully';
          this.toast.showSnackbar({ message, panelClass: 'success' });

          this.loadAssetTypes();
        },
        error: this.errorFn
      }), 'assetTypeDeleteSub');
  }

}
